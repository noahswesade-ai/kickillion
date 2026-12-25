export const fallback='2026-12-25'
export let day=globalThis.kickSheet?.date||fallback
export let number=String(1+(Date.parse(day)-Date.parse('2026-12-24'))/86400000).padStart(3,'0')
export const vienna=(now=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
export function valid(sheet,date){
 if(sheet?.date!==date||!Array.isArray(sheet.cards)||sheet.cards.length!==7)return false
 const safe=s=>typeof s==='string'&&s.trim()&&!/[<>]/.test(s)
 return sheet.cards.every(c=>{
  if(!c||![c.prompt,c.note,c.kind].every(safe)||!Array.isArray(c.groups)||c.groups.length!==5)return false
  const names=c.groups.flat(),n=names.length
  const slots=[Math.floor(.30*n),Math.floor(.18*n),Math.floor(.10*n),1]
  return n>=20&&names.every(safe)&&new Set(names.map(s=>s.toLowerCase().trim())).size===n&&
   c.groups.every((g,i)=>Array.isArray(g)&&g.length===(i?slots[i-1]:n-slots.reduce((a,b)=>a+b)))&&
   Object.entries(c.aliases||{}).every(([k,v])=>names.includes(k)&&Array.isArray(v)&&v.every(safe))
 })&&new Set(sheet.cards.map(c=>c.prompt)).size===7
}
export function selectSheet(sheet){
 globalThis.kickSheet=sheet
 day=sheet.date
 number=String(1+(Date.parse(day)-Date.parse('2026-12-24'))/86400000).padStart(3,'0')
}
