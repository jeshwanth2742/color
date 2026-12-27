// Executed once per new pool. Schema changes and the initial row are idempotent.
const schema = [
  'CREATE TABLE IF NOT EXISTS cv_score (id int PRIMARY KEY CHECK(id=1), black int NOT NULL, white int NOT NULL, CHECK(black+white<=1000000))',
  'INSERT INTO cv_score VALUES(1,0,0) ON CONFLICT DO NOTHING',
  'CREATE TABLE IF NOT EXISTS cv_ballot (voter text PRIMARY KEY, side text NOT NULL CHECK(side IN (\'black\',\'white\')))',
  'CREATE TABLE IF NOT EXISTS cv_country (code text PRIMARY KEY, votes int NOT NULL)'
];
export function store(db) {
  let init;
  async function setup(){
    for(const sql of schema) await db.query(sql);
  }
  async function ready(){
    init ??= setup().catch(e=>{init=null; throw e});
    return init;
  }
  return {
    async get(voter){
      await ready();
      const {rows} = await db.query(`SELECT black, white,
        (SELECT side FROM cv_ballot WHERE voter=$1) AS mine,
        COALESCE((SELECT json_agg(c) FROM
          (SELECT code,votes FROM cv_country ORDER BY votes DESC,code LIMIT 3) c),'[]') AS countries
        FROM cv_score WHERE id=1`,[voter]);
      return rows[0];
    },
    async cast(voter,side,country){
      await ready();
      // A row lock orders submissions, including simultaneous attempts at the last slot.
      return db.transaction(async tx=>{
        const {rows:[row]}=await tx.query('SELECT black,white FROM cv_score WHERE id=1 FOR UPDATE');
        if(row.black+row.white>=1000000) return false;
        const inserted=await tx.query('INSERT INTO cv_ballot VALUES ($1,$2) ON CONFLICT DO NOTHING RETURNING side',[voter,side]);
        if(!inserted.rows.length) return false;
        await tx.query('UPDATE cv_score SET black=black+$1, white=white+$2 WHERE id=1',[Number(side==='black'),Number(side==='white')]);
        if(country) await tx.query('INSERT INTO cv_country VALUES($1,1) ON CONFLICT(code) DO UPDATE SET votes=cv_country.votes+1',[country]);
        return true;
      });
    }
  };
}
