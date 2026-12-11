import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const browser=await chromium.launch()
try{
 const context=await browser.newContext();await returningProfile(context);const page=await context.newPage()
 await page.goto('http://127.0.0.1:4173/#sounds/th-air')
 await page.waitForFunction(async()=>(await navigator.serviceWorker.getRegistration())?.active?.state==='activated',{},{timeout:120000})
 console.log('OFFLINE_WORKER_READY',await page.evaluate(async()=>({scope:(await navigator.serviceWorker.getRegistration())?.scope,controlled:Boolean(navigator.serviceWorker.controller),caches:await caches.keys()})))
 await page.reload();await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),{},{timeout:120000})
 // Warm the included model, then verify its Cache API entry is complete before taking the browser offline.
 await page.locator('.sound-tabs').getByRole('button',{name:'Hablar',exact:true}).click();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:120000})
 await page.waitForFunction(async()=>Boolean(await (await caches.open('milo-phonetic-timit-q4-v1')).match('/models/phoneme-en.bin')),{},{timeout:60000})
 await context.setOffline(true);await page.reload();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:120000})
 await page.getByRole('button',{name:'Descubrir',exact:true}).click();assert.equal(await page.locator('.sound-word-grid article').count(),18)
 await page.evaluate(()=>{window.__offlineSound=[];const Native=Audio;window.Audio=function(...args){const a=new Native(...args);window.__offlineSound.push(a);return a};window.Audio.prototype=Native.prototype})
 await page.getByRole('button',{name:'Escuchar healthy',exact:true}).click();await page.waitForFunction(()=>window.__offlineSound.at(-1)?.currentTime>.03)
 await page.getByRole('button',{name:'Distinguir',exact:true}).click();await page.locator('.sound-listening-bank').getByRole('button',{name:'Escuchar math',exact:true}).click();await page.waitForFunction(()=>window.__offlineSound.at(-1)?.currentTime>.03)
 const wordAsset=await page.evaluate(()=>new URL(window.__offlineSound.at(-1).src).pathname);assert.match(wordAsset,/\/audio\/math\.wav$/)
 await page.getByRole('button',{name:'Leer',exact:true}).click();assert.equal(await page.locator('.sound-reading>article').count(),15);await page.getByRole('button',{name:'Escuchar línea 15',exact:true}).click();await page.waitForFunction(()=>window.__offlineSound.at(-1)?.currentTime>.03)
 const report={offlineReload:true,newWordAudio:true,wordOnlyContrastAsset:wordAsset,expandedReadingAudio:true,localEngineReadyOffline:true,syntheticPlaybackOnly:true}
 await writeFile('docs/sounds-0.9/offline-qa.json',JSON.stringify(report,null,2));console.log('SOUNDS_OFFLINE_OK',JSON.stringify(report))
}finally{await browser.close()}
