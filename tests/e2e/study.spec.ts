import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const verbs=JSON.parse(readFileSync(new URL('../../src/lib/verb-data.json',import.meta.url),'utf8')) as {base:string;past:string;participle:string}[]

test('four study spaces remain open and preferences persist',async({page})=>{
 await page.goto('/');await expect(page.locator('.study-area-card')).toHaveCount(4)
 await expect(page.locator('.study-area-card h3')).toHaveText(['Comprender','Recordar','Verbos','Gramática'])
 await page.getByLabel('Mi tema de hoy').selectOption('home');await page.getByLabel('Un rato para mí').selectOption('20')
 await page.reload();await expect(page.getByLabel('Mi tema de hoy')).toHaveValue('home');await expect(page.getByLabel('Un rato para mí')).toHaveValue('20')
 await page.getByRole('button',{name:'Explorar libremente'}).click();await expect(page.locator('.topic-card')).toHaveCount(18)
 await page.getByRole('button',{name:'Bases del inglés',exact:false}).click();await expect(page.locator('.topic-card')).toHaveCount(6)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
test('meaning review offers Spanish choices and resumes a checked answer after reload',async({page})=>{
 await page.goto('/#notebook');await page.getByRole('button',{name:'Añadir una expresión'}).click()
 await page.getByLabel('Palabra o frase en inglés').fill('take a short break');await page.getByLabel('Significado en español').fill('tomar un breve descanso')
 await page.getByRole('button',{name:'Guardar en mi cuaderno'}).click();await page.getByRole('button',{name:'Repasar',exact:true}).click()
 await expect(page.locator('.recall-card h3')).toHaveText('take a short break');await expect(page.locator('.meaning-options > button')).toHaveCount(4)
 await expect(page.getByRole('button',{name:'Comprobar',exact:true})).toBeDisabled()
 await page.locator('.meaning-options > button').filter({hasText:'tomar un breve descanso'}).click()
 await page.getByRole('button',{name:'Comprobar',exact:true}).click();await expect(page.locator('.meaning-explanation.success')).toBeVisible()
 await page.getByRole('button',{name:'Cerrar',exact:true}).click();await page.reload()
 await page.getByRole('button',{name:'Repasar',exact:true}).click();await expect(page.locator('.meaning-explanation.success')).toBeVisible()
 await page.getByRole('button',{name:'Ver mi resultado',exact:true}).click();await page.getByRole('button',{name:'Listo por ahora'}).click()
 await expect(page.locator('.notebook-item-actions')).toContainText('Repaso:');await page.reload();await expect(page.locator('.notebook-list')).toContainText('take a short break')
})
test('comprehension survives closing and only records a correct checked idea',async({page})=>{
 await page.goto('/#study');await page.getByRole('button',{name:'Comenzar con una lectura'}).click()
 await expect(page.locator('.scene-reading')).toContainText('My name is Milo');await expect(page.getByRole('button',{name:'Registrar práctica'})).toBeDisabled()
 await page.getByRole('button',{name:'Lee un libro',exact:true}).click();await page.getByRole('button',{name:'Comprobar idea'}).click()
 await page.getByRole('button',{name:'Cerrar',exact:true}).click();await page.reload()
 await page.getByRole('button',{name:'Abrir lectura',exact:true}).click();await expect(page.getByRole('button',{name:'Registrar práctica'})).toBeEnabled()
 await page.getByRole('button',{name:'Registrar práctica'}).click();await page.getByRole('button',{name:'Volver a mi estudio'}).click()
 await expect(page.locator('.study-completion')).toContainText('1 de 4');await page.reload();await expect(page.locator('.study-completion')).toContainText('1 de 4')
})
test('verb forms round resumes and saves a completed practice',async({page})=>{
 await page.goto('/#study');await page.getByRole('button',{name:'Explorar verbos',exact:true}).click()
 await page.getByRole('button',{name:'Conecta las formas',exact:false}).click();await page.getByRole('button',{name:'Practicar 5 verbos',exact:true}).click()
 for(let index=0;index<5;index++){
  const base=(await page.locator('.verb-practice-word').innerText()).trim();const verb=verbs.find(v=>v.base===base)!
  for(const form of [verb.base,verb.past,verb.participle]){
   const candidates=await page.locator('.verb-tokens').getByRole('button',{name:form,exact:true}).all()
   for(const candidate of candidates)if(await candidate.isEnabled()){await candidate.click();break}
  }
  await page.getByRole('button',{name:'Comprobar',exact:true}).click();await expect(page.locator('.meaning-explanation.success')).toBeVisible()
  if(index===0){await page.getByRole('button',{name:'Cerrar',exact:true}).click();await page.reload();await page.getByRole('button',{name:'Explorar verbos',exact:true}).click();await expect(page.locator('.meaning-explanation.success')).toBeVisible()}
  await page.getByRole('button',{name:index===4?'Ver mi resultado':'Continuar',exact:true}).click()
 }
 await expect(page.locator('.completion')).toContainText('5 de 5');await page.getByRole('button',{name:'Volver a Mi estudio',exact:true}).click()
 await expect(page.locator('.study-completion')).toContainText('1 de 4')
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')!));expect(saved.verbSkills['irregular-be'].past).toBeGreaterThan(0)
})
test('outside clicks never dismiss a game and matched pairs survive explicit close and reload',async({page})=>{
 await page.goto('/#games');await page.locator('.game-card').first().click()
 const dictionary:Record<string,string>={mother:'madre',father:'padre',sister:'hermana',brother:'hermano',friend:'amigo o amiga'}
 const english=(await page.locator('.matching-grid > div').first().locator('button').first().innerText()).trim()
 await page.locator('.matching-grid > div').first().getByRole('button',{name:english,exact:true}).click()
 await page.locator('.matching-grid > div').nth(1).getByRole('button',{name:dictionary[english],exact:true}).click()
 await page.mouse.click(2,2);await expect(page.getByRole('dialog')).toBeVisible();await expect(page.locator('.game-topic')).toContainText('1 / 4')
 await page.getByRole('button',{name:'Cerrar',exact:true}).click();await page.reload();await page.locator('.game-card').first().click()
 await expect(page.locator('.game-topic')).toContainText('1 / 4');await expect(page.locator('.matching-grid button.matched')).toHaveCount(2)
})
test('guide bookmarks and explicit outside practice persist',async({page})=>{
 await page.goto('/#guide');await page.getByRole('button',{name:'Guardar consejo: Un pequeño rincón de tu teléfono, en inglés',exact:true}).click()
 await page.getByRole('button',{name:'Guardados',exact:true}).click();await expect(page.locator('.tip-card')).toHaveCount(1)
 await page.getByRole('button',{name:'Ver cómo practicar',exact:true}).click();await expect(page.locator('.tip-steps')).toContainText('El cambio es opcional')
 await page.getByRole('button',{name:'Lo practiqué hoy'}).click();await expect(page.getByRole('button',{name:'Práctica registrada',exact:true})).toBeDisabled()
 await page.reload();await page.getByRole('button',{name:'Guardados',exact:true}).click();await expect(page.locator('.tip-card')).toHaveCount(1)
})
test('weekly calendar cells stay inside their own panel',async({page})=>{
 await page.goto('/#progress')
 expect(await page.locator('.week-grid').evaluate(grid=>{const panel=grid.closest('.panel')!.getBoundingClientRect();return [...grid.children].every(cell=>{const box=cell.getBoundingClientRect();return box.left>=panel.left&&box.right<=panel.right})})).toBe(true)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
