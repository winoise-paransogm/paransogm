import {strict as assert} from 'node:assert'
import {subjects} from '../content.js'
import {init,record,mix,pool,day,stats} from '../study.js'
import {validate} from '../backup.js'
const s={pet:0,stage:0,rewarded:[],correct:[],attempts:{},reviewNeeded:[],ownedOrnaments:[],equipped:[],active:{mode:'learn'}}
init(s)
assert.equal(pool(s,subjects,'course0').length,509)
assert.equal(pool(s,subjects,'wrong').length,0)
assert.equal(new Set(subjects.flatMap(u=>u.questions.map(q=>q.id))).size,1518)
for(let i=0;i<50;i++)assert.deepEqual(mix([0,1,2,3]).sort(),[0,1,2,3])
record(s,'0:0',subjects[0],false,1)
assert.equal(s.due['0:0'].at,day()+1)
for(const n of [2,4,0]){
 s.due['0:0'].at=day()
 record(s,'0:0',subjects[0],true,1)
 assert.equal(s.due['0:0']?.at,n?day()+n:undefined)
}
assert.equal(s.acorns,1)
assert.equal(stats(s,subjects)[0].ok,0)
for(let i=1;i<12;i++)record(s,Math.floor(i/3)+':'+i%3,subjects[Math.floor(i/3)],true,0)
assert.equal(s.daily.claimed.length,3)
assert.equal(s.acorns,37)
const raw={active:0,friends:[s,null,null]}
const restored=validate(JSON.parse(JSON.stringify(raw)),subjects).friends[0]
for(const k of ['acorns','stars','correct','due','log','daily'])assert.deepEqual(restored[k],s[k])
assert.equal(restored.active,null)
for(const extra of [{food:-2},{stage:6},{correct:['500:9']},{due:{x:{at:1,step:0}}},{equipped:[13]},{pet:1}])
 assert.throws(()=>validate({...raw,friends:[{...s,...extra},null,null]},subjects))
console.log('Study pools, IDs, review intervals, daily limits, first attempts, import validation passed')
