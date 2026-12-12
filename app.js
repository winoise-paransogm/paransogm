import {pets,subjects,questionsFor} from './content.js';
import {playQuizSound} from './quiz-sounds.js';
import {animateFriend,ornamentReaction,warmFriend} from './play-motion.js';

import {enqueue,mountCloud} from './cloud.js';
import {validate} from "./backup.js";
import {init,record,stats,missions,targets,pool,names,levels,day,mix} from './study.js';
const key='lion-grow-v2';
const root=document.querySelector('#app');
const goals=targets;
const formerDecorationMilestones=[3,8,15,24,36,51];
const ornamentPrices=[2,3,4,5,6,8,3,4,5,6,7,9];
const positionFor=id=>id%6;
const foodArt=(pet)=>`<img class="food-icon" src="./props/food-${pet}.webp" alt="${pets[pet].food}">`;
const toyArt=pet=>`<img class="toy-icon" src="./props/${['cone','bell','leaf'][pet]}.webp" alt="">`;
// Positions refer to the whole habitat; images and touch targets share the same box.
// User-authored positions: never reflow or group these independently placed ornaments.
const decorLayout=[[{"x":3.7,"y":0.2,"w":22.2,"h":24.8,"z":20,"visible":true},{"x":73.2,"y":49.2,"w":12.5,"h":18.2,"z":20,"visible":true},{"x":60.6,"y":71.6,"w":17.9,"h":28.4,"z":20,"visible":true},{"x":-1.1,"y":40.5,"w":12.4,"h":27.9,"z":20,"visible":true},{"x":71.8,"y":0.9,"w":12.5,"h":21.5,"z":20,"visible":true},{"x":40.4,"y":79.7,"w":19.8,"h":17.8,"z":5,"visible":true},{"x":79.5,"y":68.7,"w":15.5,"h":31.3,"z":20,"visible":true},{"x":26.8,"y":71.6,"w":12.2,"h":28.4,"z":20,"visible":true},{"x":86.1,"y":43.1,"w":13.7,"h":21.7,"z":20,"visible":true},{"x":11.3,"y":26.8,"w":12.9,"h":21.8,"z":20,"visible":true},{"x":0.4,"y":71.3,"w":25.4,"h":23.9,"z":5,"visible":true},{"x":85.4,"y":2.8,"w":14.5,"h":20.0,"z":20,"visible":true}],[{"x":2.1,"y":0.0,"w":23.5,"h":30.1,"z":20,"visible":true},{"x":15.8,"y":74.1,"w":16.8,"h":17.1,"z":20,"visible":true},{"x":25.3,"y":25.8,"w":26.7,"h":34.4,"z":5,"visible":true},{"x":89.4,"y":39.6,"w":11.5,"h":20.7,"z":20,"visible":true},{"x":61.8,"y":1.4,"w":27.0,"h":42.1,"z":5,"visible":true},{"x":33.5,"y":73.8,"w":25.9,"h":23.9,"z":5,"visible":true},{"x":13.0,"y":42.9,"w":11.7,"h":21.0,"z":20,"visible":true},{"x":0.2,"y":69.5,"w":15.2,"h":28.9,"z":20,"visible":true},{"x":60.7,"y":72.6,"w":20.9,"h":27.4,"z":20,"visible":true},{"x":76.1,"y":45.3,"w":13.3,"h":22.8,"z":20,"visible":true},{"x":0.0,"y":46.7,"w":11.9,"h":20.8,"z":20,"visible":true},{"x":82.5,"y":70.8,"w":17.3,"h":29.2,"z":20,"visible":true}],[{"x":61.5,"y":72.0,"w":21.3,"h":28.0,"z":20,"visible":true},{"x":88.3,"y":45.8,"w":12.5,"h":20.2,"z":20,"visible":true},{"x":12.8,"y":51.1,"w":15.2,"h":20.3,"z":20,"visible":true},{"x":-0.8,"y":67.7,"w":15.6,"h":32.3,"z":20,"visible":true},{"x":0.1,"y":0.7,"w":27.0,"h":41.2,"z":20,"visible":true},{"x":29.6,"y":67.8,"w":16.5,"h":17.7,"z":5,"visible":true},{"x":76.3,"y":39.3,"w":11.5,"h":24.5,"z":20,"visible":true},{"x":76.2,"y":0.1,"w":22.7,"h":37.5,"z":20,"visible":true},{"x":47.1,"y":73.8,"w":13.5,"h":25.5,"z":20,"visible":true},{"x":14.5,"y":73.9,"w":14.1,"h":20.3,"z":20,"visible":true},{"x":83.9,"y":68.1,"w":16.0,"h":31.8,"z":20,"visible":true},{"x":0.2,"y":44.6,"w":12.0,"h":19.7,"z":20,"visible":true}]];
function placement(pet,slot){const {x,y,w,h,z}=decorLayout[pet][slot];return `--prop-x:${x}%;--prop-y:${y}%;--prop-w:${w}%;--prop-h:${h}%;--prop-z:${z===20?3:1};`;}
const sets=[
  ['태양 왕관의 광채','왕실 황금 보물함','황금 장미 화분','태양석 오벨리스크','황금 반딧불 성좌','태양 수호 인장','해바라기 해시계','황금 모래시계','호박빛 분수','금빛 풍경','태양석 다리','벌집 등불'],
  ['달빛 초승달','달연꽃 연못','달꽃 정원 아치','유리 달등','은하 별자리','달의 물결 문양','은빛 초승달 하프','달빛 망원경','클로버 찻잔 세트','자수정 분수','버섯 회전목마','초롱꽃 오르골'],
  ['노을 불씨','노을 화로','붉은 여우 문','호박빛 등롱','춤추는 여우불','불꽃 마름모 인장','단풍 바람개비','붉은 잎 연','비취 향로','감 바구니','여우 탈 장식','구리 종 아치'],
];
const items=sets[0];
const themeName=['햇살 숲','달빛 정원','노을 숲'];
const physicalOrnaments=[
  ['royal-chest','golden-roses','emerald-obelisk'],
  ['lotus-pond','wisteria-arch','moon-lantern'],
  ['copper-brazier','maple-gate','amber-lantern'],
];
function glyph(pet,slot){
  const prop=physicalOrnaments[pet][slot-1]??`collection-${pet}-${slot}`;
  return `<img class="gear-art forest-prop" src="./ornaments/${prop}.webp" alt="" aria-hidden="true">`;
}
function scenery(pet,equipped,interactive=false,activeSlot=null){
  const ids=worn({pet,equipped});
  return ids.length?`<div class="forest-set gear-${pet}" ${interactive?'':'aria-hidden="true"'}>${ids.map(slot=>`<div style="${placement(pet,slot)}" class="forest-piece placed-ornament ornament-${slot} forest-slot-${positionFor(slot,pet)} ${slot>=6?'new-ornament':''} ${activeSlot===slot?'ornament-active':''}">${glyph(pet,slot)}${interactive?`<button class="ornament-touch" type="button" data-action="play-ornament:${slot}" aria-label="${sets[pet][slot]} 반응 보기"></button>`:''}</div>`).join('')}</div>`:'';
}
const worn=s=>{
  const ids=Array.isArray(s.equipped)?s.equipped:Number.isInteger(s.equipped)?[s.equipped]:[];
  return [...new Set(ids.filter(id=>Number.isInteger(id)&&id>=0&&id<12))];
};
const fresh=pet=>({pet,xp:0,food:0,fed:0,stage:0,stageFed:0,correct:[],hinted:[],rewarded:[],attempts:{},reviewNeeded:[],reviewProgress:[],active:null,equipped:[],ownedOrnaments:[]});
let damaged=false,recovering=false
function read(k){
 let raw
 try{raw=localStorage.getItem(k)}catch{return null}
 try{return JSON.parse(raw)}catch{if(k===key)damaged=true;return null}
}
let roster=read(key), revision=roster?.revision??null, conflict=false;
const eligible=s=>s.stage<5&&(s.correct.length>=targets[s.stage]||s.legacyReady)&&s.stageFed>0;
function prepare(s){
 init(s);
 if(!s.v3){s.legacyReady=!!(s.stageFed&&s.stage<5&&s.xp>=[75,90,105,120,140][s.stage]);s.v3=true}
}

