import {cards} from './cards.js'
import {day} from './daily.js'
// Day 003 practice order was reviewed against the original frozen answer lists.
const edits=[
 [2,0,1,3,4,5,6,7,8,9,10,11,13,14,12,15,16,19,20,17,18,21,22],
 [0,1,2,5,4,6,3,7,24,8,23,9,13,12,11,17,20,19,15,18,21,22,10,14,16,25],
 [0,1,2,3,4,5,8,6,7,9,10,11,12,13,15,16,14,17,20,18,19,21,22,23,25,24,26],
 [0,1,2,3,5,4,6,7,8,9,10,11,12,13,19,14,15,16,17,18,20,21,22,23,24,25,26,27,28,31,38,33,29,30,32,34,35,36,37,39,40,41,42,43,44,45,46,47,50,48,49,51,52,53,54,55,56],
 [0,1,2,3,6,4,5,7,8,9,10,11,12,13,16,17,18,14,15,19,20,21,22,23,24,25,26,27,28,29,30,31],
 [0,1,2,3,4,5,6,7,10,8,9,11,12,13,14,16,15,17,18,19,20,21,22,23,24,25,26,28,27,29],
 [0,1,2,3,4,5,6,7,8,10,11,12,13,14,15,9,16,17,18,19,20,21,23,24,22,25,26]
]

