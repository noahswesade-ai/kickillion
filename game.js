import {day,number,vienna} from './daily.js'
import {ticket,shareText,makePNG} from './ticket.js'
import {complete,review,answers} from './review.js'
let run=[],picks=[],currentKick=0,filter=-1
import {cards,questionHTML} from './cards.js'
import {kickoff,toggle,stopEffects,strike,crowd} from './sound.js'
import {pitch} from './pitch.js'
import {tiers,lookup} from './answers.js'
import {ease,ready,shot} from './motion.js'
const $=id=>document.getElementById(id)
let world
try{world=pitch($('world'))}catch(error){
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
let practice=false
// Only enable after verified lifetime entitlement is available.
const premium=false
const key='kickillion:daily:'+day
const label='DAY '+number+' · '+new Date(day).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).toUpperCase()
let saved={entries:[],until:0}
function readSave(){
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data&&Array.isArray(data.entries)&&data.entries.length<=7&&data.entries.every((e,i)=>e===null||Number.isInteger(e.level)&&tiers[e.level]&&cards[i].groups.flat().includes(e.name)))saved=data
 }catch{}
}
function persist(until=0,accepted=false){
 if(practice)return
 const entries=picks.map(p=>p?{name:p.name,level:p.level}:null)
 if(accepted)entries.push({name:win.name,level:win.level})
 saved={entries,until}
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
 if(!until&&!run.length)return startRound(true)
 kickoff();startRound(false)
 if(until){
  deadline=performance.now()+Math.min(28000,until-Date.now())-25000
  if(until<=Date.now()){state='answer';result()}
 }
}
$('again').onclick=()=>{if(state==='result'&&index<6)startRound(false)}
$('back').onclick=()=>{stopEffects();home()}
function previewPremium(){dialog('<div class="premiumPreview"><h3>Kickillion Premium</h3><b>$4.99 · One-time purchase</b><p>Replay today and every past Daily Kick Off as often as you like.</p><p>Earn 50% more XP on official runs, unlock a gold-framed item at every level and play ad-free.</p><p>Only your first run counts in the rankings.</p><strong>Coming soon</strong></div>')}
$('premium').onclick=previewPremium
for(const id of ['replayHome','replayEnd']){
 $(id).classList.toggle('locked',!premium)
 $(id).onclick=()=>{
  if(saved.entries.length!==7||!['home','result'].includes(state))return
  if(typeof location!=='undefined'&&location.protocol!=='file:'&&vienna()!==day)return location.reload()
  if(!premium)return previewPremium()
  practice=true;startRound(true)
 }
}
function dialog(html,isTicket=false){
 $('sharing').hidden=!isTicket; $('feedback').textContent='';$('copy').hidden=true
 $('modal').className=isTicket?'match':''
 $('details').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>{$('details').innerHTML=''}
$('stats').onclick=()=>dialog('<h3>Kick stats</h3>'+history.length+' kicks · Best kick '+Math.max(0,...history)+' pts<p>'+tiers.map(t=>t.title+' × '+history.filter(n=>n===t.points).length).join('<br>')+'</p>On this device only.')
$('help').onclick=()=>dialog('<h3>How to play</h3>Play seven daily questions. Click to continue after each kick. Read for 3 seconds, then take 25 seconds to submit an answer. You can retry until your first accepted answer. Unusual answers fly farther.<p>'+tiers.map(t=>'<b>'+t.points+'</b> · '+t.title).join('<br>')+'</p>One run per browser each day. Results stay here. New questions at midnight in Vienna.')
function reveal(){
 show('result');$('answer').blur()
 $('result').className=win?'r'+win.level:'miss'
 $('name').textContent=win?.name||'No accepted answer'
 $('gain').textContent='+'+(win?.points||0)+' PTS'
 $('award').textContent=win?.title||'Time’s up'
 $('points').textContent=win?['Barely moved','Bending flight','Across the town','Over the railway','Into the floodlights'][win.level]:'No distance'
}
function result(){
 if(!win)burst(-1)
 run.push(win?.level??-1);picks.push(win||null)
 total+=win?.points||0
 if(state==='answer'||$('result').hidden)reveal()
 persist();finishScreen()
 if(practice)return
 history.push(win?.points||0)
 try{localStorage.setItem('kick:preview',JSON.stringify(history))}catch{}
}
function finishScreen(){
 state='result'
 const last=index===cards.length-1
 $('again').hidden=last
 $('replayEnd').hidden=!last
 $('ticket').textContent=practice?'Practice ticket':'View today’s results'
 $('again').textContent=matchMedia('(pointer:coarse)').matches?'Tap to continue':'Click to continue'
 $('points').textContent=(last?(practice?'Practice ':'Full time '):'Total ')+total+' pts'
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
  const step=shot(win.level,t,short);p=step.pose
  if(state==='shot'&&step.hit&&!struck){struck=true;strike(win.level)}
  if(state==='shot'&&step.landed&&!landed){
   landed=true;crowd(win.level);if(win.level>=3)burst(win.level)
  }
  if(step.done&&state==='shot')result()
 }
 if(now-lastTime>(state==='home'||state==='result'?32:0)){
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
 if(!short)for(let i=0;i<([0,0,9,33,96][level]||0);i++){
  const a=Math.random()*Math.PI*2
  pieces+='<i style="--x:'+Math.cos(a)*(15+Math.random()*40)+'vw;--y:'+Math.sin(a)*(22+Math.random()*21)+'vh;--color:'+colors[i%colors.length]+';--life:'+(1.15+Math.random()*1.7)+'s"></i>'
 }
 $('confetti').innerHTML=pieces
}

let cardFile=null,revision=0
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
 dialog((practice?'<h3>Practice · Unranked</h3>':'')+ticket(run)+picks.map((p,i)=>'<button class="recap" data-kick="'+i+'"><span>'+(i+1)+' · '+(p?.name||'No answer')+'</span><span>'+(p?.title||'Miss')+' · '+(p?.points||0)+'</span></button>').join(''),!practice)
 if(practice)return
 try{
  const png=await makePNG(run)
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
 $('feedback').textContent='Card downloaded for sharing.'
}
$('download').onclick=download
$('share').onclick=async()=>{
 if(!cardFile)return
 const files=[cardFile]
 try{
  if(navigator.share&&navigator.canShare?.({files})){
   await navigator.share({files,title:'kickillion.io',text:'Can you beat my seven kicks? kickillion.io'})
   return
  }
 }catch(e){if(e.name==='AbortError')return}
 download()
}
$('textShare').onclick=async()=>{
 const text=shareText(run)
 try{
  if(navigator.share){await navigator.share({text});return}
  await navigator.clipboard.writeText(text)
  $('feedback').textContent='Result copied!'
 }catch(e){
  if(e.name==='AbortError')return
  $('copy').hidden=false;$('copy').value=text;$('copy').select()
  $('feedback').textContent='Copy this to your group chat.'
 }
}
