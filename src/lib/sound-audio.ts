import {pronunciationKey,type PhoneTemplatePack} from './pronunciation'
import {soundForPhone,type SoundUnit,type SoundText} from './sounds'
import {speak,speakFragment,stopAudio,currentAudioGeneration,audioState} from './audio'
let references:Promise<PhoneTemplatePack>|undefined
export async function playSoundPart(unit:SoundUnit,word:SoundText){
 stopAudio();const generation=currentAudioGeneration()
 try{
  references??=fetch('/models/phoneme-references.json').then(r=>{if(!r.ok)throw new Error();return r.json()}).catch(error=>{references=undefined;throw error})
  const pack=await references;if(generation!==currentAudioGeneration())return;const reference=pack.references[pronunciationKey(word.en)]
  if(!reference)return await speak(word.en,true)
  const index=reference.phones.findIndex(p=>soundForPhone(p.display||p.symbol)?.id===unit.id||unit.id==='er-vowel'&&['ɜː','ɜ','ɚ'].includes(p.display||p.symbol))
  if(index<0)return await speak(word.en,true)
  const first=reference.phones[index]!,last=unit.id==='er-vowel'&&['r','ɹ'].includes(reference.phones[index+1]?.symbol||'')?reference.phones[index+1]!:first
  await speakFragment(reference.audio,first.start,last.end)
 }catch{if(generation===currentAudioGeneration())audioState.error='No pudimos abrir el fragmento. Puedes escuchar la palabra completa.'}
}
