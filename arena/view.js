'use strict';
const $=id=>document.getElementById(id), canvas=$('display'), ctx=canvas.getContext('2d',{alpha:false}); const W=1280,H=640, FLOOR=526;
const load=src=>{const im=new Image();im.src=src;return im}, ready=im=>im.complete&&im.naturalWidth>0;
const stage=load('stage.webp');
const guestArt=load('assist-portraits.webp');
const guestUrls=['assist-en-mint.mp3','assist-en-amber.mp3'];
const guestMedia=guestUrls.map(src=>{const v=new Audio(src);v.preload='auto';v.volume=.86;return v;});
const guestBuffers=[null,null];let voicesWarmed=false, speaking=null, suspendedVoice=null;
function warmGuest(){
 if(voicesWarmed||!audio)return;voicesWarmed=true;
 guestUrls.forEach((src,i)=>fetch(src).then(r=>{if(!r.ok)throw Error('guest audio');return r.arrayBuffer()}).then(b=>audio.decodeAudioData(b)).then(b=>{guestBuffers[i]=b;}).catch(()=>{}));
}
function stopGuest(reset=true){
 if(speaking){if(speaking.media){speaking.media.pause();}else{try{speaking.source.stop();}catch{}}speaking=null;}
 if(reset)suspendedVoice=null;
}
function speakGuest(id,offset=0){
 if($('mute').checked)return;stopGuest();
 const buffer=guestBuffers[id];
 if(audio&&audio.state==='running'&&buffer){
  if(offset>=buffer.duration)return;
  const source=audio.createBufferSource(),g=audio.createGain();
  source.buffer=buffer;g.gain.value=.89;source.connect(g).connect(audio.destination);
  speaking={id,source,start:audio.currentTime,offset,duration:buffer.duration};
  source.onended=()=>{if(speaking?.source===source)speaking=null;};source.start(0,offset);
 }else{
  const media=guestMedia[id];media.currentTime=offset;
  speaking={id,media};media.onended=()=>{if(speaking?.media===media)speaking=null;};
  media.play().catch(()=>{if(speaking?.media===media)speaking=null;});
 }
}
function pauseGuest(){
 if(!speaking)return;
 const v=speaking;const offset=v.media?v.media.currentTime:v.offset+audio.currentTime-v.start;
 suspendedVoice={id:v.id,offset};stopGuest(false);
}
function resumeGuest(){const saved=suspendedVoice;suspendedVoice=null;if(saved)speakGuest(saved.id,saved.offset);}
$('mute').onchange=()=>{if($('mute').checked)stopGuest();battleScore.sync();};
const poses=Array.from({length:2},(_,i)=>['idle','jab','lunge','hit','kick','jump'].map(p=>load(['mint','amber'][i]+'-'+p+'.webp')));
const palette=['#81ffc5','#ffb175'];let sim=null,selected=0,paused=false,prev=0,acc=0,flow='select',audio,bus,lastCue='',lastDraw=0;const held={left:false,right:false,guard:false};
const battleScore=createBattleScore(()=>audio,'../battle-loop.mp3?v=042',()=>$('mute').checked||$('music-off').checked);
$('music-off').onchange=()=>battleScore.sync();
const reduced=()=>$('motion').checked||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function bootSound(){try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();bus=audio.createGain();bus.gain.value=.57;bus.connect(audio.destination)}audio.resume().then(()=>battleScore.wake()).catch(()=>{});warmGuest();battleScore.warm();}catch{}}
function playSfx(type){
 if(!audio||audio.state!=='running'||$('mute').checked)return;
 const bank={swing:[330,190,.074,.035,'triangle'],jab:[176,56,.115,.18,'triangle'],kick:[154,38,.195,.29,'triangle'],air:[275,75,.145,.21,'triangle'],assist:[484,140,.21,.19,'triangle'],block:[860,245,.17,.19,'square'],super:[148,31,.40,.33,'sawtooth'],charge:[139,550,.37,.17,'triangle'],tag:[340,790,.15,.17,'triangle'],dash:[155,60,.13,.086,'triangle'],jump:[290,420,.11,.066,'sine'],ko:[155,33,.57,.24,'triangle']};
 const [a,b,d,amp,w]=bank[type]||bank.tag, t=audio.currentTime;let o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=2300;o.type=w;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(f).connect(bus);o.start();o.stop(t+d);
 if(['jab','kick','super','block','assist'].includes(type)){let n=audio.createBuffer(1,Math.floor(audio.sampleRate*d*.65),audio.sampleRate),r=n.getChannelData(0),seed=887;for(let i=0;i<r.length;i++){seed=(Math.imul(seed,1103515245)+12345)|0;r[i]=((seed>>>0)/2147483648-1)*(1-i/r.length)**4*amp*.42;}const s=audio.createBufferSource();s.buffer=n;s.connect(f);s.start();}
}
function cue(type,info){if(type==='assist_intro'){battleScore.duck(true);playSfx('charge');lastCue='Guest cut-in. Combat paused.';return;}
 if(type==='assist_voice'){speakGuest(info.id);lastCue=CAMEO[info.id].call;return;}
 if(type==='assist'){stopGuest();battleScore.duck(false);}if(type==='ko')battleScore.stop();playSfx(type);if(['super','block','kick','swap','relay','assist','ko'].includes(type))lastCue=({super:'Super connects',block:'Guard',kick:'Kick connects',swap:'Tag in',relay:'Partner enters',assist:'Assist',ko:'Match over'})[type];}
