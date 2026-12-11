import {reactive} from 'vue'
import {Capacitor} from '@capacitor/core'
import {stopAudio} from './audio'
import {resampleSpeech,type PronunciationResult} from './pronunciation'

export const speechState=reactive({status:'idle' as 'idle'|'loading'|'ready'|'requesting'|'listening'|'processing'|'error',error:'',partial:'',level:0,progress:0,elapsed:0,hasSpeech:false,autoStop:false,captureBackend:'',evidence:null as null|{rms:number;peak:number;clippedRatio:number;speechSeconds:number;confidence:number|null}})
let worker:Worker|undefined,ready=false,loading:Promise<void>|undefined,requestId=0,generation=0
let finishCapture:(cancel?:boolean)=>void=()=>{}
const requests=new Map<number,{resolve:(result:any)=>void;reject:(error:Error)=>void;timer:ReturnType<typeof setTimeout>}>()
function getWorker(){
 if(worker)return worker
 worker=new Worker(new URL('./phoneme-worker.ts',import.meta.url),{type:'module'})
 worker.onmessage=event=>{const m=event.data;if(m.type==='progress'){speechState.progress=Math.min(98,Math.round(m.loaded/m.total*100));return}const request=requests.get(m.id);if(!request)return;clearTimeout(request.timer);requests.delete(m.id);if(m.type==='error'){console.warn('Milo phonetic engine:',m.message);request.reject(new Error('No pudimos completar el análisis en este dispositivo. Cierra otras aplicaciones y vuelve a intentarlo con una palabra corta.'))}else request.resolve(m.result??m)}
 worker.onerror=()=>{const error=new Error('El entrenador de voz no pudo iniciarse. Cierra otras aplicaciones y vuelve a intentarlo.');for(const request of requests.values()){clearTimeout(request.timer);request.reject(error)}requests.clear();worker?.terminate();worker=undefined;ready=false}
 return worker
}
function request(type:string,data:Record<string,unknown>={},transfer:Transferable[]=[]){return new Promise<any>((resolve,reject)=>{const id=++requestId;const timer=setTimeout(()=>{requests.delete(id);reject(new Error('El análisis tarda demasiado en este dispositivo. Prueba una referencia más corta.'))},120000);requests.set(id,{resolve,reject,timer});getWorker().postMessage({id,type,...data},transfer)})}
export async function prepareSpeech(){
 if(ready)return
 if(loading)return loading
 speechState.status='loading';speechState.error='';speechState.progress=0
 loading=request('init',{cache:!Capacitor.isNativePlatform()}).then(()=>{ready=true;speechState.progress=100;if(speechState.status==='loading')speechState.status='ready'}).catch(error=>{speechState.status='error';speechState.error=error.message;throw error}).finally(()=>loading=undefined)
 return loading
}
export function warmSpeech(){void prepareSpeech().catch(()=>{})}
export function stopListening(cancel=false){if(cancel)generation++;finishCapture(cancel);if(cancel&&['requesting','processing','listening'].includes(speechState.status))speechState.status=ready?'ready':'idle'}
function context(){try{return new AudioContext({sampleRate:16000})}catch{return new AudioContext()}}
async function assess(samples:Float32Array,expected:string){return await request('assess',{samples,expected},[samples.buffer]) as PronunciationResult}