if(roster&&!Array.isArray(roster.friends))damaged=true;
if(!Array.isArray(roster?.friends)){
  roster={active:null,friends:[null,null,null]};
  const old=read('lion-grow-v1');
  if(pets[old?.pet]&&Array.isArray(old.correct)){
    roster.active=old.pet;
    roster.friends[old.pet]={...fresh(old.pet),...old,stage:old.evolved?1:0,xp:old.evolved?0:old.xp,stageFed:old.evolved?0:old.fed,ownedOrnaments:null,legacyDecorations:Math.min(items.length,Math.floor(old.correct.length/3))};
  }
}
for(const friend of roster.friends){
  if(!friend||Array.isArray(friend.ownedOrnaments)) continue;
  const previousCount=Math.max(friend.legacyDecorations??Math.floor(friend.correct.length/3),
    formerDecorationMilestones.filter(goal=>friend.correct.length>=goal).length);
  friend.ownedOrnaments=ornamentPrices.map((_,i)=>i).filter(i=>i<Math.min(6,previousCount)||worn(friend).includes(i));
}
// Add new learning fields without resetting existing progress or decoration placement.
for(const friend of roster.friends){
  if(!friend) continue;
  prepare(friend);friend.attempts ??= {};
  friend.reviewNeeded ??= [];
  friend.reviewProgress ??= [];
  if(friend.active){
    const a=friend.active, unit=subjects[a.subject];
    if(!unit||!unit.questions[a.question]) friend.active=null;
    else {
      a.mode ??= friend.rewarded.includes(a.subject)?'review':'learn';
      a.queue ??= unit.questions.map((_,i)=>i);
      a.solved ??= [];
    }
  }
}
let state=roster.friends[roster.active]??null;
let page=state?.active?'quiz':state?'home':'choose';
let pick=0,reset=false,selected=state?.active?.selected??null,feedback=state?.active?.feedback??null,motion=false,storageError=false,feedTimer;
let subject=state?.active?.subject??0,question=state?.active?.question??0;
if(typeof window!=='undefined'&&window.history?.state?.forestQuiz&&state){
  const savedPage=window.history.state.page;
  if(['home','subjects','wardrobe','setup','journal'].includes(savedPage)) page=savedPage;
}
function save(){
  if(damaged){storageError=true;return}
  try{
    if((!recovering&&(read(key)?.revision??null)!==revision)||damaged){conflict=true;return}
    const next=Date.now()+'-'+Math.random();
    localStorage.setItem(key,JSON.stringify({...roster,revision:next}));revision=next;storageError=false;enqueue(roster)
  }
  catch{storageError=true}
}
function persistQuiz(){
  if(page==='quiz'&&state.active){
    Object.assign(state.active,{subject,question,selected,feedback});
  }
  save();
}
function jump(id){
 [subject,question]=id.split(':').map(Number);
 const a=state.active;
 Object.assign(a,{subject,question,order:mix([0,1,2,3]),selected:null,feedback:null});
 state.attempts[id]=0;selected=feedback=null;page='quiz';persistQuiz()
}
let filter='all',length=10;
function sprint(type,count){
 const ids=pool(state,subjects,type)
 if(!ids.length)return;
 state.active={mode:type==='wrong'?'mistakes':'sprint',ids:ids.slice(0,count||ids.length),endless:!count,filter:type,cursor:0,solved:[],queue:[],hits:0,earned:0}
 jump(ids[0])
}
function beginQuiz(index,mode='learn',queue=null){
  subject=index;
  const unit=subjects[index];
  if(!unit) return;
  if(mode==='learn'&&state.rewarded.includes(index)) mode='review';
  const first=mode==='learn'?unit.questions.findIndex((_,i)=>!state.correct.includes(`${index}:${i}`)):0;
  question=queue?.[0]??Math.max(0,first);
  selected=null;feedback=null;page='quiz';
  state.active={subject,question,mode,queue:queue??unit.questions.map((_,i)=>i),solved:[]};
  const a=state.active;
 if(!queue&&mode==='learn')a.queue=a.queue.filter(i=>!state.correct.includes(index+':'+i));
 if(!a.queue.length)a.queue=[0,1,2];
 a.queue=mix(a.queue);jump(index+':'+a.queue[0])
}
function resumeQuiz(){
  if(!state.active) return;
  ({subject,question}=state.active);
  selected=state.active.selected??null;feedback=state.active.feedback??null;page='quiz';
}
function leaveQuiz(){
  const a=state.active;
  if(page==='quiz'&&feedback?.type==='right'&&a&&(a.ids?!a.endless&&a.cursor===a.ids.length-1:question===a.queue.at(-1))) state.active=null;
}
const forms=[
  ['아기 사자','장난꾸러기 사자','잎갈기 사자','꽃갈기 순찰자','햇살 도약 사자','태양 숲 수호자'],
  ['아기 토끼','귀쫑긋 토끼','바람귀 토끼','초승달 길잡이','별구름 토끼','달빛 정원 수호자'],
  ['아기 여우','꼬리춤 여우','쌍꼬리 길잡이','단풍 세꼬리','불꽃 네꼬리','노을 다섯꼬리 수호자'],
];
const stageName=(pet,stage)=>forms[pets.indexOf(pet)][stage];
const formNotes=[
  ['앞발을 낮추고 금방이라도 뛰놀 것 같아요.','한쪽 앞발을 들고 잎처럼 굽은 갈기를 펼쳤어요.','고개를 돌리자 꽃잎 갈기가 활짝 보여요.','햇살 무늬를 드러내며 힘차게 뛰어올라요.','왕관처럼 펼쳐진 갈기와 든든한 가슴이 숲을 지켜요.'],
  ['뒷발로 서서 작은 앞발을 모았어요.','바람에 귀를 날리며 가볍게 뛰어올라요.','초승달처럼 휜 귀를 세우고 옆으로 돌아봤어요.','작은 별처럼 폭신한 털을 펼치고 떠올라요.','길게 휘어진 귀와 진주빛 털 망토가 달빛을 닮았어요.'],
  ['꼬리를 높이 들고 고개를 갸웃해요.','두 꼬리를 휘날리며 뒤를 돌아봐요.','세 꼬리가 단풍 부채처럼 펼쳐졌어요.','불꽃 모양의 네 꼬리와 함께 뛰어올라요.','다섯 꼬리와 흰 얼굴 무늬가 노을 속에서 빛나요.'],
];
const button = (label,action,kind='primary',off=false) =>
  `<button type="button" class="${kind}" data-action="${action}" ${off?'disabled':''}>${label}</button>`;
