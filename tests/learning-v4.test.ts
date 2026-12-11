import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {verbs,verbAudioTexts,verbExamples,formAudio,verbNote} from '../src/lib/verbs.ts'
import {audioId} from '../src/lib/content.ts'
import {buildVerbRound} from '../src/lib/verb-training.ts'
import {signalStats,normalizeCapture,assessSpeechAttempt} from '../src/lib/speech-signal.ts'
import {studyPlan} from '../src/lib/study-plan.ts'
import {state,restoreData,recordVerbSkill,studyWords} from '../src/lib/learning.ts'

test('PDF verb library retains all 211 factual entries and stable distinct identifiers',()=>{
 assert.equal(verbs.length,211);assert.equal(new Set(verbs.map(v=>v.id)).size,211)
 assert.equal(verbs.filter(v=>v.kind==='irregular').length,140)
 assert.equal(verbs.filter(v=>v.kind==='variants').length,10)
 assert.equal(verbs.filter(v=>v.kind==='regular').length,61)
 for(const verb of verbs)for(const key of ['base','past','participle','meaning'] as const)assert.ok(verb[key].trim(),verb.id)
 assert.match(verbNote(verbs.find(v=>v.base==='stay')!),/-ed/)
 assert.match(verbNote(verbs.find(v=>v.base==='try')!),/-ied/)
})
test('verb questions have unique options, real answers and contextual gaps',()=>{
 for(const mode of ['meaning','forms','context'] as const){const round=buildVerbRound(verbs,mode);assert.ok(round.length>=30)
  for(const q of round){if(mode==='forms'){assert.equal(q.tokens.length,3);assert.equal(q.answer.split('|').length,3)}else{assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(x=>x===q.answer).length,1)}if(mode==='context')assert.ok(q.sentence.includes('___'),q.id)}
 }
 for(const example of verbExamples)assert.ok(verbs.some(v=>v.base===example.base),example.base)
})
test('verb audio is bundled and read uses context for past pronunciation',()=>{
 for(const text of verbAudioTexts)assert.ok(existsSync(`public/audio/${audioId(text)}.wav`),text)
 const read=verbs.find(v=>v.base==='read')!;assert.notEqual(formAudio(read,'base'),formAudio(read,'past'));assert.notEqual(formAudio(read,'base'),formAudio(read,'participle'))
})
test('speech normalization lifts a quiet signal without turning silence into speech or clipping',()=>{
 const silence=new Float32Array(16000);assert.deepEqual(normalizeCapture(silence),silence)
 const samples=Float32Array.from({length:16000},(_,i)=>Math.sin(i/8)*.02)
 const before=signalStats(samples,16000),after=signalStats(normalizeCapture(samples),16000)
 assert.ok(after.rms>before.rms);assert.ok(after.peak<=.96);assert.ok(after.speechSeconds>.9)
 const loud=normalizeCapture(Float32Array.from([1,-1,.99,-.99]));assert.ok([...loud].every(v=>Math.abs(v)<=.96001))
})
test('uncertain capture never becomes pronunciation failure or a forced expected match',()=>{
 const clear={rms:.06,peak:.6,clippedRatio:0,speechSeconds:1,confidence:.92}
 assert.equal(assessSpeechAttempt('mother','mother',clear),'recognized')
 assert.equal(assessSpeechAttempt('mother','father',clear),'different')
 assert.equal(assessSpeechAttempt('mother','mother',{...clear,confidence:.2}),'uncertain')
 assert.equal(assessSpeechAttempt('mother','mother',{...clear,rms:.001}),'uncertain')
 assert.equal(assessSpeechAttempt('mother','',clear),'unheard')
})
test('suggestions adapt to age and the weakest sampled skill while retaining four open spaces',()=>{
 const child=studyPlan('beginner',9),adult=studyPlan('beginner',30)
 assert.ok(child.minutes<adult.minutes);assert.equal(child.steps.length,4)
 const plan=studyPlan('advanced',null,{grammar:{correct:4,total:4},listening:{correct:0,total:4},vocabulary:{correct:4,total:4}})
 assert.equal(plan.steps[0]!.area,'input');assert.equal(new Set(plan.steps.map(s=>s.area)).size,4)
})
test('legacy migration preserves progress and avoids showing first-install setup on updates',()=>{
 restoreData({version:1,name:'Legacy',level:'intermediate',goal:3,favorite:[],activities:[{id:'legacy',kind:'game',date:'2026-11-18',xp:20}],mastery:{'family-beginner-0':{seen:2,correct:1,due:'2026-11-18'}},placement:null,character:'milo',reducedMotion:false,onboarding:false})
 assert.equal(state.onboarding,true);assert.equal(state.activities[0]!.xp,20);assert.equal(state.mastery['family-beginner-0']!.correct,1);assert.equal(state.profile.age,null)
 state.checkpoints.test={updatedAt:Date.now(),data:{index:2}};state.profile.age=12;recordVerbSkill('irregular-go','past')
 const backup=JSON.parse(JSON.stringify(state));restoreData(backup)
 assert.equal(state.profile.age,12);assert.equal((state.checkpoints.test!.data as {index:number}).index,2);assert.ok(state.verbSkills['irregular-go']!.past>0)
 assert.ok(studyWords().some(w=>w.id==='verb-irregular-go'))
})
