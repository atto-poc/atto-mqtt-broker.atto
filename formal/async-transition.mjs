import assert from 'node:assert/strict';
const initial={id:0,phase:0,pending:-1,delivered:[0,0],online:true,epoch:0};
const key=s=>JSON.stringify(s);
function explore(mut='none'){
  const q=[initial],seen=new Set([key(initial)]);let edges=0,completed=0,reconnects=0,duplicates=0;
  for(let i=0;i<q.length;i++){
    const s=q[i];
    if(s.delivered.some(n=>n>1))return {violation:'duplicate application effect'};
    if(s.delivered.slice(0,s.id).some(n=>n!==1))return {violation:'PUBCOMP without application effect'};
    if(s.id===2)completed++;
    const add=(f,kind)=>{const n=structuredClone(s);f(n);edges++;if(kind==='reconnect')reconnects++;if(key(n)===key(s)){duplicates++;return;}const k=key(n);if(!seen.has(k)){seen.add(k);q.push(n);}};
    if(s.online){
      add(n=>{n.online=false;},'disconnect');
      if(s.id<2&&s.phase===0)add(n=>{n.phase=1;},'send');
      if(s.phase===1){
        // PUBLISH may arrive repeatedly until PUBREC is delivered.
        add(n=>{n.pending=s.id;},'publish');
        if(s.pending===s.id)add(n=>{n.phase=2;},'pubrec');
      }
      if(s.phase===2){
        // PUBREL effect and clearing the pending record are one abstract commit.
        add(n=>{if(n.pending===s.id||mut==='repeat-effect'){n.delivered[s.id]++;n.pending=-1;}},'pubrel');
        if(s.pending===-1)add(n=>{n.id++;n.phase=0;},'pubcomp');
      }
    }else if(s.epoch<2)add(n=>{n.online=true;n.epoch++;if(mut==='lose-pending')n.pending=-1;},'reconnect');
  }
  return {states:q.length,edges,completed,reconnects,duplicates};
}
const baseline=explore();
assert.ok(!baseline.violation&&baseline.completed>0&&baseline.reconnects>0&&baseline.duplicates>0);
const mutants=[explore('repeat-effect').violation,explore('lose-pending').violation];
assert.deepEqual(mutants,['duplicate application effect','PUBCOMP without application effect']);
console.log(JSON.stringify({baseline,mutants}));
