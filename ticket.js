import {number} from './daily.js'
import {tiers} from './answers.js'
import {football,logo} from './brand.js'
import {colors} from './review.js'
import {route,stages,stride,travelled} from './motion.js'
const reached=run=>Math.floor((route(run)+12)/stride)
const ground=run=>stages[reached(run)]
function trophy(run){
 const n=reached(run)
 const gold=n>=8?'#ffdf6a':'#dfff91'
 const lights=Array.from({length:6},(_,j)=>'<rect x="'+(29+j%3*6)+'" y="'+(390+Math.floor(j/3)*6)+'" width="5" height="5" fill="'+gold+'"/>').join('')
 return '<path fill="#081e2c" stroke="'+gold+'" stroke-width="1.5" d="M22 382H338V421H22Z"/><g>'+lights+'<path stroke="#bce9e7" stroke-width="3" d="M37 402v11"/></g><g transform="translate(360 0) scale(-1 1)">'+lights+'<path stroke="#bce9e7" stroke-width="3" d="M37 402v11"/></g><text text-anchor="middle" x="180" y="395" fill="'+gold+'" font-family="monospace" font-size="9" font-weight="bold" letter-spacing="1">GROUND '+String(n+1).padStart(2,'0')+' / 22   ·   '+travelled(run)+' M</text><text x="180" y="414" text-anchor="middle" fill="#ffffff" font-family="monospace" font-size="18" font-weight="900">'+ground(run).toUpperCase()+'</text>'
}
const symbols=['🟩','🟦','🟥','🟪','🟧','🟨']
const total=run=>run.reduce((n,i)=>n+(tiers[i]?.points||0),0)
export function shareText(run){
 return ['kickillion.io · The Daily Kick Off', 'Day '+number+' · '+total(run)+'/700 pts','I reached '+ground(run)+' · '+travelled(run)+' m',run.map(i=>symbols[i]||'⬛').join(''),run.map(i=>tiers[i]?.points||0).join(' · ')+' pts','Can you beat my seven kicks?'].join('\n')
}
// Frequencies indexed by whole score. Tied scores share the same top fraction.
// The shipped demo is a fixed synthetic distribution, never a global result.
export const sample=Array.from({length:701},(_,n)=>Math.round(1000*Math.exp(-.5*((n-225)/86)**2)))
export function rank(score,freq){
 const count=freq.reduce((a,b)=>a+b,0)
 if(!count)return null
 const ahead=freq.slice(score+1).reduce((a,b)=>a+b,0)
 return Math.max(1,Math.ceil(100*(ahead+1)/(count+1)))
}
// Fixed 5 x 7 glyphs keep scores pixel aligned, even on an offline PNG export.
const type={D:'1e11111111111e',Y:'11110a04040404',
 '0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e',
 '4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808',
 '8':'0e11110e11110e','9':'0e11110f01010e',P:'1e11111e101010',T:'1f040404040404',
 S:'0f10100e01011e',K:'11121418141211',I:'0e04040404040e',C:'0e11101010110e',
 A:'0e11111f111111',R:'1e11111e141211',E:'1f10101e10101f',X:'11110a040a1111',
 ' ':'00000000000000'
}
function label(str,x,y,unit,fill='#fffae5'){
 let d=''
 Array.from(str).forEach((ch,n)=>{
  type[ch].match(/../g).forEach((row,j)=>{
   for(let i=0;i<5;i++)if(parseInt(row,16)&(16>>i))d+='M'+(6*n+i)+' '+j+'h1v1h-1Z'
  })
 })
 return '<path transform="translate('+(x-(str.length*6-1)*unit/2)+' '+y+') scale('+unit+')" fill="'+fill+'" d="'+d+'"/>'
}
export function pitchCard(run,badge,edition=number){
 const score=total(run)
 const stripes=Array.from({length:10},(_,i)=>'<rect x="'+(12+33.6*i)+'" y="12" width="34" height="414" fill="'+(i%2?'#12733c':'#106334')+'"/>').join('')
 const kicks=run.map((i,n)=>{
  const t=tiers[i],points=t?.points||0,x=54+43*n,y=344-1.54*points,c=colors[i]
  let streak=''
  if(t){
   for(let j=0;j<10;j++){
    const h=(344-y)/10,w=3+j*.93
    streak+='<rect x="'+(x-w/2)+'" y="'+(344-h*(j+1))+'" width="'+w+'" height="'+(h+.4)+'" fill="'+c+'" opacity="'+(.25+j*.08)+'"/>'
   }
   streak+='<path stroke="#fff" stroke-dasharray="3 7" opacity=".8" d="M'+x+' 339V'+y+'"/>'+football(x,y,23)
  }else streak=label('X',x,320,2,'#ffb6a8')
  return '<g class="lane"><title>Kick '+(n+1)+' · '+(t?.title||'Miss')+' · '+points+' pts</title>'+streak+label(String(points),x,357,1.8,c||'#ffffff')+'</g>'
 }).join('')
 const desc=run.map(i=>tiers[i]?.points||0).join(', ')
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1314" viewBox="0 0 360 438" role="img" aria-label="kickillion.io · ${score} PTS · Seven kicks: ${desc}" shape-rendering="crispEdges">
 <rect width="360" height="438" fill="#052f20"/>${stripes}
 <g fill="none" stroke="#dcffcd" stroke-width="2">
 <rect x="12" y="12" width="336" height="414"/><path d="M12 252H348M80 12v64h200V12M134 12v22h92V12M80 426v-41h200v41M134 426v-19h92v19" opacity=".45"/>
 <circle cx="180" cy="252" r="44" opacity=".45"/>
 <path d="M12 28q16 0 16-16M332 12q0 16 16 16M12 410q16 0 16 16M332 426q0-16 16-16"/>
 </g>
 ${logo().replace('<svg ','<svg x="19" y="22" width="190" height="62" ')}
 ${label(score+' PTS',108,93,3.85,'#042f1c')}${label(score+' PTS',108,90,3.85)}
 ${badge?playerBadge(badge):''}
 <path fill="#062c23" opacity=".88" d="M20 349H340V378H20Z"/>
 <path stroke="#fffcdd" stroke-dasharray="3 4" d="M25 344H335"/>
 ${kicks}
 ${trophy(run)}
 ${label('DAY '+edition,116,157,1.22,'#cdffc6')}
 </svg>`
}
export function ticket(run,badge,edition=number){
 const score=total(run)
 const bars=Array.from({length:70},(_,i)=>'<rect x="'+(i*10)+'" y="'+(116-sample[i*10+5]*.105)+'" width="8" height="'+sample[i*10+5]*.105+'" fill="'+(i*10+5>=score?'#ff8b38':'#ccffcf')+'"/>').join('')
 const buttons=run.map((level,i)=>'<button class="laneTap" data-kick="'+i+'" aria-label="Kick '+(i+1)+' · '+(tiers[level]?.title||'Miss')+' · View answers"><span>'+(i+1)+'</span></button>').join('')
 return '<p class="hint"><strong>Tap or click any ball</strong> to see all answers by rarity</p><div class="pitchMap">'+pitchCard(run,badge,edition)+'<button class="poseArrow prev" data-pose="-1" aria-label="Previous celebration"></button><button class="poseArrow next" data-pose="1" aria-label="Next celebration"></button><div class="laneButtons">'+buttons+'</div></div><div class="percent">DEMO · TOP '+rank(score,sample)+'%</div><svg viewBox="-6 0 712 125" role="img" aria-label="Sample score curve"><g>'+bars+'</g><path stroke="#ffce41" stroke-width="5" d="M'+score+' 6V120"/><circle cx="'+score+'" cy="7" r="6" fill="#ffce41"/></svg><div class="scale"><span>0</span><span>700</span></div><p>Simulated scores · Global ranking offline</p>'
}
export async function makePNG(run,badge){
 const image=new Image()
 image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(pitchCard(run,badge))
 await image.decode()
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1314
 canvas.getContext('2d').drawImage(image,0,0)
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG export unavailable')),'image/png'))
}

function playerBadge({image,name,num,country}){
 const code=/^[A-Z]{2}$/.test(country)?country:''
 const flag=Array.from(code,c=>String.fromCodePoint(c.charCodeAt(0)+127397)).join('')
 const line=[flag,code,String(name).replace(/[^A-Z]/g,'').slice(0,12),'#'+Number(num)].filter(Boolean).join(' ')
 return '<path fill="#fff49c" d="M225 40h3v5h5v3h-5v5h-3v-5h-5v-3h5zM318 77h2v4h4v2h-4v4h-2v-4h-4v-2h4zM310 26h3v5h5v3h-5v5h-3v-5h-5v-3h5z"/><ellipse cx="273" cy="164" rx="44" ry="6" fill="#053d28"/><image xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="'+image+'" x="205" y="9" width="136" height="172"/><rect x="21" y="124" width="190" height="24" fill="#042f22"/><text x="116" y="141" text-anchor="middle" fill="#ffef9a" font-family="monospace" font-size="11" font-weight="bold">'+line+'</text>'
}
