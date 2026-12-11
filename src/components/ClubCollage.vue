<script setup lang="ts">
withDefaults(defineProps<{compact?:boolean}>(),{compact:false})
</script>
<template>
<div class="club-collage" :class="{'is-compact':compact}" aria-hidden="true">
  <div class="collage-circle"></div>
  <div class="collage-checker"></div>
  <div class="collage-photo"><img src="/design/english-friends.png" alt="" width="640" height="800"/><span class="photo-caption">good company. great conversations.</span><span class="collage-tape"></span></div>
  <img class="collage-objects" src="/design/english-world.png" alt="" width="900" height="600"/>
  <span class="hello-sticker">hello<span>!</span></span>
  <span class="world-sticker">a world of<br/><b>possibilities.</b></span>
  <svg class="collage-arrow" viewBox="0 0 125 78" fill="none"><path d="M7 12C22 52 66 73 105 39M86 39L112 34L105 60" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <svg class="collage-spark" viewBox="0 0 50 50" fill="none"><path d="M25 2V48M2 25H48M9 9L41 41M9 41L41 9" stroke="currentColor" stroke-width="3"/></svg>
</div>
</template>
