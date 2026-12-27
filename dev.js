import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {handler} from './lib/handler.js';
import {store} from './lib/store.js';
let vote;
if(process.env.DATABASE_URL || process.env.POSTGRES_URL){
  vote=(await import('./api/vote.js')).default;
}else{
  const {PGlite}=await import('@electric-sql/pglite');
  const db=store(new PGlite('.local-db'));
  vote=handler(()=>db);
}
const types={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.html':'text/html','.woff2':'font/woff2'};
const root=resolve('public');
const port=Number(process.env.PORT||3000);
createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/vote'){
    req.headers['x-vercel-ip-country']=process.env.TEST_COUNTRY;
    return vote(req,res);
  }
  const filename=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
  try{
    if(!filename.startsWith(root+sep))throw new Error();
    const bytes=await readFile(filename);
    res.writeHead(200,{'Content-Type':types[extname(filename)]||'text/plain'});
    res.end(bytes);
  }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port));
