// Use isolated processes because the active profile is selected at import.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const run=quality=>JSON.parse(execFileSync(process.execPath,[
 fileURLToPath(new URL('./mobileScene.mjs',import.meta.url)),quality
],{encoding:'utf8'}));
const desktop=run('desktop'),mobile=run('mobile');
console.log({desktop,mobile});
assert.equal(mobile.blocks,desktop.blocks);
assert.equal(mobile.blockHash,desktop.blockHash,'mobile collision coordinates changed');
assert(mobile.rgbaMiB < desktop.rgbaMiB*.2,'less than 80% texture reduction');
