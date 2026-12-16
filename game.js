'use strict';
const D=[
['ChatGPT','Gridweaver','◎','#78f1b6','GPT-5.5 Thinking xHigh',[87.71,82.47,56.67,96.32,81.08,87.66,73.04],3,'Canvas Stack','Close the distance and drive through a layered strike.','Dot','Inspired by ChatGPT Dot',4.5,143,24,'rush'],
['Claude','Amber Guard','✳','#ffad76','Claude 4.8 Opus Thinking xHigh',[89.71,79.27,60,95.32,78.34,81.42,67.45],0,'Artifacts Echo','Raise a paper screen and strike from range.','Duet','Inspired by Claude Duet',4.3,183,22,'wall'],
['Gemini','Prism Twins','✦','#79bdff','Gemini 3.1 Pro Preview High',[84,76.45,65,91.04,78.54,85.38,79.10],6,'Twin Windows','Send a double to pressure from a distance.','Prism Sprite','Original design inspired by multimodality',4.7,296,18,'beam'],
['Grok','Violet Rush','ϟ','#ff83ea','Grok Build 0.1',[76.37,65.39,53.33,78.43,70.79,72.46,65.22],0,'Point & Chat Blitz','Rush into mid-range for a short-range strike.','Grok Bot','Inspired by Grok Bot',5.65,156,20,'rush'],
['DeepSeek','Undertow','◒','#5de3eb','DeepSeek V4 Pro',[82.69,69.99,56.67,90.68,74.54,78.13,62.35],3,'Abyssal Inference','Send a pair of arcs through mid-range.','Little Whale','Original deep-sea design',4.55,223,23,'beam'],
['GLM','Goldwire Engineer','▦','#f7db6e','GLM 5.2',[78.63,79.65,73.33,89.78,73.74,76.24,62.29],2,'AutoGLM Array','Raise a brief guard and hit hard up close.','Gear Cube','Original design inspired by AutoGLM',3.85,179,26,'wall'],
['Qwen','Violet Interpreter','◇','#c3a0ff','Qwen 3.7 Max',[83.34,74.22,51.67,85.25,71.79,79.74,74.04],6,'Tongyi Transcode','Strike from mid to long range.','Violet Kite','Original Tongyi-inspired partner',4.85,245,21,'beam']
];
const cameos=[
 ['The Editor','Don’t rewrite it. Just fix this part!','⌘','Scoped editing'],
 ['Safety Coach','AI has risks. Safety check first!','☷','AI safety'],
 ['The Observer','One tab for the image, one for the chart. Wait, I have a third tab.','✦','Too many tabs'],
 ['The Fact Checker','Funny. Now cite your source.','↗','Source checking'],
 ['Deepwater Pilot','Think one level deeper. Now one more.','≋','Chain of thought'],
 ['The Operator','Step one: open the app. Step two: do not misclick.','▦','App automation'],
 ['The Interpreter','English, please. The move names, too.','◇','Instruction following']
];
let sceneClock=0, sceneSerial=0;
function reduced(){return $('quiet').checked || (typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function visual(el, id, kind, side=0){const d=D[id], [name,line,sigil,theme]=cameos[id];const serial=++sceneSerial; el.dataset.scene=String(serial);
 el.hidden=false;el.innerHTML='';let plate=document.createElement('div');plate.className='comic '+kind+(side?' rival':'')+(reduced()?' simple':'');plate.style.setProperty('--inktone',d[3]);
 const text=kind==='coach'?'<small>Fictional coach · '+theme+'</small><strong>'+name+'</strong><b>“'+line+'”</b><span>'+d[7]+'</span>':'<small>Partner Assist / Original animation</small><strong>'+d[9]+'</strong><b>“I’ve got your back!”</b>';
 const icon=kind==='coach'?sigil:badges[id];plate.innerHTML='<div class="cameo-figure figure-'+id+'" aria-hidden="true"><span>'+icon+'</span></div><div class="speech">'+text+'</div>';el.append(plate);
 if(typeof setTimeout==='function')setTimeout(()=>{if(el.dataset.scene===String(serial))el.hidden=true},kind==='coach'?1460:870);
}
function effects(id,i,kind){let el=$('cutscene');visual(el,id,kind,i);if(kind==='coach'&&!reduced())sceneClock=performance.now()+165}
const badges=['◎','◈','✦','ϟ','◒','▦','◇'];
const bonus=d=>Math.round((d[5][d[6]]-D.map(x=>x[5][d[6]]).sort((a,b)=>a-b)[3])*0.35);
const axes=['Reasoning','Coding','Agentic Coding','Math','Data Analysis','Language','Instruction Following'];
const $=id=>document.getElementById(id), chosen=[]; let inspect=0, S, audio, portrait=new Image(), art=false;
const battleScore=createBattleScore(()=>audio,'battle-loop.mp3?v=042',()=>$('mute').checked);
$('mute').onchange=()=>battleScore.sync();
portrait.onload=()=>{art=true;document.documentElement.style.setProperty('--portrait','url(art.webp)');select()};portrait.src='art.webp?v=3';
function select(){ $('roster').innerHTML=D.map((d,i)=>'<button class="card" data-i="'+i+'" aria-pressed="'+chosen.includes(i)+'" style="--tone:'+d[3]+';--pos:'+(i*100/6)+'%"><div class="art">'+(art?'':'<span>'+d[2]+'</span>')+'</div><b>'+d[0]+'</b><small>'+d[1]+'</small>'+(chosen.includes(i)?'<i>'+(chosen.indexOf(i)+1)+'</i>':'')+'</button>').join('');
const d=D[inspect];$('profile').style.setProperty('--tone',d[3]);$('profile').innerHTML='<strong>'+d[0]+' · '+d[1]+'</strong> <small>'+d[4]+'</small><p><b>'+d[7]+'</b> · '+d[8]+' <br>Assist: '+d[9]+' ('+d[10]+') | Super damage: '+(d[13]+Math.max(-2,Math.min(2,bonus(d))))+' | Benchmark: '+axes[d[6]]+' '+d[5][d[6]].toFixed(2)+'</p><div class="bars">'+axes.map((a,i)=>'<div><label>'+a+' '+d[5][i].toFixed(2)+'</label><progress aria-label="'+a+'" max="100" value="'+d[5][i]+'"></progress></div>').join('')+'</div>';
$('start').disabled=chosen.length!==2;$('start').textContent=chosen.length===2?'Fight ↗':'Choose two ('+chosen.length+'/2)';}
$('roster').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;inspect=i;const j=chosen.indexOf(i);if(j>=0)chosen.splice(j,1);else if(chosen.length<2)chosen.push(i);select();document.querySelector('[data-i="'+i+'"]').focus({preventScroll:true})};
const canvas=$('arena'), c=canvas.getContext('2d'), keys={};const rand=()=>Math.random();
const f=(id,x)=>({id,x,hp:100,mp:25,cd:0,flash:0,g:false,pose:0});
function start(){if(chosen.length!==2)return;sceneClock=0;$('cutscene').hidden=true;$('preview-stage').hidden=true;const pool=D.map((_,i)=>i).filter(i=>!chosen.includes(i));let b=pool.splice(Math.floor(rand()*pool.length),1)[0];
S={teams:[[f(chosen[0],230),f(chosen[1],230)],[f(b,730),f(pool[Math.floor(rand()*pool.length)],730)]],ix:[0,0],lock:[0,0],frames:4500,ai:0,muse:0,superN:[0,0],fx:[],msg:'FIGHT！',msgT:120,over:false};$('select').hidden=true;$('fight').hidden=false;battleScore.start();hud();}
function active(i){return S.teams[i][S.ix[i]]}
function say(s){S.msg=s;S.msgT=100}
let soundBus;
function beep(kind){
 try{
  if($('mute').checked)return;
  audio??=new(window.AudioContext||window.webkitAudioContext)();
  if(audio.state!=='running')return;
  if(!soundBus){soundBus=audio.createGain();soundBus.gain.value=.78;soundBus.connect(audio.destination)}
  const tune={light:[180,91,.082,.11,'triangle'],heavy:[113,39,.16,.18,'triangle'],guard:[520,190,.12,.07,'sine'],super:[290,36,.28,.19,'sawtooth'],assist:[550,880,.14,.085,'triangle'],tag:[420,760,.1,.07,'sine'],muse:[480,970,.22,.10,'sine'],ko:[160,38,.40,.18,'triangle']};
  const [f1,f2,d,v,w]=tune[kind]||tune.light, now=audio.currentTime;
  const osc=audio.createOscillator(), gain=audio.createGain(), filter=audio.createBiquadFilter();
  osc.type=w; osc.frequency.setValueAtTime(f1,now);osc.frequency.exponentialRampToValueAtTime(f2,now+d);filter.type='lowpass';filter.frequency.value=2100;
  gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(v,now+.01);gain.gain.exponentialRampToValueAtTime(.001,now+d);
  osc.connect(filter).connect(gain).connect(soundBus);osc.start(now);osc.stop(now+d);
  if(kind==='heavy'||kind==='guard'||kind==='super'){
    const b=audio.createBuffer(1,Math.floor(audio.sampleRate*d*.54),audio.sampleRate), ar=b.getChannelData(0);let rng=7717;
    for(let i=0;i<ar.length;i++){rng=(Math.imul(rng,1664525)+1013904223)|0;ar[i]=((rng>>>0)/2147483648-1)*Math.pow(1-i/ar.length,3)*v*.48}
    const hit=audio.createBufferSource();hit.buffer=b;hit.connect(filter);hit.start(now);
  }
 }catch{}
}
function swap(i,forced=false){const a=active(i), n=S.teams[i][1-S.ix[i]];if(n.hp<=0||(!forced&&(S.lock[i]>0||a.cd>12)))return false;S.ix[i]=1-S.ix[i];n.x=a.x;n.cd=12;S.lock[i]=300;say(D[n.id][0]+' tags in');beep('tag');return true}
function assist(i){const a=active(i),b=active(1-i);if(a.mp<25||a.cd>0)return;a.mp-=25;a.cd=24;const near=Math.abs(a.x-b.x)<235;if(near){b.hp=Math.max(0,b.hp-(b.g?3:8));b.flash=10;}else a.hp=Math.min(100,a.hp+6);S.fx.push({x:near?b.x:a.x,col:D[a.id][3],life:36,label:D[a.id][9],buddy:badges[a.id]});say(D[a.id][9]+(near?' · Assist':' · Recovery'));beep('assist');if($('cutscene').hidden)effects(a.id,i,'buddy');}
function muse(i){if(S.muse<=0)return;const a=active(i);a.mp=Math.min(100,a.mp+22);S.muse=0;S.fx.push({x:a.x,col:'#ffaefa',life:38,label:'Muse'});say('Muse · Guest meter boost');beep('muse')}
function strike(i,type){if(!S||S.over)return;const a=active(i),b=active(1-i),d=D[a.id];if(type==='tag')return swap(i);if(type==='assist')return assist(i);if(type==='muse')return muse(i);if(a.cd>0||a.g)return;
const superMove=type==='super';if(superMove&&a.mp<50){if(i===0)say('Super needs 50 meter');return;}const heavy=type==='heavy';let range=superMove?d[12]:heavy?126:95;let dmg=superMove?d[13]+Math.max(-2,Math.min(2,bonus(d))):heavy?13:8;const dir=Math.sign(b.x-a.x)||1;if(superMove){a.mp-=50;if(d[14]==='rush')a.x+=dir*Math.min(61,Math.max(0,Math.abs(b.x-a.x)-77));if(d[14]==='wall'){a.g=true;a.shield=24;}say(d[7]);if(i===0&&S.superN[i]++%3===0)effects(a.id,i,'coach');else if(i===1&&S.superN[i]++%4===2&&$('cutscene').hidden)effects(a.id,i,'coach');}
a.cd=superMove?39:heavy?29:16;a.pose=superMove?24:heavy?17:11;
const hit=Math.abs(b.x-a.x)<=range;
S.fx.push({x:hit?b.x:a.x+dir*Math.min(140,range/2),col:d[3],life:superMove?28:14,label:superMove?d[7]:'',bang:hit?(b.g?'BLOCK':superMove?'KRAK!':heavy?'WHAM!':'THOK!'):''});
if(hit){const guard=b.g;b.hp=Math.max(0,b.hp-(guard?Math.ceil(dmg*.21):dmg));b.flash=guard?6:12;b.x=Math.max(53,Math.min(907,b.x+dir*(guard?14:29)));b.mp=Math.min(100,b.mp+(guard?6:10));if(!superMove)a.mp=Math.min(100,a.mp+(heavy?14:9));beep(guard?'guard':type)}}
function move(a,dir,b){if(!dir||a.g||a.cd>19)return;const next=Math.max(51,Math.min(909,a.x+dir*D[a.id][11]));if(Math.abs(next-b.x)>67)a.x=next}
function tick(){if(!S||S.over)return;S.frames--;if(S.msgT>0)S.msgT--;if(S.frames===2700){S.muse=1;say('Muse is here! Press U for a meter boost.');}
for(let i=0;i<2;i++){const a=active(i);if(a.hp<=0&&!swap(i,true)){end(1-i);return}const b=active(i);b.cd=Math.max(0,b.cd-1);b.flash=Math.max(0,b.flash-1);b.pose=Math.max(0,b.pose-1);b.shield=Math.max(0,(b.shield||0)-1);S.lock[i]=Math.max(0,S.lock[i]-1)}
if(S.frames<=0){const h=S.teams.map(t=>t.reduce((sum,a)=>sum+a.hp,0));end(h[0]===h[1]?-1:h[0]>h[1]?0:1);return}
const a=active(0),b=active(1);a.g=!!keys.guard||a.shield>0;move(a,Number(!!keys.right)-Number(!!keys.left),b);let dist=Math.abs(a.x-b.x);b.g=b.shield>0||(S.ai>11&&S.ai<20&&a.pose>0&&dist<154);if(S.ai%4!==0&&dist>94)move(b,Math.sign(a.x-b.x),a);
if(--S.ai<=0){S.ai=20+Math.floor(rand()*18);if(b.hp<29&&rand()<.45&&swap(1)){}else if(b.mp>=50&&dist<D[b.id][12]&&rand()<.68)strike(1,'super');else if(dist<123)strike(1,rand()<.55?'light':'heavy');else if(b.mp>=25&&dist<222&&rand()<.27)assist(1)}
for(const v of S.fx)v.life--;S.fx=S.fx.filter(v=>v.life>0)}
function end(w){battleScore.stop();beep('ko');S.over=true;S.msg=w<0?'DRAW':w===0?'VICTORY':'K.O. · CPU WINS';S.msgT=Infinity;keys.left=keys.right=keys.guard=false}
const n=(id)=>D[id][0];
function hud(){for(const [i,p] of [[0,'p'],[1,'e']]){const a=active(i), alternate=S.teams[i][1-S.ix[i]];$(p+'n').textContent=n(a.id)+' / '+(i===0?'P1':'CPU');$(p+'h').value=a.hp;$(p+'m').textContent='Meter '+a.mp+' / 100 · RESERVE '+n(alternate.id)+' '+alternate.hp+' HP';}$('timer').textContent=Math.ceil(S.frames/60);$('call').textContent=S.msgT>0?S.msg:'';document.querySelector('[data-act="muse"]').disabled=!S.muse||S.over}
function poly(color,...points){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function actor(a,dir){const d=D[a.id],col=d[3],ink='#131526', p=a.pose>0; c.save();c.translate(a.x,334);c.scale(dir,1);c.fillStyle='#171323';c.beginPath();c.ellipse(0,14,57,12,0,0,7);c.fill();let step=p?-13:Math.sin(S.frames*.11)*3;
if([0,1,4,6].includes(a.id))poly(col,[-26,-139],[-66,-120],[-89,-59],[-65,-40],[-30,-77]);poly(ink,[-47,4],[-27,-81],[23,-83],[51,4],[27,8],[3,-51],[-8,-48],[-24,8]);
poly(col,[-52,-89],[-32,-139],[23,-141],[43,-100],[22,-51],[-27,-54]);poly('#222840',[-24,-126],[31,-108],[14,-69],[-18,-70]);
poly(col,[-25,-156],[-32,-183],[-15,-204],[15,-204],[35,-181],[24,-151],[0,-140]);poly(ink,[-29,-176],[-14,-191],[26,-186],[22,-168],[-11,-165]);
if(art){let cw=portrait.width/7; c.save();c.beginPath();c.roundRect(-33,-211,67,67,12);c.clip();c.drawImage(portrait,cw*a.id,portrait.height*.105,cw,Math.min(cw*1.32,portrait.height*.7),-33,-211,67,67);c.restore();}
poly(ink,[-50,-128],[-66,-95],[-58,-74],[-41,-85],[-38,-113]);poly(col,[25,-121],[p?76:48,-110+step],[p?101:55,-103+step],[p?93:54,-88+step],[30,-93]);
c.font='900 27px system-ui';c.fillStyle=col;c.fillText(d[2],-13,-90);if(a.g){c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.arc(9,-106,68,-1.22,1.22);c.stroke()}if(a.flash){c.globalAlpha=.35;c.fillStyle='#fff';c.fillRect(-25,-148,55,92)}c.restore()}
function draw(){const sky=c.createLinearGradient(0,0,0,430);sky.addColorStop(0,'#171025');sky.addColorStop(.73,'#473259');sky.addColorStop(1,'#111221');c.fillStyle=sky;c.fillRect(0,0,960,430);c.fillStyle='#fa558211';c.beginPath();c.arc(470,100,175,0,Math.PI*2);c.fill();for(let i=0;i<24;i++){let h=39+((i*31)%121);c.fillStyle=i%3===0?'#2a2442':'#292039';c.fillRect(i*43,277-h,38,h);for(let j=0;j<h/12;j++){c.fillStyle=(i+j)%3===0?'#ad6e7466':'#c9aef126';c.fillRect(i*43+10,284-h+j*10,6,2)}}poly('#20162e',[0,278],[960,278],[960,430],[0,430]);c.strokeStyle='#a35a8070';c.lineWidth=1;for(let i=-7;i<=7;i++){c.beginPath();c.moveTo(480+i*31,278);c.lineTo(480+i*146,430);c.stroke()}for(let i=0;i<8;i++){c.beginPath();c.moveTo(0,278+i*i*3.1);c.lineTo(960,278+i*i*3.1);c.stroke()}const a=active(0),b=active(1),dir=Math.sign(b.x-a.x)||1;actor(a,dir);actor(b,-dir);for(const v of S.fx){c.save();c.globalAlpha=Math.min(1,v.life/14);c.strokeStyle=v.col;c.lineWidth=4;c.beginPath();c.arc(v.x,226,47-v.life*.62,0,7);c.stroke();c.font='900 23px system-ui';c.textAlign='center';c.fillStyle='#fff';if(v.label)c.fillText(v.label,v.x,97-v.life*.5);if(v.bang){c.save();c.translate(v.x,193-v.life*.82);c.rotate(-.11);c.font='italic 950 '+(v.bang==='KRAK!'?49:34)+'px system-ui';c.strokeStyle='#101018';c.lineJoin='round';c.lineWidth=10;c.strokeText(v.bang,0,0);c.fillStyle=v.bang==='BLOCK'?'#cbecff':v.col;c.fillText(v.bang,0,0);c.restore()}if(v.buddy){c.fillStyle='#1b1630';c.beginPath();c.arc(v.x,154-v.life*.6,22,0,7);c.fill();c.fillStyle=v.col;c.fillText(v.buddy,v.x,162-v.life*.6)}c.restore()}if(S.over){c.fillStyle='#080911cd';c.fillRect(0,132,960,116);c.textAlign='center';c.font='900 52px system-ui';c.fillStyle='#e8fc50';c.fillText(S.msg,480,205);c.textAlign='left'}}
const hold={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'guard'}, actions={j:'light',k:'heavy',l:'super',i:'tag',h:'assist',u:'muse'};
function key(e,on){if(!S||$('fight').hidden)return;let n=e.key.toLowerCase();if(hold[e.key]){e.preventDefault();keys[hold[e.key]]=on;}else if(on&&!e.repeat&&actions[n]){e.preventDefault();strike(0,actions[n])}}
addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));document.addEventListener('visibilitychange',()=>battleScore.setPaused(document.hidden));addEventListener('blur',()=>{for(const k in keys)keys[k]=false});document.querySelectorAll('[data-hold]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.hold]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[b.dataset.hold]=false});document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>strike(0,b.dataset.act));$('start').onclick=()=>{try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume().then(()=>battleScore.wake()).catch(()=>{})}catch{}start()};$('restart').onclick=start;$('back').onclick=()=>{battleScore.stop();$('fight').hidden=true;$('select').hidden=false;S=null;for(const k in keys)keys[k]=false};
$('preview').onclick=()=>visual($('preview-stage'),inspect,'coach');
let t=0,acc=0,paint=0;function loop(now){if(t&&S&&!$('fight').hidden){if(!document.hidden&&now>=sceneClock)acc+=Math.min(85,now-t);while(acc>=1000/60){tick();acc-=1000/60}draw();if(now-paint>80){hud();paint=now;}}t=now;requestAnimationFrame(loop)}select();requestAnimationFrame(loop);
