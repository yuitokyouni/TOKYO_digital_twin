// Keep the Japanese wording beside the English cue for sign matching.
export function language(url, saved, browser){
 const requested=new URL(url).searchParams.get('lang');
 return [requested,saved].find(x=>x==='ja'||x==='en')||(/^ja\b/i.test(browser||'ja')?'ja':'en')
}
const names={
 southDome:'Tokyo Station · Marunouchi South Gate',
 jrSouth:'JR South Passage (inside gates)',
 keiyoGate:'Keiyo Line · B2 concourse',
 keiyoB3:'Keiyo Line · B3 mezzanine',
 keiyoB4:'Keiyo Line · B4 platforms',
 keiyoIsland:'Keiyo Line · B4 tracks 1–2',
 keiyoYaesu:'Keiyo Underground Yaesu Gate',
 keiyoFront:'Keiyo Underground Marunouchi Gate',
 keiyoWc:'Restrooms by Keiyo Underground Yaesu Gate',
 keiyoMezz:'B3 · Stairs to tracks 1–2',
 keiyoUp:'B3 · Up to the gates',keiyoGlass:'Down by the stained glass',
 keiyoStreetUp:'Up to Gransta Tokyo · Keiyo Street',
 keiyoTransfer:'Keiyo Line transfer passage',keiyoTurn:'Keiyo Line · Shops',
 keiyoRight:'Outside gates · Toward Yaesu',keiyoLeft:'Outside gates · Exit 3',
 keiyoForum:'Tokyo International Forum',keiyoArch:'Passage toward Marunouchi',
 keiyoOut:'Outside the Keiyo gates',tokyoSouth:'Marunouchi Underground South Gate',
 station:'Tokyo Station',stationNorth:'Marunouchi North Gate'
};
export const destination=e=>names[e.hash]||e.en||e.label;
const instructions={
 'B1 動輪の広場へ':'Go down to B1 toward the Wheel Square (Dorin no Hiroba)',
 '改札内の南通路へ':'Enter the JR gates for the South Passage',
 '丸の内駅前広場へ':'Head out to Marunouchi Station Square',
 '京葉線　中間階 B3':'Go down to the Keiyo Line mezzanine (B3)',
 '3・4番線 B4':'Go down to tracks 3–4 (B4)',
 '1・2番線 B4':'Go down to tracks 1–2 (B4)'
};
export function direction(link,tags){
 if(instructions[link.label])return instructions[link.label];
 const place=names[link.to]||tags;
 const action=link.manual?(link.door?'Enter':'Go through the gate'):'Follow the blue line';
 return place?action+' toward '+place:action
}
export function areaName(id,label){
 if(id==='brickWay'){
  if(label.includes('動輪の広場'))return 'B1 · Wheel Square';
  if(label.includes('12番 丸の内パークビル'))return 'Exit 12 · Marunouchi Park Building';
  if(label.includes('馬場先通り'))return 'Babasaki-dori passage';
  if(label.includes('京葉地下丸の内口'))return 'B2 · Keiyo Marunouchi Gate';
  if(label.includes('京葉地下八重洲口'))return 'B2 · Keiyo Yaesu Gate';
  if(label.includes('京葉線　改札内'))return 'B2 · Inside Keiyo gates';
  if(label.includes('京葉アートロード'))return 'Keiyo Art Road';
  if(label.includes('大名小路'))return 'Daimyo Koji passage'
 }
 return names[id]||label
}

// brickWay spans several floors in one scene. Use the model's own zone
// boundaries so the instructions change at the gates, not on a timer.
export function keiyoPassage(label){
 if(label.includes('京葉地下丸の内口'))return ['Enter the Keiyo Underground Marunouchi Gate','京葉地下丸の内口 · B2'];
 if(label.includes('京葉線　改札内'))return ['Go down to the Keiyo Line mezzanine','京葉線　中間階 B3'];
 return ['Follow the blue line toward the Keiyo Underground Marunouchi Gate','京葉地下丸の内口 · B2']
}

export function mapControls(doc){
 const byId=id=>doc.getElementById(id);
 for(const [id,title] of Object.entries({resume:'Back to walk',copy:'Copy view link',savestate:'Save location',continue:'Resume walk',streetLabel:'Open Street View'})){
  byId(id).textContent=title
 }
 for(const [id,label,options] of [
  ['pace','Walking speed',['Slow','Normal','Fast']],
  ['fov','Field of view',['Standard','Wide','Extra wide']],
  ['pitchmode','Vertical look',['Locked','Swipe up to look down','Swipe up to look up']]
 ]){
  const select=byId(id);
  select.setAttribute('aria-label',label);
  select.parentElement.firstChild.textContent=label;
  options.forEach((name,i)=>select.options[i].textContent=name)
 }
 const routes=byId('parkRoute');
 routes.previousElementSibling.textContent='Keiyo Line and Marunouchi passages';
 routes.nextElementSibling.textContent='In the model, enter at B2 and follow the blue line down via B3 to B4. Look for green lights at the escalators. This preview may use stairs.';
 for(const button of doc.querySelectorAll('.grid button')){
  if(names[button.id])button.textContent=names[button.id]
 }
}
