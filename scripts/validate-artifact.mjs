import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "dist/server/index.js");
const manifestPath = resolve(projectRoot, "dist/.openai/hosting.json");

const [source, manifest] = await Promise.all([
  readFile(workerPath, "utf8"),
  readFile(manifestPath, "utf8"),
]);
JSON.parse(manifest);

// A data URL forces ESM parsing even though the generated output has no package.json.
const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const workerModule = await import(moduleUrl);
assert.equal(
  typeof workerModule.default?.fetch,
  "function",
  `${pathToFileURL(workerPath)} must export default.fetch`,
);

console.log("Artifact is valid ESM and exports default.fetch");
// Traverse the deployed ES module graph using the bundled response strings.
const origin='https://test.example';
const fetchFile=async url=>{
 const r=await workerModule.default.fetch(new Request(url),{});
 assert.equal(r.status,200,url);return r
};
const html=await (await fetchFile(origin+'/')).text();
const fingerprint=html.match(/src="(\/assets\/[0-9a-f]{16})\/boot.js"/)?.[1];
assert.ok(fingerprint,'No build fingerprint');
assert.ok(html.includes('β '+fingerprint.split('/').at(-1).slice(0,7)), 'Visible beta ID must identify the loaded assets');
const pending=new Set([origin+fingerprint+'/boot.js',origin+fingerprint+'/style.css']);
const catalogue=await (await fetchFile(origin+'/buildings.html?q=PwC')).text();
for(const file of ['list.css','list.js']){
 const path=fingerprint+'/catalogue/'+file;
 assert.ok(catalogue.includes('"'+path+'"'),path);
 pending.add(origin+path);
}
for(const url of pending){
 const response=await fetchFile(url);
 assert.ok(url.startsWith(origin+fingerprint+'/'));
 assert.match(response.headers.get('Cache-Control'),/immutable/);
 const source=await response.text();
 if(!url.endsWith('.js'))continue;
 for(const [,path] of source.matchAll(/(?:from\s*|import\(\s*)['"](\.[^'"]+\.js)['"]/g)){
   pending.add(new URL(path,url).href);
 }
}
assert.ok(pending.size>=20,'Incomplete graph');
const legacy=await fetchFile(origin+'/game.js?rev=3');
assert.match(await legacy.text(),/location.replace/);
console.log('Client package verified, '+pending.size+' versioned assets');
