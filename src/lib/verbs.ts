import raw from './verb-data.json'
import {audioId,type Level,type Word} from './content'

export type VerbKind='irregular'|'variants'|'regular'
export type Verb={id:string;base:string;past:string;participle:string;meaning:string;kind:VerbKind}
export type VerbForm='base'|'past'|'participle'
export const verbs=raw as Verb[]
export const formLabels:Record<VerbForm,string>={base:'Forma base',past:'Pasado simple',participle:'Participio'}
export const variants=(value:string)=>value.split('/').map(v=>v.trim())
export const essentialBases=['be','have','do','go','get','make','say','see','come','take','give','know','think','write','eat','read','buy','feel','find','speak']
export function verbLevel(verb:Verb):Level{return essentialBases.includes(verb.base)?'beginner':verbs.indexOf(verb)<90||verb.kind==='regular'?'intermediate':'advanced'}
export function verbNote(verb:Verb){
 if(verb.base==='read')return'La escritura no cambia: en la base suena /riːd/; en pasado y participio, /red/. Escucha las frases para notar la diferencia.'
 if(verb.base==='lie')return'Aquí lie significa yacer o estar acostado: lie → lay → lain. Mentir es otro verbo: lie → lied → lied.'
 if(verb.base==='lay')return'Lay significa poner algo: lay → laid → laid. Necesita un objeto: lay the book on the table.'
 if(verb.base==='get')return'Gotten se usa como participio en inglés estadounidense; got es frecuente en inglés británico. Ambas variantes aparecen en la biblioteca.'
 if(verb.base==='hang')return'Para colgar objetos, aprende hang → hung → hung. En otros sentidos puede aparecer hanged; aquí practicamos el uso cotidiano de colgar.'
 if(verb.kind==='variants')return'Hay dos formas aceptadas. Su frecuencia cambia según el país y el contexto; puedes aprender cualquiera.'
 if(verb.kind==='regular')return /[^aeiou]y$/.test(verb.base)?'En este verbo, la consonante + y cambia a -ied. El pasado y el participio son iguales.':verb.base.endsWith('e')?'Ya termina en e: añade -d. El pasado y el participio son iguales.':'El pasado y el participio terminan en -ed. Fíjate también en los cambios de escritura.'
 if(verb.base===verb.past&&verb.past===verb.participle)return'Las tres formas se escriben igual. El contexto indica cuándo ocurre la acción.'
 if(verb.past===verb.participle)return'El pasado y el participio son iguales. Aprende la pareja junto con la forma base.'
 return'Las formas cambian. Relaciónalas con una frase: una acción habitual, una acción pasada y una experiencia con have / has.'
}
export type VerbExample={base:string;present:string;presentEs:string;past:string;pastEs:string;perfect:string;perfectEs:string}
// Original examples, separate from the factual reference table supplied by the user.
export const verbExamples:VerbExample[]=[
 {base:'be',present:'I am at home.',presentEs:'Estoy en casa.',past:'Yesterday, I was at home.',pastEs:'Ayer estuve en casa.',perfect:'I have been here before.',perfectEs:'He estado aquí antes.'},
 {base:'have',present:'I have a blue notebook.',presentEs:'Tengo un cuaderno azul.',past:'Yesterday, I had a busy day.',pastEs:'Ayer tuve un día ocupado.',perfect:'I have had a good week.',perfectEs:'He tenido una buena semana.'},
 {base:'do',present:'I do my homework after school.',presentEs:'Hago mi tarea después de la escuela.',past:'Yesterday, I did my homework.',pastEs:'Ayer hice mi tarea.',perfect:'I have done my homework.',perfectEs:'He hecho mi tarea.'},
 {base:'go',present:'I go to the park on Sundays.',presentEs:'Voy al parque los domingos.',past:'Yesterday, I went to the park.',pastEs:'Ayer fui al parque.',perfect:'My friend has gone to the library.',perfectEs:'Mi amigo ha ido a la biblioteca.'},
 {base:'get',present:'I get a message every morning.',presentEs:'Recibo un mensaje cada mañana.',past:'Yesterday, I got a message.',pastEs:'Ayer recibí un mensaje.',perfect:'I have gotten better at English.',perfectEs:'He mejorado en inglés.'},
 {base:'make',present:'I make breakfast with my family.',presentEs:'Preparo el desayuno con mi familia.',past:'Yesterday, I made breakfast.',pastEs:'Ayer preparé el desayuno.',perfect:'I have made a new friend.',perfectEs:'He hecho un nuevo amigo.'},
 {base:'say',present:'I say hello to my neighbors.',presentEs:'Saludo a mis vecinos.',past:'She said hello this morning.',pastEs:'Ella saludó esta mañana.',perfect:'I have said that before.',perfectEs:'He dicho eso antes.'},
 {base:'see',present:'I see birds in the garden.',presentEs:'Veo pájaros en el jardín.',past:'Yesterday, I saw a bird.',pastEs:'Ayer vi un pájaro.',perfect:'I have seen that movie.',perfectEs:'He visto esa película.'},
 {base:'come',present:'I come here every Friday.',presentEs:'Vengo aquí cada viernes.',past:'My cousin came yesterday.',pastEs:'Mi primo vino ayer.',perfect:'My cousin has come to visit.',perfectEs:'Mi primo ha venido de visita.'},
 {base:'take',present:'I take the bus to school.',presentEs:'Tomo el autobús a la escuela.',past:'Yesterday, I took the bus.',pastEs:'Ayer tomé el autobús.',perfect:'I have taken this bus before.',perfectEs:'He tomado este autobús antes.'},
 {base:'give',present:'I give my plants water.',presentEs:'Les doy agua a mis plantas.',past:'She gave me a book yesterday.',pastEs:'Ella me dio un libro ayer.',perfect:'I have given the plants water.',perfectEs:'Les he dado agua a las plantas.'},
 {base:'know',present:'I know the answer.',presentEs:'Sé la respuesta.',past:'I knew the answer yesterday.',pastEs:'Ayer sabía la respuesta.',perfect:'I have known her for two years.',perfectEs:'La conozco desde hace dos años.'},
 {base:'think',present:'I think this is useful.',presentEs:'Creo que esto es útil.',past:'Yesterday, I thought about the lesson.',pastEs:'Ayer pensé en la lección.',perfect:'I have thought about your idea.',perfectEs:'He pensado en tu idea.'},
 {base:'write',present:'I write in my notebook.',presentEs:'Escribo en mi cuaderno.',past:'Yesterday, I wrote a short story.',pastEs:'Ayer escribí una historia corta.',perfect:'I have written three sentences.',perfectEs:'He escrito tres frases.'},
 {base:'eat',present:'I eat fruit every day.',presentEs:'Como fruta todos los días.',past:'Yesterday, I ate an apple.',pastEs:'Ayer comí una manzana.',perfect:'I have eaten breakfast.',perfectEs:'He desayunado.'},
 {base:'read',present:'I read every morning.',presentEs:'Leo cada mañana.',past:'Yesterday, I read a book.',pastEs:'Ayer leí un libro.',perfect:'I have read this book.',perfectEs:'He leído este libro.'},
 {base:'buy',present:'I buy fruit at the market.',presentEs:'Compro fruta en el mercado.',past:'Yesterday, I bought some fruit.',pastEs:'Ayer compré fruta.',perfect:'I have bought a new notebook.',perfectEs:'He comprado un cuaderno nuevo.'},
 {base:'feel',present:'I feel happy today.',presentEs:'Hoy me siento feliz.',past:'Yesterday, I felt tired.',pastEs:'Ayer me sentí cansado.',perfect:'I have felt this way before.',perfectEs:'Me he sentido así antes.'},
 {base:'find',present:'I find new words in books.',presentEs:'Encuentro palabras nuevas en los libros.',past:'Yesterday, I found my keys.',pastEs:'Ayer encontré mis llaves.',perfect:'I have found a useful word.',perfectEs:'He encontrado una palabra útil.'},
 {base:'speak',present:'I speak English with my friend.',presentEs:'Hablo inglés con mi amigo.',past:'Yesterday, I spoke English.',pastEs:'Ayer hablé inglés.',perfect:'I have spoken to my teacher.',perfectEs:'He hablado con mi profesor.'},
 {base:'run',present:'I run in the park.',presentEs:'Corro en el parque.',past:'Yesterday, I ran in the park.',pastEs:'Ayer corrí en el parque.',perfect:'I have run five kilometers.',perfectEs:'He corrido cinco kilómetros.'},
 {base:'bring',present:'I bring my notebook to class.',presentEs:'Traigo mi cuaderno a clase.',past:'Yesterday, I brought my notebook.',pastEs:'Ayer traje mi cuaderno.',perfect:'I have brought a snack.',perfectEs:'He traído una merienda.'},
 {base:'put',present:'I put my keys on the table.',presentEs:'Pongo mis llaves sobre la mesa.',past:'Yesterday, I put my keys here.',pastEs:'Ayer puse mis llaves aquí.',perfect:'I have put the books away.',perfectEs:'He guardado los libros.'},
 {base:'lie',present:'I lie on the sofa after lunch.',presentEs:'Me acuesto en el sofá después del almuerzo.',past:'Yesterday, I lay on the sofa.',pastEs:'Ayer estuve acostado en el sofá.',perfect:'I have lain on this sofa before.',perfectEs:'He estado acostado en este sofá antes.'},
 {base:'lay',present:'I lay the book on the table.',presentEs:'Pongo el libro sobre la mesa.',past:'Yesterday, I laid the book on the table.',pastEs:'Ayer puse el libro sobre la mesa.',perfect:'I have laid the book on the table.',perfectEs:'He puesto el libro sobre la mesa.'},
 {base:'work',present:'I work with my team.',presentEs:'Trabajo con mi equipo.',past:'Yesterday, I worked with my team.',pastEs:'Ayer trabajé con mi equipo.',perfect:'I have worked on this project.',perfectEs:'He trabajado en este proyecto.'},
 {base:'walk',present:'I walk to the park.',presentEs:'Camino al parque.',past:'Yesterday, I walked to the park.',pastEs:'Ayer caminé al parque.',perfect:'I have walked here before.',perfectEs:'He caminado por aquí antes.'},
 {base:'try',present:'I try to learn something new.',presentEs:'Intento aprender algo nuevo.',past:'Yesterday, I tried a new game.',pastEs:'Ayer probé un juego nuevo.',perfect:'I have tried this exercise.',perfectEs:'He intentado este ejercicio.'},
 {base:'use',present:'I use a notebook to study.',presentEs:'Uso un cuaderno para estudiar.',past:'Yesterday, I used my notebook.',pastEs:'Ayer usé mi cuaderno.',perfect:'I have used this word before.',perfectEs:'He usado esta palabra antes.'},
 {base:'want',present:'I want to learn English.',presentEs:'Quiero aprender inglés.',past:'Yesterday, I wanted to read.',pastEs:'Ayer quería leer.',perfect:'I have wanted to visit that park for years.',perfectEs:'Hace años que quiero visitar ese parque.'},
 {base:'call',present:'I call my friend on Fridays.',presentEs:'Llamo a mi amigo los viernes.',past:'Yesterday, I called my friend.',pastEs:'Ayer llamé a mi amigo.',perfect:'I have called my family.',perfectEs:'He llamado a mi familia.'},
 {base:'learn',present:'I learn a new word every day.',presentEs:'Aprendo una palabra nueva cada día.',past:'Yesterday, I learned a new word.',pastEs:'Ayer aprendí una palabra nueva.',perfect:'I have learned three new verbs.',perfectEs:'He aprendido tres verbos nuevos.'},
 {base:'watch',present:'I watch short videos in English.',presentEs:'Veo vídeos cortos en inglés.',past:'Yesterday, I watched a short video.',pastEs:'Ayer vi un vídeo corto.',perfect:'I have watched this video twice.',perfectEs:'He visto este vídeo dos veces.'},
]
export const exampleFor=(verb:Verb)=>verbExamples.find(e=>e.base===verb.base)
export function formAudio(verb:Verb,form:VerbForm,alternative=0){
 if(verb.base==='read'&&form!=='base')return form==='past'?'Yesterday, I read a book.':'I have read this book.'
 if(verb.base==='wind')return form==='base'?'I wind the clock.':form==='past'?'Yesterday, I wound the clock.':'I have wound the clock.'
 if(verb.base==='tear'&&form==='base')return'Please tear the paper.'
 return variants(verb[form])[alternative]||variants(verb[form])[0]!
}
export const verbWords:Word[]=verbs.map(v=>({id:'verb-'+v.id,en:v.base,es:v.meaning,example:exampleFor(v)?.present||v.base,translation:exampleFor(v)?.presentEs||v.meaning,tip:verbNote(v),topic:'verbs',level:verbLevel(v)}))
export const verbAudioTexts=[...new Set([...verbs.flatMap(v=>(['base','past','participle'] as VerbForm[]).flatMap(f=>variants(v[f]).map((_,i)=>formAudio(v,f,i)))),...verbExamples.flatMap(e=>[e.present,e.past,e.perfect])])]
export function verbAudioId(verb:Verb,form:VerbForm){return audioId(formAudio(verb,form))}
