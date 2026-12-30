import test from 'node:test'
import assert from 'node:assert/strict'
let n=0
async function simulate(search='',hash='',choice='yes',hostname='kickillion.io'){
 globalThis.location={protocol:'https:',hostname,search,hash}
 globalThis.localStorage={getItem:()=>choice}
 globalThis.window={dataLayer:[]}
 let tags=0
 globalThis.document={createElement:()=>({}),head:{appendChild:()=>tags++}}
 const {trackDaily}=await import('./analytics.js?test='+n++)
 for(const event of ['daily_start','daily_complete','email'])trackDaily(event,'004')
 return [tags,window.dataLayer.filter(x=>x[0]==='event').map(x=>[...x])]
}
test('consented direct and social sessions send only the two daily events',async()=>{
 for(const query of ['','?utm_source=instagram&utm_medium=social&utm_campaign=w01&utm_content=d1b']){
  assert.deepEqual(await simulate(query),[1,['daily_start','daily_complete'].map(e=>['event',e,{send_to:'G-Z3DQWNQJQY',edition:'004'}])])
 }
})
test('reject account, malformed, non-production and declined sessions',async()=>{
 for(const args of [['?code=secret'],['?utm_source=x&token=y'],['?utm_source=a&utm_source=b'],['?utm_source=a%40b'],['','#access_token=a'],['','','no'],['','','yes','localhost']])assert.deepEqual(await simulate(...args),[0,[]])
})
test('Instagram bio campaign only, after consent, once per landing',async()=>{
 const q='?utm_source=instagram&utm_medium=social&utm_campaign=instagram_bio'
 const [,events]=await simulate(q)
 assert.deepEqual(events.filter(e=>e[1]==='instagram_bio_click'),[
  ['event','instagram_bio_click',{send_to:'G-Z3DQWNQJQY',link_path:'/ig'}]])
 assert.deepEqual(await simulate(q,'','no'),[0,[]])
 for(const type of ['reload','back_forward']){
  const original=globalThis.performance
  try{
   globalThis.performance={getEntriesByType:()=>[{type}]}
   assert.equal((await simulate(q))[1].length,2)
  }finally{globalThis.performance=original}
 }
})
test('each live bio redirect emits only its own event',async()=>{
 const {readFileSync}=await import('node:fs')
 for(const [path,source] of [['ig','instagram'],['tt','tiktok'],['yt','youtube']]){
  const html=readFileSync('docs/'+path+'/index.html','utf8')
  const q=html.split("location.replace('/")[1].split("'")[0]
  assert.equal(q,'?utm_source='+source+'&utm_medium=social&utm_campaign='+source+'_bio')
  const [,events]=await simulate(q)
  assert.deepEqual(events.filter(e=>e[1].endsWith('_bio_click')),[
   ['event',source+'_bio_click',{send_to:'G-Z3DQWNQJQY',link_path:'/'+path}]])
  assert.deepEqual(await simulate(q,'','no'),[0,[]])
 }
})
test('returning daily play deduplicates editions, tracks gaps and exact day 1 and 7',async()=>{
 await simulate()
 const db=new Map([['kick:analytics:v2','yes']])
 globalThis.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 window.dataLayer=[]
 for(const edition of ['007','007','008','009','012','014','014']){
  const a=await import('./analytics.js?test='+n++)
  a.trackDaily('daily_start',edition)
 }
 const events=window.dataLayer.filter(x=>x[0]==='event')
 assert.deepEqual(events.filter(x=>x[1]==='return_play').map(x=>[x[2].days_since_play,x[2].play_streak]),[[1,2],[1,3],[3,1],[2,1]])
 for(const e of ['day_1_return','day_7_return','three_day_streak'])assert.equal(events.filter(x=>x[1]===e).length,1)
})
test('only changed nondefault items, no identifiers, declined sessions stay silent',async()=>{
 for(const consent of ['yes','no']){
  await simulate('','',consent)
  window.dataLayer=[]
  const a=await import('./analytics.js?test='+n++)
  const base={num:47,kit:0,hair:98,boots:98,name:'RAREALDO'},next={...base,num:9,name:'PRIVATE'}
  a.changed(base,next,base);a.changed(next,next,base);a.changed(next,{...next,num:47},base)
  a.verified({email_confirmed_at:'2026-12-24T00:00:00Z',last_sign_in_at:'2026-12-24T00:00:01Z'})
  a.verified({email_confirmed_at:'2026-12-24T00:00:00Z',last_sign_in_at:'2026-12-25T00:00:01Z'})
  a.shared('card');a.shared('cancelled');a.action('purchase')
  assert.deepEqual(window.dataLayer.filter(x=>x[0]==='event').map(x=>x[1]),consent==='yes'?['name_change','customize_player','sign_up','login','share']:[])
  assert.ok(!JSON.stringify(window.dataLayer).includes('PRIVATE'))
 }
})
