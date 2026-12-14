import assert from 'node:assert/strict';
const initial={epoch:1,pending:[0,0],next:1,queued:[],retired:0};
const key=s=>JSON.stringify(s);
function explore(mut='none'){
  const q=[initial],seen=new Set([key(initial)]);let edges=0,takeovers=0,stale=0,reused=0;
  for(let i=0;i<q.length;i++){
    const s=q[i];let violation;
    const add=(kind,f)=>{const n=structuredClone(s);f(n);edges++;if(kind==='takeover')takeovers++;const k=key(n);if(!seen.has(k)){seen.add(k);q.push(n);}};
    if(s.epoch<3)for(const clean of [false,true])add('takeover',n=>{n.epoch++;if(clean)n.pending=[0,0];});
    for(let id=0;id<2;id++){
      if(!s.pending[id]&&s.next<=4){
        if(s.retired&(1<<id))reused++;
        add('send',n=>{n.pending[id]=n.next++;});
      }
      if(s.pending[id]&&!s.queued.some(a=>a[0]===s.epoch&&a[1]===id))add('queue',n=>{
        n.queued.push([s.epoch,id,s.pending[id]]);
        n.queued.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      });
    }
    for(let k=0;k<s.queued.length;k++){
      const [epoch,id,generation]=s.queued[k];
      if(epoch!==s.epoch)stale++;
      add('deliver',n=>{
        n.queued.splice(k,1);
        if((epoch===s.epoch||mut==='ignore-epoch')&&n.pending[id]){
          if(epoch!==s.epoch||n.pending[id]!==generation)violation='stale connection acknowledgement retired publication';
          n.pending[id]=0;n.retired|=1<<id;
        }
      });
    }
    if(violation)return {violation};
  }
  return {states:q.length,edges,takeovers,stale,reused};
}
const baseline=explore();assert.ok(!baseline.violation&&baseline.takeovers&&baseline.stale&&baseline.reused);
assert.equal(explore('ignore-epoch').violation,'stale connection acknowledgement retired publication');
console.log(JSON.stringify({baseline,mutant:'stale connection acknowledgement retired publication'}));
