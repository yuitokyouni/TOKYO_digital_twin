// Each guest browser has its own unguessable slot. Authenticated slots are
// always selected by the server. Never put a token or checkpoint in a URL.
const guestKey='otemachi.guest.v4';
export function saves($,capture,restore){
 const fallback='otemachi.local.plateau.v1';
 const endpoint='/api/plateau';
 let revision=0,remote=null,connected=false,key=null,busy=false,local=null;
 const save=$('savestate'),load=$('continue'),status=$('syncstatus'),recovery=$('localcopy');
 try{
  key=localStorage.getItem(guestKey);
  if(!key||!/^[0-9a-f]{64}$/.test(key)){
   key=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
   localStorage.setItem(guestKey,key)
  }
  local=JSON.parse(localStorage.getItem(fallback)||'null')
 }catch{key=null}
 const describe=msg=>{
  status.textContent=msg;save.disabled=busy;load.disabled=busy||!(connected?remote:local?.save);
  recovery.hidden=!connected||!local?.save;
  $('signin').hidden=!connected||signedIn;
 };
 let signedIn=false;
 const who=()=>signedIn?'クラウド · アカウント':'クラウド · このブラウザ';
 function device(state){
  local={save:state||local?.save||null};
  try{localStorage.setItem(fallback,JSON.stringify(local));return true}catch{return false}
 }
 async function sync(type){
  if(busy)return;
  const snapshot=type==='save'?capture():null;
  busy=true;describe(type==='read'?'保存場所を確認中…':'保存中…');
  try{
   const headers=key?{'X-Game-Key':key}:{};
   const body=type==='read'?null:JSON.stringify({save:snapshot,revision});
   if(body)headers['Content-Type']='application/json';
   const r=await fetch(endpoint,{method:body?'PUT':'GET',headers,body,cache:'no-store',signal:AbortSignal.timeout(6500)});
   if(!r.ok&&r.status!==409)throw Error();
   const data=await r.json();if(!Number.isSafeInteger(data.revision))throw Error();
   busy=false;revision=data.revision;signedIn=data.signedIn;connected=true;remote=data.save;
   describe(r.status===409?'別画面で更新済み。読み込むか再度保存してください。':who()+(snapshot?' に保存済み':remote?' · 続きあり':''));
  }catch{
   busy=false;connected=false;
   if(type==='read')describe('通信できないため端末保存を使用');
   else describe(device(snapshot)?'端末だけに保存しました':'この画面を閉じると記録が消えます')
  }
 }
 function open(s){try{restore(s)}catch{describe('この記録は読み込めません')}}
 save.onclick=()=>sync('save');load.onclick=()=>open(connected?remote:local.save);
 recovery.onclick=()=>open(local.save);
 sync('read');
}
