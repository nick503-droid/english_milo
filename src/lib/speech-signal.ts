export type SpeechEvidence={rms:number;peak:number;clippedRatio:number;speechSeconds:number;confidence:number|null}
export function signalStats(samples:Float32Array,sampleRate:number):Omit<SpeechEvidence,'confidence'>{
 let energy=0,peak=0,clipped=0,active=0
 const window=Math.max(1,Math.round(sampleRate*.02))
 for(let start=0;start<samples.length;start+=window){let local=0;const end=Math.min(start+window,samples.length);for(let i=start;i<end;i++){const value=samples[i]!;energy+=value*value;local+=value*value;peak=Math.max(peak,Math.abs(value));if(Math.abs(value)>=.99)clipped++}if(Math.sqrt(local/Math.max(1,end-start))>=.008)active+=end-start}
 return{rms:Math.sqrt(energy/Math.max(1,samples.length)),peak,clippedRatio:clipped/Math.max(1,samples.length),speechSeconds:active/sampleRate}
}
export function normalizeCapture(samples:Float32Array){
 let energy=0,peak=0;for(const sample of samples){energy+=sample*sample;peak=Math.max(peak,Math.abs(sample))}const rms=Math.sqrt(energy/Math.max(1,samples.length))
 if(rms<.004||peak===0)return samples
 const gain=Math.min(Math.max(1,Math.min(3,.05/rms)),.96/peak)
 return Float32Array.from(samples,value=>value*gain)
}
const normalize=(text:string)=>text.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()
export function assessSpeechAttempt(expected:string,actual:string,evidence:SpeechEvidence|null){
 if(!normalize(actual))return 'unheard' as const
 if(evidence&&(evidence.rms<.006||evidence.peak<.02||evidence.speechSeconds<.12))return 'uncertain' as const
 if(evidence?.confidence!==null&&evidence?.confidence!==undefined&&evidence.confidence<.45)return 'uncertain' as const
 return normalize(expected)===normalize(actual)?'recognized' as const:'different' as const
}
