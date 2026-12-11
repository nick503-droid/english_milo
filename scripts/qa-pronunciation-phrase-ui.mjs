import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const browser=await chromium.launch(),context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await returningProfile(context)
try{
 const page=await context.newPage();await page.goto('http://127.0.0.1:4173/#study');await page.getByRole('button',{name:'Crear mi plan de gramática',exact:true}).click();await page.getByRole('button',{name:'Abrir Present Simple',exact:true}).click()
 await page.locator('.grammar-reading-check .answer-options>button').first().click();await page.getByRole('button',{name:'Comprobar idea',exact:true}).click();await page.getByRole('button',{name:'Pasar a la práctica',exact:true}).click()
 for(let i=0;i<6;i++){
  const s=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')).checkpoints['grammar-lab.v1'].data.sessions['present-simple']),q=s.questions[s.index]
  if(q.kind==='listen')await page.getByRole('button',{name:'Escuchar frase',exact:true}).click()
  if(q.kind==='order'){for(const text of q.answer.split(' '))for(const button of await page.locator('.grammar-word-bank').getByRole('button',{name:text,exact:true}).all())if(await button.isEnabled()){await button.click();break}}
  else await page.locator('.grammar-question .answer-options').getByText(q.answer,{exact:true}).click()
  await page.getByRole('button',{name:'Comprobar',exact:true}).click();await page.getByRole('button',{name:i===5?'Crear mis frases':'Siguiente',exact:true}).click()
 }
 await page.getByRole('button',{name:'Repetir con el micrófono',exact:true}).click();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:120000})
 await page.locator('.lesson input[type=file]').setInputFiles('public/audio/she-waters-her-plants-every-morning.wav');await page.locator('.feedback.success').waitFor({timeout:45000})
 assert.equal(await page.locator('.voice-word-scores>button').count(),6);await page.locator('.voice-word-scores>button').last().click();assert.match(await page.locator('.voice-phones-heading').innerText(),/morning/);assert.ok(await page.locator('.voice-phone-list>button').count()<=8)
 await page.locator('.feedback').evaluate(el=>el.scrollIntoView({block:'start'}));await page.screenshot({path:'docs/pronunciation-0.6/phrase-mobile.png'})
 await page.setViewportSize({width:320,height:740});assert.equal(await page.getByRole('dialog').evaluate(el=>el.scrollWidth>el.clientWidth+1),false)
 const result={phrase:'She waters her plants every morning.',score:await page.locator('.voice-score-ring b').innerText(),wordButtons:6,selectedWord:'morning',visibleSoundButtons:await page.locator('.voice-phone-list>button').count(),smallLayoutFits:true}
 await writeFile('docs/pronunciation-0.6/phrase-ui-qa.json',JSON.stringify(result,null,2));console.log('PHRASE_WORD_CONTROLS_OK',JSON.stringify(result))
}finally{await browser.close()}
