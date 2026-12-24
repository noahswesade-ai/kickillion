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
 unlock();muted=!muted
 if(master)master.gain.setTargetAtTime(muted?0:.88,ctx.currentTime,.015)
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
 gain.gain.value=volume;source.connect(gain);gain.connect(master)
 active.add(source);source.onended=()=>active.delete(source)
 source.start()
}
export function strike(level){
 play('boot',[.26,.52,.76,.9,1][level],[.8,1,1.08,.96,.89][level])
 if(level===4)play('gold',.86)
 else if(level)play('rush',[0,.2,.55,.88][level],[1,1.45,1.1,.92][level])
}
export function crowd(level){
 if(level===0)play('aww',1)
 if(level>=2)play('roar',[0,0,.37,.66,.94][level],[1,1,1.12,1,.93][level])
}
