'use strict';
// ---------- effects ----------
// ---------- effects ----------
function splat(x,y,n,vx,cols){for(let i=0;i<n&&parts.length<500;i++){const c=cols?cols[i%cols.length]:(Math.random()<0.45?'#5f7d26':'#7a1410');parts.push({x,y,vx:(Math.random()-0.5)*260+vx*0.35,vy:Math.random()*320+60,life:1.2+Math.random()*1.5,s:2+Math.random()*4,c,st:0});}}
function puff(x,y,c,vx,vy,s,life){if(parts.length<500)parts.push({x,y,vx,vy,life,s,c,st:2,max:life});}
function popText(t,x,y,c){texts.push({t,x,y,life:1.1,c:c||'#ffd86b'});}
let amb=[],lastCamX=0;
function newAmb(t,init){return{x:Math.random()*W,y:init?Math.random()*H:(t==='ember'?H+10:-10),s:Math.random()};}
function initAmb(st){amb=[];const n=st.amb==='rain'?120:60;for(let i=0;i<n;i++)amb.push(newAmb(st.amb,true));}

function carVel(){const A=car.A,B=car.B;return[((A.x-A.px)+(B.x-B.px))/2/PH,((A.y-A.py)+(B.y-B.py))/2/PH];}
function hitZombies(){
 const v=S.v,A=car.A,B=car.B,mx=(A.x+B.x)/2,my=(A.y+B.y)/2,dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1;
 const cx=mx-dy/L*v.ch,cy=my+dx/L*v.ch;const [vx,vy]=carVel();const sp=Math.hypot(vx,vy);
 for(const z of zombies){
  if(z.st!==0||Math.abs(z.x-cx)>v.len)continue;
  const crate=z.ty==='crate',zt=z.y+(crate?26:z.fat?56:46);if(cy-v.hh>zt||cy+v.hh<z.y)continue;
  z.st=1;const dir=vx>=0?1:-1;
  z.vx=vx*1.05+dir*(40+Math.random()*90);z.vy=220+Math.random()*180+Math.abs(vx)*0.35;z.rv=(Math.random()*8+6)*(Math.random()<.5?-1:1);
  let k=S.slow*(crate?0.35:z.fat?1.7:1);if(sp<80)k=Math.min(0.9,k*2);k=Math.max(0.02,k);
  for(const w of [A,B]){w.px=w.x-(w.x-w.px)*(1-k);w.py=w.y-(w.y-w.py)*(1-k*0.5);}
  if(crate){game.cash+=5;popText('+5 $',z.x,z.y+50);splat(z.x,z.y+14,14,vx,['#9a6a34','#5a3a1a','#c49050']);sfxWood();cam.sh=Math.min(16,cam.sh+3);}
  else{game.kills++;const c=z.fat?20:z.ty==='run'?15:10;game.cash+=c;popText('+'+c+' $',z.x,z.y+70);
   splat(z.x,z.y+30,z.fat?30:18,vx);sfxHit(z.fat);cam.sh=Math.min(16,cam.sh+5+(z.fat?4:0));}
 }
}

// ---------- update ----------
function update(dt){
 const A=car.A,B=car.B,mx=(A.x+B.x)/2,my=(A.y+B.y)/2,v=S.v,st=STAGES[game.si],t=performance.now()/1000;
 hitZombies();
 const [vx,vy]=carVel(),sp=Math.hypot(vx,vy);audioFrame(sp);
 const camL=cam.x-300,camR=cam.x+W/zoom+500;
 for(const z of zombies){
  if(z.x<camL||z.x>camR)continue;
  if(z.st===0){if(z.sp){const d=z.x-mx;if(d>0&&d<(z.ty==='run'?1100:750))z.x-=z.sp*dt;z.ph+=dt*(3+z.sp*0.12);z.y=getH(z.x);}}
  else if(z.st===1){z.vy-=GRAV*dt;z.x+=z.vx*dt;z.y+=z.vy*dt;z.rot+=z.rv*dt;const h=getH(z.x);
   if(z.y<h&&z.vy<0){z.y=h;if(z.vy<-220){z.vy*=-0.3;z.vx*=0.55;z.rv*=0.5;if(z.ty!=='crate')splat(z.x,h+5,6,0);}else{z.st=2;z.t=0;z.rot=z.ty==='crate'?0:(z.rv>0?Math.PI/2:-Math.PI/2);}}}
  else{z.t+=dt;z.y=getH(z.x);}
 }
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue;}
  if(p.st===0){p.vy-=GRAV*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const h=getH(p.x);if(p.y<h){p.y=h+1;p.st=1;p.life+=2;}}
  else if(p.st===2){p.x+=p.vx*dt;p.y+=p.vy*dt;p.s*=1+dt*1.5;}}
 for(let i=texts.length-1;i>=0;i--){const q=texts[i];q.life-=dt;q.y+=60*dt;if(q.life<=0)texts.splice(i,1);}
 // ambient particles (screen space, follow the camera)
 const dcx=(cam.x-lastCamX)*zoom;lastCamX=cam.x;
 for(const p of amb){
  if(st.amb==='rain'){p.x+=-dcx-240*dt;p.y+=950*dt;}
  else if(st.amb==='ember'){p.x+=-dcx*0.9+Math.sin(t*2+p.s*10)*25*dt;p.y-=(30+p.s*60)*dt;}
  else if(st.amb==='ash'){p.x+=-dcx*0.9-15*dt+Math.sin(t+p.s*8)*8*dt;p.y+=(18+p.s*22)*dt;}
  else{p.x+=-dcx*0.9-10*dt;p.y+=Math.sin(t+p.s*9)*8*dt;}
  if(p.x<-30)p.x+=W+60;if(p.x>W+30)p.x-=W+60;
  if(st.amb==='ember'){if(p.y<-20){p.y=H+10;p.x=Math.random()*W;}}else if(p.y>H+20){p.y=-10;p.x=Math.random()*W;}
 }
 if(st.amb==='rain'&&Math.random()<0.0025)game.flash=1;game.flash*=Math.pow(0.03,dt);
 // exhaust & nitro
 const ang=Math.atan2(B.y-A.y,B.x-A.x),ca=Math.cos(ang),sa=Math.sin(ang);
 const wx=(lx,ly)=>mx+ca*lx+sa*ly,wy=(lx,ly)=>my+sa*lx-ca*ly;
 if(game.thr&&Math.random()<0.5)puff(wx(-v.len-4,-11),wy(-v.len-4,-11),'rgba(90,90,90,0.5)',-ca*60+(Math.random()-.5)*30,20+Math.random()*30,4,0.6);
 if(game.nitroOn){for(let k=0;k<3;k++){puff(wx(v.nz[0],v.nz[1]),wy(v.nz[0],v.nz[1]),Math.random()<.5?'#ffcf4a':'#ff6a2a',-ca*(300+Math.random()*200)+vx*0.5,-sa*(300+Math.random()*200)+vy*0.5,4+Math.random()*3,0.25);}}
 if(game.thr&&A.g&&sp>60&&Math.random()<0.6)puff(A.x,A.y-R+2,st.top,-vx*0.2+(Math.random()-.5)*40,40+Math.random()*60,3,0.5);
 // camera
 const tx=mx-(W*0.32)/zoom+Math.max(-80,Math.min(200,vx*0.25)),ty=my-(H*0.42)/zoom;
 cam.x+=(tx-cam.x)*Math.min(1,dt*3.5);cam.y+=(ty-cam.y)*Math.min(1,dt*4);cam.sh*=Math.pow(0.02,dt);
 if(game.over)return;
 game.dist=Math.max(game.dist,(mx-START)/PXM);
 const goal=st.goal;
 if(game.dist>=goal){endRun(true,'Zone sûre atteinte !');return;}
 if(car.roof){game.flip+=dt;if(game.flip>1.3){endRun(false,'Sur le toit !');return;}}else game.flip=0;
 if(game.dist>game.pd+1){game.pd=game.dist;game.pt=0;}else game.pt+=dt;
 if(game.fuel<=0&&game.pt>3){endRun(false,'Panne sèche !');return;}
 if(game.pt>9){endRun(false,'Bloqué !');return;}
 $('garBtn').classList.toggle('hidden',!(game.fuel<=0||game.pt>2.5||car.roof));
 $('fuelFill').style.width=(game.fuel/S.fuel*100)+'%';
 $('nitroFill').style.width=(S.nitro?game.nitro/S.nitro*100:0)+'%';
 const pr=Math.min(1,game.dist/goal)*100;$('progFill').style.width=pr+'%';$('progCar').style.left=pr+'%';
 $('distLbl').textContent=Math.floor(game.dist)+' m / '+goal+' m';
 $('cashLbl').textContent=(Math.floor(game.dist)+game.cash)+' $';$('killLbl').textContent='🧟 '+game.kills;
}

