<script setup lang="ts">
import {markedParts} from '../lib/sounds'
defineProps<{text:string;contrast?:boolean;hide?:boolean}>()
</script>
<template><span class="sound-mark" lang="en"><template v-for="(part,i) in markedParts(text)" :key="i"><mark v-if="part.focus&&!hide" :class="{contrast}">{{part.text}}</mark><template v-else>{{part.text}}</template></template></span></template>
