import {test,expect} from '@playwright/test'
import {soundUnits,soundListeningWords} from '../../src/lib/sounds'
import {audioId} from '../../src/lib/content'
test('sound library filters real workshops and identifies the marked letters without IPA knowledge',async({page})=>{
 await page.goto('/#sounds');await expect(page.locator('.sound-card')).toHaveCount(25)
 await page.getByRole('button',{name:'Vocales',exact:true}).click();await expect(page.locator('.sound-card')).toHaveCount(9)
 await page.getByRole('button',{name:'Todos',exact:true}).click();await page.getByLabel('Buscar un sonido').fill('weather');await expect(page.locator('.sound-card')).toHaveCount(2)
 await page.locator('.sound-card').filter({has:page.getByRole('heading',{name:'TH con voz',exact:true})}).click();await expect(page.getByRole('heading',{name:'TH con voz',exact:true})).toBeVisible();await expect(page.locator('.sound-word-grid article').nth(1).locator('mark')).toHaveText('th')
 await expect(page.locator('.sound-mouth-guide')).toContainText('voz');await expect(page.locator('.sound-word-grid article')).toHaveCount(18);await expect(page.locator('.sound-phrase-section article')).toHaveCount(12);await expect(page.locator('.sound-contrast')).toHaveCount(0);await expect(page.getByRole('button',{name:/parte resaltada/i})).toHaveCount(0)
 await page.getByRole('button',{name:'Biblioteca de sonidos',exact:true}).click();await page.getByLabel('Buscar un sonido').fill('not-in-library');await expect(page.getByText('No encontramos ese sonido.',{exact:false})).toBeVisible()
})
test('listening requires playback, explains answers and resumes a checked item after reload',async({page})=>{
 await page.addInitScript(()=>{(window as any).__soundSources=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){(window as any).__soundSources.push(this.src);return play.call(this)}})
 await page.goto('/#sounds/th-voice');await page.getByRole('button',{name:'Distinguir',exact:true}).click();await expect(page.locator('.sound-answer-options button').first()).toBeDisabled()
 await expect(page.locator('.sound-answer-options button')).toHaveCount(4);expect(await page.locator('.sound-listening-bank button').count()).toBeGreaterThanOrEqual(18);await expect(page.locator('.sound-listen-workshop')).not.toContainText('I say');await expect(page.locator('.sound-contrast')).toHaveCount(0)
 const snapshot=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')!).checkpoints['sounds.studio.v1'].data.rounds['th-voice'])
 await page.getByRole('button',{name:'Escuchar palabra',exact:true}).click();let r=await snapshot();const source=await page.evaluate(()=>(window as any).__soundSources.at(-1)),w=soundListeningWords(soundUnits[1]!).find(w=>w.en===r.questions[r.index].word)!;expect(source).toContain((w.audio||audioId(w.en))+'.wav');await page.locator('.sound-answer-options button').nth(r.questions[r.index].options.indexOf(r.questions[r.index].word)).click();await page.getByRole('button',{name:'Comprobar',exact:true}).click();await expect(page.locator('.sound-listen-feedback')).toContainText('¡Esa es!')
 await page.reload();await expect(page.locator('.sound-listen-feedback')).toContainText('¡Esa es!');await page.getByRole('button',{name:'Siguiente',exact:true}).click()
 for(let i=1;i<12;i++){await page.getByRole('button',{name:'Escuchar palabra',exact:true}).click();r=await snapshot();await page.locator('.sound-answer-options button').nth(r.questions[r.index].options.indexOf(r.questions[r.index].word)).click();await page.getByRole('button',{name:'Comprobar',exact:true}).click();await page.getByRole('button',{name:i===11?'Ver mi práctica':'Siguiente',exact:true}).click()}
 await expect(page.locator('.sound-round-result')).toContainText('12 de 12');expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')!).activities.filter((a:any)=>a.id==='sound:th-voice:listen').length)).toBe(1)
 await page.getByRole('button',{name:'Otra ronda',exact:true}).click();await expect(page.locator('.sound-listen-meta')).toContainText('1 / 12')
})
test('sound reading has separate lines, switchable help and an explicit saved practice',async({page})=>{
 await page.goto('/#sounds/short-i');await page.getByRole('button',{name:'Leer',exact:true}).click();await expect(page.locator('.sound-reading>article')).toHaveCount(15);await expect(page.locator('.sound-reading>article mark').first()).toBeVisible();await expect(page.locator('.sound-line-number').nth(9)).toHaveText('10')
 await page.getByLabel('Ver el sonido',{exact:true}).uncheck();await expect(page.locator('.sound-reading>article mark')).toHaveCount(0)
 await page.getByLabel('Ver español',{exact:true}).uncheck();await expect(page.locator('.sound-reading>article p')).toHaveCount(0)
 await page.getByRole('button',{name:'Hoy practiqué esta lectura',exact:true}).click();await expect(page.getByRole('button',{name:'Lectura practicada hoy',exact:true})).toBeDisabled()
 await page.reload();await expect(page.getByRole('button',{name:'Lectura practicada hoy',exact:true})).toBeDisabled();expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false)
})
test('study and speaking offer a direct entrance without replacing the four study spaces',async({page})=>{
 await page.goto('/#study');await expect(page.locator('.study-area-card')).toHaveCount(4);await expect(page.locator('.sound-invitation')).toContainText('¿Un barco o una oveja?');await page.locator('.sound-invitation').getByRole('button',{name:'Escuchar sheep',exact:true}).click();await expect(page.locator('.sound-invitation button.chosen')).toContainText('sheep');await page.getByRole('button',{name:'Explorar sonidos',exact:true}).click();await expect(page.locator('.sound-card')).toHaveCount(25)
 await page.goto('/#speak');await page.getByRole('button',{name:'Explorar sonidos',exact:true}).click();await expect(page.locator('.sound-card')).toHaveCount(25)
})
test('listening offers a large word bank and no purple comparison panel',async({page})=>{
 await page.goto('/#sounds/th-air');await page.getByRole('button',{name:'Distinguir',exact:true}).click()
 await expect(page.locator('.sound-listening-bank button')).toHaveCount(soundListeningWords(soundUnits[0]!).length);await page.locator('.sound-listening-bank').getByRole('button',{name:'Escuchar thirsty',exact:true}).click();await expect(page.locator('.sound-contrast')).toHaveCount(0)
 await expect(page.locator('.sound-answer-options button').first()).toBeDisabled();await page.getByRole('button',{name:'Descubrir',exact:true}).click();await expect(page.locator('.sound-contrast')).toHaveCount(0)
})
test('legacy checked answers, reading practice and profile survive the expanded library',async({page})=>{
 await page.goto('/#study');await page.evaluate(()=>{const saved=JSON.parse(localStorage.getItem('milo.english.v1')!);saved.name='Milo QA';saved.checkpoints??={};saved.checkpoints['sounds.studio.v1']={updatedAt:Date.now(),data:{unit:'th-air',tab:'listen',kind:'words',rounds:{'th-air':{targets:[0,1,0],index:1,choice:1,heard:true,checked:true,answers:[true,true,null],done:false}},readings:{'th-air':'2026-12-01'}}};localStorage.setItem('milo.english.v1',JSON.stringify(saved))})
 await page.reload();await page.goto('/#sounds/th-air');await expect(page.locator('.sound-listen-feedback')).toContainText('¡Esa es!');await expect(page.locator('.sound-listen-meta')).toContainText('2 / 12')
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('milo.english.v1')!));expect(saved.name).toBe('Milo QA');expect(saved.checkpoints['sounds.studio.v1'].data.readings['th-air']).toBe('2026-12-01');expect(saved.checkpoints['sounds.studio.v1'].data.rounds['th-air'].answers.slice(0,3)).toEqual([true,true,null])
})
test('a finished old round is identified as saved history and the next round has twelve questions',async({page})=>{
 await page.goto('/#study');await page.evaluate(()=>{const saved=JSON.parse(localStorage.getItem('milo.english.v1')!);saved.checkpoints??={};saved.checkpoints['sounds.studio.v1']={updatedAt:Date.now(),data:{unit:'th-voice',tab:'listen',kind:'phrases',rounds:{'th-voice':{targets:[0,1,0],index:2,choice:0,heard:true,checked:true,answers:[true,false,false],done:true}},readings:{}}};localStorage.setItem('milo.english.v1',JSON.stringify(saved))})
 await page.reload();await page.goto('/#sounds/th-voice');await expect(page.locator('.sound-round-result')).toContainText('1 de 3');await expect(page.locator('.sound-legacy-round-note')).toContainText('ronda anterior');await page.getByRole('button',{name:'Otra ronda',exact:true}).click();await expect(page.locator('.sound-listen-meta')).toContainText('1 / 12');await expect(page.locator('.sound-answer-options button')).toHaveCount(4)
})
