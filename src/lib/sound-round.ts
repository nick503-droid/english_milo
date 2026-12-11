export type SoundQuestion={word:string;options:string[]}
type Progress={index:number;choice:number|null;heard:boolean;checked:boolean;answers:(boolean|null)[];done:boolean}
export type SoundRound=Progress&{questions:SoundQuestion[]}
export type LegacySoundRound=Progress&{targets:(0|1)[];pairs?:number[]}
export type StoredSoundRound=SoundRound|LegacySoundRound
export type SoundRoundContext={words:string[];pairs:[string,string][]}
const shuffle=<T>(items:T[])=>{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j]!,out[i]!]}return out}
const bank=(context:SoundRoundContext)=>[...new Set(context.words)]
function question(word:string,context:SoundRoundContext):SoundQuestion{
 const pair=context.pairs.find(p=>p.includes(word)),partner=pair?.find(w=>w!==word)
 const others=shuffle(bank(context).filter(w=>w!==word&&w!==partner))
 return{word,options:shuffle([word,...(partner?[partner]:[]),...others].slice(0,4))}
}
export function createSoundRound(context:SoundRoundContext):SoundRound{
 const words=bank(context);if(words.length<4)throw new Error('A sound round needs at least four distinct words')
 const questions=shuffle(words).slice(0,12).map(word=>question(word,context))
 return{questions,index:0,choice:null,heard:false,checked:false,answers:questions.map(()=>null),done:false}
}
export function isSoundRound(value:StoredSoundRound):value is SoundRound{return 'questions'in value}
export function validSoundRound(value:unknown,context:SoundRoundContext):value is StoredSoundRound{
 if(!value||typeof value!=='object')return false
 const r=value as StoredSoundRound,allowed=new Set(context.words)
 let length=0,maxChoice=1
 if('questions'in r){
  if(!Array.isArray(r.questions)||r.questions.length<1||r.questions.length>32)return false
  if(!r.questions.every(q=>q&&allowed.has(q.word)&&Array.isArray(q.options)&&q.options.length===4&&new Set(q.options).size===4&&q.options.includes(q.word)&&q.options.every(w=>allowed.has(w))))return false
  length=r.questions.length;maxChoice=3
 }else{
  if(!Array.isArray(r.targets)||r.targets.length<1||r.targets.length>16||!r.targets.every(t=>t===0||t===1))return false
  if(r.pairs===undefined?r.targets.length!==3:!Array.isArray(r.pairs)||r.pairs.length!==r.targets.length||!r.pairs.every(p=>Number.isInteger(p)&&p>=0&&p<context.pairs.length))return false
  length=r.targets.length
 }
 return Number.isInteger(r.index)&&r.index>=0&&r.index<length&&(r.choice===null||Number.isInteger(r.choice)&&r.choice>=0&&r.choice<=maxChoice)
  &&typeof r.heard==='boolean'&&typeof r.checked==='boolean'&&typeof r.done==='boolean'
  &&Array.isArray(r.answers)&&r.answers.length===length&&r.answers.every(a=>a===null||typeof a==='boolean')
  &&(!r.checked||(r.heard&&r.choice!==null&&typeof r.answers[r.index]==='boolean'))
  &&(!r.done||(r.index===length-1&&r.answers.every(a=>a!==null)))
}
export function upgradeSoundRound(round:StoredSoundRound,context:SoundRoundContext):SoundRound{
 if(isSoundRound(round))return round
 const words=bank(context),questions=round.targets.map((side,i)=>{
  const pair=context.pairs[round.pairs?.[i]??0]!
  return{word:pair[side],options:[...pair,...words.filter(w=>!pair.includes(w)).slice(0,2)]}
 }),answers=[...round.answers]
 if(!round.done){const used=new Set(questions.map(q=>q.word));for(const word of shuffle(words.filter(w=>!used.has(w)))){if(questions.length>=12)break;questions.push(question(word,context));answers.push(null)}}
 return{questions,index:round.index,choice:round.choice,heard:round.heard,checked:round.checked,answers,done:round.done}
}
