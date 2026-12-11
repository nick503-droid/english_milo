<script setup lang="ts">
import {computed,watch} from 'vue'
import {ArrowRight,Brain,Compass,Check,NotebookPen,Lightbulb,Headphones,ChevronRight,Layers3,BookOpen} from 'lucide-vue-next'
import {topics,levels} from '../lib/content'
import {state,save,dueWords,dayKey,studyClock,type StudyArea} from '../lib/learning'
import {areas,studyTips} from '../lib/method'
import type {PlanStep} from '../lib/study-plan'
import ClubCollage from './ClubCollage.vue'
import StudyPlan from './StudyPlan.vue'
import SoundInvitation from './SoundInvitation.vue'
import {selectedGrammar} from '../lib/grammar-progress'
const emit=defineEmits<{activity:[area:StudyArea,topicId:string];explore:[];guide:[];notebook:[];personalize:[];plan:[step:PlanStep];sounds:[]}>()
const topic=computed(()=>topics.find(t=>t.id===state.study.topic)||topics[0]!)
const today=computed(()=>dayKey(new Date(studyClock.now)))
const due=computed(()=>dueWords(studyClock.now))
const logs=computed(()=>state.studyLogs.filter(l=>l.date===today.value))
const completed=computed(()=>new Set(logs.value.filter(l=>areas.some(a=>a.id===l.area)).map(l=>l.area)))
const tip=computed(()=>studyTips.find(t=>t.id===(state.level==='beginner'?'labels':state.level==='intermediate'?'clip':'diary'))!)
const icons={input:Headphones,recall:Brain,verbs:Layers3,grammar:BookOpen}
const details=computed(()=>({input:'Una lectura breve y una idea que comprender',recall:'Una palabra en inglés. Varias opciones. Tú haces la conexión.',verbs:'211 verbos esenciales, en bloques pequeños y con actividades.',grammar:selectedGrammar().length+' formas en tu plan. Lecturas, audio y frases que puedes hacer tuyas.'}))
watch(()=>state.study,save,{deep:true})
</script>
<template>
<div class="study-page">
 <div class="study-page-heading"><div><span class="eyebrow">YOUR DAILY DOSE OF ENGLISH</span><h1>Hello, {{state.name || 'curious mind'}}.</h1><p>Comprende una idea. Conecta palabras. Dale forma a tus ideas.</p></div><button class="btn secondary" @click="emit('guide')"><Lightbulb :size="17"/>Cómo aprender</button></div>
 <section class="study-hero"><div class="study-hero-copy"><span class="hero-tag"><span></span>ENGLISH IS A LITTLE BIT OF EVERYTHING</span><h2>Your words.<br/><em>Your world.</em><svg class="hero-underline" viewBox="0 0 380 23" aria-hidden="true"><path d="M4 13Q180-4 375 8M18 21Q192 7 355 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></h2><p>Pequeñas prácticas que se conectan con tu vida. Elige un tema, aprende a tu ritmo y vuelve cuando quieras.</p><div class="button-row"><button class="btn primary" @click="emit('activity','input',topic.id)">Comenzar con una lectura<ArrowRight :size="17"/></button><button class="text-link" @click="emit('explore')">Explorar libremente<ChevronRight :size="16"/></button></div></div><div class="study-hero-art"><ClubCollage/></div><div class="hero-edition" aria-hidden="true">MILO ENGLISH CLUB <span>EST. YOUR OWN PACE</span></div></section>
 <div class="study-controls"><div class="study-controls-label"><span>01 / MAKE IT YOURS</span><b>¿Qué te mueve hoy?</b></div><label>Mi tema de hoy<select v-model="state.study.topic"><optgroup label="Para tu vida"><option v-for="t in topics.slice(0,12)" :key="t.id" :value="t.id">{{t.name}}</option></optgroup><optgroup label="Bases del inglés"><option v-for="t in topics.slice(12)" :key="t.id" :value="t.id">{{t.name}}</option></optgroup></select></label><label>Mi nivel<select v-model="state.level"><option v-for="l in levels" :key="l.id" :value="l.id">{{l.label}}</option></select></label><label>Un rato para mí<select v-model.number="state.study.minutes"><option :value="5">5 minutos</option><option :value="10">10 minutos</option><option :value="20">20 minutos</option></select></label></div>
 <StudyPlan @personalize="emit('personalize')" @start="step=>emit('plan',step)"/>
 <div class="study-section-heading"><div><span class="eyebrow">FIND YOUR FLOW</span><h2>Cuatro espacios. Más conexiones.</h2><p>Elige por dónde empezar. Tu sesión se guarda para que puedas continuar después.</p></div><span class="study-completion">{{completed.size}} de {{areas.length}} espacios hoy</span></div>
 <div class="study-area-grid study-area-four"><article v-for="(area,i) in areas" :key="area.id" class="study-area-card" :data-area="area.id"><span class="area-big-number" aria-hidden="true">0{{i+1}}</span><div class="study-area-top"><span class="study-area-icon" :class="area.color"><component :is="icons[area.id]" :size="25" :stroke-width="1.6"/></span><span v-if="completed.has(area.id)" class="area-status"><Check :size="13"/>Practicado</span><span v-else class="area-minutes">~ {{Math.max(1,Math.round(state.study.minutes/areas.length))}} min</span></div><span class="area-english" aria-hidden="true">{{({input:'TUNE IN',recall:'MAKE THE CONNECTION',verbs:'WORDS IN ACTION',grammar:'MAKE IT MAKE SENSE'})[area.id]}}</span><h3>{{area.name}}</h3><p>{{area.subtitle}}</p><div class="study-area-detail">{{details[area.id]}}</div><button class="text-link" @click="emit('activity',area.id,topic.id)">{{area.verb}}<ArrowRight :size="16"/></button></article></div>
 <SoundInvitation @explore="emit('sounds')"/>
 <section class="study-lower-grid"><article class="study-next-review"><div class="study-card-heading"><span class="study-area-icon lilac"><Brain :size="23"/></span><div><span class="eyebrow">PARA QUE NO SE QUEDE SOLO EN HOY</span><h3>El repaso tiene su momento.</h3></div></div><p>Relaciona cada palabra con su significado. Las que cuesten volverán antes; los aciertos tendrán más espacio.</p><div class="review-summary"><span><b>{{due.length}}</b>pendientes ahora</span><span><b>{{Object.values(state.mastery).filter(m=>m.schedule&&m.schedule.dueAt>Date.now()).length}}</b>programadas después</span><button class="btn secondary" @click="emit('activity','recall',topic.id)">Abrir repaso<ArrowRight :size="16"/></button></div></article><article class="study-tip-card"><div class="tip-photo-strip" aria-hidden="true"><img src="/design/english-friends.png" alt="" loading="lazy" width="640" height="800"/><span>LIVE IT.<br/>LEARN IT.</span></div><span class="eyebrow">ENGLISH, OUT IN THE WILD</span><h3>{{tip.title}}</h3><p>{{tip.intro}}</p><button class="text-link" @click="emit('guide')">Ver una práctica sencilla<ArrowRight :size="16"/></button></article></section>
 <section class="study-notebook-banner"><div class="study-area-icon mint"><NotebookPen :size="24"/></div><div><h3>Un cuaderno para tu propio inglés.</h3><p>Guarda las palabras y frases que encuentres en tu día. También entrarán en tus repasos.</p></div><button class="btn secondary" @click="emit('notebook')">Abrir mi cuaderno<ArrowRight :size="17"/></button></section>
 <div class="study-method-note"><Compass :size="18"/><p>Práctica breve, repaso espaciado y ejemplos con contexto. <button class="text-link" @click="emit('guide')">Consulta el método y sus fuentes.</button></p></div>
</div>
</template>

