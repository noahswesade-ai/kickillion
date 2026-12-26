import {items,numberLevel} from '../career.js'
import {valid} from '../daily.js'
import fs from 'node:fs'
const ids=items.map(([k,i,l,name,,r,v])=>[k+':'+i,name,r===6?101:l,!!v])
for(let n=1;n<=99;n++)ids.push(['num:'+n,'Jersey '+n,numberLevel(n),false])
const q=s=>"'"+s.replaceAll("'","''")+"'"
let sql=fs.readFileSync('supabase/base.sql','utf8')+'insert into kick.items values\n'+ids.map(([id,n,l,p])=>'('+[q(id),q(n),l,p]+')').join(',\n')+' on conflict(id) do update set title=excluded.title,min_level=excluded.min_level,premium=excluded.premium;\n'
for(const file of fs.readdirSync('docs').filter(f=>/^\d{4}-\d\d-\d\d\.json$/.test(f))){
 const s=JSON.parse(fs.readFileSync('docs/'+file))
 if(!valid(s,file.slice(0,10)))throw Error(file)
 sql+='insert into kick.sheets values('+q(s.date)+','+q(JSON.stringify(s.cards.map(({groups})=>({groups}))))+') on conflict do nothing;\n'
}
fs.writeFileSync('supabase/setup.sql',sql+'commit;\n')
