import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const browser=await chromium.launch(),report=[],errors=[]
await mkdir('docs/pronunciation-0.6',{recursive:true})
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});await returningProfile(context);const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{window.__practiceAudio=[];const NativeAudio=window.Audio;window.Audio=function(...args){const audio=new NativeAudio(...args);window.__practiceAudio.push(audio);return audio}})
 await page.goto('http://127.0.0.1:4173/#speak');await page.locator('.speaking-topics>button').first().click();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:120000})
 for(const stem of ['mother','father']){
  await page.locator('.lesson input[type=file]').setInputFiles(`public/audio/${stem}.wav`);await page.locator('.feedback').waitFor({timeout:45000})
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:width===320?740:900});await page.locator('.feedback').evaluate(el=>el.scrollIntoView({block:'start'}));await page.waitForTimeout(350)
   const metrics=await page.locator('.feedback').evaluate(panel=>({bodyOverflow:document.documentElement.scrollWidth>innerWidth,dialogOverflow:panel.closest('.modal').scrollWidth>panel.closest('.modal').clientWidth+1,panelOverflow:panel.scrollWidth>panel.clientWidth+1,clipped:[...panel.querySelectorAll('h4,h5,button')].filter(el=>{const range=document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect().width>el.getBoundingClientRect().width+3}).map(el=>el.textContent)}))
   report.push({stem,width,...metrics});assert.equal(metrics.bodyOverflow||metrics.dialogOverflow||metrics.panelOverflow||metrics.clipped.length>0,false,JSON.stringify(report.at(-1)))
   await page.screenshot({path:`docs/pronunciation-0.6/${stem}-${width}.png`})
   if(stem==='mother'&&width===1440)await page.locator('.feedback').screenshot({path:'docs/pronunciation-0.6/preview.png'})
  }
 }
 await page.setViewportSize({width:390,height:844});await page.locator('.voice-phone-list button').first().click();await page.waitForFunction(()=>window.__practiceAudio.at(-1)?.currentTime>0);await page.waitForFunction(()=>window.__practiceAudio.at(-1)?.paused);const fragment=await page.evaluate(()=>{const a=window.__practiceAudio.at(-1);return{src:a.src,time:a.currentTime,rate:a.playbackRate,preservesPitch:a.preservesPitch,stopped:a.paused}});assert.match(fragment.src,/mother\.wav/);assert.equal(fragment.rate,.8);assert.equal(await page.locator('.voice-sound-tip').count(),1)
 await page.locator('.voice-details summary').click();assert.match(await page.locator('.voice-details').innerText(),/no.*certificación/i)
 await page.getByRole('button',{name:'Cerrar',exact:true}).click();assert.equal(await page.locator('.feedback').count(),0)
 assert.equal(errors.length,0,errors.join('\n'));await writeFile('docs/pronunciation-0.6/layout-qa.json',JSON.stringify({report,errors,fragment,detailsDisclosure:true},null,2));console.log('PRONUNCIATION_LAYOUT_OK',report.length)
}finally{await browser.close()}
