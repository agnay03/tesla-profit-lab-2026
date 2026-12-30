const el=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString('en-US');
const money=n=>(n<0?'−':'')+'$'+fmt(Math.abs(n));
const fields={
  units:['Vehicle deliveries',400000,560000,1,fmt],
  gwh:['Storage deployed',10,23,0.1,n=>n.toFixed(1)+' GWh'],
  price:['Sales change / delivery vs Q3',-3000,3000,50,money],
  freight:['Extra freight / delivery vs Q3',-500,3500,50,money],
  spend:['Operating expense growth vs Q3',-5,20,1,n=>n+'%']
};
const labels=['Automotive sales','Regulatory credits','Leasing','Energy','Services and other','Revenue','Automotive sales cost','Leasing cost','Energy cost','Services cost','Cost of revenue','Gross profit','Research and development','Selling, general and administrative','Operating expenses','Operating income','Interest income','Interest expense','Other income (expense)','Pretax income','Income taxes','Net income','Noncontrolling interests','Profit attributable to common shareholders'];
let inputs, csv;
for(const name of Object.keys(cases)){
  const button=document.createElement('button');
  button.textContent=name;
  button.style.marginRight='5px';
  button.onclick=()=>selectCase(name);
  el('options').append(button);
}
for(const [key,[label,min,max,step]] of Object.entries(fields)){
  el('controls').insertAdjacentHTML('beforeend',`<label for="${key}"><span class="line">${label}<output id="${key}Value"></output></span><input type="range" id="${key}" min="${min}" max="${max}" step="${step}"></label>`);
  el(key).oninput=()=>{inputs[key]=Number(el(key).value);render('Custom')};
}
function selectCase(name){
  inputs={...cases[name]};
  for(const k in inputs) el(k).value=inputs[k];
  render(name);
}
function bridge(fy){
  const a=prior.operating,b=a+fy.gross-prior.gross,c=fy.operating;
  const y=v=>205-155*v/Math.max(a,b,c,1);
  const parts=[['FY25',0,a],['Gross profit',a,b],['OpEx impact',b,c],['FY26E',0,c]];
  el('chart').innerHTML=parts.map(([name,start,end],i)=>{
    const x=80+i*146,top=y(Math.max(start,end)),delta=end-start;
    const color=i===0||i===3?'#1b3654':delta<0?'#d95b3c':'#008574';
    return `<g text-anchor="middle" font-size="15" fill="#233952">
      ${i<3?`<path d="M${x+46} ${y(end)}h54" stroke="#73869b" stroke-dasharray="4 3"/>`:''}
      <rect x="${x-46}" y="${top}" width="92" height="${Math.abs(y(start)-y(end))}" rx="4" fill="${color}"/>
      <text x="${x}" y="${top-10}" font-weight="700">${i>0&&i<3&&delta>0?'+':''}${fmt(delta)}</text>
      <text x="${x}" y="247">${name}</text></g>`;
  }).join('')+'<path d="M12 205H588" stroke="#b4c1ce"/>';
}
function render(name){
  for(const button of el('options').children) button.setAttribute('aria-pressed',button.textContent===name);
  for(const k in inputs) el(k+'Value').textContent=fields[k][4](inputs[k]);
  const {fy,q,headroom}=forecast(inputs);
  el('status').textContent=name+' case / 9 months reported + Q4 estimate';
  el('metrics').innerHTML=[['revenue','Revenue'],['operating','Operating income'],['net','Net income'],['common','Common profit']].map(([k,label])=>{
    const change=(fy[k]/prior[k]-1)*100;
    return `<article><small>${label}</small><strong>$${(fy[k]/1000).toFixed(2)}B</strong><span class="${change<0?'down':'up'}">${change>0?'+':''}${change.toFixed(1)}% vs FY25</span></article>`;
  }).join('');
  bridge(fy);
  el('answer').innerHTML=`Q4 operating ${headroom>=0?'profit':'loss'} of <b>${money(Math.abs(q.operating))}M</b> ${headroom>=0?'leaves room for another':'requires savings of'} <b>${money(Math.abs(headroom))} per delivery</b> ${headroom>=0?'before break-even.':'to break even.'} Each $100 in extra freight cuts operating income by ${money(inputs.units/10000)}M.`;
  csv=['Line item,Jan-Sep actual USD M,Q4 forecast USD M,FY forecast USD M'];
  el('statement').innerHTML=Object.keys(actual).map((k,i)=>{
    csv.push(`"${labels[i]}",${actual[k]},${q[k].toFixed(4)},${fy[k].toFixed(4)}`);
    const bold=['revenue','cost','gross','opex','operating','pretax','net','common'].includes(k);
    return `<tr class="${bold?'total':''}"><td>${labels[i]}</td><td>${fmt(actual[k])}</td><td>${fmt(q[k])}</td><td>${fmt(fy[k])}</td></tr>`;
  }).join('');
  csv.push('','Q4 assumption,Value','Case,'+name,...Object.keys(inputs).map(k=>fields[k][0]+','+inputs[k]));
}
el('reset').onclick=()=>selectCase('Base');
el('download').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv.join('\r\n')],{type:'text/csv'}));
  a.download='tesla-fy26.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
selectCase('Base');
