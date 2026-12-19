
/* NEXPLAY Arcade: original, high-DPI Canvas games. Logical size 640 × 400. */
(()=>{'use strict';let audio;
const W=640,H=400,TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const info={
 snake:['Neon Serpent','Chase the moving gold orbs to grow and cut off your rival. Hit a wall or either trail and you lose the round. Head-on crashes draw. First to three wins. P1 saves 10 per orb and 50 per win.','P1 WASD · P2 arrows · Space during opening countdown for CPU',['w','a','s','d','ArrowUp','ArrowLeft','ArrowDown','ArrowRight',' ']],
 shooter:['Orbital Defense','Stop incoming drones before they breach your orbit. Gold crystals activate triple fire.','Left / right · Hold Space to fire',['ArrowLeft','ArrowRight',' ']],
 blocks:['Block Circuit','Stack seven shapes and clear rows. Use the landing shadow and next-piece display.','Left / right · Up rotates · Down drops · Space slams',['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ']],
 2048:['Merge 2048','Fuse matching numbers. Aim for 2048 with three chances to undo a move.','Arrow keys · Space undoes',['ArrowUp','ArrowLeft','ArrowDown','ArrowRight',' ']],
 runner:['Velocity Rush','Vault over rooftop barriers and collect airborne crystals. Jump twice before landing.','Space or Up · Tap twice to double jump',[' ']],
 aim:['Precision Lab','Track moving targets for 30 seconds. Center hits and consecutive hits earn extra points.','Click or tap the target',[]],
 pong:['Retro Rally','First to five wins. Every paddle hit speeds up the ball until the next serve. Move as you hit to add spin. P1 earns 10 per return and 50 per goal.','Left W/S · Right ↑/↓ · Space during opening countdown for CPU',['w','s','ArrowUp','ArrowDown',' ']],
 breakout:['Prism Break','Smash successive walls. Striped prisms expand your paddle for eight seconds.','Left / right · Steer with the paddle edges',['ArrowLeft','ArrowRight']],
 drift:['Apex Drift','Dodge traffic on a rain-slick expressway. Collect gold crystals for four seconds of shielding.','Left / right to switch lanes',['ArrowLeft','ArrowRight']],
 meteor:['Meteor Field','Survive the asteroid belt. Use a charged pulse to clear nearby danger. Gold crystals recharge instantly.','Arrows fly · Space releases pulse',['ArrowUp','ArrowLeft','ArrowDown','ArrowRight',' ']]
};
// Local score races use two isolated copies of the solo engine and one clock.
const versus = {
 runner:['Jump twice',['w'],['ArrowUp']],
 drift:['Change lanes',['a','d'],['ArrowLeft','ArrowRight']],
 breakout:['Move paddle',['a','d'],['ArrowLeft','ArrowRight']],
 shooter:['Move · Hold to fire',['a','d','f'],['ArrowLeft','ArrowRight','/']],
 blocks:['Move · Rotate · Down · Drop',['a','d','w','s','f'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','/']],
 meteor:['Fly · Pulse',['a','w','s','d','f'],['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','/']],
 aim:['Aim · Fire',['a','w','s','d','f'],['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','/']],
 2048:['Slide · Undo',['a','w','s','d','f'],['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','/']]
};
for(const name of Object.keys(versus))info[name][2]='1 Solo / 2 Versus  ·  Solo: '+info[name][2];
function localMatch(engine,canvas,onEnd){
 const c=canvas.getContext('2d'), [hint,left,right]=versus[engine],limit=engine==='aim'?30:60;
 const colors=['#67f6cf','#ff96bc'],icons={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'};
 const keys=[left,right],touch=new Map(),bindings=new Map(),held=new Map();
 let mode=0,soloGame,boards=[],time=-3,paused=false,ended=false,id=0,last=null;
 canvas.width=1280;canvas.height=800;canvas.tabIndex=0;canvas.focus({preventScroll:true});
 c.setTransform(2,0,0,2,0,0);
 const rect=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 const text=(str,x,y,size,col='#f5f8ff',align='center')=>{c.font='bold '+size+'px system-ui,sans-serif';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)};
 const base=()=>{const bg=c.createLinearGradient(0,0,640,400);bg.addColorStop(0,'#0f2831');bg.addColorStop(.5,'#09101e');bg.addColorStop(1,'#2e1934');rect(0,0,640,400,0,bg)};
 const keyName=k=>icons[k]||k.toUpperCase();
 function menu(){
  base();text('N E X P L A Y    /    A R C A D E',320,48,12,'#cefc78');
  text(info[engine][0],320,95,33);
  for(let i=0;i<2;i++){
   let x=27+i*302;rect(x,142,284,140,16,colors[i]);rect(x+2,144,280,136,14,'#101b29');
   text(i?'2   /   Versus':'1   /   Solo',x+142,183,23,colors[i]);
   text(i?'Two players · One keyboard':'One player',x+142,222,15);
   text(i?limit+' seconds · High score wins':'Original controls',x+142,249,13,'#bac6dc')
  }
  text('Press 1 or 2, or tap a mode',320,322,16);
  text('Versus saves only Player 1’s score on NEXPLAY.',320,355,13,'#a8b6c9')
 }
 function render(){
  base();
  const timer=time<0?'VS':Math.max(0,Math.ceil(limit-time))+'s';
  text(timer,320,31,21);
  for(let i=0;i<2;i++){
   const x=10+i*316,b=boards[i],col=colors[i];
   text('P'+(i+1),i?375:x+6,30,16,col,'left');text(b.score+' pts',i?624:258,30,20,'#fff','right');
   rect(x,56,304,192,8,col);c.drawImage(b.canvas,x+2,58,300,187.5);
   if(b.done){rect(x+2,58,300,187.5,5,'#080e1cbb');text('Finished',x+152,152,20,col)}
   text(hint,x+152,269,13,col);
   for(let j=0;j<keys[i].length;j++){
    const k=keys[i][j],w=300/keys[i].length;
    rect(x+5+w*j,286,w-6,46,8,held.has(k)?col:'#28374b');
    text(keyName(k),x+2+w*(j+.5),309,19,held.has(k)?'#0a1120':col)
   }
  }
  rect(12,349,616,4,2,'#364257');rect(12,349,616*clamp(1-time/limit,0,1),4,2,'#cefc78');
  text('Highest score wins  ·  '+limit+' seconds',320,374,13,'#bdc8dc');
  if(ended||paused||time<0){
   const a=boards[0].score,b=boards[1].score;
   rect(104,107,432,94,16,'#070d1af5');
   text(ended?(a===b?'Draw':a>b?'Player 1 wins':'Player 2 wins'):paused?'Paused':'Ready  '+Math.ceil(-time),320,138,24);
   text(ended?'P1   '+a+'     /     P2   '+b:paused?'Resume to continue':'P1  '+left.map(keyName).join(' ')+'      /      P2  '+right.map(keyName).join(' '),320,174,16,'#cefc78')
  }
 }
 function finish(){
  if(ended)return;
  if(mode===1)return soloGame.finish();
  ended=true;cancelAnimationFrame(id);
  if(mode===2)render();else{base();text('Session closed',320,200,23)}
  onEnd(mode===2?Math.min(boards[0].score,100000,Math.max(100,Math.floor(time)*100)):0)
 }
 function frame(now){
  if(ended)return;
  let dt=last===null?0:Math.min(.05,(now-last)/1000);last=now;
  if(!paused){
   time+=dt;
   if(time>=0)for(const b of boards)if(!b.done)b.advance(Math.min(dt,time));
   if(time>=limit||boards.every(b=>b.done))return finish();
   render()
  }
  id=requestAnimationFrame(frame)
 }
 function choose(m){
  if(mode||paused||ended)return;
  mode=m;
  if(m===1){detach();soloGame=window.mountGame(engine,canvas,onEnd,{single:true});return}
  const seed=Math.floor(Math.random()*4294967296);
  for(let i=0;i<2;i++){
   const surface=document.createElement('canvas');
   boards.push(window.mountGame(engine,surface,()=>{},{race:true,seed}));
   keys[i].forEach((k,j)=>bindings.set(k,[i,right[j]==='/'?' ':right[j]]))
  }
  render();id=requestAnimationFrame(frame)
 }
 function press(k,on,source='key:'+k){
  if(ended||paused)return;
  if(!mode){if(on&&(k==='1'||k==='2'))choose(+k);return}
  if(mode===1)return soloGame.control(k,on);
  if(k===' ')k='/';
  if(!bindings.has(k)||time<0)return;
  const [i,code]=bindings.get(k),b=boards[i];if(b.done)return;
  const sources=held.get(k)||new Set();
  if(on){if(!sources.size)b.control(code,true);sources.add(source);held.set(k,sources)}
  else{sources.delete(source);if(!sources.size){held.delete(k);b.control(code,false)}}
 }
 const keyboard=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches?.('input,textarea,select'))return;
  const k=e.code==='Slash'?'/':e.key.length===1?e.key.toLowerCase():e.key;
  if(mode?!bindings.has(k):!['1','2'].includes(k))return;
  e.preventDefault();if(!e.repeat)press(k,e.type==='keydown')
 };
 function pointer(e){
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*400/r.height;
  e.preventDefault();canvas.focus({preventScroll:true});
  if(!mode){if(y>=142&&y<=282){if(x>=27&&x<=311)choose(1);else if(x>=329&&x<=613)choose(2)}return}
  if(y<283||y>335||time<0)return;
  const i=x<320?0:1,k=keys[i][Math.floor((x-12-i*316)*keys[i].length/300)];
  if(k){canvas.setPointerCapture?.(e.pointerId);touch.set(e.pointerId,k);press(k,true,e.pointerId)}
 }
 function release(e){let k=touch.get(e.pointerId);if(k){press(k,false,e.pointerId);touch.delete(e.pointerId)}}
 function clear(){held.clear();touch.clear();boards.forEach(b=>b.clear())}
 const events=[[window,'keydown',keyboard],[window,'keyup',keyboard],[window,'blur',clear],[canvas,'pointerdown',pointer],...[ 'pointerup','pointercancel','lostpointercapture'].map(n=>[canvas,n,release])];
 function detach(){events.forEach(([el,n,f])=>el.removeEventListener(n,f))}
 events.forEach(([el,n,f])=>el.addEventListener(n,f));menu();
 return {finish,control:press,togglePause(){
  if(mode===1)return soloGame.togglePause();
  if(ended)return false;
  clear();paused=!paused;last=null;
  if(mode)render();else if(paused){base();text('Paused',320,200,24)}else menu();
  canvas.focus({preventScroll:true});return paused
 },destroy(){ended=true;cancelAnimationFrame(id);detach();soloGame?.destroy();clear()}}
}

window.NexArcade=info;
window.mountGame=(engine,canvas,onEnd,opts={})=>{
if(versus[engine]&&!opts.race&&!opts.preview&&!opts.single)return localMatch(engine,canvas,onEnd,opts);
// Identical gameplay sequences on both sides. Visual particles draw from a separate stream.
let seed=opts.seed;
const random=opts.race?()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296):Math.random;
const rand=(a,b)=>a+random()*(b-a),pick=a=>a[Math.floor(random()*a.length)];
const cosmetic=(a,b)=>a+Math.random()*(b-a);
if(!info[engine])throw Error('Game engine unavailable');
const c=canvas.getContext('2d'), scale=2;canvas.width=W*scale;canvas.height=H*scale;c.setTransform(scale,0,0,scale,0,0);
let score=0,t=0,last=0,acc=0,frameId=0,over=false,paused=false,disposed=false,dir='',pointer={x:320,y:200},tap=false,particles=[],shake=0,flash=0;
const reduced=opts.preview||window.matchMedia('(prefers-reduced-motion: reduce)').matches, keys=new Set();
const palette={snake:['#65f7b5','#f8bc72'],shooter:['#8acbff','#ff6c9b'],blocks:['#c6a6ff','#79e5f2'],2048:['#f2d5a5','#ff9475'],runner:['#ffba75','#f57b9e'],aim:['#5de5e0','#ff8e9a'],pong:['#84afff','#ff9ec4'],breakout:['#e6acff','#68e9db'],drift:['#ffcc78','#ff758c'],meteor:['#9eafff','#ffbc76']}[engine];
const [A,B]=palette;const box=(x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fill()};
const line=(x,y,x2,y2,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()};
const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.fill()};
const ring=(x,y,r,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.stroke()};
function label(s,x,y,size=14,col='#e7edf9',align='left',weight=600){c.fillStyle=col;c.font=`${weight} ${size}px system-ui,sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(String(s),x,y)}
function gradient(x,y,x2,y2,a,b){let g=c.createLinearGradient(x,y,x2,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,col){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');circle(x,y,r,g)}
function burst(x,y,col,n=16){if(reduced)return;for(let i=0;i<n;i++)particles.push({x,y,vx:cosmetic(-125,125),vy:cosmetic(-125,125),life:cosmetic(.2,.65),col,r:cosmetic(1,3)});flash=.13}
function bump(x,y,col,n){burst(x,y,col,n);shake=reduced?0:3}
function orb(x,y,r,col){glow(x,y,r*3,col+'44');circle(x,y,r,col);circle(x-r*.23,y-r*.3,r*.33,'#ffffffbc')}
function ship(x,y,col,rot=0){c.save();c.translate(x,y);c.rotate(rot);for(let i of [-1,1]){poly([i*4,-5,i*19,15,i*8,12],'#7e93bc');poly([i*6,10,i*10,10,i*8,22+4*Math.sin(t*40)],col);circle(i*15,11,2,'#fff')}glow(0,3,26,col+'44');c.fillStyle=gradient(0,-16,0,15,'#f5f7ff',col);c.beginPath();c.moveTo(0,-17);c.lineTo(16,14);c.lineTo(5,9);c.lineTo(0,13);c.lineTo(-5,9);c.lineTo(-16,14);c.closePath();c.fill();box(-3,-5,6,11,3,'#15263e');c.restore()}
function car(x,y,col){c.save();c.translate(x,y);box(-15,-26,30,52,7,'#03050b');box(-13,-24,26,48,8,gradient(-13,0,13,0,col,'#f3f5ff'));box(-9,-12,18,12,3,'#13213a');box(-9,6,18,9,3,'#293850');box(-10,-23,6,3,1,'#fff6cf');box(4,-23,6,3,1,'#fff6cf');box(-10,20,6,3,1,'#fe565d');box(4,20,6,3,1,'#fe565d');line(0,-23,0,-13,'#ffffffaa',3);line(0,15,0,22,'#ffffffaa',3);box(-14,17,28,3,1,'#111828');for(let i of [-1,1])glow(i*9,22,12,'#ff334488');c.restore()}
const stars=Array.from({length:72},()=>[rand(0,W),rand(0,H),rand(.5,1.8)]);
function poly(points,col){
 c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=col;c.fill()
}
function skyline(){
 box(0,0,W,H,0,gradient(0,0,0,300,'#291846','#fb6666'));glow(435,140,160,'#ffcc7788');
 circle(435,140,73,'#ffda88');
 for(let y=130;y<211;y+=10)line(360,y,510,y,'#fb7768',2+(y-130)/15);
 for(let l=0;l<3;l++){
 for(let i=0;i<19;i++){
 let x=i*40-(t*(10+l*25)%40)-40,y=125+l*55+Math.sin(i*19+l)*42;
 let col=['#863967','#44264f','#1a1934'][l];
 box(x,y,39,340-y,0,col);line(x+15,y,x+15,y-20,col,2);
 for(let j=0;j<4;j++)for(let k=0;k<6;k++)if((i*j+k+l)%3===0)box(x+4+j*8,y+6+k*9,4,3,0,'#ffd19170')
 }}
 box(0,330,W,70,0,'#121329');line(0,330,W,330,'#46fff6',3);
 for(let i=0;i<15;i++){let x=i*55-(t*235%55);line(x,335,x-55,400,'#783076',2)}
 for(let y of [343,360,389])line(0,y,W,y,'#693568');
}
function backdrop(){if(engine==='pong')return court();
 if(engine==='runner')return skyline();
 const theme={snake:'#07433e',2048:'#683627',blocks:'#39255f',aim:'#0a4256',pong:'#2a2059',breakout:'#532353',drift:'#131323',meteor:'#542431',shooter:'#123569'}[engine];
 box(0,0,W,H,0,gradient(0,0,W,H,theme,'#050815'));glow(470,240,250,B+'22');
 if(engine==='snake'){for(let i=0;i<8;i++)ring(320,220,36+i*34,'#89ffec0c',2);return}
 if(engine==='aim'){
 gridBG(32);for(let r=35;r<300;r+=35)ring(320,200,r,A+'22');
 for(let j=0;j<60;j++){let a=j*TAU/60;line(320+Math.cos(a)*165,200+Math.sin(a)*165,320+Math.cos(a)*175,200+Math.sin(a)*175,A+'55',j%5?1:3)}
 if(engine==='aim'){let a=t*1.3;poly([320,200,320+400*Math.cos(a),200+400*Math.sin(a),320+400*Math.cos(a-.28),200+400*Math.sin(a-.28)],'#63ffef0c');line(320,200,320+400*Math.cos(a),200+400*Math.sin(a),A+'77')}
 else for(let i=0;i<2;i++){glow(i*640,200,225,(i?B:A)+'44');line(0,2+i*396,640,2+i*396,A,3)}
 return
 }
 if(engine==='2048'||engine==='blocks'){
 for(let i=0;i<22;i++){
 let x=(i*127)%710-30,y=440-((i*37+t*10)%500);
 c.save();c.translate(x,y);c.rotate(.7+Math.sin(t*.4+i)*.25);
 box(-23,-23,46,46,7,A+'10');box(-17,-17,34,34,5,A+'12');c.restore()
 }return
 }
 if(engine==='drift'){
 for(let i=0;i<2;i++){
 let x=i?510:0;
 for(let j=-1;j<5;j++){let y=j*100+(t*180)%100;
 box(x+4,y,120,94,0,'#242237');box(x+12,y+5,95,78,2,'#16192d');
 for(let k=0;k<7;k++)line(x+20,y+13+k*9,x+89,y+13+k*9,k%3?'#292942':'#805575',3);
 glow(i?535:105,y+40,63,(i?B:A)+'77')
 }}return
 }
 for(let [x,y,r] of stars)circle(x,(y+t*14*r)%400,r*.69,'#ddf6ff99');
 const x=engine==='meteor'?65:515,y=engine==='breakout'?400:138,r=engine==='breakout'?175:109;
 glow(x,y,r*1.6,A+'55');circle(x,y,r,gradient(x-r,y-r,x+r*.3,y+r*.5,engine==='meteor'?'#ef9257':A,'#0d1231'));
 c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.translate(x,y);c.rotate(-.34);
 for(let j=-110;j<110;j+=7)line(-120,j,120,j,'#00031922',3+Math.sin(j)*2);
 c.restore();ring(x,y,r,A+'99',1);
 c.save();c.translate(x,y);c.rotate(-.34);
 for(let j=0;j<6;j++){c.beginPath();c.ellipse(0,0,r*1.52+j*3,22+j*2,0,0,Math.PI);c.strokeStyle=A+'66';c.stroke()}
 c.restore()
}
function under(){if(engine==='pong')return;
 for(let i=trail.length-1;i>=0;i--){
 const {x,y}=trail[i];c.globalAlpha=.42*(1-i/trail.length);circle(x,y,Math.max(1,6-i*.4),A)
 }c.globalAlpha=1;
}
function detail(){
 if(engine==='snake'||engine==='pong')return;
 let text={runner:'DOUBLE JUMP',shooter:'WAVE '+(1+Math.floor(t/15)),meteor:'PULSE '+Math.floor(power*100)+'%',pong:goals[0]+'    /    '+goals[1]+'     FIRST TO 5',aim:chain+' STREAK     '+hits+' HITS',breakout:'WALL '+stage,drift:Math.round(160+Math.min(t*3,140))+' KM/H'}[engine];
 if(text){box(216,11,208,29,12,'#080d20df');label(text,320,26,12,'#f2f8ff','center')}
 if(['shooter','drift','meteor','runner','breakout'].includes(engine)){
 for(let i=0;i<3;i++)box(143+i*20,19,15,10,3,i<life?A:'#555468')
 }
 if(engine==='blocks'){
 label('NEXT',513,124,13,B,'center');next.shape.forEach((r,y)=>r.forEach((v,x)=>{if(v)box(513-next.shape[0].length*11+x*22,150+y*22,20,20,4,next.col)}));
 label('LINES',113,153,13,A,'center');label(score/100,113,189,32,'white','center');label('SPACE',513,255,15,A,'center');label('Hard drop',513,276,13,'white','center')
 }
 if(engine==='2048'){
 for(let [x,name,v] of [[73,'MOVES',moves],[563,'PEAK',Math.max(...grid.flat())],[73,'UNDO',undos]]){
 let y=name==='UNDO'?240:135;label(name,x,y,13,A,'center');label(v,x,y+32,25,'white','center')
 }
 label('SPACE',73,305,12,'white','center')
 }
 if(until>t||engine==='drift'&&boost>t){
 let x=engine==='drift'?roadX:p.x+p.w/2,y=engine==='drift'?320:p.y+p.h/2;
 ring(x,y,31+Math.sin(t*9)*2,'#80fff4',2);glow(x,y,48,'#74f9ff66')
 }
 for(let o of loot){glow(o.x,o.y,24,'#ffdf5566');poly([o.x,o.y-12,o.x+9,o.y,o.x,o.y+12,o.x-9,o.y],'#fff093');poly([o.x,o.y-12,o.x+9,o.y,o.x,o.y+12],'#ff9920')}
 if(engine==='drift'){
 for(let i=0;i<45;i++){let x=i*243%670,y=(i*97+t*430)%420;line(x,y,x-6,y+18,'#bbdeff38')}
 for(let x of [roadX-9,roadX+9])poly([x-3,297,x+3,297,x+25,210,x-25,210],gradient(x,297,x,210,'#fffdc766','#ffffff00'))
 }
 if(bannerTime>t){box(235,348,170,28,8,'#0b1126d9');label(banner,320,362,13,'white','center')}
}

function gridBG(step=20){for(let x=0;x<=W;x+=step)line(x,0,x,H,'#a8bcff0e');for(let y=0;y<=H;y+=step)line(0,y,W,y,'#a8bcff0e')}
function hud(){box(10,10,122,33,8,'#0b1226e8');label('SCORE',21,20,9,'#b4c0d8');label(score,21,34,13,A);box(508,10,122,33,8,'#0b1226e8');label(engine==='aim'?'TIME LEFT':'SESSION',619,20,9,'#b4c0d8','right');label((engine==='aim'?Math.max(0,Math.ceil(30-t)):Math.floor(t))+'s',619,34,13,'#eef3ff','right');}
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

let p={x:300,y:345,w:36,h:24}, objects=[], bullets=[], ball={x:320,y:210,vx:230,vy:180}, ai=160,grid=Array.from({length:4},()=>Array(4).fill(0)),bricks=[],aim={x:320,y:180},jump=0,ground=330,blockGrid=Array.from({length:18},()=>Array(10).fill(0)),piece={x:4,y:0,shape:[[1,1],[1,1]],col:A}, lane=1, roadX=320;
if(engine==='runner')p={x:85,y:ground-30,w:30,h:30};if(engine==='pong')p={x:15,y:160,w:12,h:80};if(engine==='breakout')p={x:270,y:365,w:100,h:12};if(engine==='meteor')p={x:300,y:315,w:26,h:26};
const shapes=[[[1,1],[1,1]],[[1,1,1,1]],[[0,1,0],[1,1,1]],[[1,0],[1,0],[1,1]],[[0,1,1],[1,1,0]]];const tiles=['#bd9cff','#6cd8e8','#ffd07a','#f68b9d','#8ce2ae'];shapes.push([[0,0,1],[1,1,1]],[[1,1,0],[0,1,1]]);
let life=3,chain=0,shots=0,hits=0,until=0,boost=0,loot=[],trail=[],round=1,goals=[0,0],message='',banner='',bannerTime=0,moves=0,undos=3,history=[],next={shape:pick(shapes),col:pick(tiles)},power=0,jumps=0,stage=1;
function ping(hz=490){
 if(opts.preview||!audio||audio.state!=='running')return;
 let o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
 o.type='sine';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.55,now+.13);
 v.gain.value=.042;v.gain.exponentialRampToValueAtTime(.0001,now+.15);
 o.connect(v);v.connect(audio.destination);o.start();o.stop(now+.16)
}
function announce(s){banner=s;bannerTime=t+1;ping(740)}
function hurt(){if(until>t)return;until=t+1.4;ping(120);if(--life<=0)finish();else announce(life+' HULL LEFT')}
const dirs={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowRight:[1,0]};
let snakes,orbs,ready,result='',wins=[0,0],solo=false;
function spark(cell,delay=3){
 return Object.assign(cell,{wait:delay,heading:null,trail:[],moved:-10})
}
function wander(){
 const occupied=new Set([...snakes.flatMap(a=>a.body),...orbs].map(([x,y])=>y*32+x));
 for(const o of orbs){
  if(--o.wait>0)continue;
  const [x,y]=o;
  const distance=(u,v)=>Math.min(...snakes.map(({body:[[a,b]]})=>Math.abs(a-u)+Math.abs(b-v)));
  const near=distance(x,y)<=4;
  const options=[[0,1],[0,-1],[1,0],[-1,0]].filter(([u,v])=>x+u>=0&&x+u<32&&y+v>=2&&y+v<20&&!occupied.has((y+v)*32+x+u));
  if(!options.length)continue;
  let best=-Infinity;
  for(const d of options){
   const [u,v]=d,forward=o.heading?u*o.heading[0]+v*o.heading[1]:0;
   const rank=Math.random()*1.5+forward*.85+(near?distance(x+u,y+v)*1.8:0);
   if(rank>best){best=rank;o.next=d}
  }
  o.heading=o.next;o.moved=t;o.wait=near?2:3;
  o.trail.unshift([x,y]);o.trail.length=Math.min(3,o.trail.length);
  o[0]+=o.heading[0];o[1]+=o.heading[1];occupied.add(o[1]*32+o[0])
 }
}
function foodPoint(o){
 const lag=reduced?0:Math.max(0,1-(t-o.moved)/.075)**2;
 return o.map((v,i)=>v-(o.heading?.[i]||0)*lag)
}
function resetArena(){
 snakes=[1,-1].map((dx,i)=>({dx,dy:0,q:[],color:i?'#ff6598':'#50ffbc',body:Array.from({length:6},(_,j)=>[i?24+j:7-j,i?13:5])}));
 orbs=[spark([12,5],3),spark([19,13],3),spark([16,9],2)];ready=t+2.5;acc=0
}
resetArena();
function steer(i,d){
 const a=snakes[i],prev=a.q.at(-1)||[a.dx,a.dy];
 if(a.q.length<2 && prev[0]*d[0]+prev[1]*d[1]===0)a.q.push(d)
}
function arena(){
 if(t<ready){acc=0;return}
 if(acc<Math.max(.075,.148-(snakes[0].body.length+snakes[1].body.length-12)*.003))return;
 acc=0;result='';
 const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
 const wall=([x,y])=>x<0||y<2||x>=32||y>=20;
 if(solo){
  let a=snakes[1], [x,y]=a.body[0];
  let choices=Object.values(dirs).slice(0,4).filter(([u,v])=>u*a.dx+v*a.dy>=0)
  const cost=([u,v])=>{let h=[x+u,y+v];return wall(h)||snakes.some(b=>b.body.some(k=>eq(h,k)))?999:Math.min(...orbs.map(([i,j])=>Math.abs(i-h[0])+Math.abs(j-h[1])))};
  steer(1,choices.sort((a,b)=>cost(a)-cost(b))[0])
 }
 let heads=snakes.map(a=>{if(a.q.length)[a.dx,a.dy]=a.q.shift();return [a.body[0][0]+a.dx,a.body[0][1]+a.dy]});
 let eaten=heads.map(h=>orbs.findIndex(k=>eq(h,k)));
 let bodies=snakes.map((a,i)=>eaten[i]<0?a.body.slice(0,-1):a.body);
 let dead=heads.map(h=>wall(h)||eq(heads[0],heads[1])||bodies.some(b=>b.some(k=>eq(k,h))));
 if(dead.some(Boolean)){
  let winner=dead[0]===dead[1]?-1:dead[0]?1:0;
  result=winner<0?'Draw':(winner?(solo?'CPU':'Player 2'):'Player 1')+' wins';
  if(winner>=0)wins[winner]++;
  if(winner===0)score+=50;
  ping(160);
  if(wins.includes(3)){message=result+'  ·  '+wins.join(' – ');return finish()}
  round++;resetArena();return
 }
 snakes.forEach((a,i)=>{a.body=[heads[i],...bodies[i]];if(eaten[i]>=0){
 if(!i)score+=10;ping(i?560:850);burst(heads[i][0]*20+10,heads[i][1]*20+10,a.color)
 }});
 orbs=orbs.filter((_,i)=>!eaten.includes(i));
 wander();
 while(orbs.length<3){
 let free=[];for(let x=0;x<32;x++)for(let y=2;y<20;y++)if(![...orbs,...snakes.flatMap(a=>a.body)].some(k=>eq(k,[x,y])))free.push([x,y]);
 if(!free.length){message='Arena filled';finish();break}
 orbs.push(spark(pick(free)))
 }
}
function paintArena(){
 gridBG();box(0,0,W,40,0,'#061421');
 for(let i=0;i<4;i++)box(i,40+i,W-2*i,1,0,'#56ffbb55');
 orbs.forEach(o=>{
 const [x,y]=foodPoint(o);
 if(!reduced){
  let a=x,b=y;
  o.trail.forEach(([u,v],i)=>{
   line(a*20+10,b*20+10,u*20+10,v*20+10,['#ffc44298','#ffa72a55','#ff98231c'][i],4-i);
   circle(u*20+10,v*20+10,3-i,['#ffec9ba8','#ffd35866','#ffd35833'][i]);a=u;b=v
  })
 }
 orb(x*20+10,y*20+10,6,'#ffe787');ring(x*20+10,y*20+10,8+Math.sin(t*6),'#ffdb8055')});
 snakes.forEach(({body,color,dx,dy},i)=>{
 label((i?(solo?'CPU':'P2   ARROWS'):'P1   WASD')+'    '+wins[i],i?620:20,20,15,color,i?'right':'left',800);
 for(let j=body.length-1;j>=0;j--){
 const [u,v]=body[j],x=u*20+10,y=v*20+10;
 glow(x,y,22,color+'42');box(x-9,y-9,18,18,6,gradient(x,y-9,x,y+9,j?color:'#ffffff',j?'#124355':color));
 if(j){
 const [px,py]=body[j-1];line(x,y,px*20+10,py*20+10,color+'92',7);
 ring(x,y,4+Math.sin(j-t*5),color,1.2)
 }else for(let side of [-5,5])circle(x+dx*4+side*dy,y+dy*4+side*dx,2.4,'#091321')
 }
 });
 label('FIRST TO 3    /    '+score+' PTS',320,20,13,'white','center');
 if(ready>t&&!opts.preview){box(151,160,338,83,17,'#071421ee');label(result||'Round '+round,320,182,21,'white','center');label('Ready   '+Math.ceil(ready-t),320,218,19,A,'center');
 if(round===1)label(solo?'CPU opponent  /  Space for two players':'Two players  /  Space to play against CPU',320,265,13,'white','center')}
}
let serve=3.5,returns=0,goalText='',impact=null;
function rally(dt){
 // Keep each step short enough to resolve paddle impacts at high speeds.
 while(dt>0 && !over){
  const step=Math.min(dt,6/Math.hypot(ball.vx,ball.vy));
  rallyStep(step);
  dt-=step;
 }
}
function rallyStep(dt){
 const left=Number(keys.has('s'))-Number(keys.has('w')),right=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
 const paddleSpeed=Math.min(690,390+15*returns);
 p.y=clamp(p.y+left*dt*paddleSpeed,0,320);
 ai=clamp(ai+(solo?clamp(ball.y-ai-40,-175*dt,175*dt):right*paddleSpeed*dt),0,320);
 if(t<serve)return;
 ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
 if(ball.y<7||ball.y>393){ball.vy*=-1;ball.y=clamp(ball.y,7,393);burst(ball.x,ball.y,'#a6d5ff',7);ping(340)}
 let side=ball.vx>0?1:0,center=(side?ai:p.y)+40;
 if((side?ball.x>=606&&ball.x<=631:ball.x<=34&&ball.x>=9)&&Math.abs(ball.y-center)<=46){
  let spin=side?(solo?0:right):left;
  ball.x=side?606:34;returns++;
  const speed=Math.hypot(ball.vx,ball.vy)+30;
  const angle=clamp((ball.y-center)/46*0.82+spin*0.23,-1,1);
  ball.vx=(side?-1:1)*speed*Math.cos(angle);
  ball.vy=speed*Math.sin(angle);
  if(!side)score+=10;
  impact={x:ball.x,y:ball.y,time:t,col:side?B:A};
  bump(ball.x,ball.y,impact.col,22);ping(380+Math.min(returns,15)*36)
 }
 if(ball.x<-7||ball.x>647){
  const winner=ball.x>640?0:1,name=winner?(solo?'CPU':'Player 2'):'Player 1';
  goals[winner]++;if(!winner)score+=50;
  ping(winner?210:760);burst(winner?5:635,ball.y,winner?B:A,40);
  if(goals[winner]===5){message=name+' wins  '+goals.join(' – ');return finish()}
  goalText=name+' scores';serve=t+1.65;returns=0;trail=[];
  Object.assign(ball,{x:320,y:200,vx:winner?-230:230,vy:pick([-165,-115,115,165])})
 }
}
function court(){
 box(0,0,640,400,0,gradient(0,0,640,0,'#072344','#380e38'))
 glow(320,200,360,'#02031aff')
 for(let i=0;i<2;i++){
  let col=i?B:A;
  glow(i*640,200,247,col+'55');
  for(let y of [1,398]){
   line(i*320,y,320+i*320,y,col,4);
   for(let n=0;n<17;n++){
    let x=i*320+n*19;box(x,y===1?6:388,15,5,1,(n+Math.floor(t*6))%7?col+'44':col)
   }
  }
  for(let r of [105,112,185])ring(i*640,200,r,col+'40',2)
 }
 gridBG(25);
 for(let y=45;y<390;y+=14)line(320,y,320,y+6,'#fff5',2)
 for(let r of [78,85,98])ring(320,200,r,'#ced5ff38')
 for(let n=0;n<8;n++){
  let a=n*TAU/8+(reduced?0:t*.32);c.beginPath();c.arc(320,200,90,a,a+.48);c.strokeStyle=n%2?A+'66':B+'66';c.lineWidth=3;c.stroke()
 }
 for(let [x,y,col] of [[15,p.y,A],[613,ai,B]]){
  glow(x+6,y+40,74,col+'99');box(x-2,y,16,80,7,col);
  box(x+1,y+3,10,74,5,gradient(x,y,x,y+80,'#ffffff',col));box(x+4,y+27,4,26,2,'#090b3699')
 }
 box(155,6,330,39,13,'#080d20ee')
 label('P1   W / S',174,26,13,A);label(solo?'CPU':'P2   ↑ / ↓',466,26,13,B,'right')
 label(goals[0],290,25,24,A,'center');label('VS',320,26,10,'#fff','center');label(goals[1],350,25,24,B,'center')
 label(returns?returns+(returns===1?' RETURN':' RETURNS')+'   /   '+Math.round(Math.hypot(ball.vx,ball.vy))+' PX/S':'FIRST TO 5',320,372,12,'#e6eaff','center')
 if(impact&&!reduced&&t-impact.time<.34){c.globalAlpha=1-(t-impact.time)/.34;ring(impact.x,impact.y,12+(t-impact.time)*156,impact.col,3);c.globalAlpha=1}
}
function drawRally(){
 const col=ball.vx>0?A:B;
 for(let j=1;j<trail.length;j++){
  let a=trail[j-1],b=trail[j];c.globalAlpha=(1-j/trail.length)*.85;
  line(a.x,a.y,b.x,b.y,col,14-j);line(a.x,a.y,b.x,b.y,'#fff',3)
 }
 c.globalAlpha=1;glow(ball.x,ball.y,34,col+'cc');orb(ball.x,ball.y,7,'#ffffff');
 if(t<serve&&!opts.preview){
  box(149,138,342,124,16,'#050923ef');
  label(goalText||(solo?'Player 1 vs CPU':'Player 1 vs Player 2'),320,164,19,'white','center');
  label(Math.ceil(serve-t),320,200,30,A,'center');
  label(goalText?'Next serve':solo?'Space for two players':'Space to play against CPU',320,237,13,'#dbdcff','center')
 }
}
function special(k){
 if(engine==='pong'&&k===' '&&!goalText&&t<serve)solo=!solo;
 if(engine==='snake'){
 if(k===' '&&round===1&&t<ready){solo=!solo;snakes[1].q=[]}
 if(dirs[k]&&(!solo||k.length===1))steer(k.length===1?0:1,dirs[k])
 }
 if(engine==='runner'&&jumps<2){jump=-365;jumps++;ping(400+jumps*180)}
 if(k!==' ')return;
 if(engine==='blocks'){while(validPiece(piece.x,piece.y+1,piece.shape))piece.y++;drop();acc=0;ping()}
 if(engine==='2048'&&history.length&&undos){let h=history.pop();grid=h.grid;score=h.score;moves--;undos--;ping()}
 if(engine==='meteor'&&power>=1){objects=[];power=0;until=t+1.5;announce('PULSE RELEASED');burst(p.x,p.y,A,45)}
}
function extras(dt){
 if(opts.race&&engine==='aim'){
  const dx=+keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=+keys.has('ArrowDown')-keys.has('ArrowUp');
  const step=dt*315/Math.max(1,Math.hypot(dx,dy));
  pointer.x=clamp(pointer.x+dx*step,0,W);pointer.y=clamp(pointer.y+dy*step,0,H);
 }
 if(engine==='aim'){
 aim.x+=Math.cos(t*4)*dt*75;aim.y+=Math.sin(t*3)*dt*45;
 if(tap){
 tap=false;shots++;
 let d=Math.hypot(pointer.x-aim.x,pointer.y-aim.y);
 if(d<26){hits++;chain++;score+=(d<10?15:8)+Math.min(chain,5);burst(aim.x,aim.y,A);ping(440+chain*20);aim={x:rand(85,555),y:rand(110,335)}}
 else{chain=0;ping(130)}
 }
 if(t>=30){message=hits+' hits   /   '+Math.round(100*hits/(shots||1))+'% accuracy';finish()}
 }
 if(engine==='meteor')power=Math.min(1,power+dt*.13);
 if(engine==='shooter'||engine==='runner'||engine==='drift'||engine==='meteor'){
 let x=engine==='drift'?roadX:p.x+p.w/2,y=engine==='drift'?320:p.y+p.h/2;
 trail.unshift({x,y});trail.length=Math.min(12,trail.length);
 if(Math.floor(t/3)>Math.floor((t-dt)/3)){
 loot.push(engine==='runner'?{x:655,y:rand(205,275)}:{x:engine==='drift'?pick([200,320,440]):rand(40,600),y:-15})
 }
 loot=loot.filter(o=>{
 if(engine==='runner')o.x-=(220+Math.min(t*3,130))*dt;else o.y+=dt*(engine==='drift'?160+Math.min(t*3,140):145);
 if(Math.hypot(x-o.x,y-o.y)<29){
 score+=15;boost=t+4;announce(({runner:'SKY GEM',meteor:'PULSE READY',shooter:'TRIPLE FIRE',drift:'PHASE SHIELD'})[engine]);power=1;burst(x,y,A);return false
 }return o.y<430&&o.x>-20})
 }
 if(engine==='pong'||engine==='breakout'){trail.unshift({...ball});trail.length=Math.min(14,trail.length)}
}

function newTile(){let free=[];grid.forEach((r,y)=>r.forEach((v,x)=>{if(!v)free.push([x,y])}));if(free.length){let [x,y]=pick(free);grid[y][x]=2;}}newTile();newTile();for(let y=0;y<5;y++)for(let x=0;x<9;x++)bricks.push({x:28+x*65,y:55+y*23,w:58,h:17,col:tiles[y]});
function move2048(k){let prev=score;let before=JSON.stringify(grid);for(let i=0;i<4;i++){let pos=Array.from({length:4},(_,j)=>k==='ArrowLeft'?[j,i]:k==='ArrowRight'?[3-j,i]:k==='ArrowUp'?[i,j]:[i,3-j]);let a=pos.map(([x,y])=>grid[y][x]).filter(Boolean),b=[];while(a.length){let v=a.shift();if(v===a[0]){v+=a.shift();score+=v;burst(320,200,A,7)}b.push(v)}while(b.length<4)b.push(0);pos.forEach(([x,y],j)=>grid[y][x]=b[j])}if(before!==JSON.stringify(grid)){history.push({grid:JSON.parse(before),score:prev});if(history.length>3)history.shift();moves++;ping();newTile();if(Math.max(...grid.flat())===2048)announce("2048 REACHED")}if(grid.every(r=>r.every(Boolean))&&!grid.some((r,y)=>r.some((v,x)=>v===r[x+1]||v===grid[y+1]?.[x])))finish();}
function validPiece(x,y,shape){return shape.every((r,dy)=>r.every((v,dx)=>!v||(x+dx>=0&&x+dx<10&&y+dy<18&&!blockGrid[y+dy]?.[x+dx])))}
function drop(){if(validPiece(piece.x,piece.y+1,piece.shape))piece.y++;else{piece.shape.forEach((r,y)=>r.forEach((v,x)=>{if(v)blockGrid[piece.y+y][piece.x+x]=piece.col}));for(let y=17;y>=0;y--)if(blockGrid[y].every(Boolean)){blockGrid.splice(y,1);blockGrid.unshift(Array(10).fill(0));score+=100;ping(660);burst(320,32+y*19,A,30);y++}piece={x:4,y:0,...next};next={shape:pick(shapes),col:pick(tiles)};if(!validPiece(piece.x,piece.y,piece.shape))finish()}}
function overlay(title,subtitle){box(0,0,W,H,0,'#080d1ce8');ring(320,140,27,A,2);label(title,320,194,30,'#f6f8ff','center',750);label(subtitle,320,232,16,'#bfcbe0','center');}
function finish(){if(over||disposed)return;if(opts.race){over=true;return}score=Math.min(score,100000,Math.max(100,Math.floor(t)*100));over=true;cancelAnimationFrame(frameId);overlay(message||'Session complete',(engine==='pong'||engine==='snake'?'P1 score  ':'Score  ')+score);if(!opts.preview)onEnd(score)}
function update(dt){t+=dt;acc+=dt;extras(dt);if(over)return;
if(engine==='snake')arena();
else if(engine==='pong')rally(dt)
else if(engine==='2048'){if(dir.startsWith('Arrow'))move2048(dir);dir=''}
else if(engine==='blocks'){if(dir){let nx=piece.x+(dir==='ArrowLeft'?-1:dir==='ArrowRight'?1:0);if(validPiece(nx,piece.y,piece.shape))piece.x=nx;if(dir==='ArrowUp'){let s=piece.shape[0].map((_,i)=>piece.shape.map(r=>r[i]).reverse());if(validPiece(piece.x,piece.y,s))piece.shape=s}if(dir==='ArrowDown')drop();dir=''}if(acc>Math.max(.17,.55-score/15000)){acc=0;drop()}}
else if(engine==='aim')return
else if(engine==='shooter'){p.x=clamp(p.x+(keys.has('ArrowLeft')?-280*dt:keys.has('ArrowRight')?280*dt:0),0,W-p.w);if(keys.has(' ')&&acc>.15){acc=0;for(let offset of boost>t?[-24,0,24]:[0])bullets.push({x:p.x+16+offset,y:p.y,w:4,h:12})}if(random()<dt*(1.2+Math.min(t/40,2)))objects.push({x:rand(15,W-45),y:-25,w:30,h:28});bullets.forEach(b=>b.y-=440*dt);for(const o of objects){o.y+=(90+Math.min(t*1.5,90))*dt;if(hit(p,o)||o.y>H){o.dead=true;hurt();if(over)return;}for(const b of bullets)if(!o.dead&&!b.dead&&hit(o,b)){o.dead=b.dead=true;score+=10;ping(300);bump(o.x+15,o.y+14,B,14)}}objects=objects.filter(o=>!o.dead);bullets=bullets.filter(b=>!b.dead&&b.y>0)}
else if(engine==='runner'){p.y=Math.min(ground-p.h,p.y+jump*dt);jump+=850*dt;if(p.y>=ground-p.h)jump=jumps=0;if(acc>Math.max(.7,1.35-t/90)){acc=0;objects.push({x:W,y:ground-28,w:rand(22,56),h:28})}for(let o of objects){o.x-=(220+Math.min(t*3,130))*dt;if(hit(p,o)){o.dead=true;hurt();if(over)return;}if(o.x+o.w<0&&!o.dead){o.dead=true;score+=10;burst(75,ground,A,6)}}objects=objects.filter(o=>!o.dead)}
else if(engine==='breakout'){p.w=t<boost?155:100;p.x=clamp(p.x+(keys.has('ArrowLeft')?-340*dt:keys.has('ArrowRight')?340*dt:0),0,W-p.w);ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;if(ball.y<8){ball.vy*=-1;ball.y=clamp(ball.y,8,H-8)}if((ball.x<8||ball.x>W-8)){ball.vx*=-1;ball.x=clamp(ball.x,8,W-8)}let b={x:ball.x-6,y:ball.y-6,w:12,h:12};if(hit(p,b)&&ball.vy>0){ping();{ball.vy=-Math.abs(ball.vy);ball.vx=clamp((ball.x-(p.x+p.w/2))*5,-310,310);if(Math.abs(ball.vx)<50)ball.vx=50;}score+=10;burst(ball.x,ball.y,A,8)}if(ball.y>H){if(--life===0)return finish();Object.assign(ball,{x:p.x+p.w/2,y:335,vx:150,vy:-200})}{let i=bricks.findIndex(o=>hit(o,b));if(i>=0){let br=bricks.splice(i,1)[0];ball.vy*=-1;if(br.x===288){boost=t+8;announce("WIDE PADDLE")}ping(820);score+=20;burst(br.x+29,br.y+8,br.col)}if(!bricks.length){stage++;announce('WALL '+stage);ball.y=240;ball.vy=-Math.min(350,180+stage*20);for(let y=0;y<6;y++)for(let x=0;x<9;x++)if((x+y+stage)%5)bricks.push({x:28+x*65,y:55+y*23,w:58,h:17,col:tiles[(stage+y)%5]})}}}
else if(engine==='drift'){if(dir==='ArrowLeft')lane=Math.max(0,lane-1);if(dir==='ArrowRight')lane=Math.min(2,lane+1);dir='';roadX+=(200+120*lane-roadX)*Math.min(1,dt*12);if(acc>Math.max(.55,1.15-t/80)){acc=0;objects.push({x:200+120*Math.floor(rand(0,3)),y:-50,col:pick([B,'#9eafff','#76e9b5'])})}for(const o of objects){o.y+=(160+Math.min(t*3,140))*dt;if(Math.abs(o.x-roadX)<28&&Math.abs(o.y-320)<43){o.dead=true;if(boost<=t)hurt();if(over)return;}if(o.y>440&&!o.dead){o.dead=true;score+=10;burst(roadX,340,A,8)}}objects=objects.filter(o=>!o.dead)}
else if(engine==='meteor'){p.x=clamp(p.x+((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*250*dt,0,W-p.w);p.y=clamp(p.y+((keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0))*250*dt,45,H-p.h);if(acc>Math.max(.22,.75-t/75)){acc=0;let r=rand(13,26);objects.push({x:rand(r,W-r),y:-r,r,v:rand(100,175)+Math.min(t*2,100),spin:rand(-2,2)})}for(const o of objects){o.y+=o.v*dt;if(Math.hypot(p.x+13-o.x,p.y+13-o.y)<o.r+10){o.dead=true;hurt();if(over)return;}if(!o.dead&&o.y-o.r>H&&!o.dead){o.dead=true;score+=10;}}objects=objects.filter(o=>!o.dead)}
}
function ambience(){
 const time=reduced?0:t;
 if(engine==='pong')return;
 if(engine==='snake'){
  for(let k=0;k<2;k++){
   let color=k?'#ff5897':'#34ffbb';
   glow(k*640,225,274,color+'35');
   for(let n=0;n<9;n++){
    let x=k?640-n*20:n*20,y=50+(n*81+time*30)%340;
    line(x,y,x,y+40,color+'40',1);circle(x,y,1.7,color+'a8')
   }
  }
  for(let food of orbs){const [x,y]=foodPoint(food);
   c.save();c.translate(x*20+10,y*20+10);c.rotate(time*1.5);
   for(let i=0;i<4;i++){c.rotate(Math.PI/2);poly([-3,14,0,10,3,14],'#ffdf9f')}
   c.restore()
  }
 }else if(engine==='runner'){
  for(let i=0;i<4;i++){
   let x=720-(time*36+i*175)%850,y=70+20*Math.sin(i*10+time);
   line(x,y,x+97,y,'#ffd99955',1);poly([x-8,y,x+10,y-4,x+14,y+2],'#331941');circle(x+12,y,1.7,'#ffac75')
  }
  for(let i=0;i<10;i++){
   let x=680-(time*280+79*i)%790;line(x,345,x-30,391,'#59ffff38',5)
  }
  glow(p.x+15,332,28,'#ff987466')
  for(let j=0;j<3;j++){
   for(let i=0;i<13;i++){let y=p.y+15+j*3;line(p.x-i*5,y+Math.sin(time*14+i*.4)*i*.5,p.x-i*5-5,y+Math.sin(time*14+(i+1)*.4)*(i+1)*.5,'#ff7669aa',4-j)}
  }
 }else if(engine==='2048'||engine==='blocks'){
  const x=engine==='2048'?140:211,y=engine==='2048'?32:19;
  for(let side of [0,1]){
   let a=side?(engine==='2048'?500:419):x,dir=side?1:-1;
   line(a,y,a,y+358,A+'80',1.5);
   for(let j=0;j<6;j++){
    let yy=y+10+j*64,b=a+dir*(20+j%3*17);
    line(a,yy,b,yy,B+'44',2);line(b,yy,b+dir*16,yy+16,B+'55',2);
    ring(b+dir*16,yy+16,4,B+'88');circle(b+dir*16,yy+16,2,Math.floor(time*3)%6===j?'white':A+'60')
   }
  }
 }else if(engine==='aim'){
  for(let i=0;i<4;i++){
   c.save();c.translate(aim.x,aim.y);c.rotate(i*Math.PI/2+time);
   line(30,0,44,0,'#73fff5',2);line(44,-4,44,4,'#73fff5');c.restore()
  }
  for(let i=0;i<30;i++)box(37+i*19,380,14,4,1,i<30-t?A:'#284055')
 }else if(engine==='drift'){
  for(let x of [40,550])for(let i=0;i<3;i++){
   let y=(time*190+170*i)%510-93;
   box(x,y,53,76,5,'#100d21');line(x,y,x,y+76,B,3);line(x+53,y,x+53,y+76,A,3);
   for(let j=0;j<3;j++)poly([x+8,y+24+j*18,x+26,y+8+j*18,x+44,y+24+j*18,x+26,y+16+j*18],j%2?B:A)
  }
 }else{
  for(let i=0;i<5;i++){
   let x=680-(time*76+157*i)%830,y=(time*45+87*i)%450;
   line(x,y,x+74,y-44,gradient(x,y,x+74,y-44,A+'92',A+'00'),1.6);circle(x,y,1.8,'#ffffffc0')
  }
  for(let i=0;i<3;i++){
   let x=(time*6+i*275)%825-100;
   glow(x,264+55*Math.sin(time*.4+i),137,(i%2?A:B)+'21')
  }
  if(engine==='meteor')for(let o of objects){
   let x=o.x,y=o.y,r=o.r;
   poly([x-r*.75,y,x+3,y-r*3.6,x+r*.75,y],gradient(x,y,x,y-r*3.6,'#ff814bbb','#ff711100'))
  }
  if(engine==='shooter'||engine==='meteor'){
   let x=p.x+p.w/2,y=p.y+p.h;
   for(let d of [-1,1])poly([x+d*9-4,y,x+d*9,y+23+6*Math.sin(time*30),x+d*9+4,y],gradient(x,y,x,y+29,'#faffff',A+'00'))
  }
  if(engine==='breakout'){
   glow(p.x+p.w/2,p.y,70,A+'54');
   for(let x of [p.x,p.x+p.w]){glow(x,p.y,21,B+'aa');box(x-4,p.y-4,8,20,3,B)}
   glow(ball.x,ball.y,22,'#ffffff90')
  }
 }
}

function draw(){backdrop();ambience();under();c.save();if(shake>0)c.translate(cosmetic(-shake,shake),cosmetic(-shake,shake));
if(engine==='snake')paintArena();
else if(engine==='2048'){box(143,35,354,354,16,'#263348');grid.forEach((r,y)=>r.forEach((v,x)=>{let px=151+x*85,py=43+y*85;box(px,py,79,79,9,v?gradient(px,py,px+79,py+79,`hsl(${45-Math.log2(v)*4} 78% 77%)`,`hsl(${24-Math.log2(v)*3} 68% 61%)`):'#152235');if(v){line(px+8,py+3,px+71,py+3,'#ffffff88',2);box(px+5,py+72,69,6,3,'#77224450')}if(v)label(v,px+39.5,py+40,v>999?22:28,'#231a22','center',800)}));}
else if(engine==='blocks'){box(214,22,202,352,10,'#0a1021');for(let y=0;y<18;y++)for(let x=0;x<10;x++){let v=blockGrid[y][x];box(220+x*19,27+y*19,17,17,3,v||'#202d42');if(v)line(222+x*19,29+y*19,234+x*19,29+y*19,'#ffffff5a')}let gy=piece.y;while(validPiece(piece.x,gy+1,piece.shape))gy++;piece.shape.forEach((r,y)=>r.forEach((v,x)=>{if(v){box(220+(piece.x+x)*19,27+(gy+y)*19,17,17,3,'#ffffff22');box(220+(piece.x+x)*19,27+(piece.y+y)*19,17,17,3,gradient(0,27+(piece.y+y)*19,0,44+(piece.y+y)*19,"#ffffff",piece.col))}}));}
else if(engine==='aim'){glow(aim.x,aim.y,65,A+"55");ring(aim.x,aim.y,34+Math.sin(t*5)*3,A+'66',1);circle(aim.x,aim.y,25,A+'35');ring(aim.x,aim.y,25,A,3);ring(aim.x,aim.y,15,A,2);circle(aim.x,aim.y,6,B);if(opts.race){ring(pointer.x,pointer.y,13,'#06101c',5);ring(pointer.x,pointer.y,13,'white',2)}line(pointer.x-7,pointer.y,pointer.x+7,pointer.y,'#fff9');line(pointer.x,pointer.y-7,pointer.x,pointer.y+7,'#fff9');}
else if(engine==='shooter'){ship(p.x+18,p.y+12,A);glow(p.x+18,p.y+33,18,A+'44');bullets.forEach(b=>{glow(b.x+2,b.y,10,A+'44');box(b.x,b.y,b.w,b.h,2,A)});for(const o of objects){ring(o.x+15,o.y+14,17,B+"55");ship(o.x+15,o.y+14,B,Math.PI);}}
else if(engine==='runner'){glow(p.x+15,p.y+15,30,A+'44');box(p.x,p.y,30,30,7,gradient(p.x,p.y,p.x+30,p.y+30,'#fff4de',A));box(p.x+17,p.y+8,9,7,3,'#21314b');for(let j of [-1,1]){let x=p.x+15+j*Math.sin(t*19)*11;line(p.x+14,p.y+23,x,p.y+30,"#fff4dc",5)}for(let o of objects){box(o.x,o.y,o.w,o.h,4,gradient(o.x,o.y,o.x+o.w,o.y+o.h,B,'#623955'));for(let k=5;k<o.w-4;k+=10)line(o.x+k,o.y+12,o.x+k-4,o.y+23,"#331539",4);line(o.x+4,o.y+7,o.x+o.w-4,o.y+7,'#fff8',2)}}
else if(engine==='pong')drawRally();
else if(engine==='breakout'){bricks.forEach(b=>{box(b.x,b.y,b.w,b.h,5,gradient(b.x,b.y,b.x+b.w,b.y+b.h,b.col,'#52638e'));if(b.x===288)for(let n=8;n<55;n+=10)line(b.x+n,b.y+5,b.x+n-5,b.y+14,"#fff9",3);line(b.x+5,b.y+3,b.x+b.w-5,b.y+3,'#fff6')});box(p.x,p.y,p.w,p.h,6,A);orb(ball.x,ball.y,6,'#f0f4ff')}
else if(engine==='drift'){box(130,0,380,H,0,'#222b3d');line(139,0,139,H,A,3);line(501,0,501,H,A,3);for(let y=-70;y<H;y+=70){let yy=y+(t*170%70);for(let x of [260,380])line(x,yy,x,yy+34,'#d0d7e080',2);for(let x of [123,517])box(x,yy,7,28,2,B)}for(const o of objects)car(o.x,o.y,o.col);
 for(let x of [roadX-9,roadX+9]){glow(x,344,20,'#ff374bba');box(x-3,343,6,54,2,gradient(x,343,x,397,'#ff3459cc','#ff345900'))}
 for(let i=0;i<24;i++){let x=146+i*117%345,y=(i*83+t*233)%450;line(x,y,x,y+22,'#92c8ff19',2)}
 car(roadX,320,A)}
else if(engine==='meteor'){for(const o of objects){c.save();c.translate(o.x,o.y);c.rotate(t*o.spin);glow(0,0,o.r*2,B+'22');c.fillStyle=gradient(-o.r,-o.r,o.r,o.r,'#bcadc5','#4d4e73');c.beginPath();for(let i=0;i<9;i++){let a=i*TAU/9,r=o.r*(.83+.17*Math.sin(i*7));if(!i)c.moveTo(Math.cos(a)*r,Math.sin(a)*r);else c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();circle(-o.r*.25,-o.r*.15,o.r*.25,'#454561');circle(o.r*.35,o.r*.2,o.r*.18,'#443447');c.restore()}ship(p.x+13,p.y+13,A)}
for(const q of particles){c.globalAlpha=Math.min(1,q.life*2);circle(q.x,q.y,q.r,q.col)}c.globalAlpha=1;c.restore();detail();if(engine!=='snake'&&engine!=='pong')hud();}
function frame(now){if(over||disposed)return;let dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!paused){update(dt);if(over)return;particles=particles.filter(q=>q.life>0);for(let q of particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}shake=Math.max(0,shake-dt*18);flash=Math.max(0,flash-dt);draw()}frameId=requestAnimationFrame(frame)}
function press(k,on){
 if(k.length===1)k=k.toLowerCase();
 if(!on){keys.delete(k);return}
 if(paused||over)return;
 if(opts.race&&engine==='aim'&&k===' '&&on)tap=true;
 if(!keys.has(k))special(k);
 keys.add(k);dir=k
}
const keydown=e=>{if(e.target.matches?.('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey||e.key===' '&&e.target.closest?.('button,a'))return;if(info[engine][3].includes(e.key.length===1?e.key.toLowerCase():e.key)||engine==='runner'&&e.key==='ArrowUp'){e.preventDefault();if(!e.repeat||engine==="blocks"&&e.key!==" ")press(e.key,true)}};const keyup=e=>press(e.key,false);
const point=e=>{const r=canvas.getBoundingClientRect();pointer={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};const down=e=>{point(e);tap=true;canvas.focus({preventScroll:true});};const blur=()=>{keys.clear();dir='';};
if(opts.preview){if(engine==='snake'){
 orbs[0].trail=[[12,6],[11,6],[10,6]];orbs[1].trail=[[19,12],[20,12],[21,12]];orbs[2].trail=[[15,9],[14,9],[14,10]]
 }if(engine==='pong'){p.y=202;ai=89;ball.x=420;ball.y=139;trail=Array.from({length:14},(_,i)=>({x:420-i*9,y:139+i*5}))}t=4.2;score=0;if(engine==='2048')grid=[[2,4,8,0],[0,16,4,2],[0,0,8,32],[2,4,16,64]];if(engine==='blocks'){for(let y=15;y<18;y++)for(let x=0;x<10;x++)if((x+y)%5!==0)blockGrid[y][x]=tiles[(x+y)%5];piece={x:4,y:5,shape:shapes[2],col:A}}if(engine==='shooter'){objects=[{x:135,y:80,w:30,h:28},{x:420,y:146,w:30,h:28},{x:315,y:105,w:30,h:28}];bullets=[{x:316,y:220,w:4,h:12},{x:316,y:260,w:4,h:12}]}if(engine==='runner'){p.y=ground-90;objects=[{x:270,y:302,w:24,h:28},{x:525,y:302,w:24,h:28}]}if(engine==='drift')objects=[{x:200,y:115,col:B},{x:440,y:200,col:'#9eafff'}];if(engine==='meteor')objects=[{x:190,y:120,r:26,spin:1},{x:405,y:180,r:22,spin:2},{x:510,y:80,r:16,spin:1}];draw();return {destroy(){}}}
try{if(window.AudioContext){audio??=new AudioContext();audio.resume().catch(()=>{})}}catch{};if(opts.race){
 draw();
 return {canvas,control:press,clear(){blur();tap=false},get score(){return score},get done(){return over},
 advance(dt){if(over)return;update(dt);if(over)return;particles=particles.filter(q=>q.life>0);for(let q of particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}shake=Math.max(0,shake-dt*18);flash=Math.max(0,flash-dt);draw() }}
}
canvas.tabIndex=0;canvas.focus({preventScroll:true});window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);canvas.addEventListener('pointermove',point);canvas.addEventListener('pointerdown',down);draw();frameId=requestAnimationFrame(frame);
return {finish,togglePause(){if(over)return false;paused=!paused;blur();tap=false;if(paused)overlay('Paused','Resume when you’re ready.');else {canvas.focus({preventScroll:true});draw()}return paused},control:press,destroy(){disposed=true;cancelAnimationFrame(frameId);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);canvas.removeEventListener('pointermove',point);canvas.removeEventListener('pointerdown',down)}};
};})();