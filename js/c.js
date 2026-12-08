'use strict';
// ---------- audio (original procedural action track) ----------
let AC=null,mGain,musBus,musFilt,sfxBus,noiseBuf,distCurve,engOsc,engGain,nitGain,bassIn,chordIn,leadIn,muted=false,step=0,nextT=0,musicMode='menu',schedId=0;
try{muted=localStorage.getItem('routez_mute')==='1'}catch(e){}
function mkCurve(k){const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/n*2-1;c[i]=(1+k)*x/(1+k*Math.abs(x));}return c;}
function distBus(cut,vol,k){const inp=AC.createGain(),ws=AC.createWaveShaper(),f=AC.createBiquadFilter(),g=AC.createGain();ws.curve=mkCurve(k);ws.oversample='2x';f.type='lowpass';f.frequency.value=cut;g.gain.value=vol;inp.connect(ws);ws.connect(f);f.connect(g);g.connect(musBus);return inp;}
function audioInit(){
 if(AC){if(AC.state!=='running')AC.resume();return;}
 try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=3;comp.attack.value=0.01;comp.release.value=0.2;
 mGain=AC.createGain();mGain.gain.value=muted?0:0.9;comp.connect(mGain);mGain.connect(AC.destination);
 musFilt=AC.createBiquadFilter();musFilt.type='lowpass';musFilt.frequency.value=musicMode==='play'?16000:1100;
 musBus=AC.createGain();musBus.gain.value=0.5;const shelf=AC.createBiquadFilter();shelf.type='highshelf';shelf.frequency.value=4500;shelf.gain.value=5;musBus.connect(shelf);shelf.connect(musFilt);musFilt.connect(comp);
 sfxBus=AC.createGain();sfxBus.gain.value=0.8;sfxBus.connect(comp);
 noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 // shared instrument buses (one distortion each, not one per note)
 bassIn=distBus(420,0.55,2);chordIn=distBus(1900,0.6,1.5);
 leadIn=AC.createGain();const lf=AC.createBiquadFilter();lf.type='lowpass';lf.frequency.value=7000;const dl=AC.createDelay(1),fb=AC.createGain(),wet=AC.createGain();
 dl.delayTime.value=60/152*0.75;fb.gain.value=0.32;wet.gain.value=0.3;leadIn.connect(lf);lf.connect(musBus);lf.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(musBus);
 engOsc=AC.createOscillator();engOsc.type='sawtooth';engOsc.frequency.value=40;const ef=AC.createBiquadFilter();ef.type='lowpass';ef.frequency.value=480;
 engGain=AC.createGain();engGain.gain.value=0;engOsc.connect(ef);ef.connect(engGain);engGain.connect(sfxBus);engOsc.start();
 const ns=AC.createBufferSource();ns.buffer=noiseBuf;ns.loop=true;const nf=AC.createBiquadFilter();nf.type='bandpass';nf.frequency.value=900;nf.Q.value=0.7;
 nitGain=AC.createGain();nitGain.gain.value=0;ns.connect(nf);nf.connect(nitGain);nitGain.connect(sfxBus);ns.start();
 nextT=AC.currentTime+0.1;step=0;schedId=setInterval(sched,25);
}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else{AC.resume();nextT=AC.currentTime+0.05;}});
function setMusic(m){musicMode=m;if(AC)musFilt.frequency.setTargetAtTime(m==='play'?16000:1100,AC.currentTime,0.25);}
function toggleMute(){muted=!muted;try{localStorage.setItem('routez_mute',muted?'1':'0')}catch(e){}$('snd').textContent=muted?'🔇':'🔊';if(AC)mGain.gain.setTargetAtTime(muted?0:0.9,AC.currentTime,0.05);}
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec);}
function noise(t,type,freq,peak,dec,out){const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=AC.createGain();env(g,t,0.002,peak,dec);s.connect(f);f.connect(g);g.connect(out||musBus);s.start(t,Math.random()*0.5);s.stop(t+dec+0.05);}
function kick(t){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(42,t+0.11);env(g,t,0.002,1,0.26);o.connect(g);g.connect(musBus);o.start(t);o.stop(t+0.32);noise(t,'highpass',3000,0.12,0.012);}
function snare(t,v){v=v||1;noise(t,'highpass',1400,0.6*v,0.17);noise(t,'bandpass',4500,0.25*v,0.08);const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(160,t+0.06);env(g,t,0.002,0.4*v,0.08);o.connect(g);g.connect(musBus);o.start(t);o.stop(t+0.12);}
function hat(t,open,v){noise(t,'highpass',7000,(open?0.22:0.14)*(v||1),open?0.22:0.04);}
function crash(t){noise(t,'highpass',4500,0.4,1.6);}
function tom(t,f){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*0.6,t+0.2);env(g,t,0.002,0.6,0.22);o.connect(g);g.connect(musBus);o.start(t);o.stop(t+0.28);}
function note(t,freqs,dur,type,peak,out,det){const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+0.008);g.gain.setValueAtTime(peak,t+dur*0.75);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);g.connect(out);
 for(const fr of freqs)for(const dt of det){const o=AC.createOscillator();o.type=type;o.frequency.value=fr;o.detune.value=dt;o.connect(g);o.start(t);o.stop(t+dur+0.05);}}