function endRun(win,title){
 if(game.over)return;game.over=true;
 const si=game.si,d=Math.floor(Math.min(game.dist,STAGES[si].goal));
 const rec=d>save.best[si];if(rec)save.best[si]=d;
 let bonus=0;
 const before=completed();
 if(win){bonus=600*(si+1);if(save.stage===si&&si<STAGES.length-1)save.stage=si+1;if(si===STAGES.length-1)save.done=true;selStage=save.stage;}
 const newCars=CARS.filter(v=>v.unlock>before&&v.unlock<=completed());
 const total=d+game.cash+bonus;save.money+=total;persist();
 let rows=`<tr><td>Distance</td><td>${d} m → ${d} $</td></tr><tr><td>Zombies écrasés</td><td>${game.kills}</td></tr><tr><td>Butin (zombies + caisses)</td><td>${game.cash} $</td></tr>`;
 if(bonus)rows+=`<tr><td>Bonus zone sûre</td><td>${bonus} $</td></tr>`;
 if(rec&&!win)rows+=`<tr><td>Nouveau record !</td><td>🏆</td></tr>`;
 rows+=`<tr class="tot"><td>Total</td><td>+${total} $</td></tr>`;
 for(const v of newCars)rows+=`<tr><td colspan="2" style="text-align:center;color:#9be15d;font-weight:bold">🔓 Nouveau véhicule débloqué : ${v.name} !</td></tr>`;
 const final=win&&si===STAGES.length-1;
 setTimeout(()=>transition(()=>{
  $('resTitle').textContent=final?'🏁 Tu as survécu !':title;
  $('resTable').innerHTML=rows+(final?`<tr><td colspan="2" style="text-align:center;color:#9be15d">Toutes les routes sont terminées. Bravo !</td></tr>`:'');
  $('hud').classList.add('hidden');$('ctrl').classList.add('hidden');$('garBtn').classList.add('hidden');show('sResult');state='result';setMusic('menu');
  if(AC)engGain.gain.setTargetAtTime(0,AC.currentTime,0.05);
 }),win?1100:700);
}

