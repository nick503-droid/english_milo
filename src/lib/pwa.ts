import {reactive} from 'vue'
import {Capacitor} from '@capacitor/core'
import {speechState} from './voice-engine'
import {audioState} from './audio'
export const pwaState=reactive({offlineReady:false,updateAvailable:false})
let registration:ServiceWorkerRegistration|undefined
let refreshQueued=false,refreshTimer:ReturnType<typeof setTimeout>|undefined,lastCheck=0
function busy(){const active=document.activeElement as HTMLElement|null;return ['loading','requesting','listening','processing'].includes(speechState.status)||audioState.playing||Boolean(active&&(active.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(active.tagName)))}
function refreshWhenReady(){if(refreshQueued)return;refreshQueued=true;const attempt=()=>{if(busy()){refreshTimer=setTimeout(attempt,1000);return}location.reload()};refreshTimer=setTimeout(attempt,250)}
function checkUpdate(){if(!registration||!navigator.onLine||document.visibilityState==='hidden'||Date.now()-lastCheck<30000)return;lastCheck=Date.now();void registration.update?.().catch(()=>{})}
export async function registerPwa(){
  if(Capacitor.isNativePlatform()||!('serviceWorker'in navigator)||!import.meta.env.PROD)return
  try{
    const previouslyControlled=Boolean(navigator.serviceWorker.controller)
    navigator.serviceWorker.addEventListener('controllerchange',()=>{pwaState.offlineReady=true;if(previouslyControlled){pwaState.updateAvailable=true;refreshWhenReady()}})
    registration=await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'})
    pwaState.updateAvailable=Boolean(registration.waiting)
    navigator.serviceWorker.ready.then(()=>{pwaState.offlineReady=Boolean(navigator.serviceWorker.controller)})
    registration.addEventListener('updatefound',()=>{const worker=registration!.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)pwaState.updateAvailable=true})})
    window.addEventListener('focus',checkUpdate);window.addEventListener('online',checkUpdate);document.addEventListener('visibilitychange',checkUpdate);setInterval(checkUpdate,60000)
    checkUpdate()
  }catch{/* Local development and unavailable offline storage still allow online use. */}
}
export function applyPwaUpdate(){if(!registration)return;if(refreshTimer)clearTimeout(refreshTimer);if(!registration.waiting){location.reload();return}let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!refreshing){refreshing=true;location.reload()}},{once:true});registration.waiting.postMessage({type:'SKIP_WAITING'})}