const BPM=152,SIX=60/BPM/4,F=n=>82.41*Math.pow(2,n/12),E4=n=>329.63*Math.pow(2,n/12);
// song: 32 bars = A (verse), A+lead, B (chorus), B+arp+fill
const ROOTS_A=[0,-4,-2,-5],ROOTS_B=[3,-2,-4,-5];
const BASS_A='x.xx.xx.x.xx.x.x',BASS_B='x.x.x.x.x.x.x.x.';
const KICK_A=[0,3,6,8,11,14],KICK_B=[0,2,6,8,10,14];
const LEAD_A=[[0,,,3,,,7,,10,,7,,5,,3,],[8,,,7,,,3,,0,,,,3,,5,],[7,,,5,,,2,,5,,7,,10,,12,],[11,,,,7,,,,6,,,,-1,,,]];
const PADS_A=[[12,15,19],[12,15,20],[14,17,22],[14,19,23]],PADS_B=[[15,19,22],[14,17,22],[12,15,20],[14,19,23]];
function pad(t,ns,dur,peak){const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+0.35);g.gain.setValueAtTime(peak,t+dur);g.gain.linearRampToValueAtTime(0.0001,t+dur+0.9);g.connect(chordIn);
 for(const n of ns)for(const [ty,dt] of [['sawtooth',-8],['triangle',7]]){const o=AC.createOscillator();o.type=ty;o.frequency.value=F(n);o.detune.value=dt;o.connect(g);o.start(t);o.stop(t+dur+1);}}
