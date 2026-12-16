'use strict';
function makeArt(g){
const {M,clamp}=VectorSim, W=1280,H=720,F=565, tau=Math.PI*2;
const cos=Math.cos,sin=Math.sin, mix=(a,b,p)=>a+(b-a)*p, sat=v=>clamp(v,0,1), ease=v=>{v=sat(v);return v*v*(3-2*v);};
const hash=n=>{const x=sin(n*127.1+17.93)*43758.545;return x-Math.floor(x);};
function poly(p,fill,edge,w=2){g.beginPath();g.moveTo(...p[0]);p.slice(1).forEach(x=>g.lineTo(...x));g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(edge){g.strokeStyle=edge;g.lineWidth=w;g.lineJoin='round';g.stroke();}}
function line(p,color,w=1){g.beginPath();g.moveTo(...p[0]);p.slice(1).forEach(x=>g.lineTo(...x));g.strokeStyle=color;g.lineWidth=w;g.stroke();}
function oval(x,y,rx,ry,fill){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,tau);g.fillStyle=fill;g.fill();}
function grad(x,y,r,stops){const q=g.createRadialGradient(x,y,0,x,y,r);stops.forEach(([at,c])=>q.addColorStop(at,c));return q;}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
function diamond(x,y,r,c,edge){poly([[x,y-r],[x+r*.69,y],[x,y+r],[x-r*.69,y]],c,edge);}
const sky=document.createElement('canvas');sky.width=W;sky.height=H;
const old=g;g=sky.getContext('2d');
let fog=g.createLinearGradient(0,0,0,530);
fog.addColorStop(0,'#131628');fog.addColorStop(.5,'#613951');fog.addColorStop(.82,'#c37378');fog.addColorStop(1,'#ffb28a');
rect(0,0,1280,720,fog);oval(770,291,241,241,grad(770,291,241,[[0,'#ffb499'],[.6,'#ef8e7960'],[1,'#ef8e7900']]));
oval(770,282,138,138,'#ffd4a5');
g.save();g.beginPath();g.arc(770,282,138,0,tau);g.clip();
for(let n=1;n<26;n++)rect(620,197+n*9,300,2+n*.12,'#b96f7666');g.restore();
for(let i=0;i<34;i++){const x=hash(i+90)*1450-80,y=150+hash(i+281)*268,r=70+hash(i+35)*210;poly([[x-r,y],[x-r*.5,y-3],[x+r,y-12],[x+r*.7,y+1],[x-r*.6,y+12]],i%4?'#31254145':'#f9a38b39');}
for(let depth=0;depth<3;depth++){
 for(let i=0;i<52-depth*12;i++){
 const n=i+depth*73,x=(i-1)*(32+depth*13),w=21+hash(n)*36,h=20+hash(n+29)*(107+24*depth),y=470+depth*15-h;
 rect(x,y,w,h,['#65516a','#493955','#30283f'][depth]);rect(x,y,5,h,['#a76f80','#805363','#654254'][depth]);
 if(i%4===0){rect(x+w*.43,y-13,w*.25,19,'#55445e');line([[x+w*.55,y-13],[x+w*.55,y-28]],'#563a55',2);}
 for(let iy=7;iy<h-10;iy+=9)for(let ix=9;ix<w-5;ix+=7)if(hash(n*111+iy*4+ix)>.48)rect(x+ix,y+iy,3,2,['#cf8494','#ba7484','#e29683'][depth]);
 }}
