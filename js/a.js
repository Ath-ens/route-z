'use strict';
const $=id=>document.getElementById(id);
const cv=$('c');const mainCtx=cv.getContext('2d');let ctx=mainCtx;
let W=0,H=0,DPR=1,zoom=1;
function resize(){DPR=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);zoom=Math.max(0.35,Math.min(W,H*1.7)/950);}
addEventListener('resize',resize);resize();

// ---------- constants ----------
let R=15, WB=64;
const SEG=24, PXM=20, GRAV=1100, PH=1/120, START=100;
const STAGES=[
 {name:'Banlieue morte',goal:700,sky:['#1d1530','#5b2c4a','#e27a3f'],sun:'#ffcf7a',far:'#3a2440',mid:'#25182c',ground:'#2e2018',top:'#4a4340',edge:'#8a7d6a',zd:1,amp:1,seed:11,deco:'house',road:true,amb:'dust',vig:'20,5,25'},
 {name:'Désert rouge',goal:1200,sky:['#3a1410','#a3361e','#f3a44a'],sun:'#fff0b0',far:'#7a2e1c',mid:'#4f1d12',ground:'#4a2212',top:'#b8682f',edge:'#e0a060',zd:1.35,amp:1.3,seed:23,deco:'mesa',road:false,amb:'dust',vig:'45,12,0'},
 {name:'Forêt en feu',goal:1700,sky:['#12060a','#4a1410','#d2481c'],sun:'#ffb070',far:'#2a0e10',mid:'#160708',ground:'#1e120e',top:'#3e2a1c',edge:'#8a5a32',zd:1.6,amp:1.45,seed:29,deco:'forest',road:false,amb:'ember',vig:'60,8,0'},
 {name:'Ville en ruines',goal:2300,sky:['#0c1414','#1e3330','#5f7a52'],sun:'#d9f0b0',far:'#1d2b29',mid:'#121c1b',ground:'#181b19',top:'#3c403c',edge:'#7d8a76',zd:1.9,amp:1.6,seed:37,deco:'city',road:true,amb:'ash',vig:'0,18,12'},
 {name:'Autoroute finale',goal:3000,sky:['#0a0d1c','#2a2550','#c25a6a'],sun:'#ffd0e0',far:'#1d1a38',mid:'#100e22',ground:'#16141c',top:'#38363f',edge:'#8a86a0',zd:2.3,amp:1.85,seed:51,deco:'highway',road:true,amb:'rain',vig:'12,6,35'},
];
const CARS=[
 {id:'pickup',name:'Pick-up rouillé',desc:'Le bon vieux tas de rouille. Équilibré.',unlock:0,R:15,WB:64,len:52,ch:16,hh:24,roof:32,strut:12,pow:1,vmax:1,fuel:1,grip:1,slow:1,tilt:1,col:['#f29455','#c4572a','#6e270d'],rim:['#e0e0e0','#6f6f6f'],nz:[-58,-38.5],light:[56,-21],sp:[-27,-10]},
 {id:'buggy',name:'Buggy des dunes',desc:'Léger et nerveux, accroche partout. Petit réservoir.',unlock:1,R:17,WB:60,len:46,ch:14,hh:20,roof:34,strut:14,pow:1.15,vmax:1.12,fuel:0.8,grip:1.35,slow:1.3,tilt:1.3,col:['#ffe680','#e0b020','#6a5208'],rim:['#ffb070','#a04010'],nz:[-38,-45.5],light:[42,-17],sp:[-22,-10]},
 {id:'bus',name:'Bus scolaire',desc:'Énorme réservoir, écrase les hordes sans ralentir.',unlock:2,R:16,WB:96,len:76,ch:30,hh:34,roof:46,strut:10,pow:0.95,vmax:0.95,fuel:1.7,grip:1,slow:0.35,tilt:0.7,col:['#ffe066','#f0a800','#7a5200'],rim:['#dddddd','#777777'],nz:[-70,-69.5],light:[69,-20],sp:[-56,-12]},
 {id:'monster',name:'Monster truck',desc:'Roues géantes, puissance folle. Passe partout.',unlock:4,R:24,WB:76,len:58,ch:38,hh:28,roof:56,strut:34,pow:1.35,vmax:1.15,fuel:1.25,grip:1.45,slow:0.55,tilt:1.1,col:['#8fe6ff','#2a8ad0','#103a60'],rim:['#ff7070','#901010'],nz:[-58,-60.5],light:[56,-43],sp:[-27,-10]},
];
const UPG=[
 {id:'engine',name:'⚙️ Moteur',desc:'Accélération et vitesse max',costs:[120,300,650,1300,2600]},
 {id:'fuel',name:'⛽ Réservoir',desc:'Rouler plus longtemps',costs:[100,250,550,1100,2200]},
 {id:'tires',name:'🛞 Pneus',desc:'Accroche dans les montées',costs:[110,280,600,1200,2400]},
 {id:'armor',name:'🛡️ Blindage',desc:'Les zombies te freinent moins',costs:[130,320,700,1400,2800]},
 {id:'nitro',name:'🚀 Nitro',desc:'Poussée de fusée (même en l\'air)',costs:[200,450,900,1800,3500]},
];
const SHIRTS=['#5a6b8c','#8c5a5a','#6b6b4a','#4a6b6b','#7a5a8c','#8c7a4a','#a04040','#3e5a3e'];
const SKINS=['#8fb26b','#9cae6c','#7fa07a','#a3b483','#88a060'];

