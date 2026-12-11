<script setup lang="ts">
import {computed,ref,watch,onBeforeUnmount,nextTick} from 'vue'
import {ArrowLeft,ArrowRight,Volume2,Headphones,Mic,BookOpen,Check,RotateCcw,Search,Sparkles,Lightbulb,NotebookPen,Play,ChevronRight} from 'lucide-vue-next'
import {soundUnits,soundTopic,soundPracticeWords,soundListeningWords,type SoundUnit} from '../lib/sounds'
import {speak,stopAudio,audioState} from '../lib/audio'
import {state,award,dayKey} from '../lib/learning'
import {createSoundRound,validSoundRound,upgradeSoundRound,isSoundRound,type StoredSoundRound} from '../lib/sound-round'
import {useCheckpoint} from '../lib/checkpoint'
import Lesson from './Lesson.vue'
import SoundMark from './SoundMark.vue'
import Mascot from './Mascot.vue'
type Tab='discover'|'listen'|'read'|'speak'
type Studio={unit:string|null;tab:Tab;kind:'words'|'phrases'|'reading';rounds:Record<string,StoredSoundRound>;readings:Record<string,string>}
const props=defineProps<{initialId?:string}>(),emit=defineEmits<{focus:[id:string];browse:[];notebook:[]}>()
const ids=new Set(soundUnits.map(u=>u.id)),tabs:{id:Tab;label:string;icon:unknown}[]=[{id:'discover',label:'Descubrir',icon:Lightbulb},{id:'listen',label:'Distinguir',icon:Headphones},{id:'read',label:'Leer',icon:BookOpen},{id:'speak',label:'Hablar',icon:Mic}]
const context=(id:string)=>{const u=soundUnits.find(u=>u.id===id)!;return{words:soundListeningWords(u).map(w=>w.en),pairs:u.contrasts.map(p=>[p.a.en,p.b.en] as [string,string])}}
const newRound=(id:string)=>createSoundRound(context(id))
function valid(value:unknown):value is Studio{
 if(!value||typeof value!=='object')return false;const s=value as Studio
 return(s.unit===null||ids.has(s.unit))&&tabs.some(t=>t.id===s.tab)&&['words','phrases','reading'].includes(s.kind)&&Boolean(s.readings)&&!Array.isArray(s.readings)&&Object.entries(s.readings).every(([id,date])=>ids.has(id)&&typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date))&&Boolean(s.rounds)&&!Array.isArray(s.rounds)&&Object.entries(s.rounds).every(([id,r])=>ids.has(id)&&validSoundRound(r,context(id)))
}
const {session:l}=useCheckpoint<Studio>('sounds.studio.v1',()=>({unit:null,tab:'discover',kind:'phrases',rounds:{},readings:{}}),()=>false,valid)
for(const [id,r] of Object.entries(l.rounds))l.rounds[id]=upgradeSoundRound(r,context(id))
const query=ref(''),filter=ref<'all'|'vowels'|'consonants'>('all'),showSpanish=ref(true),showMarks=ref(true),audioBusy=ref(false)
const tabStrip=ref<HTMLElement>(),listenCard=ref<HTMLElement>()
let alive=true
const unit=computed(()=>soundUnits.find(u=>u.id===l.unit)||soundUnits[0]!),round=computed(()=>{const r=l.rounds[unit.value.id];return r&&isSoundRound(r)?r:newRound(unit.value.id)})
const listeningWords=computed(()=>soundListeningWords(unit.value)),question=computed(()=>round.value.questions[round.value.index]!),quizWord=computed(()=>listeningWords.value.find(w=>w.en===question.value.word)!),quizOptions=computed(()=>question.value.options.map(text=>listeningWords.value.find(w=>w.en===text)!))
const quizHint=computed(()=>unit.value.contrasts.find(p=>p.a.en===quizWord.value.en||p.b.en===quizWord.value.en)?.hint||unit.value.cue)
const filtered=computed(()=>soundUnits.filter(u=>(filter.value==='all'||u.family===filter.value)&&`${u.name} ${u.symbol} ${u.short} ${[...u.words,...u.phrases,...u.reading.lines].map(w=>w.en).join(' ')}`.toLowerCase().includes(query.value.trim().toLowerCase())))
const practiced=(u:SoundUnit)=>state.activities.some(a=>a.kind==='sounds'&&a.id.startsWith(`sound:${u.id}:`))||Object.keys(state.voicePractice).some(id=>id.startsWith(`sound-${u.id}-`))
const practicedCount=computed(()=>soundUnits.filter(practiced).length),correct=computed(()=>round.value.answers.filter(Boolean).length)
const practiceTopic=computed(()=>soundTopic(unit.value,l.kind)),practiceWords=computed(()=>soundPracticeWords(unit.value,l.kind))
function open(id:string,announce=true){if(!ids.has(id))return;stopAudio();l.unit=id;l.tab='discover';if(!l.rounds[id])l.rounds[id]=newRound(id);if(announce)emit('focus',id)}
watch(()=>props.initialId,id=>{if(id&&ids.has(id)){if(id!==l.unit)open(id,false)}else l.unit=null},{immediate:true})
if(l.unit&&!l.rounds[l.unit])l.rounds[l.unit]=newRound(l.unit)
function tab(id:Tab){stopAudio();l.tab=id;void nextTick(()=>tabStrip.value?.scrollIntoView({block:'start',behavior:state.reducedMotion?'instant':'smooth'}))}
function back(){stopAudio();l.unit=null;emit('browse')}
defineExpose({back:()=>{if(!l.unit)return false;back();return true},open:(id:string)=>open(id,false)})
async function listen(){const current=round.value,id=unit.value.id,index=current.index,w=quizWord.value;audioBusy.value=true;try{if(await speak(w.en,false,w.audio)&&alive&&l.tab==='listen'&&l.unit===id&&round.value===current&&current.index===index)current.heard=true}finally{audioBusy.value=false}}
function check(){const r=round.value;if(!r.heard||r.choice===null||r.checked)return;r.answers[r.index]=question.value.options[r.choice]===question.value.word;r.checked=true}
function next(){const r=round.value;if(!r.checked)return;stopAudio();if(r.index===r.questions.length-1){r.done=true;award(`sound:${unit.value.id}:listen`,'sounds',10)}else{r.index++;r.choice=null;r.checked=false;r.heard=false}}
function restart(){stopAudio();l.rounds[unit.value.id]=newRound(unit.value.id)}
function readToday(){l.readings[unit.value.id]=dayKey();award(`sound:${unit.value.id}:reading`,'sounds',8)}
onBeforeUnmount(()=>{alive=false;stopAudio()})
</script>
<template>
<div class="sound-studio">
 <template v-if="!l.unit">
  <header class="page-heading"><span class="eyebrow">FIND YOUR SOUND</span><h1>Pequeños sonidos.<br/>Grandes conexiones.</h1><p>Aprende a reconocerlos, a colocarlos en palabras y a llevarlos a tu voz.</p></header>
  <section class="sound-hero"><div><span class="sound-sticker">SOUND LAB · 25 SONIDOS</span><h2>Primero lo escuchas.<br/><em>Después lo haces tuyo.</em></h2><p>No tienes que memorizar símbolos. Empezamos con ejemplos claros y las letras que vas a practicar.</p><button class="btn primary" @click="open('th-voice')">Descubrir el TH con voz<ArrowRight :size="17"/></button><span class="sound-hero-note">{{practicedCount}} de {{soundUnits.length}} con práctica guardada · Todos están abiertos</span></div><div class="sound-hero-art" aria-hidden="true"><div class="sound-orbit sound-orbit-one">SH</div><div class="sound-orbit sound-orbit-two">TH</div><Mascot character="nia" mood="listening" :still="state.reducedMotion"/><span>LISTEN. NOTICE. TRY.</span></div></section>
  <div class="sound-library-heading"><div><h2>Encuentra tu sonido</h2><p>Azul marca la parte que escuchas; no el nombre de una letra.</p></div><span class="sound-count">{{soundUnits.length}} pequeños talleres</span></div>
  <div class="sound-tools"><label class="sound-search"><Search :size="18"/><input v-model="query" placeholder="Busca TH, ship, vocal…" aria-label="Buscar un sonido"/></label><div class="sound-filters" aria-label="Filtrar sonidos"><button :aria-pressed="filter==='all'" @click="filter='all'">Todos</button><button :aria-pressed="filter==='vowels'" @click="filter='vowels'">Vocales</button><button :aria-pressed="filter==='consonants'" @click="filter='consonants'">Consonantes</button></div></div>
  <div v-if="filtered.length" class="sound-grid"><button v-for="(u,i) in filtered" :key="u.id" class="sound-card" :class="[u.family,{practiced:practiced(u)}]" @click="open(u.id)"><span class="sound-card-top"><span>{{u.family==='vowels'?'VOCAL':'CONSONANTE'}}</span><Check v-if="practiced(u)" :size="17"/><ArrowRight v-else :size="17"/></span><span class="sound-card-symbol">/{{u.symbol}}/</span><h3>{{u.name}}</h3><span class="sound-card-example"><SoundMark :text="u.words[0]!.marked"/><small>{{u.words[0]!.es}}</small></span><span class="sound-card-footer">Palabras · Frases · Lectura<ChevronRight :size="15"/></span></button></div><p v-else class="info-box">No encontramos ese sonido. Prueba con una palabra como ship o con TH.</p>
  <details class="sound-method"><summary>¿Por qué practicar así?</summary><p>Escuchar diferencias entre palabras, fijarse en un sonido y usarlo en contexto ayuda a trabajar la pronunciación. Estos talleres combinan comparación auditiva, ejemplos variados y repetición con significado.</p><p>Son una selección inicial, no todo el inventario de sonidos del inglés. La referencia de voz es estadounidense; otros acentos también son válidos.</p><a href="https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/d-h/minimal-pair" target="_blank" rel="noopener noreferrer">British Council: contrastar sonidos</a><a href="https://learnenglish.britishcouncil.org/apps/learnenglish-sounds-right" target="_blank" rel="noopener noreferrer">British Council: sonidos y ejemplos</a></details>
 </template>
 <template v-else>
  <div class="sound-unit-top"><button class="text-link" @click="back"><ArrowLeft :size="16"/>Biblioteca de sonidos</button><span><Check :size="14"/>Tu sesión se guarda</span></div>
  <header class="sound-unit-header"><span class="sound-unit-symbol">/{{unit.symbol}}/</span><div><span class="eyebrow">ONE SOUND. MANY WORDS.</span><h1>{{unit.name}}</h1><p>{{unit.cue}}</p></div></header>
  <nav ref="tabStrip" class="sound-tabs" aria-label="Actividades del sonido"><button v-for="t in tabs" :key="t.id" :aria-pressed="l.tab===t.id" @click="tab(t.id)"><component :is="t.icon" :size="17"/><span>{{t.label}}</span></button></nav>
  <section v-if="l.tab==='discover'" class="sound-discover">
   <div class="sound-mouth-guide"><span class="eyebrow">PRUEBA ESTO, SIN FORZAR</span><h2>Un pequeño movimiento.</h2><ol><li v-for="(step,i) in unit.steps" :key="step"><span>{{i+1}}</span><p>{{step}}</p></li></ol><div class="sound-watch-out"><Lightbulb :size="19"/><p>{{unit.avoid}}</p></div></div>
   <div class="sound-word-section"><div class="sound-section-title"><h2>El mismo sonido, otras palabras</h2><span>{{unit.words.length}} formas de encontrarlo</span></div><p>Escucha cada palabra completa. Las letras azules te ayudan a reconocer el sonido.</p><div class="sound-word-grid"><article v-for="w in unit.words" :key="w.en"><SoundMark :text="w.marked"/><p>{{w.es}}</p><button class="btn secondary" :aria-label="`Escuchar ${w.en}`" @click="speak(w.en)"><Volume2 :size="16"/>Escuchar</button></article></div></div>
   <section class="sound-phrase-section"><div><div class="sound-section-title"><h2>Ahora, en una frase.</h2><span>{{unit.phrases.length}} ideas para decirlo</span></div><p>Entiende la idea, escucha y repite con una voz cómoda.</p></div><article v-for="p in unit.phrases" :key="p.en"><button :aria-label="`Escuchar frase: ${p.en}`" @click="speak(p.en)"><Volume2 :size="19"/></button><div><SoundMark :text="p.marked"/><p>{{p.es}}</p></div></article><button class="btn secondary" @click="tab('listen')">¿Ya notas la diferencia?<Headphones :size="17"/></button></section>
  </section>
  <div v-else-if="l.tab==='listen'" class="sound-listen-workshop">
   <section class="sound-word-bank" aria-label="Palabras para entrenar el oído"><header><div><h2>Un oído curioso encuentra más.</h2><p>{{listeningWords.length}} palabras para escuchar. Explora las que quieras y después prueba el reto.</p></div><button class="btn secondary" @click="listenCard?.scrollIntoView({block:'start',behavior:state.reducedMotion?'instant':'smooth'})">Ir al reto<Headphones :size="17"/></button></header><div class="sound-listening-bank"><button v-for="w in listeningWords" :key="w.en" :aria-label="`Escuchar ${w.en}`" @click="speak(w.en,false,w.audio)"><span lang="en">{{w.en}}</span><small>{{w.es}}</small><Volume2 :size="17"/></button></div></section>
   <section ref="listenCard" class="sound-listening">
    <div v-if="round.done" class="sound-round-result"><Sparkles :size="32"/><h2>Escuchaste con atención.</h2><p>{{correct}} de {{round.questions.length}} palabras identificadas. {{correct===round.questions.length?'¡Buen oído! Ahora lleva ese sonido a una lectura.':'Las diferencias se aprenden escuchando otra vez. Explora las palabras y vuelve a probar.'}}</p><p v-if="round.questions.length !== 12" class="sound-legacy-round-note">Este resultado es de tu ronda anterior. Pulsa «Otra ronda» para comenzar el nuevo reto de 12 palabras y 4 opciones.</p><div class="button-row"><button class="btn secondary" @click="restart"><RotateCcw :size="16"/>Otra ronda</button><button class="btn primary" @click="tab('read')">Ir a la lectura<ArrowRight :size="17"/></button></div></div>
    <template v-else>
     <div class="sound-listen-meta"><span>Tu reto de oído</span><span>{{round.index+1}} / {{round.questions.length}}</span></div><div class="sound-listen-progress" aria-hidden="true"><i :style="{width:`${round.index/round.questions.length*100}%`}"></i></div>
     <h2>¿Qué palabra escuchaste?</h2><p>Una palabra, cuatro opciones. Escucha y elige; puedes repetir el audio las veces que quieras.</p>
     <button class="sound-listen-button" :disabled="audioBusy" @click="listen"><Volume2 :size="27"/>{{round.heard?'Escuchar otra vez':'Escuchar palabra'}}</button>
     <div class="sound-answer-options"><button v-for="(w,i) in quizOptions" :key="w.en" :disabled="!round.heard||round.checked" :aria-pressed="round.choice===i" :class="{selected:round.choice===i,right:round.checked&&quizWord.en===w.en}" @click="round.choice=i"><span lang="en">{{w.en}}</span><small>{{w.es}}</small></button></div>
     <div v-if="round.checked" class="sound-listen-feedback" role="status"><b>{{round.answers[round.index]?'¡Esa es!':'Escucha este detalle.'}}</b><p>La palabra era <span lang="en">{{quizWord.en}}</span>. {{quizHint}}</p><button class="text-link" @click="speak(quizWord.en,true,quizWord.audio)"><Volume2 :size="15"/>Escuchar con más calma</button></div>
     <div class="sound-listen-footer"><span>{{round.heard?'Relaciona lo que oíste con su palabra.':'Primero pulsa escuchar.'}}</span><button v-if="!round.checked" class="btn primary" :disabled="round.choice===null||!round.heard" @click="check">Comprobar<Check :size="16"/></button><button v-else class="btn primary" @click="next">{{round.index===round.questions.length-1?'Ver mi práctica':'Siguiente'}}<ArrowRight :size="17"/></button></div>
    </template>
   </section>
  </div>
  <section v-else-if="l.tab==='read'" class="sound-reading"><header><div><span class="eyebrow">A LITTLE STORY. A LOT TO NOTICE.</span><h2>{{unit.reading.title}}</h2><p>Lee una línea, escucha y repítela. Las marcas te ayudan a encontrar el sonido.</p><span class="sound-reading-count">{{unit.reading.lines.length}} líneas para descubrirlo en contexto</span></div><div class="sound-reading-options"><label><input v-model="showMarks" type="checkbox"/>Ver el sonido</label><label><input v-model="showSpanish" type="checkbox"/>Ver español</label></div></header><article v-for="(line,i) in unit.reading.lines" :key="line.en"><span class="sound-line-number">{{String(i+1).padStart(2,'0')}}</span><div><SoundMark :text="line.marked" :hide="!showMarks"/><p v-if="showSpanish">{{line.es}}</p></div><button class="sound-line-play" :aria-label="`Escuchar línea ${i+1}`" @click="speak(line.en)"><Play :size="19"/></button></article><div class="sound-reading-note"><NotebookPen :size="23"/><div><b>Haz una frase que hable de ti.</b><p>En papel o en tu cuaderno, escribe una frase con «{{unit.words[0]!.en}}». Subraya la parte del sonido y léela en voz alta.</p><button class="text-link" @click="emit('notebook')">Abrir mi cuaderno<ArrowRight :size="15"/></button></div></div><div class="button-row"><button class="btn secondary" :disabled="l.readings[unit.id]===dayKey()" @click="readToday"><Check :size="16"/>{{l.readings[unit.id]===dayKey()?'Lectura practicada hoy':'Hoy practiqué esta lectura'}}</button><button class="btn primary" @click="l.kind='reading';tab('speak')">Leer con el micrófono<Mic :size="17"/></button></div></section>
  <section v-else class="sound-speaking"><div class="sound-practice-intro"><h2>Del oído a tu voz.</h2><p>Practicamos el sonido dentro de palabras y frases completas. El porcentaje corresponde a la expresión completa; no es una prueba del sonido aislado.</p><p v-if="l.kind==='words'">Con palabras muy cortas la nota puede variar más. Si no refleja lo que escuchas, prueba las frases del taller y vuelve a intentarlo con calma.</p><label>Quiero practicar<select v-model="l.kind"><option value="words">{{unit.words.length}} palabras del sonido</option><option value="phrases">{{unit.phrases.length}} frases cortas</option><option value="reading">{{unit.reading.lines.length}} líneas de la lectura</option></select></label></div><Lesson :key="unit.id+l.kind" :topic="practiceTopic" level="beginner" :review="practiceWords" :focus-sound="unit.symbol" initial-mode="speak" @close="tab('discover')"/></section>
  <p v-if="audioState.error" class="error-note" role="alert">{{audioState.error}}</p>
 </template>
</div>
</template>
