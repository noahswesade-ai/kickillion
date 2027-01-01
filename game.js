import {skipInvite,reserveInvite} from './guest.js'
import {trackDaily,preferences,action,changed,shared} from './analytics.js'
import {xpAt,level,title,items,motif,owned,colors,rarity,paint,numberLevel,shirtsAt} from './career.js'
import {launchDays} from './archive.js'
import {day,number,vienna,valid} from './daily.js'
import {ticket,shareText,makePNG} from './ticket.js'
import {complete,review,answers} from './review.js'
let run=[],picks=[],currentKick=0,filter=-1
import {cards,questionHTML} from './cards.js'
import {uiClick,kickoff,toggle,stopEffects,strike,crowd} from './sound.js'
import {pitch} from './pitch.js'
import {tiers,lookup,rankedCards} from './answers.js'
import {ease,ready,shot,travelled,position,metres,route,locationName} from './motion.js'
const $=id=>document.getElementById(id)
const starter={name:'RAREALDO',country:'',num:47,kit:0,boots:98,hair:98,mode:0,xp:0,hits:0,gifts:[]}
const profile={...starter}
let world
try{world=pitch($('world'),profile)}catch(error){
 $('play').disabled=true
 $('play').textContent='WebGL 2 required'
 document.querySelector('footer p').textContent='Open this file in a browser with graphics acceleration.'
 throw error
}
const short=matchMedia('(prefers-reduced-motion: reduce)').matches
let state='home',start=0,deadline=0,win,confirm,lastTime=0
let struck=false,lastSecond=0,landed=false,index=0,total=0
let history=[]
try{history=JSON.parse(localStorage.getItem('kick:preview')||'[]')}catch{}
function size(){
 const h=window.visualViewport?.height||innerHeight
 $('stage').style.top=(window.visualViewport?.offsetTop||0)+'px'
 $('stage').style.height=h+'px'
 $('stage').classList.toggle('compact',h<610)
 world.resize()
}
window.visualViewport?.addEventListener('resize',size)
window.visualViewport?.addEventListener('scroll',()=>{$('stage').style.top=window.visualViewport.offsetTop+'px'})
window.addEventListener('resize',size);size()
function show(id){
 $('stage').classList.toggle('opening',id==='home')
 for(const el of ['home','quiz','result'])$(el).hidden=el!==id
}
let practice=false,archiveDay=null
const todayCards=cards.slice()
// Only enable after verified lifetime entitlement is available.
let premium=false
const key='kickillion:daily:'+day
const label='DAY '+number+' · '+new Date(day).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).toUpperCase()
let saved={entries:[],until:0}
function readEntries(data){
 return data?.version===6?data?.entries:data?.entries?.map?.(e=>e&&e.level>=2?{...e,level:e.level+1}:e)
}
function readSave(){
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data)data.entries=readEntries(data)
  if(data&&Array.isArray(data.entries)&&data.entries.length<=7&&data.entries.every((e,i)=>e===null||Number.isInteger(e.level)&&tiers[e.level]&&cards[i].groups.flat().includes(e.name)))saved=data
 }catch{}
}
function persist(until=0,accepted=false){
 if(practice)return
 const entries=picks.map(p=>p?{name:p.name,level:p.level}:null)
 if(accepted)entries.push({name:win.name,level:win.level})
 saved={entries,until,version:6}
 try{localStorage.setItem(key,JSON.stringify(saved))}
 catch{$('edition').textContent='STORAGE OFF · KEEP THIS TAB OPEN'}
}
function restore(){
 picks=saved.entries.map(e=>e?{...tiers[e.level],name:e.name,level:e.level}:null)
 run=picks.map(p=>p?.level??-1)
 total=picks.reduce((n,p)=>n+(p?.points||0),0)
 index=picks.length-1
}
function home(){
 if(archiveDay){cards.splice(0,7,...todayCards);archiveDay=null}
 practice=false;state='home';show('home');readSave();restore()
 const done=index===6
 $('replayHome').hidden=!done
 $('play').classList.toggle('saved',done)
 $('play').textContent=done?'View today’s results · '+total+' pts':saved.until||run.length?'RESUME':'Play the Daily Kick Off'
}
$('edition').textContent=label
home()
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue)location.reload()})

