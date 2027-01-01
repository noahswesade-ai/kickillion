import { tiers,lookup,rankedCards } from './answers.js'
import {cards,questionHTML} from './cards.js'
import { shot,runTimes,flightTimes } from './motion.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('full answer sheet',()=>{
 assert.deepEqual(tiers.map(t=>t.names.length),[16,10,0,6,4,1])
 tiers.forEach((t,i)=>t.names.forEach(n=>assert.equal(lookup(n).points,[10,25,35,45,70,100][i])))
})
test('input handling',()=>{
 for(const n of ['Butland','Butlnad','Jack Butland','bútland'])assert.equal(lookup(n).points,100)
 for(const n of ['Kane','TAA','Saka','Trent','Bellingham'])assert.equal(lookup(n).points,10)
 for(const n of ['Messi','Klose','Joe Cole','Rooney','Ronaldo Nazário','Sane','Kone',''])assert.ok(!lookup(n)?.points)
 assert.ok(lookup('Martinez',2).message)
})
for(let i=0;i<6;i++)test('kick '+i,()=>{
 let last=0
 for(let f=0;f<=420;f++){
  const {pose:p,done}=shot(i,f/60)
  assert.ok(p.by>=.21&&p.bz<=last)
  last=p.bz
  if(f===420){assert.ok(done);assert.ok(Math.abs(p.bz-p.z+1.42)<.001)}
 }
})
import {build} from 'esbuild'
import {runInNewContext} from 'node:vm'
import fs from 'node:fs'
test('round controller, retries, expiry and replay with simulated clock and renderer',async()=>{
 const template=fs.readFileSync('template.html','utf8')
 const nodes=Object.fromEntries([...template.matchAll(/id="(\w+)"/g)].map(([,id])=>[id,{addEventListener(){},style:{},classList:{toggle(){}},blur(){},focus(){},select(){},reset(){}}]))
 let dispatch
 nodes.details.addEventListener=(type,fn)=>{if(type==='click')dispatch=fn}
 const pickPast=()=>dispatch({target:{closest:()=>({dataset:{past:'1'}})}})
 let now=0,tick,renders=0
 const storage=new Map()
 const env={localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},document:{getElementById:id=>nodes[id],createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})},
  window:{addEventListener(){}},matchMedia:()=>({matches:false}),performance:{now:()=>now},innerHeight:844,innerWidth:390,visualViewport:null,devicePixelRatio:2,console,requestAnimationFrame:cb=>tick=cb,
  FakeRenderer:class{domElement={width:390,height:844};setRenderTarget(){} setPixelRatio(){} setSize(){}render(scene,camera){camera.updateMatrixWorld();scene.updateMatrixWorld();renders++;assert.ok(camera.matrixWorld.elements.every(Number.isFinite))}}}
 const bundle=await build({entryPoints:['game.js'],bundle:true,write:false,plugins:[{name:'noGPU',setup(b){b.onLoad({filter:/pitch\.js$/},()=>({contents:fs.readFileSync('pitch.js','utf8').replace('new T.WebGLRenderer','new FakeRenderer')}))}}]})
 runInNewContext(bundle.outputFiles[0].text,env)
 function advance(ms){now+=ms;tick(now)}
 function submit(name){nodes.answer.value=name;nodes.guess.onsubmit({preventDefault(){}})}
 advance(80)
 for(const name of ['Kane','Vardy','Jones','Delph','Butland',null]){
  storage.clear();runInNewContext(bundle.outputFiles[0].text,env);nodes.play.onclick();advance(1201);advance(2999);assert.ok(nodes.answer.disabled)
  advance(1);assert.equal(nodes.time.textContent,'25s')
  submit('kanes');assert.equal(nodes.answer.value,'Harry Kane');assert.match(nodes.notice.textContent,/Did you mean/)
  nodes.answer.oninput()
  advance(3900);submit('Messi');assert.equal(nodes.notice.textContent,'Not an accepted answer')
  advance(100);assert.equal(nodes.time.textContent,'21s')
  if(name){
   submit(name);assert.match(nodes.notice.textContent,/Did you mean/);assert.equal(nodes.result.hidden,true);submit(nodes.answer.value);assert.equal(nodes.award.textContent,lookup(name).title)
   assert.equal(nodes.result.hidden,false);assert.equal(nodes.actions.hidden,true)
   nodes.again.onclick();assert.equal(nodes.result.hidden,false)
   for(let i=0;i<75;i++)advance(100)
   assert.equal(nodes.actions.hidden,false)
  }
  else{advance(16000);assert.equal(nodes.count.textContent,"5");advance(5000);assert.match(nodes.points.textContent,/Total 0 pts/)}
  assert.equal(nodes.result.hidden,false)
 }
 assert.ok(renders>300)
 storage.clear();runInNewContext(bundle.outputFiles[0].text,env);nodes.play.onclick();advance(1201)
 nodes.modal.close=()=>{nodes.modal.open=false}
 nodes.modal.showModal=()=>{nodes.modal.open=true}
 for(let i=0;i<7;i++){
  assert.equal(nodes.list.hidden,true)
  assert.equal(nodes.question.innerHTML,questionHTML(cards[i]))
  assert.equal(nodes.score.textContent,i*100+' pts')
  advance(3000);submit(cards[i].groups[5][0])
  advance(1700);advance(5500);advance(20000)
  assert.equal(nodes.result.hidden,false)
  assert.equal(nodes.actions.hidden,false)
  assert.equal(nodes.list.hidden,i<6)
  assert.equal(nodes.ticket.hidden,i<6)
  if(i<6){nodes.list.onclick();assert.equal(nodes.details.innerHTML,undefined);nodes.again.onclick()}
 }
 assert.match(nodes.points.textContent,/Full time 700 pts/)
 assert.equal(nodes.modal.open,true)
 assert.match(nodes.details.innerHTML,/Tap or click any ball/)
 nodes.modal.close()
 nodes.details.querySelector=()=>({focus(){}})
 nodes.details.querySelectorAll=()=>Array.from({length:7},()=>({focus(){},setAttribute(){}}))
 nodes.list.onclick()
 assert.match(nodes.details.innerHTML,/data-kick="6"/)
 const tap=dataset=>nodes.details.onclick({target:{closest:()=>({dataset})}})
 tap({kick:'0'})
 assert.match(nodes.details.innerHTML,/Jack Butland/)
 nodes.findName={value:''};nodes.matches={}
 tap({filter:'5'})
 assert.match(nodes.matches.innerHTML,/Jack Butland/)
 assert.doesNotMatch(nodes.matches.innerHTML,/Kane/)
 tap({move:'1'})
 assert.match(nodes.details.innerHTML,/Brentford/)
 tap({pitch:''})
 assert.match(nodes.details.innerHTML,/data-kick="6"/)
 assert.equal(nodes.again.hidden,true)
 nodes.again.onclick();assert.equal(nodes.list.hidden,false)
 runInNewContext(bundle.outputFiles[0].text,env)
 assert.match(nodes.play.textContent,/View today’s results · 700/)
 assert.equal(nodes.replayHome.hidden,false)
 const before=JSON.stringify([...storage])
 nodes.replayHome.onclick();assert.match(nodes.details.innerHTML,/Premium/)
 assert.equal(JSON.stringify([...storage]),before)
 nodes.play.onclick();assert.match(nodes.details.innerHTML,/Jack Butland/)
 nodes.replayEnd.onclick();assert.match(nodes.details.innerHTML,/4.99/)
 assert.equal(JSON.stringify([...storage]),before)
 assert.equal(nodes.again.hidden,true)
 nodes.back.onclick()
 nodes.previousDays.onclick();assert.match(nodes.details.innerHTML,/Premium/)
 nodes.archive.onclick();assert.match(nodes.details.innerHTML,/No score/)
 assert.doesNotMatch(nodes.details.innerHTML,/Golden Boot/)
 storage.set('kickillion:daily:2026-12-24',JSON.stringify({entries:Array(7).fill(null)}))
 nodes.archive.onclick();assert.match(nodes.details.innerHTML,/0 pts/)
 storage.set('kickillion:daily:2026-12-24',JSON.stringify({entries:Array(7).fill({level:2})}))
 nodes.archive.onclick();assert.match(nodes.details.innerHTML,/315 pts/)
 pickPast();assert.match(nodes.details.innerHTML,/4.99/)
 storage.delete('kickillion:daily:2026-12-24')
 const paid=bundle.outputFiles[0].text.replace('var premium = false','var premium = true')
 assert.notEqual(paid===bundle.outputFiles[0].text,true)
 runInNewContext(paid,env)
 nodes.previousDays.onclick()
 assert.match(nodes.details.innerHTML,/practicePlay/)
 assert.doesNotMatch(nodes.details.innerHTML,/Golden Boot/)
 pickPast();assert.match(nodes.question.innerHTML,/Golden Boot/)
 assert.equal(JSON.stringify([...storage]),before)
 nodes.back.onclick()
 nodes.replayHome.onclick();advance(1201);advance(3001);submit('Harry Kane');advance(20000)
 assert.match(nodes.points.textContent,/Total 10 pts/)
 assert.equal(JSON.stringify([...storage]),before)
 nodes.back.onclick();assert.match(nodes.play.textContent,/700 pts/)
 storage.set('kickillion:daily:2026-12-25',JSON.stringify({entries:[null],until:1}))
 runInNewContext(bundle.outputFiles[0].text,env);nodes.play.onclick()
 assert.match(nodes.points.textContent,/Total 0/)
 assert.equal(JSON.parse(storage.get('kickillion:daily:2026-12-25')).entries.length,2)
})
test('distance, height, zoom and reduced-motion effects',()=>{
 let previous=0
 for(let level=0;level<6;level++){
  const pose=shot(level,8).pose
  assert.ok(-pose.z>previous)
  if(level===0)assert.ok(-pose.z<1.6)
  previous=-pose.z
  assert.ok(shot(level,.6).pose.zoom<shot(level,0).pose.zoom)
  assert.ok(!shot(level,.5,true).pose.speed)
  assert.equal(shot(level,.3).hit,false)
  assert.equal(shot(level,runTimes[level]).hit,true)
 }
})
test('typos wait for confirmation, only full names skip it',()=>{
 for(const s of ['Kanes','Butlnad','Jude Bellingam','Kane','Butland','TAA'])assert.equal(lookup(s).confirm,true)
 for(const s of ['Harry Kane','Jack Butland'])assert.ok(!lookup(s).confirm)
})
test('all seven prompts and increasing suspense',()=>{
 let entries=0
 cards.forEach((card,q)=>card.groups.forEach((group,i)=>group.forEach(name=>{
  entries++;assert.equal(lookup(name,q)?.level,i,name)
 })))
 assert.equal(entries,227)
 for(let i=1;i<6;i++)assert.ok(runTimes[i]>runTimes[i-1])
 assert.ok(flightTimes[5]>3.4)
 assert.ok(!shot(5,5).landed)
 assert.ok(shot(5,5.2).landed)
})
test('kickoff whistle once, action-only audio and no ambient source',async()=>{
 const names=['whistle','boot','rush','roar','gold','aww']
 const files=Object.fromEntries(names.map((k,i)=>[k,Buffer.from([i]).toString('base64')]))
 const audio=await build({entryPoints:['sound.js'],globalName:'sounds',bundle:true,write:false,define:{SOUND_FILES:JSON.stringify(files)}})
 const played=[]
 class AudioContext{
  state='running'
  createGain(){return {gain:{},connect(){}}}
  createBufferSource(){return {playbackRate:{},connect(){},stop(){},start(){assert.ok(!this.loop);played.push(this.buffer)}}}
  async decodeAudioData(bytes){return names[new Uint8Array(bytes)[0]]}
 }
 const env={window:{AudioContext},atob,console}
 runInNewContext(audio.outputFiles[0].text,env)
 env.sounds.kickoff()
 await new Promise(resolve=>setImmediate(resolve))
 assert.deepEqual(played,['whistle'])
 env.sounds.strike(0);env.sounds.crowd(0);env.sounds.strike(5);env.sounds.crowd(5)
 assert.deepEqual(played,['whistle','boot','aww','boot','gold','roar'])
})
import {ticket,rank,shareText} from './ticket.js'
test('ticket shows seven kicks and a clearly marked example distribution',()=>{
 const run=[1,4,0,5,3,4,1]
 const html=ticket(run)
 assert.equal(html.match(/class="lane"/g).length,7)
 assert.match(html,/345 PTS/)
 assert.match(html,/DEMO/)
 assert.match(ticket([-1,-1,-1,-1,-1,-1,-1]),/Miss/)
 assert.match(shareText(run),/345\/700/)
 assert.doesNotMatch(shareText(run),/DEMO|TOP|%|Butland|Kane/i)
 assert.equal(rank(1,[2,3,4]),50)
 assert.equal(rank(1,[]),null)
})
test('the domain appears on the home screen, ticket and share copy',()=>{
 const run=[1,4,0,5,3,4,1]
 for(const s of [shareText(run),ticket(run),fs.readFileSync('template.html','utf8')])assert.match(s,/kickillion\.io/i)
})
import {logo} from './brand.js'
import {pitchCard} from './ticket.js'
test('persistent logo sits outside the screens that get hidden and inside the dialog',()=>{
 const template=fs.readFileSync('template.html','utf8')
 assert.match(template,/<main[^>]*>\s*<h1 id="brand"[^>]*><!--LOGO--><\/h1>/)
 assert.match(template,/<dialog[^>]*><div class="modalTop"><!--LOGO-->/)
 assert.match(logo(),/aria-label="kickillion.io"/)
})
test('export is self-contained and leaves sample rankings off the pitch',()=>{
 for(const level of [-1,0,1,2,3,4,5]){
  const svg=pitchCard(Array(7).fill(level))
  assert.equal(svg.match(/class="lane"/g).length,7)
  assert.ok(svg.includes((tiers[level]?.points*7||0)+' PTS'))
  assert.match(svg,/kickillion.io/)
  assert.doesNotMatch(svg,/DEMO|global|NaN|undefined|<image|<script|<foreignObject/i)
 }
})
import {review,filterGroups,complete} from './review.js'
test('seven pitch targets, including missed kicks, remain private to the game',()=>{
 const misses=Array(7).fill(-1)
 assert.equal(complete('shot',misses),false)
 assert.equal(complete('result',misses.slice(1)),false)
 assert.equal(complete('result',misses),true)
 assert.equal(ticket(misses).match(/data-kick=/g).length,7)
 assert.doesNotMatch(pitchCard(misses),/data-kick|Butland|Brentford/)
 assert.match(review(0,null),/No answer/)
 assert.match(review(0,lookup('Butland')),/YOU · Jack Butland/)
})
test('rarity filters, full sheets and accent-insensitive search',()=>{
 cards.forEach((card,q)=>{
  assert.deepEqual(filterGroups(q).flatMap(t=>t.names).sort(),card.groups.flat().sort())
  card.groups.forEach((group,i)=>assert.deepEqual(filterGroups(q,i)[0]?.names||[],group))
 })
 assert.deepEqual(filterGroups(2,-1,'alvarez')[0].names,['Julián Álvarez'])
 assert.equal(filterGroups(2,4,'alvarez').length,0)
})
test('dates appear in the main question during play and review',()=>{
 const dates=[['2018','2022'],['2023/24'],['2014','2018','2022'],['1960','2024'],['1990','2024'],['2023/24'],['2002']]
 cards.forEach((card,i)=>{
  assert.doesNotMatch(card.note,/\d{4}/)
  for(const date of dates[i]){
   assert.ok(card.prompt.includes(date))
   assert.ok(review(i,null).includes('<span class="year">'+date+'</span>'))
  }
 })
})
test('Day 2 squads, ambiguous names and no stale aliases',()=>{
 assert.deepEqual(cards.map(c=>new Set(c.groups.flat()).size),[37,20,72,21,22,32,23])
 assert.equal(lookup('CR7',0),null)
 assert.equal(lookup('R9',4).name,'Ronaldo Nazário')
 assert.ok(lookup('Ronaldo',4).message)
 assert.equal(lookup('Ronaldo',6).name,'Ronaldo Nazário')
 assert.equal(lookup('Mac Allister',2).name,'Alexis Mac Allister')
 assert.equal(lookup('Dibu',2).name,'Emiliano Martínez')
 assert.equal(lookup('Almada',2).name,'Thiago Almada')
})
import {vienna,valid} from './daily.js'
test('Vienna midnight and staged sheet validation',()=>{
 assert.equal(vienna(new Date('2026-12-25T22:59:59Z')),'2026-12-25')
 assert.equal(vienna(new Date('2026-12-25T23:00:00Z')),'2026-12-26')
 assert.equal(vienna(new Date('2027-07-14T22:00:00Z')),'2027-07-15')
 const sheet=JSON.parse(fs.readFileSync('docs/2026-12-26.json'))
 assert.ok(valid(sheet,sheet.date))
 assert.ok(!valid(sheet,'2026-12-25'))
 sheet.cards[0].groups[0].pop()
 assert.ok(!valid(sheet,sheet.date))
})
test('corrected Day 2 winner and accepted abbreviations',()=>{
 assert.equal(lookup('Sammer',4).points,70)
 assert.equal(lookup('Matthias Sammer',4).name,'Matthias Sammer')
})
test('the production launcher loads Day 3 before creating cards, counters and ticket',async()=>{
 const nodes=Object.fromEntries([...fs.readFileSync('template.html','utf8').matchAll(/id="(\w+)"/g)].map(([,id])=>[id,{addEventListener(){},style:{},classList:{toggle(){}},blur(){},focus(){},select(){},reset(){}}]))
 const data=JSON.parse(fs.readFileSync('docs/2026-12-26.json'))
 let tick,now=0
 const env={document:{addEventListener(){},getElementById:id=>nodes[id]},window:{addEventListener(){}},setInterval(){},AbortSignal,
 Date:class extends Date{constructor(...a){super(...(a.length?a:['2026-12-25T23:00:02Z']))}},
 location:{protocol:'https:'},fetch:async url=>({ok:url==='./2026-12-26.json',json:async()=>data}),
 matchMedia:()=>({matches:false}),performance:{now:()=>now},innerHeight:844,innerWidth:390,requestAnimationFrame:cb=>tick=cb}
 const bundle=await build({entryPoints:['launch.js'],bundle:true,minify:true,write:false,plugins:[{name:'noGPU',setup(b){b.onLoad({filter:/pitch\.js$/},()=>({contents:'export const pitch=()=>({resize(){},draw(){}})'}))}}]})
 runInNewContext(bundle.outputFiles[0].text,env)
 await new Promise(resolve=>setImmediate(resolve))
 assert.match(nodes.edition.textContent,/DAY 003/)
 nodes.play.onclick();tick(now=1300);tick(now=4400)
 assert.match(nodes.question.innerHTML,/Spain/)
 nodes.answer.value='Iniesta';nodes.guess.onsubmit({preventDefault(){}})
 assert.equal(nodes.answer.value,'Andrés Iniesta');nodes.guess.onsubmit({preventDefault(){}})
 assert.equal(nodes.name.textContent,'Andrés Iniesta')
})
import {setupAccount} from './account.js'
test('email registration, invalid codes, verification and local logout',async()=>{
 const nodes=Object.fromEntries([...fs.readFileSync('template.html','utf8').matchAll(/id="(\w+)"/g)].map(([,id])=>[id,{focus(){},showModal(){this.open=true},close(){this.open=false}}]))
 const email='test@example.com'
 let request,scope
 setupAccount({onAuthStateChange:fn=>fn('INITIAL_SESSION',null),
 signInWithOtp:async input=>{request=input;return {}},
 verifyOtp:async ({token})=>token==='123456'?{data:{session:{user:{email}}}}:{error:{status:400}},
 signOut:async opts=>{scope=opts.scope;return {}}},{getElementById:id=>nodes[id]})
 const send=()=>nodes.loginForm.onsubmit({preventDefault(){}})
 nodes.account.onclick();assert.match(nodes.authMessage.textContent,/spam or junk/)
 nodes.email.value=email;await send()
 assert.match(nodes.authMessage.textContent,/spam or junk/)
 assert.equal(request.email,email);assert.equal(request.options.shouldCreateUser,true)
 nodes.otp.value='000000';await send();assert.match(nodes.authMessage.textContent,/Could not verify/)
 nodes.otp.value='123456';await send();assert.equal(nodes.account.textContent,'Account')
 await send();assert.equal(scope,'local');assert.equal(nodes.account.textContent,'Sign in')
})
test('short forms, nicknames and corrections',()=>{
 for(const [q,term,name] of [[1,'Sheffield','Sheffield United'],[1,'Blades','Sheffield United'],[5,'Belgrade','Red Star Belgrade'],[2,'Pulga','Lionel Messi'],[0,'Hendo','Jordan Henderson'],[0,'Arnold','Trent Alexander-Arnold'],[0,'Kane Harry','Harry Kane']]){
  assert.equal(lookup(term,q)?.name,name,term);assert.ok(lookup(term,q).confirm);assert.ok(!lookup(name,q).confirm)
 }
 for(const [q,term] of [[1,'sheffild'],[5,'belgrdae'],[0,'belinghm']])assert.equal(lookup(term,q)?.confirm,true,term)
 assert.ok(lookup('manchester',1).message)
 assert.equal(lookup('austria',3).points,45)
 assert.equal(lookup('sheffield',1).points,45)
 assert.equal(lookup('burnley',1).points,100)
})
import {items,level,xpAt,owned} from './career.js'
test('career awards and admin catalogue stay aligned',()=>{
 const sql=fs.readFileSync('supabase/setup.sql','utf8')
 assert.equal(xpAt(100),60885)
 for(let i=1;i<=100;i++){
 assert.equal(level(xpAt(i)),i)
 assert.equal(items.filter(a=>a[2]===i&&a[6]).length,1)
 }
 for(const a of items){
 assert.ok(sql.includes("('"+a[0]+":"+a[1]+"',"))
 if(a[6])assert.equal(owned(a,100,false,5),false)
 }
 assert.equal(owned(items.at(-1),100,true,4),false)
 assert.equal(owned(items.at(-1),1,false,5),true)
})
import {numberLevel,shirtsAt} from './career.js'
test('starter and every later jersey appear at their actual unlock level',()=>{
 assert.equal(shirtsAt(1),'#45–49')
 assert.equal(shirtsAt(15),'#7 #10')
 for(let n=1;n<=99;n++){
  const l=numberLevel(n)
  assert.ok(l>=1&&l<=15)
  assert.ok(fs.readFileSync('supabase/setup.sql','utf8').includes("('num:"+n+"','Jersey "+n+"',"+l+",false)"))
 }
})
import {launchDays} from './archive.js'
test('past editions have independent answer banks and restore the live lookup',()=>{
 const original=cards.slice()
 try{
  for(const past of launchDays){
   assert.equal(past.length,7)
   cards.splice(0,7,...rankedCards(past,"2026-12-24"))
   cards.forEach((card,q)=>card.groups.forEach((group,l)=>group.forEach(name=>assert.equal(lookup(name,q).level,l))))
  }
 }finally{cards.splice(0,7,...original)}
 assert.equal(lookup('Harry Kane').points,10)
})
test('icon navigation and borderless jersey texture',()=>{
 const html=fs.readFileSync('template.html','utf8').split('<div class="dock">')[1].split('</div>')[0]
 for(const id of ['locker','progression','ranks','archive','stats'])assert.match(html,new RegExp('id="'+id+'" aria-label="[^"]+"[^>]*><svg'))
 assert.doesNotMatch(fs.readFileSync('pitch.js','utf8'),/#ffdc78/)
})
import {travelled,route,locationName,position,ready,metres} from './motion.js'
test('the next kick starts where the previous one rested, including after a miss',()=>{
 const run=[]
 for(const l of [4,0,-1,3,2,1,4]){
  const m=route(run)
  const pose=position(l<0?ready():shot(l,9,false,m).pose,m)
  run.push(l)
  const next=position(ready(),route(run))
  for(const key of ['bz','bx','z','x','center'])assert.ok(Math.abs(next[key]-pose[key])<1e-6,key)
 }
 assert.equal(travelled(Array(7).fill(5)),7000)
 assert.equal(locationName(route(Array(7).fill(5))),'Ultimate Star')
 assert.equal(locationName(route([1,1])),'Market Street')
 assert.equal(travelled(Array(7).fill(0)),14)
 for(let i=1;i<6;i++)assert.ok(metres[i]>metres[i-1])
})
test('Volley scoring preserves all names and frozen editions',()=>{
 const bank=JSON.parse(fs.readFileSync('docs/2026-12-26.json')).cards
 const today=rankedCards(bank,'2026-12-26')
 const practice=rankedCards(today,'2026-12-26',true)
 assert.ok(today[1].groups[0].includes('Costa Rica'))
 assert.ok(practice[1].groups[3].includes('Costa Rica'))
 for(const set of [practice,rankedCards(bank,'2026-12-27')])set.forEach((card,q)=>{
   assert.equal(card.groups.length,6)
   assert.ok(card.groups.every(group=>group.length>0))
   assert.deepEqual(card.groups.flat().sort(),bank[q].groups.flat().sort())
 })
 assert.match(pitchCard([0,3,1,5,2,4,5]),/CROWN PLAZA/)
 assert.doesNotMatch(pitchCard([0,3,1,5,2,4,5]),/data-pose/)
})

test('every daily and practice prompt highlights its requested answer type',()=>{
 for(const card of [...cards,...[26,27].flatMap(d=>JSON.parse(fs.readFileSync('docs/2026-12-'+d+'.json')).cards)]){
  const html=questionHTML(card)
  assert.ok(html.includes('<span class="answerKind">'+card.kind.toLowerCase()+'</span>'))
  assert.ok(!html.startsWith('Who '))
  assert.match(html,/class="year"/)
 }
 assert.ok(!questionHTML({kind:'Club',prompt:'<img onerror=alert()>'}).includes('<img'))
})
test('all six boots move through contact and launch without a positional jump',()=>{
 for(const [level,t] of runTimes.entries()){
  const before=shot(level,t-1/60).pose,at=shot(level,t).pose,after=shot(level,t+1/60).pose
  assert.ok(before.kick<at.kick&&after.kick>at.kick)
  assert.equal(at.bz,before.bz)
  assert.ok(after.bz<at.bz&&at.bz-after.bz<.1)
  assert.ok(Math.abs(after.z-at.z)<.01)
 }
})
