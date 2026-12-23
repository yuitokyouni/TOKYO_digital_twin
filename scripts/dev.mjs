// Development preview only. No connection to production storage.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {DB} from './local-db.mjs';
import worker from '../worker/index.js';
import {readdirSync} from 'node:fs';
const assets=new Set(readdirSync('client',{recursive:true}).filter(p=>/\.(js|css|html|txt)$/.test(p)).map(p=>'/'+p));
const types={js:'text/javascript',html:'text/html',css:'text/css',txt:'text/plain'};
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  const path=url.pathname==='/'?'/index.html':url.pathname;
  if(assets.has(path)){
   res.writeHead(200,{'Content-Type':types[path.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-store'});
   return res.end(readFileSync('client'+path))
  }
  const args={headers:req.headers,method:req.method};
  if(req.method==='PUT')Object.assign(args,{body:req,duplex:'half'});
  const r=await worker.fetch(new Request(url,args),{DB});
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
 }catch{res.writeHead(500);res.end()}
});
const port=Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||3000;
server.listen(port,'0.0.0.0',()=>console.log('Development preview on port',port))