const LEAD_B=[[15,,,,14,,12,,10,,,,12,,14,],[12,,,,10,,8,,7,,,,8,,10,],[8,,,,10,,12,,14,,,,12,,10,],[11,,,,,,7,,6,,7,,11,,14,]];
function sched(){if(!AC||AC.state!=='running')return;if(nextT<AC.currentTime-0.05)nextT=AC.currentTime+0.05;let n=0;while(nextT<AC.currentTime+0.12&&n<8){playStep(step,nextT);nextT+=SIX;step=(step+1)%512;n++;}}
function playStep(s,t){
 const bar=Math.floor(s/16),st=s%16,sec=Math.floor(bar/8),b8=bar%8,ri=bar%4,isB=sec>=2,play=musicMode==='play';
 const root=(isB?ROOTS_B:ROOTS_A)[ri],chord=(isB?PADS_B:PADS_A)[ri];
 // smooth pad: one long chord per bar, slow attack and release so chords melt into each other
 if(st===0)pad(t,chord,SIX*15,play?0.07:0.06);
 if(play){
  if(st===0&&b8===0)crash(t);
  if((isB?KICK_B:KICK_A).includes(st))kick(t);
  const fill=sec===3&&b8===7&&st>=8;
  if(fill){tom(t,[220,220,180,180,140,140,110,110][st-8]);if(st%2===1)snare(t,0.5);}
  else{if(st===4||st===12)snare(t);if(ri===3&&st>=13&&!isB)snare(t,0.6);}
  if(isB)hat(t,st%4===2,st%2?0.6:1);else if(st%2===0)hat(t,st===14);
  // legato eighth-note bass (soft, no heavy distortion)
  if(st%2===0){const oct=(st===6||st===14)?12:0;note(t,[F(root+oct)],SIX*1.9,'sawtooth',0.32,bassIn,[-4,4]);}
  if(sec===1||sec===3){const n=(isB?LEAD_B:LEAD_A)[ri][st];if(n!=null)note(t,[E4(n)],SIX*2.6,'square',0.11,leadIn,[0,8]);}
  if(sec===3){const arp=[0,7,12,15,12,7,0,7][st%8];note(t,[E4(root+arp+12)],SIX*0.8,'triangle',0.08,leadIn,[0]);}
 }else{
  // menu: calm version, long bass notes, gentle arpeggio and soft hats
  if(st===0)note(t,[F(root)],SIX*15,'triangle',0.45,bassIn,[0]);
  if(st%2===0){const n=chord[(st/2)%3]+(st>=8?12:0);note(t,[F(n+12)],SIX*1.8,'triangle',0.05,leadIn,[0]);}
  if(st%4===2)hat(t,false,0.5);
 }
}
function sfxHit(fat){if(!AC)return;const t=AC.currentTime;noise(t,'lowpass',1300,fat?0.9:0.6,0.2,sfxBus);const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(40,t+0.18);env(g,t,0.002,0.8,0.2);o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+0.25);}
function audioFrame(sp){if(!AC)return;const t=AC.currentTime,on=state==='play'&&game&&!game.over;
 engOsc.frequency.setTargetAtTime(45+Math.min(sp,650)*0.13+(on&&game.thr?18:0),t,0.08);
 engGain.gain.setTargetAtTime(on?(game.thr?0.075:0.035):0,t,0.1);
 nitGain.gain.setTargetAtTime(on&&game.nitroOn?0.3:0,t,0.05);}

function sfxWood(){if(!AC)return;const t=AC.currentTime;noise(t,'bandpass',700,0.8,0.12,sfxBus);noise(t+0.03,'bandpass',1400,0.4,0.08,sfxBus);}
function sfxShutter(){if(!AC)return;const t=AC.currentTime;noise(t,'lowpass',450,0.45,0.4,sfxBus);noise(t+0.4,'bandpass',900,0.6,0.15,sfxBus);}

// ---------- loop ----------
let last=0,acc=0;
function frame(t){
 requestAnimationFrame(frame);
 const dt=Math.min(0.05,last?(t-last)/1000:0);last=t;
 if(state==='play'){acc+=dt;let n=0;while(acc>=PH&&n<8){physStep(PH);acc-=PH;n++;}if(n>=8)acc=0;update(dt);}
 render();
}
requestAnimationFrame(frame);

// ---------- input ----------
const input={gas:false,left:false,right:false,nitro:false},kb={},tc={};
function sync(){for(const k in input)input[k]=!!(kb[k]||tc[k]);for(const el of document.querySelectorAll('.btn'))el.classList.toggle('on',!!input[el.dataset.k]);}
const KM={ArrowUp:'gas',KeyW:'gas',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'nitro',ShiftLeft:'nitro',ShiftRight:'nitro'};
addEventListener('keydown',e=>{const k=KM[e.code];if(k){kb[k]=true;sync();if(state==='play')e.preventDefault();}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k){kb[k]=false;sync();}});
addEventListener('blur',()=>{for(const k in kb)kb[k]=false;for(const k in tc)tc[k]=0;sync();});
for(const el of document.querySelectorAll('.btn')){
 const k=el.dataset.k;const ids=new Set();
 const up=e=>{ids.delete(e.pointerId);tc[k]=ids.size;sync();};
 el.addEventListener('pointerdown',e=>{e.preventDefault();ids.add(e.pointerId);try{el.setPointerCapture(e.pointerId)}catch(_){}tc[k]=ids.size;sync();});
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
}
document.addEventListener('pointerdown',audioInit,true);addEventListener('keydown',audioInit,true);
$('snd').textContent=muted?'🔇':'🔊';$('snd').addEventListener('click',e=>{e.stopPropagation();toggleMute();});
for(const ev of ['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))e.preventDefault();},{passive:false});
let lastTouch=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lastTouch<350)e.preventDefault();lastTouch=n;},{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault());
document.addEventListener('contextmenu',e=>e.preventDefault());

