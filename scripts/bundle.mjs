// The site deploys a single Worker. Keep code/data modular in the source tree.
import {readFileSync,writeFileSync} from 'node:fs';
import {readClient,versionClient} from './client-assets.mjs';
const files=readClient();
const {id,prefix}=versionClient(files);
const template=readFileSync('worker/index.js','utf8').replace('/*__PREFIX__*/""',()=>JSON.stringify(prefix));
if(!template.includes('/*__ASSETS__*/{}')||!files['/index.html'])throw new Error('missing client');
const code=template.replace('/*__ASSETS__*/{}',()=>JSON.stringify(files));
writeFileSync('dist/server/index.js',code);
console.log('Bundled '+Object.keys(files).length+' files · β '+id.slice(0,7));
