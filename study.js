export const targets=[6,24,60,120,210]
export const names=['통합과학','통합사회','한국사']
export const levels=['기초','기본','심화','도전']
export const day=()=>Math.floor((Date.now()+32400000)/86400000)
export function mix(list){
 const a=[...list]
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export function init(s){
 s.acorns??=s.correct.length
 s.stars??=0;s.bond??=0;s.log??={};s.due??={};s.skins??=[];s.skin??=-1
 if(s.daily?.date!==day())s.daily={played:false,date:day(),done:[],subjects:[],reviews:[],hard:0,run:0,best:0,claimed:[]}
}
export function missions(s){
 const d=s.daily
 return [['서로 다른 문제 10개',d.done.length,10,10,0],['세 과목 골고루',d.subjects.length,3,15,0],['오답·예약 복습',d.reviews.length,5,20,0],['첫 시도 연속 정답',d.best,5,0,1],['도전 문제 해결',d.hard,3,0,1]]
}
export function record(s,id,unit,right,choice){
 init(s)
 const d=s.daily,entry=s.log[id]??={total:0,first:0,miss:0}
 const first=!entry.total, unique=!d.done.includes(id)
 if(first)entry.first=+right
 entry.total++
 if(!right){
  d.run=0;entry.miss++;entry.lastWrong=choice;s.due[id]={at:day()+1,step:0}
  return ''
 }
 const due=s.due[id],scheduled=due&&due.at<=day()
 if(scheduled){
  if(due.step>=2)delete s.due[id]
  else {due.at=day()+[2,4][due.step];due.step++}
 }
 if(!unique)return ''
 d.done.push(id);if(!d.subjects.includes(unit.name))d.subjects.push(unit.name)
 if(unit.level===3)d.hard++
 if(scheduled||s.active.mode==='mistakes')d.reviews.push(id)
 if(!s.attempts[id])d.run++
 d.best=Math.max(d.best,d.run)
 s.acorns++
 let message='도토리 +1'
 for(const [i,[label,n,max,a,b]] of missions(s).entries()){
  if(n<max||d.claimed.includes(i))continue
  d.claimed.push(i);s.acorns+=a;s.stars+=b;message+=' · '+label+' 달성! '+(a?'도토리 +'+a:'별조각 +'+b)
 }
 if([3,5,10].includes(d.run))message+=' · '+d.run+'연속 정답!'
 return message
}
export function pool(s,units,filter){
 const rows=[]
 units.forEach((u,index)=>u.questions.forEach((_,i)=>{
  const id=index+':'+i, due=s.due[id]?.at<=day(),mistake=s.reviewNeeded.includes(id)
  if(filter==='wrong'&&!mistake&&!due)return
  if(filter.startsWith('level')&&u.level!==Number(filter.slice(5)))return
  if(filter.startsWith('course')&&u.name!==names[+filter.slice(6)])return
  rows.push({id,rank:due?0:mistake?1:!s.correct.includes(id)?2:3})
 }))
 return mix(rows).sort((a,b)=>a.rank-b.rank).map(r=>r.id)
}
export function stats(s,units){
 return names.map(name=>{
  let n=0,ok=0,done=0;const weak=[]
  units.forEach((u,index)=>{
   if(u.name!==name)return
   let bad=0
   u.questions.forEach((_,i)=>{
    const id=index+':'+i,e=s.log[id]
    if(e){n++;ok+=e.first}
    if(s.correct.includes(id))done++
    if(s.reviewNeeded.includes(id)||s.due[id])bad++
   })
   if(bad)weak.push({index,bad})
  })
  return {name,n,ok,done,weak:weak.sort((a,b)=>b.bad-a.bad)}
 })
}
