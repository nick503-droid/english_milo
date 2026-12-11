import {returningProfile} from './qa-profile.mjs'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'

const browser=await chromium.launch()
const report=[]
const errors=[]
const pages=['study','learn','speak','games','progress','family','settings','guide','notebook']
await mkdir('docs/design-qa',{recursive:true})
for(const width of [320,390,768,820,1024,1440,1920]){
  const context=await browser.newContext({viewport:{width,height:1000},serviceWorkers:'block'});await returningProfile(context);const page=await context.newPage()
  page.on('pageerror',error=>errors.push(error.message))
  for(const name of pages){
    await page.goto('http://127.0.0.1:4173/#'+name)
    await page.evaluate(()=>document.fonts.ready)
    const result=await page.evaluate(()=>{
      const clipped=[...document.querySelectorAll('main h1,main h2,main h3')].flatMap(e=>{
        const range=document.createRange();range.selectNodeContents(e)
        const text=range.getBoundingClientRect(),box=e.getBoundingClientRect()
        return text.width>box.width+3?[{text:e.textContent,width:box.width,textWidth:text.width}]:[]
      })
      const brokenImages=[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)
      return {overflow:document.documentElement.scrollWidth>innerWidth,clipped,brokenImages}
    })
    report.push({width,page:name,...result})
    if([390,820,1440].includes(width))await page.screenshot({path:`docs/design-qa/${name}-${width}.png`,fullPage:true})
  }
  await context.close()
}
await browser.close()
await writeFile('docs/design-qa/report.json',JSON.stringify({report,errors},null,2))
const issues=report.filter(r=>r.overflow||r.clipped.length||r.brokenImages.length)
console.log(JSON.stringify({screens:report.length,errors,issues},null,2))
if(issues.length||errors.length)process.exitCode=1
