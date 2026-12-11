import {_android} from 'playwright'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const exec=promisify(execFile),adb='C:/Users/Nick/AppData/Local/Android/Sdk/platform-tools/adb.exe',serial='emulator-5554',app='com.lumofamily.milo'
const command=async(...args)=>(await exec(adb,['-s',serial,...args],{maxBuffer:16*1024*1024})).stdout
assert.match(await command('shell','getprop','ro.boot.qemu.avd_name'),/Lumo_QA_API35/)
await command('install','-r','android/app/build/outputs/apk/debug/app-debug.apk')
await command('shell','am','force-stop',app);await command('shell','am','start','-W','-n',app+'/.MainActivity')
let device,code=0
try{
 device=(await _android.devices()).find(d=>d.serial()===serial)
 const page=await(await device.webView({pkg:app},{timeout:30000})).page();page.setDefaultTimeout(30000)
 await page.locator('.study-area-card').first().waitFor()
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')))
 assert.equal(saved.name,'QA Milo');assert.equal(saved.profile.age,12);assert.equal(saved.grammar.progress['present-simple'].sessions,1);assert.match(saved.notes['grammar:present-simple'],/I walk every morning/)
 await page.getByRole('button',{name:'Crear mi plan de gramática',exact:true}).click();await page.getByRole('button',{name:'Volver a mis frases',exact:true}).click()
 await page.getByRole('button',{name:'Repetir con el micrófono',exact:true}).click();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:90000})
 await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).click();await page.getByRole('button',{name:'Terminar grabación',exact:true}).waitFor()
 assert.match(await page.locator('.mic-area').innerText(),/10 segundos/)
 await page.getByRole('button',{name:'Terminar grabación',exact:true}).click();await page.locator('.feedback').waitFor({timeout:30000})
 await page.screenshot({path:'docs/grammar-0.5/android-grammar-voice.png'})
 const result={version:'0.5.0',updatedWithoutClearingData:true,profilePreserved:true,grammarSessionPreserved:true,writingPreserved:true,phraseCaptureLimitSeconds:10,microphoneCaptureAndFeedback:true,feedback:await page.locator('.feedback').innerText(),device:'Lumo_QA_API35',humanSpeechTested:false}
 await writeFile('docs/grammar-0.5/android-update-qa.json',JSON.stringify(result,null,2));console.log('ANDROID_UPDATE_AND_GRAMMAR_PHRASE_CAPTURE_OK',JSON.stringify(result))
}catch(error){console.error(error);code=1}finally{if(device)await Promise.race([device.close(),new Promise(resolve=>setTimeout(resolve,500))])}
process.exit(code)
