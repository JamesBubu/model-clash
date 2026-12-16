/* Original score playback for both Model Clash arenas. */
'use strict';
function createBattleScore(context, url, isMuted){
 let buffer, request, active=false, paused=false, source, gain, born=0, pos=0, ducked=false;
 const base=.43, recessed=.095;
 function target(speed=.075){
  if(!gain)return;const a=context(),t=a.currentTime;
  gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(isMuted()?0:ducked?recessed:base,t,speed);
 }
 function drop(remember=false){
  if(source){const a=context();if(remember&&buffer)pos=(pos+(a.currentTime-born))%buffer.duration;
   try{source.stop()}catch{}source.disconnect();source=null;}
 }
 function play(){
  const a=context();if(!a||!active||paused||source||!buffer||a.state!=='running')return;
  if(!gain){gain=a.createGain();gain.connect(a.destination);}
  gain.gain.value=0;source=a.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);
  born=a.currentTime;source.start(born,pos%buffer.duration);target(.08);
 }
 function warm(){
  if(request||!context())return;
  request=fetch(url).then(r=>{if(!r.ok)throw Error('Battle score unavailable');return r.arrayBuffer()})
   .then(bytes=>context().decodeAudioData(bytes)).then(b=>{buffer=b;play()})
   .catch(()=>{request=null;});
 }
 return {
  warm,
  start(){drop();pos=0;active=true;paused=false;ducked=false;warm();play()},
  stop(){active=false;paused=false;ducked=false;drop();pos=0;},
  setPaused(value){if(paused===value)return;paused=value;if(paused)drop(true);else play();},
  wake(){warm();play()},
  duck(value){ducked=value;target(value ? .035 : .15);},
  sync(){target(.045);},
  state(){return {loaded:!!buffer,playing:!!source,ducked,paused,gain:gain?.gain.value??0,offset:pos,duration:buffer?.duration??0};}
 };
}
