import {vienna,valid,fallback,selectSheet} from './daily.js'
async function launch(){
 const date=vienna(),play=document.getElementById('play')
 play.disabled=true
 if(location.protocol!=='file:'&&date>fallback){
  try{
   const response=await fetch('./'+date+'.json',{cache:'no-store',signal:AbortSignal.timeout(10000)})
   const sheet=await response.json()
   if(!response.ok||!valid(sheet,date))throw Error('Missing daily sheet')
   selectSheet(sheet)
  }catch{
   document.getElementById('edition').textContent='TODAY’S GAME ISN’T READY YET'
   play.disabled=false;play.textContent='REFRESH';play.onclick=()=>location.reload()
   return
  }
 }
 play.disabled=false
 await import('./game.js')
 if(location.protocol!=='file:'){
  const rollover=()=>{if(vienna()!==date&&document.getElementById('quiz').hidden&&document.getElementById('result').hidden)location.reload()}
  setInterval(rollover,1000)
  document.addEventListener('visibilitychange',rollover)
 }
}
launch()
if(typeof document.querySelector==='function'&&location.protocol==='https:'&&new URLSearchParams(location.search).get('accounts')==='preview'){
 import('./account.js').then(m=>m.connect()).catch(()=>{document.getElementById('account').hidden=true})
}
