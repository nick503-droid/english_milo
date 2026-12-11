import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const out='docs/sounds-0.9'
await mkdir(out,{recursive:true})
const browser=await chromium.launch(),report=[]
try{
 const context=await browser.newContext({serviceWorkers:'block'});await returningProfile(context)
 const page=await context.newPage()
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:width<700?900:1100});await page.goto('http://127.0.0.1:4173/#study');await page.locator('.sound-invitation').waitFor();await page.evaluate(()=>document.fonts.ready)
  const size=await page.locator('.sound-invitation').evaluate(el=>({pageOverflow:document.documentElement.scrollWidth>innerWidth,contentOverflow:el.scrollWidth>el.clientWidth+1}))
  assert.equal(size.pageOverflow,false);assert.equal(size.contentOverflow,false);report.push({width,...size})
  await page.locator('.sound-invitation').screenshot({path:`${out}/invitation-${width}.png`,animations:'disabled'})
  if(width===1440){await page.goto('http://127.0.0.1:4173/#sounds/th-voice');await page.getByRole('button',{name:'Distinguir',exact:true}).click();await expectActive(page,'Distinguir');await page.locator('.sound-word-bank').screenshot({path:`${out}/listening-bank.png`,animations:'disabled'});await page.locator('.sound-listening').screenshot({path:`${out}/listening-quiz.png`,animations:'disabled'});await page.getByRole('button',{name:'Descubrir',exact:true}).click();await expectActive(page,'Descubrir');await page.locator('.sound-word-section').screenshot({path:`${out}/word-library.png`,animations:'disabled'})}
 }
 await writeFile(`${out}/invitation-layout.json`,JSON.stringify(report,null,2));console.log('SOUND_INVITATION_OK',report.length)
}finally{await browser.close()}
async function expectActive(page,name){assert.equal(await page.locator('.sound-tabs button[aria-pressed=true]').innerText(),name)}
