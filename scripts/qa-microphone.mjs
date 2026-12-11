import {returningProfile} from './qa-profile.mjs'
import {chromium} from '@playwright/test'
import path from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream',`--use-file-for-fake-audio-capture=${path.resolve('tmp/microphone.wav')}`]})
const context=await browser.newContext({permissions:['microphone']});await returningProfile(context);const page=await context.newPage()
try{
 await page.addInitScript(()=>{
  window.__micStreams=[];window.__micCalls=0;window.__micDelay=0
  const original=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
  navigator.mediaDevices.getUserMedia=async(...args)=>{
   window.__micCalls++
   const stream=await original(...args);window.__micStreams.push(stream)
   if(window.__micDelay)await new Promise(r=>setTimeout(r,window.__micDelay))
   return stream
  }
 })
 await page.goto('http://127.0.0.1:4173/#speak')
 await page.locator('.speaking-topics>button').first().click()
 await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:100000})
 assert.equal(await page.evaluate(()=>window.__micCalls),0)
 console.log('NO_MICROPHONE_DURING_PRELOAD')
 // Closing the dialog while permission is pending must release a late stream.
 await page.evaluate(()=>window.__micDelay=700)
 await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).click()
 await page.waitForFunction(()=>window.__micStreams.length===1)
 await page.getByRole('button',{name:'Cerrar',exact:true}).click()
 await page.waitForFunction(()=>window.__micStreams[0].getTracks().every(t=>t.readyState==='ended'))
 console.log('PENDING_PERMISSION_CANCELLED_AND_TRACKS_RELEASED')
 await page.evaluate(()=>window.__micDelay=0)
 await page.locator('.speaking-topics>button').first().click()
 await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).click()
 await page.getByRole('button',{name:'Terminar grabación',exact:true}).waitFor()
 await page.locator('.feedback').waitFor({timeout:45000})
 console.log('MICROPHONE_RESULT',await page.locator('.feedback').innerText())
 assert.equal(await page.locator('.feedback.success').count(),1)
 console.log('PLAYBACK',await page.locator('audio[controls]').count())
 await page.getByRole('button',{name:'Cerrar',exact:true}).click()
 console.log('MICROPHONE_CLEANUP',await page.evaluate(()=>document.querySelectorAll('.recording-playback').length))
 assert.equal(await page.evaluate(()=>window.__micStreams.every(s=>s.getTracks().every(t=>t.readyState==='ended'))),true)
 // The permission error remains recoverable from the same record button.
 const denied=await browser.newContext();await returningProfile(denied)
 const deniedPage=await denied.newPage()
 await deniedPage.addInitScript(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Denied','NotAllowedError')}})
 await deniedPage.goto('http://127.0.0.1:4173/#speak')
 await deniedPage.locator('.speaking-topics>button').first().click()
 await deniedPage.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:100000})
 await deniedPage.getByRole('button',{name:'Grabar pronunciación',exact:true}).click()
 await deniedPage.getByRole('alert').filter({hasText:'No se pudo acceder al micrófono'}).waitFor()
 assert.equal(await deniedPage.getByRole('button',{name:'Grabar pronunciación',exact:true}).isEnabled(),true)
 console.log('PERMISSION_DENIAL_RECOVERS')
 await denied.close()
}finally{await browser.close()}
