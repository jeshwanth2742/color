import pg from 'pg';
import {handler} from '../lib/handler.js';
import {store} from '../lib/store.js';
let cached;
function getStore(){
  if(cached) return cached;
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if(!connectionString)throw new Error('Set DATABASE_URL');
  const pool = new pg.Pool({connectionString,max:4,connectionTimeoutMillis:7000,idleTimeoutMillis:5000});
  pool.on('error',e=>console.error('Idle client error',e.code));
  cached=store({
    query:(sql,args)=>pool.query(sql,args),
    async transaction(run){
      const client=await pool.connect();
      try{
        await client.query('BEGIN');
        const result=await run(client);
        await client.query('COMMIT');
        return result;
      }catch(e){
        await client.query('ROLLBACK').catch(()=>{});
        throw e;
      }finally{client.release()}
    }
  });
  return cached;
}
export default handler(getStore);
