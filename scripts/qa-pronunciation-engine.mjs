import {chromium} from 'playwright'
import {readdir,readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const assets=await readdir('dist/assets'),worker='/assets/'+assets.find(n=>/^phoneme-worker-.*\.js$/.test(n)),pack=JSON.parse(await readFile('public/models/phoneme-references.json','utf8'))
const targets=['mother','father','sister','brother','friend','do','he','two','read','water','cook',...Object.values(pack.references).filter(r=>r.text.endsWith('.')).map(r=>r.text)]
const browser=await chromium.launch()
try{
 const page=await browser.newPage();await page.goto('http://127.0.0.1:4173/models/NOTICE.txt')
 const results=await page.evaluate(async({workerURL,targets})=>{
  const worker=new Worker(workerURL,{type:'module'}),pending=new Map();let id=0
  const call=(type,data={})=>new Promise((resolve,reject)=>{const key=++id,timer=setTimeout(()=>reject(new Error('Worker timeout')),120000);pending.set(key,{resolve,reject,timer});worker.postMessage({id:key,type,...data})})
  worker.onmessage=e=>{const p=pending.get(e.data.id);if(!p)return;clearTimeout(p.timer);pending.delete(e.data.id);if(e.data.type==='error')p.reject(new Error(e.data.message));else p.resolve(e.data.result||e.data)}
  const start=performance.now();await call('init',{cache:false});const audio=new AudioContext({sampleRate:16000}),pack=await(await fetch('/models/phoneme-references.json')).json(),results=[]
  for(const target of targets){const reference=pack.references[target.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()];const buffer=await audio.decodeAudioData(await(await fetch('/audio/'+reference.audio+'.wav')).arrayBuffer());const r=await call('assess',{expected:target,samples:buffer.getChannelData(0)});results.push({target,status:r.status,score:r.score,coverage:r.coverage,passed:r.passed,phones:r.phones,words:r.words,extras:r.extras,seconds:r.secondsToAnalyze})}
  worker.terminate();await audio.close();return {results,totalSeconds:(performance.now()-start)/1000}
 },{workerURL:worker,targets})
 for(const r of results.results)console.log('REFERENCE',r.target,r.score,r.passed,r.seconds)
 assert.equal(results.results[0].passed,true);assert.ok(results.results.every(r=>r.score!==null&&r.words.length>0));await mkdir('docs/pronunciation-0.6',{recursive:true});await writeFile('docs/pronunciation-0.6/reference-engine-qa.json',JSON.stringify({syntheticOnly:true,notHumanAccuracyBenchmark:true,...results},null,2))
}finally{await browser.close()}
