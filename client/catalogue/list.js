import {occupants} from './occupants.js';
import {places} from './places.js';
import {buildings} from '../data/tokyo.js';
const $=id=>document.getElementById(id);
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・−ー‐-]/g,'');
const district=b=>b.adjacent?'隣接街区':b.address.slice(0,3);
const local=places.filter(p=>!p.adjacent);
const unfinished=p=>p.status!=='個別外観';
const open=local.filter(unfinished);
$('intro').textContent='建物・施設・建替地 '+local.length+' 件のうち、個別の外観をまだ作り終えていない '+open.length+' 件を最初に表示します。敷地や棟の対応には推定を含みます。';
const node=(tag,parent,txt,cls)=>{
 const el=document.createElement(tag);
 if(txt)el.textContent=txt;
 if(cls)el.className=cls;
 parent.append(el);
 return el
};
const shapes=new Map(),graph=$('plan');
function svg(tag,attrs,txt){
 const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 if(txt)el.textContent=txt;
 graph.appendChild(el);return el
}
for(const {id,p} of buildings){
 const path=svg('path',{d:'M'+p.map(([x,z])=>x+','+z).join('L')+'Z'});
 if(!shapes.has(id))shapes.set(id,[]);
 shapes.get(id).push(path)
}
for(const [x,y,t] of [[-460,-490,'大手町'],[-400,164,'丸の内'],[-417,829,'有楽町'],[84,0,'東京駅']])svg('text',{x,y},t);
const recordRows=places.map(b=>{
 const row=node('article',$('list'));row.tabIndex=0;
 const block=node('div',row);
 node('h2',block,b.name);
 node('address',block,b.address);
 node('span',row,b.status,'tag').dataset.state=b.status;
 node('p',row,b.note);
 const tenants=occupants[b.name]||[];
 for(const t of tenants){
  const line=node('p',row,'','tenant');
  const title=node(t.view?'a':'strong',line,t.label);
  if(t.view)title.href='/#'+t.view;
  node('span',line,t.detail);
  const source=node('a',line,'資料 ↗');source.href=t.source;source.rel='noopener noreferrer';source.target='_blank'
 }
 const links=node('div',row,'','links');
 if(b.view)node('a',links,'街で見る ↗').href='/#'+b.view;
 const link=node('a',links,'参照資料 ↗');link.href=b.source;link.rel='noopener noreferrer';link.target='_blank';
 if(b.ids.length){
  const ids=node('code',links,b.ids.map(id=>id.slice(5,13)).join(' · '));
  ids.title=b.ids.join(' / ')
 }
 function focus(){
  $('list').querySelector('.active')?.classList.remove('active');
  row.classList.add('active');
  for(const path of graph.querySelectorAll('.selected'))path.classList.remove('selected');
  for(const id of b.ids)for(const path of shapes.get(id)||[])path.classList.add('selected')
 }
 row.onmouseenter=focus;row.onfocusin=focus;row.onclick=focus;
 return {row,b,search:normalize([b.name,b.address,b.note,...tenants.flatMap(t=>[t.label,t.alias]),...b.ids].join(' '))}
});
let shown=[];
function render(){
 const q=normalize($('q').value),area=$('area').value,which=$('which').value;
 shown=[];
 const ids=new Set();
 for(const {row,b,search} of recordRows){
  const scope=area?district(b)===area:!b.adjacent;
  row.hidden=!(scope&&(!which||(which==='missing'?unfinished(b):b.status===which))&&search.includes(q));
  row.classList.remove('active');
  if(!row.hidden){
   shown.push(b);b.ids.forEach(id=>ids.add(id))
  }
 }
 for(const [id,paths] of shapes)for(const path of paths)path.setAttribute('class',ids.has(id)?'hit':'');
 $('count').textContent=shown.length+' 件';
 $('none').hidden=!!shown.length;$('save').disabled=!shown.length
}
$('q').oninput=()=>{if($('q').value&&$('which').value==='missing')$('which').value='';render()};
$('area').onchange=$('which').onchange=render;
function reset(clear){
 if(clear)$('q').value='';
 $('area').value='';$('which').value='';render()
}
$('reset').onclick=()=>reset(true);$('expand').onclick=()=>reset(false);
const encode=v=>'"'+String(v).replace(/^[=+@-](?![0-9.]+$)/,"'$&").replaceAll('"','""')+'"';
function download(name,rows){
 const text=rows.map(r=>r.map(encode).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('save').onclick=()=>download('OMY-buildings',[['地区','建物・施設名','所在地','再現状況','備考','PLATEAU ID','資料','視点','入居施設・入口・旧店舗','施設資料'],...shown.map(b=>[district(b),b.name,b.address,b.status,b.note,b.ids.join(' '),b.source,b.view?location.origin+'/#'+b.view:'',(occupants[b.name]||[]).map(t=>t.label+' '+t.detail).join(' / '),(occupants[b.name]||[]).map(t=>t.source).join(' ')])]);
$('all').onclick=()=>download('Tokyo-PLATEAU',[['PLATEAU ID','地物内の輪郭番号','元データ名','対応候補','データ上の高さ m','中心 X m','中心 Z m','メモ'],...buildings.map(b=>{
 const names=places.filter(p=>p.ids.includes(b.id)).map(p=>p.name);
 const center=i=>(b.p.reduce((s,a)=>s+a[i],0)/b.p.length).toFixed(2);
 const rings=buildings.filter(x=>x.id===b.id);
 return [b.id,rings.indexOf(b)+1,b.name||'',names.join(' / '),b.h,center(0),center(1),names.length?'':'未対応または地区外・付属物']
})]);
const params=new URLSearchParams(location.search);
if(params.has('q')){$('q').value=params.get('q');$('which').value=''}
if(params.get('show')==='all')$('which').value='';
render();
