<script setup lang="ts">
import {computed,onBeforeUnmount,watch,nextTick} from 'vue'
import {Volume2,ArrowRight,Check,Brain,RotateCcw} from 'lucide-vue-next'
import type {Word} from '../lib/content'
import {reviewWord,logStudy,state,studyWords} from '../lib/learning'
import {meaningChoices} from '../lib/quiz'
import {useCheckpoint} from '../lib/checkpoint'
import {speak,stopAudio,audioState} from '../lib/audio'
import Mascot from './Mascot.vue'
const props=defineProps<{words:Word[]}>()
const emit=defineEmits<{close:[]}>()
type Round={ids:string[];index:number;selected:string|null;checked:boolean;correct:number;missed:string[];finished:boolean;started:number;options:Record<string,string[]>}
const pool=studyWords()
const key='meaning-review.v1'
const {session:r,clear}=useCheckpoint<Round>(key,()=>({ids:props.words.map(w=>w.id),index:0,selected:null,checked:false,correct:0,missed:[],finished:false,started:Date.now(),options:Object.fromEntries(props.words.map(w=>[w.id,meaningChoices(w,pool)]))}),v=>v.finished,(v):v is Round=>Boolean(v&&typeof v==='object'&&Array.isArray((v as Round).ids)&&(v as Round).ids.every(id=>pool.some(w=>w.id===id))&&Number.isInteger((v as Round).index)&&(v as Round).index>=0&&(v as Round).index<(v as Round).ids.length&&(v as Round).options))
const list=computed(()=>r.ids.map(id=>pool.find(w=>w.id===id)!).filter(Boolean))
const word=computed(()=>list.value[r.index])
const options=computed(()=>word.value?r.options[word.value.id]||meaningChoices(word.value,pool):[])
watch(()=>r.index,()=>nextTick(()=>document.querySelector('.modal')?.scrollTo({top:0,behavior:'instant'})))
function check(){
 if(!word.value||!r.selected||r.checked)return
 r.checked=true
 const ok=r.selected===word.value.es
 if(ok){r.correct++;reviewWord(word.value.id,'good')}else{r.missed.push(word.value.id);reviewWord(word.value.id,'again')}
}
function next(){
 if(!r.checked)return
 stopAudio()
 if(r.index+1===list.value.length){logStudy('meaning:'+r.ids.join('|'),'recall',word.value?.topic||'mixed',(Date.now()-r.started)/1000);r.finished=true;clear()}
 else{r.index++;r.selected=null;r.checked=false}
}
function retry(){const ids=[...new Set(r.missed)];r.ids=ids;r.index=0;r.selected=null;r.checked=false;r.correct=0;r.missed=[];r.started=Date.now();r.options=Object.fromEntries(ids.map(id=>[id,meaningChoices(pool.find(w=>w.id===id)!,pool)]));r.finished=false}
onBeforeUnmount(stopAudio)
</script>
<template>
<div v-if="!list.length" class="completion"><Brain :size="36"/><h3>Un significado nuevo te espera.</h3><p>Explora unas palabras y añádelas al repaso. Después las encontrarás aquí.</p><button class="btn primary" @click="emit('close')">Volver<ArrowRight :size="17"/></button></div>
<div v-else-if="r.finished" class="completion">
 <div class="completion-mascot"><Mascot mood="celebrate" :character="state.character" :still="state.reducedMotion"/></div>
 <span class="eyebrow">LITTLE BY LITTLE</span><h3>Más conexiones para tu inglés.</h3>
 <p>{{r.correct}} de {{list.length}} significados elegidos correctamente.<br/>{{r.missed.length?'Las palabras que costaron volverán antes. Puedes practicarlas de nuevo ahora.':'Tus próximas fechas de repaso ya están guardadas.'}}</p>
 <div class="button-row"><button v-if="r.missed.length" class="btn secondary" @click="retry"><RotateCcw :size="17"/>Practicar las que costaron</button><button class="btn primary" @click="emit('close')">Listo por ahora<Check :size="17"/></button></div>
</div>
<div v-else-if="word" class="recall-session meaning-session">
 <div class="lesson-subhead"><span>English → Español</span><span>{{r.index+1}} / {{list.length}}</span></div>
 <div class="progress-track"><div :style="{width:`${r.index/list.length*100}%`}"></div></div>
 <div class="recall-card"><span class="eyebrow">¿QUÉ SIGNIFICA?</span><h3 lang="en">{{word.en}}</h3><button class="btn audio-btn" @click="speak(word.en)"><Volume2 :size="17"/>Escuchar palabra</button><p class="meaning-context" lang="en">{{word.example}}</p></div>
 <div class="answer-options meaning-options"><button v-for="(option,i) in options" :key="option" :disabled="r.checked" :class="{chosen:r.selected===option,matched:r.checked&&option===word.es,wrong:r.checked&&r.selected===option&&option!==word.es}" @click="r.selected=option"><span>{{String.fromCharCode(65+i)}}</span>{{option}}<Check v-if="r.checked&&option===word.es" :size="18"/></button></div>
 <div v-if="r.checked" class="meaning-explanation" :class="{success:r.selected===word.es}" role="status"><b>{{r.selected===word.es?'Nice work! Hiciste la conexión.':'Ya tienes una pista más para aprenderla.'}}</b><p><strong lang="en">{{word.en}}</strong> significa <strong>{{word.es}}</strong>.</p><p>{{word.translation}}</p><small>{{r.selected===word.es?'Volverás a verla en otro repaso.':'La practicaremos de nuevo pronto, sin perder tu progreso.'}}</small></div>
 <div class="lesson-footer"><span>La sesión se guarda automáticamente.</span><button v-if="!r.checked" class="btn primary" :disabled="!r.selected" @click="check">Comprobar<Check :size="17"/></button><button v-else class="btn primary" @click="next">{{r.index+1===list.length?'Ver mi resultado':'Continuar'}}<ArrowRight :size="17"/></button></div>
 <p v-if="audioState.error" class="error-note" role="alert">{{audioState.error}}</p>
</div>
</template>
