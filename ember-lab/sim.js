'use strict';
const VectorSim=(()=>{
const M={
 j:{title:'CINDER JAB',wind:6,hot:4,dur:24,range:111,dmg:5,stop:4},
 k:{title:'ROUNDHOUSE',wind:11,hot:4,dur:37,range:159,dmg:8,stop:7},
 l:{title:'JET RUSH',wind:13,hot:9,dur:42,range:132,dmg:11,stop:8,lunge:13},
 u:{title:'PULSE RAY',wind:18,hot:6,dur:46,range:1100,dmg:7,stop:6,beam:true},
 i:{title:'SKY RAY',wind:17,hot:8,dur:48,range:755,dmg:8,stop:7,beam:true},
 o:{title:'CLINCH THROW',wind:9,hot:4,dur:48,range:90,dmg:13,stop:8,throw:true},
 h:{title:'FLARE TRAP',wind:23,hot:1,dur:42,range:0,dmg:0,stop:0},
 y:{title:'FLARE ARC',wind:23,hot:9,dur:56,range:370,dmg:11,stop:8},
 t:{title:'EMBER OVERDRIVE',wind:38,hot:1,dur:78,range:0,dmg:0,stop:0},
 p:{title:'TOTAL ECLIPSE',wind:65,hot:10,dur:144,range:1100,dmg:26,stop:16}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function actor(x,dir){return {x,dir,y:0,vy:0,hp:100,vx:0,step:0,stride:0,guard:false,stun:0,kb:0,toss:0,action:null};}
function game(){return {a:actor(410,1),b:actor(830,-1),frame:0,freeze:0,combo:0,link:0,level:0,burn:0,trap:null,fx:[],events:[],queue:null,mode:0,show:false,clock:0,index:0,move:'READY',msg:'Land four beam hits to ignite Overdrive.',banner:0};}
const shot=(s,k,p={})=>s.events.push({k,...p});
const note=(s,m,d='')=>{s.move=m;s.msg=d;s.banner=100;};
function start(s,k){
 const a=s.a;
 if(!M[k]||a.hp<=0||a.stun||a.action) return false;
 if(k==='t'&&(s.level!==4||s.burn)){note(s,'OVERDRIVE LOCKED','Land four Pulse or Sky Ray hits first.');return false;}
 if(k==='o'&&a.y>15) return false;
 a.dir=Math.sign(s.b.x-a.x)||a.dir;a.action={k,t:0,hit:false,boost:!!s.burn};a.vx=0;
 note(s,M[k].title,k==='t'?'Temporary power. Health drains while active.':k==='p'?'Windup · cut-in · impact · release':'');
 shot(s,'start',{type:k});return true;
}
function request(s,k){if(!start(s,k)&&s.a.action)s.queue={k,ttl:10};}
function hit(s,k,att=s.a,def=s.b){
 const m=M[k],blocked=def.guard&&!m.throw;
 def.hp=clamp(def.hp-(blocked?1:m.dmg*(att===s.a&&s.burn?1.3:1)),0,100);
 if(!blocked){def.action=null;if(def===s.a)s.queue=null;def.stun=k==='p'?46:k==='o'?34:k==='k'?22:15;def.kb=att.dir*(k==='p'?13:k==='o'?12:k==='l'?7:4);
 if(k==='o'){def.vy=10;def.toss=35;}
 if(att===s.a){s.combo=s.link?s.combo+1:1;s.link=85;if(m.beam)s.level=Math.min(4,s.level+1);}}
 s.freeze=m.stop;
 s.fx.push({kind:blocked?'block':'hit',x:def.x,y:k==='u'?365-att.y:k==='i'?Math.min(390,365-att.y-Math.abs(def.x-att.x)*.33):k==='p'?421-att.y:455-def.y,age:0,max:33,dir:att.dir,power:m.stop});
 shot(s,blocked?'block':'hit',{type:k});
 if(def.hp===0)note(s,'KNOCKOUT','Press R to reset positions.');
}
const reel=[
[20,720,625,'j'],[160,720,578,'k'],[315,850,546,'l'],[495,890,385,'u'],[650,850,390,'i',88],[818,780,390,'u'],
[970,850,410,'u'],[1115,760,700,'o'],[1315,860,410,'h'],[1570,780,520,'y'],[1760,820,470,'t'],
[1900,865,380,'u'],[2070,810,420,'p'],[2410,810,410,'p']
];
function step(s,keys){
 s.events=[];
 if(s.show){s.clock++;const e=reel[s.index];if(e&&s.clock===e[0]){
  s.a=actor(e[2],1);s.b=actor(e[1],-1);s.b.y=e[4]||0;s.b.vy=e[4]?4:0;
  if(e[3]==='i'){s.b.float=20;}
  if(e[3]==='h'){s.b.x=680;}
  s.trap=null;s.freeze=0;s.queue=null;start(s,e[3]);s.index++;
 }else if(s.clock>2670){s.show=false;note(s,'SHOWCASE COMPLETE','Try the sequence yourself or press R to reset.');}}
 if(s.freeze){s.freeze--;return;}
 s.frame++; if(s.link)s.link--;else s.combo=0;
 if(s.banner)s.banner--;
 if(s.burn){s.burn--;s.a.hp=Math.max(1,s.a.hp-.033);}
 for(const f of s.fx)f.age++;s.fx=s.fx.filter(f=>f.age<f.max);
 const a=s.a,b=s.b;let gap=Math.abs(a.x-b.x);
 for(const [q,other] of [[a,b],[b,a]]){
  if(!q.action)q.dir=Math.sign(other.x-q.x)||q.dir;
  if(q.stun){q.stun--;q.x+=q.kb;q.kb*=.87;}
  if(q.toss)q.toss--;
  if(q.y||q.vy){if(q.float&&q.float-->0){}else{q.y+=q.vy;q.vy-=.6;if(q.y<=0){q.y=0;q.vy=0;}}}
  q.x=clamp(q.x,64,1216);
 }
 const move=(q,v)=>{q.vx=(q.vx+v*.27)*.76;q.x=clamp(q.x+q.vx,64,1216);q.stride+=(Math.abs(q.vx)/6-q.stride)*.26;q.step+=Math.abs(q.vx)*.050;};
 if(!a.action&&!a.stun&&a.hp>0){
  a.guard=!!keys.s;
  if(keys.w&&!a.y&&!a.guard)a.vy=12.8;
  move(a,((keys.d?1:0)-(keys.a?1:0))*(a.guard?1.1:6.3));
 }else{a.guard=false;move(a,0);}
 b.guard=s.mode===1&&!s.show&&!b.stun&&!b.action;
 if(!b.stun&&!b.action&&b.hp>0){
   move(b,s.mode===2&&!s.show&&gap>105?b.dir*3.5:0);
   if(s.mode===2&&!s.show&&!a.action&&gap<135&&s.frame%85===0){b.action={k:'k',t:0,hit:false};b.guard=false;}
 }else move(b,0);
 gap=Math.abs(a.x-b.x);
 if(gap<68&&Math.abs(a.y-b.y)<65&&!b.toss){
  const d=Math.sign(b.x-a.x)||1,dr=68-gap;
  const ax=clamp(a.x-d*dr/2,64,1216);b.x=clamp(b.x+d*(dr-Math.abs(ax-a.x)),64,1216);a.x=ax;
 }
 for(const [q,other] of [[a,b],[b,a]]){
  if(!q.action)continue;
  const z=q.action,m=M[z.k];z.t++;
  const d=(other.x-q.x)*q.dir,dy=other.y-q.y;
  if(z.k==='l'&&z.t>m.wind-8&&z.t<m.wind+9&&d>75)q.x=clamp(q.x+q.dir*Math.min(m.lunge,d-70),64,1216);
  if(z.k==='p'&&z.t===36)shot(s,'cut',{type:'p'});
  if(z.t===m.wind){
   if(z.k==='h')s.trap={x:clamp(q.x+q.dir*270,70,1210),age:0,dir:q.dir};
   else if(z.k==='t'){s.level=0;s.burn=720;shot(s,'ignite');}
   else if(m.beam||z.k==='p'||z.k==='y')shot(s,'release',{type:z.k});
  }
  const aligned=z.k==='i'?dy>-25&&dy<310&&dy>d*.13-32:z.k==='p'||Math.abs(dy)<105;
  if(!z.hit&&z.t>=m.wind&&z.t<m.wind+m.hot&&d>=0&&d<=m.range&&aligned&&other.hp>0){
    z.hit=true;hit(s,z.k,q,other);
  }
  const cancel=q===a&&s.queue&&z.hit&&z.t>=m.wind+5&&(['j','k','l'].includes(z.k))&&['k','l','u','i','p'].includes(s.queue.k);
  if(z.t>=m.dur||cancel){q.action=null;if(q===a&&s.queue){const k=s.queue.k;s.queue=null;start(s,k);}}
 }
 if(s.queue&&--s.queue.ttl<=0)s.queue=null;
 if(s.trap){
  const z=s.trap;
  if(++z.age===55){shot(s,'release',{type:'h'});if(Math.abs(b.x-z.x)<122&&b.y<170&&b.hp>0)hit(s,'y');}
  if(z.age>86)s.trap=null;
 }
}
return {game,step,request,M,reel,clamp};
})();
if(typeof module!=='undefined')module.exports=VectorSim;
