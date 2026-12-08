'use strict';
// ---------- vehicles (drawn in local coords: wheels on y=0, up is negative) ----------
function grad(y0,y1,c){const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c[0]);g.addColorStop(0.45,c[1]);g.addColorStop(1,c[2]);return g;}
function flame(fx,fy){ctx.save();ctx.globalCompositeOperation='lighter';
 const fl=40+Math.random()*30;const fg=ctx.createRadialGradient(fx-4,fy,2,fx-4,fy,fl);fg.addColorStop(0,'rgba(255,220,120,0.9)');fg.addColorStop(0.4,'rgba(255,120,40,0.5)');fg.addColorStop(1,'rgba(255,60,20,0)');
 ctx.fillStyle=fg;ctx.beginPath();ctx.arc(fx-4,fy,fl,0,7);ctx.fill();
 ctx.fillStyle='#ffcf4a';ctx.beginPath();ctx.moveTo(fx,fy-6.5);ctx.lineTo(fx-fl*1.4,fy);ctx.lineTo(fx,fy+6.5);ctx.fill();
 ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(fx,fy-3.5);ctx.lineTo(fx-fl*0.6,fy);ctx.lineTo(fx,fy+3.5);ctx.fill();ctx.restore();}
function tank(x,y,live){
 if(live&&game&&game.nitroOn)flame(x-8,y+6.5);
 const tg=ctx.createLinearGradient(0,y,0,y+12);tg.addColorStop(0,'#eef2f6');tg.addColorStop(1,'#7c848c');
 ctx.fillStyle=tg;ctx.strokeStyle='#2a2e33';ctx.lineWidth=1.5;ctx.fillRect(x,y,30,12);ctx.strokeRect(x,y,30,12);
 ctx.fillStyle='#d23a2a';ctx.fillRect(x+4,y,5,12);ctx.fillStyle='#444';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y-2);ctx.lineTo(x-8,y+15);ctx.lineTo(x,y+12);ctx.fill();}
function ram(x,y0,y1){ctx.fillStyle='#6a6f74';ctx.strokeStyle='#2a2f34';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x+15,(y0+y1)/2);ctx.lineTo(x,y1);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#e6e6e6';const n=3,h=(y1-y0)/(n+1);for(let k=1;k<=n;k++){const y=y0+k*h;ctx.beginPath();ctx.moveTo(x+8,y-2);ctx.lineTo(x+22,y);ctx.lineTo(x+8,y+2);ctx.fill();}}
function plate(x,y,w,h){const pg=ctx.createLinearGradient(0,y,0,y+h);pg.addColorStop(0,'#b5bbc1');pg.addColorStop(1,'#6a7076');ctx.fillStyle=pg;ctx.strokeStyle='#30353a';ctx.lineWidth=1.5;ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);
 ctx.fillStyle='#30353a';for(const p of [[x+3,y+3],[x+w-3,y+3],[x+3,y+h-3],[x+w-3,y+h-3]]){ctx.beginPath();ctx.arc(p[0],p[1],1.2,0,7);ctx.fill();}}
