<script setup lang="ts">
import {computed} from 'vue'
import {ArrowRight,Compass,SlidersHorizontal} from 'lucide-vue-next'
import {state} from '../lib/learning'
import {levels} from '../lib/content'
import {studyPlan,type PlanStep} from '../lib/study-plan'
const emit=defineEmits<{start:[step:PlanStep];personalize:[]}>()
const plan=computed(()=>studyPlan(state.level,state.profile.age,state.profile.levelSource==='test'?state.placement?.skills:{}))
</script>
<template>
<section class="suggested-plan">
 <div class="plan-title"><span class="plan-mark"><Compass :size="24"/></span><div><span class="eyebrow">A LITTLE DIRECTION</span><h2>Una guía para empezar a tu manera.</h2><p>{{levels.find(l=>l.id===state.level)?.label}} · Unos {{plan.minutes}} minutos, divididos como prefieras.</p></div><button class="text-link" @click="emit('personalize')"><SlidersHorizontal :size="16"/>Personalizar</button></div>
 <details><summary>Ver mi práctica sugerida <span>4 ideas para hoy</span></summary><p class="plan-reason">{{plan.reason}} {{plan.ageNote}}</p><div class="plan-steps"><article v-for="(step,i) in plan.steps" :key="step.area"><span class="plan-number">0{{i+1}}</span><div><h3>{{step.title}}</h3><p>{{step.description}}</p></div><button class="text-link" @click="emit('start',step)">Empezar · {{step.minutes}} min<ArrowRight :size="16"/></button></article></div><p class="fine-print">Es una sugerencia flexible, no un camino obligatorio ni un nivel certificado.</p></details>
</section>
</template>
