import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const browser=await chromium.launch(),report=[],errors=[]
await mkdir('docs/sounds-0.9',{recursive:true})
async function inspect(page,width,stage){const result=await page.locator('.sound-studio').evaluate(el=>({pageOverflow:document.documentElement.scrollWidth>innerWidth,contentOverflow:el.scrollWidth>el.clientWidth+1,clipped:[...el.querySelectorAll('h1,h2,h3,button')].filter(e=>{if(!e.getClientRects().length)return false;const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width>e.getBoundingClientRect().width+4}).map(e=>e.textContent.trim().slice(0,80))}));report.push({width,stage,...result});assert.ok(!result.pageOverflow&&!result.contentOverflow&&!result.clipped.length,JSON.stringify(report.at(-1)))}
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});await returningProfile(context);const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message))
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:width===320?740:900});await page.goto('http://127.0.0.1:4173/#sounds');await inspect(page,width,'library');await page.screenshot({path:`docs/sounds-0.9/library-${width}.png`,fullPage:width===1440})
  const links=await page.locator('.sound-card h3').allTextContents()
  for(let i=0;i<links.length;i++){
   await page.locator('.sound-card').nth(i).click();await inspect(page,width,'discover-'+i)
   await page.getByRole('button',{name:'Distinguir',exact:true}).click();await inspect(page,width,'listen-'+i)
   await page.getByRole('button',{name:'Leer',exact:true}).click();await inspect(page,width,'reading-'+i)
   if(i===1)await page.screenshot({path:`docs/sounds-0.9/reading-${width}.png`,fullPage:true})
   await page.getByRole('button',{name:'Biblioteca de sonidos',exact:true}).click()
  }
  await page.getByRole('button',{name:'Descubrir el TH con voz',exact:true}).click();await page.getByRole('button',{name:'Descubrir',exact:true}).click();await page.screenshot({path:`docs/sounds-0.9/th-voice-${width}.png`,fullPage:true});await page.locator('.sound-tabs').getByRole('button',{name:'Hablar',exact:true}).click();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:120000});await inspect(page,width,'speaking')
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')).checkpoints['sounds.studio.v1'].data.unit);assert.equal(before,'th-voice')
 }
 assert.equal(errors.length,0,errors.join('\n'));await writeFile('docs/sounds-0.9/layout-qa.json',JSON.stringify({views:report.length,report,errors},null,2));console.log('SOUND_LAYOUT_OK',report.length)
}finally{await browser.close()}