poly([[0,510],[1280,510],[1280,720],[0,720]],'#1c1b2c');
poly([[0,542],[1280,542],[1280,590],[0,590]],'#494155');
poly([[0,557],[1280,557],[1280,640],[0,640]],'#393447');
for(let i=-9;i<=10;i++)line([[640+i*46,542],[640+i*171,720]],i%3?'#6e5261':'#a8736a',i%3?1:2);
[546,557,582,617,670].forEach(y=>line([[0,y],[1280,y]],'#211e2c',2));
for(let i=0;i<290;i++){const x=hash(800+i)*W,y=547+hash(i+33)*171;line([[x,y],[x+hash(i+27)*16+2,y]],i%2?'#b482772f':'#100e2469',1);}
for(let side of [0,1]){g.save();if(side){g.translate(W,0);g.scale(-1,1);}
 poly([[0,210],[58,190],[157,471],[247,500],[231,530],[0,531]],'#1c1b2b','#12111f',4);
 poly([[0,210],[50,196],[133,486],[94,476]],'#4d435a');
 line([[0,444],[122,488],[251,477],[353,501]],'#f19b65',4);
 for(let i=0;i<6;i++){let x=30+40*i,y=503-7*sin(i);line([[x,y-42],[x+13,y+29]],'#161522',7);rect(x,y+15,23,4,'#e56557');}
 for(let i=0;i<7;i++)line([[21+i*9,242+30*i],[54+i*10,232+30*i]],'#a478817a',3);
 g.restore();}
