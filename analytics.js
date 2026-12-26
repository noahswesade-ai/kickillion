const key='kick:analytics:v1'
let active=false
function eligible(){
 return typeof location!=='undefined' && location.protocol==='https:' &&
  ['kickillion.io','www.kickillion.io'].includes(location.hostname) &&
  !location.search && !location.hash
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
}
export function trackDaily(event){
 if(active&&eligible())window.dataLayer.push({event})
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
