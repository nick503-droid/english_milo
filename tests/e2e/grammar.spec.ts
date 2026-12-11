import {test,expect,type Page} from '@playwright/test'
import {grammarUnits} from '../../src/lib/grammar'

async function open(page:Page){await page.goto('/#study');await page.getByRole('button',{name:'Crear mi plan de gramática',exact:true}).click()}
async function draft(page:Page){return page.evaluate(()=>{const saved=JSON.parse(localStorage.getItem('milo.english.v1')!);const lab=saved.checkpoints['grammar-lab.v1'].data;return lab.sessions[lab.unit]})}
async function start(page:Page,id='present-simple'){
 const unit=grammarUnits.find(u=>u.id===id)!
 await page.getByRole('button',{name:'Abrir '+unit.title,exact:true}).click()
 await page.locator('.grammar-reading-check .answer-options > button').filter({hasText:unit.reading.answer}).click()
 await page.getByRole('button',{name:'Comprobar idea',exact:true}).click()
 await page.getByRole('button',{name:'Pasar a la práctica',exact:true}).click()
}
async function answer(page:Page,wrong=false){
 const s=await draft(page),q=s.questions[s.index]
 if(q.kind==='listen')await page.getByRole('button',{name:'Escuchar frase',exact:true}).click()
 if(q.kind==='order'){
  for(const text of q.answer.split(' '))for(const token of await page.locator('.grammar-word-bank').getByRole('button',{name:text,exact:true}).all())if(await token.isEnabled()){await token.click();break}
 }else{const value=wrong?q.options.find((x:string)=>x!==q.answer):q.answer;await page.locator('.grammar-question .answer-options').getByText(value,{exact:true}).click()}
 await page.getByRole('button',{name:'Comprobar',exact:true}).click()
 await expect(page.locator('.grammar-question .meaning-explanation'+(wrong?'':'.success'))).toBeVisible()
 await page.getByRole('button',{name:s.index===5?'Crear mis frases':'Siguiente',exact:true}).click()
}

test('grammar plan uses the requested basics and keeps custom choices and ordering across level changes',async({page})=>{
 await open(page);await expect(page.locator('.grammar-unit-card')).toHaveCount(12)
 await expect(page.locator('.grammar-plan-list b')).toHaveText(['Present Simple','Present Continuous','Past Simple','Future Simple','Present Perfect','Past Continuous'])
 await page.getByLabel('Nivel de la sugerencia de gramática').selectOption('advanced');await page.getByRole('button',{name:'Usar selección sugerida',exact:true}).click()
 await expect(page.locator('.grammar-plan-list')).toContainText('Future Perfect Continuous')
 await page.getByRole('checkbox',{name:'Incluir Present Simple en mi plan',exact:true}).check()
 await page.getByRole('button',{name:'Subir Present Simple',exact:true}).click()
 const chosen=await page.locator('.grammar-plan-list b').allTextContents()
 await page.getByRole('button',{name:'Cerrar',exact:true}).click();await page.getByLabel('Mi nivel').selectOption('intermediate');await page.reload()
 await page.getByRole('button',{name:'Crear mi plan de gramática',exact:true}).click();await expect(page.locator('.grammar-plan-list b')).toHaveText(chosen)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('reading, order, listening and personal writing form a resumable grammar practice',async({page})=>{
 await open(page);await start(page)
 await page.getByRole('button',{name:'Cerrar',exact:true}).click();await page.reload();await page.getByRole('button',{name:'Crear mi plan de gramática',exact:true}).click()
 await expect(page.locator('.grammar-question')).toContainText('Completa la rutina')
 for(let i=0;i<6;i++)await answer(page)
 await page.getByLabel('Mis frases con Present Simple',{exact:true}).fill('I cook breakfast every day.\nI do not drink coffee.\nDo you like tea?')
 await page.getByRole('button',{name:'Cerrar',exact:true}).click();await page.reload();await page.getByRole('button',{name:'Crear mi plan de gramática',exact:true}).click()
 await expect(page.getByLabel('Mis frases con Present Simple',{exact:true})).toHaveValue(/I cook breakfast every day\./)
 await page.getByRole('button',{name:'Guardar mi práctica',exact:true}).click()
 await expect(page.locator('.grammar-result')).toContainText('7 de 7');await expect(page.locator('.grammar-next-date')).toContainText('Próximo repaso')
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')!));expect(saved.grammar.progress['present-simple'].sessions).toBe(1)
 await page.getByRole('button',{name:'Ver mi cuaderno',exact:true}).click();await page.getByRole('button',{name:'Mis textos',exact:true}).click()
 await expect(page.locator('.grammar-drafts')).toContainText('I cook breakfast every day.')
})

test('grammar corrects mistakes without claiming the personal text is automatically corrected',async({page})=>{
 await open(page);await start(page,'future-perfect-continuous')
 await answer(page,true)
 await expect(page.locator('.grammar-question')).toBeVisible()
 await page.mouse.click(2,2);await expect(page.getByRole('dialog')).toBeVisible()
 await page.getByRole('button',{name:'Cerrar',exact:true}).click();await page.reload();await page.getByRole('button',{name:'Crear mi plan de gramática',exact:true}).click()
 expect((await draft(page)).index).toBe(1)
 expect(await page.getByRole('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true)
})
