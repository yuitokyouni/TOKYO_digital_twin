import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

export function readClient(){
 const files={};
 for(const f of readdirSync('client',{recursive:true}).sort()){
  if(!/\.(html|js|css|txt)$/.test(f))continue;
  files['/'+f]=readFileSync('client/'+f,'utf8')
 }
 return files
}

export function versionClient(files){
 // Namespace every module, including relative imports, under the same
 // content fingerprint so an old top-level script cannot mix with a new map.
 const id=createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0,16);
 const prefix='/assets/'+id;
 const preload=Object.keys(files).filter(f=>f.endsWith('.js')&&f!=='/boot.js'&&!f.startsWith('/catalogue/'))
  .map(f=>'<link rel="modulepreload" href="'+prefix+f+'">').join('\n');
 files['/index.html']=files['/index.html'].replace('β 開発版','β '+id.slice(0,7)).replace('href="style.css"','href="'+prefix+'/style.css"')
  .replace('src="boot.js"','src="'+prefix+'/boot.js"').replace('</head>',preload+'\n</head>');
 files['/buildings.html']=files['/buildings.html'].replaceAll('"catalogue/', '"'+prefix+'/catalogue/');
 return {id,prefix}
}