function picture(id,stage){
  return `pet-${id}-stage-${stage}.webp`;
}
function art(id,stage,pose="idle"){
  return `<div class="pet pet-${id} mature-pet pose-${pose} stage-${stage}" role="img" aria-label="${stageName(pets[id],stage)}"><img class="friend-image" src="${picture(id,stage)}" alt="">${pose==='reveal'?`<img class="friend-image before-evolution" src="${picture(id,stage-1)}" alt="">`:''}</div>`;
}
const intro = (label,title,desc='') => `<div class="intro"><span class="eyebrow">${label}</span><h1 tabindex="-1">${title}</h1>${desc?`<p>${desc}</p>`:''}</div>`;

const playthings = [
  ['🌰 솔방울 굴리기','🌰','사자가 굴러온 솔방울에 앞발을 톡 올렸어요!'],
  ['🔔 달빛 방울 흔들기','🔔','토끼가 방울 소리에 맞춰 통통 뛰어요!'],
  ['🍁 낙엽 날리기','🍁','여우가 날아오는 낙엽을 꼬리 곁으로 받아요!'],
];
let openSubject=null;
let playing=false, playAction=null, playSlot=null;

const burst=(count=22)=>`<span class="burst" aria-hidden="true">${Array.from({length:count},(_,i)=>{const a=i/count*Math.PI*2+(i%2?.18:0),d=62+(i*37%58),size=7+(i%3)*2;return `<i style="--x:${Math.round(Math.cos(a)*d)}px;--y:${Math.round(Math.sin(a)*d*.8-14)}px;--g:${34+(i*13%26)}px;--s:${size}px;--c:${['#ffe69b','#ffb86c','#9be3b0','#ffd1e0','#b9c8ff'][i%5]};--t:${(i%5)*35}ms"></i>`}).join('')}</span>`;
const themes=['반딧불이 숲','별똥별 정원','벚꽃 산책로','첫눈 내린 숲','무지개 골짜기','황금빛 축제']
function climate(){
 const h=new Date().getHours()
 return h<6||h>=20?'night':h<10?'dawn':h>=17?'sunset':'day'
}
function atmosphere(){
 const i=state.skin
 return '<div aria-hidden="true" class="season '+climate()+' theme'+i+'">'+(i<0?'':Array.from({length:i===4?1:16},(_,k)=>'<i style="left:'+((k*37+7)%96)+'%;top:'+((k*13+9)%91)+'%;animation-delay:-'+k*.73+'s">'+['✦','☄','🌸','❄','🌈','✧'][i]+'</i>').join(''))+'</div>'
}
function titleFor(){
 return roster.friends.filter(s=>s?.stage===5).length===3?'숲의 지배자':state.correct.length>=1000?'숲의 현자':state.correct.length>=500?'지식의 수호자':state.correct.length>=100?'성실한 탐험가':state.correct.length?'숲의 새내기':'첫 발걸음'
}
function dashboard(){
 const n=new Set([...state.reviewNeeded,...Object.keys(state.due).filter(id=>state.due[id].at<=day())]).size
 return `<div class="dash"><div class="wallet"><b>${titleFor()}</b><span>♥ ${state.bond}　🌰 ${state.acorns}　✦ ${state.stars}</span></div>
 ${state.active?button('이어서 풀기','resume'):button('바로 풀기 · 10문제','quick')}
 <div class="duo">${button('연속 풀이','setup','secondary')}${button('오답·복습 '+n,'mistakes','secondary',!n)}</div>
 ${button('오늘의 미션 '+state.daily.claimed.length+'/5　·　학습 기록  ›','journal','trail')}</div>`
}
function settings(){
 return `<section class="panel study">${intro('나만의 코스','어떻게 풀까요?','복습할 문제와 처음 보는 문제를 먼저 골라요.')}
 <h2>문제 수</h2><div class="chips">${[5,10,20,0].map(n=>button(n?n+'개':'무한','size:'+n,length===n?'primary':'secondary')).join('')}</div>
 <h2>범위</h2><div class="chips">${['전 과목',...names,...levels].map((label,i)=>{
 const code=i===0?'all':i<4?'course'+(i-1):'level'+(i-4)
 return button(label,'filter:'+code,filter===code?'primary':'secondary')}).join('')}</div>
 <div class="actions">${button('시작하기','begin')}${button('숲으로','home','secondary')}</div></section>`
}
function journal(){
 const rows=stats(state,subjects)
 return `<section class="panel study">${intro('나의 학습 기록',titleFor(),'오늘 해결 '+state.daily.done.length+'문제 · 최고 '+state.daily.best+'연속 정답')}
 <h2>오늘의 미션</h2><small>한국 시간 자정에 갱신 · 보상 자동 지급</small>
 ${missions(state).map(([label,n,m,a,b])=>`<div class="line"><span>${label} <small>${a?'🌰 '+a:'✦ '+b}</small></span><b>${n>=m?'✓ 완료':n+' / '+m}</b></div>`).join('')}
 <h2>과목별 첫 시도 정답률</h2><small>업데이트 이후 첫 답변 기준 · 해결 수는 이전 기록 포함</small>
 ${rows.map(r=>`<div class="line"><b>${r.name}</b><span>${r.done}문제 해결 · ${r.n?Math.round(100*r.ok/r.n)+'% ('+r.ok+'/'+r.n+')':'기록 없음'}</span></div>
 ${r.weak.slice(0,2).map(w=>button(subjects[w.index].unit+' · 복습 '+w.bad,'weak:'+w.index,'trail')).join('')}`).join('')}
 <h2>친구 도감</h2><small>먹이 +2 · 하루 첫 놀이 +1 · 친밀도 10부터 친구 주변에 하트가 떠요.</small><div class="album">${pets.map((p,i)=>`<div><img src="${picture(i,roster.friends[i]?.stage??0)}" alt=""><b>${p.name}</b><small>${roster.friends[i]?'진화 '+roster.friends[i].stage+'/5':'아직 만나지 않음'}</small></div>`).join('')}</div>
 <h2>기록 관리</h2><small>이 브라우저에 저장돼요. 다른 기기로 옮길 때 세 친구의 기록을 백업하세요. 복원 시 풀던 문제의 선택과 해설은 초기화됩니다.</small>
 <div class="duo">${button('백업 저장','backup','secondary')}${button('불러오기','restore','secondary')}</div>
 <div class="duo">${button('학습표 CSV','report','secondary')}${button('학급 활동','classroom','secondary')}</div>
 <div id="sync"></div>
 <div class="actions">${button('숲으로','home')}</div></section>`
}
function boutique(){
 return '<section class="study"><h2>숲의 분위기 · ✦ 2개씩</h2><div class="duo">'+themes.map((label,i)=>button(label+(state.skin===i?' ✓':state.skins.includes(i)?'':' ✦2'),'skin:'+i,state.skin===i?'primary':'secondary',!state.skins.includes(i)&&state.stars<2)).join('')+'</div><small>적용한 분위기를 다시 누르면 해제돼요.</small></section>'
}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function restore(){
 const f=document.createElement('input');f.type='file';f.accept='.json'
 f.onchange=async()=>{
  try{
   if(!f.files[0]||f.files[0].size>5000000)throw Error()
   const r=validate(JSON.parse(await f.files[0].text()),subjects)
   if(!confirm('현재 세 친구의 기록을 백업으로 교체할까요? 교체 전 기록도 파일로 저장해요.'))return
   download('forest-before.json',localStorage.getItem(key)||JSON.stringify(roster))
   recovering=damaged;damaged=false;roster=r;save();recovering=false;if(!conflict&&!storageError)location.reload();else alert('기록을 저장하지 못했어요. 새로고침 후 다시 시도하세요.')
  }catch{alert('지원하는 숲속친구들 백업 파일을 선택하세요.')}
 };f.click()
}

