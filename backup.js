// Never interpolate imported text or restore an untrusted active screen.
export function validate(raw,units){
 const check=x=>{if(!x)throw Error('invalid backup')}
 const num=(n,max=1000000000)=>{check(Number.isSafeInteger(n)&&n>=0&&n<=max);return n}
 const arr=(a,fn)=>{check(Array.isArray(a));return [...new Set(a.map(fn))]}
 const id=x=>{check(typeof x==='string'&&/^\d+:\d+$/.test(x));const [u,i]=x.split(':');check(units[u]?.questions[i]);return x}
 check(Array.isArray(raw.friends)&&raw.friends.length===3)
 const r={active:num(raw.active,2),friends:raw.friends.map((f,i)=>{
  if(f===null)return null
  check(f.pet===i)
  const o={pet:i,stage:num(f.stage,5),active:null,attempts:{},log:{},due:{},v3:true,legacyReady:!!f.legacyReady}
  for(const k of ['fed','stageFed','food','xp','acorns','stars','bond','sprintCredit'])o[k]=num(f[k]??0)
  for(const k of ['correct','reviewNeeded','reviewProgress','hinted'])o[k]=arr(f[k]??[],id)
  o.rewarded=arr(f.rewarded,x=>num(x,units.length-1))
  for(const k of ['equipped','ownedOrnaments'])o[k]=arr(f[k],x=>num(x,11))
  o.skins=arr(f.skins??[],x=>num(x,5));o.skin=o.skins.includes(f.skin)?f.skin:-1
  for(const [k,e] of Object.entries(f.log??{}))o.log[id(k)]={first:num(e.first,1),total:num(e.total),miss:num(e.miss),...(e.lastWrong!=null?{lastWrong:num(e.lastWrong,3)}:{})}
  for(const [k,e] of Object.entries(f.due??{}))o.due[id(k)]={at:num(e.at),step:num(e.step,2)}
  const d=f.daily
  if(d)o.daily={date:num(d.date),done:arr(d.done,id),reviews:arr(d.reviews,id),subjects:arr(d.subjects,x=>{check(units.some(u=>u.name===x));return x}),run:num(d.run),best:num(d.best),hard:num(d.hard),claimed:arr(d.claimed,x=>num(x,4)),played:!!d.played}
  return o
 })}
 check(r.friends[r.active]);return r
}
