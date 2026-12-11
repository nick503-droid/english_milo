import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const browser=await chromium.launch()
try{
 const context=await browser.newContext();await returningProfile(context);const page=await context.newPage()
 await page.addInitScript(()=>{const Original=window.Audio;window.Audio=function(...args){const audio=new Original(...args);window.__grammarAudio=audio;return audio};window.Audio.prototype=Original.prototype})
 await page.goto('http://127.0.0.1:4173/#study');await page.evaluate(()=>navigator.serviceWorker.ready)
 await page.reload();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await context.setOffline(true);await page.reload()
 await page.getByRole('button',{name:'Crear mi plan de gramática',exact:true}).click();await page.getByRole('button',{name:'Abrir Future Perfect Continuous',exact:true}).click()
 await page.getByRole('button',{name:'Escuchar lectura',exact:true}).click()
 await page.waitForFunction(()=>window.__grammarAudio?.currentTime>.05&&window.__grammarAudio.readyState>=3)
 const result=await page.evaluate(async()=>{const audio=window.__grammarAudio,buffer=await(await fetch(audio.src)).arrayBuffer();return{offline:!navigator.onLine,source:new URL(audio.src).pathname,sampleRate:new DataView(buffer).getUint32(24,true),error:audio.error?.message||null}})
 assert.equal(result.offline,true);assert.equal(result.sampleRate,24000);assert.equal(result.error,null)
 await page.screenshot({path:'docs/grammar-0.5/offline-reading.png'})
 await writeFile('docs/grammar-0.5/offline-audio-qa.json',JSON.stringify(result,null,2));console.log('GRAMMAR_OFFLINE_READING',JSON.stringify(result))
}finally{await browser.close()}
