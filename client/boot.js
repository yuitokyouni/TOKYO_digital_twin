// A failed network request must never leave the player behind a permanent
// loading screen. No timed reload during legitimate slow 3D preparation.
const retry=document.getElementById('retryload');
retry.onclick=()=>{
 const u=new URL(location.href);u.searchParams.set('refresh',Date.now().toString());
 location.replace(u.href)
};
const slow=setTimeout(()=>{if(!document.getElementById('loading').hidden)retry.hidden=false},18000);
import('./game.js').catch(()=>{
 clearTimeout(slow);retry.hidden=false;
 document.getElementById('loadtext').textContent='街のデータを取得できませんでした。';
});
