<script setup lang="ts">
import { computed, useId } from 'vue'
const props=withDefaults(defineProps<{character?:string;mood?:string;still?:boolean}>(),{character:'milo',mood:'happy'})
const id=useId().replace(/:/g,'')
const palette=computed(()=>props.character==='lumo'?['#ffd5a8','#e9ac78','#466c53']:props.character==='nia'?['#bfe0cc','#82b8a0','#d78565']:props.character==='tavi'?['#f7c48d','#e89f68','#7e75ba']:['#a1bbff','#5478ee','#f1ef66'])
</script>
<template>
<svg class="mascot" :class="[mood,{'still':still}]" viewBox="0 0 320 340" role="img" :aria-label="`${character === 'milo' ? 'Milo' : character}, tu compañero de aprendizaje`">
<defs><radialGradient :id="id+'body'" cx=".3" cy=".2" r=".9"><stop :stop-color="palette[0]"/><stop offset="1" :stop-color="palette[1]"/></radialGradient><radialGradient :id="id+'belly'"><stop stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></radialGradient><filter :id="id+'shadow'"><feGaussianBlur stdDeviation="5"/></filter></defs>
<ellipse cx="158" cy="303" rx="76" ry="9" fill="#62507d" opacity=".13" :filter="`url(#${id}shadow)`"/>
<g class="creature">
<path d="M125 91C108 68 119 38 139 48C149 23 174 27 172 44C169 62 153 67 152 87" :fill="palette[1]"/>
<ellipse cx="117" cy="286" rx="29" ry="15" :fill="palette[1]" transform="rotate(-8 117 286)"/><ellipse cx="200" cy="286" rx="29" ry="15" :fill="palette[1]" transform="rotate(8 200 286)"/>
<g class="left-hand"><path d="M94 191C67 167 52 176 56 195C62 215 76 225 96 227" :fill="`url(#${id}body)`"/></g>
<g class="right-hand"><path d="M222 187C251 166 253 142 269 150C285 163 261 208 232 221" :fill="`url(#${id}body)`"/><path d="M266 157l3 7" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/></g>
<path d="M157 78C207 76 238 122 240 181C247 244 226 288 160 292C92 290 71 253 76 195C78 131 109 80 157 78Z" :fill="`url(#${id}body)`"/>
<ellipse cx="159" cy="237" rx="50" ry="41" :fill="`url(#${id}belly)`"/>
<path d="M88 201Q162 225 232 199L230 216Q157 244 87 218Z" :fill="palette[2]"/>
<path d="M188 220Q212 225 211 254L192 264L186 250Q199 235 183 225Z" :fill="palette[2]"/>
<path d="M181 215Q195 206 202 219Q204 234 188 234Q178 231 181 215" :fill="palette[2]"/>
<path d="M98 207Q145 222 178 220" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round"/>
<g class="eyes" v-if="mood!=='celebrate'"><ellipse cx="128" cy="155" rx="7" ry="10" fill="#453b56"/><ellipse cx="185" cy="155" rx="7" ry="10" fill="#453b56"/><circle cx="130" cy="152" r="2" fill="white"/><circle cx="187" cy="152" r="2" fill="white"/></g>
<g v-else stroke="#453b56" stroke-width="4" fill="none" stroke-linecap="round"><path d="M120 155q8-13 16 0M177 155q8-13 16 0"/></g>
<ellipse cx="110" cy="176" rx="12" ry="6" fill="#eea2a9" opacity=".55"/><ellipse cx="204" cy="176" rx="12" ry="6" fill="#eea2a9" opacity=".55"/>
<path v-if="mood==='listening'" d="M151 183q7 6 14 0" stroke="#675172" stroke-width="3" fill="none" stroke-linecap="round"/>
<path v-else d="M147 179q10 13 21 0" stroke="#675172" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<path d="M105 129Q114 107 131 103" stroke="white" stroke-width="6" stroke-opacity=".25" fill="none" stroke-linecap="round"/>
</g>
<g class="sparkles" fill="#dfb76d"><path d="M55 95l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/><path d="M267 81l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><circle cx="265" cy="256" r="4"/></g>
</svg>
</template>
<style scoped>
.mascot{width:100%;height:100%;overflow:visible}.creature{transform-origin:160px 295px;animation:breathe 4.5s ease-in-out infinite}.eyes{transform-origin:155px 156px;animation:blink 6s infinite}.right-hand{transform-origin:235px 201px;animation:wave 7s ease-in-out infinite}.sparkles{animation:twinkle 4s ease-in-out infinite}.listening .right-hand{transform:rotate(-15deg);animation:none}.celebrate .creature{animation:bounce .65s ease-in-out 2}.still *{animation:none!important}@keyframes breathe{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-6px) rotate(1deg)}}@keyframes blink{0%,44%,48%,100%{transform:scaleY(1)}46%{transform:scaleY(.08)}}@keyframes wave{0%,72%,100%{transform:rotate(0)}78%,88%{transform:rotate(-12deg)}83%,93%{transform:rotate(7deg)}}@keyframes twinkle{50%{opacity:.45;transform:translateY(-4px)}}@keyframes bounce{50%{transform:translateY(-17px) rotate(4deg)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
