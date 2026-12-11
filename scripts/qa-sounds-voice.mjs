import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const browser=await chromium.launch(),context=await browser.newContext({viewport:{width:1280,height:900},serviceWorkers:'block'});await returningProfile(context)
await mkdir('docs/sounds-0.9',{recursive:true})
try{
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{window.__soundsAudio=[];const Native=Audio;window.Audio=function(...args){const a=new Native(...args);window.__soundsAudio.push(a);return a};window.Audio.prototype=Native.prototype})
 await page.goto('http://127.0.0.1:4173/#sounds/th-voice');await page.getByRole('button',{name:'Escuchar these',exact:true}).click();await page.waitForFunction(()=>window.__soundsAudio.at(-1)?.currentTime>.03)
 assert.equal(await page.getByRole('button',{name:/parte resaltada/i}).count(),0)
 const wordAudio=await page.evaluate(()=>({src:new URL(window.__soundsAudio.at(-1).src).pathname}));assert.match(wordAudio.src,/these.wav/)
 await page.locator('.sound-tabs').getByRole('button',{name:'Hablar',exact:true}).click();await page.locator('.sound-practice-intro select').selectOption('words');await page.locator('.word-stage h3').filter({hasText:/^these$/i}).waitFor();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:120000});await page.locator('.lesson input[type=file]').setInputFiles('public/audio/these.wav');await page.locator('.feedback').waitFor({timeout:45000});console.log('FOCUS_FEEDBACK',await page.locator('.feedback').innerText());assert.equal(await page.locator('.feedback.success').count(),1)
 await page.getByRole('button',{name:/Sonido ð,/}).click();const labels=await page.locator('.sound-bridge-examples .sound-mark').allTextContents();assert.deepEqual(labels,['weather','together']);assert.ok(!labels.includes('these'));assert.equal(await page.locator('.sound-bridge-examples mark').count(),2)
 const score=await page.locator('.voice-score-ring b').innerText();await page.screenshot({path:'docs/sounds-0.9/voice-feedback.png'})
 await page.locator('.sound-workshop-link').click();await page.getByRole('heading',{name:'TH con voz',exact:true}).waitFor();await page.locator('.sound-word-grid').waitFor()
 await page.getByRole('button',{name:'Biblioteca de sonidos',exact:true}).click();await page.getByRole('button',{name:'Descubrir el TH con voz',exact:true}).click();await page.goBack();await page.locator('.sound-grid').waitFor()
 assert.equal(errors.length,0,errors.join('\n'));await writeFile('docs/sounds-0.9/voice-qa.json',JSON.stringify({wordAudio,removedFragmentButton:true,score,otherExamples:labels,highlightedLetters:true,browserBackReturnsToLibrary:true,errors,syntheticAudio:true},null,2));console.log('SOUND_VOICE_AND_BRIDGES_OK',score,labels)
}finally{await browser.close()}
