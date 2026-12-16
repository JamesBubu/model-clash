const {Engine,MOVE}=require('./engine.js'),a=require('node:assert/strict');
const fresh=()=>{const e=new Engine({training:true});e.intro=0;e.active(0).x=500;e.active(1).x=600;return e;};
function tick(e,n){for(let i=0;i<n;i++)e.tick();}
{
const e=fresh(), p=e.active(0),q=e.active(1);
a.ok(e.input(0,'jab'));tick(e,4);a.equal(q.health,100);tick(e,1);a.equal(q.health,94);a.equal(e.freeze,4);
e.input(0,'kick');tick(e,18);a.ok(q.health<94);a.equal(p.combo,2);a.ok(e.sparks.some(f=>f.kind==='kick'));
}
{
const e=fresh();e.active(1).x=940;a.ok(e.input(0,'kick'));tick(e,25);a.equal(e.active(1).health,100);
}
{
const e=fresh();e.cpuGuard=true;tick(e,1);e.input(0,'jab');tick(e,8);a.equal(e.active(1).health,100);a.ok(e.sparks.some(x=>x.block));
}
{
const e=fresh(), before=e.active(0).id;a.ok(e.input(0,'assist'));const n=e.pendingAssist.duration;const hp=e.active(1).health;tick(e,n-1);a.equal(e.side[0],null);a.equal(e.active(1).health,hp);a.equal(e.input(0,"kick"),false);tick(e,12);a.ok(e.active(1).health<hp);
a.ok(e.input(0,'swap'));a.notEqual(e.active(0).id,before);a.equal(e.side[0],null);a.equal(e.input(0,'swap'),false);
}
{
const e=fresh();a.ok(e.input(0,'super'));a.equal(e.cut.kind,'cast');tick(e,34);a.ok(e.active(1).health<=71);a.equal(e.cut.kind,'impact');a.ok(e.active(1).vy>0);
}
{
const e=fresh();a.ok(e.input(0,'jump'));tick(e,8);a.ok(e.active(0).y>60);tick(e,60);a.equal(e.active(0).y,0);
}
{
const e=new Engine();e.intro=0;e.active(0).health=0;tick(e,1);a.equal(e.active(0).id,1);e.active(0).health=0;tick(e,1);a.ok(e.over);a.equal(e.winner,1);
}
console.log('7 combat scenarios passed: startup/hitstop, cancel, whiff, guard, assist/tag, super, jump, plus terminal KO.');