line([[0,527],[1280,527]],'#110f1c',7);line([[205,523],[1065,523]],'#fe9b697a',2);
const wash=g.createLinearGradient(0,581,0,720);wash.addColorStop(0,'#12081900');wash.addColorStop(1,'#100917db');rect(0,581,W,139,wash);
for(let y=0;y<H;y+=4)for(let x=(y%8?0:2);x<W;x+=8)if(hash(x+W*y)>.4)rect(x,y,1,1,'#09041431');
g=old;
const orig={hip:[0,-93],rib:[14,-153],neck:[17,-181],head:[22,-200],bk:[-37,-58],bf:[-52,-5],fk:[34,-57],ff:[48,-5],be:[-42,-132],bh:[-23,-154],fe:[47,-136],fh:[58,-164]};
const rigs={
 wind:{hip:[-15,-90],rib:[-12,-148],head:[-4,-200],fe:[6,-116],fh:[-18,-136],be:[-39,-106],bh:[-47,-138]},
 j:{hip:[11,-93],rib:[32,-149],head:[44,-197],fe:[87,-155],fh:[128,-158],be:[-12,-125],bh:[3,-157]},
 k:{hip:[4,-100],rib:[-22,-148],head:[-26,-198],fk:[75,-131],ff:[155,-153],bk:[-16,-54],bf:[-18,-5],fe:[27,-124],fh:[44,-105],be:[-63,-136],bh:[-89,-156]},
 l:{hip:[4,-81],rib:[38,-129],head:[60,-172],bk:[-54,-28],bf:[-92,-5],fk:[60,-48],ff:[75,-5],fe:[102,-127],fh:[135,-141],be:[-7,-106],bh:[5,-130]},
 u:{hip:[-5,-99],rib:[9,-158],head:[31,-202],fe:[54,-155],fh:[40,-197],be:[-35,-126],bh:[-58,-134],bk:[-44,-52],bf:[-62,-5]},
 i:{hip:[-7,-97],rib:[0,-156],head:[23,-204],fe:[47,-169],fh:[27,-207],be:[-38,-138],bh:[-60,-149],bf:[-64,-5]},
 o:{hip:[23,-97],rib:[36,-146],head:[44,-193],fe:[78,-153],fh:[91,-166],be:[57,-143],bh:[90,-146],fk:[66,-62],ff:[66,-5]},
 h:{hip:[-2,-79],rib:[22,-130],head:[40,-170],fe:[65,-104],fh:[86,-76],be:[-14,-105],bh:[-37,-126],fk:[42,-44],ff:[58,-5]},
 y:{hip:[-4,-93],rib:[22,-151],head:[32,-192],fe:[79,-139],fh:[132,-118],be:[-41,-134],bh:[-64,-156]},
 t:{hip:[-8,-104],rib:[-9,-164],head:[-3,-215],fe:[45,-128],fh:[78,-135],be:[-58,-129],bh:[-79,-139],bk:[-41,-59],bf:[-65,-5],ff:[62,-5]},
 p:{hip:[-11,-83],rib:[27,-148],head:[52,-193],fe:[92,-144],fh:[149,-144],be:[10,-117],bh:[71,-108],bk:[-46,-42],bf:[-85,-5],fk:[48,-49],ff:[67,-5]},
 guard:{hip:[-10,-91],rib:[0,-143],head:[6,-187],fe:[48,-141],fh:[39,-186],be:[34,-128],bh:[55,-178]},
 stun:{hip:[0,-91],rib:[-25,-156],head:[-49,-190],fe:[-21,-106],fh:[13,-109],be:[-65,-144],bh:[-93,-138]},
 jump:{hip:[0,-90],rib:[10,-143],head:[13,-191],fk:[54,-64],ff:[29,-27],bk:[-48,-76],bf:[-63,-45],fe:[36,-103],fh:[60,-117],be:[-39,-151],bh:[-51,-173]}
};
function blend(dst,src,p){for(const key of Object.keys(src))dst[key]=[mix(dst[key][0],src[key][0],p),mix(dst[key][1],src[key][1],p)];}
function pose(q,s){
 const m={};for(const k of Object.keys(orig))m[k]=orig[k].slice();
 const z=q.action;
 const move=sat(q.stride),a=sin(q.step),b=cos(q.step);
 if(!z&&!q.guard&&!q.stun&&!q.y){
 m.bf=[-10+a*48*move,-5-Math.max(0,b)*24*move];m.ff=[15-a*48*move,-5-Math.max(0,-b)*24*move];
 m.bk=[-24+a*21*move,-56];m.fk=[26-a*21*move,-56];
 if(move<.86){m.bf[0]-=28*(1-move);m.ff[0]+=25*(1-move);}
 m.fe[0]-=a*19*move;m.fh[0]-=a*26*move;m.be[0]+=a*18*move;m.bh[0]+=a*23*move;
 for(const n of ['hip','rib','neck','head','fe','fh','be','bh'])m[n][1]+=sin(s.frame*.077)*2.4+Math.abs(b)*4*move;
 }
 if(q.y)blend(m,rigs.jump,.82);
 if(q.guard)blend(m,rigs.guard,.93);
 if(q.stun)blend(m,rigs.stun,sat(q.stun/7));
 if(z){const k=z.k,{wind,dur,hot}=M[k],t=z.t;const power=ease(t/(wind*.62))*(1-ease((t-(wind*.63))/(wind*.36))), swing=ease((t-wind+4)/4)*(1-ease((t-wind-hot)/(dur-wind-hot)));blend(m,k==='t'?rigs.t:rigs.wind,power*.78);blend(m,rigs[k],swing);}
 m.neck=[mix(m.rib[0],m.head[0],.73),mix(m.rib[1],m.head[1],.60)];return m;
}
const col={
 fire:['#090e1b','#1e2d3d','#4c6980','#b3d3d5','#923848','#f6636a','#ffb876','#f4bfa5','#673849','#fff0d1'],
 ice:['#0e1022','#2e3159','#565488','#c0daef','#276481','#53bdcf','#a0eff1','#e7af98','#78435f','#eafff9'],
 hot:['#120e24','#542444','#ba3351','#ff926d','#aa384d','#ef5365','#ffd46d','#ffd0ab','#953452','#fff8be']
};
const ink='#100e1d';
function part(a,b,wa,wb,c,cl,highlight=true){
 const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),dx=cos(ang),dy=sin(ang),px=-dy,py=dx;
 const at=(t,r)=>[mix(a[0],b[0],t)+px*r,mix(a[1],b[1],t)+py*r];
 poly([at(-.08,-wa*.44),at(.10,-wa*.57),at(.82,-wb*.60),at(1.10,-wb*.32),at(1.12,wb*.38),at(.79,wb*.58),at(.12,wa*.53)],c[cl],ink,3.1);
 poly([at(.14,-wa*.42),at(.82,-wb*.44),at(.98,-wb*.12),at(.32,wa*.19),at(.13,wa*.10)],c[cl+1]);
 poly([at(.15,wa*.2),at(.64,wb*.31),at(.96,wb*.27),at(.81,wb*.44),at(.18,wa*.42)],c[0]);
 if(highlight)line([at(.16,-wa*.37),at(.43,-wa*.38),at(.77,-wb*.31)],c[3]+'aa',1.25);
 return {dx,dy};
}
function boot(pt,c){const [x,y]=pt;poly([[x-12,y-18],[x+9,y-17],[x+17,y-9],[x+29,y-5],[x+30,y],[x-15,y],[x-17,y-7]],c[1],ink,3);
 poly([[x-10,y-15],[x+9,y-15],[x+18,y-6],[x+27,y-4],[x+6,y-5]],c[2]);line([[x-12,y-3],[x+26,y-3]],c[5],1.5);}
