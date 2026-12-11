import {state,save,logStudy,studyClock} from './learning'
import {grammarRecommendations,grammarUnits,type GrammarId} from './grammar'
import {scheduleReview} from './scheduler'
import type {Level} from './content'

export function selectedGrammar(){return state.grammar.customized?state.grammar.selected:[...grammarRecommendations[state.level]]}
export function setGrammarPlan(ids:GrammarId[]){state.grammar.selected=[...new Set(ids)];state.grammar.customized=true;save()}
export function recommendGrammar(level:Level){setGrammarPlan(grammarRecommendations[level])}
export function grammarDue(now=studyClock.now){return selectedGrammar().filter(id=>{const r=state.grammar.reviews[id];return r&&r.dueAt<=now}).sort((a,b)=>state.grammar.reviews[a]!.dueAt-state.grammar.reviews[b]!.dueAt)}
export function finishGrammar(sessionId:string,id:GrammarId,correct:number,total:number,seconds:number,writing:boolean,now=Date.now()){
 // A restored already-finished session must not advance its schedule or award twice.
 if(state.studyLogs.some(l=>l.id==='grammar:'+sessionId)){if(writing&&state.grammar.progress[id]){state.grammar.progress[id]!.writing=true;save()}return}
 const old=state.grammar.progress[id]
 state.grammar.progress[id]={sessions:(old?.sessions||0)+1,correct:(old?.correct||0)+correct,total:(old?.total||0)+total,lastStudiedAt:now,writing:writing||Boolean(old?.writing)}
 state.grammar.reviews[id]=scheduleReview(state.grammar.reviews[id],correct/Math.max(1,total)>=.75?'good':'again',now)
 logStudy('grammar:'+sessionId,'grammar',id,seconds);save()
}
export function grammarTitle(id:GrammarId){return grammarUnits.find(u=>u.id===id)!.title}
