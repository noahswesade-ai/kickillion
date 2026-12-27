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
