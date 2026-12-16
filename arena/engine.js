'use strict';
const DATA=[{name:'ChatGPT',hero:'The Gridweaver',color:'#68f7b4',super:'Canvas Breakthrough',coach:'Don’t rewrite it. Just fix this part!',rate:5.9},{name:'Claude',hero:'The Amber Guard',color:'#ffae72',super:'Amber Echo',coach:'AI has risks. Safety check first!',rate:5.7}];
const CAMEO=[
  {name:'Sam Altman', company:'OpenAI', call:'Partner, you’re up!', duration:119},
  {name:'Dario Amodei', company:'Anthropic', call:'Hold the line. Now, go!', duration:170}
];
const MOVE={jab:{wind:5,act:4,end:11,reach:111,damage:6,stun:18,push:5,stop:4},kick:{wind:10,act:5,end:19,reach:153,damage:12,stun:24,push:13,stop:7},air:{wind:6,act:10,end:13,reach:125,damage:9,stun:18,push:7,stop:5},assist:{wind:10,act:8,end:19,reach:128,damage:8,stun:22,push:8,stop:5},super:{wind:17,act:8,end:28,reach:216,damage:29,stun:43,push:24,stop:11}};
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));const FACE=(a,b)=>b.x>=a.x?1:-1;
const fighter=(id,x)=>({id,x,y:0,vy:0,vx:0,dir:1,health:100,lagHP:100,stun:0,guard:false,move:null,step:0,dash:0,ghost:0,buffer:null,combo:0,comboTime:0,ready:false});
class Engine{
 constructor({first=0,training=false,emit=()=>{},random=Math.random}={}){this.training=training;this.emit=emit;this.random=random;this.teams=[[fighter(first,435),fighter(1-first,435)],[fighter(1-first,845),fighter(first,845)]];this.index=[0,0];this.meter=training?[100,65]:[35,35];this.side=[null,null];this.pendingAssist=null;this.cameosSeen=new Set();this.assistLock=[0,0];this.swapLock=[0,0];this.freeze=0;this.frame=0;this.clock=65*60;this.intro=training?35:85;this.over=false;this.winner=-1;this.aiNext=25;this.streak=0;this.sparks=[];this.cut=null;this.jolt=0;this.cam={x:640,zoom:1};this.controls={left:false,right:false,guard:false};this.cpuGuard=false;this.now=-1}
 active(i){return this.teams[i][this.index[i]]}
 mate(i){return this.teams[i][1-this.index[i]]}
 feedback(type,i,a=this.active(i),b=this.active(1-i)){this.emit(type,{i,a,b,combo:a.combo});}
 input(i,name){
  if(this.over||this.intro||this.pendingAssist)return false;
  const a=this.active(i),b=this.active(1-i);
  if(name==='assist'){
   if(this.assistLock[i]||this.mate(i).health<=0||a.health<=0||a.stun>0)return false;
   if(i!==0)return this.releaseAssist(i);
   const id=this.mate(i).id;
   if(!this.training&&this.cameosSeen.has(id))return this.releaseAssist(i);
   this.cameosSeen.add(id);
   this.pendingAssist={i,id,t:0,duration:CAMEO[id].duration};
   this.emit('assist_intro',{i,id});return true;
  }
  if(name==='swap'){
   if(this.swapLock[i]||this.mate(i).health<=0||a.stun>0)return false;
   if(a.move&&!this.side[i])return false;return this.swap(i);
  }
  if(name==='jump'){if(a.y||a.stun||a.move)return false;a.vy=14;a.y=1;this.feedback('jump',i);return true}
  if(name==='dash'){if(a.stun||a.move||a.y||a.dash)return false;a.dash=13;a.vx=14*FACE(a,b);this.feedback('dash',i);return true}
  let kind=a.y>0&&name!=='super'?'air':name;
  if(!MOVE[kind]||a.stun||a.health<=0||kind==='assist')return false;
  if(kind==='super'&&this.meter[i]<50)return false;
  if(a.move){
   const m=a.move, cancel=m.hit&&!m.block&&(m.kind==='jab'&&(kind==='kick'||kind==='super')||m.kind==='kick'&&kind==='super');
   if(!cancel||m.t<MOVE[m.kind].wind+2||this.freeze){a.buffer={name,life:11};return false;}
  }
  if(this.freeze){a.buffer={name,life:10};return false}
  a.dir=FACE(a,b);a.guard=false;a.move={kind,t:0,hit:false,dir:a.dir};a.buffer=null;
  if(kind==='super'){this.meter[i]-=50;this.freeze=15;this.cut={kind:'cast',id:a.id,side:i,life:36,max:36};this.feedback('charge',i);}
  else this.feedback('swing',i);
  return true;
 }
 releaseAssist(i){
  const a=this.active(i), id=this.mate(i).id;
  const buddy=fighter(id,clamp(a.x-a.dir*133,58,1222));buddy.dir=a.dir;
  buddy.move={kind:'assist',t:0,hit:false,dir:a.dir};buddy.owner=i;
  this.side[i]=buddy;this.assistLock[i]=215;this.feedback('assist',i,buddy,this.active(1-i));return true;
 }
 swap(i,force=false){const old=this.active(i), n=this.mate(i);if(n.health<=0)return false;const side=this.side[i];this.index[i]=1-this.index[i];n.x=force?clamp(old.x-old.dir*72,58,1222):side?.x??old.x;n.y=0;n.vy=0;n.vx=0;n.stun=0;n.move=null;n.guard=false;n.ghost=force?24:12;n.dir=FACE(n,this.active(1-i));old.move=null;this.side[i]=null;this.swapLock[i]=240;this.feedback(force?'relay':'swap',i);return true}
 hit(a,b,i,kind){
  const m=a.move,v=MOVE[kind],lim=kind==='super'?114:kind==='air'?111:82,delta=(b.x-a.x)*m.dir;
  if(m.hit||b.health<=0||b.ghost>0||delta < -30||delta>v.reach||Math.abs(a.y-b.y)>lim)return;
  const block=b.guard&&FACE(b,a)===b.dir; m.hit=true;m.block=block;
  const lead=this.active(i);
  if(!block){lead.combo=lead.comboTime?lead.combo+1:1;lead.comboTime=55;}
  const dmg=block?kind==='super'?5:0:Math.round(v.damage*Math.max(.65,1-(lead.combo-1)*.095));
  b.health=Math.max(0,b.health-dmg); b.stun=block?kind==='super'?18:9:v.stun;b.move=null;b.buffer=null;b.dash=0;
  b.vx=m.dir*(block?v.push*.48:v.push);
  if(kind==='super'&&!block){b.y=Math.max(2,b.y);b.vy=11;this.cut={kind:'impact',id:a.id,side:i,life:27,max:27};}
  if(!block){this.meter[i]=Math.min(100,this.meter[i]+(kind==='super'?0:kind==='assist'?4:kind==='kick'?14:11));this.meter[1-i]=Math.min(100,this.meter[1-i]+7);}
  this.freeze=block?3:v.stop;this.jolt=kind==='super'?24:kind==='kick'?11:5;
  this.sparks.push({x:(a.x+b.x)/2+13*m.dir,y:370-(a.y+b.y)/2,dir:m.dir,kind,block,id:a.id,life:kind==='super'?25:17,max:kind==='super'?25:17,seed:this.frame+i*31});
  this.feedback(block?'block':kind,i,a,b);
 }
 motion(a,b,i,side=false){
  if(a.stun>0)a.stun--;if(a.ghost>0)a.ghost--;if(a.comboTime>0)a.comboTime--;else a.combo=0;
  if(!a.move&&!a.stun)a.dir=FACE(a,b);
  if(a.y>0){a.y=Math.max(0,a.y+a.vy);a.vy-=.85;if(!a.y)a.vy=0}
  if(a.dash>0)a.dash--;
  a.x=clamp(a.x+a.vx,55,1225);a.vx*=a.dash>.5?.9:.73;
  if(a.move){
   const m=a.move,v=MOVE[m.kind];m.t++;
   if(m.kind==='assist'&&m.t<v.wind+3)a.x=clamp(a.x+m.dir*19,55,1225);
   if(m.kind==='super'&&m.t>3&&m.t<=v.wind)a.x=clamp(a.x+m.dir*Math.min(12,Math.max(0,Math.abs(b.x-a.x)-116)*.20),55,1225);
   if(m.kind==='kick'&&m.t>4&&m.t<v.wind+3)a.x=clamp(a.x+m.dir*3.9,55,1225);
   if(m.t>=v.wind&&m.t<v.wind+v.act)this.hit(a,b,i,m.kind);
   if(m.t>=v.wind+v.act+v.end)a.move=null;
  }
  if(a.buffer&&!side){
   const buf=a.buffer;if(--buf.life<=0)a.buffer=null;else if(!a.move||a.move.t>=MOVE[a.move.kind].wind+2&&a.move.hit&&!a.move.block) this.input(i,buf.name);
  }
 }
 tick(){
  if(this.over)return;
  if(this.pendingAssist){
   const p=this.pendingAssist;
   if(++p.t===24)this.emit('assist_voice',{i:p.i,id:p.id});
   if(p.t>=p.duration){this.pendingAssist=null;this.releaseAssist(p.i);}
   return;
  }
  this.frame++;this.jolt*=.80;
  if(this.cut&&--this.cut.life<=0)this.cut=null;
  for(const v of this.sparks)v.life--;this.sparks=this.sparks.filter(v=>v.life>0);
  const a=this.active(0),b=this.active(1);
  this.cam.x+=(clamp((a.x+b.x)/2,495,785)-this.cam.x)*.062;
  const zoom=this.cut?(this.cut.kind==='cast'?1.23:1.16):clamp(1.13-Math.abs(a.x-b.x)/3300,.87,1.08);this.cam.zoom+=(zoom-this.cam.zoom)*.09;
  if(this.intro>0){this.intro--;return}
  if(this.freeze>0){this.freeze--;return}
  if(!this.training&&--this.clock<=0){const h=this.teams.map(t=>t[0].health+t[1].health);this.finish(h[0]===h[1]?-1:Number(h[1]>h[0]));return}
  for(const [i,f] of [a,b].entries()){
    if(f.health<=0){if(this.training){f.health=100;f.lagHP=100;f.stun=0;f.ghost=20;}else if(!this.swap(i,true)){this.finish(1-i);return}}
    if(this.assistLock[i]>0)this.assistLock[i]--;if(this.swapLock[i]>0)this.swapLock[i]--;
  }
  const p=this.active(0),q=this.active(1);
  p.guard=!!this.controls.guard&&!p.move&&!p.dash&&!p.stun&&p.y===0;
  if(!p.move&&!p.stun&&!p.guard&&!p.dash){const go=Number(this.controls.right)-Number(this.controls.left);p.x=clamp(p.x+go*DATA[p.id].rate*(p.y?.89:1),55,1225);if(go)p.step+=Math.abs(go)*.21;else p.step*=.86;}
  if(this.training){q.guard=this.cpuGuard&&!q.move&&!q.stun&&!q.y;this.meter[0]=Math.min(100,this.meter[0]+.20); }
  else if(!q.move&&!q.stun){
   const dist=Math.abs(p.x-q.x);q.guard=p.move?.t>2&&dist<160&&this.aiNext%5===1&&q.y===0;
   if(!q.guard&&dist>103){q.x=clamp(q.x+FACE(q,p)*4.6,55,1225);q.step+=.19;} else q.step*=.87;
   if(--this.aiNext<=0){const s=this.random();this.aiNext=15+Math.floor(s*19);
    if(dist<224&&this.meter[1]>=50&&s>.73)this.input(1,'super');
    else if(dist<150&&!q.guard)this.input(1,dist<113&&s<.62?'jab':'kick');
    else if(dist<280&&s>.53)this.input(1,'assist');
    else if(dist>245&&s<.30)this.input(1,'dash');
   }
  }
  this.motion(p,q,0);this.motion(q,p,1);
  if(Math.abs(p.y-q.y)<75&&Math.abs(p.x-q.x)<77){const dir=FACE(p,q),mid=clamp((p.x+q.x)/2,94,1186);p.x=mid-dir*39;q.x=mid+dir*39;}
  for(let i=0;i<2;i++){const f=this.side[i];if(f){this.motion(f,this.active(1-i),i,true);if(!f.move)this.side[i]=null;}for(const v of this.teams[i])v.lagHP+=(v.health-v.lagHP)*.07;}
 }
 finish(w){this.over=true;this.winner=w;this.feedback('ko',w===1?1:0);}
}
if(typeof module!=='undefined')module.exports={Engine,DATA,MOVE,CAMEO};
