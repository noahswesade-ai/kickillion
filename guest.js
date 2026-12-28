const seen='kickillion:career-invite:v1'
export function skipInvite(){
 try{localStorage.setItem(seen,'1')}catch{}
}
// Only on a fresh visit after three distinct, completed daily games.
// Ignore today's save, practice, partial runs, disabled storage and damaged records.
export function reserveInvite(storage,today){
 try{
  if(storage.getItem(seen))return false
  let days=0
  for(let i=0;i<storage.length;i++){
   const k=storage.key(i)
   const date=/^kickillion:daily:(\d{4}-\d{2}-\d{2})$/.exec(k)?.[1]
   if(!date||date<'2026-12-24'||date>=today)continue
   let entries
   try{entries=JSON.parse(storage.getItem(k))?.entries}catch{continue}
   if(Array.isArray(entries)&&entries.length===7&&entries.every(x=>x===null||(typeof x?.name==='string'&&Number.isInteger(x.level)&&x.level>=0&&x.level<=5)))days++
   if(days>=3){storage.setItem(seen,'1');return true}
  }
 }catch{}
 return false
}
