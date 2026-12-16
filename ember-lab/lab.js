'use strict';
const $=q=>document.querySelector(q), view=$('#view'), draw=makeArt(view.getContext('2d',{alpha:false}));
const {game,step,request,M}=VectorSim, keyboard=new Set(), holds=new Map();
let s=game(), ac=null, master=null, noise=null, mute=false, running=false, duck=false, jumpBuffer=0;
const score=typeof createBattleScore==='function'?createBattleScore(()=>ac,'../battle-loop.mp3',()=>mute):null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function soundOn(){
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   master=ac.createGain();master.gain.value=mute?0:.28;master.connect(ac.destination);
   noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
   const f=noise.getChannelData(0);for(let i=0;i<f.length;i++)f[i]=Math.random()*2-1;
  }
  ac.resume().then(()=>{if(!running){running=true;score?.start();}}).catch(()=>{});
 }catch{}
}
function tone(a,b,d,v,type='sine',delay=0){
 const t=ac.currentTime+delay, o=ac.createOscillator(), g=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.015);
}
function hiss(filter,tail,v,d,band='bandpass'){
 const t=ac.currentTime,o=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();
 o.buffer=noise;q.type=band;q.frequency.setValueAtTime(filter,t);q.frequency.exponentialRampToValueAtTime(tail,t+d);q.Q.value=.7;
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q);q.connect(g);g.connect(master);o.start(t,0,d);
}
function foley(e){
 if(!ac||mute||ac.state!=='running')return;
 if(e.k==='hit'){const heavy=['p','o','l'].includes(e.type);tone(heavy?135:190,heavy?37:68,heavy?.31:.15,.8,'triangle');hiss(2700,460,.52,.18);}
 if(e.k==='block'){tone(970,242,.16,.34,'triangle');hiss(3360,1700,.26,.09);}
 if(e.k==='start'){
  if(['p','t','u','i','y','h'].includes(e.type)){const dur=M[e.type].wind/60*.88;tone(110,420,dur,.17,'triangle');tone(185,595,dur,.055,'sawtooth');}
  else hiss(630,3300,.27,.125);
 }
 if(e.k==='cut'){tone(74,49,.29,.42,'triangle');tone(258,510,.24,.12,'triangle');}
 if(e.k==='release'){
  const heavy=e.type==='p';tone(heavy?170:330,heavy?38:81,heavy?.63:.24,heavy?.72:.4,'sawtooth');hiss(2990,530,.45,heavy?.52:.21);
 }
 if(e.k==='ignite'){[123,185,246].forEach((v,i)=>tone(v,v*1.5,.4,.22,'triangle',i*.062));hiss(3500,700,.40,.49);}
}
function reset(show=false){
 const mode=s.mode;s=game();s.show=show;s.mode=show?0:mode;s.msg=show?'Auto showcase. Press any movement or attack key to take over.':s.msg;
 keyboard.clear();holds.clear();jumpBuffer=0;hud();
}
const modes=['Passive','Guard','Counter'];
function hud(){
 $('#hp').value=s.a.hp;$('#opp').value=s.b.hp;
 const fill=s.burn?4:s.level;
 $('#shards').setAttribute('aria-label',s.burn?'Overdrive active':fill+' of 4 embers');
 $('#shards').querySelectorAll('b').forEach((n,i)=>n.classList.toggle('on',i<fill));
 $('#move').textContent=s.move;
 $('#detail').textContent=s.burn?'OVERDRIVE · '+(s.burn/60).toFixed(1)+' s · Health drain':s.msg;
 $('#combo').textContent=s.combo>1?s.combo+' HITS':'';
 $('#show').textContent=s.show?'Stop showcase':'Play showcase';
 $('#mode').textContent='Dummy: '+modes[s.mode];
}
const map={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'};
function cancelShow(){if(s.show){s.show=false;s.msg='Manual control';}}
function control(k){soundOn();cancelShow();const n=s.events.length;request(s,k);for(const e of s.events.slice(n))if(e.k==='start')foley(e);}
addEventListener('keydown',e=>{
 const k=map[e.key.toLowerCase()]||e.key.toLowerCase();
 if(e.altKey||e.ctrlKey||e.metaKey||!('adwsr'.includes(k)&&k.length===1)&&!M[k])return;
 if(e.target?.tagName==='BUTTON'&&e.key.length>1)return;
 e.preventDefault();
 if(!e.repeat){soundOn();cancelShow();keyboard.add(k);if(k==='w')jumpBuffer=6;if(k==='r')reset();else if(M[k])control(k);}
});
addEventListener('keyup',e=>keyboard.delete(map[e.key.toLowerCase()]||e.key.toLowerCase()));
addEventListener('blur',()=>{keyboard.clear();holds.clear();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keyboard.clear();holds.clear();}score?.setPaused(document.hidden);});
$('.actions').addEventListener('click',e=>{const b=e.target.closest('[data-key]');if(b){control(b.dataset.key);view.focus({preventScroll:true});}});
document.querySelectorAll('[data-hold]').forEach(b=>{
 b.addEventListener('pointerdown',e=>{e.preventDefault();soundOn();cancelShow();b.setPointerCapture(e.pointerId);holds.set(e.pointerId,b.dataset.hold);if(b.dataset.hold==='w')jumpBuffer=6;});
 const clear=e=>holds.delete(e.pointerId);b.addEventListener('pointerup',clear);b.addEventListener('pointercancel',clear);b.addEventListener('lostpointercapture',clear);
});
view.addEventListener('pointerdown',soundOn);
$('#reset').onclick=()=>{soundOn();reset();view.focus({preventScroll:true});};
$('#show').onclick=()=>{soundOn();reset(!s.show);view.focus({preventScroll:true});};
$('#mode').onclick=()=>{soundOn();cancelShow();s.mode=(s.mode+1)%modes.length;hud();view.focus({preventScroll:true});};
$('#sound').onclick=()=>{soundOn();mute=!mute;if(master)master.gain.setTargetAtTime(mute?0:.28,ac.currentTime,.05);score?.sync();$('#sound').textContent='Sound: '+(mute?'Off':'On');$('#sound').setAttribute('aria-pressed',String(mute));};
let last=0, acc=0, paint=0;
function frame(ts){
 if(!last)last=ts;acc+=Math.min(70,ts-last);last=ts;
 while(acc>=1000/60){
  const ctl={};for(const k of keyboard)ctl[k]=true;for(const k of holds.values())ctl[k]=true;
  if(jumpBuffer>0){ctl.w=true;jumpBuffer--;}
  step(s,ctl);for(const e of s.events)foley(e);
  acc-=1000/60;
 }
 const cut=s.a.action?.k==='p'&&s.a.action.t>=20&&s.a.action.t<74;
 const over=s.a.action?.k==='t'&&s.a.action.t>=10&&s.a.action.t<61;
 if(duck!==(cut||over)){duck=cut||over;score?.duck(duck);}
 const film=!reduced.matches&&((cut&&s.a.action.t<65)||(over&&s.a.action.t<59));
 view.parentElement.classList.toggle('film',film);
 draw(s,reduced.matches);
 if(paint++%5===0)hud();
 requestAnimationFrame(frame);
}
hud();requestAnimationFrame(frame);
