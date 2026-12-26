// Run against the static output, including the actual replacement save module.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const out='dist-vercel';
const config=JSON.parse(readFileSync('vercel.json','utf8'));
assert.equal(config.outputDirectory,out);
const read=path=>readFileSync(join(out,path),'utf8');
const html=read('/index.html'),catalogue=read('/buildings.html'),landing=read('/keiyo.html');
// The landing page embeds the walk with the guide and autopilot query, and
// carries no asset of its own, so it needs no fingerprint.
assert.match(landing,/guide=keiyoB4&auto=1#southDome/);
assert.doesNotMatch(landing,/\/assets\//);
// Japanese first, with an English switch: both texts ship in the page.
assert.match(landing,/<html lang="ja">/);
assert.match(landing,/data-lang="en"/);
assert.match(landing,/歩く前に予行する/);
assert.match(landing,/Tokyo Station, <em>rehearsed/);
const prefix=html.match(/src="(\/assets\/[a-f0-9]{16})\/boot.js"/)?.[1];
assert.ok(prefix&&html.includes('β '+prefix.slice(8,15)));
assert.match(html,/href="\/buildings\.html"/);
assert.match(html,/現在地はこのブラウザに1か所/);
assert.doesNotMatch(html,/ログイン|signin-with-chatgpt|localcopy/);
assert.ok(read(prefix+'/lib/THREE-LICENSE.txt').includes('MIT'));
const origin='https://test.example';
const files=new Set();
for(const page of [html,catalogue]){
 for(const [,asset] of page.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g))files.add(asset)
}
for(const path of files){
 assert.ok(path.startsWith(prefix+'/'),path);
 const src=read(path);
 assert.doesNotMatch(src,/\/api\/(plateau|save)|X-Game-Key|oai-authenticated-user-id/);
 for(const [,relative] of src.matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+\.js)['"]/g)){
  files.add(new URL(relative,origin+path).pathname)
 }
}
for(const path of ['boot.js','style.css','game.js','catalogue/list.js','catalogue/list.css','data/progress.js']){
 assert.ok(files.has(prefix+'/'+path),path)
}
for(const file of readdirSync(out,{recursive:true,withFileTypes:true})){
 if(file.isDirectory())continue;
 const path=join(file.parentPath,file.name).slice(out.length).replaceAll('\\','/');
 assert.ok(['/index.html','/buildings.html','/keiyo.html',prefix+'/lib/THREE-LICENSE.txt'].includes(path)
  ||path.startsWith(prefix+'/')&&/\.(js|css)$/.test(path),path)
}

const {saves}=await import(pathToFileURL(resolve(out+prefix,'data/progress.js')));
let raw=null,restored=null;
const snapshot={version:2,room:'jrSouth',walk:{x:137.45,z:264.8,yaw:.015},elevation:.09};
globalThis.fetch=()=>assert.fail('The static client must save without a backend');
globalThis.localStorage={getItem:()=>raw,setItem:(_,data)=>{raw=data}};
function page(){
 const ui={savestate:{},continue:{disabled:true},syncstatus:{}};
 saves(id=>ui[id],()=>snapshot,s=>{restored=s});
 return ui
}
const first=page();
assert.equal(first.continue.disabled,true);
first.savestate.onclick();
const reload=page();
assert.equal(reload.continue.disabled,false);
reload.continue.onclick();
assert.deepEqual(restored,snapshot);
for(raw of ['{','{}',JSON.stringify({...snapshot,walk:{x:null,z:0,yaw:0}})]){
 assert.equal(page().continue.disabled,true)
}
delete globalThis.localStorage;
const temporary=page();
restored=null;
temporary.savestate.onclick();
assert.match(temporary.syncstatus.textContent,/消えます/);
temporary.continue.onclick();
assert.deepEqual(restored,snapshot);
console.log('Static beta verified:',files.size,'versioned assets, local resume and storage fallback.');
