'use strict';
function courseModel({plans,lessons}) {
  const valid = p => Number.isInteger(p) && !!plans[p];
  const open = p => lessons.flatMap(({min},i)=>valid(p) && min<=p ? [i] : []);
  function clean(raw={}) {
    const plan = valid(raw?.plan) ? raw.plan : null;
    const ids = open(plan);
    const done = Array.isArray(raw?.done) ? [...new Set(raw.done.filter(n=>ids.includes(n)))] : [];
    return {plan,done,current:ids.includes(raw?.current)?raw.current:ids[0]??0};
  }
  const progress = s => Math.round(100*s.done.length/(open(s.plan).length||1));
  function resume(s) {
    return s.done.includes(s.current) ? open(s.plan).find(n=>!s.done.includes(n))??s.current : s.current;
  }
  function toggle(s,i) {
    return clean({...s,done:s.done.includes(i)?s.done.filter(n=>n!==i):[...s.done,i]});
  }
  function price(p,previous=null) {
    const cost=plans[p]?.price, base=valid(previous)?plans[previous].price:0;
    if (![cost,base].every(n=>Number.isFinite(n)&&n>=0) || cost<base) return 'Стоимость уточняется';
    return (valid(previous)?'Доплата — ':'')+(cost-base).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽';
  }
  return {valid,open,clean,progress,resume,toggle,price};
}
