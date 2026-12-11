// Browser QA for returning-user flows. Fresh-install setup has its own UI tests.
export async function returningProfile(context){
 await context.addInitScript(()=>{
  if(!localStorage.getItem('milo.english.v1'))localStorage.setItem('milo.english.v1',JSON.stringify({version:1,name:'',level:'beginner',goal:3,favorite:[],activities:[],mastery:{},placement:null,character:'milo',reducedMotion:false,onboarding:true,profile:{age:null,levelSource:'self'}}))
 })
}
