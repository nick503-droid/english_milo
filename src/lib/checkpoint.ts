import {reactive,watch,type UnwrapNestedRefs} from 'vue'
import {state,save} from './learning'

export function useCheckpoint<T extends object>(key:string,create:()=>T,finished:(data:T)=>boolean=()=>false,valid:(data:unknown)=>data is T=(value:unknown):value is T=>Boolean(value&&typeof value==='object')){
  const cached=state.checkpoints[key]?.data
  const session=reactive<T>(valid(cached)?JSON.parse(JSON.stringify(cached)):create()) as UnwrapNestedRefs<T> & T
  const clear=()=>{delete state.checkpoints[key];save()}
  const persist=()=>{
    if(finished(session)){clear();return}
    state.checkpoints[key]={updatedAt:Date.now(),data:JSON.parse(JSON.stringify(session))};save()
  }
  watch(session,persist,{deep:true,flush:'sync'})
  persist()
  return{session,clear,persist}
}
