<script setup lang="ts">
import {ref,onBeforeUnmount} from 'vue'
import {ArrowUpRight,Volume2,Headphones} from 'lucide-vue-next'
import {speak,stopAudio,audioState} from '../lib/audio'
import SoundMark from './SoundMark.vue'
const emit=defineEmits<{explore:[]}>()
const selected=ref('')
const words=[{en:'ship',marked:'sh[i]p',es:'barco'},{en:'sheep',marked:'sh[ee]p',es:'oveja'}]
async function hear(word:string){selected.value=word;await speak(word)}
function explore(){stopAudio();emit('explore')}
onBeforeUnmount(stopAudio)
</script>
<template>
<section class="sound-entry-banner sound-invitation">
 <div class="sound-invitation-copy"><span class="sound-invitation-label"><Headphones :size="16"/>Un pequeño descubrimiento</span><h2>¿Un barco o una oveja?<br/>La pista está en tu oído.</h2><p>Una vocal cambia toda la palabra. Escucha <span lang="en">ship</span> y <span lang="en">sheep</span>, y descubre qué más puede hacer tu voz.</p><button class="btn primary" @click="explore">Explorar sonidos<ArrowUpRight :size="19"/></button></div>
 <div class="sound-invitation-demo"><p>Toca las dos. ¿Qué cambia?</p><div class="sound-invitation-tickets"><button v-for="w in words" :key="w.en" :aria-label="`Escuchar ${w.en}`" :class="{chosen:selected===w.en}" @click="hear(w.en)"><span class="sound-ticket-icon" aria-hidden="true">{{w.en==='ship'?'⛵':'🐑'}}</span><SoundMark :text="w.marked"/><span class="sound-ticket-bottom"><small>{{w.es}}</small><Volume2 :size="18"/></span></button></div><p class="sound-invitation-prompt" aria-live="polite">{{audioState.error&&selected?'Vuelve a tocar la palabra para escucharla.':selected?'Ahora escucha la otra. ¿Encuentras la diferencia?':'Mismas consonantes. Dos mundos diferentes.'}}</p></div>
</section>
</template>
