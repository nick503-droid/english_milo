import {allWords,audioId} from '../src/lib/content.ts'
import {verbWords} from '../src/lib/verbs.ts'
import {grammarWords} from '../src/lib/grammar.ts'
import {soundAudioTexts,soundUnits} from '../src/lib/sounds.ts'
import {writeFileSync} from 'node:fs'
const texts=[...new Set([...allWords,...verbWords,...grammarWords].map(w=>w.en).concat(soundAudioTexts))]
writeFileSync('tmp/pronunciation-targets.json',JSON.stringify(texts.map(text=>({text,audio:audioId(text)}))))
writeFileSync('tmp/sound-audio-targets.json',JSON.stringify(soundAudioTexts))
writeFileSync('tmp/sound-word-targets.json',JSON.stringify([...new Set(soundUnits.flatMap(u=>u.words.map(w=>w.en)))]))
console.log(JSON.stringify({targets:texts.length,alternatives:texts.filter(t=>t.includes('/'))}))