// ---------- screens ----------
let busy=false;
function transition(fn){if(busy){fn();return;}busy=true;const s=$('shutter');s.classList.add('closed');sfxShutter();
 setTimeout(()=>{fn();setTimeout(()=>{s.classList.remove('closed');busy=false;},280);},460);}
function show(id){document.body.classList.toggle('playing',!id);for(const s of ['sTitle','sGarage','sResult','sLog'])$(s).classList.toggle('hidden',s!==id);}
function renderGarage(){
 $('wallet').textContent=save.money+' $';
 let sh='';STAGES.forEach((s,i)=>{const lock=i>save.stage;sh+=`<button class="stg ${i===selStage?'sel':''}" data-s="${i}" ${lock?'disabled':''}>${lock?'🔒 ':''}${i+1}. ${s.name}<small>${s.goal} m · record ${save.best[i]||0} m</small></button>`;});
 $('stages').innerHTML=sh;
 let ch='';for(const v of CARS){const own=owns(v),sel=save.car===v.id;
  ch+=`<div class="card ${sel?'sel':''}"><canvas data-car="${v.id}" ${own?'':'style="filter:brightness(.12)"'}></canvas><div class="t">${own?v.name:'??? '+v.name}</div><div class="d">${v.desc}</div>
  <button class="buy ${sel?'cur':''}" data-car="${v.id}" ${sel||!own?'disabled':''}>${sel?'✓ AU VOLANT':own?'CHOISIR':'🔒 Termine '+v.unlock+' route'+(v.unlock>1?'s':'')}</button></div>`;}
 $('cars').innerHTML=ch;
 let gh='';for(const u of UPG){const lv=save.lv[u.id],max=lv>=u.costs.length,c=max?0:u.costs[lv];
  gh+=`<div class="card"><div class="t">${u.name}</div><div class="d">${u.desc}</div><div class="pips">${u.costs.map((_,i)=>`<i class="${i<lv?'f':''}"></i>`).join('')}</div>
  <button class="buy" data-u="${u.id}" ${max||save.money<c?'disabled':''}>${max?'MAX':c+' $'}</button></div>`;}
 $('grid').innerHTML=gh;
 requestAnimationFrame(()=>{for(const c of document.querySelectorAll('canvas[data-car]'))drawPreview(c,CARS.find(v=>v.id===c.dataset.car));});
}
$('stages').addEventListener('click',e=>{const b=e.target.closest('.stg');if(!b||b.disabled)return;selStage=+b.dataset.s;renderGarage();});
$('cars').addEventListener('click',e=>{const b=e.target.closest('.buy');if(!b||b.disabled)return;const v=CARS.find(x=>x.id===b.dataset.car);
 if(!owns(v))return;
 save.car=v.id;persist();renderGarage();});
$('grid').addEventListener('click',e=>{const b=e.target.closest('.buy');if(!b||b.disabled)return;const u=UPG.find(x=>x.id===b.dataset.u),lv=save.lv[u.id],c=u.costs[lv];
 if(save.money>=c){save.money-=c;save.lv[u.id]++;persist();renderGarage();}});
