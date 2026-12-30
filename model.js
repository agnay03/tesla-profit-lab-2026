// USD millions except deliveries, GWh, percentages and per-unit deltas.
const prior = {revenue:94827, gross:17094, opex:12739, operating:4355, net:3855, common:3794};
const actual = {
  sales:55573, credits:639, leasing:1098, energy:8428, services:12931,
  revenue:78669, salesCost:46052, leaseCost:567, energyCost:5882, serviceCost:11203,
  cost:63704, gross:14965, rd:7078, admin:5830, opex:12908, operating:2057,
  interest:1301, expense:263, other:-62, pretax:3033, tax:610, net:2423, nci:45, common:2378
};
const q3 = {
  deliveries:486532, storage:13.7, sales:20094, credits:113, leasing:353,
  energy:2881, services:4605, salesCost:16570, leaseCost:184, energyCost:1927,
  serviceCost:3871, rd:2761, admin:2015, interest:445, expense:90, nci:17
};
const cases = {
  Downside:{units:462201, gwh:15.1, price:-1200, freight:350, spend:8},
  Base:{units:481871, gwh:16.8, price:0, freight:0, spend:3},
  Upside:{units:501541, gwh:18.5, price:600, freight:-100, spend:0}
};

function forecast({units,gwh,price,freight,spend}) {
  const q = {};
  const scale = units/q3.deliveries;
  q.sales = q3.sales*scale + units*price/1e6;
  q.credits = q3.credits;
  q.leasing = q3.leasing;
  q.energy = q3.energy*gwh/q3.storage;
  q.services = q3.services;
  q.revenue = q.sales+q.credits+q.leasing+q.energy+q.services;
  q.salesCost = q3.salesCost*scale + units*freight/1e6;
  q.leaseCost = q3.leaseCost;
  q.energyCost = q3.energyCost*gwh/q3.storage;
  q.serviceCost = q3.serviceCost;
  q.cost = q.salesCost+q.leaseCost+q.energyCost+q.serviceCost;
  q.gross = q.revenue-q.cost;
  q.rd = q3.rd*(1+spend/100);
  q.admin = q3.admin*(1+spend/100);
  q.opex = q.rd+q.admin;
  q.operating = q.gross-q.opex;
  q.interest = q3.interest;
  q.expense = q3.expense;
  q.other = 0;
  q.pretax = q.operating+q.interest-q.expense+q.other;
  q.tax = Math.max(0,q.pretax)*actual.tax/actual.pretax;
  q.net = q.pretax-q.tax;
  q.nci = q3.nci;
  q.common = q.net-q.nci;
  const fy = Object.fromEntries(Object.keys(actual).map(k=>[k,actual[k]+q[k]]));
  return {q,fy,headroom:q.operating*1e6/units};
}
if(typeof module !== 'undefined') module.exports={prior,actual,q3,cases,forecast};
