import {returningProfile} from './qa-profile.mjs'
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
const context=await browser.newContext();await returningProfile(context)
const page=await context.newPage()
const results=[]
try{
 await page.goto('http://127.0.0.1:4173/#speak')
 await page.locator('.speaking-topics>button').first().click()
 await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:100000})
 for(const word of ['mother','father','sister','brother','friend']){
  await page.locator('.lesson input[type=file]').setInputFiles(`tmp/natural-audio/${word}.wav`)
  await page.locator('.feedback').waitFor({timeout:30000})
  const text=await page.locator('.feedback').innerText()
  const accepted=await page.locator('.feedback.success').count()===1
  results.push({word,accepted,text})
  console.log('NEURAL_VOICE_RECOGNITION',word,accepted,text.replaceAll('\n',' '))
  assert.ok(accepted,word)
  await page.getByRole('button',{name:'Siguiente',exact:true}).click()
 }
 await writeFile('docs/natural-voice-recognition.json',JSON.stringify(results,null,2))
}finally{await browser.close()}
