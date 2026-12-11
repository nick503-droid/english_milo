import {readFileSync} from 'node:fs'
import {soundUnits,soundForPhone} from '../src/lib/sounds.ts'
import {pronunciationKey} from '../src/lib/pronunciation.ts'
const pack=JSON.parse(readFileSync('public/models/phoneme-references.json','utf8'))
const missing=[]
for(const u of soundUnits)for(const w of u.words){const ref=pack.references[pronunciationKey(w.en)];if(!ref?.phones.some((p:any)=>soundForPhone(p.display||p.symbol)?.id===u.id))missing.push({unit:u.id,word:w.en,phones:ref?.phones.map((p:any)=>p.display||p.symbol)})}
console.log(JSON.stringify({workshops:soundUnits.length,words:soundUnits.reduce((n,u)=>n+u.words.length,0),missing},null,2))
process.exitCode=missing.length?1:0
