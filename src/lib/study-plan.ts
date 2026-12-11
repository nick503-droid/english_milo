import type {Level} from './content'
export type PlanStep={area:'input'|'recall'|'verbs'|'grammar';topic:string;title:string;description:string;minutes:number;verbFocus?:'meaning'|'forms'|'context'}
export function studyPlan(level:Level,age:number|null,skills:Record<string,{correct:number;total:number}>={}){
 const brief=age!==null&&age<13
 const steps:PlanStep[]=level==='beginner'?[
  {area:'input',topic:'daily',title:'Comprende una situación cotidiana',description:'Una lectura breve, su audio y una pregunta. Empieza por una idea que entiendas.',minutes:brief?2:4},
  {area:'recall',topic:'family',title:'Conecta palabras y significados',description:'Relaciona el inglés con su significado en español. Repite las palabras que te cuesten.',minutes:brief?2:3},
  {area:'verbs',topic:'verbs',title:'Tus primeros verbos',description:'Empieza por be, have, do, go y get. Primero el significado; después sus formas.',minutes:brief?2:3,verbFocus:'meaning'},
 ]:level==='intermediate'?[
  {area:'verbs',topic:'verbs',title:'Conecta base y pasado',description:'Practica pequeños grupos de verbos y observa qué formas cambian.',minutes:brief?3:5,verbFocus:'forms'},
  {area:'input',topic:'travel',title:'Comprende historias de viajes',description:'Escucha una situación y comprueba qué pasó. Usa el apoyo en español si lo necesitas.',minutes:brief?3:5},
  {area:'recall',topic:'daily',title:'Recupera tus palabras útiles',description:'Elige significados y observa las expresiones dentro de una frase.',minutes:brief?2:4},
 ]:[
  {area:'verbs',topic:'verbs',title:'Usa el participio con contexto',description:'Distingue el pasado de las experiencias con have / has y participio.',minutes:brief?3:5,verbFocus:'context'},
  {area:'input',topic:'work',title:'Comprende ideas con más matices',description:'Busca la idea principal y los detalles en lecturas de tu nivel.',minutes:brief?3:6},
  {area:'recall',topic:'study',title:'Afina vocabulario y significado',description:'Revisa las palabras pendientes y comprueba cómo se usan en una frase.',minutes:brief?2:4},
 ]
 steps.push({area:'grammar',topic:'grammar',title:level==='beginner'?'Una idea, una estructura':level==='intermediate'?'Conecta momentos y estructuras':'Distingue duración, resultado y tiempo',description:level==='beginner'?'Elige una forma de tu plan. Lee, escucha y escribe tres frases propias.':'Completa una lectura y una práctica de tu plan gramatical. Usa el patrón para contar algo tuyo.',minutes:brief?2:4})
 const weakest=Object.entries(skills).filter(([,v])=>v.total>0).sort((a,b)=>a[1].correct/a[1].total-b[1].correct/b[1].total)[0]
 if(weakest&&weakest[1].correct/weakest[1].total<.75){const first=weakest[0]==='grammar'?'grammar':weakest[0]==='listening'?'input':'recall';steps.sort((a,b)=>Number(b.area===first)-Number(a.area===first))}
 return{minutes:steps.reduce((n,s)=>n+s.minutes,0),steps,reason:weakest&&weakest[1].correct/weakest[1].total<.75?`Daremos un poco más de espacio a ${weakest[0]==='grammar'?'las formas y la gramática':weakest[0]==='listening'?'la comprensión auditiva':'el vocabulario'}.`:'Una combinación breve de comprensión, significado, verbos y gramática. Puedes elegir solo una actividad para empezar.',ageNote:brief?'Sesiones pequeñas, pausas y ejemplos cotidianos. Puedes practicar con alguien de confianza.':'Puedes dividir la práctica a lo largo del día. Todos los temas y niveles siguen abiertos.'}
}
