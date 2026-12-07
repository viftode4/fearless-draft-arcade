import {newRun,deal,pick,rel,roundTime} from '../src/logic.js';
function play(seed,mode,react){const r=newRun(seed);let t=0;
 while(r.clock>0&&r.round<400){deal(r);let best=-1,bs=-9;
  r.hand.forEach((o,i)=>{let n=0;for(const th of r.threats)n+=rel(o.type,th);if(mode==='rand')n=Math.random();if(n>bs){bs=n;best=i}});
  const rt=roundTime(r.round);const used=Math.min(rt,react); // seconds spent
  r.clock-=used; pick(r,best,Math.max(0,1-react/rt));}
 return r.score}
for(const [m,rc] of [["rand",1.2],["opt",2],["opt",1.2],["opt",.7]]){let a=[];for(let s=1;s<=200;s++)a.push(play(s,m,rc));a.sort((x,y)=>x-y);console.log(m,rc,'median',a[100],'p90',a[180],'max',a[199])}
