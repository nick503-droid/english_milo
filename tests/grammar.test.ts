import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {grammarUnits,grammarIds,grammarQuestions,grammarRecommendations,grammarAudioTexts} from '../src/lib/grammar.ts'
import {selectedGrammar,setGrammarPlan,recommendGrammar,finishGrammar,grammarDue} from '../src/lib/grammar-progress.ts'
import {state,restoreData} from '../src/lib/learning.ts'
import {studyPlan} from '../src/lib/study-plan.ts'
import {audioId} from '../src/lib/content.ts'

test('grammar contains the twelve distinct forms and the exact requested six-topic starter selection',()=>{
 assert.equal(grammarUnits.length,12);assert.equal(new Set(grammarIds).size,12)
 assert.deepEqual(grammarRecommendations.beginner,['present-simple','present-continuous','past-simple','future-simple','present-perfect','past-continuous'])
 for(const level of ['beginner','intermediate','advanced'] as const){assert.equal(new Set(grammarRecommendations[level]).size,6);assert.ok(grammarRecommendations[level].every(id=>grammarIds.includes(id)))}
 for(const unit of grammarUnits){assert.equal(unit.examples.length,3);for(const example of unit.examples)assert.ok(example.en.includes(example.focus),unit.id+': '+example.focus);assert.equal(unit.reading.lines.length,4);assert.equal(unit.reading.options.filter(o=>o===unit.reading.answer).length,1);assert.equal(unit.writing.length,3)}
})
test('all units offer six answerable questions including actual sentence construction and listening',()=>{
 for(const unit of grammarUnits){const questions=grammarQuestions(unit);assert.equal(questions.length,6);assert.equal(new Set(questions.map(q=>q.id)).size,6)
  for(const q of questions){assert.ok(q.why&&q.audio,unit.id);if(q.kind==='order'){assert.equal(q.tokens.map(t=>t.text).join(' '),q.answer);assert.equal(new Set(q.tokens.map(t=>t.id)).size,q.tokens.length)}else{assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(o=>o===q.answer).length,1)}}
  assert.ok(questions.some(q=>q.kind==='listen'));assert.ok(questions.some(q=>q.kind==='order'))
 }
})
test('every grammar example, reading line, full reading and feedback sentence has bundled natural audio',()=>{
 for(const text of grammarAudioTexts)assert.ok(existsSync(`public/audio/${audioId(text)}.wav`),text)
})
test('custom grammar plans retain selection and order across level changes, including an intentionally empty plan',()=>{
 state.grammar={selected:[],customized:false,progress:{},reviews:{}};state.level='beginner'
 assert.deepEqual(selectedGrammar(),grammarRecommendations.beginner)
 setGrammarPlan(['future-simple','past-simple','future-simple']);assert.deepEqual(selectedGrammar(),['future-simple','past-simple'])
 state.level='advanced';assert.deepEqual(selectedGrammar(),['future-simple','past-simple'])
 setGrammarPlan([]);assert.deepEqual(selectedGrammar(),[])
 recommendGrammar('intermediate');assert.deepEqual(selectedGrammar(),grammarRecommendations.intermediate)
})
test('grammar schedules depend on real answers and a restored completed session cannot inflate progress',()=>{
 state.grammar={selected:['present-simple'],customized:true,progress:{},reviews:{}};state.studyLogs=[];state.activities=[]
 const now=new Date(2026,10,20,12).getTime()
 finishGrammar('session-test','present-simple',2,7,80,false,now)
 assert.equal(state.grammar.reviews['present-simple']!.dueAt,now+600000);assert.deepEqual(grammarDue(now+600001),['present-simple'])
 const old=JSON.parse(JSON.stringify(state));restoreData(old);finishGrammar('session-test','present-simple',7,7,100,true,now+1000)
 assert.equal(state.grammar.progress['present-simple']!.sessions,1);assert.equal(state.grammar.progress['present-simple']!.correct,2);assert.equal(state.studyLogs.length,1);assert.equal(state.grammar.progress['present-simple']!.writing,true)
 finishGrammar('new-session','present-simple',7,7,90,true,now+700000)
 assert.ok(state.grammar.reviews['present-simple']!.dueAt>now+86400000);assert.equal(state.grammar.progress['present-simple']!.sessions,2)
})
test('legacy backups preserve vocabulary while grammar plans and drafts round-trip safely',()=>{
 const legacy={version:1,name:'Saved',level:'beginner',activities:[{id:'old',date:'2026-11-19',kind:'word',xp:10}],mastery:{word:{seen:2,correct:1,due:'2026-11-20'}}}
 restoreData(legacy);assert.equal(state.name,'Saved');assert.equal(state.activities.length,1);assert.equal(state.grammar.customized,false)
 setGrammarPlan(['past-perfect']);state.notes['grammar:past-perfect']='I had finished my homework before dinner.'
 const backup=JSON.parse(JSON.stringify(state));restoreData(backup);assert.deepEqual(state.grammar.selected,['past-perfect']);assert.match(state.notes['grammar:past-perfect']!,/had finished/)
 assert.throws(()=>restoreData({...backup,grammar:{...backup.grammar,selected:['unknown']}}),/gramática/)
 assert.deepEqual(state.grammar.selected,['past-perfect'])
 const weak=studyPlan('beginner',null,{grammar:{correct:0,total:4}});assert.equal(weak.steps[0]!.area,'grammar');assert.equal(weak.steps.length,4)
})
