export type Rating='again'|'hard'|'good'|'easy'
export type Schedule={interval:number;repetitions:number;lapses:number;dueAt:number;lastReviewedAt:number;lastRating:Rating}
export function scheduleReview(previous:Schedule|undefined,rating:Rating,now=Date.now()):Schedule{
  const old=previous||{interval:0,repetitions:0,lapses:0,dueAt:now,lastReviewedAt:0,lastRating:'again' as Rating}
  if(rating==='again')return{interval:0,repetitions:0,lapses:old.lapses+1,dueAt:now+10*60*1000,lastReviewedAt:now,lastRating:rating}
  let interval=rating==='hard'?Math.max(1,Math.round(old.interval*1.2)):rating==='easy'?Math.max(3,Math.round(old.interval*2.7)):old.repetitions===0?1:old.repetitions===1?3:Math.max(1,Math.round(old.interval*2.2))
  interval=Math.min(interval,90)
  const due=new Date(now);due.setDate(due.getDate()+interval)
  return{interval,repetitions:old.repetitions+1,lapses:old.lapses,dueAt:due.getTime(),lastReviewedAt:now,lastRating:rating}
}
