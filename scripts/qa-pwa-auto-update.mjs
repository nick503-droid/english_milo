import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const browser=await chromium.launch()
try{
 const context=await browser.newContext({serviceWorkers:'block'});await returningProfile(context)
 await context.addInitScript(()=>{
  sessionStorage.setItem('milo-update-boots',String(Number(sessionStorage.getItem('milo-update-boots')||0)+1))
  let found;const controllerChanges=[]
  const registration={waiting:null,installing:null,update:async()=>{},addEventListener:(type,callback)=>{if(type==='updatefound')found=callback}}
  Object.defineProperty(navigator,'serviceWorker',{value:{register:async()=>registration,ready:Promise.resolve(registration),controller:{},addEventListener:(type,callback)=>{if(type==='controllerchange')controllerChanges.push(callback)}}})
  window.__newMiloWorker=()=>{registration.installing={state:'installed',addEventListener:(type,callback)=>callback()};found();for(const callback of controllerChanges)callback()}
 })
 const page=await context.newPage();await page.goto('http://127.0.0.1:4173/#settings')
 await page.getByPlaceholder('Tu nombre',{exact:true}).fill('QA actualización')
 await page.evaluate(()=>window.__newMiloWorker())
 await page.waitForTimeout(1300)
 assert.equal(await page.evaluate(()=>Number(sessionStorage.getItem('milo-update-boots'))),1,'editing must defer the reload')
 await page.getByRole('heading',{name:'A tu manera.',exact:true}).click()
 await page.waitForFunction(()=>Number(sessionStorage.getItem('milo-update-boots'))>=2)
 assert.equal(await page.getByPlaceholder('Tu nombre',{exact:true}).inputValue(),'QA actualización')
 await writeFile('docs/sounds-0.9/pwa-update-qa.json',JSON.stringify({autoReloadAfterActivation:true,deferredWhileEditing:true,profilePreserved:true,syntheticWorkerLifecycle:true},null,2))
 console.log('PWA_AUTO_UPDATE_PRESERVES_EDITING_AND_PROFILE')
}finally{await browser.close()}