// ---------- save ----------
let save={money:0,lv:{engine:0,fuel:0,tires:0,armor:0,nitro:0},stage:0,best:[0,0,0,0,0],done:false,cars:['pickup'],car:'pickup'};
let selStage=0;
try{const s=JSON.parse(localStorage.getItem('routez_v1'));if(s){save=Object.assign(save,s);save.lv=Object.assign({engine:0,fuel:0,tires:0,armor:0,nitro:0},s.lv||{});
 const b=[0,0,0,0,0];(s.best||[]).forEach((v,i)=>{if(i<5)b[i]=v;});save.best=b;
 if(!Array.isArray(save.cars))save.cars=['pickup'];if(!CARS.find(c=>c.id===save.car))save.car='pickup';save.stage=Math.min(save.stage||0,STAGES.length-1);}}catch(e){}
function persist(){try{localStorage.setItem('routez_v1',JSON.stringify(save))}catch(e){}}
selStage=save.stage;
function completed(){return save.done?STAGES.length:save.stage;}
function owns(v){return save.cars.includes(v.id)||completed()>=v.unlock;}
function veh(){return CARS.find(c=>c.id===save.car)||CARS[0];}
function stats(){const l=save.lv,v=veh();return{v,power:(720+l.engine*190)*v.pow,vmax:(390+l.engine*80)*v.vmax,fuel:(9+l.fuel*5)*v.fuel,grip:(0.55+l.tires*0.12)*v.grip,slow:Math.max(0.02,(0.30-l.armor*0.05)*v.slow),nitro:l.nitro?1.2+l.nitro*0.9:0,nitroF:1700,tilt:v.tilt};}

// ---------- rng ----------
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(i){let x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}

