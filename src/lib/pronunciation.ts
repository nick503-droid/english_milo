// Acoustic phone assessment: unconstrained phone decoding + CTC forced alignment.
// Scores are practice estimates, not calibrated probabilities of human intelligibility.
export type ReferencePhone={id:number;symbol:string;display?:string;word:number;start:number;end:number;confidence:number;variants?:string[]}
export type PronunciationReference={text:string;audio:string;words:string[];phones:ReferencePhone[];duration:number;confidence:number}
export type PhoneTemplatePack={version:string;sampleRate:number;strideSeconds:number;labels:Record<string,string>;blankId:number;references:Record<string,PronunciationReference>}
export type CaptureQuality={rms:number;peak:number;clippedRatio:number;speechSeconds:number;duration:number;offset:number}
export type PhoneResult={symbol:string;display?:string;heard:string|null;word:number;score:number;status:'matched'|'practice'|'missing'|'variant';start:number;end:number;referenceStart:number;referenceEnd:number;confidence:number}
export type WordResult={text:string;score:number;index:number;phoneIndices:number[]}
export type PronunciationResult={status:'scored'|'uncertain'|'unheard'|'unsupported';score:number|null;coverage:number;passed:boolean;phones:PhoneResult[];words:WordResult[];extras:{symbol:string;start:number;end:number;confidence:number}[];heardPhones:string[];quality:CaptureQuality;reason:string;modelVersion:string;referenceAudio:string;secondsToAnalyze:number}
type HeardPhone={id:number;symbol:string;start:number;end:number;confidence:number}
export const pronunciationKey=(text:string)=>text.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()
const clamp=(value:number,min=0,max=100)=>Math.max(min,Math.min(max,value))
const base=(s:string)=>s.replace(/ː/g,'').replace('ɫ','l').replace('r','ɹ').replace('ɐ','ʌ').replace('ᵻ','ɪ').replace('ʧ','tʃ').replace('ʤ','dʒ')
const phoneIds=(labels:Record<string,string>)=>Object.keys(labels).map(Number).filter(id=>!/[\[\]<>'|]/.test(labels[id]!))
const blankId=(labels:Record<string,string>)=>Number(Object.keys(labels).find(id=>['[PAD]','<pad>'].includes(labels[id]!))||0)
export function equivalentPhone(expected:string,heard:string){
 if(base(expected)===base(heard))return true
 if(expected==='ɔ'&&heard==='ɑ'||expected==='ɑ'&&heard==='ɔ')return true
 if(expected==='ɾ'&&['t','d'].includes(heard)||heard==='ɾ'&&['t','d'].includes(expected))return true
 if(expected==='ɚ'&&['ə','ɜ','ɜː'].includes(heard)||heard==='ɚ'&&['ɜ','ɜː'].includes(expected))return true
 if(expected==='ᵻ'&&heard==='ə')return true
 // Long rhotic vowel tokens also have a common non-rhotic realization.
 if(['ɑːɹ','ɔːɹ','oːɹ','ɛɹ','ɪɹ','ʊɹ'].includes(expected)&&base(expected.slice(0,-1))===base(heard))return true
 return false
}
const matchesPhone=(expected:ReferencePhone,heard:string)=>equivalentPhone(expected.symbol,heard)||Boolean(expected.variants?.some(variant=>equivalentPhone(variant,heard)))
export function resampleSpeech(input:Float32Array,from:number,to=16000){
 if(from===to)return input.slice()
 const output=new Float32Array(Math.round(input.length*to/from))
 for(let i=0;i<output.length;i++){const position=i*from/to,low=Math.floor(position),part=position-low;output[i]=(input[low]||0)*(1-part)+(input[Math.min(input.length-1,low+1)]||0)*part}
 return output
}
export function preparePhoneAudio(input:Float32Array,sampleRate=16000){
 const audio=sampleRate===16000?input:resampleSpeech(input,sampleRate)
 let peak=0,clipped=0;for(const value of audio){peak=Math.max(peak,Math.abs(value));if(Math.abs(value)>=.99)clipped++}
 const threshold=Math.max(.003,Math.min(.018,peak*.035)),frame=320
 let first=-1,last=0,active=0,activeEnergy=0
 for(let start=0;start<audio.length;start+=frame){let energy=0;const end=Math.min(audio.length,start+frame);for(let i=start;i<end;i++)energy+=audio[i]!*audio[i]!;if(Math.sqrt(energy/Math.max(1,end-start))>=threshold){if(first<0)first=start;last=end;active+=end-start;activeEnergy+=energy}}
 const from=Math.max(0,first-2400),to=Math.min(audio.length,last+2400)
 const crop=first<0?new Float32Array():audio.slice(from,to)
 let mean=0;for(const value of crop)mean+=value;mean/=Math.max(1,crop.length)
 let variance=0;for(const value of crop)variance+=(value-mean)**2;variance/=Math.max(1,crop.length)
 const normalized=Float32Array.from(crop,value=>(value-mean)/Math.sqrt(variance+1e-7))
 const quality:CaptureQuality={rms:Math.sqrt(activeEnergy/Math.max(1,active)),peak,clippedRatio:clipped/Math.max(1,audio.length),speechSeconds:active/16000,duration:audio.length/16000,offset:from/16000}
 return{normalized,quality}
}
export function unscored(status:PronunciationResult['status'],reason:string,quality:CaptureQuality,referenceAudio='',modelVersion='milo-english-timit-q4-v1'):PronunciationResult{return{status,reason,score:null,coverage:0,passed:false,phones:[],words:[],extras:[],heardPhones:[],quality,modelVersion,referenceAudio,secondsToAnalyze:0}}

function posteriors(logits:Float32Array,frames:number,vocab:number){
 const p=new Float32Array(logits.length),best=new Int32Array(frames)
 for(let t=0;t<frames;t++){let max=-Infinity,which=0;const offset=t*vocab;for(let j=0;j<vocab;j++){if(logits[offset+j]!>max){max=logits[offset+j]!;which=j}}let sum=0;for(let j=0;j<vocab;j++){const value=Math.exp(logits[offset+j]!-max);p[offset+j]=value;sum+=value}for(let j=0;j<vocab;j++)p[offset+j]=p[offset+j]!/sum;best[t]=which}
 return{p,best}
}
function decode(p:Float32Array,best:Int32Array,vocab:number,labels:Record<string,string>,offset:number){
 const valid=new Set(phoneIds(labels)),output:HeardPhone[]=[];let active=-1,count=0,sum=0
 for(let t=0;t<best.length;t++){const id=best[t]!,phone=output[output.length-1];if(valid.has(id)&&id===active&&phone){phone.end=(t+1)*.02+offset;sum+=p[t*vocab+id]!;count++;phone.confidence=sum/count}else if(valid.has(id)){sum=p[t*vocab+id]!;count=1;output.push({id,symbol:labels[id]||'?',start:t*.02+offset,end:(t+1)*.02+offset,confidence:sum});active=id}else active=-1}
 return output.filter(phone=>phone.confidence>=.25)
}
function alignPhones(expected:ReferencePhone[],heard:HeardPhone[]){
 const n=expected.length,m=heard.length,width=m+1,dp=new Float32Array((n+1)*(m+1)),back=new Uint8Array(dp.length)
 for(let i=1;i<=n;i++)dp[i*width]=i
 for(let j=1;j<=m;j++)dp[j]=j*.8
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
  const at=i*width+j,cost=matchesPhone(expected[i-1]!,heard[j-1]!.symbol)?0:1
  const diagonal=dp[(i-1)*width+j-1]!+cost,missing=dp[(i-1)*width+j]!+1,extra=dp[i*width+j-1]!+.8
  if(diagonal<=missing&&diagonal<=extra){dp[at]=diagonal;back[at]=0}else if(missing<=extra){dp[at]=missing;back[at]=1}else{dp[at]=extra;back[at]=2}
 }
 const mapping=new Array<number|null>(n).fill(null),extras:number[]=[];let i=n,j=m
 while(i||j){const step=i&&j?back[i*width+j]!:i?1:2;if(step===0){mapping[i-1]=j-1;i--;j--}else if(step===1)i--;else{extras.push(j-1);j--}}
 return{mapping,extras:extras.reverse()}
}
function forceAlign(p:Float32Array,frames:number,vocab:number,expected:ReferencePhone[],labels:Record<string,string>){
 const states=expected.length*2+1,trace=new Uint8Array(frames*states),allIds=phoneIds(labels),blank=blankId(labels)
 const alternatives=expected.map(phone=>allIds.filter(id=>matchesPhone(phone,labels[id]!)))
 const emission=(t:number,s:number)=>{if(s%2===0)return Math.log(Math.max(1e-12,p[t*vocab+blank]!));let value=0;for(const id of alternatives[(s-1)/2]!)value+=p[t*vocab+id]!;return Math.log(Math.max(1e-12,Math.min(1,value)))}
 let previous=new Float64Array(states).fill(-Infinity);previous[0]=emission(0,0);if(states>1)previous[1]=emission(0,1)
 for(let t=1;t<frames;t++){const next=new Float64Array(states).fill(-Infinity);for(let s=0;s<states;s++){
  let value=previous[s]!,step=0
  if(s>0&&previous[s-1]!>value){value=previous[s-1]!;step=1}
  if(s>1&&s%2===1&&expected[(s-1)/2]!.id!==expected[(s-3)/2]!.id&&previous[s-2]!>value){value=previous[s-2]!;step=2}
  next[s]=value+emission(t,s);trace[t*states+s]=step
 }previous=next}
 const spans=expected.map(()=>[] as number[]);let state=previous[states-1]!>previous[states-2]!?states-1:states-2
 for(let t=frames-1;t>=0;t--){if(state%2===1)spans[(state-1)/2]!.push(t);state-=trace[t*states+state]!}
 return{spans:spans.map(list=>list.reverse()),alternatives}
}
export function scorePhoneLogits(logits:Float32Array,frames:number,vocab:number,reference:PronunciationReference,quality:CaptureQuality,labels:Record<string,string>,modelVersion='milo-english-timit-q4-v1'):PronunciationResult{
 if(!reference.phones.length||frames<reference.phones.length)return unscored('uncertain','La grabación fue demasiado breve para valorar sus sonidos.',quality,reference.audio,modelVersion)
 const {p,best}=posteriors(logits,frames,vocab),heard=decode(p,best,vocab,labels,quality.offset)
 if(!heard.length)return unscored('unheard','No distinguimos sonidos de voz suficientes. Prueba de nuevo con calma.',quality,reference.audio,modelVersion)
 const {mapping,extras:extraIndices}=alignPhones(reference.phones,heard),{spans,alternatives}=forceAlign(p,frames,vocab,reference.phones,labels),valid=phoneIds(labels)
 const phones:PhoneResult[]=reference.phones.map((phone,i)=>{
  const actual=mapping[i]===null?undefined:heard[mapping[i]!],same=Boolean(actual&&matchesPhone(phone,actual.symbol)),time=spans[i]!
  let ratio=0,posterior=0
  for(const t of time){let target=0,competitor=0;for(const id of alternatives[i]!)target+=p[t*vocab+id]!;for(const j of valid)if(!alternatives[i]!.includes(j))competitor=Math.max(competitor,p[t*vocab+j]!);ratio+=Math.min(1,target/Math.max(1e-9,competitor));posterior+=Math.min(1,target)}
  ratio/=Math.max(1,time.length);posterior/=Math.max(1,time.length)
  const confidence=actual?.confidence||0
  let score=!actual?0:same?Math.round(75*ratio+25*Math.min(1,Math.max(confidence,posterior)/.85)):Math.round(Math.min(45,ratio*45))
  if(same&&ratio>=.98&&Math.max(confidence,posterior)>=.8)score=100
  const start=actual?.start??(time.length?time[0]!*.02+quality.offset:quality.offset),end=actual?.end??(time.length?(time[time.length-1]!+1)*.02+quality.offset:start)
  return{symbol:phone.symbol,display:phone.display||phone.symbol,heard:actual?.symbol||null,word:phone.word,score:clamp(score),status:!actual?'missing':same?(phone.symbol===actual.symbol?'matched':'variant'):'practice',start,end,referenceStart:phone.start,referenceEnd:phone.end,confidence}
 })
 const extras=extraIndices.map(index=>heard[index]!).filter(phone=>phone.confidence>=.4)
 const coverage=Math.round(phones.filter(phone=>phone.status==='matched'||phone.status==='variant').length/phones.length*100)
 const mean=phones.reduce((sum,phone)=>sum+phone.score,0)/phones.length,penalty=1-Math.min(.65,extras.length/(reference.phones.length+extras.length)*.9)
 const perfect=phones.every(phone=>phone.score===100)&&!extras.length
 const score=perfect?100:Math.min(99,Math.round(mean*penalty))
 const words=reference.words.map((text,index)=>{const indices=phones.flatMap((phone,i)=>phone.word===index?[i]:[]);return{text,index,phoneIndices:indices,score:indices.length?Math.round(indices.reduce((sum,i)=>sum+phones[i]!.score,0)/indices.length):0}})
 return{status:'scored',score,coverage,passed:score>=85&&coverage>=85,phones,words,extras:extras.map(({symbol,start,end,confidence})=>({symbol,start,end,confidence})),heardPhones:heard.map(phone=>phone.symbol),quality,reason:'',modelVersion,referenceAudio:reference.audio,secondsToAnalyze:0}
}

export const phoneGuides:Record<string,{title:string;hint:string}>={
 'm':{title:'Labios juntos y voz por la nariz',hint:'Cierra suavemente los labios y deja vibrar la voz. Después abre hacia la vocal, sin añadir una e al principio.'},
 'ʌ':{title:'Una vocal breve y central',hint:'Relaja la boca y abre un poco la mandíbula. Escucha la vocal del modelo; evita convertirla en una o redonda.'},
 'ð':{title:'TH con voz',hint:'Acerca la punta de la lengua a los dientes y deja pasar aire con voz. Evita cerrar el paso como en una d.'},
 'θ':{title:'TH sin voz',hint:'Acerca la lengua a los dientes y deja pasar aire suave sin hacer vibrar la garganta. No cierres como en una t.'},
 'ɚ':{title:'Una vocal suave con r',hint:'Mantén la vocal relajada y escucha la r del modelo. No necesitas hacer vibrar la punta de la lengua. Existen variantes de acento sin esta r.'},
 'ɹ':{title:'La r del modelo',hint:'Lleva un poco la lengua hacia atrás sin golpear el paladar. Escucha y prueba una vez despacio; distintos acentos pueden realizarla de otra forma.'},
 'ɪ':{title:'Una i breve y relajada',hint:'Relaja la lengua y los labios. Compárala con la i más sostenida del inglés; evita alargarla demasiado.'},
 'iː':{title:'Una i más sostenida',hint:'Mantén la vocal con la lengua alta y los labios relajados. Compara su sonido con la referencia, sin forzar la voz.'},
 'æ':{title:'Abre un poco más la boca',hint:'Abre la mandíbula y lleva la lengua hacia delante. Escucha una vocal entre a y e; ninguna letra española es una copia exacta.'},
 'ə':{title:'La vocal relajada',hint:'Deja la boca y la lengua en una posición cómoda. Es una vocal suave y breve en muchas sílabas sin acento.'},
 'v':{title:'Labio inferior y dientes, con voz',hint:'Apoya suavemente los dientes superiores en el labio inferior y deja pasar aire con voz. Evita cerrar ambos labios como en b.'},
 'f':{title:'Labio inferior y dientes, sin voz',hint:'Acerca los dientes superiores al labio inferior y deja salir aire suave, sin vibración de garganta.'},
 'b':{title:'Dos labios y una apertura suave',hint:'Junta ambos labios y ábrelos con voz. No lo conviertas en una v ni añadas una vocal extra.'},
 'p':{title:'Dos labios y un pequeño soplo',hint:'Junta los labios y suelta el aire al abrirlos. Escucha la intensidad del modelo; no hace falta soplar fuerte.'},
 'ʃ':{title:'Aire continuo, como al pedir silencio',hint:'Deja pasar aire con la lengua un poco hacia atrás. Evita cortar el aire como en ch.'},
 'tʃ':{title:'Una ch breve',hint:'Comienza con un pequeño cierre y suelta el aire como en ch. Escucha cómo se une con la vocal siguiente.'},
 'dʒ':{title:'Cierre breve y salida con voz',hint:'Comienza con un pequeño cierre, luego deja salir aire con voz. Compáralo con el modelo; no es la j española.'},
 'ŋ':{title:'Voz nasal desde atrás',hint:'Acerca la parte posterior de la lengua al paladar y deja salir la voz por la nariz. En finales como sing no añadas una g fuerte.'},
 's':{title:'Un hilo de aire sin voz',hint:'Deja pasar aire entre la lengua y la zona detrás de los dientes. Compáralo con z, que normalmente lleva voz.'},
 'z':{title:'Un hilo de aire con voz',hint:'Mantén el aire continuo y haz vibrar la garganta suavemente. Evita añadir una vocal al final.'},
 'w':{title:'Labios redondeados y apertura',hint:'Redondea los labios y pasa suavemente a la vocal. Evita comenzar con una g añadida.'},
 'h':{title:'Aire suave desde la garganta',hint:'Deja salir aire suavemente hacia la vocal siguiente. Evita una fricción fuerte como la j española.'},
}
export function phoneGuide(symbol:string){return phoneGuides[symbol]||phoneGuides[({'r':'ɹ','i':'iː','ʧ':'tʃ','ʤ':'dʒ'} as Record<string,string>)[symbol]!]||{title:'Escucha este sonido en contexto',hint:'Escucha el fragmento del modelo, repítelo despacio y vuelve a unirlo con el resto de la palabra. La indicación es una guía general, no un diagnóstico de cómo moviste la boca.'}}