function arm(s,e,h,c,near){part(s,e,near?31:26,22,c,1);part(e,h,23,near?19:16,c,4);const [x,y]=h;
 poly([[x-11,y-8],[x-4,y-13],[x+11,y-12],[x+17,y-6],[x+15,y+5],[x+8,y+10],[x-11,y+7]],c[5],ink,3);
 poly([[x-5,y-9],[x+9,y-9],[x+14,y-5],[x+4,y-2]],c[6]);line([[x+3,y-1],[x+13,y-2],[x+12,y+4]],c[4],1.5);}
function cloth(m,c,t,near=false){
 const [x,y]=m.hip, q=m.rib[0]-x, tail=Math.min(47,Math.max(-24,q))+7*sin(t*.11);
 if(near){poly([[x+9,y-4],[x-12,y+6],[x-31-tail,y+49],[x-14-tail,y+45],[x+8,y+15]],c[4],ink,2.2);return;}
 poly([[x-17,y-48],[x-37-tail,y-8],[x-79-tail,y+28],[x-96-tail,y+15],[x-137-tail,y+21],[x-112-tail,y-4],[x-64-tail,y-29],[x-34,y-62]],c[4],ink,3);
 poly([[x-37,y-49],[x-65-tail,y-12],[x-109-tail,y+13],[x-82-tail,y+13],[x-42-tail,y-9]],c[5]);}
