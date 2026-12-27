import {createHash} from 'node:crypto';
export function handler(getStore){
  return async (req,res)=>{
    function reply(code,body){
      res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'private, no-store'});
      res.end(JSON.stringify(body));
    }
    const key=req.headers['x-voter'];
    if(!/^[a-f0-9]{64}$/.test(key||''))return reply(400,{error:'Invalid voter'});
    const voter=createHash('sha256').update(key).digest('hex');
    const country=req.headers['x-vercel-ip-country'];
    try{
      const db=getStore();
      let accepted=false;
      if(req.method==='POST'){
        const side=req.headers['x-side'];
        if(!['black','white'].includes(side))return reply(400,{error:'Invalid side'});
        accepted=await db.cast(voter,side,/^[A-Z]{2}$/.test(country||'')?country:null);
      }else if(req.method!=='GET')return reply(405,{error:'Use GET or POST'});
      reply(200,{...await db.get(voter),accepted});
    }catch(e){
      console.error('Vote service unavailable',e.code || e.name);
      reply(503,{error:'Voting unavailable'});
    }
  };
}
