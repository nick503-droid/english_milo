import {chromium} from 'playwright'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {returningProfile} from './qa-profile.mjs'
const browser=await chromium.launch(),context=await browser.newContext();await returningProfile(context)
const page=await context.newPage(),results=[],errors=[]
try{
 page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4173/#speak');await page.locator('.speaking-topics>button').first().click();await page.getByRole('button',{name:'Grabar pronunciación',exact:true}).waitFor({timeout:120000})
 const cases=JSON.parse(await readFile('tmp/pronunciation-fixtures/manifest.json','utf8'))
 for(const entry of cases){
  await page.locator('.lesson input[type=file]').setInputFiles(`tmp/pronunciation-fixtures/${entry.id}.wav`);await page.locator('.feedback').waitFor({timeout:45000})
  const score=await page.locator('.voice-score-ring b').count()?Number((await page.locator('.voice-score-ring b').innerText()).replace('%','')):null
  const passed=await page.locator('.feedback.success').count()===1,phones=await page.locator('.voice-phone-list button').allTextContents(),text=await page.locator('.feedback').innerText()
  results.push({...entry,score,passed,phones,text});console.log('ACOUSTIC_FIXTURE',entry.id,score,passed)
  if(['hey-mother','twice-mother','mutter','father','noise','repeated-long-mother'].includes(entry.id))assert.equal(passed,false,entry.id)
  if(['silence','too-quiet','clipped'].includes(entry.id))assert.equal(score,null,entry.id)
 }
 assert.equal(errors.length,0,errors.join('\n'));assert.ok(results.filter(r=>r.id.endsWith('-mother')&&!['hey-mother','twice-mother'].includes(r.id)&&r.passed).length>=3)
 await mkdir('docs/pronunciation-0.6',{recursive:true});await writeFile('docs/pronunciation-0.6/fixtures-qa.json',JSON.stringify({syntheticOnly:true,humanAccuracyMeasured:false,results,errors},null,2))
}finally{await browser.close()}