export function rankedCards(bank,date,practice=false){
 return bank.map((card,q)=>{
  if(card.groups.length===6){
   if(!(practice&&date==='2026-12-26'&&!card.groups[2].length))return card
  }
  const groups=card.groups.slice()
  // Keep the five original XP bands in the feed, and preserve published scores.
  if(date<'2026-12-27'&&!(practice&&date==='2026-12-26')){
   groups.splice(2,0,[])
   return {...card,groups}
  }
  const all=groups.flat(),n=all.length
  const order=date==='2026-12-26'?edits[q].map(i=>all[i]):all
  if(order.length!==n||order.includes(undefined)||new Set(order).size!==n)throw Error('Check answer order')
  const slots=[26,19,13,8].map(p=>Math.floor(p*n/100)).concat(1)
  slots.unshift(n-slots.reduce((a,b)=>a+b))
  return {...card,groups:slots.map(k=>order.splice(0,k))}
 })
}
const original=cards.slice()
cards.splice(0,7,...rankedCards(original,day))
export const tiers=Array.from({length:6},(_,i)=>({names:cards[0].groups[i],title:['Grasscutter','Curler','Volley','Screamer','Roof Raiser','One in a Kickillion'][i],points:[10,25,35,45,70,100][i]}))
export const sheet=i=>cards[i].groups.map((names,l)=>({...tiers[l],names}))
function clean(s){return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ß/g,'ss').replace(/ø/g,'o').replace(/ł/g,'l').replace(/đ/g,'d').replace(/&/g,' and ').replace(/[’.'‐‑‒–—-]/g,' ').replace(/\s+/g,' ').trim()}
const aliases={
 'Harry Maguire':'Slabhead','Jude Bellingham':'Jude','Jordan Henderson':'Hendo','Marcus Rashford':'Rashy','Bukayo Saka':'Starboy','James Maddison':'Madders','Raheem Sterling':'Raz','Kylian Mbappé':'Kiki|Mbappe','Kevin De Bruyne':'KDB|De Bruyne','Virgil van Dijk':'VVD','Erling Haaland':'Haaland|Haland','Burnley':'Clarets|The Clarets','Brentford':'Bees|The Bees','Everton':'Toffees|The Toffees','Fulham':'Cottagers',

 "Sergio Agüero":"Kun Aguero|Kun",
 "Son Heung-min":"Son|Heung Min Son",
 "Andy Cole":"Andrew Cole",
 "Jimmy Floyd Hasselbaink":"JFH",
 "Inter Miami":"Inter|Inter Miami CF",
 "Lionel Messi":"Leo|La Pulga|Pulga|Leo Messi|LM10",
 "Lisandro Martínez":"Licha|Licha Martinez",
 "Lautaro Martínez":"Lautaro|El Toro",
 "Cristian Romero":"Cuti Romero|Cuti",
 "Julián Álvarez":"Julian Alvarez|Araña|La Araña",
 "Emiliano Martínez":"Dibu|Dibu Martinez|Emi Martinez|Damian Emiliano Martinez",
 "Cristiano Ronaldo":"CR7|Cristiano|Cristiano Ronaldo dos Santos Aveiro",
 "Zinedine Zidane":"Zizou|Zinedine Yazid Zidane",
 "Ronaldinho":"Ronaldinho Gaucho|Ronaldo de Assis Moreira",
 "Kaká":"Ricardo Izecson dos Santos Leite",
 "Roberto Carlos":"Roberto Carlos da Silva Rocha",
 "Roque Júnior":"Roque Jr|Roque Junior",
 "Gilberto Silva":"Gilberto",
 "Dida":"Nelson Dida|Nelson de Jesus Silva",
 "Denílson":"Denilson de Oliveira",
 "Cafu":"Marcos Evangelista de Morais",
 "England":"ENG|England national team",
 "Germany":"GER|Deutschland|Alemania|Allemagne",
 "Spain":"ESP|España",
 "Italy":"ITA|Italia",
 "France":"FRA",
 "Switzerland":"SUI|Schweiz|Suisse|Svizzera",
 "Poland":"POL|Polska",
 "Sweden":"SWE|Sverige",
 "Austria":"AUT|Österreich",
 "Belgium":"BEL|Belgie|Belgique",
 "Portugal":"POR",
 "Hungary":"HUN|Magyarország",
 "Russia":"RUS|Россия",
 "Romania":"ROU|ROM",
 "Ukraine":"UKR|Україна",
 "Denmark":"DEN|Danmark",
 "Scotland":"SCO",
 "Azerbaijan":"AZE|Azərbaycan|Azerbaidjan",
 "Arsenal":"Arsenal FC|Gunners|The Gunners",
 "Liverpool":"LFC",
 "Chelsea":"CFC",
 "Tottenham Hotspur":"Spurs|Tottenham|Tottenham Hotspurs|THFC",
 "West Ham United":"Hammers|West Ham|WHUFC|West Ham Utd",
 "Newcastle United":"Newcastle|Newcastle Utd|NUFC",
 "Aston Villa":"Villa|AVFC",
 "Brighton & Hove Albion":"Brighton|Brighton and Hove Albion|BHAFC",
 "Nottingham Forest":"Nottingham|Forest|Nottm Forest|Notts Forest|NFFC",
 "Wolverhampton Wanderers":"Wolves|Wolverhampton",
 "Sevilla":"Seville",
 "Napoli":"SSC Napoli",
 "Lazio":"SS Lazio",
 "Benfica":"SL Benfica|Benfica Lisbon|Sport Lisboa e Benfica",
 "Real Sociedad":"Real Sociedad de Futbol|La Real|Sociedad",
 "Feyenoord":"Feyenoord Rotterdam",
 "Galatasaray":"Galatasaray SK|Gala",
 "Celtic":"Celtic Glasgow|Glasgow Celtic",
 "Trent Alexander-Arnold":"Trent|TAA|Alexander Arnold",
 "Ben White":"Benjamin White",
 "Dele Alli":"Dele",
 "Ruben Loftus-Cheek":"RLC",
 "Luton Town":"Luton",
 "Sheffield United":"Sheffield|Sheff|Blades|The Blades|SUFC|Sheffield Utd|Sheff Utd|Sheff United",
 "Bournemouth":"AFC Bournemouth",
 "Crystal Palace":"Palace",
 "Alejandro Gómez":"Papu Gomez|Papu",
 "Mario Götze":"Goetze",
 "Benedikt Höwedes":"Hoewedes",
 "Kevin Großkreutz":"Grosskreutz",
 "Ángel Di María":"Di Maria",
 "Rodrigo De Paul":"De Paul",
 "Alexis Mac Allister":"Mac Allister|Macallister",
 "N’Golo Kanté":"Ngolo Kante",
 "Steven Nzonzi":"Steven N'Zonzi|N Zonzi|Nzonzi",

 "West Germany":"FRG|Federal Republic of Germany|Westdeutschland|BRD|W Germany",
 "Yugoslavia":"SFR Yugoslavia|Jugoslavija|YUG",
 "Ronaldo Nazário":"Fenomeno|R9|Ronaldo Fenomeno|Brazilian Ronaldo|Ronaldo Luis Nazario de Lima|Ronaldo Nazario de Lima|Ronaldo R9|O Fenomeno",
 "Rodri":"Rodrigo Hernandez|Rodrigo Hernandez Cascante|Rodri Hernandez",
 "Lothar Matthäus":"Matthaeus|Lothar Matthaeus",
 "Hristo Stoichkov":"Stoitchkov",
 "Andriy Shevchenko":"Sheva|Andrei Shevchenko|Andrij Schewtschenko",
 "RB Leipzig":"Leipzig",
 "Porto":"FC Porto",
 "Inter Milan":"Inter|Internazionale|FC Internazionale|Internazionale Milano|Inter Milano|FC Internazionale Milano",
 "Copenhagen":"FC Copenhagen|Kobenhavn|FCK|FC København|København|FC Kobenhavn",
 "Young Boys":"BSC Young Boys|Young Boys Bern|BSC Young Boys Bern|Young Boys Berne",
 "Lens":"RC Lens",
 "Royal Antwerp":"Antwerp",
 "Union Berlin":"1 FC Union Berlin",
 "Braga":"SC Braga",
 "Shakhtar Donetsk":"Shakhtar|Shakhtar Donets’k|Shakhtyor Donetsk|Шахтар Донецьк",
 "Atlético Madrid":"Atletico|Atleti|Atletico de Madrid",
 "Juninho Paulista":"Juninho|Osvaldo Giroldo Junior",
 "Júnior":"Junior|Jenilson Angelo de Souza|Jenilson Angelo de Sousa",
 "Belletti":"Juliano Belletti",
 "Rogério Ceni":"Ceni",
 "Manchester United":"Red Devils|Man United|Man Utd|Manchester Utd|Man U|MUFC|ManUtd",
 "Manchester City":"Man City|MCFC",
 "Paris Saint-Germain":"PSG|Paris Saint Germain|Paris|Paris SG|Paris St Germain",
 "Real Madrid":"Real Madrid CF",
 "Barcelona":"Barca|Barça|FC Barcelona",
 "Hamburg":"HSV|Hamburger SV",
 "Marseille":"Olympique de Marseille|OM",
 "Borussia Dortmund":"BVB|Dortmund",
 "Bayern Munich":"Bayern|Bayern München|FC Bayern München|Bayern Munchen|FC Bayern Munich|FC Bayern",
 "Red Star Belgrade":"Belgrade|Belgrad|Beograd|Zvezda|Crvena Zvezda|Red Star|Crvena Zvezda Beograd|FK Belgrade|Belgrad|Beograd|Zvezda|Crvena Zvezda|Red Star Belgrad|Црвена звезда",
 "Steaua București":"Steaua|Steaua Bucharest",
 "PSV Eindhoven":"PSV",
 "Juventus":"Juve",
 "AC Milan":"Milan",
 "Mamelodi Sundowns":"Sundowns",
 "Monterrey":"Rayados",
 "Espérance de Tunis":"ES Tunis|Esperance Tunis|Esperance",
 "Red Bull Salzburg":"Salzburg|RB Salzburg|FC Salzburg",
 "Al Hilal":"Al-Hilal",
 "André Schürrle":"Schuerrle",
 "Mesut Özil":"Oezil",
 "Thomas Müller":"Mueller",
 "Netherlands":"Holland|The Netherlands|NED|Nederland",
 "United States":"USA|US|USMNT|United States of America",
 "Saudi Arabia":"KSA",
 "Vinícius Júnior":"Vini Jr|Vinicius Jr|Vinicius|Vini",
 "Pedro Rodríguez":"Pedro",
 "Yannick Carrasco":"Ferreira Carrasco",
 "Guillermo Ochoa":"Memo Ochoa",
 "Filippo Inzaghi":"Pippo Inzaghi",
 "Dani Alves":"Daniel Alves",
 "Samuel Eto’o":"Etoo",
 "Mohamed Salah":"Mo Salah",
 "Robin van Persie":"RVP",
 "Ruud van Nistelrooy":"RVN",
 "Jack Grealish":"Jack Peter Grealish"
}
const banks=new WeakMap()
function makeBank(card,q){
const keys=new Map()

for(const [level,tier] of sheet(q).entries())for(const name of tier.names){
 const words=name.split(' ')
 const options=[name,...(aliases[name]||'').split('|'),...(card.aliases?.[name]||[])]
 if(card.kind==='Club'){
  for(const word of words)if(word.length>=4&&!/^(united|city|town|real|club|star|sporting|wanderers|athletic|albion|racing|olympic|athletico|atletico|atlético|borussia|union|boys|young|bull|dynamo|hotspur)$/i.test(word))options.push(word)
 }
 if(card.kind==='Player'){
  if(words.length>1){
   const surname=words.at(-1)
   options.push(words.length>2?words.slice(1).join(' '):'',surname+' '+words.slice(0,-1).join(' '),words[0][0]+' '+surname)
   if(surname.includes('-')&&surname!=='Heung-min')options.push(...surname.split('-').filter(w=>w.length>=4))
  }
  if(!['Heung-min','Júnior','Allister','Paul','María'].includes(words.at(-1)))options.push(words.at(-1))
  if(words.includes('van'))options.push(words.slice(1).join(' '))
  if(name.startsWith('Son '))options.push('Son')
 }

 for(const key of options)if(key){
  const normalized=clean(key)
  for(const k of new Set([normalized,normalized.replaceAll(' ','')])){
   if(!k)continue
   const conflict=keys.has(k)&&keys.get(k).name!==name
   const message=card.kind==='Player'?'Which player? Add a first name.':'Which team? Add more of the name.'
   keys.set(k,conflict?{message}:{name,level,...tier})
  }
 }

}
// A full, unique canonical name always wins over a generated alias.
for(const [level,tier] of sheet(q).entries())for(const name of tier.names){
 keys.set(clean(name),{name,level,...tier})
}
return keys
}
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
 const card=cards[q]
 if(!banks.has(card))banks.set(card,makeBank(card,q))
 const keys=banks.get(card)
 const s=clean(raw)
 if(s==='ronaldo'&&keys.has('ronaldo nazario')){
  if(keys.has('cr7'))return {message:'Which Ronaldo? Try CR7 or R9.'}
  return {...keys.get('ronaldo nazario'),confirm:true}
 }
 if(s==='cole'&&keys.has('andy cole'))return {message:'Which player? Add a first name.'}
 if(keys.has(s)){
  const match=keys.get(s)
  return match.message||clean(match.name)===s?match:{...match,confirm:true}
 }
 if(cards[q].kind==='Club'){
  const bare=s.replace(/^f ?c /,'').replace(/ f ?c$/,'')
  if(keys.has(bare))return {...keys.get(bare),confirm:true}
 }
 if(s.length<3||s.length>48||/[^a-z0-9 ]/.test(s)||['sane','haaland jr', 'kone','bale','cole palmer','keane','michael keane','manea','joe cole','andy carroll','rooney','danny ings','saha','kaka','saka','dier','messi','hazard','kane and son'].includes(s))return null
 const best=new Map()
 for(const [key,value] of keys){
 if(value.message||key.length<3||key==='cole'||key==='ronaldo')continue
 if(Math.abs(s.length-key.length)>4)continue
 if(s.length===3&&(key.length!==4||s[0]!==key[0]))continue
 const dist=distance(s,key)
 if(dist<(best.get(value.name)?.dist??Infinity))best.set(value.name,{value,dist})
 }
 const [a,b]=[...best.values()].sort((a,b)=>a.dist-b.dist)
 if(!a||a.dist>(s.length<6?1:s.length<10?2:s.length<15?3:4))return null
 if(a.dist===b?.dist)return {message:'Please add more of the name.'}
 return {...a.value,confirm:true}
}
