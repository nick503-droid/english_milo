import {_android} from 'playwright'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const exec=promisify(execFile),adb='C:/Users/Nick/AppData/Local/Android/Sdk/platform-tools/adb.exe',serial='emulator-5554',app='com.lumofamily.milo'
const command=async(...args)=>(await exec(adb,['-s',serial,...args],{maxBuffer:16*1024*1024})).stdout
assert.match(await command('shell','getprop','ro.boot.qemu.avd_name'),/Lumo_QA_API35/)
await command('install','-r','android/app/build/outputs/apk/debug/app-debug.apk')
await command('shell','pm','grant',app,'android.permission.RECORD_AUDIO')
await command('shell','am','force-stop',app);await command('shell','am','start','-W','-n',app+'/.MainActivity')
let device,code=0
await mkdir('docs/pronunciation-0.6',{recursive:true})
try{
 device=(await _android.devices()).find(d=>d.serial()===serial)
 const page=await(await device.webView({pkg:app},{timeout:30000})).page();page.setDefaultTimeout(30000)
 page.on('pageerror',e=>console.log('PAGE_ERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log('BROWSER_ERROR',m.text().slice(0,250))})
 await page.locator('.app-shell').waitFor()
 if(await page.locator('.welcome').count())throw new Error('Unexpected onboarding in existing dedicated QA profile')
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')))
 console.log('PRESERVED_PROFILE',before?.name,before?.activities?.length,Object.keys(before?.grammar?.progress||{}))
 await page.evaluate(()=>location.hash='speak');await page.locator('.speaking-topics>button').first().click()
 const start=Date.now();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:120000});const modelPreparedSeconds=(Date.now()-start)/1000;console.log('NATIVE_MODEL_READY_SECONDS',modelPreparedSeconds)
 async function upload(stem){await page.evaluate(async stem=>{const blob=await(await fetch('/audio/'+stem+'.wav')).blob(),file=new File([blob],stem+'.wav',{type:'audio/wav'}),dt=new DataTransfer();dt.items.add(file);const input=document.querySelector('.lesson input[type=file]');input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}))},stem);await page.locator('.feedback').waitFor({timeout:60000});return page.locator('.voice-score-ring b').innerText()}
 const positive=await upload('mother');assert.match(positive,/100/);assert.equal(await page.locator('.feedback.success').count(),1);await page.screenshot({path:'docs/pronunciation-0.6/android-positive.png'})
 const negative=await upload('father');assert.equal(await page.locator('.feedback.neutral').count(),1)
 await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).click();await page.getByRole('button',{name:'Terminar grabación',exact:true}).waitFor();await page.waitForTimeout(1000);await page.getByRole('button',{name:'Terminar grabación',exact:true}).click();await page.locator('.feedback').waitFor({timeout:60000})
 const capture=await page.locator('.feedback').innerText();assert.equal(await page.locator('.recording-playback audio').count(),1)
 await page.getByRole('button',{name:'Cerrar',exact:true}).click()
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')))
 assert.equal(after.name,before.name);assert.deepEqual(after.grammar,before.grammar);assert.deepEqual(after.notes,before.notes)
 const result={version:'0.6.0',device:'Lumo_QA_API35',updatedWithoutClearingData:true,profileAndGrammarPreserved:true,modelPreparedSeconds,totalTestSeconds:(Date.now()-start)/1000,positive,negative,microphoneCapture:true,captureFeedback:capture,physicalPhoneTested:false,humanSpeechTested:false}
 await writeFile('docs/pronunciation-0.6/android-qa.json',JSON.stringify(result,null,2));console.log('ANDROID_PHONETIC_ENGINE_OK',JSON.stringify(result))
}catch(error){console.error(error);code=1}finally{if(device)await Promise.race([device.close(),new Promise(resolve=>setTimeout(resolve,500))])}
process.exit(code)
