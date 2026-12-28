import test from 'node:test'
import assert from 'node:assert/strict'
import {reserveInvite} from './guest.js'
test('return invite requires three previous completed dates and only shows once',()=>{
 const map=new Map(),storage={get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}
 const eligible=()=>reserveInvite(storage,'2026-12-28')
 const save=(n,count)=>map.set('kickillion:daily:2026-12-'+n,JSON.stringify({entries:Array(count).fill({name:'Test',level:2})}))
 assert.equal(eligible(),false)
 save(28,7);save(24,7);save(25,7);save(26,6);map.set('kickillion:daily:2026-12-27','bad')
 assert.equal(eligible(),false)
 save(26,7);assert.equal(eligible(),true);assert.equal(eligible(),false)
 assert.equal(reserveInvite(null,'2026-12-28'),false)
})