export async function startListening(onResult:(result:PronunciationResult,recording:string|null)=>void,maxSeconds=8,expected=''){
 const capture=++generation;await prepareSpeech();if(capture!==generation)return
 if(!navigator.mediaDevices?.getUserMedia)throw new Error('El micrófono necesita HTTPS o localhost y un navegador compatible.')
 stopAudio();speechState.error='';speechState.partial='';speechState.evidence=null;speechState.elapsed=0;speechState.hasSpeech=false;speechState.status='requesting'
 let stream:MediaStream
 try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:false})}catch{if(capture!==generation)return;speechState.status='ready';throw new Error('No se pudo acceder al micrófono. Permite su uso en la configuración y vuelve a intentarlo.')}
 if(capture!==generation){stream.getTracks().forEach(t=>t.stop());return}
 let audioContext:AudioContext|undefined,source:MediaStreamAudioSourceNode|undefined,node:AudioWorkletNode|ScriptProcessorNode|undefined,mute:GainNode|undefined,recorder:MediaRecorder|undefined
 let timer:ReturnType<typeof setTimeout>|undefined,ticker:ReturnType<typeof setInterval>|undefined,released=false,done=false,delivered=false,started=0,lastVoice=0,voiceSeconds=0
 const chunks:Float32Array[]=[],blobs:Blob[]=[];let recording:Promise<string|null>=Promise.resolve(null),flush=()=>Promise.resolve()
 const release=()=>{if(released)return;released=true;if(timer)clearTimeout(timer);if(ticker)clearInterval(ticker);if(node instanceof ScriptProcessorNode)node.onaudioprocess=null;node?.disconnect();source?.disconnect();mute?.disconnect();if(recorder?.state==='recording')recorder.stop();stream.getTracks().forEach(t=>t.stop());if(audioContext&&audioContext.state!=='closed')void audioContext.close();speechState.level=0}
 const cancel=()=>{if(delivered)return;delivered=true;done=true;release();chunks.length=0;void recording.then(url=>{if(url)URL.revokeObjectURL(url)});speechState.status=ready?'ready':'idle'}
 finishCapture=(canceled=false)=>{if(canceled){cancel();return}if(done)return;done=true;speechState.status='processing';void(async()=>{
  await flush();release();if(capture!==generation||delivered){cancel();return}
  const length=chunks.reduce((sum,c)=>sum+c.length,0),pcm=new Float32Array(length);let offset=0;for(const chunk of chunks){pcm.set(chunk,offset);offset+=chunk.length}chunks.length=0
  const url=await recording
  try{const result=await assess(resampleSpeech(pcm,audioContext!.sampleRate),expected);if(capture!==generation||delivered){if(url)URL.revokeObjectURL(url);return}delivered=true;speechState.evidence={...result.quality,confidence:null};speechState.status='ready';finishCapture=()=>{};onResult(result,url)}catch(error){if(url)URL.revokeObjectURL(url);if(capture===generation){speechState.status='ready';speechState.error=error instanceof Error?error.message:'No pudimos analizar este intento.'}}
 })()}
 const consume=(samples:Float32Array)=>{if(released||delivered)return;chunks.push(samples.slice());let energy=0,peak=0;for(const value of samples){energy+=value*value;peak=Math.max(peak,Math.abs(value))}const rms=Math.sqrt(energy/Math.max(1,samples.length));speechState.level=Math.min(1,rms*14);if(rms>.007&&peak>.022){lastVoice=performance.now();voiceSeconds+=samples.length/audioContext!.sampleRate;speechState.hasSpeech=true}}
 try{
  audioContext=context();await audioContext.resume();if(capture!==generation||released){cancel();return}
  source=audioContext.createMediaStreamSource(stream);mute=audioContext.createGain();mute.gain.value=0
  try{
   await audioContext.audioWorklet.addModule(new URL('/runtime/milo-recorder-worklet.js',location.origin).href)
   if(capture!==generation||released){cancel();return}
   const worklet=new AudioWorkletNode(audioContext,'milo-pcm-recorder');let flushed:()=>void=()=>{}
   worklet.port.onmessage=e=>{if(e.data.samples)consume(e.data.samples);if(e.data.flushed)flushed()}
   flush=()=>new Promise<void>(resolve=>{const timeout=setTimeout(resolve,200);flushed=()=>{clearTimeout(timeout);resolve()};worklet.port.postMessage('flush')})
   node=worklet;speechState.captureBackend='worklet'
  }catch{
   if(capture!==generation||released){cancel();return}
   const fallback=audioContext.createScriptProcessor(2048,1,1);fallback.onaudioprocess=e=>consume(e.inputBuffer.getChannelData(0));node=fallback;speechState.captureBackend='legacy'
  }
  if(typeof MediaRecorder!=='undefined'){try{recorder=new MediaRecorder(stream);recording=new Promise(resolve=>{recorder!.ondataavailable=e=>{if(e.data.size)blobs.push(e.data)};recorder!.onstop=()=>resolve(blobs.length?URL.createObjectURL(new Blob(blobs,{type:recorder!.mimeType})):null)});recorder.start()}catch{recording=Promise.resolve(null)}}
  source.connect(node!);node!.connect(mute);mute.connect(audioContext.destination);started=performance.now();speechState.autoStop=expected.trim().split(/\s+/).length===1
  ticker=setInterval(()=>{const now=performance.now();speechState.elapsed=(now-started)/1000;if(speechState.autoStop&&voiceSeconds>=.18&&now-started>1400&&now-lastVoice>1000)finishCapture()},100)
  timer=setTimeout(()=>finishCapture(),Math.max(8,Math.min(20,Number.isFinite(maxSeconds)?maxSeconds:8))*1000);speechState.status='listening'
 }catch(error){release();if(capture!==generation)return;speechState.status='ready';throw error}
}

export async function assessAudioFile(file:File,expected:string):Promise<{result:PronunciationResult;recording:string}>{
 const own=++generation;await prepareSpeech();if(own!==generation)throw new Error('Intento cancelado.');const audioContext=context();speechState.error='';speechState.evidence=null
 try{
  if(file.size>32*1024*1024)throw new Error('Elige una grabación de hasta 20 segundos y menos de 32 MB.')
  const buffer=await audioContext.decodeAudioData(await file.arrayBuffer());if(buffer.duration>20)throw new Error('Selecciona un audio de hasta 20 segundos.')
  if(own!==generation)throw new Error('Intento cancelado.')
  let channel=0,best=-1;for(let c=0;c<buffer.numberOfChannels;c++){let energy=0;for(const value of buffer.getChannelData(c))energy+=value*value;if(energy>best){best=energy;channel=c}}
  speechState.status='processing';const result=await assess(resampleSpeech(buffer.getChannelData(channel),buffer.sampleRate),expected)
  if(own!==generation)throw new Error('Intento cancelado.')
  speechState.evidence={...result.quality,confidence:null};return{result,recording:URL.createObjectURL(file)}
 }finally{if(audioContext.state!=='closed')await audioContext.close();if(own===generation)speechState.status='ready'}
}
