const {DatabaseSync}=require('node:sqlite');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {actual,forecast,cases,q3}=require('./model');
const db=new DatabaseSync(':memory:');
const keys=Object.keys(actual);
db.exec('CREATE TABLE pnl(period TEXT PRIMARY KEY,'+keys.map(k=>k+' REAL NOT NULL').join(',')+')');
const insert=db.prepare('INSERT INTO pnl VALUES (?'+',?'.repeat(keys.length)+')');
function add(period,row){insert.run(period,...keys.map(k=>row[k]))}
add('9M',actual);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6, a+' differs from '+b);
near(forecast({...cases.Base,units:q3.deliveries,gwh:q3.storage,spend:0}).q.operating,718);
const rows=['metric,9M_actual_USD_M,Downside_FY26_USD_M,Base_FY26_USD_M,Upside_FY26_USD_M'];
const results=[];
for(const [name,c] of Object.entries(cases)){
  const {q,fy,headroom}=forecast(c);
  add(name+' Q4',q);
  add(name+' FY',fy);
  results.push(fy);
  for(const k of keys) near(fy[k]-actual[k],q[k]);
  near(forecast({...c,freight:c.freight+headroom}).q.operating,0);
  near(q.operating-forecast({...c,freight:c.freight+100}).q.operating,c.units/10000);
}
const audit=db.prepare(fs.readFileSync(__dirname+'/audit.sql','utf8'));
assert.deepEqual(audit.all(),[]);
db.exec("UPDATE pnl SET salesCost=salesCost+1 WHERE period='Base FY'");
assert.equal(audit.all().length,1);
near(audit.get().cost_gap,-1);
db.close();
for(const k of keys)rows.push([k,actual[k],...results.map(r=>r[k].toFixed(4))].join(','));
const data=rows.join('\n')+'\n';
if(process.argv.includes('--export'))fs.writeFileSync(__dirname+'/scenarios.csv',data);
else assert.equal(fs.readFileSync(__dirname+'/scenarios.csv','utf8').replaceAll('\r',''),data);
console.log('Passed: seven statements, injected cost error, Q3 replay, annual totals, freight sensitivity and break-even.');
