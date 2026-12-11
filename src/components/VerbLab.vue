<script setup lang="ts">
import {computed,ref,watch,nextTick} from 'vue'
import {Search,Volume2,ArrowRight,ArrowLeft,Check,Layers3,Brain,MessageCircle,RotateCcw,BookmarkPlus} from 'lucide-vue-next'
import {verbs,verbWords,formLabels,formAudio,variants,verbNote,exampleFor,essentialBases,type Verb,type VerbForm} from '../lib/verbs'
import {buildVerbRound,type VerbMode,type VerbQuestion} from '../lib/verb-training'
import {state,logStudy,recordVerbSkill,introduceWord,reviewWord} from '../lib/learning'
import {useCheckpoint} from '../lib/checkpoint'
import {speak,audioState,stopAudio} from '../lib/audio'
import {onBeforeUnmount} from 'vue'
import Mascot from './Mascot.vue'
const props=defineProps<{focus?:VerbMode}>()
const emit=defineEmits<{close:[]}>()
type Lab={view:'catalog'|'practice'|'result';group:string;page:number;query:string;mode:VerbMode;queue:VerbQuestion[];index:number;selected:string|null;order:number[];checked:boolean;correct:number;missed:string[];started:number}
const create=():Lab=>({view:'catalog',group:'essential',page:0,query:'',mode:props.focus||'meaning',queue:[],index:0,selected:null,order:[-1,-1,-1],checked:false,correct:0,missed:[],started:Date.now()})
const {session:s}=useCheckpoint<Lab>('verb-lab.v1',create,()=>false,(v):v is Lab=>Boolean(v&&typeof v==='object'&&['catalog','practice','result'].includes((v as Lab).view)&&Array.isArray((v as Lab).queue)&&(v as Lab).queue.every(q=>verbs.some(verb=>verb.id===q.verbId))&&Array.isArray((v as Lab).order)&&['meaning','forms','context'].includes((v as Lab).mode)))
const groups=[{id:'essential',name:'Primeros 20'},{id:'irregular',name:'Irregulares'},{id:'variants',name:'Con variantes'},{id:'regular',name:'Regulares'},{id:'all',name:'Todos'}]
const modes=[{id:'meaning' as const,name:'Significados',detail:'Conecta el inglés con el español.',icon:Brain},{id:'forms' as const,name:'Conecta las formas',detail:'Toca o arrastra base, pasado y participio.',icon:Layers3},{id:'context' as const,name:'Completa una frase',detail:'Pasado y participio en situaciones cotidianas.',icon:MessageCircle}]
const forms:VerbForm[]=['base','past','participle']
const note=ref('')
const normalize=(v:string)=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const filtered=computed(()=>verbs.filter(v=>(s.group==='all'||s.group==='essential'&&essentialBases.includes(v.base)||v.kind===s.group)&&normalize(v.base+' '+v.past+' '+v.participle+' '+v.meaning).includes(normalize(s.query))))
const pageCount=computed(()=>Math.max(1,Math.ceil(filtered.value.length/10)))
const visible=computed(()=>filtered.value.slice(s.page*10,s.page*10+10))
const candidates=computed(()=>s.mode==='context'?visible.value.filter(v=>exampleFor(v)):visible.value)
const question=computed(()=>s.queue[s.index])
const current=computed(()=>question.value?verbs.find(v=>v.id===question.value.verbId):undefined)
const practiceCount=computed(()=>Math.min(5,candidates.value.length))
const isCorrect=computed(()=>question.value?.mode==='forms'?s.order.map(id=>question.value!.tokens.find(t=>t.id===id)?.text||'').join('|')===question.value.answer:s.selected===question.value?.answer)
watch(()=>[s.group,s.query],()=>{s.page=0})
watch(()=>[s.view,s.index,s.page],()=>nextTick(()=>document.querySelector('.modal')?.scrollTo({top:0,behavior:'instant'})))
function begin(list=candidates.value.slice(0,5)){
 const questions=buildVerbRound(list,s.mode);if(!questions.length)return
 stopAudio();s.queue=questions;s.index=0;s.selected=null;s.order=[-1,-1,-1];s.checked=false;s.correct=0;s.missed=[];s.started=Date.now();s.view='practice'
}
function putToken(id:number,slot?:number){if(s.checked)return;const target=slot??s.order.findIndex(n=>n===-1);if(target<0)return;s.order=s.order.map(n=>n===id?-1:n);s.order[target]=id}
function drop(event:DragEvent,slot:number){event.preventDefault();const id=Number(event.dataTransfer?.getData('text/plain'));if(question.value?.tokens.some(t=>t.id===id))putToken(id,slot)}
function check(){
 if(s.checked||!question.value||!current.value)return
 if(question.value.mode==='forms'&&s.order.includes(-1)||question.value.mode!=='forms'&&!s.selected)return
 s.checked=true
 if(isCorrect.value){s.correct++;const skill=question.value.field;recordVerbSkill(current.value.id,skill);if(question.value.mode==='forms')recordVerbSkill(current.value.id,'participle');if(skill==='meaning')reviewWord('verb-'+current.value.id,'good');else introduceWord('verb-'+current.value.id)}else{s.missed.push(current.value.id);if(question.value.mode==='meaning')reviewWord('verb-'+current.value.id,'again')}
}
function next(){
 if(!s.checked)return
 stopAudio()
 if(s.index+1===s.queue.length){logStudy('verbs:'+s.mode+':'+s.queue.map(q=>q.id).join('|'),'verbs','verbs',(Date.now()-s.started)/1000);s.view='result'}else{s.index++;s.selected=null;s.order=[-1,-1,-1];s.checked=false}
}
function add(verb:Verb){introduceWord('verb-'+verb.id);note.value=verb.base+' quedó en tu repaso de significados.'}
function retry(){const list=[...new Set(s.missed)].map(id=>verbs.find(v=>v.id===id)!);begin(list)}
function practiced(verb:Verb){return Object.values(state.verbSkills[verb.id]||{}).some(n=>n>0)}
onBeforeUnmount(stopAudio)
</script>
<template>
<div class="verb-lab">
 <template v-if="s.view==='catalog'">
  <div class="verb-intro"><span class="verb-intro-mark"><Layers3 :size="32"/></span><div><span class="eyebrow">WORDS IN ACTION</span><h3>Un verbo. Muchas posibilidades.</h3><p>211 verbos esenciales, organizados para explorar y practicar de cinco en cinco.</p></div></div>
  <div class="verb-rule"><b>Base → pasado → participio</b><p>La base es la forma del diccionario. El pasado cuenta algo que ocurrió. El participio se usa con <strong lang="en">have / has / had</strong>, entre otros usos: <span lang="en">go → went → gone · I have gone.</span></p></div>
  <div class="verb-group-tabs" aria-label="Grupos de verbos"><button v-for="group in groups" :key="group.id" :class="{selected:s.group===group.id}" :aria-pressed="s.group===group.id" @click="s.group=group.id">{{group.name}}</button></div>
  <label class="search-box verb-search"><Search :size="18"/><input v-model="s.query" placeholder="Busca go, went, ir…" aria-label="Buscar verbos"/></label>
  <div class="verb-modes"><button v-for="mode in modes" :key="mode.id" :class="{selected:s.mode===mode.id}" :aria-pressed="s.mode===mode.id" @click="s.mode=mode.id"><component :is="mode.icon" :size="22"/><b>{{mode.name}}</b><span>{{mode.detail}}</span></button></div>
  <div class="verb-block-actions"><p>{{filtered.length}} verbos · Bloque {{Math.min(s.page+1,pageCount)}} de {{pageCount}}</p><button class="btn primary" :disabled="!practiceCount" @click="begin()">Practicar {{practiceCount}} verbos<ArrowRight :size="17"/></button></div>
  <p v-if="s.mode==='context'&&!practiceCount" class="info-box">Este bloque no tiene frases de práctica. Elige «Primeros 20» o practica significados y formas.</p>
  <p v-if="note" class="feedback-text" role="status">{{note}}</p>
  <div class="verb-library"><details v-for="verb in visible" :key="verb.id" class="verb-entry"><summary><span class="verb-base" lang="en">{{verb.base}}</span><span>{{verb.meaning}}</span><span class="verb-entry-status">{{practiced(verb)?'Practicado':'Explorar'}}<Check v-if="practiced(verb)" :size="14"/></span></summary><div class="verb-entry-body"><div class="verb-form-grid"><div v-for="form in forms" :key="form"><span>{{formLabels[form]}}</span><div><button v-for="(variant,i) in variants(verb[form])" :key="variant" class="verb-pronounce" :aria-label="'Escuchar '+formLabels[form]+' de '+verb.base+': '+variant" @click="speak(formAudio(verb,form,i))"><b lang="en">{{variant}}</b><Volume2 :size="16"/></button></div></div></div><p class="verb-note">{{verbNote(verb)}}</p><div v-if="exampleFor(verb)" class="verb-examples"><div v-for="(example,i) in [{en:exampleFor(verb)!.present,es:exampleFor(verb)!.presentEs},{en:exampleFor(verb)!.past,es:exampleFor(verb)!.pastEs},{en:exampleFor(verb)!.perfect,es:exampleFor(verb)!.perfectEs}]" :key="i"><span>{{['Hoy / habitual','Algo que pasó','Una experiencia'][i]}}</span><button class="text-link" @click="speak(example.en)"><Volume2 :size="16"/><strong lang="en">{{example.en}}</strong></button><p>{{example.es}}</p></div></div><button class="btn secondary" @click="add(verb)"><BookmarkPlus :size="17"/>Añadir a mi repaso</button></div></details></div>
  <div v-if="!filtered.length" class="empty-state"><Search :size="30"/><h3>No encontré ese verbo.</h3><p>Prueba con su forma base o su significado en español.</p></div>
  <div class="verb-pagination"><button class="btn secondary" :disabled="s.page===0" @click="s.page--"><ArrowLeft :size="16"/>Bloque anterior</button><span>{{Math.min(s.page+1,pageCount)}} / {{pageCount}}</span><button class="btn secondary" :disabled="s.page+1>=pageCount" @click="s.page++">Siguiente bloque<ArrowRight :size="16"/></button></div>
  <p class="fine-print verb-source-note">Formas irregulares, variantes aceptadas y regulares, con ejemplos y actividades originales. Puedes explorar cualquier bloque y nivel.</p>
 </template>
 <template v-else-if="s.view==='result'">
  <div class="completion"><div class="completion-mascot"><Mascot mood="celebrate" :character="state.character" :still="state.reducedMotion"/></div><span class="eyebrow">SMALL STEPS. REAL CONNECTIONS.</span><h3>¡Tus verbos tienen más sentido!</h3><p>{{s.correct}} de {{s.queue.length}} actividades correctas.<br/>Lo que costó es una buena pista para tu próximo repaso.</p><div class="button-row"><button v-if="s.missed.length" class="btn secondary" @click="retry"><RotateCcw :size="16"/>Volver a intentarlos</button><button class="btn primary" @click="s.view='catalog'">Elegir otro bloque<ArrowRight :size="17"/></button><button class="text-link" @click="emit('close')">Volver a Mi estudio</button></div></div>
 </template>
 <template v-else-if="question&&current">
  <div class="lesson-subhead"><button class="text-link" @click="s.view='catalog'">Biblioteca de verbos</button><span>{{s.index+1}} / {{s.queue.length}}</span></div><div class="progress-track"><div :style="{width:`${s.index/s.queue.length*100}%`}"></div></div><span class="eyebrow verb-practice-label">{{modes.find(m=>m.id===question.mode)?.name}}</span><h3 class="verb-practice-word" lang="en">{{current.base}}</h3><p class="verb-practice-prompt">{{question.prompt}}</p>
  <p v-if="question.mode==='context'" class="verb-blank-sentence" lang="en">{{question.sentence}}</p><p v-if="question.mode==='context'" class="muted">{{question.translation}}</p>
  <div v-if="question.mode==='forms'" class="verb-order"><div class="verb-order-slots"><button v-for="(form,i) in forms" :key="form" :disabled="s.checked" :class="{filled:s.order[i]!==-1}" @dragover.prevent @drop="drop($event,i)" @click="s.order[i]=-1"><span>{{formLabels[form]}}</span><b lang="en">{{question.tokens.find(t=>t.id===s.order[i])?.text||'Toca o arrastra aquí'}}</b></button></div><div class="verb-tokens"><button v-for="token in question.tokens" :key="token.id" draggable="true" :disabled="s.order.includes(token.id)||s.checked" @dragstart="event=>event.dataTransfer?.setData('text/plain',String(token.id))" @click="putToken(token.id)" lang="en">{{token.text}}</button></div></div>
  <div v-else class="answer-options"><button v-for="(option,i) in question.options" :key="option" :disabled="s.checked" :class="{chosen:s.selected===option,matched:s.checked&&option===question.answer,wrong:s.checked&&s.selected===option&&option!==question.answer}" @click="s.selected=option"><span>{{String.fromCharCode(65+i)}}</span>{{option}}<Check v-if="s.checked&&option===question.answer" :size="18"/></button></div>
  <div v-if="s.checked" class="meaning-explanation" :class="{success:isCorrect}" role="status"><b>{{isCorrect?'Great job! Una conexión más.':'Mira cómo se conectan. La próxima será más familiar.'}}</b><p v-if="question.mode==='meaning'"><span lang="en">{{current.base}}</span> significa {{current.meaning}}.</p><p v-else-if="question.mode==='forms'" lang="en">{{current.base}} → {{current.past}} → {{current.participle}}</p><p v-else lang="en">{{question.audio}}</p><p>{{verbNote(current)}}</p><button class="text-link" @click="speak(question.mode==='context'?question.audio:current.base)"><Volume2 :size="16"/>Escuchar ejemplo</button></div>
  <div class="lesson-footer"><span>Tu práctica se guarda automáticamente.</span><button v-if="!s.checked" class="btn primary" :disabled="question.mode==='forms'?s.order.includes(-1):!s.selected" @click="check">Comprobar<Check :size="17"/></button><button v-else class="btn primary" @click="next">{{s.index+1===s.queue.length?'Ver mi resultado':'Continuar'}}<ArrowRight :size="17"/></button></div>
 </template>
 <p v-if="audioState.error" class="error-note" role="alert">{{audioState.error}}</p>
</div>
</template>