function render(focus=true) {
  const previousPet=page==='home'?root.querySelector('.grove-scene > .pet'):null;
  const pet = pets[state?.pet];
  if(state)prepare(state);
  const goal=goals[state?.stage]; const ready=state&&eligible(state);
  let html;
  if(page==='journal')html=journal();
  else if(page==='setup')html=settings();
  else if (page==='choose') {
    const featured = pick ?? (state?.pet === 0 ? 1 : 0);
    const friend = pets[featured];
    const savedFriend=roster.friends[featured];
    const displayName=stageName(friend,savedFriend?.stage??0);
    html=`<section class="opening opening-${featured} ${savedFriend?.stage?"":"opening-baby"}" aria-label="첫 만남">
      <div class="opening-art"><div class="opening-forest" aria-hidden="true"></div><div class="opening-floor" aria-hidden="true"></div>${savedFriend?`${scenery(featured,savedFriend.equipped)}<div class="opening-friend opening-saved">${art(featured,savedFriend.stage)}</div>`:`<img class="opening-friend" src="${picture(featured,0)}" alt="" fetchpriority="high">`}</div>
      <div class="opening-shade" aria-hidden="true"></div><div class="opening-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="opening-copy">
        <p class="opening-kicker"><span aria-hidden="true">✦</span> 사자대장</p>
        <h1 tabindex="-1">숲속친구들<br>키우기</h1>
        <p class="opening-guide">${savedFriend?"어떤 친구와 함께할까요? 지금 모습 그대로 이어서 키워요.":"퀴즈를 풀어 먹이를 얻고, 친구와 함께 자라요."}</p>
      </div>
      <div class="opening-controls">
        <span class="opening-caption">${savedFriend?`진화 ${savedFriend.stage} / 5`:"나의 첫 친구"} <b>${displayName}</b></span>
        <div class="pet-list" role="group" aria-label="캐릭터 선택">${pets.map((p,i)=>`<button class="pet-option ${featured===i?'picked':''}" data-action="pet:${i}" aria-pressed="${featured===i}" ${reset&&i===state.pet?'disabled':''}><span class="choice-icon" aria-hidden="true"><img src="${picture(i,roster.friends[i]?.stage??0)}" alt=""></span><strong>${p.name}</strong>${reset&&roster.friends[i]?`<small class="friend-progress">진화 ${roster.friends[i].stage}/5</small>`:''}</button>`).join('')}</div>
        <div class="actions">${button(reset?(savedFriend?displayName+' 이어 키우기':'새 친구 키우기'):`아기 ${friend.name}와 시작하기 <span aria-hidden="true">→</span>`,'start','primary',pick===null)}${reset?button('돌아가기','cancel','text-button'):''}</div>
      </div>
    </section>`;
  } else if(page==='home'){
    const xp=Math.min(state.correct.length,goal??0);
    const play=playing;
    const [toy,icon,reaction]=playthings[state.pet];
    html=`<div class="home-grid"><section class="home-grove"><div class="stage-top"><span class="tag">진화 ${state.stage} / 5</span><span class="tag food">${foodArt(state.pet)} 먹이 ${state.food}개</span></div><div class="reveal-stage grove-scene ${motion?'fed':''} ${playAction?`friend-play friend-${state.pet} play-${playAction}`:''}"><div class="habitat habitat-${state.pet}" aria-hidden="true"></div>${atmosphere()}${scenery(state.pet,state.equipped,play,playSlot)}${art(state.pet,state.stage,motion?'feeding':'idle')}${playAction&&playAction!=='ornament'?`<span class="play-prop" aria-hidden="true">${playAction==='snack'?foodArt(state.pet):toyArt(state.pet)}</span>`:''}${motion?`<span class="meal-fx" aria-hidden="true">${foodArt(state.pet)}</span>`:''}</div><div class="speech" role="status">${playAction==='snack'?'냠냠! 간식을 먹고 기분이 좋아졌어요!':playAction==='toy'?reaction:playAction==='ornament'?ornamentReaction(state.pet,playSlot):motion?'냠냠! 맛있어요!':ready?'이제 진화할 수 있어요!':goal?'함께 쑥쑥 자라요!':'오늘도 숲을 지켜요!'}</div>${play?`<div class="play-controls" aria-label="친구와 놀기">${button(foodArt(state.pet)+' 간식 주기','play-snack','secondary')}${button(toyArt(state.pet)+toy.replace(/^[^ ]+ /,''),'play-toy','secondary')}${button('놀이 마치기','play-end','text-button')}</div>`:''}</section><section class="panel ${ready?'evolution-ready':''}">${intro('나의 친구',stageName(pet,state.stage))}
    ${goal?`<div class="xp"><div><strong>성장 목표 · 해결 문항</strong><b>${xp} / ${goal}</b></div><progress value="${xp}" max="${goal}" aria-label="성장 목표 · 해결 문항"></progress></div>`:'<div class="done">✦ 다섯 번의 진화 완료</div>'}
    <p>${ready?'진화할 준비가 됐어요!':!goal?'퀴즈와 꾸미기를 계속 즐겨요.':xp===goal?'이번 단계에서 먹이를 한 번 주면 진화할 수 있어요.':state.food?'단계마다 먹이를 한 번 주고 목표 문항 수를 채워요.':'단원 문제를 모두 맞히면 먹이를 받아요.'}</p>
    ${!play?dashboard():""}<div class="actions">${ready?button('진화하기','evolve'):''}${state.food&&!ready&&(!goal||!state.stageFed)?button(goal?'먹이 주기':'먹이 주기 · 친밀도 +2','feed'):''}${!play?button('친구와 놀기','play-start'):''}${button('문제 풀러 가기','subjects',ready||state.food?'secondary':'primary')}<div class="care-links">${button('<span class="care-menu-art shop-menu-art" aria-hidden="true"><img src="./ornaments/royal-chest.webp" alt=""></span><span>장식 상점<small>숲을 꾸밀 보물 찾기</small></span><b aria-hidden="true">›</b>','wardrobe','care-menu shop-menu')}${button('<span class="care-menu-art friends-menu-art" aria-hidden="true">'+pets.map((_,i)=>`<img src="${picture(i,roster.friends[i]?.stage??0)}" alt="">`).join('')+'</span><span>다른 친구 선택<small>사자 · 토끼 · 여우 만나기</small></span><b aria-hidden="true">›</b>','choose-new','care-menu friends-menu')}</div></div></section></div>`;
  } else if(page==='wardrobe'){
    const owned=state.ownedOrnaments, wearing=worn(state);
    html=`<section class="panel wardrobe">${intro('장식 상점',themeName[state.pet],'도토리로 장식을 구매한 뒤 눌러서 놓거나 거둘 수 있어요.')}
    <div class="reveal-stage grove-scene"><div class="habitat habitat-${state.pet}" aria-hidden="true"></div>${atmosphere()}${scenery(state.pet,state.equipped)}${art(state.pet,state.stage,'idle')}</div>
    <p class="wardrobe-progress" role="status">🌰 도토리 ${state.acorns}개 · ✦ 별조각 ${state.stars}개<br><small>보유 장식 ${owned.length} / ${items.length} · 배치 ${wearing.length}개</small></p>
    ${boutique()}<div class="wardrobe-items gear-${state.pet}">${sets[state.pet].map((name,i)=>{
      const purchased=owned.includes(i), equipped=wearing.includes(i), price=ornamentPrices[i];
      return `<button class="option ${equipped?'picked':''}" data-action="${purchased?'equip':'buy-ornament'}:${i}" ${purchased?`aria-pressed="${equipped}"`:state.acorns<price?'disabled':''}><span class="gear-thumb">${glyph(state.pet,i)}</span><span class="gear-label">${name}<small>${purchased?(equipped?'숲에 놓음':'숲에 놓기'):`🌰 ${price}개 · ${state.acorns<price?'부족':'구매'}`}</small></span></button>`;
    }).join('')}</div>
    <div class="actions">${owned.some(id=>!wearing.includes(id))?button('보유 장식 모두 놓기','equip-all','secondary'):''}${wearing.length?button('장식 모두 거두기','unequip','text-button'):''}${button('육성 화면으로','home')}</div></section>`;
  } else if (page==='subjects') {
    const groups=[...new Set(subjects.map(unit=>unit.name))];
    html=intro('쉬는 시간 퀴즈','어떤 단원을 풀까요?','단원 첫 완료 시 먹이 1개 · 복습 정답 3개마다 먹이 1개 (하루 한 문항당 한 번)')+
      `<div class="quiz-companion">${art(state.pet,state.stage,'idle')}<p>과목을 펼쳐 단원을 골라요.</p></div>
      <input type="search" class="lookup" placeholder="단원 검색" aria-label="단원 검색"><div class="subject-list">${groups.map(name=>{
        const units=subjects.map((unit,index)=>({unit,index})).filter(({unit})=>unit.name===name);
        const unfinished=units.filter(({index})=>!state.rewarded.includes(index));
        const completed=units.filter(({index})=>state.rewarded.includes(index));
        function cards(entries,review){
          return entries.map(({unit,index})=>{
            const solved=unit.questions.filter((_,j)=>state.correct.includes(`${index}:${j}`)).length;
            const wrongCount=state.reviewNeeded.filter(id=>id.startsWith(`${index}:`)).length;
            return `<div class="unit-card"><button class="subject" data-action="${state.active?.subject===index&&!state.active.ids?`resume`:`subject:${index}`}"><span><strong>${unit.unit}</strong><small>${levels[unit.level]}</small><small>${review?'복습 · 정답 3개마다 먹이 1개':`해결 ${solved} / ${unit.questions.length} · 첫 완료 먹이 1개`}</small></span><span aria-hidden="true">›</span></button>${wrongCount?button(`오답 ${wrongCount}문제 복습`, `review-wrong:${index}`,'text-button'):''}</div>`;
          }).join('');
        }
        return `<details class="unit-group" ${openSubject===name?'open':''}><summary>${units[0].unit.icon} ${name} · 미완료 ${unfinished.length}</summary>
          <div class="unit-options">${cards(unfinished,false)}${completed.length?`<p>완료한 단원 · 복습</p>${cards(completed,true)}`:''}</div></details>`;
      }).join('')}</div><div class="actions">${state.active?button('이어서 풀기','resume'):''}${button('육성 화면으로','home','secondary')}</div>`;
  } else if (page==='quiz') {
    const unit=subjects[subject];
    const pendingUnits=subjects.map((candidate,index)=>candidate.name===unit.name&&index!==subject&&!state.rewarded.includes(index)?index:-1).filter(index=>index>=0);
    const nextUnit=pendingUnits.find(index=>index>subject)??pendingUnits[0]??-1;
    const [prompt,options,answer,hint,explanation] = questionsFor(subject,state.pet)[question];
    const active=state.active, queue=active.queue;
    const position=active.ids?active.cursor:queue.indexOf(question), size=active.ids?.length??queue.length,last=!active.endless&&position===size-1;
    const order=active.order??[0,1,2,3];
    const solved=unit.questions.filter((_,i)=>state.correct.includes(`${subject}:${i}`)).length;
    const wrong=feedback?.type==='wrong', right=feedback?.type==='right';
    const attempts=state.attempts[`${subject}:${question}`]??0;
    const review=active.mode!=='learn'&&!active.ids;
    const done=right&&last;
    html=`<section class="quiz panel ${right?(feedback.reward?"reward-scene":"correct-scene"):""}">
      <div class="quiz-meta"><span class="tag">${unit.name} · ${unit.unit}</span><b>${review?'복습 ':''}${position+1} / ${active.endless?'∞':size}번</b></div>
      <div class="quiz-progress"><label>단원 해결 ${solved} / ${unit.questions.length}<progress value="${solved}" max="${unit.questions.length}" aria-label="단원 해결 수"></progress></label><p>${active.ids?`연속 풀이 · 새 문제 3개마다 추가 먹이 · 첫 시도 정답 ${active.hits} · 먹이 +${active.earned}`:review?`복습 정답 3개마다 먹이 1개 · 현재 ${state.reviewProgress.length} / 3`:'단원 첫 완료 시 먹이 1개'}</p></div>
      <div class="quiz-companion ${right?"cheer":""}">${art(state.pet,state.stage,wrong?"sad":"idle")}<p>${wrong?"힌트를 보고 다시 생각해 봐요.":right?(feedback.reward?"우와, 먹이를 찾았어요!":"해냈어요!"):"같이 풀어 봐요!"}</p></div>
      ${intro('보기 중 하나를 골라요',prompt)}
      <div class="options" role="group" aria-label="답 보기">${order.map((i,j)=>`<button type="button" class="option ${selected===i?'picked':''} ${right&&i===answer?'answer-correct':''} ${wrong&&selected===i?'answer-wrong':''}" data-action="option:${i}" aria-pressed="${selected===i}" ${feedback?'disabled':''}><span>${j+1}</span><span class="option-copy">${options[i]}${right&&i===answer?'<small>✓ 정답</small>':wrong&&selected===i?'<small>다시 생각해 봐요</small>':''}</span></button>`).join('')}</div>
      ${!feedback&&attempts?`<details class="quiz-hint" open><summary>힌트 다시 보기</summary><p>${hint}</p>${attempts>=2?`<details><summary>핵심 개념 보기</summary><p>${explanation}</p></details>`:''}</details>`:''}
      ${wrong?`<div class="notice wrong" role="status"><div><strong>다시 생각해 볼까요?</strong><p>${hint}</p>${attempts>=2?`<details class="quiz-hint"><summary>핵심 개념 보기</summary><p>${explanation}</p></details>`:''}</div></div>`:''}
      ${right?`<div class="notice right ${feedback.reward?"reward-notice":"correct-notice"}" role="status"><span class="reward-icon" aria-hidden="true">${feedback.reward?foodArt(state.pet):'✓'}</span>${feedback.reward?burst():''}<div><strong>${done?(active.ids?'연속 풀이 완료!':review?'복습 완료!':'단원 완료!'):'정답이에요!'}${feedback.reward?` ${pet.food} ${feedback.reward}개를 모아뒀어요.`:''}</strong><p>${feedback.message||""}</p><p>${explanation}</p></div></div>`:''}
      <div class="actions">${done&&active.ids?button('기록 보기','journal')+button('새 코스 선택','setup','secondary')+button('숲으로','home','secondary'):done?`${button('먹이 주러 가기','home')}${nextUnit>=0?button('다음 단원 풀기',`subject:${nextUnit}`,'secondary'):''}${button('이 단원 다시 복습','review:'+subject,'secondary')}${button('단원 고르기','subjects','text-button')}`:wrong?`${button('다시 풀기','retry')}${button('단원 고르기','subjects','text-button')}`:right?`${button('다음 문제','next')}${button('단원 고르기','subjects','text-button')}`:`${button('정답 확인','check','primary',selected===null)}${button('단원 고르기','subjects','text-button')}`}</div></section>`;
  } else {
    html=`<section class="result panel reveal-pet-${state.pet} reveal-level-${state.stage} ${motion?'transform':''}">${intro(`${state.stage}번째 진화 성공`,stageName(pet,state.stage),formNotes[state.pet][state.stage-1])}<div class="reveal-stage"><div class="habitat habitat-${state.pet}" aria-hidden="true"></div><div class="evolution-halo" aria-hidden="true"></div>${motion?burst(34):''}${atmosphere()}${scenery(state.pet,state.equipped)}${art(state.pet,state.stage,"reveal")}</div><div class="actions">${button('새로운 모습 보기','home')}</div></section>`;
  }
  document.body.classList.toggle("opening-page",page==="choose");
  document.body.classList.toggle("quiz-page",page==="quiz"||page==="subjects");
  document.body.classList.toggle("care-page",page==="home"||page==="wardrobe"||page==="result");
  if(damaged){root.innerHTML='<section class="panel"><h1>기록 확인이 필요해요</h1><p>저장된 내용을 읽을 수 없어 덮어쓰지 않았어요. 원본을 먼저 보관하세요.</p>'+button('원본 내려받기','raw')+button('백업 불러오기','restore','secondary')+'</section>';return}
  if(conflict){root.innerHTML='<section class="panel"><h1>다른 탭에서 기록이 바뀌었어요</h1><p>최신 기록을 보호하기 위해 저장을 멈췄어요. 이 탭의 마지막 동작은 저장되지 않았어요.</p>'+button('최신 기록 열기','reload')+'</section>';return}
  root.innerHTML=html+(storageError?'<p class="storage" role="status">이 브라우저에서 진행을 저장할 수 없어요. 화면을 닫기 전까지 플레이할 수 있어요.</p>':'');
  if(page==='journal')mountCloud(root.querySelector('#sync'),()=>roster,data=>{
    const incoming=validate(data,subjects)
    download('forest-before.json',JSON.stringify(roster));roster=incoming;save()
    if(!storageError&&!conflict)location.reload();else alert('기록이 바뀌었어요. 새로고침하세요.')
  })
  if(page==='subjects'){
    const input=root.querySelector('.lookup');
    if(input)input.oninput=()=>{
      const term=input.value.trim().replaceAll(' ','')
      root.querySelectorAll('.unit-group').forEach(g=>{
        let n=0
        g.querySelectorAll('.unit-card').forEach(c=>{c.hidden=!c.innerText.replaceAll(' ','').includes(term)&&!c.textContent.replaceAll(' ','').includes(term);if(!c.hidden)n++})
        g.hidden=!n;g.open=term?!!n:false
      })
    }
  }
  if(page==='home'){
    const grove=root.querySelector('.grove-scene')
    if(grove&&state.bond>=10)grove.classList.add('bonded')
    if(grove&&state.stage===5)grove.classList.add('guardian')
    const nextPet=root.querySelector('.grove-scene > .pet');
    if(nextPet&&previousPet?.matches?.(`.pet-${state.pet}.stage-${state.stage}`)){
      previousPet.className=nextPet.className;nextPet.replaceWith(previousPet);
    }
    void warmFriend(state.pet,state.stage,root.querySelector('.grove-scene'));
  }
  root.inert=false;
  if(focus){
    root.querySelector('h1')?.focus({preventScroll:true});
    if(typeof window!=='undefined')window.scrollTo?.(0,0)
  }
}

