const key='kick:analytics:v2'
const playKey='kick:analytics:plays'
let active=false
function eligible(){
 return typeof location!=='undefined' && location.protocol==='https:' &&
  ['kickillion.io','www.kickillion.io'].includes(location.hostname) &&
  !location.hash && campaignOnly(location.search)
}
function campaignOnly(search){
 if(!search)return true
 const params=new URLSearchParams(search)
 const seen=new Set()
 for(const [key,value] of params){
  if(seen.has(key)||!/^utm_(source|medium|campaign|content|term)$/.test(key)||
     !/^[a-z0-9_-]{1,64}$/i.test(value))return false
  seen.add(key)
 }
 return seen.has('utm_source')
}
function enable(){
 if(active||!eligible())return
 const layer=window.dataLayer??=[]
 function command(){layer.push(arguments)}
 command('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
 layer.push({'gtm.start':Date.now(),event:'gtm.js'})
 const tag=document.createElement('script')
 tag.async=true
 tag.src='https://www.googletagmanager.com/gtm.js?id=GTM-MKVT2PWD'
 document.head.appendChild(tag)
 active=true
 // Exact campaign URLs only. Ignore refresh and history navigation.
 for(const [path,source] of [['ig','instagram'],['tt','tiktok'],['yt','youtube']]){
  if(location.search==='?utm_source='+source+'&utm_medium=social&utm_campaign='+source+'_bio' &&
     (performance.getEntriesByType?.('navigation')[0]?.type ?? 'navigate')==='navigate'){
   command('event',source+'_bio_click',{send_to:'G-Z3DQWNQJQY',link_path:'/'+path})
  }
 }

}
export function trackDaily(event,edition){
 if(!active||!eligible()||!['daily_start','daily_complete'].includes(event))return
 const params={}
 if(/^\d{3,5}$/.test(edition))params.edition=String(edition)
 // Route via the Google tag already loaded by GTM. No second config or page view.
 send(event,params)
 if(event==='daily_start'&&params.edition)playDay(+edition)
}
export function preferences(){
 if(!eligible())return
 const panel=document.createElement('dialog')
 panel.id='analyticsChoice'
 panel.setAttribute('aria-label','Optional analytics')
 panel.innerHTML='<strong>Optional analytics</strong><p>Allow Google Analytics cookies to measure referrals, daily play, return visits, signups, locker changes, sharing and premium interest? We never send shirt names or email addresses. You can change this in Help. Both choices let you play.</p><button>Decline</button> <button>Allow</button>'
 document.body.appendChild(panel)
 panel.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
  try{localStorage.setItem(key,i?'yes':'no')}catch{}
  panel.close()
  if(!i){try{localStorage.removeItem(playKey)}catch{}}
  if(i)enable()
  else if(active){
   for(const name of document.cookie.split(';').map(s=>s.trim().split('=')[0])){
    if(/^_ga($|_)/.test(name))for(const domain of ['','; Domain=kickillion.io','; Domain='+location.hostname])
     document.cookie=name+'=; Max-Age=0; Path=/'+domain
   }
   location.reload()
  }
 })
 panel.onclose=()=>panel.remove()
 panel.showModal()
}
if(eligible()){
 let choice
 try{choice=localStorage.getItem(key)
 if(!choice&&localStorage.getItem('kick:analytics:v1')==='no')choice='no'}catch{}
 if(choice==='yes')enable()
 else if(!choice)preferences()
}

// A browser's first and latest consented daily starts, never an account identifier.
function send(event,fields={}){
 if(!active||!eligible())return
 try{
  function command(){window.dataLayer.push(arguments)}
  command('event',event,{send_to:'G-Z3DQWNQJQY',...fields})
 }catch{} // Analytics must not interrupt a round or save.
}
function playDay(today){
 if(!Number.isInteger(today)||today<=0)return
 try{
  const {first,last,streak}=JSON.parse(localStorage.getItem(playKey)||'{}')||{}
  if(!(first>0&&first<=last&&[first,last,streak].every(Number.isInteger))){
   localStorage.setItem(playKey,JSON.stringify({first:today,last:today,streak:1}))
   return
  }
  if(today<=last)return
  const gap=today-last,next=gap===1?streak+1:1
  localStorage.setItem(playKey,JSON.stringify({first,last:today,streak:next}))
  send('return_play',{days_since_play:gap,play_streak:next})
  if(today-first===1)send('day_1_return')
  if(today-first===7)send('day_7_return')
  if(next===3)send('three_day_streak')
 }catch{}
}
export function action(event){
 if(['premium_view','result_download','result_copy','signup_open'].includes(event))send(event)
}
export function shared(method){
 if(['card','text'].includes(method))send('share',{method,content_type:'daily_result'})
}
export function verified(user){
 const confirmed=Date.parse(user?.email_confirmed_at),login=Date.parse(user?.last_sign_in_at)
 // OTP signup confirms the address and starts the first session together.
 if(Math.abs(login-confirmed)<2000)send('sign_up',{method:'email'})
 else if(Number.isFinite(login))send('login',{method:'email'})
}
export function changed(before,after,defaults){
 if(!before||!after)return
 if(after.name&&before.name!==after.name)send('name_change')
 const keys=['kit','hair','boots','num'].filter(k=>Number.isInteger(after[k])&&before[k]!==after[k]&&after[k]!==defaults[k])
 if(keys.length)send('customize_player',{item_category:keys.length>1?'multiple':keys[0]==='num'?'number':keys[0]})
}
