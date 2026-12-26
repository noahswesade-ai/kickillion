import {cards,questionHTML} from './cards.js'
import {sheet} from './answers.js'

export const colors=['#48ce89','#42acff','#41f6dc','#b885ff','#ff8b38','#ffda43']
export function complete(state,run){
 return state==='result' && run.length===cards.length
}
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]/g,'')
export function filterGroups(q,level=-1,query=''){
 const term=normal(query)
 return sheet(q).map((tier,i)=>({...tier,i,
  names:level===-1||i===level?tier.names.filter(n=>normal(n).includes(term)):[]
 })).filter(t=>t.names.length).reverse()
}
export function review(q,pick){
 const groups=sheet(q),count=groups.reduce((n,t)=>n+t.names.length,0)
 const choice=pick?'<strong>'+pick.name+'</strong> · '+pick.title+' +'+pick.points:'No answer · 0 pts'
 const filters=groups.map((t,i)=>!t.names.length?'':'<button data-filter="'+i+'" style="--tier:'+colors[i]+'" aria-pressed="false">'+t.title+' ('+t.names.length+')</button>').join('')
 return `<div class="review">
 <div class="stepper"><button data-move="-1" aria-label="Previous kick">&lt;</button>
 <button data-pitch>Back to pitch</button><button data-move="1" aria-label="Next kick">&gt;</button></div>
 <p class="kickNo">KICK ${q+1} OF 7</p>
 <h3>${questionHTML(cards[q])}</h3>
 <p>${cards[q].note}</p>
 <div class="myPick" style="--tier:${colors[pick?.level]||'#fff'}">YOU · ${choice}</div>
 <div class="filters" role="group" aria-label="Filter by rarity"><button aria-pressed="true" data-filter="-1">All (${count})</button>${filters}</div>
 <input id="findName" type="search" autocomplete="off" placeholder="Find an answer" aria-label="Find an answer">
 <div id="matches" aria-live="polite">${answers(q,pick)}</div></div>`
}
export function answers(q,pick,level=-1,term=''){
 return filterGroups(q,level,term).map(t=>`<div class="tierGroup" style="--tier:${colors[t.i]}">
 <h4>${t.title} · ${t.points} pts</h4>
 ${t.names.map(name=>name===pick?.name?'<div class="chosen">YOU · '+name+'</div>':'<div>'+name+'</div>').join('')}</div>`).join('')||'<p>No matches in this filter.</p>'
}
