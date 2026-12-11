import { reactive } from 'vue'
import { allWords, type Level, type Question } from './content'
import type { Word } from './content'
import {scheduleReview,type Schedule,type Rating} from './scheduler'
import {verbWords} from './verbs'
import {grammarIds,grammarWords,type GrammarId} from './grammar'
import {soundUnits,soundPracticeWords} from './sounds'
const soundWords=soundUnits.flatMap(u=>(['words','phrases','reading'] as const).flatMap(kind=>soundPracticeWords(u,kind)))
export type Activity = { id: string; date: string; kind: string; xp: number }
export type Mastery = { seen: number; correct: number; due: string; schedule?:Schedule }
export type StudyArea='input'|'recall'|'verbs'|'grammar'|'output'|'fluency'
export type Profile={age:number|null;levelSource:'self'|'test'}
export type Checkpoint={updatedAt:number;data:unknown}
export type VerbSkills={meaning:number;past:number;participle:number;context:number}
export type GrammarProgress={sessions:number;correct:number;total:number;lastStudiedAt:number;writing:boolean}
export type GrammarStudy={selected:GrammarId[];customized:boolean;reviews:Partial<Record<GrammarId,Schedule>>;progress:Partial<Record<GrammarId,GrammarProgress>>}
export type StudyLog={id:string;date:string;area:StudyArea;topic:string;seconds:number}
export type StudyProfile={minutes:number;reason:string;topic:string}
export type VoicePractice={best:number;last:number;attempts:number}
export type Saved = { voicePractice:Record<string,VoicePractice>; version: 1; name: string; level: Level; goal: number; favorite: string[]; activities: Activity[]; mastery: Record<string, Mastery>; placement: null | { level: Level; date: string; correct: number; total: number; skills: Record<string, {correct:number; total:number}> }; character: string; reducedMotion: boolean; onboarding: boolean; profile:Profile; checkpoints:Record<string,Checkpoint>; verbSkills:Record<string,VerbSkills>; grammar:GrammarStudy; study:StudyProfile; studyLogs:StudyLog[]; customWords:Word[]; notes:Record<string,string>; savedTips:string[]; challenges:Record<string,string[]> }
const KEY = 'milo.english.v1'
export function dayKey(d = new Date()): string { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` }
export function shiftDay(date: string, delta: number) { const [y,m,d] = date.split('-').map(Number); return dayKey(new Date(y!,m!-1,d!+delta,12)) }
export function streak(dates: string[], today = dayKey()) {
  const set = new Set(dates); let cursor = set.has(today) ? today : shiftDay(today,-1); let count = 0
  while(set.has(cursor)) { count++; cursor = shiftDay(cursor,-1) }
  return count
}
export function bestStreak(dates: string[]) { const unique = [...new Set(dates)].sort(); let best=0, run=0, prev=''; for(const date of unique) { run=prev && shiftDay(prev,1)===date?run+1:1; best=Math.max(best,run); prev=date } return best }
export function normalizeSpeech(value: string) { return value.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim() }
export function understood(expected: string, actual: string) { return normalizeSpeech(expected) === normalizeSpeech(actual) }
export function assessPlacement(questions: Question[], answers: (number|null)[]) {
  const counts: Record<Level,{correct:number;total:number}> = {beginner:{correct:0,total:0},intermediate:{correct:0,total:0},advanced:{correct:0,total:0}}
  const skills: Record<string,{correct:number;total:number}> = {}
  let correct=0
  questions.forEach((q,i)=> { const ok=answers[i]===q.answer; counts[q.level].total++; counts[q.level].correct+=Number(ok); skills[q.skill]??={correct:0,total:0}; skills[q.skill]!.total++; skills[q.skill]!.correct+=Number(ok); correct+=Number(ok) })
  const ratio=(l:Level)=>counts[l].total?counts[l].correct/counts[l].total:0
  const level:Level = ratio('beginner')>=.75 && ratio('intermediate')>=.75 && ratio('advanced')>=.75 ? 'advanced' : ratio('beginner')>=.75 && ratio('intermediate')>=.5 ? 'intermediate' : 'beginner'
  return {level,date:dayKey(),correct,total:questions.length,skills}
}
function defaults(): Saved { return {voicePractice:{},version:1,name:'',level:'beginner',goal:3,favorite:[],activities:[],mastery:{},placement:null,character:'milo',reducedMotion:false,onboarding:false,profile:{age:null,levelSource:'self'},checkpoints:{},verbSkills:{},grammar:{selected:[],customized:false,reviews:{},progress:{}},study:{minutes:10,reason:'daily',topic:'daily'},studyLogs:[],customWords:[],notes:{},savedTips:[],challenges:{}} }
function additions(v:Partial<Saved>){
  const base=defaults()
  if(v.study!==undefined&&(!v.study||![5,10,20].includes(v.study.minutes)||typeof v.study.topic!=='string'))throw new Error('La configuración de estudio del respaldo no es válida.')
  if(v.customWords!==undefined&&(!Array.isArray(v.customWords)||v.customWords.some(w=>!w||typeof w.id!=='string'||!w.id.startsWith('personal-')||typeof w.en!=='string'||w.en.length<2||w.en.length>80||typeof w.es!=='string'||!w.es||typeof w.example!=='string'||typeof w.translation!=='string'||!['beginner','intermediate','advanced'].includes(w.level))))throw new Error('El vocabulario personal del respaldo no es válido.')
  if(v.studyLogs!==undefined&&(!Array.isArray(v.studyLogs)||v.studyLogs.some(l=>!l||typeof l.id!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(l.date)||!['input','recall','verbs','grammar','output','fluency'].includes(l.area)||!Number.isFinite(l.seconds)||l.seconds<0)))throw new Error('El historial de estudio del respaldo no es válido.')
  if(v.notes!==undefined&&(!v.notes||Array.isArray(v.notes)||typeof v.notes!=='object'||Object.values(v.notes).some(n=>typeof n!=='string'||n.length>1800)))throw new Error('Las notas del respaldo no son válidas.')
  if(v.savedTips!==undefined&&(!Array.isArray(v.savedTips)||v.savedTips.some(t=>typeof t!=='string')))throw new Error('Los consejos del respaldo no son válidos.')
  if(v.challenges!==undefined&&(!v.challenges||typeof v.challenges!=='object'||Array.isArray(v.challenges)||Object.values(v.challenges).some(list=>!Array.isArray(list)||list.some(t=>typeof t!=='string'))))throw new Error('Las prácticas personales del respaldo no son válidas.')
  if(v.profile!==undefined&&(!v.profile||v.profile.age!==null&&(!Number.isInteger(v.profile.age)||v.profile.age<3||v.profile.age>120)||!['self','test'].includes(v.profile.levelSource)))throw new Error('El perfil del respaldo no es válido.')
  if(v.checkpoints!==undefined&&(!v.checkpoints||Array.isArray(v.checkpoints)||typeof v.checkpoints!=='object'||Object.keys(v.checkpoints).length>500||Object.values(v.checkpoints).some(c=>!c||!Number.isFinite(c.updatedAt)||!c.data||typeof c.data!=='object'||JSON.stringify(c.data).length>200000)))throw new Error('Las sesiones guardadas del respaldo no son válidas.')
  if(v.verbSkills!==undefined&&(!v.verbSkills||Array.isArray(v.verbSkills)||Object.values(v.verbSkills).some(s=>!s||['meaning','past','participle','context'].some(k=>!Number.isFinite(s[k as keyof VerbSkills])||s[k as keyof VerbSkills]<0))))throw new Error('La práctica de verbos del respaldo no es válida.')
  if(v.grammar!==undefined){const g=v.grammar;const validIds=(values:object)=>Object.keys(values).every(id=>grammarIds.includes(id as GrammarId));if(!g||!Array.isArray(g.selected)||new Set(g.selected).size!==g.selected.length||g.selected.some(id=>!grammarIds.includes(id))||typeof g.customized!=='boolean'||!g.reviews||Array.isArray(g.reviews)||!validIds(g.reviews)||Object.values(g.reviews).some(r=>!r||!['dueAt','interval','repetitions','lastReviewedAt'].every(k=>Number.isFinite(r[k as keyof Schedule]))||!['again','hard','good','easy'].includes(r.lastRating))||!g.progress||Array.isArray(g.progress)||!validIds(g.progress)||Object.values(g.progress).some(p=>!p||!['sessions','correct','total','lastStudiedAt'].every(k=>Number.isFinite(p[k as keyof GrammarProgress])&&Number(p[k as keyof GrammarProgress])>=0)||typeof p.writing!=='boolean'))throw new Error('El plan de gramática del respaldo no es válido.')}
  if(v.voicePractice!==undefined&&(!v.voicePractice||Array.isArray(v.voicePractice)||typeof v.voicePractice!=='object'||Object.values(v.voicePractice).some(p=>!p||!Number.isInteger(p.best)||p.best<0||p.best>100||!Number.isInteger(p.last)||p.last<0||p.last>100||!Number.isInteger(p.attempts)||p.attempts<1)))throw new Error('El historial de pronunciación del respaldo no es válido.')
  // Existing profiles keep their progress and can reopen the welcome from Settings.
  return{voicePractice:v.voicePractice||{},onboarding:v.profile?Boolean(v.onboarding):true,profile:v.profile||base.profile,checkpoints:v.checkpoints||{},verbSkills:v.verbSkills||{},grammar:v.grammar||base.grammar,study:v.study||base.study,customWords:v.customWords||[],studyLogs:v.studyLogs||[],notes:v.notes||{},savedTips:v.savedTips||[],challenges:v.challenges||{}}
}
function read():Saved { try {const raw=JSON.parse(localStorage.getItem(KEY)||'null'); if(!raw || raw.version!==1) return defaults(); return {...defaults(),...raw,...additions(raw),level:['beginner','intermediate','advanced'].includes(raw.level)?raw.level:'beginner',activities:Array.isArray(raw.activities)?raw.activities.filter((a: Activity)=>a && typeof a.id==='string' && /^\d{4}-\d{2}-\d{2}$/.test(a.date) && Number.isFinite(a.xp)):[],mastery:raw.mastery && typeof raw.mastery==='object'?raw.mastery:{},favorite:Array.isArray(raw.favorite)?raw.favorite:[]}}catch{return defaults()} }
export const state = reactive<Saved>(read())
export const studyClock=reactive({now:Date.now()})
export const storageStatus = reactive({ error: '' })
export function save() { try {localStorage.setItem(KEY,JSON.stringify(state));storageStatus.error=''}catch {storageStatus.error='No pudimos guardar el progreso. Revisa el espacio disponible o exporta un respaldo.'} }
export function award(id: string, kind: string, xp=10) { const date=dayKey(); if(state.activities.some(a=>a.id===id && a.date===date)) return false; state.activities.push({id,date,kind,xp}); save(); return true }
export function recordWord(id: string, correct: boolean) { const current=state.mastery[id]||{seen:0,correct:0,due:dayKey()}; current.seen++; if(correct)current.correct++; if(!current.schedule)current.due=dayKey(); state.mastery[id]=current; if(correct)award(`word:${id}`,'word',10); save() }
export function studyWords(){return [...allWords,...verbWords,...grammarWords,...soundWords,...state.customWords]}
export function recordVerbSkill(id:string,skill:keyof VerbSkills){const old=state.verbSkills[id]||{meaning:0,past:0,participle:0,context:0};old[skill]++;state.verbSkills[id]=old;award(`verb:${id}:${skill}`,'verbs',8);save()}
export function dueWords(now=Date.now()) { return studyWords().filter(w=>{const m=state.mastery[w.id];return m&&(m.schedule?m.schedule.dueAt<=now:m.due<=dayKey(new Date(now)))}).sort((a,b)=>(state.mastery[a.id]?.schedule?.dueAt||0)-(state.mastery[b.id]?.schedule?.dueAt||0)) }
export function reviewWord(id:string,rating:Rating,now=Date.now()) {const m=state.mastery[id]||{seen:0,correct:0,due:dayKey()};if(rating!=='again'&&m.schedule&&m.schedule.lastRating!=='again'&&dayKey(new Date(m.schedule.lastReviewedAt))===dayKey(new Date(now)))return m.schedule;const next=scheduleReview(m.schedule,rating,now);m.seen++;if(rating!=='again')m.correct++;m.schedule=next;m.due=dayKey(new Date(next.dueAt));state.mastery[id]=m;if(rating!=='again')award(`word:${id}`,'word',10);save();return next}
export function introduceWord(id:string){const m=state.mastery[id]||{seen:0,correct:0,due:dayKey()};m.seen++;state.mastery[id]=m;award(`word:${id}`,'word',10);save()}
export function logStudy(id:string,area:StudyArea,topic:string,seconds:number){const date=dayKey();if(state.studyLogs.some(l=>l.id===id&&l.date===date))return;state.studyLogs.push({id,date,area,topic,seconds:Math.max(0,Math.min(7200,Math.round(seconds)))});award(`study:${id}`,area,15);save()}
export function toggleTip(id:string){state.savedTips=state.savedTips.includes(id)?state.savedTips.filter(t=>t!==id):[...state.savedTips,id];save()}
export function addCustomWord(en:string,es:string,example='',translation=''){const clean=en.trim();if(clean.length<2||clean.length>80||!es.trim()||es.length>120)throw new Error('Añade una palabra o frase de 2 a 80 caracteres y su significado.');if(studyWords().some(w=>normalizeSpeech(w.en)===normalizeSpeech(clean)))throw new Error('Esta palabra ya está en tu biblioteca. Puedes buscarla en Explorar.');const word:Word={id:`personal-${crypto.randomUUID()}`,en:clean,es:es.trim(),example:example.trim()||clean,translation:translation.trim()||es.trim(),tip:'Escucha una referencia y usa esta expresión en una frase propia.',topic:'personal',level:state.level};state.customWords.push(word);state.mastery[word.id]={seen:0,correct:0,due:dayKey()};save();return word}
export function topicProgress(id: string, level: Level) { const words=allWords.filter(w=>w.topic===id && w.level===level); return words.filter(w=>(state.mastery[w.id]?.correct||0)>0).length/words.length }
export async function exportData() { if((await import('@capacitor/core')).Capacitor.isNativePlatform()){const {Filesystem,Directory,Encoding}=await import('@capacitor/filesystem');const {Share}=await import('@capacitor/share');const result=await Filesystem.writeFile({path:`milo-respaldo-${dayKey()}.json`,data:JSON.stringify(state,null,2),directory:Directory.Cache,encoding:Encoding.UTF8});await Share.share({title:'Respaldo de Milo',url:result.uri});return}  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`milo-respaldo-${dayKey()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000) }
export function restoreData(raw: unknown) { const v=raw as Saved; if(!v || v.version!==1 || !Array.isArray(v.activities)|| !v.mastery || !['beginner','intermediate','advanced'].includes(v.level)) throw new Error('El archivo no es un respaldo de Milo válido.'); if(v.activities.some(a=>!a || typeof a.id!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(a.date)||!Number.isFinite(a.xp)||a.xp<0)) throw new Error('El historial del respaldo no es válido.'); if(Object.values(v.mastery).some(m=>!m || !Number.isFinite(m.seen)||!Number.isFinite(m.correct)||typeof m.due!=='string'||m.schedule&&(!Number.isFinite(m.schedule.dueAt)||!Number.isFinite(m.schedule.interval)||!Number.isFinite(m.schedule.repetitions)||!Number.isFinite(m.schedule.lastReviewedAt)))) throw new Error('El progreso del respaldo no es válido.');const extended=additions(v); Object.assign(state,defaults(),v,extended); save() }
export function shuffled<T>(values: T[]): T[] { const result=[...values];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j]!,result[i]!]}return result }

export function recordVoicePractice(id:string,score:number){if(!Number.isInteger(score)||score<0||score>100)return;const previous=state.voicePractice[id];state.voicePractice[id]={best:Math.max(previous?.best||0,score),last:score,attempts:(previous?.attempts||0)+1};save()}
