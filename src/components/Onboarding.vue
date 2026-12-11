<script setup lang="ts">
import {computed,ref,watch,nextTick} from 'vue'
import {ArrowRight,ArrowLeft,Check,Compass,BookOpen,Sparkles,ShieldCheck} from 'lucide-vue-next'
import {state,save} from '../lib/learning'
import {levels,type Level} from '../lib/content'
import {studyPlan} from '../lib/study-plan'
import {useCheckpoint} from '../lib/checkpoint'
import Placement from './Placement.vue'
import Mascot from './Mascot.vue'
const emit=defineEmits<{finished:[]}>()
const create=()=>({step:'profile' as 'profile'|'level'|'test'|'guide',name:state.name,age:(state.profile.age===null?'':String(state.profile.age)) as string|number,choice:state.level as Level,source:state.profile.levelSource,done:false})
const {session:w,clear}=useCheckpoint('welcome.v1',create,v=>v.done,(v):v is ReturnType<typeof create>=>Boolean(v&&typeof v==='object'&&['profile','level','test','guide'].includes((v as ReturnType<typeof create>).step)&&typeof (v as ReturnType<typeof create>).name==='string'&&['string','number'].includes(typeof (v as ReturnType<typeof create>).age)&&['beginner','intermediate','advanced'].includes((v as ReturnType<typeof create>).choice)))
const error=ref('')
watch(()=>w.step,()=>nextTick(()=>document.querySelector('.modal')?.scrollTo({top:0,behavior:'instant'})))
const age=computed(()=>String(w.age).trim()===''?null:Number(w.age))
const plan=computed(()=>studyPlan(w.choice,age.value,w.source==='test'?state.placement?.skills:{}))
function profileNext(){if(age.value!==null&&(!Number.isInteger(age.value)||age.value<3||age.value>120)){error.value='Puedes indicar una edad entre 3 y 120 años o dejarla vacía.';return}error.value='';w.step='level'}
function finish(){const first=!state.onboarding;state.name=w.name.trim().slice(0,30);state.profile={age:age.value,levelSource:w.source};state.level=w.choice;state.onboarding=true;if(first)state.study.minutes=age.value!==null&&age.value<13?5:10;w.done=true;clear();save();emit('finished')}
function skip(){state.onboarding=true;w.done=true;clear();save();emit('finished')}
function testDone(result:{level:Level}){w.choice=result.level;w.source='test';w.step='guide'}
function back(){const previous=w.step;if(w.step==='guide')w.step='level';else if(w.step==='test')w.step='level';else if(w.step==='level')w.step='profile';return previous!==w.step}
defineExpose({back})
</script>
<template>
<div class="welcome-flow">
 <div v-if="w.step!=='test'" class="welcome-progress" aria-label="Pasos de bienvenida"><span :class="{active:w.step==='profile'}">01 · Tú</span><span :class="{active:w.step==='level'}">02 · Tu inglés</span><span :class="{active:w.step==='guide'}">03 · Tu guía</span></div>
 <template v-if="w.step==='profile'">
  <div class="welcome-character"><Mascot mood="happy" :still="state.reducedMotion"/></div><span class="eyebrow">HELLO, NEW POSSIBILITIES</span><h3>Hagamos este espacio un poco más tuyo.</h3><p>Unas preguntas para sugerirte por dónde empezar. Puedes cambiar las respuestas después.</p>
  <form @submit.prevent="profileNext"><label class="field-label">¿Cómo te llamas?<input v-model="w.name" maxlength="30" autocomplete="given-name" placeholder="Tu nombre o apodo"/></label><label class="field-label">Tu edad (opcional)<input v-model="w.age" type="number" min="3" max="120" step="1" inputmode="numeric" placeholder="Años"/></label><p class="welcome-privacy"><ShieldCheck :size="17"/>Tu nombre y edad se guardan solo en este dispositivo. No necesitas una cuenta.</p><p v-if="error" class="error-note" role="alert">{{error}}</p><button class="btn primary" type="submit">Continuar<ArrowRight :size="17"/></button></form><button class="text-link welcome-skip" @click="skip">Explorar sin configurar</button>
 </template>
 <template v-else-if="w.step==='level'">
  <span class="eyebrow">YOUR STARTING POINT</span><h3>¿Cómo sientes tu inglés hoy?</h3><p>Elige un nivel aproximado o haz una prueba breve. Todos los contenidos seguirán disponibles.</p>
  <div class="welcome-levels" role="radiogroup" aria-label="Mi nivel de inglés"><button v-for="(level,i) in levels" :key="level.id" role="radio" :aria-checked="w.choice===level.id&&w.source==='self'" :class="{selected:w.choice===level.id&&w.source==='self'}" @click="w.choice=level.id;w.source='self'"><span class="welcome-level-number">0{{i+1}}</span><span><b>{{level.label}}</b><small>{{level.description}}</small></span><Check v-if="w.choice===level.id&&w.source==='self'" :size="19"/></button></div>
  <button class="welcome-test" @click="w.step='test'"><Compass :size="25"/><span><b>Prefiero descubrir mi nivel</b><small>12 preguntas de palabras, gramática y escucha. Sin cronómetro.</small></span><ArrowRight :size="19"/></button>
  <div class="welcome-actions"><button class="text-link" @click="back"><ArrowLeft :size="16"/>Volver</button><button class="btn primary" @click="w.source='self';w.step='guide'">Crear mi guía<ArrowRight :size="17"/></button></div>
 </template>
 <template v-else-if="w.step==='test'"><button class="text-link welcome-back" @click="back"><ArrowLeft :size="16"/>Elegir nivel por mi cuenta</button><Placement onboarding @complete="testDone" @close="w.step==='test'&&(w.step='level')"/></template>
 <template v-else>
  <div class="welcome-guide-icon"><Sparkles :size="29"/></div><span class="eyebrow">A LITTLE DIRECTION. YOUR OWN PACE.</span><h3>{{w.name.trim()?w.name.trim()+', aquí':'Aquí'}} tienes tu punto de partida.</h3><p>{{levels.find(l=>l.id===w.choice)?.label}} · Aproximadamente {{plan.minutes}} minutos, con pausas cuando quieras.</p><p class="plan-reason">{{plan.reason}}</p><ol class="welcome-plan"><li v-for="step in plan.steps" :key="step.area"><BookOpen :size="20"/><div><b>{{step.title}}</b><p>{{step.description}}</p></div><span>{{step.minutes}} min</span></li></ol><p class="fine-print">{{plan.ageNote}} Esta guía es una sugerencia; la prueba no certifica un nivel.</p><div class="welcome-actions"><button class="text-link" @click="back"><ArrowLeft :size="16"/>Cambiar nivel</button><button class="btn primary" @click="finish">Entrar a Mi estudio<ArrowRight :size="17"/></button></div>
 </template>
</div>
</template>
