// The site deploys a single Worker. Keep code/data modular in the source tree.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const files={};
for(const f of readdirSync('client',{recursive:true}).sort()){
 if(!/\.(html|js|css|txt)$/.test(f))continue;
 files['/'+f]=readFileSync('client/'+f,'utf8')
}
// Namespace every module, including relative imports, under the same
// content fingerprint so an old top-level script cannot mix with a new map.
const id=createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0,16);
const prefix='/assets/'+id;
const preload=Object.keys(files).filter(f=>f.endsWith('.js')&&f!=='/boot.js'&&!f.startsWith('/catalogue/'))
 .map(f=>'<link rel="modulepreload" href="'+prefix+f+'">').join('\n');
files['/index.html']=files['/index.html'].replace('β 開発版','β '+id.slice(0,7)).replace('href="style.css"','href="'+prefix+'/style.css"')
 .replace('src="boot.js"','src="'+prefix+'/boot.js"').replace('</head>',preload+'\n</head>');
files['/buildings.html']=files['/buildings.html'].replaceAll('"catalogue/', '"'+prefix+'/catalogue/');
const template=readFileSync('worker/index.js','utf8').replace('/*__PREFIX__*/""',()=>JSON.stringify(prefix));
if(!template.includes('/*__ASSETS__*/{}')||!files['/index.html'])throw new Error('missing client');
const code=template.replace('/*__ASSETS__*/{}',()=>JSON.stringify(files));
writeFileSync('dist/server/index.js',code);
console.log('Bundled '+Object.keys(files).length+' files · β '+id.slice(0,7));
