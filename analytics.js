const key='kick:analytics:v1'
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
 const params={send_to:'G-Z3DQWNQJQY'}
 if(/^\d{3,5}$/.test(edition))params.edition=String(edition)
 // Route via the Google tag already loaded by GTM. No second config or page view.
 function command(){window.dataLayer.push(arguments)}
 command('event',event,params)
}
export function preferences(){
 if(!eligible())return
 const panel=document.createElement('dialog')
 panel.id='analyticsChoice'
 panel.setAttribute('aria-label','Optional analytics')
 panel.innerHTML='<strong>Optional analytics</strong><p>Allow Google Analytics cookies to measure visits and daily game starts and finishes? You can change this in Help. Both choices let you play.</p><button>Decline</button> <button>Allow</button>'
 document.body.appendChild(panel)
 panel.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
  try{localStorage.setItem(key,i?'yes':'no')}catch{}
  panel.close()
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
 try{choice=localStorage.getItem(key)}catch{}
 if(choice==='yes')enable()
 else if(!choice)preferences()
}