function figure(q,s,isB,portrait=false){
 const m=pose(q,s),c=isB?col.ice:(s.burn?col.hot:col.fire);const [x,y]=m.rib,[hx,hy]=m.hip,[nx,ny]=m.neck,[px,py]=m.head;
 if(!portrait){oval(q.x,F+2,57,10,'#120d1fa4');oval(q.x,F+1,38,6,'#101019bb');}
 g.save();
 if(!portrait){g.translate(q.x,F-q.y);g.scale(q.dir,1);if(q.toss)g.rotate(-sin(q.toss/35*Math.PI)*.71);}
 if(!isB)cloth(m,c,s.frame);else{poly([[x-22,y-22],[x-43,y-35],[x-67,y-18],[x-57,y+17],[x-31,y+17]],c[2],ink,3);line([[x-58,y-17],[x-44,y-29],[x-31,y-23]],c[3],3);}part([hx-12,hy],m.bk,32,26,c,1);part(m.bk,m.bf,25,21,c,1);boot(m.bf,c);
 part([hx+11,hy],m.fk,36,27,c,1);part(m.fk,m.ff,27,22,c,1);boot(m.ff,c);
 arm([x-17,y-15],m.be,m.bh,c,false);
 poly([[x-32,y-19],[nx-14,ny-4],[nx+15,ny-4],[x+44,y-8],[x+37,y+17],[hx+24,hy+11],[hx-25,hy+10],[x-21,y+18]],c[1],ink,3.8);
 poly([[x-28,y-16],[nx-7,ny+2],[x+9,y-12],[x-3,y+12],[hx-18,hy-2],[x-18,y+7]],c[2]);
 poly([[nx+6,ny+4],[x+38,y-7],[x+34,y+13],[x+6,y+22],[hx+13,hy-8],[x+3,y+9]],c[2]);
 poly([[x-19,y-10],[x+5,y-3],[x+19,y-14],[x+32,y-12],[x+8,y+12],[x-1,y+14]],c[4],ink,1.6);
 line([[x-18,y-10],[x+4,y-2],[x+20,y-13]],c[6],2.3);
 line([[x+19,y+19],[hx+17,hy-8],[hx+7,hy+1]],c[3]+'8c',1.5);
 poly([[hx-25,hy-4],[hx+20,hy-6],[hx+25,hy+4],[hx-23,hy+8]],c[0],ink,2);diamond(hx+9,hy,8,c[6],ink);
 if(!isB)cloth(m,c,s.frame,true);
 // Profile helmet, visible cheek and a distinct diamond side clasp.
 poly([[px-28,py-11],[px-22,py-27],[px+2,py-37],[px+22,py-26],[px+31,py-9],[px+30,py+1],[px+38,py+6],[px+29,py+10],[px+25,py+24],[px+9,py+30],[px-15,py+18],[px-27,py+4]],c[1],ink,3.5);
 poly([[px-21,py-14],[px-17,py-24],[px+1,py-34],[px+16,py-25],[px+9,py-15],[px-9,py-8]],c[2]);
 if(isB){
  poly([[px-11,py-5],[px+25,py-11],[px+31,py+3],[px+17,py+21],[px+6,py+26],[px-14,py+11]],c[4],ink,2);
  line([[px+1,py+4],[px+12,py+9],[px+28,py-2]],c[9],2.6);
 }else{
  poly([[px+8,py-3],[px+27,py-6],[px+28,py+1],[px+34,py+6],[px+25,py+10],[px+21,py+21],[px+10,py+26],[px-4,py+13]],c[7],ink,1.7);
  poly([[px+13,py+11],[px+27,py+10],[px+20,py+23],[px+9,py+25],[px+5,py+21]],c[8]);
  line([[px+18,py+13],[px+26,py+12]],ink,1.4);
  poly([[px-18,py-8],[px+17,py-15],[px+31,py-9],[px+29,py-1],[px+19,py+3],[px-15,py+6]],c[4],ink,2.4);
  line([[px-8,py-5],[px+19,py-11],[px+29,py-7]],c[6],2.8);diamond(px-12,py-2,7,c[5],ink);
 }
 const sh=[x+24,y-9];poly([[x+11,y-15],[x+38,y-17],[x+52,y-8],[x+46,y+10],[x+22,y+13]],c[2],ink,3);line([[x+18,y-13],[x+40,y-13],[x+47,y-7]],c[3],2);
 arm(sh,m.fe,m.fh,c,true);if(isB){poly([[x+23,y-18],[x+43,y-23],[x+61,y-5],[x+52,y+12],[x+25,y+15],[x+17,y-4]],c[4],ink,3);line([[x+25,y-13],[x+42,y-17],[x+53,y-6]],c[6],3);}
 if(q.guard&&!portrait){g.beginPath();g.ellipse(55,-139,41,72,.26,-1.42,1.14);g.strokeStyle=isB?'#9cddfa9c':'#ffaa779c';g.lineWidth=3;g.stroke();}
 g.restore();return m;
}
function ray(x,y,d,tilt,p,big,s){
 g.save();g.translate(x,y);g.scale(d,1);g.rotate(-tilt);
 const span=(big?1510:1260)*(.81+.19*ease(p*4)),r=(big?70:24)*Math.pow(Math.max(0,1-p),.67)+2;
 const c=big?'#db115a':'#ff2857', light=big?'#ffc57c':'#ff9c7f';
 poly([[-35,0],[span*.1,-r*1.28],[span*.86,-r*.74],[span,-r*.2],[span,r*.73],[span*.44,r*.30],[span*.1,r*1.13]],c+'90');
 for(let j=0;j<11;j++){const b=hash(j+s.frame*.55),xx=b*span,yy=(hash(j+700)-.5)*r*4;line([[xx,yy],[xx+75+hash(j+33)*120,yy*.65]],j%3?c:light,1+hash(j+17)*3);}
 poly([[-15,0],[span*.08,-r*.66],[span*.6,-r*.34],[span,-r*.48],[span,r*.39],[span*.1,r*.7]],c);
 poly([[-10,0],[span*.09,-r*.29],[span*.67,-r*.16],[span,-r*.28],[span,r*.19],[span*.09,r*.32]],light);
 poly([[0,0],[span*.1,-r*.12],[span,-r*.08],[span,r*.075],[span*.09,r*.16]],'#fff6da');
 oval(0,0,r*2.55,r*2.55,grad(0,0,r*2.55,[[0,'#fff6db'],[.35,'#ffb277aa'],[1,'#fe254c00']]));
 g.restore();
}
function arc(x,y,dir,p,big){
 g.save();g.translate(x,y);g.scale(dir,1);
 for(let i=0;i<19;i++){
  const ang=-2.48+i*.141-p*.27,len=(big?258:176)*(0.66+hash(i+9)*.49)*ease(p*4);
  const v=[cos(ang)*len,sin(ang)*len],w=[cos(ang+.19)*len*.82,sin(ang+.19)*len*.82];
  poly([[11,33],v,[v[0]*.87+17,v[1]*.78],w,[28,18]],i%4===0?'#fff1a5':i%3===0?'#ffb254':i%2===0?'#ff5b55':'#f22356');
 }g.restore();
}
function sparks(f){
 g.save();g.translate(f.x,f.y);let p=f.age/f.max, fade=1-p;g.globalAlpha=fade;
 for(let i=0;i<21;i++){
  const a=hash(i*9+f.x)*tau,v=8+hash(i+15)*(f.power*9+23),r=v*(.12+p),l=v*.31*(1-p)+3;
  const dx=cos(a),dy=sin(a);
  poly([[dx*(r-l),dy*(r-l)+p*p*45],[dx*r-dy*3,dy*r+dx*3+p*p*45],[dx*(r+l),dy*(r+l)+p*p*45],[dx*r+dy*3,dy*r-dx*3+p*p*45]],f.kind==='block'?i%2?'#9cf4ff':'#ffffff':i%3?'#ff8550':'#fff4c4');
 }
 if(p<.31){const w=(.14+p)*240;oval(0,0,w,w,grad(0,0,w,[[0,'#fff8d3e0'],[.3,'#ffab6099'],[1,'#f8345000']]));}
 g.restore();
}
function cut(q,s,z){
 const f=z.t,transform=z.k==='t',p=transform?ease((f-10)/12):ease((f-20)/12);
 if(!p)return;
 const off=transform?1-ease((f-46)/17):1-ease((f-54)/13);
 if(!off)return;
 g.save();g.globalAlpha=p*off;
 rect(0,0,W,H,'#130d24');
 poly([[0,120],[1280,59],[1280,584],[0,662]],'#7e263a','#ff7b50',8);
 for(let i=0;i<44;i++){
  const y=58+hash(i*17+z.t*.21)*584,x=hash(i*3+33)*W;
  poly([[0,y+79],[x,y],[W,y-11],[x,y+7]],i%4?'#fb4c5644':'#ffd08a75');
 }
 const tmp={...q,y:0,stun:0,dir:1,action:{...z,t:transform?37:55}};
 g.save();g.translate(868+(1-p)*150,790);g.scale(3.2,3.2);figure(tmp,s,false,true);g.restore();
 g.save();g.translate(78,350);g.rotate(-.068);
 for(const [i,str] of (transform?['EMBER','OVERDRIVE']:['TOTAL','ECLIPSE']).entries()){
  g.font='italic 1000 102px Impact, Arial Black, sans-serif';g.strokeStyle='#251223';g.lineWidth=12;g.strokeText(str,0,i*91);g.fillStyle=i?'#ff8664':'#ffecda';g.fillText(str,0,i*91);}
 g.fillStyle='#ffdca5';g.font='900 17px monospace';g.fillText(transform?'04 / THERMAL LIMITER RELEASED':'01 / ARC COMPRESSION',4,137);g.restore();
 g.restore();
}
function frame(s,reduce){
 const q=s.a,a=q.action, m=a&&M[a.k],f=a?.t||0,big=a?.k==='p',transform=a?.k==='t';
 rect(0,0,W,H,'#201729');g.drawImage(sky,0,0);
 if(s.burn||big){rect(0,120,W,580,big?'#6109235c':'#ba274322');}
 let tx=0,ty=0,zoom=1;
 if(!reduce&&a&&(big||transform)){
  const out=transform?1-ease((f-45)/32):1-ease((f-95)/42);
  zoom=1+(big?.27:.12)*ease(f/17)*out;tx=-(q.x-W*.5)*.56*(zoom-1);ty=-26*(zoom-1);
 }
 if(!reduce&&s.freeze&&s.fx.length){tx+=sin(s.freeze*2.82)*Math.min(9,s.freeze);ty+=cos(s.freeze*2)*Math.min(4,s.freeze);}
 g.save();g.translate(W/2+tx,F+ty);g.scale(zoom,zoom);g.translate(-W/2,-F);
 for(let i=0;i<38;i++){
  const x=(hash(i*798)*W+s.frame*(.05+hash(i)*.36))%W,y=(hash(612+i)*461-s.frame*.17+4000)%461+53;
  oval(x,y,hash(i)*1.8+.4,hash(i)*1.3+.4,i%3?'#ffc28569':'#f8e0a89c');
 }
 if(s.burn){const p=.7+.2*sin(s.frame*.1);g.save();g.globalAlpha=.32;arc(q.x,F-q.y-39,q.dir,p,true);g.restore();}
 if(s.trap){const {x,age}=s.trap;if(age<55){
  g.globalAlpha=.4+sin(age*.3)*.18;oval(x,F-1,58,14,'#ff573e');g.globalAlpha=1;diamond(x,F-10,8+age*.16,'#ffd270','#fa5a4b');
  for(let i=0;i<5;i++)line([[x-44+i*22,F-4],[x-32+i*16,F-17-(age%9)]],'#ff8a56',2);
 }else arc(x-30,F-39,1,(age-55)/31,true);}
 figure(s.b,s,true);const r=figure(q,s,false);
 if(a&&m){
  const x=q.x+(r.head[0]+30)*q.dir, y=F-q.y+r.head[1]-5;
  if((m.beam||big)&&f>m.wind*.46&&f<m.wind){
   const p=sat((f-m.wind*.46)/(m.wind*.54)), rr=p*(big?63:28)+3;
   oval(x,y,rr,rr,grad(x,y,rr,[[0,'#fff2c8'],[.25,'#ff905de8'],[1,'#ff305900']]));
   line([[x-rr,y],[x+rr,y]],'#ff856b',2);diamond(x,y,rr*.22,'#fff8db');
  }
  if((m.beam||big)&&f>=m.wind&&f<m.wind+(big?36:17))ray(big?q.x+q.dir*109:x,big?F-q.y-144:y,q.dir,a.k==='i'?.32:0,(f-m.wind+1)/(big?36:17),big,s);
  if(a.k==='y'&&f>=16&&f<44)arc(q.x+q.dir*75,F-q.y-83,q.dir,(f-16)/28,!!s.burn);
  if(a.k==='l'&&f>=9&&f<26){
   for(let i=0;i<9;i++){const t=hash(i*21+1),hs=45+Math.abs(i-4)*20;line([[q.x-q.dir*(65+82*t),F-hs],[q.x-q.dir*(122+180*t),F-hs+9]],i%3?'#fa7e605e':'#ffd69d8c',2);}
  }
  if(a.k==='k'&&f>=8&&f<=21){g.save();g.translate(q.x,F-q.y-74);g.scale(q.dir,1);g.beginPath();g.ellipse(19,-13,123,52,-.23,-.91,.48);g.strokeStyle='#ffd998a6';g.lineWidth=5;g.stroke();g.restore();}
 }
 for(const fx of s.fx)sparks(fx);
 g.restore();
 if(a&&(big||transform)&&!reduce)cut(q,s,a);
 if(!reduce&&s.freeze>10){g.globalAlpha=.10;rect(0,0,W,H,'#ffd69e');g.globalAlpha=1;}
 const edge=g.createLinearGradient(0,0,0,183);edge.addColorStop(0,'#100b1da0');edge.addColorStop(1,'#110b1900');rect(0,0,W,183,edge);
}
return frame;
}
