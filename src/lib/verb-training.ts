import {verbs,verbWords,exampleFor,variants,type Verb,type VerbForm} from './verbs'
import {shuffled} from './learning'
import {meaningChoices} from './quiz'
export type VerbMode='meaning'|'forms'|'context'
export type VerbQuestion={id:string;verbId:string;mode:VerbMode;prompt:string;answer:string;options:string[];tokens:{id:number;text:string}[];sentence:string;translation:string;field:'meaning'|'past'|'participle'|'context';audio:string}
const escape=(value:string)=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
export function buildVerbRound(chosen:Verb[],mode:VerbMode):VerbQuestion[]{
 return chosen.flatMap((verb,index)=>{
  const base={id:verb.id+':'+mode,verbId:verb.id,mode,prompt:'',answer:'',options:[] as string[],tokens:[] as {id:number;text:string}[],sentence:'',translation:'',field:'meaning' as VerbQuestion['field'],audio:verb.base}
  if(mode==='meaning')return[{...base,prompt:'Elige su significado en español.',answer:verb.meaning,options:meaningChoices(verbWords.find(w=>w.id==='verb-'+verb.id)!,verbWords)}]
  if(mode==='forms')return[{...base,prompt:'Conecta las tres formas: base → pasado → participio.',field:'past' as const,answer:[verb.base,verb.past,verb.participle].join('|'),tokens:shuffled([verb.base,verb.past,verb.participle].map((text,id)=>({id,text})))}]
  const example=exampleFor(verb);if(!example)return[]
  const field:VerbForm=index%2?'participle':'past'
  const sentence=field==='past'?example.past:example.perfect
  const answer=variants(verb[field]).find(v=>new RegExp('\\b'+escape(v)+'\\b','i').test(sentence));if(!answer)return[]
  const options=[...new Set(shuffled([verb.base,...variants(verb.past),...variants(verb.participle),...shuffled(verbs).slice(0,8).map(v=>variants(v[field])[0]!)].filter(v=>v!==answer)))].slice(0,3)
  return[{...base,id:base.id+':'+field,prompt:field==='past'?'Completa una acción pasada.':'Completa la experiencia con have / has.',field:'context' as const,answer,options:shuffled([answer,...options]),sentence:sentence.replace(new RegExp('\\b'+escape(answer)+'\\b','i'),'___'),translation:field==='past'?example.pastEs:example.perfectEs,audio:sentence}]
 })
}
