import {chromium} from 'playwright'
import {readdir,writeFile,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const worker='/assets/'+(await readdir('dist/assets')).find(n=>/^phoneme-worker-.*\.js$/.test(n))
const args=process.argv.slice(2),requested=[];let targetsFile='',reportPath='docs/sounds-0.8/engine-qa.json'
for(let i=0;i<args.length;i++){if(args[i]==='--targets-file')targetsFile=args[++i];else if(args[i]==='--report')reportPath=args[++i];else requested.push(args[i])}
const targets=targetsFile?JSON.parse(await readFile(targetsFile,'utf8')):requested.length?requested:JSON.parse(await readFile('tmp/sound-word-targets.json','utf8'))
const browser=await chromium.launch()
try{
 const page=await browser.newPage();page.on('console',message=>{if(message.text().startsWith('SOUND_PROGRESS'))console.log(message.text())});await page.goto('http://127.0.0.1:4173/models/NOTICE.txt')
 const result=await page.evaluate(async({workerURL,targets})=>{
  const worker=new Worker(workerURL,{type:'module'}),pending=new Map();let id=0
  const call=(type,data={})=>new Promise((resolve,reject)=>{const key=++id,timer=setTimeout(()=>reject(new Error('worker timeout')),120000);pending.set(key,{resolve,reject,timer});worker.postMessage({id:key,type,...data})})
  worker.onmessage=e=>{const p=pending.get(e.data.id);if(!p)return;clearTimeout(p.timer);pending.delete(e.data.id);if(e.data.type==='error')p.reject(new Error(e.data.message));else p.resolve(e.data.result||e.data)}
  await call('init',{cache:false});const pack=await(await fetch('/models/phoneme-references.json')).json(),audio=new AudioContext({sampleRate:16000}),results=[]
  for(const text of targets){const key=text.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim(),ref=pack.references[key],buffer=await audio.decodeAudioData(await(await fetch('/audio/'+ref.audio+'.wav')).arrayBuffer()),r=await call('assess',{expected:text,samples:buffer.getChannelData(0)});results.push({text,score:r.score,passed:r.passed,status:r.status,phones:r.heardPhones});if(results.length%20===0)console.log('SOUND_PROGRESS',results.length,'/',targets.length,text)}
  worker.terminate();await audio.close();return results
 },{workerURL:worker,targets})
 for(const r of result)console.log('SOUND_REFERENCE',r.text,r.score,r.passed)
 await writeFile(reportPath,JSON.stringify({syntheticOnly:true,humanAccuracyMeasured:false,results:result},null,2))
 assert.ok(result.every(r=>r.status==='scored'&&r.score!==null));for(const word of ['this','these','weather','three','ship','sheep'].filter(w=>targets.includes(w)))assert.ok(result.find(r=>r.text===word)?.passed,word)
}finally{await browser.close()}