// ---------- world ----------
let ter=new Float32Array(10), zombies=[], parts=[], texts=[], props=[];
function genTerrain(si){
 const st=STAGES[si],rnd=mulberry(st.seed);
 const total=st.goal*PXM+START+3000, n=Math.ceil(total/SEG)+3;
 ter=new Float32Array(n);
 const CS=520,nc=Math.ceil(total/CS)+3,ctrl=[0,0];let base=0;
 for(let i=2;i<nc;i++){const x=i*CS,amp=Math.min(50+x*0.004,220)*st.amp;base+=(rnd()-0.5)*1.2*amp;ctrl.push(base);}
 for(let i=0;i<n;i++){const x=i*SEG,c=Math.floor(x/CS),f=x/CS-c,t=(1-Math.cos(f*Math.PI))/2,fade=Math.min(1,x/1500);
  ter[i]=ctrl[c]*(1-t)+ctrl[c+1]*t+(Math.sin(x*0.011+si*2)*10+Math.sin(x*0.037+1)*4)*fade;}
 let x=1800;
 while(true){x+=1000+rnd()*1700;if(x>total-1500)break;
  const rl=150+rnd()*110,rh=(35+rnd()*45)*(0.8+st.amp*0.3),i0=Math.floor(x/SEG),m=Math.max(2,Math.floor(rl/SEG));
  for(let k=0;k<=m;k++)ter[i0+k]+=rh*(k/m)*(k/m);ter[i0+m+1]+=rh*0.35;}
 zombies=[];let zx=900;
 while(zx<total-600){zx+=(110+rnd()*380)/st.zd;const cnt=rnd()<0.25?2+Math.floor(rnd()*3):1;
  for(let k=0;k<cnt;k++){const r=rnd(),ty=r<0.12+si*0.03?'fat':r<0.24+si*0.05?'run':'z';
   const zz={x:zx+k*34,y:0,st:0,ty,fat:ty==='fat',ph:rnd()*6,sp:ty==='run'?70+rnd()*50:12+rnd()*22,col:SHIRTS[Math.floor(rnd()*SHIRTS.length)],skin:SKINS[Math.floor(rnd()*SKINS.length)],hair:Math.floor(rnd()*3),vx:0,vy:0,rot:0,rv:0,t:0};
   zz.y=getH(zz.x);zombies.push(zz);}
  zx+=cnt*34;}
 let cx=1300;
 while(true){cx+=700+rnd()*1300;if(cx>total-900)break;const nn=1+Math.floor(rnd()*3);
  for(let k=0;k<nn;k++){const c={x:cx+k*29,y:0,st:0,ty:'crate',fat:false,ph:0,sp:0,vx:0,vy:0,rot:0,rv:0,t:0};c.y=getH(c.x);zombies.push(c);}}
 // scenery props on the roadside (no collision)
 const kinds={house:['wreck','barrel','tires','cone','fence','sign'],mesa:['wreck','barrel','tires','sign','skull'],forest:['wreck','barrel','fence','log','log'],city:['wreck','barrel','tires','cone','sign'],highway:['wreck','wreck','cone','barrel','tires','sign']}[st.deco];
 props=[];let qx=500;
 while(true){qx+=240+rnd()*480;if(qx>total-300)break;props.push({x:qx,k:kinds[Math.floor(rnd()*kinds.length)],s:rnd(),f:rnd()<0.5});}
}
function getH(x){const f=x/SEG;if(f<=0)return ter[0];const i=f|0;if(i>=ter.length-1)return ter[ter.length-1];return ter[i]+(ter[i+1]-ter[i])*(f-i);}

// ---------- game state ----------
let state='title',game=null,car=null,S=null;const cam={x:0,y:0,y0:0,sh:0};
function mkW(x){const y=getH(x)+R;return{x,y,px:x,py:y,g:false,nx:0,ny:1,rot:0}}
function startRun(si){
 S=stats();R=S.v.R;WB=S.v.WB;genTerrain(si);parts=[];texts=[];
 car={A:mkW(START-WB/2),B:mkW(START+WB/2),roof:false};
 game={si,dist:0,kills:0,cash:0,fuel:S.fuel,nitro:S.nitro,out:0,flip:0,pd:0,pt:0,over:false,nitroOn:false,thr:0,tiltS:0,flash:0};
 cam.x=START-(W*0.95)/zoom;cam.y=getH(START)-(H*0.42)/zoom;cam.y0=cam.y;lastCamX=cam.x;initAmb(STAGES[si]);
 $('nitroBar').style.opacity=S.nitro?1:0.3;
 show(null);$('hud').classList.remove('hidden');$('ctrl').classList.remove('hidden');$('garBtn').classList.add('hidden');
 state='play';setMusic('play');
 const g=$('go');g.innerHTML='<small>'+STAGES[si].name.toUpperCase()+'</small>C\'EST PARTI !';g.classList.remove('anim');void g.offsetWidth;g.classList.add('anim');
}