root.addEventListener('click', event => {
  const control=event.target.closest('button[data-action]');
  if(!control || control.disabled) return;
  if(control.dataset.action==='reload'){location.reload();return}
  if(conflict)return;
  if(state)prepare(state);
  const previousPage=page;
  const [action,value]=control.dataset.action.split(':');
  clearTimeout(feedTimer);
  motion=false;
  playAction=null;
  playSlot=null;
  const isPlay=action.startsWith('play-');
  if(!isPlay) playing=false;
  switch(action) {
    case 'setup':leaveQuiz();page='setup';save();break;
    case 'journal':leaveQuiz();page='journal';save();break;
    case 'size':length=+value;break;
    case 'filter':filter=value;break;
    case 'quick':sprint('all',10);break;
    case 'begin':sprint(filter,length);break;
    case 'mistakes':sprint('wrong',20);break;
    case 'weak':beginQuiz(+value,'mistakes',subjects[+value].questions.map((_,i)=>i).filter(i=>state.due[value+':'+i]||state.reviewNeeded.includes(value+':'+i)));break;
    case 'skin':{
      const i=+value;if(!themes[i])return;
      if(!state.skins.includes(i)){if(state.stars<2)return;state.stars-=2;state.skins.push(i)}
      state.skin=state.skin===i?-1:i;save();break;
    }
    case 'raw':download('forest-recovery.txt',localStorage.getItem(key));return;
    case 'backup':download('forest.json',JSON.stringify(roster));return;
    case 'restore':restore();return;
    case 'report':download('forest.csv','\ufeff과목,해결,첫 시도 정답,첫 시도 수\n'+stats(state,subjects).map(r=>[r.name,r.done,r.ok,r.n].join(',')).join('\n'));return;
    case 'classroom':location.href='class.html';return;
    case 'play-start':
    case 'play-end':
    case 'play-ornament':
    case 'play-snack':
    case 'play-toy':
      if(page!=='home') return;
      if((action==='play-toy'||action==='play-snack')&&!state.daily.played){state.daily.played=true;state.bond++;save()}
      if(action==='play-start') playing=true;
      else if(action==='play-end') playing=false;
      else if(playing&&action==='play-ornament'){
        const slot=Number(value);
        if(!worn(state).includes(slot)) return;
        playSlot=slot;
        playAction='ornament';
      } else if(playing) playAction=action==='play-snack'?'snack':'toy';
      break;
    case 'pet': pick=Number(value); render(false); root.querySelector(`[data-action="pet:${pick}"]`)?.focus(); return;
    case 'start':
      if(pick===null || (reset && state.pet===pick)) return;
      state=roster.friends[pick]??fresh(pick);prepare(state); roster.friends[pick]=state; roster.active=pick; reset=false; page='home'; save(); break;
    case 'home': leaveQuiz(); page='home'; save(); break;
    case 'resume': resumeQuiz(); break;
    case 'subjects': leaveQuiz(); openSubject=page==='quiz'?subjects[subject].name:null; page='subjects'; save(); break;
    case 'subject': beginQuiz(Number(value)); break;
    case 'review': beginQuiz(Number(value),'review'); break;
    case 'review-wrong': {
      const index=Number(value);
      const queue=subjects[index]?.questions.map((_,i)=>i).filter(i=>state.reviewNeeded.includes(`${index}:${i}`));
      if(!queue?.length) return;
      beginQuiz(index,'mistakes',queue); break;
    }
    case 'option': if(page!=='quiz'||feedback) return; selected=Number(value); persistQuiz(); render(false); root.querySelector(`[data-action="option:${selected}"]`)?.focus(); return;
    case 'retry': if(page!=='quiz') return; selected=null; feedback=null; persistQuiz(); break;
    case 'check': {
      if(page!=='quiz'||selected===null||feedback) return;
      const id=`${subject}:${question}`, [, ,answer,hint]=questionsFor(subject,state.pet)[question];
      const message=record(state,id,subjects[subject],selected===answer,selected)
      if(selected!==answer) {
        state.attempts[id]=(state.attempts[id]??0)+1;
        if(!state.reviewNeeded.includes(id)) state.reviewNeeded.push(id);
        if(!state.hinted.includes(id)) state.hinted.push(id);
        feedback={type:'wrong',hint};
      } else {
        const points=!state.correct.includes(id);
        if(points){state.correct.push(id); if(state.stage<goals.length) state.xp+=5;}
        const firstReward=!state.rewarded.includes(subject)&&subjects[subject].questions.every((_,i)=>state.correct.includes(`${subject}:${i}`));
        let reward=firstReward?1:0;
        if(firstReward) state.rewarded.push(subject);
        if(!state.active.solved.includes(state.active.ids?id:question)){
          state.active.solved.push(state.active.ids?id:question);
          if(state.active.mode!=='learn'){
            state.reviewNeeded=state.reviewNeeded.filter(candidate=>candidate!==id);
            if(!points&&message&&!state.reviewProgress.includes(id)) state.reviewProgress.push(id);
            if(state.reviewProgress.length>=3){reward++;state.reviewProgress=[];}
          }
        }
        if(points&&state.active.ids){
          state.sprintCredit=(state.sprintCredit||0)+1
          if(state.sprintCredit===3){reward++;state.sprintCredit=0}
        }
        if(reward) state.food+=reward;
        if(state.active.ids){state.active.earned+=reward;if(!state.attempts[id])state.active.hits++}
        state.attempts[id]=0;
        feedback={type:'right',points,reward,message};
      }
      playQuizSound(feedback.type);
      persistQuiz(); break;
    }
    case 'next': {
      if(page!=='quiz'||feedback?.type!=='right') return;
      const a=state.active;
      if(a.ids){
        if(a.cursor+1===a.ids.length){
          if(!a.endless)return;
          const ids=pool(state,subjects,a.filter);if(!ids.length){state.active=null;page='home';save();break}
          a.ids=ids;a.cursor=-1;a.solved=[];a.hits=0;a.earned=0
        }
        jump(a.ids[++a.cursor]);break
      }
      const next=state.active.queue[state.active.queue.indexOf(question)+1];
      if(next===undefined) return;
      jump(subject+":"+next); break;
    }
    case 'feed':
      if(!state.food||(goals[state.stage]&&state.stageFed)) return;state.bond+=2;
      state.food--; state.fed++; state.stageFed++; if(state.stage<goals.length) state.xp+=35;
      motion=true; save(); break;
    case 'evolve':
      const goal=goals[state.stage]; if(!eligible(state)) return;
      state.legacyReady=false; state.stage++; state.stageFed=0; motion=true; page='result'; save(); break;
    case 'wardrobe': page='wardrobe'; break;
    case 'buy-ornament': {
      const id=Number(value), price=ornamentPrices[id];
      if(page!=='wardrobe'||!price||state.ownedOrnaments.includes(id)||state.acorns<price) return;
      state.acorns-=price;
      state.ownedOrnaments.push(id);
      save(); break;
    }
    case 'equip': {
      const id=Number(value), current=worn(state);
      if(page!=='wardrobe'||!state.ownedOrnaments.includes(id)) return;
      state.equipped=current.includes(id)?current.filter(i=>i!==id):[...current,id].sort((a,b)=>a-b);
      save(); break;
    }
    case 'equip-all': {
      if(page!=='wardrobe') return;
      state.equipped=[...new Set(state.ownedOrnaments)].sort((a,b)=>a-b);
      save(); break;
    }
    case 'unequip': if(page!=='wardrobe') return; state.equipped=[]; save(); break;
    case 'choose-new': reset=true; pick=state.pet===0?1:0; page='choose'; break;
    case 'cancel': reset=false; pick=null; page='home'; break;
    default: return;
  }
  if(typeof window!=='undefined'&&window.history&&page!==previousPage) window.history.pushState({forestQuiz:true,page},'');
  const editingDecoration=['buy-ornament','equip','equip-all','unequip','skin'].includes(action);
  render(!editingDecoration&&!isPlay);
  
  if(action==='play-start') root.querySelector('.grove-scene')?.classList.add('show-ornament-hints');
  if(isPlay){
    const target=action==='play-start'?'play-snack':action==='play-end'?'play-start':control.dataset.action;
    root.querySelector(`[data-action="${target}"]`)?.focus({preventScroll:true});
    if(action==='play-start'||action==='play-end') root.querySelector(`[data-action="${target}"]`)?.scrollIntoView({block:'nearest'});
    if(playAction) void animateFriend(root.querySelector('.grove-scene'),state.pet,playAction,playSlot);
  }
  if(editingDecoration) (root.querySelector(`[data-action="${action==='buy-ornament'?`equip:${value}`:control.dataset.action}"]`)??root.querySelector('.wardrobe-items button:not(:disabled)'))?.focus({preventScroll:true});
  if(action==='feed') {
    void animateFriend(root.querySelector('.grove-scene'),state.pet,'snack');
    feedTimer=setTimeout(()=>{
      const focused=document.activeElement?.dataset.action;
      motion=false; render(false);
      if(focused) root.querySelector(`[data-action="${focused}"]`)?.focus({preventScroll:true});
    },3550);
  }
  if(action==='check'&&feedback?.type==='right'&&[3,5,10].includes(state.daily.run)&&feedback.message){
    root.querySelector('.quiz')?.insertAdjacentHTML?.('beforeend',burst(26))
  }
  if(action==='check'){
    root.querySelector('.actions button')?.focus({preventScroll:true});
    root.querySelector('.notice')?.scrollIntoView({block:'nearest'})
  }
  if(action==='retry') root.querySelector('.option')?.focus();
});
if(typeof window!=='undefined'&&window.history){
  window.addEventListener('storage',e=>{
    if(e.key===key||e.key===null){conflict=true;render()}
  });
  window.history.replaceState({forestQuiz:true,page},'');
  window.addEventListener('popstate',event=>{
    if(!event.state?.forestQuiz) return;
    if(event.state.page==='quiz'){
      if(state?.active) resumeQuiz(); else page=state?'subjects':'choose';
    } else page=state?event.state.page:'choose';
    render();
  });
}
render(false);

