// Opt-in only. Leave empty for local-only installations. Never set a secret key.
const url='',key=''
let token='',user='',stamp=null,automatic=false,pending=null,running=false,notice=''
const show=text=>{notice=text;const el=document.querySelector('#sync-status');if(el)el.textContent=text}
async function call(path,body,extra={}){
 const response=await fetch(url+path,{method:body?'POST':'GET',headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...extra},body:body?JSON.stringify(body):undefined})
 if(!response.ok)throw Error('동기화에 실패했어요. 로그인과 최신 기록을 확인하세요.')
 return response.json()
}
export function enqueue(roster){
 if(!automatic||!token)return
 pending=JSON.stringify(roster)
 if(running)return
 running=true
 ;(async()=>{
 try{
  while(pending&&automatic){
   const data=JSON.parse(pending);pending=null
   const next=await call('/rest/v1/rpc/save_forest',{payload:data,expected:stamp})
   if(!next)throw Error('다른 기기에서 저장했어요. 동기화를 멈췄습니다. 백업 후 최신 기록을 확인하세요.')
   stamp=next;show('클라우드에 저장했어요.')
  }
 }catch(e){automatic=false;pending=null;show(e.message)}
 finally{running=false}
 })()
}
export function mountCloud(el,get,load){
 if(!el||!url||!key.startsWith('sb_publishable_'))return
 el.innerHTML='<h2>개인 클라우드</h2><small>개인 기기에서만 사용하세요. 연결 시 세 친구의 학습·성장 기록이 서버에 저장됩니다. 공용 기기에서는 파일 백업을 사용하세요.</small>'+
 (token?'<button id="pull">기록 가져오기</button><button id="connect">이 기록으로 동기화 시작</button><button id="disconnect">연결 종료</button>':'<input type="email" id="mail" placeholder="이메일"><button id="otp">인증 번호 받기</button><input id="code" inputmode="numeric" placeholder="인증 번호"><button id="verify">로그인</button>')+'<p id="sync-status" role="status"></p>'
 show(notice)
 const bind=(id,fn)=>{const b=el.querySelector('#'+id);if(b)b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){show(e.message)}finally{b.disabled=false}}}
 const email=()=>el.querySelector('#mail').value.trim()
 bind('otp',async()=>{await call('/auth/v1/otp',{email:email(),create_user:true});show('이메일에서 인증 번호를 확인하세요.')})
 bind('verify',async()=>{const r=await call('/auth/v1/verify',{email:email(),token:el.querySelector('#code').value.trim(),type:'email'});token=r.access_token;user=r.user.id;notice='로그인 완료 · 자동 저장은 동기화 시작 후 이 탭에서만 작동해요.';mountCloud(el,get,load)})
 async function current(){
  if(running)throw Error('저장 중입니다. 잠시 후 다시 시도하세요.')
  const rows=await call('/rest/v1/forest_saves?select=data,version&owner=eq.'+user)
  return rows[0]
 }
 bind('pull',async()=>{const row=await current();if(!row)return show('서버에 저장된 기록이 없어요.')
 if(confirm('기기 기록을 백업하고 서버 기록으로 바꿀까요?')){automatic=false;load(row.data)}})
 bind('connect',async()=>{const row=await current()
 if(!confirm(row?'기존 서버 기록을 현재 기기의 기록으로 교체하고 동기화할까요?':'이 기기의 기록을 서버에 저장하고 동기화할까요?'))return
 stamp=row?.version??null;automatic=true;enqueue(get())})
 bind('disconnect',async()=>{automatic=false;pending=null;token='';user='';stamp=null;notice='이 탭의 연결을 종료했어요.';mountCloud(el,get,load)})
}
