import { audioId } from './content'
import { reactive } from 'vue'
export const audioState=reactive({playing:false,error:''})
let current:HTMLAudioElement|null=null
let audioGeneration=0
export const currentAudioGeneration=()=>audioGeneration
let fragmentTimer:ReturnType<typeof setTimeout>|undefined
export function stopAudio(){audioGeneration++;if(fragmentTimer)clearTimeout(fragmentTimer);current?.pause();current=null;audioState.playing=false;window.speechSynthesis?.cancel()}
export async function speakFragment(stem:string,start:number,end:number){
 stopAudio();audioState.error='';const audio=new Audio(`/audio/${encodeURIComponent(stem)}.wav`);current=audio;audio.preservesPitch=true;audio.playbackRate=.8
 try{await new Promise<void>((resolve,reject)=>{audio.onloadedmetadata=()=>resolve();audio.onerror=()=>reject(new Error());audio.load()});if(current!==audio)return;audio.playbackRate=.8;audio.currentTime=Math.max(0,start-.07);await audio.play();if(current!==audio){audio.pause();return}audioState.playing=true;fragmentTimer=setTimeout(()=>{if(current===audio)stopAudio()},Math.max(.16,end+.1-Math.max(0,start-.07))/.8*1000)}catch{if(current===audio){audioState.playing=false;audioState.error='No pudimos reproducir el fragmento. Puedes escuchar la palabra completa.'}}
}
export async function speak(text:string,slow=false,asset=audioId(text)){
  stopAudio();audioState.error='';const audio=new Audio(`/audio/${asset}.wav`);current=audio;audio.preservesPitch=true;audio.playbackRate=slow?.78:1;audioState.playing=true
  audio.onended=()=>{audioState.playing=false};audio.onerror=()=>{if(current!==audio)return;current=null;fallback(text,slow)}
  try{await audio.play();return true}catch(e){if(current===audio){audioState.playing=false;audioState.error='No se pudo reproducir el audio. Pulsa escuchar para intentarlo de nuevo.'}return false}
}
function fallback(text:string,slow:boolean){audioState.playing=false;if(!window.speechSynthesis){audioState.error='Este audio no está disponible en el dispositivo.';return}const voices=window.speechSynthesis.getVoices();const voice=voices.filter(v=>v.lang.startsWith('en')&&v.localService).sort((a,b)=>Number(/natural|neural|enhanced/i.test(b.name))-Number(/natural|neural|enhanced/i.test(a.name)))[0];if(!voice){audioState.error='Esta expresión necesita una voz inglesa local del dispositivo. Los audios de la biblioteca sí vienen incluidos.';return}const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=slow?.78:1;audioState.playing=true;u.onend=()=>audioState.playing=false;u.onerror=()=>{audioState.playing=false;audioState.error='La voz del dispositivo no está disponible.'};window.speechSynthesis.speak(u)}