function spikes(x0,x1,y){ctx.fillStyle='#e6e6e6';for(let k=x0;k<x1;k+=10){ctx.beginPath();ctx.moveTo(k,y);ctx.lineTo(k+4,y-8);ctx.lineTo(k+8,y);ctx.fill();}}
function glass(y0,y1){const wg=ctx.createLinearGradient(0,y0,0,y1);wg.addColorStop(0,'#cfeef7');wg.addColorStop(1,'#5f9fb4');return wg;}
function bodyPickup(v,l,live){
 if(l.nitro)tank(-50,-45,live);
 ctx.fillStyle='#555';ctx.fillRect(-60,-12,8,4);
 ctx.fillStyle=grad(-50,-8,v.col);ctx.strokeStyle='#220c04';ctx.lineWidth=3;ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(-54,-30);ctx.lineTo(-20,-30);ctx.lineTo(-14,-50);ctx.lineTo(14,-50);ctx.lineTo(26,-32);ctx.lineTo(52,-28);ctx.lineTo(57,-20);ctx.lineTo(57,-8);ctx.lineTo(-54,-8);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(0,0,0,0.5)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-54,-30);ctx.lineTo(-54,-36);ctx.lineTo(-22,-36);ctx.lineTo(-22,-30);ctx.stroke();
 ctx.fillStyle='#ffcf4a';ctx.fillRect(-53,-23,109,4);ctx.fillStyle='#2a1a0a';ctx.fillRect(-53,-19,109,1.5);
 ctx.strokeStyle='rgba(255,240,220,0.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-52,-28);ctx.lineTo(-21,-28);ctx.moveTo(27,-30);ctx.lineTo(50,-26);ctx.stroke();
 ctx.fillStyle='rgba(50,28,14,0.65)';ctx.beginPath();ctx.ellipse(-30,-9,14,4,0,0,7);ctx.ellipse(32,-9,14,4,0,0,7);ctx.ellipse(-45,-12,6,3,0,0,7);ctx.fill();
 ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.arc(-38,-15,2.5,0,7);ctx.arc(44,-14,2,0,7);ctx.fill();
 const wg=glass(-47,-32);ctx.fillStyle=wg;ctx.beginPath();ctx.moveTo(-15,-32);ctx.lineTo(-10,-47);ctx.lineTo(4,-47);ctx.lineTo(4,-32);ctx.fill();
 ctx.beginPath();ctx.moveTo(8,-32);ctx.lineTo(8,-47);ctx.lineTo(13,-47);ctx.lineTo(22,-32);ctx.fill();
 ctx.fillStyle='#1d1d1d';ctx.beginPath();ctx.arc(-1,-40,5,0,7);ctx.fill();ctx.fillStyle='#c0392b';ctx.fillRect(-6,-44,10,3);
 ctx.strokeStyle='rgba(255,255,255,0.6)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-6,-45);ctx.lineTo(-10,-35);ctx.moveTo(12,-45);ctx.lineTo(16,-38);ctx.stroke();
 ctx.fillStyle='#3a1608';ctx.fillRect(10,-27,6,2);
 ctx.strokeStyle='rgba(0,0,0,0.45)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-16,-30);ctx.lineTo(-17,-9);ctx.moveTo(24,-31);ctx.lineTo(25,-9);ctx.stroke();
 ctx.fillStyle='#1a1a1a';ctx.fillRect(22,-38,4,6);
 const ao=ctx.createLinearGradient(0,-16,0,-8);ao.addColorStop(0,'rgba(0,0,0,0)');ao.addColorStop(1,'rgba(0,0,0,0.45)');ctx.fillStyle=ao;ctx.fillRect(-54,-16,111,8);
 ctx.fillStyle=sheen(-40,-50,10,-10);ctx.beginPath();ctx.moveTo(-14,-50);ctx.lineTo(-4,-50);ctx.lineTo(-30,-10);ctx.lineTo(-40,-10);ctx.fill();
 const cb=ctx.createLinearGradient(0,-14,0,-7);cb.addColorStop(0,'#f4f4f4');cb.addColorStop(1,'#7a7a7a');ctx.fillStyle=cb;ctx.fillRect(54,-14,6,7);ctx.fillRect(-58,-13,6,6);
 if(l.armor>=1)plate(-12,-29,30,15);
 if(l.armor>=2){ctx.strokeStyle='#2a2f34';ctx.lineWidth=2;ctx.beginPath();for(let k=-11;k<=20;k+=5){ctx.moveTo(k,-47);ctx.lineTo(k,-32);}ctx.stroke();}
 if(l.armor>=3)ram(55,-27,-3);
 if(l.armor>=4){plate(-52,-29,28,13);plate(-14,-55,28,5);}
 if(l.armor>=5){spikes(-48,-16,-31);spikes(-14,14,-55);}
 ctx.fillStyle='#fff7c8';ctx.fillRect(52,-25,6,7);ctx.fillStyle='#e22';ctx.fillRect(-57,-27,4,7);
}
function bodyBuggy(v,l,live){
 if(l.nitro)tank(-30,-52,live);
 ctx.fillStyle='#111';ctx.beginPath();ctx.arc(-46,-24,9,0,7);ctx.fill();ctx.fillStyle='#777';ctx.beginPath();ctx.arc(-46,-24,3.5,0,7);ctx.fill();
 ctx.fillStyle='#3a3a3a';ctx.fillRect(-40,-33,20,10);ctx.fillStyle='#888';for(let k=0;k<3;k++)ctx.fillRect(-38+k*6,-38,3,5);
 ctx.fillStyle='#666';ctx.fillRect(-44,-16,8,3);
 ctx.fillStyle=grad(-26,-8,v.col);ctx.strokeStyle='#2a2004';ctx.lineWidth=3;ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(-40,-12);ctx.lineTo(-36,-24);ctx.lineTo(8,-26);ctx.lineTo(36,-19);ctx.lineTo(43,-10);ctx.lineTo(-40,-8);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(255,250,220,0.6)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-34,-22);ctx.lineTo(6,-24);ctx.stroke();
 ctx.fillStyle='#1a1a1a';ctx.fillRect(-36,-16,76,3);
 // roll cage
 ctx.lineCap='round';
 const cage=()=>{ctx.beginPath();ctx.moveTo(-24,-24);ctx.lineTo(-17,-52);ctx.lineTo(9,-52);ctx.lineTo(24,-22);ctx.moveTo(-4,-52);ctx.lineTo(-4,-25);ctx.moveTo(-17,-52);ctx.lineTo(9,-26);};
 ctx.strokeStyle='#151515';ctx.lineWidth=5;cage();ctx.stroke();ctx.strokeStyle='#5a5a5a';ctx.lineWidth=2;cage();ctx.stroke();
 ctx.fillStyle='#c0392b';ctx.beginPath();ctx.arc(-9,-36,6.5,0,7);ctx.fill();ctx.fillStyle='#9fd3e0';ctx.fillRect(-6,-38,7,3.5);ctx.fillStyle='#fff';ctx.fillRect(-15,-37,4,1.5);
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(16,-17,5.5,0,7);ctx.fill();ctx.fillStyle='#111';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText('7',16,-14);
 ctx.fillStyle='#fff7c8';for(let k=0;k<3;k++)ctx.fillRect(-13+k*7,-57,5,4);
 if(l.armor>=1)plate(-30,-22,26,10);
 if(l.armor>=2){ctx.strokeStyle='#3a3f44';ctx.lineWidth=1.5;ctx.beginPath();for(let k=-14;k<=6;k+=5){ctx.moveTo(k,-51);ctx.lineTo(k,-30);}ctx.stroke();}
 if(l.armor>=3)ram(42,-20,-6);
 if(l.armor>=4)plate(-18,-57,28,4);
 if(l.armor>=5)spikes(-36,-6,-26);
 ctx.fillStyle='#fff7c8';ctx.fillRect(38,-20,5,5);ctx.fillStyle='#e22';ctx.fillRect(-41,-20,3,5);
}
function bodyBus(v,l,live){
 if(l.nitro)tank(-62,-76,live);
 ctx.fillStyle='#333';ctx.fillRect(-72,-14,7,4);
 ctx.fillStyle=grad(-64,-8,v.col);ctx.strokeStyle='#2a1a00';ctx.lineWidth=3;ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(-66,-64);ctx.lineTo(58,-64);ctx.quadraticCurveTo(66,-62,68,-50);ctx.lineTo(70,-8);ctx.lineTo(-66,-8);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(255,250,220,0.65)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-63,-61);ctx.lineTo(56,-61);ctx.stroke();
 const wg=glass(-58,-43);
 for(let k=0;k<6;k++){const x=-60+k*17;ctx.fillStyle=wg;ctx.fillRect(x,-58,13,15);ctx.strokeStyle='#2a1a00';ctx.lineWidth=1.5;ctx.strokeRect(x,-58,13,15);
  if(hash(k+3)<0.5){ctx.fillStyle='rgba(60,80,50,0.8)';ctx.beginPath();ctx.arc(x+6.5,-46,4,Math.PI,0);ctx.fill();}}
 ctx.fillStyle='#1d1d1d';ctx.beginPath();ctx.arc(56,-47,5,0,7);ctx.fill();
 ctx.fillStyle=wg;ctx.globalAlpha=0.85;ctx.beginPath();ctx.moveTo(53,-59);ctx.lineTo(60,-59);ctx.quadraticCurveTo(65,-57,66,-48);ctx.lineTo(67,-40);ctx.lineTo(53,-40);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
 ctx.strokeStyle='#2a1a00';ctx.lineWidth=2;ctx.strokeRect(40,-56,11,46);ctx.beginPath();ctx.moveTo(45.5,-56);ctx.lineTo(45.5,-10);ctx.stroke();
 ctx.fillStyle='#1a1a1a';ctx.fillRect(-66,-33,136,3);ctx.fillRect(-66,-25,136,2);
 ctx.font='bold 8px "Black Ops One",Impact,sans-serif';ctx.textAlign='center';ctx.fillText('ÉCOLE',-12,-35.5);
 ctx.fillStyle='#d22';ctx.fillRect(-64,-69,7,5);ctx.fillRect(48,-69,7,5);
 ctx.fillStyle='rgba(50,28,14,0.6)';ctx.beginPath();ctx.ellipse(-48,-10,16,4,0,0,7);ctx.ellipse(48,-10,16,4,0,0,7);ctx.fill();
 const ao=ctx.createLinearGradient(0,-18,0,-8);ao.addColorStop(0,'rgba(0,0,0,0)');ao.addColorStop(1,'rgba(0,0,0,0.45)');ctx.fillStyle=ao;ctx.fillRect(-66,-18,136,10);
 ctx.fillStyle=sheen(-30,-64,20,-8);ctx.beginPath();ctx.moveTo(-10,-64);ctx.lineTo(4,-64);ctx.lineTo(-22,-8);ctx.lineTo(-36,-8);ctx.fill();
 const cb=ctx.createLinearGradient(0,-14,0,-6);cb.addColorStop(0,'#f4f4f4');cb.addColorStop(1,'#7a7a7a');ctx.fillStyle=cb;ctx.fillRect(68,-14,5,8);ctx.fillRect(-70,-14,5,8);
 ctx.fillStyle='#1a1a1a';ctx.fillRect(68,-56,3,10);ctx.fillRect(70,-50,5,6);
 if(l.armor>=1){plate(-40,-23,30,12);plate(0,-23,30,12);}
 if(l.armor>=2){ctx.strokeStyle='#2a2f34';ctx.lineWidth=1.5;ctx.beginPath();for(let k=0;k<6;k++){const x=-60+k*17;ctx.moveTo(x+4.5,-58);ctx.lineTo(x+4.5,-43);ctx.moveTo(x+9,-58);ctx.lineTo(x+9,-43);}ctx.stroke();}
 if(l.armor>=3)ram(70,-30,-4);
 if(l.armor>=4)plate(-50,-69,60,5);
 if(l.armor>=5)spikes(-60,50,-64);
 ctx.fillStyle='#fff7c8';ctx.fillRect(66,-24,5,7);ctx.fillStyle='#e22';ctx.fillRect(-68,-26,4,8);
}
function struts(v){for(const x of [-v.WB/2,v.WB/2]){ctx.strokeStyle='#1a1a1a';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x*0.94,-v.strut);ctx.stroke();
 ctx.strokeStyle='#d0b040';ctx.lineWidth=2;ctx.beginPath();const n=Math.max(3,Math.round(v.strut/4));for(let k=0;k<n;k++){const yy=-2-k*(v.strut-4)/n;ctx.moveTo(x-3.5,yy);ctx.lineTo(x+3.5,yy-1.5);}ctx.stroke();}}