function txt(text,x,y,size,color='#fbfaeb',align='left',stroke=0,italic=false){ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.font=(italic?'italic ':'')+'900 '+size+'px system-ui, "Noto Sans CJK TC", sans-serif';ctx.lineJoin='round';if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle='#0b0c14';ctx.strokeText(text,x,y)}ctx.fillStyle=color;ctx.fillText(text,x,y)}
function poly(color, pts){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<pts.length;i++)ctx[i?'lineTo':'moveTo'](...pts[i]);ctx.closePath();ctx.fill();}
function stagePaint(cx,zoom,f){
 ctx.fillStyle='#11232c';ctx.fillRect(0,0,W,H);
 const shift=(cx-640)*.24, expand=1.05+(zoom-1)*.23;
 if(ready(stage))ctx.drawImage(stage,640-690*expand-shift,320-360*expand,1380*expand,720*expand);
 else {const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#142437');bg.addColorStop(1,'#365760');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);}
 const under=ctx.createLinearGradient(0,368,0,H);under.addColorStop(0,'#090d1600');under.addColorStop(.85,'#0c142522');under.addColorStop(1,'#0b111db7');ctx.fillStyle=under;ctx.fillRect(0,368,W,H-368);
 ctx.fillStyle='#11162942';ctx.fillRect(0,0,W,124);ctx.fillStyle='#44627c22';ctx.fillRect(0,534,W,4);
 for(let i=0;i<19;i++){let x=(i*151+f*(.46+i%3*.16))%1350-35,y=160+(i*73)%339;ctx.fillStyle=i%4===0?'#ffad713d':'#76dfde34';ctx.fillRect(x,y,3+i%4,1+i%2);}
 ctx.strokeStyle='#488d9160';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,539);ctx.lineTo(1280,539);ctx.stroke();
}
function portrait(id,x,y,w,h){const im=poses[id][0];if(!ready(im))return;const sw=im.naturalWidth,sh=im.naturalHeight;ctx.drawImage(im,sw*.16,0,sw*.72,sh*.53,x,y,w,h);}
function fallbackBody(a,col){poly('#11111a',[[-62,0],[-29,-149],[51,-150],[65,0],[28,0],[3,-88],[-12,-86],[-29,0]]);poly(col,[[-51,-130],[-36,-233],[42,-235],[55,-147],[14,-108],[-40,-123]]);portrait(a.id,-31,-278,70,74);}
function body(a,isCPU=false,side=false){
 const col=palette[a.id]; const m=a.move,v=m&&MOVE[m.kind];let pose=0,s=0;
 if(a.stun>0&&!a.guard)pose=3;
 else if(a.y>12)pose=m?4:5;
 else if(m){const ext=m.t>=Math.max(2,v.wind-2)&&m.t<=v.wind+v.act+3;pose=ext?(m.kind==='jab'||m.kind==='assist'?1:m.kind==='kick'?4:2):0;s=ext?1:0;}
 let image=poses[a.id][pose];if(!ready(image))image=poses[a.id][pose===4?2:0];if(!ready(image))image=poses[a.id][0];
 const y=FLOOR-a.y;
 ctx.save();ctx.globalAlpha=side?.55:Math.max(.28,1-a.y/440);ctx.fillStyle='#080916bb';ctx.beginPath();ctx.ellipse(a.x,FLOOR+4,side?55:72,side?9:13,0,0,Math.PI*2);ctx.fill();ctx.restore();
 ctx.save();ctx.translate(a.x,y);ctx.scale(a.dir,1);
 const bounce=Math.sin(a.step)*5.4, sway=Math.sin((sim?.frame||0)*.105+a.id)*2.4;
 if(pose===0)ctx.translate(0,(Math.abs(bounce)>.1?-Math.abs(bounce):sway));
 ctx.rotate(a.stun>0&&!a.guard&&pose===3?-.058:a.dash?.1:pose===0?Math.sin(a.step)*.033:0);
 if(a.guard){ctx.translate(-9,4);ctx.scale(.95,.94)}
 if(a.dash>0||side){ctx.globalAlpha=side?.5:.20;for(let i=3;i>=1;i--){ctx.save();ctx.translate(-i*26,2+i);ctx.globalAlpha=(side?.19:.13)/i;if(ready(image)){const h=306,w=image.naturalWidth/image.naturalHeight*h;ctx.drawImage(image,-w*.48,-h,w,h);}ctx.restore()}ctx.globalAlpha=1;}
 // Sprite coloration is in the original artwork; avoid a per-frame canvas filter.
 if(a.ghost>0)ctx.globalAlpha=.73;
 if(ready(image)){const h=pose===4?274:pose===5?261:pose===2?237:pose===3?290:308,w=image.naturalWidth/image.naturalHeight*h;
  const headBack=pose===4?.40:pose===1||pose===2?.41:pose===3?.57:.49;
  ctx.drawImage(image,-w*headBack+(s?8:0),-h,w,h);
 }else fallbackBody(a,col);
 ctx.filter='none'; ctx.globalAlpha=1;
 if(a.guard){ctx.strokeStyle='#95eaffb8';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(22,-144,106,153,-.05,-1.11,1.05);ctx.stroke();ctx.lineWidth=1.8;ctx.strokeStyle='#e3fbffbb';ctx.beginPath();ctx.ellipse(29,-144,116,162,-.05,-.98,.94);ctx.stroke();}
 if(m&&s&&m.kind!=='super'){let a1=m.kind==='kick'?-.53:-.28,a2=m.kind==='kick'?1.17:1.04;ctx.globalAlpha=.66;ctx.strokeStyle=col;ctx.lineWidth=m.kind==='kick'?7:4;ctx.beginPath();ctx.ellipse(14,m.kind==='kick'?-143:-177,154,m.kind==='kick'?88:59,-.28,a1,a2);ctx.stroke();ctx.globalAlpha=1;}
 ctx.restore();
}
function sparks(f){
 const t=1-f.life/f.max,k=f.kind==='super'?1.7:f.kind==='kick'?1.24:1, multi=reduced()?11:f.kind==='super'?36:22;
 for(let i=0;i<multi;i++){
  const seed=((i*79+f.seed*29)%117)/117, angle=(i*.686+(f.seed%9)*.12), dx=Math.cos(angle),dy=Math.sin(angle);
  const rd=(18+seed*145)*t*k, x=f.x+dx*rd,y=f.y+dy*rd;
  ctx.globalAlpha=(1-t)*(.63+seed*.37);ctx.strokeStyle=f.block?'#96edff':i%3===0?'#fff187':palette[f.id];ctx.lineWidth=1.2+4*seed*(1-t);
  const tail=(10+seed*41)*(1-t*.52)*k;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx*tail,y+dy*tail);ctx.stroke();
 }
 ctx.globalAlpha=1;
 if(t<.66&&!reduced()){
  const points=[];for(let i=0;i<12;i++){const theta=i*Math.PI/6 +.08;const r=(i%2===0?71:14)*(1+t*.27)*k;points.push([f.x+Math.cos(theta)*r,f.y+Math.sin(theta)*r]);}
  ctx.globalAlpha=(.66-t)*.95;poly(f.block?'#76e8ff':'#fff4b5',points);ctx.globalAlpha=1;
 }
 if(f.kind!=='jab'||f.block){ctx.save();ctx.translate(f.x, f.y-110-t*49);ctx.rotate(-.12*f.dir);ctx.globalAlpha=Math.min(1,(1-t)*1.8);txt(f.block?'GUARD':f.kind==='super'?'KRAK!':f.kind==='kick'?'WHAM!':'LINK!',0,0,(f.kind==='super'?77:45)*(1+t*.12),f.block?'#c1f8ff':'#fff06d','center',9,true);ctx.restore();}
}
function bar(x,y,w,v,col,right=false){ctx.fillStyle='#101219';ctx.fillRect(x,y,w,18);ctx.fillStyle='#984b62';const lost=w*clamp(v.lagHP,0,100)/100;ctx.fillRect(right?x+w-lost:x,y,lost,18);ctx.fillStyle=col;const n=w*clamp(v.health,0,100)/100;ctx.fillRect(right?x+w-n:x,y,n,18);ctx.fillStyle='#fff6ca55';ctx.fillRect(right?x+w-n:x,y,n,4);ctx.strokeStyle='#dbcba829';ctx.strokeRect(x,y,w,18);}
function hud(e){
 const a=e.active(0),b=e.active(1),m1=e.mate(0),m2=e.mate(1);
 ctx.save();ctx.fillStyle='#060b16d9';ctx.fillRect(0,0,W,119);
 for(const [i,f,m] of [[0,a,m1],[1,b,m2]]){const right=i===1,x=right?736:40,y=45,col=palette[f.id];bar(x,y,505,f,col,right);const tx=right?1240:40;txt((right?'CPU / ':'P1 / ')+DATA[f.id].name,tx,36,25,'#fff8db',right?'right':'left',3);txt(DATA[m.id].name+' '+m.health+' HP',tx,89,15,'#d7dde2',right?'right':'left');
  const align=right?'right':'left', ax=right?1240:40;txt(e.swapLock[i]>0?'Tag in '+Math.ceil(e.swapLock[i]/60)+'s':e.side[i]?'TAG NOW':'Partner ready',ax,109,13,e.swapLock[i]?'#b2b4bd':col,align);
  const left=right?840:41, w=398,fill=w*e.meter[i]/100; ctx.fillStyle='#0a0b12e7';ctx.fillRect(left,586,w,17);ctx.fillStyle=e.meter[i]>=50?'#f2e45f':'#62a7ed';ctx.fillRect(right?left+w-fill:left,586,fill,17);ctx.strokeStyle='#eeedd977';ctx.strokeRect(left,586,w,17);
  ctx.strokeStyle='#f6ede0';ctx.beginPath();ctx.moveTo(left+w/2,586);ctx.lineTo(left+w/2,603);ctx.stroke();txt('Super '+Math.floor(e.meter[i])+' / 100',right?1239:42,623,16,'#fff8cf',align,3);
  if(f.combo>1&&f.comboTime){txt(f.combo+' HIT',right?1107:170,205,46,col,'center',8,true);}
 }
 poly('#e6e174',[[567,22],[708,22],[686,84],[593,84]]);poly('#171821',[[574,27],[700,27],[682,78],[597,78]]);
 txt(e.training?'∞':String(Math.ceil(e.clock/60)),639,68,42,'#f9f06c','center',3,true);ctx.restore();
}
function cinematic(c){
 if(!c)return;const d=DATA[c.id], t=1-c.life/c.max;
 if(c.kind==='impact'){if(reduced())return;ctx.globalAlpha=(1-t)*.43;poly(palette[c.id],[[0,118],[1280,293],[1280,398],[0,512]]);ctx.globalAlpha=1;return;}
 const a=Math.min(1,(1-t)*6.5); ctx.save();ctx.globalAlpha=a;const y=298, rev=c.side?1:-1;
 ctx.translate(reduced()?0:rev*(1-Math.min(1,t*7))**2*155,0);
 poly('#0b0b19f5',[[0,y-123],[1280,y-203],[1280,y+116],[0,y+190]]);
 ctx.save();ctx.beginPath();ctx.moveTo(0,y-123);ctx.lineTo(1280,y-203);ctx.lineTo(1280,y+116);ctx.lineTo(0,y+190);ctx.clip();
 for(let i=0;i<88;i++){const x=(i%22)*61,y0=132+Math.floor(i/22)*62+(i%3)*12;ctx.fillStyle=i%2?d.color+'44':'#ffffff2b';ctx.beginPath();ctx.arc(x,y0,4+i%5,0,7);ctx.fill();}
 const lx=c.side?930:97; if(ready(poses[c.id][0])){poly(d.color+'b8',[[lx+20,148],[lx+249,101],[lx+284,409],[lx,453]]);ctx.save();ctx.beginPath();ctx.rect(lx,122,281,313);ctx.clip();portrait(c.id,lx-9,114,306,345);ctx.restore();}
 const x=c.side?108:388;
 txt('SIGNATURE  //  '+d.name,x,233,27,d.color,'left',7,true);
 txt(d.super,x,311,74,'#ffea81','left',11,true);
 txt('“'+d.coach+'”',x,359,24,'#f5edd0','left',7);
 ctx.restore();ctx.strokeStyle=d.color;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,y-123);ctx.lineTo(1280,y-203);ctx.moveTo(0,y+190);ctx.lineTo(1280,y+116);ctx.stroke();ctx.restore();
}
function guestPanel(p){
 const d=CAMEO[p.id], tone=palette[p.id], t=p.t, stop=p.duration;
 const soft=reduced(), entrance=soft?1:Math.min(1,t/16), exit=soft?1:Math.min(1,(stop-t)/13), reveal=t>=24;
 ctx.save();
 ctx.fillStyle='#080c16';ctx.fillRect(0,0,W,H);
 if(ready(guestArt)){
  const sw=guestArt.naturalWidth/2, ih=guestArt.naturalHeight;
  const z=1+(.047*(soft?0:Math.min(1,t/125)));
  const height=665*z, width=height*sw/ih;
  ctx.drawImage(guestArt,p.id*sw,0,sw,ih,W-width*.91+38,-14-(height-665)*.25,width,height);
 }
 const bg=ctx.createLinearGradient(0,0,W,0);bg.addColorStop(0,'#0c1221');bg.addColorStop(.40,'#121a2cf9');bg.addColorStop(.65,'#172335d4');bg.addColorStop(.79,'#12253822');bg.addColorStop(1,'#12253800');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 poly(tone,[[0,93],[37,78],[681,0],[0,0]]);poly(tone,[[1280,547],[1120,562],[742,640],[1280,640]]);
 ctx.save();ctx.globalAlpha=.30;for(let i=0;i<8;i++){const y=112+i*58;poly(tone,[[0,y],[Math.min(550,210+i*38),y-41],[0,y+6]]);}ctx.restore();
 ctx.save();ctx.globalAlpha=entrance;ctx.translate(soft?0:(1-entrance)*-86,0);
 txt('GUEST CUT-IN  //  Assist',60,190,27,tone,'left',5,true);
 txt(d.name,54,267,p.id===1?69:80,'#fff7d8','left',11,true);
 txt(d.company+' / FICTIONAL GUEST',61,321,33,tone,'left',5);
 if(reveal){
  const pulse=soft?1:Math.min(1,(t-23)/9);
  ctx.save();ctx.globalAlpha=pulse;ctx.translate(soft?0:(1-pulse)*-38,0);
  poly('#f8edcd',[[44,367],[808,343],[779,459],[73,480]]);
  txt(d.call,86,433,55,'#101628','left',0,true);
  ctx.restore();
 }
 txt('FICTIONAL LINE / SYNTHETIC VOICE / NO ENDORSEMENT',60,532,23,'#f6edce','left',5);
 ctx.restore();ctx.fillStyle='#202831';ctx.fillRect(60,559,710,7);ctx.fillStyle=tone;ctx.fillRect(60,559,710*clamp(t/stop,0,1),7);
 if(exit<1){ctx.globalAlpha=(1-exit)*.60;ctx.fillStyle='#0b101b';ctx.fillRect(0,0,W,H);}ctx.restore();
}
function frame(e){
 const f=e?.frame||0;stagePaint(e?.cam.x||640,e?.cam.zoom||1,f);
 if(!e){body({id:0,x:699,y:0,dir:1,step:0});body({id:1,x:989,y:0,dir:-1,step:0});return;}
 ctx.save();const shake=reduced()?0:e.jolt, z=e.cam.zoom||1;
 ctx.translate(640+Math.sin(f*2.13)*shake,430+Math.cos(f*2.4)*shake*.5);ctx.scale(z,z);ctx.translate(-e.cam.x,-430);
 if(e.side[0])body(e.side[0],false,true);if(e.side[1])body(e.side[1],true,true);
 body(e.active(0));body(e.active(1),true);
 for(const s of e.sparks)sparks(s);
 ctx.restore();hud(e);
 if(e.intro){const label=e.training?'TRAINING':e.intro>32?'READY':'FIGHT!';txt(label,640,322,90,'#fbf46d','center',12,true);}
 cinematic(e.cut);if(e.pendingAssist)guestPanel(e.pendingAssist);
}
function renderUi(){
 const select=flow==='select', end=flow==='end', pause=flow==='pause';
 $('screen').hidden=!(select||end||pause);$('choices').hidden=!select;$('train').hidden=pause;$('cpu').hidden=pause;$('continue').hidden=!pause;$('menu').hidden=select;
 $('cpu').textContent=end?'Rematch':'Fight CPU';
 $('plate-kicker').textContent=select?'FIELD TEST 04.2 / COMIC-BOOK FIGHTER':end?'FINAL PANEL / MATCH OVER':'HOLD / PAUSED';
 $('plate-title').textContent=select?'One hit. Two fighters.':pause?'Paused':sim.winner===0?'You win!':sim.winner===1?'CPU wins':'Draw';
 $('plate-desc').textContent=select?'Choose your lead. Your partner can assist or tag in. Both use the same controls.':pause?'Press Esc or Resume to get back into the fight.':'Rematch or try a super in Training.';
 document.querySelectorAll('[data-char]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.char===selected)));
}
function startArena(training=false){stopGuest();bootSound();sim=new Engine({first:selected,training,emit:cue});if(training){sim.active(0).x=548;sim.active(1).x=650;}flow='fight';paused=false;lastCue='';clearHeld();acc=0;battleScore.start();renderUi();frame(sim);$('feed').textContent=training?'Training started with a full meter':'Fight!';}
function menu(){stopGuest();battleScore.stop();sim=null;paused=false;flow='select';clearHeld();renderUi();frame(null)}
function clearHeld(){for(const k in held)held[k]=false;document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))}
function togglePause(){if(!sim||sim.over)return;paused=!paused;if(!paused)bootSound();battleScore.setPaused(paused);if(paused)pauseGuest();else resumeGuest();flow=paused?'pause':'fight';clearHeld();renderUi();}
function press(name){if(!sim||paused||sim.over)return;bootSound();sim.input(0,name);}
$('cpu').onclick=()=>startArena(false);$('train').onclick=()=>startArena(true);$('menu').onclick=menu;$('pause').onclick=togglePause;$('continue').onclick=togglePause;
document.querySelectorAll('[data-char]').forEach(el=>el.onclick=()=>{selected=+el.dataset.char;renderUi()});
document.querySelectorAll('[data-act]').forEach(el=>el.onclick=()=>press(el.dataset.act));
document.querySelectorAll('[data-hold]').forEach(el=>{const k=el.dataset.hold;el.onpointerdown=e=>{if(flow!=='fight')return;el.setPointerCapture(e.pointerId);held[k]=true;el.classList.add('down');};el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{held[k]=false;el.classList.remove('down')};});
const holdMap={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'guard'}, moveMap={j:'jab',k:'kick',l:'super',h:'assist',i:'swap',ArrowUp:'jump',Shift:'dash'};
addEventListener('keydown',ev=>{if(ev.key==='Escape'){togglePause();return;}if(flow!=='fight')return;const p=holdMap[ev.key], act=moveMap[ev.key]||moveMap[ev.key.toLowerCase()];if(p){ev.preventDefault();held[p]=true;}else if(act){ev.preventDefault();if(!ev.repeat)press(act);}else if(sim.training&&ev.key.toLowerCase()==='g'){sim.cpuGuard=!sim.cpuGuard;$('feed').textContent=sim.cpuGuard?'Training dummy guard on':'Training dummy guard off';}});
addEventListener('keyup',ev=>{if(holdMap[ev.key])held[holdMap[ev.key]]=false});addEventListener('blur',clearHeld);
addEventListener('visibilitychange',()=>{if(document.hidden&&flow==='fight')togglePause()});
function run(t){if(prev&&sim&&flow==='fight'){acc+=Math.min(75,t-prev);sim.controls=held;while(acc>=1000/60){sim.tick();acc-=1000/60;}
 if(sim.over){flow='end';renderUi();}if(lastCue&&t-lastDraw>250){$('feed').textContent=lastCue;lastCue='';lastDraw=t;}}
 prev=t;if(flow!=='pause')frame(sim);requestAnimationFrame(run);}
renderUi();requestAnimationFrame(run);
