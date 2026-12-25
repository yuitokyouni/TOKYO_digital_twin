// Vercel beta deliberately uses one local checkpoint per origin and browser.
const key='tokyo.walk.browser.v2';
function valid(s){
 return s?.version===2&&(s.room===null||typeof s.room==='string')
  &&[s.walk?.x,s.walk?.z,s.walk?.yaw,s.elevation].every(Number.isFinite)
  &&Math.abs(s.walk.x)<2000&&Math.abs(s.walk.z)<2000
  &&Math.abs(s.walk.yaw)<=Math.PI+.001&&Math.abs(s.elevation)<=1.3
}
export function saves($,capture,restore){
 const save=$('savestate'),load=$('continue'),status=$('syncstatus');
 let point=null;
 function describe(message){
  status.textContent=message;
  load.disabled=!point
 }
 try{
  const raw=localStorage.getItem(key);
  if(raw!==null){
   const value=JSON.parse(raw);
   if(valid(value))point=value
  }
  describe(point?'このブラウザに保存した場所があります':raw===null?'保存先はこのブラウザです':'保存した場所を読み込めません')
 }catch{describe('このブラウザの保存記録を読み込めません')}
 save.onclick=()=>{
  const value=capture();
  if(!valid(value)){describe('この場所を保存できません');return}
  point=value;
  try{
   localStorage.setItem(key,JSON.stringify(point));
   describe('このブラウザに保存しました')
  }catch{describe('この画面を閉じると今回の記録は消えます')}
 };
 load.onclick=()=>{
  if(!point)return;
  try{restore(point)}catch{describe('保存した場所を読み込めません')}
 }
}