function wheel(x,rot,v,l){const r=v.R,sc=r/15;ctx.save();ctx.translate(x,0);ctx.rotate(rot);
 const kn=(v.id==='monster'?11:6)+l.tires*2;ctx.fillStyle='#111';
 for(let k=0;k<kn;k++){ctx.save();ctx.rotate(k/kn*Math.PI*2);ctx.fillRect(-2.5*sc,-r-(1.5+l.tires*0.4)*sc,5*sc,4*sc);ctx.restore();}
 const tg=ctx.createRadialGradient(-3*sc,-3*sc,2,0,0,r);tg.addColorStop(0,'#3a3a3a');tg.addColorStop(1,'#0c0c0c');ctx.fillStyle=tg;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,0.08)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,r*0.82,0,7);ctx.stroke();
 const rg=ctx.createRadialGradient(-2*sc,-2*sc,1,0,0,r*0.58);rg.addColorStop(0,v.rim[0]);rg.addColorStop(1,v.rim[1]);ctx.fillStyle=rg;ctx.beginPath();ctx.arc(0,0,r*0.56,0,7);ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,0.55)';ctx.lineWidth=2*sc;ctx.beginPath();for(let k=0;k<5;k++){const a=k/5*Math.PI*2;ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*r*0.55,Math.sin(a)*r*0.55);}ctx.stroke();
 ctx.fillStyle='#222';ctx.beginPath();ctx.arc(0,0,2.5*sc,0,7);ctx.fill();
 ctx.fillStyle='#bbb';for(let k=0;k<5;k++){const a=k/5*Math.PI*2+0.6;ctx.beginPath();ctx.arc(Math.cos(a)*r*0.3,Math.sin(a)*r*0.3,0.9*sc,0,7);ctx.fill();}
 ctx.restore();
 ctx.strokeStyle='rgba(255,255,255,0.18)';ctx.lineWidth=1.5*sc;ctx.beginPath();ctx.arc(x,0,r-1,Math.PI*1.1,Math.PI*1.6);ctx.stroke();}