// ---------- render helpers ----------
const X=x=>(x-cam.x)*zoom, Y=y=>H-(y-cam.y)*zoom;
function hex2(c){c=c.replace('#','');return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]}
function mix(a,b,t){const A=hex2(a),B=hex2(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
const STARS=[];for(let i=0;i<140;i++)STARS.push([hash(i*3.1),hash(i*7.7)*0.55,hash(i*1.3)*1.6+0.5,hash(i*9.9)*6]);
let vig=null,vigK='',bgOY=0,texPat=null,texKey='';
function ridge(col,par,bf,amp,fr,jag){
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);
 for(let x=0;x<=W+16;x+=12){const wx=x/zoom+cam.x*par;let v=Math.sin(wx*fr)*0.6+Math.sin(wx*fr*2.7+1.3)*0.3+Math.sin(wx*fr*6.1+4)*0.1;if(jag)v=1-Math.abs(v)*1.6;ctx.lineTo(x,H*bf+bgOY*0.45-(v*amp+amp*0.5)*zoom);}
 ctx.lineTo(W,H);ctx.fill();
}
function drawBg(st){
 const t=performance.now()/1000;
 bgOY=Math.max(-H*0.18,Math.min(H*0.18,(cam.y-cam.y0)*zoom*0.15));
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,st.sky[0]);g.addColorStop(.55,st.sky[1]);g.addColorStop(1,st.sky[2]);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#fff';const SW=W*1.3;
 for(const s of STARS){ctx.globalAlpha=(1-s[1]/0.55)*(0.45+0.45*Math.sin(t*1.5+s[3]));const x=((s[0]*SW-cam.x*zoom*0.01)%SW+SW)%SW;ctx.fillRect(x,s[1]*H,s[2],s[2]);}
 ctx.globalAlpha=1;
 const sx=W*0.76,sy=H*0.2,sr=30+40*zoom;
 // god rays
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let k=0;k<7;k++){const a=Math.PI*0.42+k*0.17+Math.sin(t*0.15+k*1.7)*0.04,Lr=Math.max(W,H)*1.3,wd=0.035+hash(k)*0.03;
  const rg=ctx.createRadialGradient(sx,sy,sr,sx,sy,Lr);rg.addColorStop(0,st.sun+'30');rg.addColorStop(1,st.sun+'00');ctx.fillStyle=rg;
  ctx.globalAlpha=0.5+0.5*Math.sin(t*0.6+k*2);ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+Math.cos(a-wd)*Lr,sy+Math.sin(a-wd)*Lr);ctx.lineTo(sx+Math.cos(a+wd)*Lr,sy+Math.sin(a+wd)*Lr);ctx.fill();}
 ctx.restore();ctx.globalAlpha=1;
 const sg=ctx.createRadialGradient(sx,sy,sr*0.4,sx,sy,sr*4);sg.addColorStop(0,st.sun+'aa');sg.addColorStop(1,st.sun+'00');
 ctx.fillStyle=sg;ctx.fillRect(sx-sr*4,sy-sr*4,sr*8,sr*8);
 ctx.save();ctx.beginPath();ctx.arc(sx,sy,sr,0,7);ctx.clip();
 const sgr=ctx.createLinearGradient(0,sy-sr,0,sy+sr);sgr.addColorStop(0,'#ffffff');sgr.addColorStop(0.5,st.sun);sgr.addColorStop(1,st.sky[2]);
 ctx.fillStyle=sgr;ctx.fillRect(sx-sr,sy-sr,sr*2,sr*2);
 ctx.fillStyle=st.sky[1];for(let k=0;k<5;k++)ctx.fillRect(sx-sr,sy+sr*(0.12+k*0.19),sr*2,1.5+k*1.6);
 ctx.restore();
 ctx.fillStyle=mix(st.sky[1],'#ffffff',0.2);ctx.globalAlpha=0.2;const CW=W*1.6;
 for(let i=0;i<6;i++){const x=((hash(i+50)*CW-cam.x*zoom*0.04-t*8)%CW+CW)%CW-W*0.3,y=H*(0.06+hash(i+60)*0.3),s=(60+hash(i+70)*90)*zoom;
  ctx.beginPath();ctx.ellipse(x,y,s*1.6,s*0.3,0,0,7);ctx.ellipse(x+s*0.6,y-s*0.15,s,s*0.28,0,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 ridge(mix(st.far,st.sky[2],0.35),0.04,0.4,120,0.0025,true);
 ridge(st.far,0.12,0.5,70,0.005,false);
 const par=0.3,sp=170,off=cam.x*par,i0=Math.floor(off/sp)-1,i1=i0+Math.ceil(W/zoom/sp)+3,base=H*0.58+bgOY;
 ctx.fillStyle=st.mid;ctx.fillRect(0,base,W,H-base);
 for(let i=i0;i<=i1;i++){
  const h=hash(i),x=(i*sp-off)*zoom,z=zoom;
  ctx.fillStyle=st.mid;
  if(st.deco==='house'){
   if(h<0.45){const w=80*z,hh=(50+h*60)*z;ctx.fillRect(x,base-hh,w,hh);ctx.beginPath();ctx.moveTo(x-8*z,base-hh);ctx.lineTo(x+w/2,base-hh-40*z);ctx.lineTo(x+w+8*z,base-hh);ctx.fill();
    ctx.fillRect(x+w*0.7,base-hh-34*z,8*z,20*z);
    if(h<0.2){ctx.fillStyle='rgba(255,180,80,'+(0.45+0.15*Math.sin(t*9+i))+')';ctx.fillRect(x+15*z,base-hh+15*z,14*z,14*z);}}
   else if(h<0.8){drawTree(x+40*z,base,(70+h*50)*z);}
   else{ctx.fillRect(x+20*z,base-60*z,3*z,60*z);ctx.fillRect(x+10*z,base-60*z,25*z,3*z);}
  }else if(st.deco==='mesa'){
   if(h<0.35){const w=(140+h*200)*z,hh=(60+h*120)*z;ctx.beginPath();ctx.moveTo(x-20*z,base);ctx.lineTo(x+10*z,base-hh);ctx.lineTo(x+w-10*z,base-hh);ctx.lineTo(x+w+20*z,base);ctx.fill();}
   else if(h<0.7){drawCactus(x+50*z,base,(40+h*40)*z);}
   else{ctx.beginPath();ctx.ellipse(x+40*z,base,30*z,14*z,0,Math.PI,0);ctx.fill();}
  }else if(st.deco==='forest'){
   const x0=x+40*z,hh=(90+h*130)*z,w=(28+h*22)*z;
   if(h<0.25){const fg=ctx.createRadialGradient(x0,base,2,x0,base,110*z);fg.addColorStop(0,'rgba(255,130,40,'+(0.4+0.18*Math.sin(t*7+i*2))+')');fg.addColorStop(1,'rgba(255,70,20,0)');ctx.fillStyle=fg;ctx.fillRect(x0-110*z,base-120*z,220*z,130*z);ctx.fillStyle=st.mid;}
   ctx.fillRect(x0-2.5*z,base-hh*0.3,5*z,hh*0.3);
   for(let k=0;k<4;k++){const yy=base-hh*0.25-k*hh*0.19,ww=w*(1-k*0.2);ctx.beginPath();ctx.moveTo(x0-ww,yy);ctx.lineTo(x0,yy-hh*0.3);ctx.lineTo(x0+ww,yy);ctx.fill();}
  }else if(st.deco==='highway'){
   const by=base-115*z;ctx.fillRect(x-1,by,sp*z+2,14*z);ctx.fillRect(x-1,by-9*z,sp*z+2,3*z);
   for(let k=0;k<5;k++)ctx.fillRect(x+k*34*z,by-9*z,2*z,9*z);
   if(i%2===0)ctx.fillRect(x+60*z,by,18*z,base-by);
   if(h<0.3){const bx=x+15*z,bw=78*z,bh=38*z,byy=by-80*z;ctx.fillRect(bx+bw/2-2*z,byy,4*z,72*z);
    const on=hash(i+3)>0.4?0.3+0.15*Math.sin(t*5+i*3):0.08*(Math.sin(t*23+i)>0.6?1:0);
    ctx.fillStyle='rgba(255,110,190,'+on+')';ctx.fillRect(bx,byy,bw,bh);ctx.strokeStyle=st.mid;ctx.lineWidth=3*z;ctx.strokeRect(bx,byy,bw,bh);ctx.fillStyle=st.mid;}
   if(h>0.72){ctx.beginPath();ctx.moveTo(x+90*z,by);ctx.lineTo(x+96*z,by-12*z);ctx.lineTo(x+110*z,by-19*z);ctx.lineTo(x+130*z,by-19*z);ctx.lineTo(x+141*z,by-8*z);ctx.lineTo(x+146*z,by);ctx.fill();}
  }else{
   if(h<0.75){const w=(60+h*60)*z,hh=(120+h*260)*z;ctx.fillRect(x,base-hh,w,hh);
    ctx.beginPath();ctx.moveTo(x,base-hh);ctx.lineTo(x+w*0.3,base-hh-20*z*h);ctx.lineTo(x+w*0.5,base-hh+10*z);ctx.lineTo(x+w*0.8,base-hh-25*z);ctx.lineTo(x+w,base-hh);ctx.fill();
    for(let r=0;r<8;r++)for(let c=0;c<3;c++){const q=hash(i*31+r*7+c);if(q<0.12){ctx.fillStyle='rgba(220,230,140,'+(0.25+0.2*Math.sin(t*3+q*50))+')';ctx.fillRect(x+(8+c*18)*z,base-hh+(16+r*24)*z,8*z,10*z);}}}
  }
 }
 const fg=ctx.createLinearGradient(0,H*0.3,0,H*0.7);fg.addColorStop(0,st.sky[2]+'00');fg.addColorStop(1,st.sky[2]+'55');
 ctx.fillStyle=fg;ctx.fillRect(0,H*0.3,W,H*0.7);
}
function drawTree(x,base,h){ctx.strokeStyle=ctx.fillStyle;ctx.lineCap='round';ctx.lineWidth=6*zoom;ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x,base-h);ctx.stroke();ctx.lineWidth=3*zoom;
 for(let k=0;k<4;k++){const y=base-h*(0.45+k*0.15),d=(k%2?1:-1)*h*(0.35-k*0.05);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d,y-h*0.2);ctx.lineTo(x+d*1.2,y-h*0.32);ctx.stroke();}}