function playOpening(){
  if(!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const intro=document.querySelector('#forest-intro');
  if(typeof intro?.showModal!=='function')return;
  const skip=intro.querySelector('.intro-skip');
  let timer;
  function finish(){
    clearTimeout(timer);
    if(intro.open)intro.close();
    root.querySelector('h1')?.focus({preventScroll:true});
  }
  skip.addEventListener('click',finish,{once:true});
  intro.addEventListener('cancel',event=>{event.preventDefault();finish()},{once:true});
  const video=intro.querySelector('.intro-video');
  const sound=intro.querySelector('.intro-sound');
  const audio=new Audio('./forest-opening.m4a');
  audio.preload='auto';
  sound.addEventListener('click',()=>{
    if(!audio.paused){
      audio.pause();
      sound.textContent='🔊 소리 켜기';
      return;
    }
    audio.currentTime=video.currentTime;
    audio.play().then(()=>{
      if(intro.open&&!video.paused) sound.textContent='🔇 소리 끄기';
      else audio.pause();
    }).catch(()=>{});
  });
  video.addEventListener('pause',()=>{
    audio.pause();
    sound.textContent='🔊 소리 켜기';
  });
  video.addEventListener('waiting',()=>audio.pause());
  video.addEventListener('playing',()=>{
    if(sound.textContent==='🔇 소리 끄기'){
      audio.currentTime=video.currentTime;
      audio.play().catch(()=>{sound.textContent='🔊 소리 켜기'});
    }
  });
  let touchStart=null, wheelAt=-Infinity;
  function bounce(delta){
    if(!delta||!intro.classList.contains('intro-video-playing')||video.classList.contains('intro-bounce'))return;
    video.style.setProperty('--intro-push',delta>0?'10px':'-10px');
    video.classList.add('intro-bounce');
  }
  video.addEventListener('animationend',()=>video.classList.remove('intro-bounce'));
  intro.addEventListener('touchstart',event=>{
    touchStart=event.touches.length===1?event.touches[0].clientY:null;
  },{passive:true});
  intro.addEventListener('touchmove',event=>{
    if(touchStart===null||event.touches.length!==1)return;
    const delta=event.touches[0].clientY-touchStart;
    if(Math.abs(delta)<14)return;
    touchStart=null;
    bounce(delta);
  },{passive:true});
  intro.addEventListener('wheel',event=>{
    event.preventDefault();
    const now=performance.now();
    if(now-wheelAt>180)bounce(-event.deltaY);
    wheelAt=now;
  },{passive:false});

  function playFallback(){
    clearTimeout(timer);
    if(!intro.open||intro.classList.contains('intro-playing'))return;
    video.pause();
    sound.hidden=true;
    intro.classList.remove('intro-video-playing');
    for(const img of intro.querySelectorAll('img[data-src]')) img.src=img.dataset.src;
    intro.classList.add('intro-playing');
    timer=setTimeout(finish,5000);
  }
  intro.addEventListener('close',()=>{clearTimeout(timer);video.pause()},{once:true});
  video.addEventListener('ended',finish,{once:true});
  video.addEventListener('error',playFallback,{once:true});
  video.addEventListener('playing',()=>{
    if(!intro.open||intro.classList.contains('intro-playing'))return;
    clearTimeout(timer);
    intro.classList.add('intro-video-playing');
    sound.hidden=false;
    timer=setTimeout(finish,11000);
  },{once:true});
  intro.showModal();
  video.src='./forest-opening.mp4';
  timer=setTimeout(playFallback,2200);
  video.play().catch(playFallback);
}

// Returning learners can resume immediately without replaying the introduction.
if(typeof window!=='undefined'&&!state)playOpening();