// ---------- physics ----------
function collide(w){
 const i0=Math.floor(w.x/SEG)-2;
 for(let i=i0;i<=i0+4;i++){
  if(i<0||i>=ter.length-1)continue;
  const x1=i*SEG,y1=ter[i],sx=SEG,sy=ter[i+1]-y1,sl=Math.hypot(sx,sy),snx=-sy/sl,sny=sx/sl;
  let t=((w.x-x1)*sx+(w.y-y1)*sy)/(sx*sx+sy*sy);t=Math.max(0,Math.min(1,t));
  const cx=x1+sx*t,cy=y1+sy*t,dx=w.x-cx,dy=w.y-cy,d=Math.hypot(dx,dy);
  if(d<R){let nx,ny;
   const side=(w.x-x1)*snx+(w.y-y1)*sny;
   if(side<0||d<0.001){nx=snx;ny=sny;w.x+=nx*(R-side);w.y+=ny*(R-side);}
   else{nx=dx/d;ny=dy/d;w.x+=nx*(R-d);w.y+=ny*(R-d);}
   w.g=true;w.nx=nx;w.ny=ny;}
 }
 const h=getH(w.x);if(w.y<h){w.y=h+R;w.g=true;w.nx=0;w.ny=1;}
}
function physStep(dt){
 const A=car.A,B=car.B,inp=game.over?{}:input;
 const thr=(inp.gas&&game.fuel>0)?1:0;game.thr=thr;
 if(thr)game.fuel=Math.max(0,game.fuel-dt);
 const nit=!!(inp.nitro&&game.nitro>0);game.nitroOn=nit;if(nit)game.nitro=Math.max(0,game.nitro-dt);
 let dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1;
 const ax=dx/L,ay=dy/L,pnx=-ay,pny=ax;
 const tilt=(inp.left?1:0)-(inp.right?1:0);
 const both=A.g&&B.g,any=A.g||B.g;
 // smooth tilt: steer the car's spin rate toward a target instead of kicking it
 game.tiltS+=(tilt-game.tiltS)*Math.min(1,dt*7);
 const rvx=(B.x-B.px)-(A.x-A.px),rvy=(B.y-B.py)-(A.y-A.py),om=(rvx*pnx+rvy*pny)/dt/WB;
 let T=0;
 if(Math.abs(game.tiltS)>0.03){const wT=game.tiltS*(any?1.7:3.6)*S.tilt;T=(wT-om)*(any?900:1300);}
 else if(!any)T=-om*110;
 const Tm=any?900:2600;T=Math.max(-Tm,Math.min(Tm,T));
 for(const w of [A,B]){
  const vx=w.x-w.px,vy=w.y-w.py;let fx=0,fy=-GRAV;
  if(w.g&&thr){const tx=w.ny,ty=-w.nx,vt=(vx*tx+vy*ty)/dt;
   if(vt<S.vmax){const trac=S.grip*1500*Math.max(0.3,w.ny);const a=Math.min(S.power,trac)*(both?1:1.5);fx+=tx*a;fy+=ty*a;}}
  if(nit){fx+=ax*S.nitroF;fy+=ay*S.nitroF;}
  const s=w===B?1:-1;fx+=pnx*T*s;fy+=pny*T*s;
  w.px=w.x;w.py=w.y;w.x+=vx*0.9997+fx*dt*dt;w.y+=vy*0.9997+fy*dt*dt;w.g=false;
  if(!w.g&&thr)w.rot+=0.25;
 }
 for(let it=0;it<4;it++){
  dx=B.x-A.x;dy=B.y-A.y;L=Math.hypot(dx,dy)||1;const d=(L-WB)/L*0.5;
  A.x+=dx*d;A.y+=dy*d;B.x-=dx*d;B.y-=dy*d;collide(A);collide(B);
 }
 for(const w of [A,B]){
  let vx=w.x-w.px,vy=w.y-w.py;
  if(w.g){const vn=vx*w.nx+vy*w.ny;if(vn<0){vx-=w.nx*vn;vy-=w.ny*vn;}
   const tx=w.ny,ty=-w.nx,vt=vx*tx+vy*ty;
   if(!thr){vx-=tx*vt*0.0015;vy-=ty*vt*0.0015;}
   w.rot+=vt/R;w.px=w.x-vx;w.py=w.y-vy;}
 }
 // roof contact
 const mx=(A.x+B.x)/2,my=(A.y+B.y)/2;dx=B.x-A.x;dy=B.y-A.y;L=Math.hypot(dx,dy)||1;
 const rx=mx-dy/L*S.v.roof,ry=my+dx/L*S.v.roof,hr=getH(rx);
 car.roof=ry<hr+3;
 if(car.roof){const pen=hr+3-ry;A.y+=pen;B.y+=pen;A.py+=pen;B.py+=pen;
  for(const w of [A,B]){w.px+=(w.x-w.px)*0.04;}}
}