function startRound(first){
 const resumeUntil=saved.until
 if(first){run=[];picks=[];index=0;total=0;kickoff()}else{index++;stopEffects()}
 struck=false;landed=false;lastSecond=0
 const card=cards[index]
 $('question').innerHTML=questionHTML(card)
 $('scope').textContent=card.note
 $('round').textContent=(index+1)+'/'+cards.length
 $('score').textContent=total+' pts'
 $('answer').placeholder=card.kind+' name'
 $('actions').hidden=true
 $('list').hidden=$('ticket').hidden=true
 $('confetti').innerHTML=''
 $('quiz').className='reading';$('count').textContent=''
 $('time').textContent='3';$('fill').style.transform='scaleX(1)'
 show(first?null:'quiz');start=performance.now();state=first?'spin':'read';deadline=start+3000;win=null;confirm=null
 persist(resumeUntil||Date.now()+28000+(first?(short?100:1200):0))
 $('guess').reset();$('answer').disabled=true;$('kick').disabled=true
 $('time').className='';$('notice').textContent=''
}
$('play').onclick=()=>{
 if(state!=='home')return
 if(typeof location!=='undefined'&&location.protocol!=='file:'&&vienna()!==day)return location.reload()
 readSave();restore()
 if(run.length===7){
  win=picks[6];start=performance.now()-30000;reveal();finishScreen();$('ticket').onclick();return
 }
 const until=saved.until
 if(!until&&!run.length){trackDaily('daily_start',number);return startRound(true)}
 kickoff();startRound(false)
 if(until){
  deadline=performance.now()+Math.min(28000,until-Date.now())-25000
  if(until<=Date.now()){state='answer';result()}
 }
}
$('again').onclick=()=>{if(state==='result'&&index<6)startRound(false)}
$('back').onclick=()=>{stopEffects();home()}
function previewPremium(){if(premium)return track();action("premium_view");dialog('<div class="premiumPreview"><h3>Kickillion Premium</h3><b>$4.99 · One-time purchase</b><p>Replay today and every past Daily Kick Off as often as you like.</p><p>Earn 50% more XP on official runs, unlock a gold-framed item at every level and play ad-free.</p><p>Only your first run counts in the rankings.</p><strong>Coming soon</strong></div>')}
$('premium').onclick=previewPremium
for(const id of ['replayHome','replayEnd']){
 $(id).classList.toggle('locked',!premium)
 $(id).onclick=()=>{
  if(saved.entries.length!==7||!['home','result'].includes(state))return
  if(typeof location!=='undefined'&&location.protocol!=='file:'&&vienna()!==day)return location.reload()
  if(!premium)return previewPremium()
  practice=true;cards.splice(0,7,...rankedCards(todayCards,day,true));startRound(true)
 }
}
function dialog(html,isTicket=false){
 $('ticketInvite').innerHTML=''; $('sharing').hidden=!isTicket; $('feedback').textContent='';$('copy').hidden=true
 $('modal').className=isTicket?'match':''
 $('details').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>{$('details').innerHTML=''}
function guest(){return !!client&&!uid&&!$('account').hidden}
const join='<button class="join" type="button" data-join>Create account</button>'
function invite(copy){return guest()?'<div class="invite"><span>'+copy+'</span>'+join+'</div>':''}
function signup(){
 if(!guest())return
 action("signup_open")
 skipInvite()
 $('account').dataset.join='yes'
 $('account').click()
 delete $('account').dataset.join
}
document.addEventListener?.('click',e=>{if(e.target.closest?.('[data-join]'))signup()})
$('stats').onclick=()=>dialog('<h3>Insights</h3><div class="numbers"><b>'+history.length+'<small>KICKS</small></b><b>'+Math.max(0,...history)+'<small>BEST KICK</small></b></div><p>On this device</p>'+invite('Keep your career level and kit across devices.')+'<details><summary>Kick breakdown</summary>'+tiers.map(t=>t.title+' × '+history.filter(n=>n===t.points).length).join('<br>')+'</details>')
const dayDate=n=>new Date(Date.UTC(2026,11,23+n)).toISOString().slice(0,10)
const dayId=n=>String(n).padStart(3,'0')
function savedScore(n){
 try{
  const entries=readEntries(JSON.parse(localStorage.getItem('kickillion:daily:'+dayDate(n))))
  if(Array.isArray(entries)&&entries.length===7&&entries.every(e=>e===null||Number.isInteger(e?.level)&&tiers[e.level]))
   return entries.reduce((sum,e)=>sum+(tiers[e?.level]?.points||0),0)
 }catch{}
 return null
}
$('ranks').onclick=()=>{
 const scores=[]
 for(let n=+number;n>0;n--){
  const points=savedScore(n)
  if(points!==null)scores.push({n,points})
 }
 scores.sort((a,b)=>b.points-a.points)
 dialog('<h3>Personal bests</h3><p>Official results on this browser</p>'+(scores.length?scores.slice(0,10).map(({n,points},i)=>'<p>#'+(i+1)+' · Day '+dayId(n)+' · '+points+' pts</p>').join(''):'Finish a Daily Kick Off to rank your first result.')+'<p>Global rankings coming soon.</p>')
}
function archive(n){
 if(n<1||n>=+number)return dialog('<h3>Previous days</h3>No earlier editions yet.')
 const rows=Array.from({length:Math.min(7,n)},(_,i)=>{
  const dayNo=n-i,score=savedScore(dayNo)
  const date=new Date(dayDate(dayNo)).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
  const action=score===null?'Play':'Replay'
  return '<div class="pastRow"><div>Day '+dayId(dayNo)+'<small>'+date+'</small></div><strong>'+(score===null?'No score':score+' pts')+'</strong><button data-past="'+dayNo+'" class="'+(premium?'practicePlay':'practiceLock')+'" aria-label="'+action+' Day '+dayId(dayNo)+(premium?'':' with Premium')+'">'+action+(premium?'':'<small>Premium</small>')+'</button></div>'
 }).join('')
 dialog('<h3>Previous days</h3><p>Official scores saved on this browser</p><div class="pastDays">'+rows+'</div>'+(n>7?'<button data-page="'+(n-7)+'">Older</button>':'')+(n<+number-1?'<button data-page="'+(n+7)+'">Newer</button>':'')+'<p>Practice games earn no XP and keep your original score.</p>')
}
$('archive').onclick=()=>archive(+number-1)
$('previousDays').onclick=()=>premium?archive(+number-1):previewPremium()
async function past(n){
 if(!Number.isInteger(n)||n<1||n>=+number||state!=='home')return
 if(!premium)return previewPremium()
 let previous=launchDays[n-1]
 if(!previous){
  dialog('<h3>Day '+dayId(n)+'</h3><p id="pastLoad">Loading game…</p>')
  const marker=$('pastLoad')
  try{
   const date=dayDate(n),res=await fetch('./'+date+'.json',{signal:AbortSignal.timeout(10000)})
   const sheet=await res.json()
   if(!res.ok||!valid(sheet,date))throw Error()
   previous=sheet.cards
  }catch{marker.textContent='Edition unavailable. Try again later.';return}
  if(!marker.isConnected||!$('modal').open)return
 }
 if(!premium||state!=='home')return
 $('modal').close();archiveDay=dayId(n);cards.splice(0,7,...rankedCards(previous,dayDate(n),true));practice=true;startRound(true)
}
$('help').onclick=()=>{dialog('<h3>How to play</h3>Play seven daily questions. Click to continue after each kick. Read for 3 seconds, then take 25 seconds to submit an answer. You can retry until your first accepted answer. Unusual answers fly farther.<p>'+tiers.map(t=>'<b>'+t.points+'</b> · '+t.title).join('<br>')+'</p>One run per browser each day. Results stay here. New questions at midnight in Vienna.<p><button id="privacyPrefs">Analytics settings</button></p>')
 const prefs=$('privacyPrefs')
 if(prefs){
  prefs.hidden=typeof location==='undefined'||!['kickillion.io','www.kickillion.io'].includes(location.hostname)||!!location.search||!!location.hash
  prefs.onclick=preferences
 }
}
function reveal(){
 $('route').hidden=true
 show('result');$('answer').blur()
 $('result').className=win?'r'+[0,1,1,2,3,4][win.level]:'miss'
 $('name').textContent=win?.name||'No accepted answer'
 $('gain').textContent='+'+(win?.points||0)+' PTS'
 $('award').textContent=win?.title||'Time’s up'
 $('points').textContent=win?'+'+metres[win.level]+' m':'No distance'
}
function result(){
 if(!win)burst(-1)
 run.push(win?.level??-1);picks.push(win||null)
 total+=win?.points||0
 if(state==='answer'||$('result').hidden)reveal()
 persist();finishScreen()
 if(complete(state,run))$('ticket').onclick()
 if(practice)return
 if(index===6){trackDaily('daily_complete',number);claim()}
 history.push(win?.points||0)
 try{localStorage.setItem('kick:preview',JSON.stringify(history))}catch{}
}
function finishScreen(){
 state='result'
 const last=index===cards.length-1
 $('again').hidden=last
 $('replayEnd').hidden=!last||!!archiveDay
 $('ticket').textContent=practice?'Practice ticket':'View today’s results'
 $('again').textContent=matchMedia('(pointer:coarse)').matches?'Tap to continue':'Click to continue'
 $('points').textContent=(last?(practice?'Practice ':'Full time '):'Total ')+total+' pts · +'+(metres[run.at(-1)]||0)+' m'
 const m=travelled(run)
 $('route').textContent=locationName(route(run))+' · '+m.toLocaleString('en-US')+' / 7,000 m'
 $('route').hidden=false
 $('list').hidden=$('ticket').hidden=!complete(state,run)
 $('actions').hidden=false
}
$('answer').oninput=()=>{confirm=null;$('notice').textContent=''}
$('guess').onsubmit=e=>{
 e.preventDefault()
 if(state!=='answer')return
 if(performance.now()>=deadline)return result()
 const choice=lookup($('answer').value,index)
 if(!choice?.name){
  $('notice').textContent=choice?.message||'Not an accepted answer'
  $('answer').focus();$('answer').select();return
 }
 if(choice.confirm&&confirm!==choice.name){
  confirm=choice.name
  $('answer').value=choice.name;$('answer').focus({preventScroll:true});$('answer').select()
  $('notice').textContent='Did you mean '+choice.name+'? Submit again to confirm.';return
 }
 win=choice;persist(0,true);state='shot';start=performance.now()
 reveal();burst(win.level)
}
function tick(now){
 const t=(now-start)/1000
 let p=ready()
 if(state==='home'){p.zoom=1;p.orbit=short?.94:.98+.03*Math.sin(now*.00044);p.angle=-.17}
 if(state==='spin'){
  const duration=short?.1:1.2
  p.zoom=1+.19*ease(t/duration);p.orbit=.98*(1-ease(t/duration));p.angle=-.17*(1-ease(t/duration))
  if(t>=duration){state='read';show('quiz');deadline=now+3000}
 }
 if(state==='read'){
  $('time').textContent=''+Math.ceil((deadline-now)/1000)
  if(now>=deadline){
   state='answer';deadline+=25000;$('quiz').className=''
   $('answer').disabled=false;$('kick').disabled=false;$('answer').focus({preventScroll:true})
  }
 }
 if(state==='answer'){
  const sec=Math.ceil((deadline-now)/1000)
  $('time').textContent=Math.max(sec,0)+'s';$('quiz').classList.toggle('urgent',sec<=10)
  $('quiz').classList.toggle('final',sec<=5)
  $('fill').style.transform='scaleX('+Math.max(0,(deadline-now)/25000)+')'
  if(lastSecond!==sec){
   lastSecond=sec
   $('count').textContent=sec<=5&&sec>0?String(sec):''
  }
  if(sec<=0)result()
 }
 if(state==='shot'||state==='result'&&win){
  const step=shot(win.level,t,short,route(run,state==="result"?run.length-1:run.length));p=step.pose
  if(state==='shot'&&step.hit&&!struck){struck=true;strike(win.level)}
  if(state==='shot'&&step.landed&&!landed){
   landed=true;crowd(win.level);if(win.level>=4)burst(win.level)
  }
  if(step.done&&state==='shot')result()
 }
 if(now-lastTime>(state==='home'||state==='result'?32:0)){
  // The active shot supplies its own displacement, including on the result screen.
  const count=state==='home'?0:state==='result'&&win?run.length-1:run.length
  position(p,route(run,count))
  const label=locationName(p.distance)
  if($('groundName').textContent!==label)$('groundName').textContent=label
  world.draw(now/1000,p);lastTime=now
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
for(const id of ['sound','mute'])$(id).onclick=()=>{
 const off=toggle()
 for(const key of ['sound','mute']){
  $(key).textContent=off?'OFF':'SFX'
  $(key).setAttribute('aria-label',off?'Enable sounds':'Mute sounds')
 }
 if(state==='answer')$('answer').focus({preventScroll:true})
}
function burst(level){
 const colors=['#fff5ce','#ffbd27','#ff665b','#73ffec','#dd9fff']
 let pieces=''
 if(!short)for(let i=0;i<([0,0,6,9,33,96][level]||0);i++){
  const a=Math.random()*Math.PI*2
  pieces+='<i style="--x:'+Math.cos(a)*(15+Math.random()*40)+'vw;--y:'+Math.sin(a)*(22+Math.random()*21)+'vh;--color:'+colors[i%colors.length]+';--life:'+(1.15+Math.random()*1.7)+'s"></i>'
 }
 $('confetti').innerHTML=pieces
}

let cardFile=null,revision=0
// Each celebration has one deliberate camera angle.
const poses=[-.18,Math.PI+.2,-.26,Math.PI-.16,Math.PI+.29,-.16,Math.PI-.1,.22,0,Math.PI,Math.PI+.14]
let pose=0
function openReview(q){
 if(!complete(state,run)||!Number.isInteger(q)||!cards[q])return
 currentKick=q;filter=-1
 dialog(review(q,picks[q]))
 $('modal').className='answerView'
 $('details').querySelector('[data-pitch]').focus({preventScroll:true})
}
function refreshAnswers(){
 $('matches').innerHTML=answers(currentKick,picks[currentKick],filter,$('findName').value)
}
$('details').oninput=e=>{if(e.target.id==='findName')refreshAnswers()}
$('details').onclick=e=>{
 const b=e.target.closest('button')
 if(!b||!complete(state,run))return
 const d=b.dataset
 if('pose' in d){
  pose=(pose+Number(d.pose)+poses.length)%poses.length
  $('ticket').onclick()
  $('details').querySelector('[data-pose="'+d.pose+'"]').focus({preventScroll:true})
  return
 }
 if('kick' in d)openReview(Number(d.kick))
 if('move' in d)openReview((currentKick+Number(d.move)+cards.length)%cards.length)
 if('pitch' in d){
  $('ticket').onclick()
  $('details').querySelectorAll('[data-kick]')[currentKick].focus({preventScroll:true})
 }
 if('filter' in d){
  filter=Number(d.filter)
  for(const node of $('details').querySelectorAll('[data-filter]'))node.setAttribute('aria-pressed',String(node===b))
  refreshAnswers()
 }
}
$('list').onclick=$('ticket').onclick=async()=>{
 if(!complete(state,run))return
 const request=++revision
 cardFile=null
 $('share').disabled=$('download').disabled=true
 let badge
 if(typeof document.querySelector==='function'){
 const face=document.createElement('canvas')
 face.width=240;face.height=304
 world.portrait(face,profile,poses[pose],pose)
 badge={image:face.toDataURL('image/png'),name:profile.name,num:profile.num,country:profile.country||''}}
 dialog((practice?'<h3>Practice · Unranked</h3>':'')+ticket(run,badge,archiveDay||number)+'<details class="recaps"><summary>My seven answers</summary>'+picks.map((p,i)=>'<button class="recap" data-kick="'+i+'"><span>'+(i+1)+' · '+(p?.name||'No answer')+'</span><span>'+(p?.title||'Miss')+' · '+(p?.points||0)+'</span></button>').join('')+'</details>',true)
 $('sharing').hidden=practice
 if(!practice)$('ticketInvite').innerHTML=invite('Earn career XP from daily games.')
 if(practice)return
 try{
  const png=await makePNG(run,badge)
  if(request!==revision)return
  cardFile=new File([png],'kickillion-'+number+'.png',{type:'image/png'})
  $('share').disabled=$('download').disabled=false
 }catch{
  $('feedback').textContent='Image unavailable. Share the text instead.'
 }
}
function download(){
 if(!cardFile)return
 const link=document.createElement('a')
 link.href=URL.createObjectURL(cardFile)
 link.download=cardFile.name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 action('result_download')
 $('feedback').textContent='Card downloaded for sharing.'
}
$('download').onclick=download
$('share').onclick=async()=>{
 if(!cardFile)return
 const files=[cardFile]
 try{
  if(navigator.share&&navigator.canShare?.({files})){
   await navigator.share({files,title:'kickillion.io',text:shareText(run)});shared("card")
   return
  }
 }catch(e){if(e.name==='AbortError')return}
 download()
}
$('textShare').onclick=async()=>{
 const text=shareText(run)
 try{
  if(navigator.share){await navigator.share({text});shared("text");return}
  await navigator.clipboard.writeText(text);action("result_copy")
  $('feedback').textContent='Result copied!'
 }catch(e){
  if(e.name==='AbortError')return
  $('copy').hidden=false;$('copy').value=text;$('copy').select()
  $('feedback').textContent='Copy this to your group chat.'
 }
}

const lv=()=>level(profile.xp)
const progress=()=>lv()===100?'MAX':(profile.xp-xpAt(lv()))+' / '+(xpAt(lv()+1)-xpAt(lv()))+' XP'
let careerStatus='',client,uid,version=0,queue=Promise.resolve()
function refreshBadge(){
 $('identity').textContent=guest()?'Create account':profile.mode?'LV '+lv():'Career'
 $('identity').classList.toggle('join',guest())
 if(uid){
  document.querySelectorAll?.('.invite').forEach(el=>el.remove())
  if($('modal').open&&document.querySelector?.('.endprompt'))$('modal').close()
 }
 for(const id of ['replayHome','replayEnd'])$(id).classList.toggle('locked',!premium)
}
function demo(html){dialog(html);$('modal').className='demo'}
function hasNumber(n){return numberLevel(n)<=lv()||profile.gifts.includes('num:'+n)}
function waiting(message){
 careerStatus=message
 if($('modal').open&&$('modal').className.includes('wardrobe'))caption()
}
function update(p){
 const firstLoad=!profile.mode
 premium=!!p.premium
 Object.assign(profile,starter,{gifts:p.gifts,xp:p.xp,hits:p.hits,mode:premium?2:1},p.outfit)
 for(const a of items)if(profile[a[0]]===a[1]&&!allowed(a))profile[a[0]]=starter[a[0]]
 if(!hasNumber(profile.num))profile.num=47
 world.change();refreshBadge()
 if(firstLoad&&$('modal').open&&$('modal').className.includes('wardrobe'))room()
}
let confirmedOutfit=null
async function rpc(args={},epoch=version){
 if(epoch!==version||!uid)return
 const {data,error}=await client.rpc('kick_career',args)
 if(epoch!==version)return
 if(error||!data){
  if(args.answers&&error?.code==='P0002'&&vienna()===day&&xpRetries++<6){
   clearTimeout(retryXP)
   retryXP=setTimeout(()=>{if(epoch===version&&vienna()===day)claim()},65000)
   $('edition').textContent=label+' · XP pending · retrying'
   return
  }
  waiting('Sync failed · tap to retry');$('edition').textContent=label+' · '+(args.answers?'XP pending · reload to retry':'Career sync unavailable');return}
 if(data.banned){waiting('Account restricted');premium=false;Object.assign(profile,starter);refreshBadge();world.change();$('edition').textContent='Account restricted';return}
 const outfit={...starter,...data.outfit}
 if(args.loadout&&data.outfit)changed(confirmedOutfit,outfit,starter)
 confirmedOutfit=outfit
 update(data);$('edition').textContent=label
}
function sync(args){
 const epoch=version
 queue=queue.then(()=>rpc(args,epoch)).catch(()=>{if(epoch===version&&!profile.mode)waiting('Sync failed · tap to retry');if(epoch===version)$('edition').textContent=label+' · Career sync unavailable'})
}
let retryXP,xpRetries=0
function claim(){
 if(retryXP)clearTimeout(retryXP)
 if(uid&&saved.entries.length===7)sync({played:day,answers:saved.entries.map(a=>a?.name||null)})
}
function session(c,id){
 if(uid===id&&client===c)return
 const initial=!client
 confirmedOutfit=null;version++;xpRetries=0;client=c;uid=id;premium=false;Object.assign(profile,starter);refreshBadge();world.change()
 $('edition').textContent=label
 if($('modal').className.includes('wardrobe'))$('modal').close()
 if(uid){waiting('Loading career…');sync({});claim()}
 if(initial&&guest()&&state==='home'&&!saved.entries.length&&!saved.until&&!$('modal').open&&!$('login').open&&document.visibilityState==='visible'){
  try{if(!reserveInvite(window.localStorage,day))return}catch{return}
  dialog('<div class="endprompt"><span>★</span><h3>Ready for a career?</h3><p>Turn daily kicks into XP and unlock new gear for your player.</p>'+join+'<button id="later">Keep playing as guest</button></div>')
  $('later').onclick=()=>$('modal').close()
 }
}
$('identity').onclick=()=>guest()?signup():track()
refreshBadge()

export {session}
const flag=c=>c?Array.from(c,s=>String.fromCodePoint(s.charCodeAt(0)+127397)).join(''):''
let section='kit',angle=-.32,inspect=null,page='locker'
const allowed=a=>profile.gifts.includes(a[0]+':'+a[1])||owned(a,lv(),premium,profile.hits)
const names={kit:'Kits',boots:'Boots',hair:'Hair',num:'Number',id:'Profile'}
function icon(a){
 const [k,,l,,base,,,s,t]=a
 let pattern=''
 if(k==='kit')for(let x=0;x<16;x++)for(let y=0;y<16;y++)if(motif(s,x,y))pattern+='<path d="M'+x+' '+y+'h1v1h-1z"/>'
 const hair=['M3 9V4H5V2H15V4H17V9H14V6H6V9Z','M3 7V4H5V3H15V4H17V7Z','M3 9V3H1V1H14V3H17V9H14V6H5V9Z','M2 9V4H4V2H7V1H12V2H16V4H18V9H14V7H6V9Z','M8 11V4H9V0H12V4H13V11Z','M3 15V3H17V15H15V7H13V15H11V7H9V15H7V7H5V15Z','M3 8V0H17V8Z','M2 14V4H4V2H16V4H18V14H14V6H6V14Z','M3 9V4H5V0H8V5H12V0H15V4H17V9Z','M7 11V3H9V0H12V3H14V11Z'][s]
 return '<svg viewBox="0 0 20 18" shape-rendering="crispEdges" aria-hidden="true" fill="#'+base+'">'+(k==='kit'?'<path d="M2 3H5V1H15V3H18V5H20V10H16V17H4V10H0V5H2Z"/><g transform="translate(4 1) scale(.75 1)" fill="#'+t+'">'+pattern+'</g><path fill="#101c33" d="M7 1h6v2h-1v1H8V3H7Z"/><path fill="#'+t+'" d="M0 9h4v1H0zM16 9h4v1h-4z"/>' : k==='boots'?'<path d="M1 4h5v2h4V4h2v3h3v2h4v5H1Z"/><path fill="#'+t+'" d="M1 12h18v2h-2v2h-2v-2H6v2H4v-2H1Z'+Array.from({length:1+s%4},(_,i)=>'M'+(3+i*3)+' 11l'+(s%3-1)*2+' -4h2l'+(1-s%3)*2+' 4Z').join('')+'"/>' : '<path fill="#e69c62" d="M4 5h12v8h-2v2H6v-2H4Z"/><path d="'+hair+'"/>')+'</svg>'
}
function tile(a,track=false){
 const active=track?inspect===a:profile[a[0]]===a[1]
 return '<button data-pick="'+items.indexOf(a)+'" class="gear '+(active?'worn ':'')+(a[6]?'paid':'')+'" style="--rare:'+colors[a[5]]+'">'+icon(a)+'<span>'+a[3]+'<small>'+(track?(allowed(a)?'Owned':'Locked')+' · '+names[a[0]]:active?'Equipped':rarity[a[5]])+'</small></span></button>'
}
function locker(){page='locker';inspect=null;section='kit';room()}
function track(){page='track';inspect=null;room()}
function portrait(){
 if(!$('avatar'))return
 const data={...profile}
 if(inspect)data[inspect[0]]=inspect[1]
 world.portrait($('avatar'),data,angle)
}
function room(){
 const l=lv(),path=page==='track'
 const stage=[9,24,49,74,99,100].findIndex(x=>l<=x)
 demo('<div class="club"><div class="switcher"><button data-view="locker" class="'+(!path?'on':'')+'">Locker</button><button data-view="track" class="'+(path?'on':'')+'">Progression</button></div><div class="squad"><aside style="--wood:'+['#805239','#426380','#284e95','#594a97','#a06d3a','#d7a93e'][stage]+'"><div class="plate"></div><canvas id="avatar" tabindex="0" aria-label="Rotate player by dragging or using arrow keys" width="240" height="304"></canvas><small class="tip">Drag to rotate</small><div id="caption"></div></aside><section class="gearbox"><div class="status"><b>LV '+l+'</b><strong>'+title(l)+'</strong><span>'+progress()+'</span></div><progress max="'+(xpAt(l+1)-xpAt(l))+'" value="'+(l===100?2000:profile.xp-xpAt(l))+'"></progress><div id="collection"></div></section></div></div>')
 $('modal').className='demo wardrobe'
 if(!$('collection'))return
 if(guest())document.querySelector('.switcher').insertAdjacentHTML('afterend',invite(path?'Earn XP to unlock gear.':'Save your kit and shirt name.'))
 document.querySelector('.plate').textContent=flag(profile.country)+' '+profile.name+'  #'+profile.num
 const out=$('collection')
 if(path){
 const fraction=l===100?0:(profile.xp-xpAt(l))/(xpAt(l+1)-xpAt(l))
 out.innerHTML='<div id="road" class="road" tabindex="0" aria-label="Career rewards, scroll horizontally"><div class="runway" style="--pct:'+((l-1+fraction)/99*100)+'%"><div class="rail"><i></i></div>'+Array.from({length:100},(_,i)=>{
 const shirts=shirtsAt(i+1)
 const bonus=shirts?'<span class="shirtReward" aria-label="Level '+(i+1)+' shirt numbers '+shirts+'">SHIRTS '+shirts+'</span>':''
 return '<div id="step'+(i+1)+'" class="step '+(i+1===l?'now':i<l?'past':'future')+'">'+tile(items[i*2],true)+'<div class="pin">'+bonus+'<b>LV '+(i+1)+'</b><small>'+xpAt(i+1).toLocaleString('en-US')+' XP</small></div>'+tile(items[i*2+1],true)+'</div>'
 }).join('')+'</div></div><div class="railfoot"><span>'+profile.xp.toLocaleString('en-US')+' XP · '+(l===100?'Max level':(xpAt(l+1)-profile.xp)+' to LV '+(l+1))+'</span><button data-now>Find me</button></div>'
 const road=$('road')
 if(road){
  road.onwheel=e=>{if(!e.ctrlKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();road.scrollLeft+=e.deltaY*(e.deltaMode===1?18:1)}}
  let drag,block=false
  road.onpointerdown=e=>{if(e.pointerType!=='mouse'||e.button)return;block=false;drag=[e.clientX,road.scrollLeft];e.preventDefault()}
  road.onpointermove=e=>{if(!drag||!e.buttons)return;const dx=e.clientX-drag[0];if(Math.abs(dx)>4&&!block){block=true;road.setPointerCapture(e.pointerId)}if(block)road.scrollLeft=drag[1]-dx}
  road.onpointerup=road.onpointercancel=()=>{drag=null}
  road.addEventListener('click',e=>{if(block&&e.detail)e.stopPropagation();block=false},true)
  jump()
 }
 }else{
 const own=items.filter(a=>a[0]===section&&allowed(a))
 out.innerHTML='<div class="categories">'+Object.keys(names).map(k=>'<button data-type="'+k+'" class="'+(section===k?'on':'')+'">'+names[k]+'</button>').join('')+'</div><div class="inventory">'+(section==='id'?'<label>Shirt name<input id="alias" maxlength="12"></label><label>Nationality<select id="nation"><option value="">No flag</option></select></label><button data-apply>Save profile</button><p id="reason"></p>':section==='num'?Array.from({length:99},(_,i)=>i+1).filter(n=>hasNumber(n)).map(n=>'<button data-num="'+n+'" class="'+(n===profile.num?'on':'')+'">'+n+'</button>').join(''):'<p>'+own.length+' owned · Tap to equip</p><div class="owned">'+own.map(a=>tile(a)).join('')+'</div>')+'</div>'
 if(section==='id'){
 $('alias').value=profile.name
 const regions=new Intl.DisplayNames(['en'],{type:'region'}),select=$('nation')
  const codes='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ')
 for(const c of codes.sort((a,b)=>regions.of(a).localeCompare(regions.of(b))))select.add(new Option(flag(c)+' '+regions.of(c),c))
 select.value=profile.country||''
 }
 }
 const avatar=$('avatar')
 let drag,frame=0
 function renderTurn(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(avatar===$('avatar'))portrait()})}
 avatar.onpointerdown=e=>{if(e.button||drag)return;avatar.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,start:angle};e.preventDefault()}
 avatar.onpointermove=e=>{if(drag?.id===e.pointerId){angle=drag.start+(e.clientX-drag.x)*Math.PI*2/Math.max(180,avatar.clientWidth*1.6);renderTurn()}}
 avatar.onlostpointercapture=avatar.onpointercancel=avatar.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null}
 avatar.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle+=(e.key==='ArrowRight'?1:-1)*Math.PI/12;renderTurn()}}
 caption();portrait()
}
function caption(){$('caption').textContent=inspect?inspect[3]+' · '+rarity[inspect[5]]:page==='track'?'Tap a reward to try it on':premium?'★ Premium active':profile.mode?'My locker':uid?careerStatus:'Try on gear'}
function jump(){
 const road=$('road'),row=$('step'+lv())
 road.scrollLeft=row.parentElement.offsetLeft+row.offsetLeft+row.offsetWidth/2-road.clientWidth/2
}
function equip(){const {kit,hair,boots,num,name,country}=profile;sync({loadout:{kit,hair,boots,num,name,country}});world.change();const box=document.querySelector('.inventory'),pos=box?.scrollTop;room();if(box)document.querySelector('.inventory').scrollTop=pos}
$('details').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.past)return past(+d.past)
 if(d.page)return archive(+d.page)
 if(d.view){page=d.view;inspect=null;room()}
 if(d.type){section=d.type;room()}
 if(d.now!==undefined)jump()

 if(page==='locker'&&!profile.mode&&(d.pick||d.num||d.apply!==undefined)){
 if(uid){
  if(careerStatus.includes('retry')){waiting('Loading career…');sync({});claim()}
  return
 }
 if(guest()){$('caption').textContent='Create an account to equip';return}
 if(!$('account').hidden)$('account').click()
 else dialog('<p>Sign in on HTTPS to equip items.</p>')
 return
 }
 if(d.pick){
 const a=items[+d.pick]
 if(page==='track'){
 inspect=a;document.querySelectorAll('.road .worn').forEach(x=>x.classList.remove('worn'));b.classList.add('worn');portrait();caption()
 }else if(allowed(a)){profile[a[0]]=a[1];equip()}
 }
 if(d.num&&hasNumber(+d.num)){profile.num=+d.num;equip()}
 if(d.apply!==undefined){
 const n=$('alias').value.trim().toUpperCase()
 if(!/^[A-Z]{2,12}$/.test(n)||/FUCK|SHIT|BITCH|CUNT|NAZI|NIGG|FAGG|HITLER/.test(n)){$('reason').textContent='Choose a suitable name with 2–12 letters.';return}
 profile.name=n;profile.country=$('nation').value;equip();$('reason').textContent='Saved'
 }
})
$('locker').onclick=locker
$('progression').onclick=track
document.addEventListener?.('click',e=>{
 const b=e.target.closest?.('button')
 if(!b||b.disabled||['sound','mute','play','kick'].includes(b.id))return
 const d=b.dataset
 uiClick(b.id==='close'?'close':(d.pick&&page==='locker')||d.num||d.apply?'equip':d.view||['locker','identity','premium','stats','archive','previousDays','ranks','help'].includes(b.id)?'open':'tap')
},true)
