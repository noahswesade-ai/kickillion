import {cards} from './cards.js'
export const tiers=cards[0].groups.map((names,i)=>({names,title:['Grasscutter','Curler','Screamer','Roof Raiser','One in a Kickillion'][i],points:[10,25,45,70,100][i]}))
export const sheet=i=>cards[i].groups.map((names,l)=>({...tiers[l],names}))
const extras=['Henry','Haaland','Mo Salah','Kane','Shearer','CR7','Suarez','Kun Aguero','Drogba','Heung Min Son','RVP','Vardy','Owen','RVN','Aubameyang','Mane','Andrew Cole','Berbatov','Tevez','Anelka','JFH','Yorke','Sheringham','Phillips','Sutton','Dublin']
function clean(s){return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’.'-]/g,' ').replace(/\s+/g,' ').trim()}
const aliases={
 'Manchester United':'Man United|Man Utd|Manchester Utd','Manchester City':'Man City','Paris Saint-Germain':'PSG|Paris Saint Germain','Real Madrid':'Real Madrid CF','Barcelona':'Barca|Barça|FC Barcelona','Hamburg':'HSV|Hamburger SV','Marseille':'Olympique de Marseille|OM','Borussia Dortmund':'BVB|Dortmund','Bayern Munich':'Bayern|Bayern München','Inter Milan':'Internazionale|FC Internazionale','Red Star Belgrade':'Crvena Zvezda|Red Star','Steaua București':'Steaua|Steaua Bucharest','PSV Eindhoven':'PSV','Nottingham Forest':'Forest','Juventus':'Juve','AC Milan':'Milan','Mamelodi Sundowns':'Sundowns','Monterrey':'Rayados','Espérance de Tunis':'ES Tunis|Esperance Tunis|Esperance','Atlético Madrid':'Atleti|Atletico de Madrid','Red Bull Salzburg':'Salzburg|RB Salzburg','Al Hilal':'Al-Hilal',
 'André Schürrle':'Schuerrle','Mesut Özil':'Oezil','Thomas Müller':'Mueller','Netherlands':'Holland|The Netherlands','United States':'USA|US|USMNT|United States of America','Saudi Arabia':'KSA','Cristiano Ronaldo':'CR7','Vinícius Júnior':'Vini Jr|Vinicius Jr|Vinicius|Vini','Pedro Rodríguez':'Pedro','Yannick Carrasco':'Ferreira Carrasco','Guillermo Ochoa':'Memo Ochoa','Filippo Inzaghi':'Pippo Inzaghi','Dani Alves':'Daniel Alves','Samuel Eto’o':'Etoo','Mohamed Salah':'Mo Salah','Robin van Persie':'RVP','Ruud van Nistelrooy':'RVN'
}
const banks=cards.map((card,q)=>{
const keys=new Map()
let index=0
for(const [level,tier] of sheet(q).entries())for(const name of tier.names){
 const words=name.split(' ')
 const options=[name,...(aliases[name]||'').split('|')]
 if(card.kind==='Player'){
  if(!['Heung-min','Júnior'].includes(words.at(-1)))options.push(words.at(-1))
  if(words.includes('van'))options.push(words.slice(1).join(' '))
  if(name.startsWith('Son '))options.push('Son')
 }
 if(q===0)options.push(extras[index])
 for(const key of options)if(key)keys.set(clean(key),{name,level,...tier})
 index++
}
return keys
})
function distance(a,b){
 const d=Array.from({length:a.length+1},(_,i)=>[i])
 for(let j=1;j<=b.length;j++)d[0][j]=j
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(a[i-1]!==b[j-1]))
  if(i>=2&&j>=2&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)
 }
 return d[a.length][b.length]
}
export function lookup(raw,q=0){
 const keys=banks[q]
 const s=clean(raw)
 if(s==='inter'&&q===3)return {message:'Which Inter? Add the city.'}
 if(s==='inter'&&q===1)return keys.get('inter milan')
 if(s==='cole'&&q===0||s==='ronaldo'&&keys.has(s))return {message:'Which player? Add a first name.'}
 if(keys.has(s))return keys.get(s)
 if(s.length<4||s.length>36||/[^a-z ]/.test(s)||['kane harry','sane','haaland jr','kone','bale','cole palmer','keane','michael keane','manea','joe cole','andy carroll','rooney','danny ings','saha','kaka','saka','dier','messi','hazard','kane and son'].includes(s))return null
 const best=new Map()
 for(const [key,value] of keys){
 if(key.length<4||key==='cole'||key==='ronaldo')continue
 const dist=distance(s,key)
 if(dist<(best.get(value.name)?.dist??Infinity))best.set(value.name,{value,dist})
 }
 const [a,b]=[...best.values()].sort((a,b)=>a.dist-b.dist)
 if(a.dist>Math.min(3,Math.floor(s.length/4),s.length<=12?2:3))return null
 if(a.dist===b.dist)return {message:'Please add more of the name.'}
 return {...a.value,confirm:true}
}