$('playBtn').onclick=()=>transition(()=>{renderGarage();show('sGarage');});
$('goBtn').onclick=()=>transition(()=>startRun(selStage));
$('backBtn').onclick=()=>transition(()=>{game=null;state='garage';renderGarage();show('sGarage');});
$('garBtn').onclick=()=>{if(state==='play'&&!game.over){$('garBtn').classList.add('hidden');endRun(false,game.fuel<=0?'Panne sèche !':'Bloqué !');}};
$('quit').onclick=()=>{if(state==='play'&&!game.over)endRun(false,'Abandon');};

// ---------- versions ----------
const VERSION='0.7';
const CHANGELOG=[
 {v:'0.7',d:'8 déc. 2026',items:['Véhicules débloqués en terminant des routes (Buggy : 1 route, Bus : 2 routes, Monster truck : 4 routes)','Lampadaires et arbres du fond posés sur le sol, ils ne flottent plus pendant les sauts','Le décor du fond suit un peu la caméra en hauteur (effet de profondeur)','Sol texturé (cailloux, terre), décor au bord de la route : épaves, barils en feu, pneus, cônes, panneaux, clôtures, troncs','Véhicules plus détaillés : passages de roue, reflets, pare-chocs chromés, rétroviseurs, jantes','Zombies plus grands, avec des mains']},
 {v:'0.6',d:'8 déc. 2026',items:['Musique plus fluide : nappe d\'accords douce qui enchaîne les accords sans à-coups','Basse plus légère et liée, fini les « boum boum »','Musique du menu calme : basse douce, arpège léger, sans batterie lourde']},
 {v:'0.5',d:'8 déc. 2026',items:['Musique remixée : synthés et basse moins forts, cymbales, mélodie et arpège plus présents','Aigus renforcés sur toute la musique','Décor de fond remonté : montagnes, maisons, forêts et immeubles bien visibles']},
 {v:'0.4',d:'8 déc. 2026',items:['Écran Nouveautés avec le numéro de version','2 nouvelles routes : Forêt en feu et Autoroute finale (5 au total)','4 véhicules : Pick-up, Buggy, Bus scolaire, Monster truck','Transition rideau de garage + « C\'est parti ! » au départ','Pencher la voiture beaucoup plus fluide','Zombies coureurs, caisses en bois cassables, sang sur la carrosserie','Graphismes : rayons de soleil, poteaux et câbles, pluie, braises, cendres, premier plan']},
 {v:'0.3',d:'8 déc. 2026',items:['Bouton « Retour au garage » quand tu es bloqué ou en panne','Zoom du téléphone bloqué','Musique : bug corrigé, morceau plus long avec refrain, écho, arpège et roulement de toms']},
 {v:'0.2',d:'8 déc. 2026',items:['Nouveaux graphismes : étoiles, soleil rétro, montagnes, brume','Musique d\'action et bruitages (moteur, nitro, impacts)','Bouton pour couper le son']},
 {v:'0.1',d:'8 déc. 2026',items:['Première version : 3 routes, garage, 5 améliorations, zombies']},
];
let seenV='';try{seenV=localStorage.getItem('routez_seen')||''}catch(e){}
$('ver').textContent='v'+VERSION;
if(seenV!==VERSION)$('logBtn').innerHTML='📜 Nouveautés <span class="newv">NOUVEAU v'+VERSION+'</span>';
$('logList').innerHTML=CHANGELOG.map((c,i)=>`<div class="v ${i?'':'cur'}"><h3>Version ${c.v}<small>${c.d}${i?'':' · actuelle'}</small></h3><ul>${c.items.map(x=>'<li>'+x+'</li>').join('')}</ul></div>`).join('');
$('logBtn').onclick=()=>{try{localStorage.setItem('routez_seen',VERSION)}catch(e){}$('logBtn').textContent='📜 Nouveautés';transition(()=>show('sLog'));};
$('logBack').onclick=()=>transition(()=>show('sTitle'));
addEventListener('resize',()=>{if(!$('sGarage').classList.contains('hidden'))renderGarage();});
