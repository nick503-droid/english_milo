import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import path from 'node:path'
import {returningProfile} from './qa-profile.mjs'
const microphone=process.argv.includes('--microphone')
const browser=await chromium.launch(microphone?{args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream',`--use-file-for-fake-audio-capture=${path.resolve('tmp/grammar-microphone.wav')}`]}:{})
const report=[],errors=[]
await mkdir('docs/grammar-0.5',{recursive:true})
async function inspect(page,width,stage){
 const result=await page.getByRole('dialog').evaluate(dialog=>{const clipped=[...dialog.querySelectorAll('h2,h3,h4,button,label,code')].filter(el=>{if(!el.getClientRects().length)return false;const range=document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect().width>el.getBoundingClientRect().width+4}).map(el=>el.textContent.trim().slice(0,100));return{pageOverflow:document.documentElement.scrollWidth>innerWidth,dialogOverflow:dialog.scrollWidth>dialog.clientWidth+1,clipped}})
 report.push({width,stage,...result})
 await page.screenshot({path:`docs/grammar-0.5/${stage}-${width}.png`})
 assert.ok(!result.pageOverflow&&!result.dialogOverflow,JSON.stringify(result))
}
try{
 for(const width of microphone?[1440]:[320,390,768,820,1440]){
  const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block',permissions:microphone?['microphone']:[]});await returningProfile(context);const page=await context.newPage()
  page.on('pageerror',error=>errors.push({width,message:error.message}))
  await page.goto('http://127.0.0.1:4173/#study');await page.evaluate(()=>document.fonts.ready)
  await page.locator('.study-area-grid').screenshot({path:`docs/grammar-0.5/spaces-${width}.png`})
  await page.getByRole('button',{name:'Crear mi plan de gramática',exact:true}).click();await inspect(page,width,'plan')
  await page.getByRole('button',{name:'Abrir Present Simple',exact:true}).click();await inspect(page,width,'discover')
  await page.getByRole('button',{name:'Escuchar lectura',exact:true}).click()
  await page.locator('.grammar-reading-check .answer-options > button').first().click();await page.getByRole('button',{name:'Comprobar idea',exact:true}).click()
  await page.getByRole('button',{name:'Pasar a la práctica',exact:true}).click();await inspect(page,width,'practice')
  for(let i=0;i<6;i++){
   const s=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')).checkpoints['grammar-lab.v1'].data.sessions['present-simple']),q=s.questions[s.index]
   if(q.kind==='listen')await page.getByRole('button',{name:'Escuchar frase',exact:true}).click()
   if(q.kind==='order'){
    const words=q.answer.split(' ')
    if(width===1440){await page.locator('.grammar-word-bank').getByRole('button',{name:words[0],exact:true}).dragTo(page.locator('.grammar-order-answer'));assert.equal(await page.locator('.grammar-order-answer > button').count(),1);words.shift()}
    for(const token of words)for(const button of await page.locator('.grammar-word-bank').getByRole('button',{name:token,exact:true}).all())if(await button.isEnabled()){await button.click();break}
   }
   else await page.locator('.grammar-question .answer-options').getByText(q.answer,{exact:true}).click()
   await page.getByRole('button',{name:'Comprobar',exact:true}).click();await page.locator('.grammar-question .meaning-explanation.success').waitFor()
   if(q.kind==='order')await inspect(page,width,'order')
   if(q.kind==='listen')await inspect(page,width,'listen')
   await page.getByRole('button',{name:i===5?'Crear mis frases':'Siguiente',exact:true}).click()
  }
  await page.getByLabel('Mis frases con Present Simple',{exact:true}).fill('I walk in the park every morning.\nI do not walk at night.\nDo you like the park?')
  await inspect(page,width,'create')
  await page.getByRole('button',{name:'Repetir con el micrófono',exact:true}).click();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:100000});await inspect(page,width,'voice')
  if(microphone){
   await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).click();await page.getByRole('button',{name:'Terminar grabación',exact:true}).waitFor()
   const timing=await page.locator('.mic-area').innerText();assert.match(timing,/10 segundos/)
   await page.waitForTimeout(5000);await page.getByRole('button',{name:'Terminar grabación',exact:true}).click();await page.locator('.feedback').waitFor({timeout:30000})
   const text=await page.locator('.feedback').innerText();const recognized=await page.locator('.feedback.success').count()===1
   await writeFile('docs/grammar-0.5/microphone-qa.json',JSON.stringify({reference:'She waters her plants every morning.',limitSeconds:10,recognized,text,syntheticInput:true},null,2));console.log('GRAMMAR_MICROPHONE',recognized,text.replaceAll('\n',' '));assert.ok(recognized)
  }
  await page.getByRole('button',{name:'Cerrar práctica de voz',exact:true}).click();await page.getByRole('button',{name:'Guardar mi práctica',exact:true}).click();await inspect(page,width,'result')
  await page.getByRole('button',{name:'Volver a mi plan',exact:true}).click();await page.getByRole('button',{name:'Abrir Future Perfect Continuous',exact:true}).click();await inspect(page,width,'advanced')
  await context.close()
 }
}finally{await browser.close();await writeFile(`docs/grammar-0.5/${microphone?'microphone-layout-qa':'layout-qa'}.json`,JSON.stringify({report,errors},null,2))}
console.log(JSON.stringify({views:report.length,errors,issues:report.filter(r=>r.pageOverflow||r.dialogOverflow||r.clipped.length)},null,2))
if(errors.length||report.some(r=>r.pageOverflow||r.dialogOverflow||r.clipped.length))process.exitCode=1
