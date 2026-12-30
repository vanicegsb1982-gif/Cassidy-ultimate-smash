(() => {
"use strict";
const canvas=document.getElementById("arena"),ctx=canvas.getContext("2d");
const $=id=>document.getElementById(id), W=canvas.width,H=canvas.height;
const keys=Object.create(null), gravity=.62, floorY=445;
let running=false,ended=false,mode="cpu",frame=0,time=99,lastSecond=0,projectiles=[];
const loadFrames=(prefix,count)=>Array.from({length:count},(_,i)=>{const im=new Image();im.src=`assets/sakura/${prefix}-${String(i).padStart(2,"0")}.png`;return im;});
const art={
 idle:loadFrames("idle",24), punch:loadFrames("punch",6),
 hadouken:loadFrames("hadouken",21), walk:loadFrames("walk",12)
};
const fighters=[
 {name:"Sakura",kind:"sakura",x:255,y:280,w:58,h:82,vx:0,vy:0,damage:0,stocks:3,facing:1,ground:false,stun:0,attack:0,special:0,specialKind:"",hitDone:false,anim:0},
 {name:"Peter",kind:"peter",x:680,y:280,w:62,h:82,vx:0,vy:0,damage:0,stocks:3,facing:-1,ground:false,stun:0,attack:0,special:0,specialKind:"",hitDone:false,anim:0}
];
const platforms=[{x:0,y:floorY,w:W,h:95},{x:145,y:335,w:190,h:16},{x:625,y:335,w:190,h:16},{x:380,y:260,w:200,h:16}];

function reset(){
 Object.assign(fighters[0],{x:255,y:280,vx:0,vy:0,damage:0,stocks:3,stun:0,attack:0,special:0,specialKind:"",hitDone:false});
 Object.assign(fighters[1],{x:680,y:280,vx:0,vy:0,damage:0,stocks:3,stun:0,attack:0,special:0,specialKind:"",hitDone:false});
 projectiles=[];time=99;ended=false;running=true;lastSecond=frame;
 $("timer").textContent=time;$("overlay").classList.add("hidden");
}
function start(){mode=$("mode").value;reset();$("menu").classList.add("hidden");$("game").classList.remove("hidden");$("p2label").textContent=mode==="cpu"?"CPU":"JOGADOR 2";}
function back(){running=false;$("game").classList.add("hidden");$("menu").classList.remove("hidden");}
$("startBtn").onclick=start;$("backBtn").onclick=back;$("rematchBtn").onclick=reset;$("overlayMenuBtn").onclick=back;
$("mode").onchange=()=>{$("p2label").textContent=$("mode").value==="cpu"?"CPU":"JOGADOR 2";};
let sound=true;$("soundBtn").onclick=()=>{sound=!sound;$("soundBtn").textContent="Som: "+(sound?"ligado":"desligado");};

window.addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();keys[k]=true;
 if(["arrowup","arrowleft","arrowright"," "].includes(k))e.preventDefault();
 if(!running||ended||e.repeat)return;
 if(k==="f")normalAttack(fighters[0]);
 if(k==="1"&&keys.j)shoryuken();
 if(k==="2"&&keys.j)hadouken();
 if(mode==="local"){if(k==="k")normalAttack(fighters[1]);if(k==="l")peterSpecial();}
});
window.addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false;});

