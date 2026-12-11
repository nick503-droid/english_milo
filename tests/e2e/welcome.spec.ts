import {test,expect} from '@playwright/test'
import {placementQuestions} from '../../src/lib/content'
test.use({storageState:{cookies:[],origins:[]}})

test('new install asks name age and level, creates an open suggested plan and persists completion',async({page})=>{
 await page.goto('/#study');await expect(page.getByRole('dialog',{name:'Bienvenido a Milo'})).toBeVisible()
 await page.mouse.click(2,2);await expect(page.getByRole('dialog')).toBeVisible()
 await page.getByLabel('¿Cómo te llamas?',{exact:true}).fill('Alex')
 await page.getByLabel('Tu edad (opcional)',{exact:true}).fill('9')
 await page.reload();await expect(page.getByLabel('¿Cómo te llamas?',{exact:true})).toHaveValue('Alex');await expect(page.getByLabel('Tu edad (opcional)',{exact:true})).toHaveValue('9')
 await page.getByRole('button',{name:'Continuar',exact:true}).click()
 await page.getByRole('radio',{name:/Principiante/}).click()
 await page.getByRole('button',{name:'Crear mi guía',exact:true}).click()
 await expect(page.locator('.welcome-plan > li')).toHaveCount(4)
 await page.getByRole('button',{name:'Entrar a Mi estudio',exact:true}).click()
 await expect(page.locator('.study-page-heading h1')).toContainText('Alex')
 await expect(page.locator('.study-area-card')).toHaveCount(4)
 await page.reload();await expect(page.getByRole('dialog')).toHaveCount(0)
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')!))
 expect(stored.profile.age).toBe(9);expect(stored.onboarding).toBe(true)
 await page.getByRole('button',{name:'Explorar libremente',exact:true}).click();await expect(page.locator('.topic-card')).toHaveCount(18)
})
test('placement during welcome resumes and offers a guide from the result',async({page})=>{
 await page.goto('/');await page.getByLabel('¿Cómo te llamas?',{exact:true}).fill('Sam')
 await page.getByRole('button',{name:'Continuar',exact:true}).click()
 await page.getByRole('button',{name:'Prefiero descubrir mi nivel',exact:false}).click()
 await page.getByRole('button',{name:'Comenzar prueba',exact:true}).click()
 for(let i=0;i<placementQuestions.length;i++){
  if(i===3){await page.reload();await expect(page.locator('.placement-question .lesson-subhead')).toContainText('4 / 12')}
  const q=placementQuestions[i]!
  if(q.audio)await page.getByRole('button',{name:'Escuchar frase',exact:true}).click()
  await page.locator('.answer-options > button').nth(q.answer).click()
  await page.getByRole('button',{name:i===11?'Ver resultado':'Continuar',exact:true}).click()
 }
 await expect(page.getByRole('heading',{name:'Avanzado',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Ver mi guía sugerida',exact:true}).click()
 await expect(page.locator('.welcome-plan')).toContainText('participio')
 await page.getByRole('button',{name:'Entrar a Mi estudio',exact:true}).click()
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')!))
 expect(stored.level).toBe('advanced');expect(stored.profile.levelSource).toBe('test');expect(stored.placement.correct).toBe(12)
})
test('setup can be skipped and reopened without deleting study data',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Explorar sin configurar',exact:true}).click()
 await page.goto('/#settings');await page.getByRole('textbox',{name:'¿Cómo te llamas?',exact:false}).fill('Returning')
 await page.getByRole('button',{name:'Personalizar mi guía de estudio',exact:true}).click()
 await expect(page.getByLabel('¿Cómo te llamas?',{exact:true})).toHaveValue('Returning')
 await page.getByRole('button',{name:'Explorar sin configurar',exact:true}).click();await page.reload();await expect(page.getByRole('dialog')).toHaveCount(0)
})