function drawCactus(x,base,h){ctx.strokeStyle=ctx.fillStyle;ctx.lineCap='round';ctx.lineWidth=12*zoom;ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x,base-h);ctx.stroke();ctx.lineWidth=8*zoom;
 ctx.beginPath();ctx.moveTo(x,base-h*0.5);ctx.lineTo(x-14*zoom,base-h*0.5);ctx.lineTo(x-14*zoom,base-h*0.8);ctx.moveTo(x,base-h*0.4);ctx.lineTo(x+14*zoom,base-h*0.4);ctx.lineTo(x+14*zoom,base-h*0.75);ctx.stroke();}
// near layer: poles & wires, dead trees, rocks (parallax 0.6)
function drawNear(st){
 const par=0.6,sp=300,off=cam.x*par,i0=Math.floor(off/sp)-1,i1=i0+Math.ceil(W/zoom/sp)+3,base=H*0.64+Math.max(-H*0.25,Math.min(H*0.25,(cam.y-cam.y0)*zoom*0.3)),z=zoom,t=performance.now()/1000;
 const col=mix(st.mid,'#000000',0.45);ctx.fillStyle=col;ctx.strokeStyle=col;
 if(st.deco==='house'||st.deco==='city'||st.deco==='highway'){
  let px=null;const top=base-180*z;
  for(let i=i0;i<=i1;i++){const x=(i*sp-off)*z;
   ctx.fillStyle=col;ctx.fillRect(x-3*z,top,6*z,base-top+60*z);ctx.fillRect(x-22*z,top+10*z,44*z,4*z);
   if(hash(i+5)<0.35){ctx.fillRect(x,top+30*z,24*z,3*z);const on=Math.sin(t*17+i*5)>-0.6||hash(i+6)<0.5;
    if(on){const lg=ctx.createRadialGradient(x+24*z,top+36*z,1,x+24*z,top+36*z,70*z);lg.addColorStop(0,'rgba(255,220,140,0.35)');lg.addColorStop(1,'rgba(255,220,140,0)');ctx.fillStyle=lg;ctx.fillRect(x-50*z,top-30*z,150*z,140*z);}}
   if(px!==null){ctx.strokeStyle=col;ctx.lineWidth=1.3*z;ctx.beginPath();for(const o of [-18,18]){ctx.moveTo(px+o*z,top+12*z);ctx.quadraticCurveTo((px+x)/2+o*z,top+48*z,x+o*z,top+12*z);}ctx.stroke();}
   px=x;}
 }else if(st.deco==='forest'){
  for(let i=i0;i<=i1;i++){const x=(i*sp-off)*z+hash(i)*120*z;ctx.fillStyle=col;drawTree(x,base+40*z,(200+hash(i+1)*90)*z);}
 }else{
  for(let i=i0;i<=i1;i++){const x=(i*sp-off)*z,h=hash(i+11);ctx.fillStyle=col;
   ctx.beginPath();ctx.ellipse(x,base+20*z,(40+h*50)*z,(22+h*30)*z,0,Math.PI,0);ctx.fill();
   if(h<0.3){ctx.fillRect(x+40*z,base-60*z,4*z,80*z);ctx.fillRect(x+30*z,base-60*z,26*z,16*z);}}
 }
 // ground strip so poles and trees always stand on something
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);
 for(let x=0;x<=W+16;x+=16){const wx=x/z+off;ctx.lineTo(x,base+26*z+Math.sin(wx*0.012)*10*z+Math.sin(wx*0.031)*4*z);}
 ctx.lineTo(W,H);ctx.fill();
}
// foreground: dark grass & posts sweeping past (parallax 1.35)
function drawFore(){
 const par=1.35,sp=210,off=cam.x*par,i0=Math.floor(off/sp)-1,i1=i0+Math.ceil(W/zoom/sp)+2,z=zoom;
 ctx.fillStyle='rgba(4,3,6,0.9)';
 for(let i=i0;i<=i1;i++){const h=hash(i+99),x=(i*sp-off)*z;
  if(h<0.45){for(let k=0;k<8;k++){const bx=x+k*5*z,bh=(30+hash(i*7+k)*55)*z;ctx.beginPath();ctx.moveTo(bx,H+4);ctx.quadraticCurveTo(bx+2*z,H-bh*0.6,bx+(hash(k+i)-0.3)*14*z,H-bh);ctx.lineTo(bx+4*z,H+4);ctx.fill();}}
  else if(h<0.55){ctx.fillRect(x,H-70*z,7*z,80*z);ctx.fillRect(x-30*z,H-55*z,70*z,3*z);}
 }
}
function getTex(st){
 if(texKey===st.name&&texPat)return texPat;
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=mulberry(99);
 for(let i=0;i<1100;i++){const x=r()*256,y=r()*256,s=r()*2.4+0.5;g.fillStyle=r()<0.55?'rgba(0,0,0,0.25)':'rgba(255,235,210,0.08)';g.fillRect(x,y,s,s);}
 for(let i=0;i<45;i++){const x=r()*256,y=r()*256,s=2+r()*7;g.fillStyle='rgba(0,0,0,0.2)';g.beginPath();g.ellipse(x,y,s,s*0.7,r()*3,0,7);g.fill();g.fillStyle='rgba(255,245,230,0.07)';g.beginPath();g.ellipse(x-s*0.25,y-s*0.3,s*0.5,s*0.3,0,0,7);g.fill();}
 for(let i=0;i<14;i++){const x=r()*256,y=r()*256;g.strokeStyle='rgba(0,0,0,0.18)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+8+r()*14,y+(r()-0.5)*6);g.stroke();}
 texPat=mainCtx.createPattern(c,'repeat');texKey=st.name;return texPat;
}
// roadside scenery
function drawProps(st){
 const t=performance.now()/1000;
 for(const p of props){if(p.x<cam.x-150||p.x>cam.x+W/zoom+150)continue;
  const y=getH(p.x),a=Math.atan2(getH(p.x+12)-getH(p.x-12),24);
  ctx.save();ctx.translate(X(p.x),Y(y)+3*zoom);ctx.rotate(-a*0.8);ctx.scale(zoom*(p.f?-1:1),zoom);
  const k=p.k;
  ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();ctx.ellipse(0,0,k==='wreck'?52:16,4,0,0,7);ctx.fill();
  if(k==='wreck'){ctx.rotate((p.s-0.5)*0.25);
   const g=ctx.createLinearGradient(0,-40,0,0);g.addColorStop(0,'#4a4038');g.addColorStop(1,'#1a1612');ctx.fillStyle=g;ctx.strokeStyle='#0c0a08';ctx.lineWidth=2.5;
   ctx.beginPath();ctx.moveTo(-50,-6);ctx.lineTo(-48,-24);ctx.lineTo(-22,-26);ctx.lineTo(-12,-42);ctx.lineTo(16,-42);ctx.lineTo(30,-24);ctx.lineTo(50,-20);ctx.lineTo(52,-6);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#0d0b0a';ctx.beginPath();ctx.moveTo(-9,-26);ctx.lineTo(-5,-38);ctx.lineTo(12,-38);ctx.lineTo(22,-26);ctx.fill();
   ctx.fillStyle='rgba(140,70,30,0.55)';ctx.beginPath();ctx.ellipse(-30,-14,10,5,0,0,7);ctx.ellipse(30,-12,8,4,0,0,7);ctx.ellipse(0,-20,6,3,0,0,7);ctx.fill();
   ctx.fillStyle='#090808';ctx.beginPath();ctx.arc(-30,-4,9,Math.PI,0);ctx.arc(32,-4,9,Math.PI,0);ctx.fill();
   ctx.fillStyle='#151515';ctx.beginPath();ctx.arc(32,-3,8,0,7);ctx.fill();ctx.fillStyle='#3a3a3a';ctx.beginPath();ctx.arc(32,-3,3,0,7);ctx.fill();
   if(p.s<0.35){ctx.fillStyle='rgba(60,60,60,0.25)';for(let i=0;i<4;i++){const q=(t*0.5+i/4)%1;ctx.beginPath();ctx.arc(-10+q*20,-44-q*70,6+q*16,0,7);ctx.fill();}}
  }else if(k==='barrel'){
   const g=ctx.createLinearGradient(-10,0,10,0);g.addColorStop(0,'#4a160a');g.addColorStop(0.4,'#a8402a');g.addColorStop(1,'#3a1006');
   ctx.fillStyle=g;ctx.strokeStyle='#1a0804';ctx.lineWidth=1.5;ctx.fillRect(-10,-28,20,28);ctx.strokeRect(-10,-28,20,28);
   ctx.fillStyle='rgba(0,0,0,0.4)';ctx.fillRect(-10,-21,20,2.5);ctx.fillRect(-10,-9,20,2.5);
   ctx.fillStyle='#5a1c0c';ctx.beginPath();ctx.ellipse(0,-28,10,3,0,0,7);ctx.fill();
   if(p.s<0.45){ctx.save();ctx.globalCompositeOperation='lighter';const fl=1+0.2*Math.sin(t*14+p.x);
    const gl=ctx.createRadialGradient(0,-34,2,0,-34,60);gl.addColorStop(0,'rgba(255,150,50,0.45)');gl.addColorStop(1,'rgba(255,80,20,0)');ctx.fillStyle=gl;ctx.fillRect(-60,-94,120,120);
    ctx.fillStyle='#ff7a20';ctx.beginPath();ctx.moveTo(-8,-29);ctx.quadraticCurveTo(-6,-46*fl,0,-54*fl);ctx.quadraticCurveTo(6,-44*fl,8,-29);ctx.fill();
    ctx.fillStyle='#ffd060';ctx.beginPath();ctx.moveTo(-4,-29);ctx.quadraticCurveTo(-2,-38*fl,0,-42*fl);ctx.quadraticCurveTo(3,-37*fl,4,-29);ctx.fill();ctx.restore();}
  }else if(k==='tires'){for(let i=0;i<3;i++){const yy=-9-i*9;ctx.fillStyle='#141414';ctx.beginPath();ctx.ellipse(0,yy+4,16,5.5,0,0,7);ctx.fill();ctx.fillStyle='#262626';ctx.fillRect(-16,yy-1,32,5);ctx.fillStyle='#0a0a0a';ctx.beginPath();ctx.ellipse(0,yy-1,16,5,0,0,7);ctx.fill();ctx.fillStyle='#1d1d1d';ctx.beginPath();ctx.ellipse(0,yy-1,8,2.5,0,0,7);ctx.fill();}}
  else if(k==='cone'){ctx.fillStyle='#222';ctx.fillRect(-11,-3,22,3);ctx.fillStyle='#ff6a1a';ctx.beginPath();ctx.moveTo(-8,-3);ctx.lineTo(-2,-26);ctx.lineTo(2,-26);ctx.lineTo(8,-3);ctx.fill();ctx.fillStyle='#f4f4f4';ctx.beginPath();ctx.moveTo(-5.5,-11);ctx.lineTo(-4,-17);ctx.lineTo(4,-17);ctx.lineTo(5.5,-11);ctx.fill();ctx.fillStyle='rgba(255,255,255,0.25)';ctx.fillRect(-2,-24,1.5,20);}
  else if(k==='fence'){ctx.fillStyle='#4a3420';ctx.strokeStyle='#1e140a';ctx.lineWidth=1.5;for(const x of [-26,0,24]){ctx.fillRect(x-2.5,-34+(x===0?8:0),5,34-(x===0?8:0));}
   ctx.save();ctx.rotate(-0.08);ctx.fillStyle='#6a4a2c';ctx.fillRect(-32,-28,62,5);ctx.strokeRect(-32,-28,62,5);ctx.restore();ctx.save();ctx.rotate(0.15);ctx.fillStyle='#5a3e24';ctx.fillRect(-30,-14,40,5);ctx.strokeRect(-30,-14,40,5);ctx.restore();}
  else if(k==='sign'){ctx.fillStyle='#555';ctx.fillRect(-1.5,-46,3,46);ctx.save();ctx.translate(0,-50);ctx.rotate(Math.PI/4+(p.s-0.5)*0.4);ctx.fillStyle='#e8b818';ctx.strokeStyle='#222';ctx.lineWidth=2;ctx.fillRect(-11,-11,22,22);ctx.strokeRect(-9,-9,18,18);ctx.restore();ctx.fillStyle='#111';ctx.fillRect(-1.5,-58,3,9);ctx.fillRect(-1.5,-46,3,3);}
  else if(k==='skull'){ctx.strokeStyle='#d8d0c0';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-16,-2);ctx.lineTo(16,-6);ctx.moveTo(-12,-8);ctx.lineTo(10,0);ctx.stroke();ctx.fillStyle='#e8e0d0';ctx.beginPath();ctx.arc(4,-10,7,0,7);ctx.fill();ctx.fillRect(0,-6,8,5);ctx.fillStyle='#1a1410';ctx.beginPath();ctx.arc(2,-11,1.8,0,7);ctx.arc(7,-11,1.8,0,7);ctx.fill();}
  else if(k==='log'){const g=ctx.createLinearGradient(0,-16,0,0);g.addColorStop(0,'#6a4a2a');g.addColorStop(1,'#2a1a0c');ctx.fillStyle=g;ctx.fillRect(-30,-14,56,14);ctx.fillStyle='#b08a58';ctx.beginPath();ctx.ellipse(26,-7,4,7,0,0,7);ctx.fill();ctx.strokeStyle='#6a4a2a';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(26,-7,2,4,0,0,7);ctx.stroke();ctx.fillStyle='rgba(0,0,0,0.3)';ctx.fillRect(-30,-4,56,4);}
  ctx.restore();}
}
function tline(i0,i1,off,wob){for(let i=i0;i<=i1;i++){const y=Y(ter[i])+off*zoom+(wob?Math.sin(i*0.7)*wob*zoom:0);if(i===i0)ctx.moveTo(X(i*SEG),y);else ctx.lineTo(X(i*SEG),y);}}
function drawTerrain(st){
 const x0=cam.x-60,x1=cam.x+W/zoom+60,i0=Math.max(0,Math.floor(x0/SEG)),i1=Math.min(ter.length-1,Math.ceil(x1/SEG));
 ctx.beginPath();ctx.moveTo(X(i0*SEG),H+20);for(let i=i0;i<=i1;i++)ctx.lineTo(X(i*SEG),Y(ter[i]));ctx.lineTo(X(i1*SEG),H+20);ctx.closePath();
 const gy=Y(getH(cam.x+W/zoom*0.4));const g=ctx.createLinearGradient(0,gy,0,gy+H*0.9);g.addColorStop(0,st.ground);g.addColorStop(1,'#060406');
 ctx.fillStyle=g;ctx.fill();
 const pt=getTex(st);if(pt.setTransform)pt.setTransform(new DOMMatrix([1,0,0,1,((-cam.x*zoom)%256),((H+cam.y*zoom)%256)]));ctx.fillStyle=pt;ctx.fill();
 ctx.lineJoin='round';ctx.lineCap='round';
 for(const [off,a,wd] of [[60,0.22,14],[130,0.18,24],[230,0.14,34]]){ctx.beginPath();tline(i0,i1,off,5);ctx.strokeStyle='rgba(0,0,0,'+a+')';ctx.lineWidth=wd*zoom;ctx.stroke();}
 for(let i=i0;i<=i1;i+=2){const h=hash(i+7);if(h<0.3){const x=X(i*SEG),y=Y(ter[i])+(30+h*140)*zoom,r=(3+h*14)*zoom;
  ctx.fillStyle='rgba(0,0,0,0.25)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,0.06)';ctx.beginPath();ctx.arc(x-r*0.3,y-r*0.3,r*0.5,0,7);ctx.fill();}
  else if(h>0.97){const x=X(i*SEG),y=Y(ter[i])+70*zoom;ctx.strokeStyle='rgba(230,220,200,0.25)';ctx.lineWidth=3*zoom;ctx.beginPath();ctx.moveTo(x-8*zoom,y);ctx.lineTo(x+8*zoom,y+3*zoom);ctx.stroke();}}
 ctx.beginPath();tline(i0,i1,8,0);ctx.strokeStyle=st.top;ctx.lineWidth=18*zoom;ctx.stroke();
 ctx.beginPath();tline(i0,i1,15,0);ctx.strokeStyle='rgba(0,0,0,0.3)';ctx.lineWidth=4*zoom;ctx.stroke();
 if(st.road){ctx.save();ctx.setLineDash([22*zoom,26*zoom]);ctx.lineDashOffset=((i0*SEG)%48)*zoom;ctx.beginPath();tline(i0,i1,7,0);ctx.strokeStyle='rgba(235,205,90,0.7)';ctx.lineWidth=2.2*zoom;ctx.stroke();ctx.restore();}
 ctx.beginPath();tline(i0,i1,1,0);ctx.strokeStyle=st.edge;ctx.lineWidth=3*zoom;ctx.stroke();
 ctx.strokeStyle=st.road?'rgba(120,140,80,0.8)':st.edge;ctx.lineWidth=1.5*zoom;ctx.beginPath();
 for(let i=i0;i<i1;i++){const h=hash(i*1.7);if(h>0.5)continue;const wx=i*SEG+h*SEG,x=X(wx),y=Y(getH(wx));
  for(let k=-1;k<=1;k++){ctx.moveTo(x+k*2*zoom,y);ctx.lineTo(x+k*4*zoom,y-(4+h*9)*zoom);}}
 ctx.stroke();
}
function drawSigns(st){
 const goal=st.goal;ctx.font=`${Math.max(10,12*zoom)}px "Black Ops One",Impact,sans-serif`;ctx.textAlign='center';
 const m0=Math.max(1,Math.floor((cam.x-START)/PXM/100)),m1=Math.ceil((cam.x+W/zoom-START)/PXM/100);
 for(let m=m0;m<=m1;m++){const d=m*100;if(d>=goal)break;const x=START+d*PXM,y=getH(x),z=zoom;
  ctx.fillStyle='#2a1d12';ctx.fillRect(X(x)-2*z,Y(y)-40*z,4*z,40*z);
  ctx.fillStyle='#d9c79a';ctx.strokeStyle='#2a1d12';ctx.lineWidth=2*z;ctx.fillRect(X(x)-24*z,Y(y)-60*z,48*z,22*z);ctx.strokeRect(X(x)-24*z,Y(y)-60*z,48*z,22*z);
  ctx.fillStyle='#2a1d12';ctx.fillText(d+' m',X(x),Y(y)-44*z);}
 const gx=START+goal*PXM,gy=getH(gx);
 if(gx>cam.x-200&&gx<cam.x+W/zoom+200){
  const sx=X(gx),sy=Y(gy),z=zoom;
  const lg=ctx.createRadialGradient(sx+75*z,sy-60*z,10*z,sx+75*z,sy-60*z,200*z);lg.addColorStop(0,'rgba(155,225,93,0.35)');lg.addColorStop(1,'rgba(155,225,93,0)');
  ctx.fillStyle=lg;ctx.fillRect(sx-150*z,sy-260*z,450*z,300*z);
  ctx.fillStyle='#555';ctx.fillRect(sx-3*z,sy-150*z,6*z,150*z);
  const wave=Math.sin(performance.now()/200)*6*z;
  ctx.fillStyle='#9be15d';ctx.beginPath();ctx.moveTo(sx+3*z,sy-150*z);ctx.quadraticCurveTo(sx+35*z,sy-140*z+wave,sx+70*z,sy-145*z);ctx.lineTo(sx+70*z,sy-110*z);ctx.quadraticCurveTo(sx+35*z,sy-105*z+wave,sx+3*z,sy-112*z);ctx.fill();
  for(let k=0;k<5;k++){ctx.fillStyle=k%2?'#e0c23a':'#2a2a2a';ctx.fillRect(sx+(20+k*22)*z,sy-30*z,22*z,10*z);}
  ctx.fillStyle='#444';ctx.fillRect(sx+22*z,sy-20*z,5*z,20*z);ctx.fillRect(sx+124*z,sy-20*z,5*z,20*z);
  ctx.fillStyle='#fff';ctx.font=`${Math.max(12,20*z)}px "Black Ops One",Impact,sans-serif`;ctx.fillText('ZONE SÛRE',sx+75*z,sy-45*z);
 }
}
function limb(x1,y1,x2,y2,c,w){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle='#120d0a';ctx.lineWidth=w+2.6;ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
function drawCrate(z,alpha){
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(X(z.x),Y(z.y+13));ctx.rotate(z.rot);ctx.scale(zoom,zoom);
 if(z.st===0){ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(0,13,15,3,0,0,7);ctx.fill();}
 const g=ctx.createLinearGradient(0,-13,0,13);g.addColorStop(0,'#c08848');g.addColorStop(1,'#7a5226');
 ctx.fillStyle=g;ctx.strokeStyle='#2e1c0a';ctx.lineWidth=2;ctx.fillRect(-13,-13,26,26);ctx.strokeRect(-13,-13,26,26);
 ctx.strokeStyle='#5a3a1a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-11,11);ctx.lineTo(11,-11);ctx.stroke();
 ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-13,-4);ctx.lineTo(13,-4);ctx.moveTo(-13,4);ctx.lineTo(13,4);ctx.stroke();
 ctx.fillStyle='rgba(255,230,180,0.3)';ctx.fillRect(-12,-12,24,2);
 ctx.fillStyle='#2e1c0a';for(const p of [[-10,-10],[10,-10],[-10,10],[10,10]]){ctx.beginPath();ctx.arc(p[0],p[1],1.2,0,7);ctx.fill();}
 ctx.restore();
}
function drawZombie(z){
 let alpha=1;if(z.st===2){alpha=Math.max(0,1-(z.t-4)/2);if(alpha<=0)return;}
 if(z.ty==='crate'){drawCrate(z,alpha);return;}
 const run=z.ty==='run',sc=zoom*1.12*(z.fat?1.2:1);
 if(z.st===0){ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(X(z.x),Y(z.y)+1,12*sc,3*sc,0,0,7);ctx.fill();}
 ctx.save();ctx.globalAlpha=alpha;
 const lift=z.st===2?8:23;
 ctx.translate(X(z.x),Y(z.y+lift*(z.fat?1.2:1)));ctx.rotate(z.rot+(run&&z.st===0?-0.3:0));ctx.scale(sc,sc);
 const sw=z.st===0?Math.sin(z.ph)*(run?11:6):z.st===1?Math.sin(performance.now()/60)*9:0,fw=z.fat?1.6:run?0.85:1,sk=z.skin||'#8fb26b',dk=mix(sk,'#000000',0.25);
 ctx.lineCap='round';ctx.lineJoin='round';
 limb(3,2,3-sw,23,'#2b2722',5);
 if(run)limb(-1,-14,8+sw*0.6,-4,dk,4);else limb(-3,-14,-15,-9-sw*0.3,dk,4);
 limb(-2,2,-2+sw,23,'#3a3530',5);
 // long hair behind head
 if(z.hair===2){ctx.fillStyle='#2a1e14';ctx.beginPath();ctx.moveTo(-6,-32);ctx.quadraticCurveTo(8,-34,7,-14);ctx.lineTo(2,-16);ctx.quadraticCurveTo(2,-26,-4,-26);ctx.fill();}
 ctx.fillStyle=z.col;ctx.strokeStyle='#120d0a';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(0,-8,7*fw,12,0,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(0,0,0,0.22)';ctx.beginPath();ctx.ellipse(2*fw,-6,4*fw,9,0,0,7);ctx.fill();
 ctx.fillStyle=dk;ctx.beginPath();ctx.moveTo(-5*fw,1);ctx.lineTo(-3,-3);ctx.lineTo(-1,1);ctx.lineTo(2,-3);ctx.lineTo(5*fw,1);ctx.lineTo(0,4);ctx.fill();
 ctx.fillStyle='rgba(110,15,10,0.7)';ctx.beginPath();ctx.arc(-2,-11,2.6,0,7);ctx.arc(1,-9,1.5,0,7);ctx.fill();
 if(run)limb(-2,-15,6-sw*0.6,-3,sk,4);else limb(-2,-15,-19,-13+sw*0.3,sk,4);
 ctx.fillStyle=sk;ctx.strokeStyle='#120d0a';ctx.lineWidth=1.2;ctx.beginPath();if(run)ctx.arc(6-sw*0.6,-3,2.6,0,7);else ctx.arc(-19,-13+sw*0.3,2.6,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle=sk;ctx.strokeStyle='#120d0a';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(-1,-26,7.5,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle=dk;ctx.beginPath();ctx.arc(1.5,-24,5,0,7);ctx.fill();
 if(z.hair===1){ctx.strokeStyle='#2a2418';ctx.lineWidth=1.4;ctx.beginPath();for(let k=0;k<5;k++){ctx.moveTo(-5+k*2.5,-32);ctx.lineTo(-6+k*2.5+(k%2?2:-1),-37);}ctx.stroke();}
 else if(z.hair===0){ctx.fillStyle='rgba(255,255,255,0.15)';ctx.beginPath();ctx.arc(-3,-31,2.5,0,7);ctx.fill();}
 else{ctx.fillStyle='#2a1e14';ctx.beginPath();ctx.arc(0,-29,6.5,Math.PI*1.05,Math.PI*1.95);ctx.fill();}
 ctx.fillStyle='rgba(255,60,40,0.35)';ctx.beginPath();ctx.arc(-4,-27,4,0,7);ctx.fill();
 ctx.fillStyle='#ff4a2a';ctx.beginPath();ctx.arc(-5,-27,1.8,0,7);ctx.arc(-1.5,-27.5,1.4,0,7);ctx.fill();
 ctx.fillStyle='#1a0d0d';ctx.beginPath();ctx.moveTo(-8,-22);ctx.lineTo(-3,-21);ctx.lineTo(-4,-19);ctx.lineTo(-7,-20);ctx.fill();
 ctx.fillStyle='#e8e0c8';ctx.fillRect(-6,-22,1.2,1.4);ctx.fillRect(-4.5,-22,1.2,1.4);
 ctx.restore();
}