function normalAttack(p){
 if(p.stun||p.attack||p.special)return;
 p.attack=18;p.hitDone=false;p.anim=0;
}
function shoryuken(){
 const p=fighters[0];if(p.stun||p.special||p.attack)return;
 p.special=42;p.specialKind="shoryuken";p.hitDone=false;p.vy=-14;p.vx=p.facing*2.6;p.ground=false;
}
function hadouken(){
 const p=fighters[0];if(p.stun||p.special||p.attack)return;
 p.special=28;p.specialKind="hadouken";p.anim=0;
}
function peterSpecial(){
 const p=fighters[1];if(p.stun||p.special||p.attack)return;
 p.special=25;p.specialKind="belly";p.hitDone=false;
}
function hit(attacker,target,basePower,baseLaunch){
 const reach=attacker.kind==="peter"?78:76;
 const ax=attacker.x+attacker.w/2+attacker.facing*reach*.48;
 const bx=target.x+target.w/2;
 if(Math.abs(ax-bx)>reach||Math.abs((attacker.y+attacker.h/2)-(target.y+target.h/2))>105)return false;
 applyDamage(target,attacker.facing,basePower,baseLaunch);return true;
}
function applyDamage(target,direction,power,launch){
 target.damage+=power;
 // Smash-style knockback scales upward with accumulated percentage.
 const scale=1+target.damage/85;
 const force=launch*scale;
 target.vx=direction*force;target.vy=-Math.max(4,force*.58);
 target.stun=Math.min(48,Math.round(9+force*1.25));
 target.ground=false;
}
function updateFighter(p,idx,other){
 const left=idx===0?"a":"arrowleft",right=idx===0?"d":"arrowright",jump=idx===0?"w":"arrowup";
 if(p.stun>0)p.stun--;
 if(idx===1&&mode==="cpu"&&p.stun===0){
  const dx=(other.x-p.x);
  if(Math.abs(dx)>68){p.vx+=Math.sign(dx)*.46;p.facing=dx>0?1:-1;}
  else if(Math.random()<.025)normalAttack(p);
  if(p.ground&&Math.random()<.014)p.vy=-12;
  if(Math.abs(dx)<180&&Math.random()<.004)peterSpecial();
 }else if(p.stun===0){
  if(keys[left]){p.vx-=.68;p.facing=-1;}
  if(keys[right]){p.vx+=.68;p.facing=1;}
  if(keys[jump]&&p.ground){p.vy=-12.2;p.ground=false;}
 }
 p.vx=Math.max(-7.2,Math.min(7.2,p.vx*.84));
 p.x+=p.vx;p.y+=p.vy;p.vy+=gravity;p.ground=false;
 for(const pl of platforms){
  if(p.vy>=0&&p.x+p.w>pl.x&&p.x<pl.x+pl.w&&p.y+p.h>=pl.y&&p.y+p.h-p.vy<=pl.y+6){
   p.y=pl.y-p.h;p.vy=0;p.ground=true;
  }
 }
 if(p.attack>0){
  p.attack--;
  if(p.attack===10&&!p.hitDone){p.hitDone=true;hit(p,other,idx===0?7:9,idx===0?7.5:8.5);}
 }
 if(p.special>0){
  p.special--;
  if(p.specialKind==="shoryuken"){
   p.vy=Math.min(p.vy,-3.6);
   if(p.special===28&&!p.hitDone){p.hitDone=true;hit(p,other,16,12);}
  }else if(p.specialKind==="hadouken"&&p.special===20){
   projectiles.push({x:p.x+p.w/2+p.facing*35,y:p.y+35,vx:p.facing*9.5,life:85,owner:0});
  }else if(p.specialKind==="belly"&&p.special===12&&!p.hitDone){
   p.hitDone=true;hit(p,other,13,10);
  }
  if(p.special===0)p.specialKind="";
 }
 // Blast-zone KO: launch opponents off the arena, then respawn with retained damage.
 if(p.x< -115||p.x>W+55||p.y>H+100||p.y< -170){
  p.stocks--;
  if(p.stocks<=0){finish(idx===0?"PETER VENCEU!":"SAKURA VENCEU!");return;}
  p.x=idx===0?245:690;p.y=170;p.vx=0;p.vy=0;p.stun=35;
 }
}
function finish(message){ended=true;running=false;$("resultText").textContent=message;$("overlay").classList.remove("hidden");}
function drawBackground(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#222747");g.addColorStop(.58,"#4b416d");g.addColorStop(1,"#171a31");
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle="#ffffff12";for(let i=0;i<8;i++){ctx.beginPath();ctx.arc(80+i*125,95+(i%3)*25,35+(i%2)*18,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle="#171a30";ctx.beginPath();ctx.moveTo(0,400);for(let x=0;x<=W;x+=80)ctx.lineTo(x,330+Math.sin(x*.02)*22);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
}
function drawPlatforms(){platforms.forEach((p,i)=>{ctx.fillStyle=i===0?"#252b46":"#343b61";ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle=i===0?"#64d7cb":"#f47aa8";ctx.fillRect(p.x,p.y,p.w,6);ctx.fillStyle="#ffffff18";for(let x=p.x+12;x<p.x+p.w-8;x+=28)ctx.fillRect(x,p.y+10,13,3);});}
function drawSakura(p){
 let list=art.idle,idx=0,scale=1,ox=-40,oy=-8,dw=80,dh=95;
 if(p.specialKind==="hadouken"&&p.special>0){list=art.hadouken;idx=Math.min(list.length-1,Math.floor((28-p.special)/1.35));scale=.72;ox=-74;oy=-15;dw=148;dh=90;}
 else if(p.attack>0||p.specialKind==="shoryuken"&&p.special>0){list=art.punch;idx=Math.min(list.length-1,Math.floor((18-Math.min(18,p.attack||p.special))/3));scale=.85;ox=-58;oy=-7;dw=116;dh=85;}
 else if(!p.ground){list=art.punch;idx=2;scale=.82;ox=-55;oy=-5;dw=110;dh=86;}
 else if(Math.abs(p.vx)>1.1){list=art.idle;idx=Math.floor(frame/4)%list.length;ox=-40;oy=7+(Math.floor(frame/5)%2?-3:2);dw=80;dh=95;}
 else {idx=Math.floor(frame/8)%list.length;}
 const im=list[idx];
 ctx.save();ctx.translate(p.x+p.w/2,p.y);if(p.facing<0)ctx.scale(-1,1);
 ctx.globalAlpha=p.stun>0&&Math.floor(frame/3)%2===0?.5:1;
 ctx.imageSmoothingEnabled=false;
 if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,ox,oy,dw,dh);
 else {ctx.fillStyle="#ed4b8b";ctx.fillRect(-20,8,40,65);}
 ctx.imageSmoothingEnabled=true;
 if(p.specialKind==="shoryuken"&&p.special>0){ctx.strokeStyle="#ffe78a";ctx.lineWidth=6;ctx.beginPath();ctx.arc(0,38,50,-1.4,1.2);ctx.stroke();}
 ctx.restore();
}
function drawPeter(p){
 ctx.save();ctx.translate(p.x+p.w/2,p.y);if(p.facing<0)ctx.scale(-1,1);
 ctx.globalAlpha=p.stun>0&&Math.floor(frame/3)%2===0?.5:1;
 ctx.fillStyle="#0005";ctx.beginPath();ctx.ellipse(0,87,38,7,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#4d715e";ctx.fillRect(-21,58,18,20);ctx.fillRect(5,58,18,20);
 ctx.fillStyle="#514b48";ctx.fillRect(-25,74,24,9);ctx.fillRect(3,74,24,9);
 ctx.fillStyle="#e6e2d7";ctx.beginPath();ctx.ellipse(0,48,33,30,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#477b5b";ctx.fillRect(-31,54,62,10);
 ctx.fillStyle="#c83f54";ctx.beginPath();ctx.moveTo(-6,26);ctx.lineTo(6,26);ctx.lineTo(8,58);ctx.lineTo(0,65);ctx.lineTo(-8,58);ctx.fill();
 ctx.fillStyle="#f0c59e";ctx.beginPath();ctx.ellipse(0,13,29,25,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#d9d6cc";ctx.beginPath();ctx.ellipse(-1,-9,23,7,0,Math.PI,Math.PI*2);ctx.fill();
 ctx.fillStyle="#222";ctx.beginPath();ctx.arc(-10,10,3,0,Math.PI*2);ctx.arc(10,10,3,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle="#9e584c";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,20,9,.2,Math.PI-.2);ctx.stroke();
 ctx.fillStyle="#f0c59e";ctx.beginPath();ctx.arc(32,43,12,0,Math.PI*2);ctx.arc(-32,43,12,0,Math.PI*2);ctx.fill();
 if(p.specialKind==="belly"){ctx.strokeStyle="#9afaff";ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,45,47,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}
function drawProjectiles(){
 for(const q of projectiles){
  const grd=ctx.createRadialGradient(q.x-5,q.y-5,2,q.x,q.y,20);grd.addColorStop(0,"#fff");grd.addColorStop(.3,"#a9faff");grd.addColorStop(1,"#2695ff");
  ctx.fillStyle=grd;ctx.shadowColor="#69eaff";ctx.shadowBlur=22;ctx.beginPath();ctx.arc(q.x,q.y,17,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle="#eaffff";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(q.x-q.vx*.8,q.y);ctx.lineTo(q.x-q.vx*2.4,q.y);ctx.stroke();
 }
}
function tick(){
 requestAnimationFrame(tick);if(!running)return;frame++;
 drawBackground();drawPlatforms();
 updateFighter(fighters[0],0,fighters[1]);updateFighter(fighters[1],1,fighters[0]);
 projectiles=projectiles.filter(q=>q.life-->0&&q.x>-30&&q.x<W+30);
 projectiles.forEach(q=>{q.x+=q.vx;const target=fighters[1-q.owner];if(Math.abs(q.x-(target.x+target.w/2))<32&&Math.abs(q.y-(target.y+38))<48){applyDamage(target,Math.sign(q.vx),14,10);q.life=0;}});
 drawProjectiles();fighters.forEach(p=>p.kind==="sakura"?drawSakura(p):drawPeter(p));
 ctx.fillStyle="#ffffffb0";ctx.font="700 13px Inter";ctx.fillText("SKYLINE STADIUM",24,30);
 $("p1damage").textContent=Math.floor(fighters[0].damage)+"%  ×"+fighters[0].stocks;
 $("p2damage").textContent=Math.floor(fighters[1].damage)+"%  ×"+fighters[1].stocks;
 if(frame-lastSecond>=60){time--;lastSecond=frame;$("timer").textContent=time;if(time<=0)finish(fighters[0].damage<=fighters[1].damage?"SAKURA VENCEU!":"PETER VENCEU!");}
}
tick();
})();