function bloodOn(v,kills){const n=Math.min(kills,16);for(let k=0;k<n;k++){const x=-v.len*0.85+hash(k*3.3+1)*v.len*1.7,y=v.sp[0]+hash(k*5.1+2)*(v.sp[1]-v.sp[0]),r=1.5+hash(k*7.7)*3.5;
 ctx.fillStyle=k%3?'rgba(120,14,8,0.65)':'rgba(70,95,25,0.6)';ctx.beginPath();ctx.ellipse(x,y,r*1.4,r,hash(k)*3,0,7);ctx.fill();ctx.fillRect(x-0.6,y,1.2,r*1.8);}}
function arches(v){ctx.fillStyle='rgba(10,5,3,0.95)';for(const x of [-v.WB/2,v.WB/2]){ctx.beginPath();ctx.arc(x,-1,v.R+4,Math.PI,0);ctx.fill();}
 ctx.strokeStyle='rgba(255,255,255,0.12)';ctx.lineWidth=1.2;for(const x of [-v.WB/2,v.WB/2]){ctx.beginPath();ctx.arc(x,-1,v.R+4.5,Math.PI*1.1,Math.PI*1.9);ctx.stroke();}}
function sheen(x0,y0,x1,y1){const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,0.22)');g.addColorStop(1,'rgba(255,255,255,0)');return g;}
function drawVehicleLocal(v,l,kills,rots,live){
 if(live){const [lx,ly]=v.light;const lg=ctx.createLinearGradient(lx,0,lx+190,0);lg.addColorStop(0,'rgba(255,240,180,0.4)');lg.addColorStop(1,'rgba(255,240,180,0)');
  ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(lx,ly-3);ctx.lineTo(lx+190,ly-40);ctx.lineTo(lx+190,ly+36);ctx.lineTo(lx,ly+5);ctx.fill();
  ctx.fillStyle='rgba(255,240,180,0.45)';ctx.beginPath();ctx.arc(lx+1,ly,7,0,7);ctx.fill();}
 struts(v);
 if(v.id==='monster'){ctx.fillStyle='#1d1d1d';ctx.fillRect(-v.WB/2-4,-v.strut-4,v.WB+8,6);ctx.save();ctx.translate(0,-22);bodyPickup(v,l,live);bloodOn(v,kills);ctx.restore();}
 else{if(v.id==='buggy')bodyBuggy(v,l,live);else if(v.id==='bus')bodyBus(v,l,live);else bodyPickup(v,l,live);bloodOn(v,kills);if(v.id!=='buggy')arches(v);}
 wheel(-v.WB/2,rots[0],v,l);wheel(v.WB/2,rots[1],v,l);
}
function drawCar(){
 const A=car.A,B=car.B,mx=(A.x+B.x)/2,my=(A.y+B.y)/2,ang=Math.atan2(B.y-A.y,B.x-A.x),v=S.v;
 const gh=getH(mx),hgt=Math.max(0,my-gh-R);const sa=Math.max(0,0.45-hgt/500);
 if(sa>0){ctx.fillStyle='rgba(0,0,0,'+sa+')';ctx.beginPath();ctx.ellipse(X(mx),Y(gh)+2,(v.len+8-Math.min(30,hgt/10))*zoom,6*zoom,0,0,7);ctx.fill();}
 ctx.save();ctx.translate(X(mx),Y(my));ctx.rotate(-ang);ctx.scale(zoom,zoom);
 drawVehicleLocal(v,save.lv,game.kills,[A.rot,B.rot],true);
 ctx.restore();
}
function drawPreview(cvs,v){
 const r=cvs.getBoundingClientRect(),w=r.width||160,h=r.height||84,d=Math.min(window.devicePixelRatio||1,2);cvs.width=Math.round(w*d);cvs.height=Math.round(h*d);
 const c=cvs.getContext('2d'),top=v.roof+(v.id==='monster'?30:22),s=Math.min(w/(v.len*2+60),h/(top+v.R+14));
 ctx=c;c.setTransform(d*s,0,0,d*s,w/2*d,(h-6)*d-v.R*d*s);
 c.fillStyle='rgba(0,0,0,0.4)';c.beginPath();c.ellipse(0,v.R,v.len*1.1,5,0,0,7);c.fill();
 drawVehicleLocal(v,save.lv,0,[0.3,0.9],false);ctx=mainCtx;
}
function drawAmb(st){
 if(st.amb==='rain'){ctx.strokeStyle='rgba(180,200,255,0.35)';ctx.lineWidth=1.2;ctx.beginPath();for(const p of amb){ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+4,p.y-16);}ctx.stroke();}
 else if(st.amb==='ember'){ctx.save();ctx.globalCompositeOperation='lighter';for(const p of amb){const s=1.2+p.s*2.2;ctx.fillStyle='rgba(255,'+Math.round(120+p.s*80)+',40,'+(0.5+0.4*Math.sin(performance.now()/150+p.s*20))+')';ctx.beginPath();ctx.arc(p.x,p.y,s,0,7);ctx.fill();}ctx.restore();}
 else{ctx.fillStyle=st.amb==='ash'?'rgba(200,200,190,0.45)':'rgba(255,225,180,0.25)';for(const p of amb){const s=1+p.s*2;ctx.fillRect(p.x,p.y,s,s);}}
}
function drawVig(c){
 if(vigK!==W+'x'+H+c){vigK=W+'x'+H+c;vig=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.35,W/2,H/2,Math.max(W,H)*0.75);vig.addColorStop(0,'rgba('+c+',0)');vig.addColorStop(1,'rgba('+c+',0.6)');}
 ctx.fillStyle=vig;ctx.fillRect(0,0,W,H);
}
function render(){
 ctx.setTransform(DPR,0,0,DPR,0,0);
 if(!game){drawMenuBg();drawVig('0,0,0');return;}
 const st=STAGES[game.si];
 const shx=(Math.random()-.5)*cam.sh,shy=(Math.random()-.5)*cam.sh;
 drawBg(st);drawNear(st);
 ctx.save();ctx.translate(shx,shy);
 drawSigns(st);drawTerrain(st);drawProps(st);
 for(const p of parts)if(p.st===1){ctx.fillStyle=p.c;ctx.globalAlpha=Math.min(1,p.life);ctx.beginPath();ctx.ellipse(X(p.x),Y(p.y),p.s*zoom*1.4,p.s*zoom*0.5,0,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 const camR=cam.x+W/zoom+100;
 for(const z of zombies)if(z.x>cam.x-100&&z.x<camR)drawZombie(z);
 drawCar();
 for(const p of parts){if(p.st===1)continue;ctx.globalAlpha=p.st===2?Math.max(0,p.life/p.max):1;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(X(p.x),Y(p.y),p.s*zoom,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 ctx.textAlign='center';ctx.font=`${Math.max(14,22*zoom)}px "Black Ops One",Impact,sans-serif`;
 for(const t of texts){ctx.globalAlpha=Math.min(1,t.life*2);ctx.fillStyle='#000';ctx.fillText(t.t,X(t.x)+2,Y(t.y)+2);ctx.fillStyle=t.c;ctx.fillText(t.t,X(t.x),Y(t.y));}
 ctx.globalAlpha=1;ctx.restore();
 drawAmb(st);drawFore();
 if(game.nitroOn){ctx.strokeStyle='rgba(255,255,255,0.3)';ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<14;k++){const y=Math.random()*H,x=Math.random()*W*1.2,l=60+Math.random()*160;ctx.moveTo(x,y);ctx.lineTo(x-l,y);}ctx.stroke();}
 drawVig(st.vig);
 if(game.flash>0.02){ctx.fillStyle='rgba(210,220,255,'+game.flash*0.45+')';ctx.fillRect(0,0,W,H);}
 if(game.fuel<=0&&!game.over){ctx.fillStyle='rgba(255,80,60,'+(0.5+0.5*Math.sin(performance.now()/120))+')';ctx.font=`${Math.max(18,30*zoom)}px "Black Ops One",Impact,sans-serif`;ctx.textAlign='center';ctx.fillText('PLUS D\'ESSENCE !',W/2,H*0.3);}
}
let menuT=0;
function drawMenuBg(){const st=STAGES[Math.min(selStage,STAGES.length-1)];menuT+=0.6;cam.x=menuT;cam.y=0;drawBg(st);drawNear(st);}

