import * as ort from 'onnxruntime-web/wasm'
import {preparePhoneAudio,scorePhoneLogits,pronunciationKey,unscored,type PhoneTemplatePack} from './pronunciation'

let session:ort.InferenceSession|undefined
let loading:Promise<void>|undefined
let pack:PhoneTemplatePack
let cacheModel=true
async function infer(audio:Float32Array){
 // Bound transformer attention memory for long sentences; overlap retains context at joins.
 const core=16000*5,overlap=16000*.4,pieces:Float32Array[]=[];let vocab=0,frames=0
 for(let from=0;from<audio.length;from+=core){
  const left=Math.max(0,from-overlap),right=Math.min(audio.length,from+core+overlap),part=audio.subarray(left,right)
  const input=new ort.Tensor('float32',part,[1,part.length]);const outputs=await session!.run({input_values:input});const output=outputs[session!.outputNames[0]!]!
  vocab=output.dims[2]!;const first=from===0?0:Math.round((from-left)/320),last=right===audio.length?output.dims[1]!:Math.round((from+core-left)/320)
  pieces.push((output.data as Float32Array).slice(first*vocab,last*vocab));frames+=last-first
  input.dispose();output.dispose()
 }
 const logits=new Float32Array(frames*vocab);let offset=0;for(const piece of pieces){logits.set(piece,offset);offset+=piece.length}
 return{logits,frames,vocab}
}
async function initialize(){
 if(session)return
 if(loading)return loading
 loading=(async()=>{
  ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths={mjs:new URL('/runtime/ort-wasm-simd-threaded.mjs',location.origin).href,wasm:new URL('/runtime/ort-wasm-simd-threaded.wasm',location.origin).href};ort.env.logLevel='error'
  pack=await(await fetch('/models/phoneme-references.json')).json()
  const cache=cacheModel&&typeof caches!=='undefined'?await caches.open('milo-phonetic-timit-q4-v1').catch(()=>undefined):undefined
  let response=await cache?.match('/models/phoneme-en.bin')
  if(!response){response=await fetch('/models/phoneme-en.bin');if(response.ok&&cache)void cache.put('/models/phoneme-en.bin',response.clone()).catch(()=>{})}
  if(!response.ok)throw new Error('No se pudo abrir el modelo fonético incluido.')
  const total=Number(response.headers.get('content-length'))||241205427
  const chunks:Uint8Array[]=[];let received=0;const reader=response.body?.getReader()
  if(!reader)throw new Error('No pudimos leer el modelo fonético.')
  while(true){const {done,value}=await reader.read();if(done)break;chunks.push(value);received+=value.length;postMessage({type:'progress',loaded:received,total})}
  const bytes=new Uint8Array(received);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}chunks.length=0
  session=await ort.InferenceSession.create(bytes,{executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false})
 })().finally(()=>loading=undefined)
 return loading
}
let queue=Promise.resolve()
async function handle(data:any){
 const {id,type,samples,expected}=data
 try{
  if(type==='init')cacheModel=data.cache!==false
  await initialize()
  if(type==='init'){postMessage({id,type:'ready'});return}
  const start=performance.now(),reference=pack.references[pronunciationKey(expected||'')]
  const {normalized:audio,quality}=preparePhoneAudio(samples as Float32Array)
  if(type==='assess'){
   if(!reference){postMessage({id,type:'assessment',result:unscored('unsupported','Esta expresión todavía no tiene una referencia fonética. Prueba una de la biblioteca.',quality)});return}
   if(quality.peak<.018||quality.rms<.0045||quality.speechSeconds<.1){postMessage({id,type:'assessment',result:unscored(quality.peak<.006?'unheard':'uncertain','Tu voz llegó demasiado bajita o breve. Acércate un poco al micrófono y vuelve a intentarlo.',quality,reference.audio)});return}
   if(quality.clippedRatio>.025){postMessage({id,type:'assessment',result:unscored('uncertain','La grabación se saturó. Aléjate un poco del micrófono y prueba con una voz cómoda.',quality,reference.audio)});return}
  }
  const {logits:outputData,frames,vocab}=await infer(audio)
  if(type==='assess'){
   const result=scorePhoneLogits(outputData,frames,vocab,reference!,quality,pack.labels,pack.version)
   result.secondsToAnalyze=Math.round(performance.now()-start)/1000
   postMessage({id,type:'assessment',result})
  }else postMessage({id,type:'logits',logits:outputData,frames,vocab},[outputData.buffer] as any)
 }catch(error){postMessage({id,type:'error',message:error instanceof Error?error.message:String(error)})}
}
self.onmessage=(event:MessageEvent)=>{queue=queue.then(()=>handle(event.data))}
