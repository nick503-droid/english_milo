<script setup lang="ts">
import {computed,ref,inject} from 'vue'
import {Check,Volume2,Sparkles,Headphones,ChevronDown} from 'lucide-vue-next'
import {phoneGuide,type PronunciationResult} from '../lib/pronunciation'
import {speakFragment,speak} from '../lib/audio'
import {soundForPhone,otherSoundExamples} from '../lib/sounds'
import SoundMark from './SoundMark.vue'
const props=defineProps<{result:PronunciationResult;expected:string;tip:string;still:boolean;best?:number;improvement?:number;focusSound?:string}>()
const navigateSound=inject<((id:string)=>void)|undefined>('miloOpenSound',undefined)
function openWorkshop(event:MouseEvent,id:string){if(navigateSound){event.preventDefault();navigateSound(id)}}
const selected=ref(-1)
const focusId=props.focusSound?soundForPhone(props.focusSound)?.id:undefined
const activeWord=ref((focusId?props.result.phones.find(p=>soundForPhone(p.display||p.symbol)?.id===focusId)?.word:undefined)??props.result.words.reduce((lowest,word)=>word.score<(props.result.words[lowest]?.score??101)?word.index:lowest,0))
const visiblePhones=computed(()=>props.result.phones.map((phone,index)=>({phone,index})).filter(({phone})=>props.result.words.length<=1||phone.word===activeWord.value))
const scored=computed(()=>props.result.status==='scored'&&props.result.score!==null)
const perfect=computed(()=>props.result.score===100)
const target=computed(()=>selected.value>=0?props.result.phones[selected.value]:(focusId?visiblePhones.value.map(p=>p.phone).find(p=>soundForPhone(p.display||p.symbol)?.id===focusId):undefined)||visiblePhones.value.map(p=>p.phone).filter(p=>p.score<85).sort((a,b)=>a.score-b.score)[0])
const guide=computed(()=>target.value?phoneGuide(target.value.display||target.value.symbol):null)
const workshop=computed(()=>target.value?soundForPhone(target.value.display||target.value.symbol):undefined)
const bridgeWords=computed(()=>workshop.value?otherSoundExamples(workshop.value,props.result.words[target.value?.word||0]?.text||props.expected):[])
const title=computed(()=>perfect.value?'¡100 %! Lo lograste.':props.result.passed?'¡Tu voz va tomando forma!':scored.value?'Vamos sonido por sonido.':'Hagamos una toma más clara.')
const message=computed(()=>perfect.value?'Amazing! Todos los sonidos alcanzaron el objetivo de esta práctica. Disfruta tu pequeña victoria.':props.result.passed?'Nice work! Escucha el modelo y afina un detalle a la vez.':scored.value?'Cada intento te enseña algo. Elige un sonido, escúchalo y vuelve a probar sin prisa.':props.result.reason)
</script>
<template>
<section class="pronunciation-feedback feedback" :class="[result.passed?'success':'neutral',{'voice-perfect':perfect,'voice-still':still}]" role="region" aria-label="Resultado de tu pronunciación">
 <div v-if="perfect&&!still" class="voice-confetti" aria-hidden="true"><i v-for="i in 12" :key="i" :style="{'--i':i}"></i></div>
 <div class="voice-result-heading"><span class="eyebrow">{{perfect?'YOU DID IT!':'YOUR VOICE, YOUR PROGRESS'}}</span><Sparkles v-if="result.passed" :size="23"/><Headphones v-else :size="23"/></div>
 <p class="voice-result-target" lang="en">{{expected}}</p>
 <div class="voice-score-summary" role="status" aria-live="polite" aria-atomic="true"><div v-if="scored" class="voice-score-ring" :style="{'--score':`${result.score}%`}"><span><b>{{result.score}}<small>%</small></b><em>esta práctica</em></span></div><div class="voice-result-copy"><h4>{{title}}</h4><p>{{message}}</p><span v-if="scored" class="voice-score-caption">Coincidencia fonética estimada</span></div></div>
 <p v-if="scored&&best!==undefined" class="voice-personal-best"><Sparkles :size="14"/>Tu mejor práctica: <b>{{best}} %</b><span v-if="improvement&&improvement>0"> · ¡Subiste {{improvement}} puntos!</span></p>
 <template v-if="scored">
  <div v-if="result.words.length>1" class="voice-word-scores" aria-label="Resultado por palabra"><button v-for="w in result.words" :key="w.index" :class="{strong:w.score>=85,selected:activeWord===w.index}" :aria-pressed="activeWord===w.index" lang="en" @click="activeWord=w.index;selected=-1">{{w.text}} <b>{{w.score}} %</b></button></div>
  <div class="voice-phones-heading"><b>{{result.words.length>1?`Sonidos de «${result.words[activeWord]?.text}»`:'Escucha tus sonidos'}}</b><span>{{result.words.length>1?'Elige una palabra arriba y un sonido aquí':'Elige uno para practicarlo'}}</span></div>
  <div class="voice-phone-list" aria-label="Sonidos de la referencia"><button v-for="{phone:p,index:i} in visiblePhones" :key="i" :class="{strong:p.score>=85,practice:p.score<85,selected:target===p}" :aria-pressed="target===p" :aria-label="`Sonido ${p.display||p.symbol}, ${p.score} por ciento. Escuchar referencia`" @click="selected=i;speakFragment(result.referenceAudio,p.referenceStart,p.referenceEnd)"><span>/{{p.display||p.symbol}}/</span><small v-if="soundForPhone(p.display||p.symbol)" class="sound-feedback-label">{{soundForPhone(p.display||p.symbol)?.short}}</small><b>{{p.score}} %</b><Check v-if="p.score>=85" :size="12"/><Volume2 v-else :size="12"/></button></div>
  <div v-if="target&&guide" class="voice-sound-tip"><div><span class="voice-tip-symbol">/{{target.display||target.symbol}}/</span><div><span class="eyebrow">{{target.score>=85?'UN SONIDO QUE YA CONECTA':'UN DETALLE PARA PRACTICAR'}}</span><h5>{{workshop?.name||guide.title}}</h5></div></div><p>{{workshop?.cue||guide.hint}}</p><p v-if="target.status==='variant'">Tu sonido coincide con una variante que aceptamos en esta práctica.</p><button class="text-link" @click="speakFragment(result.referenceAudio,target.referenceStart,target.referenceEnd)"><Volume2 :size="15"/>Escuchar en tu palabra de referencia</button><div v-if="workshop" class="sound-bridge"><p>Este sonido también aparece aquí. Escucha otras palabras y fíjate en las letras azules.</p><div class="sound-bridge-examples"><button v-for="w in bridgeWords" :key="w.en" :aria-label="`Escuchar otro ejemplo: ${w.en}`" @click="speak(w.en)"><Volume2 :size="15"/><SoundMark :text="w.marked"/></button></div><a class="sound-workshop-link" :href="`#sounds/${workshop.id}`" @click="openWorkshop($event,workshop.id)">Practicar {{workshop.short}}<ChevronDown :size="16"/></a></div></div>
  <p v-if="result.extras.length" class="voice-extra-note">Distinguimos sonidos adicionales. Intenta decir solo la palabra o frase de la pantalla, con una pausa antes y después.</p>
  <details class="voice-details"><summary>Entender este resultado<ChevronDown :size="15"/></summary><p>Comparamos los sonidos del audio con una referencia de inglés estadounidense. El porcentaje es una ayuda para practicar; puede variar con el acento, el ruido y el micrófono. No es una certificación de pronunciación.</p><p><b>Sonidos detectados sin imponer la palabra:</b> <span class="phonetic-sequence">/{{result.heardPhones.join(' ')}}/</span></p><p>Un 100 % significa que alcanzaste el objetivo de este ejercicio. Las variantes de acento también son válidas.</p></details>
 </template>
 <button v-else class="btn secondary" @click="speak(expected)"><Volume2 :size="16"/>Escuchar antes de repetir</button>
</section>
</template>
