// Decode embedded recordings once. Only user gestures unlock audio.
const clips=typeof SOUND_FILES==='undefined'?{}:SOUND_FILES
let ctx,master,muted=false,pendingWhistle=false
const bank={}, active=new Set()
export function unlock(){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 if(!ctx){
  ctx=new Audio()
  master=ctx.createGain();master.connect(ctx.destination)
  for(const [key,data] of Object.entries(clips)){
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   ctx.decodeAudioData(bytes.buffer).then(b=>{
    bank[key]=b
    if(key==='whistle'&&pendingWhistle){pendingWhistle=false;play('whistle',.63)}
   }).catch(console.warn)
  }
 }
 if(ctx.state!=='running')ctx.resume().catch(console.warn)
}
export function toggle(){
 unlock();if(!muted)uiClick("off");muted=!muted
 if(master)master.gain.setTargetAtTime(muted?0:.88,ctx.currentTime,.015)
 if(!muted)uiClick("on")
 return muted
}
export function kickoff(){
 unlock();stopEffects()
 if(!ctx||muted)return
 if(bank.whistle)play('whistle',.63)
 else pendingWhistle=true
}
export function stopEffects(){
 pendingWhistle=false
 for(const s of active)s.stop()
 active.clear()
}
export function play(key,volume=1,rate=1){
 if(!ctx||!bank[key])return
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=bank[key];source.playbackRate.value=rate
 if(key==='aww'&&source.playbackRate.setValueAtTime){
  const now=ctx.currentTime
  source.playbackRate.setValueAtTime(.96,now)
  source.playbackRate.exponentialRampToValueAtTime(.69,now+1.35)
  source.playbackRate.linearRampToValueAtTime(.63,now+2.2)
 }
 gain.gain.value=volume;source.connect(gain);gain.connect(master)
 active.add(source);source.onended=()=>active.delete(source)
 source.start()
}
export function strike(level){
 play('boot',[.26,.52,.63,.76,.9,1][level],[.8,1,1.04,1.08,.96,.89][level])
 if(level===5)play('gold',.86)
 else if(level)play('rush',[0,.2,.34,.55,.88][level],[1,1.45,1.23,1.1,.92][level])
}
export function crowd(level){
 if(level===0)play('aww',1)
 if(level>=2)play('roar',[0,0,.24,.37,.66,.94][level],[1,1,1.19,1.12,1,.93][level])
}
export function uiClick(kind='tap'){
 if(muted)return
 unlock()
 if(!ctx)return
 const [from,to,duration]=({tap:[830,590,.047],open:[550,920,.075],equip:[720,1350,.095],turn:[360,470,.038],close:[620,310,.06],off:[730,230,.055],on:[390,930,.08]})[kind]
 const t=ctx.currentTime,osc=ctx.createOscillator(),v=ctx.createGain()
 osc.type='square';osc.frequency.setValueAtTime(from,t);osc.frequency.setValueAtTime(to,t+duration*.41)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.034,t+.003);v.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(v);v.connect(master);osc.start(t);osc.stop(t+duration+.001)
 osc.onended=()=>{osc.disconnect();v.disconnect()}
}
