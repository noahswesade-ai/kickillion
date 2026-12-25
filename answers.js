import {cards} from './cards.js'
export const tiers=cards[0].groups.map((names,i)=>({names,title:['Grasscutter','Curler','Screamer','Roof Raiser','One in a Kickillion'][i],points:[10,25,45,70,100][i]}))
export const sheet=i=>cards[i].groups.map((names,l)=>({...tiers[l],names}))
function clean(s){return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’.'-]/g,' ').replace(/\s+/g,' ').trim()}
const aliases={
 'Trent Alexander-Arnold':'Trent|TAA|Alexander Arnold','Ben White':'Benjamin White','Dele Alli':'Dele','Ruben Loftus-Cheek':'RLC','Tottenham Hotspur':'Spurs|Tottenham','West Ham United':'West Ham','Newcastle United':'Newcastle','Brighton & Hove Albion':'Brighton|Brighton and Hove Albion','Luton Town':'Luton','Wolverhampton Wanderers':'Wolves|Wolverhampton','Sheffield United':'Sheffield Utd|Sheff Utd|Sheff United','Bournemouth':'AFC Bournemouth','Aston Villa':'Villa','Crystal Palace':'Palace',
 'Emiliano Martínez':'Dibu|Dibu Martinez|Emi Martinez','Alejandro Gómez':'Papu Gomez|Papu','Mario Götze':'Goetze','Benedikt Höwedes':'Hoewedes','Kevin Großkreutz':'Grosskreutz','Ángel Di María':'Di Maria','Rodrigo De Paul':'De Paul','Alexis Mac Allister':'Mac Allister|Macallister','N’Golo Kanté':'Ngolo Kante','Steven Nzonzi':"Steven N'Zonzi|N Zonzi",'Kylian Mbappé':'Mbappe','West Germany':'FRG|Federal Republic of Germany','Yugoslavia':'SFR Yugoslavia',
 'Ronaldo Nazário':'R9|Ronaldo Fenomeno|Brazilian Ronaldo|Ronaldo Luis Nazario de Lima','Rodri':'Rodrigo Hernandez','Lothar Matthäus':'Matthaeus','Hristo Stoichkov':'Stoitchkov','Andriy Shevchenko':'Sheva','RB Leipzig':'Leipzig','Porto':'FC Porto','Inter Milan':'Inter|Internazionale|FC Internazionale','Copenhagen':'FC Copenhagen|Kobenhavn|FCK','Young Boys':'BSC Young Boys|Young Boys Bern','Lens':'RC Lens','Royal Antwerp':'Antwerp','Union Berlin':'1 FC Union Berlin','Braga':'SC Braga','Shakhtar Donetsk':'Shakhtar','Atlético Madrid':'Atletico|Atleti|Atletico de Madrid','Juninho Paulista':'Juninho','Roque Júnior':'Roque Junior','Júnior':'Junior|Junior Paulista|Jenilson Angelo de Souza','Belletti':'Juliano Belletti','Rogério Ceni':'Ceni',

 'Manchester United':'Man United|Man Utd|Manchester Utd','Manchester City':'Man City','Paris Saint-Germain':'PSG|Paris Saint Germain','Real Madrid':'Real Madrid CF','Barcelona':'Barca|Barça|FC Barcelona','Hamburg':'HSV|Hamburger SV','Marseille':'Olympique de Marseille|OM','Borussia Dortmund':'BVB|Dortmund','Bayern Munich':'Bayern|Bayern München','Red Star Belgrade':'Crvena Zvezda|Red Star','Steaua București':'Steaua|Steaua Bucharest','PSV Eindhoven':'PSV','Nottingham Forest':'Forest','Juventus':'Juve','AC Milan':'Milan','Mamelodi Sundowns':'Sundowns','Monterrey':'Rayados','Espérance de Tunis':'ES Tunis|Esperance Tunis|Esperance','Red Bull Salzburg':'Salzburg|RB Salzburg','Al Hilal':'Al-Hilal',
 'André Schürrle':'Schuerrle','Mesut Özil':'Oezil','Thomas Müller':'Mueller','Netherlands':'Holland|The Netherlands','United States':'USA|US|USMNT|United States of America','Saudi Arabia':'KSA','Cristiano Ronaldo':'CR7','Vinícius Júnior':'Vini Jr|Vinicius Jr|Vinicius|Vini','Pedro Rodríguez':'Pedro','Yannick Carrasco':'Ferreira Carrasco','Guillermo Ochoa':'Memo Ochoa','Filippo Inzaghi':'Pippo Inzaghi','Dani Alves':'Daniel Alves','Samuel Eto’o':'Etoo','Mohamed Salah':'Mo Salah','Robin van Persie':'RVP','Ruud van Nistelrooy':'RVN'
}
const banks=cards.map((card,q)=>{
const keys=new Map()

for(const [level,tier] of sheet(q).entries())for(const name of tier.names){
 const words=name.split(' ')
 const options=[name,...(aliases[name]||'').split('|')]
 if(card.kind==='Player'){
  if(!['Heung-min','Júnior','Allister','Paul','María'].includes(words.at(-1)))options.push(words.at(-1))
  if(words.includes('van'))options.push(words.slice(1).join(' '))
  if(name.startsWith('Son '))options.push('Son')
 }

 for(const key of options)if(key){
  const k=clean(key)
  keys.set(k,keys.has(k)&&keys.get(k).name!==name?{message:'Which player? Add a first name.'}:{name,level,...tier})
 }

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
 if(s==='ronaldo'&&keys.has('ronaldo nazario')){
  if(keys.has('cr7'))return {message:'Which Ronaldo? Try CR7 or R9.'}
  return keys.get('ronaldo nazario')
 }
 if(keys.has(s))return keys.get(s)
 if(s.length<4||s.length>36||/[^a-z ]/.test(s)||['kane harry','sane','haaland jr','kone','bale','cole palmer','keane','michael keane','manea','joe cole','andy carroll','rooney','danny ings','saha','kaka','saka','dier','messi','hazard','kane and son'].includes(s))return null
 const best=new Map()
 for(const [key,value] of keys){
 if(value.message||key.length<4||key==='cole'||key==='ronaldo')continue
 const dist=distance(s,key)
 if(dist<(best.get(value.name)?.dist??Infinity))best.set(value.name,{value,dist})
 }
 const [a,b]=[...best.values()].sort((a,b)=>a.dist-b.dist)
 if(!a||a.dist>Math.min(3,Math.floor(s.length/4),s.length<=12?2:3))return null
 if(a.dist===b?.dist)return {message:'Please add more of the name.'}
 return {...a.value,confirm:true}
}
