import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const browser=await chromium.launch(),context=await browser.newContext({serviceWorkers:'block'});await returningProfile(context)
try{
 const page=await context.newPage();await page.addInitScript(()=>{
  sessionStorage.setItem('qa-update-boots',String(Number(sessionStorage.getItem('qa-update-boots')||0)+1))
  let found;const registration={waiting:null,installing:null,addEventListener:(type,callback)=>{if(type==='updatefound')found=callback}}
  Object.defineProperty(navigator,'serviceWorker',{value:{register:async()=>registration,ready:Promise.resolve(registration),controller:{},addEventListener:()=>{}}})
  window.__activateUpdate=()=>{registration.installing={state:'installed',addEventListener:(type,callback)=>callback()};found()}
 });await page.goto('http://127.0.0.1:4173/#study');await page.waitForTimeout(250);await page.evaluate(()=>window.__activateUpdate())
 await page.getByRole('button',{name:'Actualizar ahora',exact:true}).click();await page.waitForFunction(()=>Number(sessionStorage.getItem('qa-update-boots'))>=2);assert.equal(await page.locator('.study-area-card').count(),4);console.log('ALREADY_ACTIVATED_SERVICE_WORKER_UPDATE_RELOADS_OK')
}finally{await browser.close()}
