import {sceneAudioTexts} from '../src/lib/scenes.ts'
import {verbAudioTexts,verbWords} from '../src/lib/verbs.ts'
import {grammarAudioTexts} from '../src/lib/grammar.ts'
import {soundAudioTexts,soundContrastEntries,soundUnits,contrastAudioId} from '../src/lib/sounds.ts'
import {writeFileSync} from 'node:fs'
import {allWords,topics,levels,placementQuestions,audioId} from '../src/lib/content.ts'
const texts=[...new Set([...sceneAudioTexts,...allWords.flatMap(w=>[w.en,w.example]),...topics.flatMap(t=>levels.map(l=>t.sentences[l.id].en)),...placementQuestions.flatMap(q=>q.audio?[q.audio]:[]),...verbAudioTexts,...verbWords.map(w=>w.en),...grammarAudioTexts,...soundAudioTexts])]
writeFileSync('tmp/audio-manifest.json',JSON.stringify([...texts.map(text=>({id:audioId(text),text})),...soundContrastEntries]))
writeFileSync('tmp/sound-contrasts.json',JSON.stringify(soundUnits.flatMap(u=>u.contrasts.map((pair,index)=>({id:`${u.id}-${index}`,words:[pair.a,pair.b].map((w,i)=>({id:contrastAudioId(u.id,i as 0|1,index),text:w.en}))})))))
console.log(`${texts.length} audios preparados`)
