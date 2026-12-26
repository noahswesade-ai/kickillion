export const xpAt=l=>(l-1)*(125+5*(l-2))
export function level(x){let l=1;while(l<100&&x>=xpAt(l+1))l++;return l}
export function numberLevel(n){
 if(n>=45&&n<=49)return 1
 if(n>=50)return 11-Math.floor(n/10)
 const band=[35,25,16,12].findIndex(x=>n>=x)
 return band>=0?7+band:[0,12,11,11,11,11,11,15,12,14,15,13][n]
}
export function shirtsAt(l){
 const ns=Array.from({length:99},(_,i)=>i+1).filter(n=>numberLevel(n)===l)
 return ns.length>2&&ns.at(-1)-ns[0]===ns.length-1?'#'+ns[0]+'–'+ns.at(-1):ns.map(n=>'#'+n).join(' ')
}
export const title=l=>['Sunday League','Academy Prospect','Wonderkid','First Team Debut','Regular Starter','Club Favourite','Team Captain','National Hero','World Class',"Ballon d’Or Contender",'Footballing Icon','Living Legend','The GOAT'][[5,10,15,20,30,40,50,60,70,80,90,99,100].findIndex(x=>l<=x)]
export const rarity=['Common','Uncommon','Rare','Epic','Legendary','Mythic','Achievement']
export const colors=['#dce4ec','#64ec98','#57caff','#ca96ff','#ffad54','#ff667d','#ffdc59']
const palettes=['df1425 fff4d9','154cdd 65e9ff','167559 b7ff58','6424be f687ff','151b37 ffd765','ff6326 4c162d','00889a e6ffcf','a70650 ffbab3','324761 c1e8ff','342090 21ffdb','4d1434 ffaa39','063450 7ee3ca','52279d ffd2ac','006456 e7c778','a52437 86e3ff','254a7b ff899b','602684 f95776','133951 ffda89','68291f ffc47b','381050 fff0ac']
const themes='Home Coast Forest Orchid Midnight Ember Lagoon Cherry Glacier Voltage Solar Tide Dream Alpine Comet Dusk Nova Orbit Phoenix Zenith'.split(' ')
const shapes={kit:['Classic','Stripes','Hoops','Sash','Checks','Split','Chevron','Pinstripe','Diamond','Eclipse'],hair:['Crop','Fade','Quiff','Curls','Mohawk','Braids','High top','Mullet','Twin peaks','Crest'],boots:['Leather','Flash','Pace','Sprint','Claw','Bolt','Wing','Turbo','Flare','Apex']}
export const items=[]
for(let i=0;i<200;i++){
 const l=1+(i>>1),vip=!!(i%2),k=['kit','boots','hair'][i%3],j=Math.floor(i/3)
 const style=(j+Math.floor(j/10)*3)%10,idx=items.filter(a=>a[0]===k).length
 const palette=(Math.floor(j/10)*3+style*2+(vip?4:0))%20
 let [base,trim]=palettes[palette].split(' ')
 if(k==='hair'&&j<5)base=['291b24','3e251e','a14c2b','352444','7624b0'][j]
 if(i===1)base='f5f4e3'
 const rank=Math.min(5,Math.floor(l/20)+(vip?1:0))
 items.push([k,idx,l,themes[palette]+' '+shapes[k][style],base,rank,vip,style,trim])
}
items.push(['hair',98,1,'Academy cut','221920',0,false,1,'ab7752'],['boots',98,1,'Academy boots','151829',0,false,0,'dddddd'])
items.push(['hair',99,1,'Golden crest','ffbb00',6,false,9,'fff379'])
export const findItem=(k,i)=>items.find(a=>a[0]===k&&a[1]===i)||items.find(a=>a[0]===k)
export const paint=(k,i)=>parseInt(findItem(k,i)[4],16)
export const owned=(a,l,p,h)=>a[5]===6?h>=5:a[2]<=l&&(!a[6]||p)
export const motif=(s,x,y)=>[false,x%4<2,y%4<2,Math.abs(x+y-15)<3,(x>>2)%2!==(y>>2)%2,x<8,Math.abs(y-4-Math.abs(x-7.5))<2,x%3===0,Math.abs(x-7.5)+Math.abs(y-7.5)%8<5,(x-8)**2+(y-8)**2<32][s]
