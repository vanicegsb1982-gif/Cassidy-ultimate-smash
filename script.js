(() => {
const canvas=document.getElementById('arena'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const W=canvas.width,H=canvas.height,keys={};
let running=false,ended=false,frame=0,time=99,lastSecond=0,sound=true,mode='cpu';
const floorY=445,gravity=.58;
const fighters=[
 {name:'Sakura',x:270,y:300,vx:0,vy:0,w:48,h:78,damage:0,facing:1,color:'#ed4b8b',accent:'#fff1f6',ground:false,attack:0,special:0,stun:0,stocks:3,kind:'sakura'},
 {name:'Peter',x:680,y:300,vx:0,vy:0,w:62,h:82,damage:0,facing:-1,color:'#56c9d0',accent:'#e9e5d9',ground:false,attack:0,special:0,stun:0,stocks:3,kind:'peter'}
];
const platforms=[{x:0,y:floorY,w:W,h:95},{x:155,y:330,w:190,h:17},{x:615,y:330,w:190,h:17},{x:380,y:255,w:200,h:17}];
function reset(){Object.assign(fighters[0],{x:270,y:290,vx:0,vy:0,damage:0,stocks:3,stun:0,attack:0,special:0});Object.assign(fighters[1],{x:680,y:290,vx:0,vy:0,damage:0,stocks:3,stun:0,attack:0,special:0});time=99;ended=false;running=true;$('overlay').classList.add('hidden');$('timer').textContent=time;lastSecond=frame;}
function start(){mode=$('mode').value;reset();$('menu').classList.add('hidden');$('game').classList.remove('hidden');$('p2label').textContent=mode==='cpu'?'CPU':'JOGADOR 2';}
function back(){running=false;$('game').classList.add('hidden');$('menu').classList.remove('hidden');}
$('startBtn').onclick=start;$('backBtn').onclick=back;$('rematchBtn').onclick=reset;$('overlayMenuBtn').onclick=back;
$('mode').onchange=()=>{mode=$('mode').value;$('p2label').textContent=mode==='cpu'?'CPU':'JOGADOR 2';};
$('soundBtn').onclick=()=>{sound=!sound;$('soundBtn').textContent='Som: '+(sound?'ligado':'desligado');};
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(['arrowup','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(!running||ended)return;
 if(k==='f')attack(fighters[0],false);if(k==='g')attack(fighters[0],true);
 if(mode==='local'){if(k==='k')attack(fighters[1],false);if(k==='l')attack(fighters[1],true);}
});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function attack(p,special){if(p.stun>0||p.attack>0||p.special>0)return;if(special){p.special=30;p.vx=p.facing*5;p.vy=-2;}else p.attack=17;}
function hit(a,b,power,launch){const reach=a.kind==='peter'?76:68;const ax=a.x+a.w/2+a.facing*reach*.45, bx=b.x+b.w/2;
 if(Math.abs(ax-bx)<reach&&Math.abs((a.y+a.h/2)-(b.y+b.h/2))<95){b.damage+=power;b.vx=a.facing*(launch+b.damage*.055);b.vy=-5-b.damage*.025;b.stun=15;return true;}return false;}
function updateFighter(p,idx,other){
 const left=idx===0?'a':'arrowleft',right=idx===0?'d':'arrowright',jump=idx===0?'w':'arrowup';
 if(p.stun>0)p.stun--;
 if(idx===1&&mode==='cpu'&&p.stun===0){const dx=(fighters[0].x-p.x);if(Math.abs(dx)>70)p.vx+=Math.sign(dx)*.42;else if(Math.random()<.025)attack(p,Math.random()<.3);if(p.ground&&Math.random()<.012)p.vy=-11;}
 else if(p.stun===0){if(keys[left])p.vx-=.7;if(keys[right])p.vx+=.7;if(keys[jump]&&p.ground){p.vy=-12.5;p.ground=false;}}
 p.vx*=.84;p.vx=Math.max(-7,Math.min(7,p.vx));p.x+=p.vx;p.y+=p.vy;p.vy+=gravity;p.ground=false;
 for(const pl of platforms){if(p.vy>=0&&p.x+p.w>pl.x&&p.x<pl.x+pl.w&&p.y+p.h>=pl.y&&p.y+p.h-p.vy<=pl.y+5){p.y=pl.y-p.h;p.vy=0;p.ground=true;}}
 if(p.x< -100||p.x>W+40||p.y>H+80){p.stocks--;if(p.stocks<=0){finish(idx===0?'PETER VENCEU!':'SAKURA VENCEU!');}p.x=idx===0?260:700;p.y=190;p.vx=0;p.vy=0;p.damage=Math.max(0,p.damage-20);}
 if(p.attack>0){p.attack--;if(p.attack===10)hit(p,other,idx===0?6:9,idx===0?5:7);}
 if(p.special>0){p.special--;if(p.special===22){if(hit(p,other,idx===0?13:15,10)){}else if(idx===0){projectiles.push({x:p.x+p.w/2+p.facing*30,y:p.y+32,vx:p.facing*9,life:55,owner:idx});}}}
}
let projectiles=[];
function finish(msg){ended=true;running=false;$('resultText').textContent=msg;$('overlay').classList.remove('hidden');}
function drawBackground(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#222747');g.addColorStop(.6,'#4b416d');g.addColorStop(1,'#171a31');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#ffffff12';for(let i=0;i<8;i++){ctx.beginPath();ctx.arc(80+i*125,95+(i%3)*25,35+(i%2)*18,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='#171a30';ctx.beginPath();ctx.moveTo(0,400);for(let x=0;x<=W;x+=80)ctx.lineTo(x,330+Math.sin(x*.02)*22);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
}
function drawPlatforms(){platforms.forEach((p,i)=>{ctx.fillStyle=i===0?'#252b46':'#343b61';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle=i===0?'#64d7cb':'#f47aa8';ctx.fillRect(p.x,p.y,p.w,6);ctx.fillStyle='#ffffff18';for(let x=p.x+12;x<p.x+p.w-8;x+=28)ctx.fillRect(x,p.y+10,13,3);});}
function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function drawFighter(p){const x=p.x,y=p.y,c=p.color;ctx.save();ctx.translate(x+p.w/2,y);if(p.facing<0)ctx.scale(-1,1);
 // shadow
 ctx.globalAlpha=.22;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(0,p.h+4,p.w*.65,7,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 if(p.kind==='sakura'){
   // legs and sneakers
   rounded(-18,52,14,25,5,'#27304b');rounded(3,52,14,25,5,'#27304b');rounded(-22,72,22,9,4,'#fff');rounded(1,72,22,9,4,'#fff');
   rounded(-20,28,40,34,8,'#fff');ctx.fillStyle='#e94a82';ctx.fillRect(-20,43,40,8);
   // scarf
   ctx.fillStyle='#e94a82';ctx.beginPath();ctx.moveTo(8,28);ctx.lineTo(37,37);ctx.lineTo(17,44);ctx.fill();
   // head
   ctx.fillStyle='#f0bd98';ctx.beginPath();ctx.arc(0,17,17,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#30213a';ctx.beginPath();ctx.arc(-2,9,19,Math.PI,Math.PI*2);ctx.lineTo(18,23);ctx.lineTo(9,16);ctx.lineTo(-3,21);ctx.lineTo(-18,30);ctx.closePath();ctx.fill();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-12,0,7,0,Math.PI*2);ctx.arc(12,0,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e94a82';ctx.fillRect(-19,-5,12,7);ctx.fillRect(8,-5,12,7);
   // gloves
   rounded(15,34,18,15,7,'#fff');rounded(-32,35,18,15,7,'#fff');
 }else{
   // legs
   rounded(-22,58,18,19,6,'#4d715e');rounded(5,58,18,19,6,'#4d715e');rounded(-24,73,23,8,4,'#514b48');rounded(3,73,23,8,4,'#514b48');
   // broad body
   ctx.fillStyle='#e6e2d7';ctx.beginPath();ctx.ellipse(0,46,31,26,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#477b5b';ctx.fillRect(-30,53,60,9);
   // tie
   ctx.fillStyle='#c83f54';ctx.beginPath();ctx.moveTo(-5,27);ctx.lineTo(5,27);ctx.lineTo(8,57);ctx.lineTo(0,64);ctx.lineTo(-8,57);ctx.fill();
   // head and hair
   ctx.fillStyle='#f0c59e';ctx.beginPath();ctx.ellipse(0,12,29,25,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d9d6cc';ctx.beginPath();ctx.ellipse(-1,-10,23,7,0,Math.PI,Math.PI*2);ctx.fill();
   ctx.fillStyle='#222';ctx.beginPath();ctx.arc(-10,9,3,0,Math.PI*2);ctx.arc(10,9,3,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#9e584c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,19,9,.2,Math.PI-.2);ctx.stroke();
   rounded(19,35,20,18,9,'#f0c59e');rounded(-37,35,20,18,9,'#f0c59e');
 }
 if(p.attack>0||p.special>0){ctx.strokeStyle=p.kind==='sakura'?'#fff2a6':'#9afaff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(22,38,32,-.9,.9);ctx.stroke();}
 if(p.special>0){ctx.globalAlpha=.5;ctx.fillStyle=p.kind==='sakura'?'#ff79ad':'#7ff7ff';ctx.beginPath();ctx.arc(0,38,48,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}
function drawProjectiles(){projectiles.forEach(q=>{ctx.fillStyle='#ff8fbd';ctx.shadowColor='#ff8fbd';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(q.x,q.y,13,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});}
function tick(){requestAnimationFrame(tick);if(!running)return;frame++;drawBackground();drawPlatforms();
 updateFighter(fighters[0],0,fighters[1]);updateFighter(fighters[1],1,fighters[0]);
 projectiles=projectiles.filter(q=>q.life-->0&&q.x>-20&&q.x<W+20);projectiles.forEach(q=>{q.x+=q.vx;const target=fighters[1-q.owner];if(Math.abs(q.x-(target.x+target.w/2))<27&&Math.abs(q.y-(target.y+35))<38){target.damage+=12;target.vx=Math.sign(q.vx)*12;target.vy=-8;target.stun=18;q.life=0;}});
 drawProjectiles();fighters.forEach(drawFighter);
 // UI on stage
 ctx.fillStyle='#ffffffb0';ctx.font='700 13px Inter';ctx.fillText('SKYLINE STADIUM',24,30);
 $('p1damage').textContent=Math.floor(fighters[0].damage)+'%  ×'+fighters[0].stocks;$('p2damage').textContent=Math.floor(fighters[1].damage)+'%  ×'+fighters[1].stocks;
 if(frame-lastSecond>=60){time--;lastSecond=frame;$('timer').textContent=time;if(time<=0)finish(fighters[0].damage<=fighters[1].damage?'SAKURA VENCEU!':'PETER VENCEU!');}
}
tick();
})();