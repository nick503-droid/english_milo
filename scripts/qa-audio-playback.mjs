import {returningProfile} from './qa-profile.mjs'
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
const context=await browser.newContext()
await returningProfile(context)
const page=await context.newPage()
const results={}
await page.addInitScript(()=>{
 const Original=window.Audio
 window.Audio=function(...args){const audio=new Original(...args);window.__referenceAudio=audio;return audio}
 window.Audio.prototype=Original.prototype
})
async function inspect(){
 await page.waitForFunction(()=>window.__referenceAudio?.readyState>=3&&window.__referenceAudio.currentTime>.05)
 return page.evaluate(()=>{const a=window.__referenceAudio;return{source:new URL(a.src).pathname,duration:a.duration,rate:a.playbackRate,preservesPitch:a.preservesPitch,error:a.error?.message||null}})
}
try{
 await page.goto('http://127.0.0.1:4173/#learn')
 await page.locator('.topic-main').first().click()
 await page.getByRole('button',{name:'Explorar palabras',exact:true}).click()
 await page.getByRole('button',{name:'Escuchar',exact:true}).click()
 results.normal=await inspect()
 assert.equal(results.normal.rate,1)
 assert.equal(results.normal.error,null)
 await page.getByRole('button',{name:'Más lento',exact:true}).click()
 results.slow=await inspect()
 assert.equal(results.slow.rate,.78)
 assert.equal(results.slow.preservesPitch,true)
 await page.getByRole('button',{name:'Cerrar',exact:true}).click()
 await page.evaluate(()=>navigator.serviceWorker.ready)
 await page.reload()
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await context.setOffline(true)
 await page.reload()
 await page.locator('.topic-main').first().click()
 await page.getByRole('button',{name:'Explorar palabras',exact:true}).click()
 await page.getByRole('button',{name:'Escuchar',exact:true}).click()
 results.offline=await inspect()
 assert.equal(results.offline.error,null)
 await writeFile('docs/voice-playback-qa.json',JSON.stringify(results,null,2))
 console.log(JSON.stringify(results))
}finally{await browser.close()}
