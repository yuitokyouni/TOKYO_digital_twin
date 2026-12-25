// Static beta. Only the packaged client belongs in the public directory.
import {mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {readClient,versionClient} from './client-assets.mjs';

const files=readClient();
files['/data/progress.js']=readFileSync('scripts/vercel-progress.js','utf8');
files['/index.html']=files['/index.html']
 .replace(/ <a id="signin".*?<\/a><button id="localcopy".*?<\/button>/,'')
 .replace(/<p>保存は1か所です。.*?<\/p>/,
  '<p>現在地はこのブラウザに1か所保存できます。別の端末で同じ場所を開くには「視点をコピー」を使ってください。</p>');
const {id,prefix}=versionClient(files);
const out='dist-vercel';
rmSync(out,{recursive:true,force:true});
for(const [path,content] of Object.entries(files)){
 const dest=join(out,path.endsWith('.html')?'':prefix,path);
 mkdirSync(dirname(dest),{recursive:true});
 writeFileSync(dest,content)
}
console.log('Vercel static beta · β '+id.slice(0,7)+' · '+Object.keys(files).length+' files');
