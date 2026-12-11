import type {Word} from './content'
import {shuffled,normalizeSpeech} from './learning'
const meaningKey=(value:string)=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 /]/g,'').trim()
export function meaningChoices(word:Word,pool:Word[],count=4){
 const correct=meaningKey(word.es)
 const senses=new Set(word.es.split(/\s*\/\s*|\s+o\s+/).map(meaningKey))
 const seen=new Set([correct])
 const alternatives=shuffled(pool.filter(w=>w.id!==word.id&&normalizeSpeech(w.en)!==normalizeSpeech(word.en)))
 const options=[word.es]
 for(const other of alternatives){const key=meaningKey(other.es);if(seen.has(key)||other.es.split(/\s*\/\s*|\s+o\s+/).map(meaningKey).some(s=>senses.has(s)))continue;seen.add(key);options.push(other.es);if(options.length===count)break}
 return shuffled(options)
}
