// Host-only deterministic reference, not native Atto or network qualification.
function verify(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 class Session{
  constructor(){this.epoch=0;this.online=false;this.pending=new Map();this.retained=new Map()}
  connect(clean=false){if(this.epoch>=32)return null;this.epoch++;this.online=true;if(clean)this.pending.clear();return {epoch:this.epoch,replay:[...this.pending].map(([id,value])=>({id,value,dup:true}))}}
  valid(epoch){return this.online&&epoch===this.epoch}
  disconnect(epoch){if(!this.valid(epoch))return false;this.online=false;return true}
  deliver(epoch,id,value){if(!this.valid(epoch)||!Number.isInteger(id)||id<1||id>65535||this.pending.has(id)||this.pending.size>=3||!Number.isSafeInteger(value))return false;this.pending.set(id,value);return true}
  ack(epoch,id){if(!this.valid(epoch)||!this.pending.has(id))return false;return this.pending.delete(id)}
  retain(topic,value){if(!["a","b"].includes(topic)||!(value===null||Number.isSafeInteger(value)))return false;if(value===null)this.retained.delete(topic);else this.retained.set(topic,value);return true}
  snapshot(){return JSON.stringify([this.epoch,this.online,[...this.pending],[...this.retained]])}
 }
 let cases=0;
 for(let clean=0;clean<=1;clean++)for(let ackBefore=0;ackBefore<=1;ackBefore++)for(const id of [1,65535]){
  const s=new Session();const first=s.connect().epoch;
  assert(s.retain("a",8)&&s.deliver(first,id,42),"publish");
  if(ackBefore)assert(s.ack(first,id),"ack");
  assert(s.disconnect(first),"disconnect");const next=s.connect(!!clean);
  const expected=!clean&&!ackBefore;
  assert(next.replay.length===(expected?1:0),"persistent replay");
  if(expected)assert(next.replay[0].id===id&&next.replay[0].dup&&next.replay[0].value===42,"DUP identity");
  const old=s.snapshot();assert(!s.ack(first,id)&&!s.disconnect(first)&&!s.deliver(first,id,99)&&s.snapshot()===old,"stale epoch atomic");
  assert(s.retained.get("a")===8&&s.retain("a",null)&&!s.retained.has("a"),"retained independent");
  if(expected){assert(!s.deliver(next.epoch,id,1),"inflight id reuse");assert(s.ack(next.epoch,id)&&!s.ack(next.epoch,id),"duplicate ack")}
  assert(s.deliver(next.epoch,id,7),"reuse after acknowledgement");cases++;
 }
 const s=new Session(),e=s.connect().epoch;
 for(let i=1;i<=3;i++)assert(s.deliver(e,i,i),"fill");
 const before=s.snapshot();assert(!s.deliver(e,4,4)&&!s.deliver(e,0,0)&&!s.deliver(e,65536,0)&&s.snapshot()===before,"capacity and packet id");
 assert(s.ack(e,2)&&s.deliver(e,4,4),"credit recovery");
 return {cases,inflightCapacity:3,scope:"serialized host QoS 1 outbound"};
}
console.log(JSON.stringify(verify()));
