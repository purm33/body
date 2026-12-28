import * as THREE from 'three';
import {makeLung} from './lung.js';
import {makeGut} from './gut.js';
import {makeKidney} from './kidney.js';
import {makeRide,RIDES} from './ride.js';
import * as NET from './net.js';
const $=s=>document.querySelector(s), FLOOR=-4, TY=-1, TR=3;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* ---------- 장면 ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.xr.enabled=true; renderer.xr.setReferenceSpaceType('local-floor');
let pr=Math.min(devicePixelRatio||1,1.5); renderer.setPixelRatio(pr); $('#app').appendChild(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x3a0710); scene.fog=new THREE.Fog(0x4a0a14,10,40);
const cam=new THREE.PerspectiveCamera(72,1,.05,80), rig=new THREE.Group(); rig.add(cam); scene.add(rig);
const hemi=new THREE.HemisphereLight(0xffc9bd,0x6a1a22,1.7); scene.add(hemi);
const lamp=new THREE.PointLight(0xffd9c4,22,32,1.15); lamp.position.set(0,5,0); scene.add(lamp);
const head=new THREE.PointLight(0xffe4d8,2.2,14,1.2); rig.add(head); head.position.set(0,1.8,-.4);
const heartG=new THREE.Group(); scene.add(heartG);
/* 근육 결 무늬 */
function flesh(base,dark,light,streak){
  const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'); g.fillStyle=base; g.fillRect(0,0,512,512);
  let s=7; const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<900;i++){ const x=r()*512,y=r()*512,l=streak*(.5+r()),w=1+r()*5; g.strokeStyle=r()<.5?dark:light; g.globalAlpha=.05+r()*.16; g.lineWidth=w; g.lineCap='round';
    for(const ox of[-512,0,512])for(const oy of[-512,0,512]){ g.beginPath(); g.moveTo(x+ox,y+oy); g.bezierCurveTo(x+ox+r()*24-12,y+oy+l*.3,x+ox+r()*24-12,y+oy+l*.6,x+ox+r()*30-15,y+oy+l); g.stroke(); } }
  g.globalAlpha=1; const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
const bump=flesh('#808080','#202020','#f0f0f0',150); bump.colorSpace=THREE.NoColorSpace; bump.repeat.set(5,3);
const wallT=flesh('#c2414a','#7d1522','#ee8a84',150); wallT.repeat.set(5,3);
const U={s:{value:0}};
const wallM=new THREE.MeshPhongMaterial({map:wallT,bumpMap:bump,bumpScale:3,specular:0x8a4a44,shininess:34,side:THREE.BackSide});
wallM.onBeforeCompile=sh=>{ sh.uniforms.uS=U.s;
  sh.vertexShader='uniform float uS; varying vec3 vP;\n'+sh.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position; vP=position;
   float m=mix(1.,smoothstep(2.6,6.5,length(position.xy-vec2(0.,${TY.toFixed(1)}))),smoothstep(4.,8.,abs(position.z)));
   transformed.xz*=1.-.2*uS*m; transformed.y-=(position.y+4.)*.2*uS*m;`);
  sh.fragmentShader='varying vec3 vP;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`if(abs(vP.z)>5.&&length(vP.xy-vec2(0.,${TY.toFixed(1)}))<${(TR-.05).toFixed(2)}) discard;\n#include <clipping_planes_fragment>`); };
/* 심장 방: 울퉁불퉁한 근육 기둥 */
{ const g=new THREE.SphereGeometry(1,110,72), p=g.attributes.position, v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const a=Math.atan2(v.x,v.z);
    const n=.05*Math.sin(a*9+Math.sin(v.y*5)*1.3)*(1-Math.abs(v.y)**3)+.035*Math.sin(a*17+v.y*7)+.03*Math.sin(v.y*11+a*3);
    const near=Math.abs(v.z)>.7?sm(.3,.62,Math.hypot(v.x,v.y+.23)):1, k=1-n*near*Math.min(1,(1-v.y*v.y)*4);
    let y=1+v.y*8.5*k; const f=FLOOR+.1*Math.sin(v.x*14)*Math.sin(v.z*13); if(y<f+1.2) y=f+Math.max(0,(y-f)*.0+Math.max(0,y-f)**2/1.2);
    p.setXYZ(i,v.x*9.2*k,Math.max(y,f),v.z*9.6*k); }
  g.computeVertexNormals(); heartG.add(new THREE.Mesh(g,wallM)); }
/* 혈관 */
const tubeT=wallT.clone(); tubeT.repeat.set(7,2); const tb=bump.clone(); tb.repeat.set(7,2);
function tube(pts,col){ const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))), g=new THREE.TubeGeometry(c,50,TR,30,false), p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){ const w=Math.floor(i/31), k=.1*Math.sin(w*1.25); p.setXYZ(i,p.getX(i)-n.getX(i)*k,p.getY(i)-n.getY(i)*k,p.getZ(i)-n.getZ(i)*k); } g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({map:tubeT,bumpMap:tb,bumpScale:2,color:col,specular:0xff9a90,shininess:40,side:THREE.BackSide})); heartG.add(m); return c; }
const inC=tube([[0,TY,34],[0,TY,26],[0,TY,17],[0,TY,8.2]],0xd8b4d8), outC=tube([[0,TY,-8.2],[0,TY,-15],[0,.6,-22],[0,7,-28],[0,16,-30]],0xffd0c4);
for(const z of[8.3,-8.3]){ const r=new THREE.Mesh(new THREE.TorusGeometry(TR+.12,.34,14,44),new THREE.MeshPhongMaterial({color:0xf2b8a6,shininess:60,specular:0xffffff})); r.position.set(0,TY,z); heartG.add(r); }
/* 판막: 세 장짜리 문 */
const vM=new THREE.MeshPhongMaterial({color:0xffdccb,emissive:0x4a2018,side:THREE.DoubleSide,shininess:70,transparent:true,opacity:.94});
function valve(z){ const G=new THREE.Group(); G.position.set(0,TY,z); const fl=[];
  for(let i=0;i<3;i++){ const h=new THREE.Group(), pv=new THREE.Group(); h.rotation.z=i*Math.PI*2/3+Math.PI/2; pv.position.x=TR-.05;
    const A=Math.PI/3,N=16,ps=[],ix=[]; for(let a=0;a<=N;a++)for(let r=0;r<=8;r++){ const t=-A+2*A*a/N,R=(TR-.05)*r/8; ps.push(R*Math.cos(t)-TR+.05,R*Math.sin(t),.55*Math.sin(Math.PI*r/8)*Math.cos(t*1.5)); }
    for(let a=0;a<N;a++)for(let r=0;r<8;r++){ const k=a*9+r; ix.push(k,k+1,k+9,k+1,k+10,k+9); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3)); g.setIndex(ix); g.computeVertexNormals();
    pv.add(new THREE.Mesh(g,vM)); h.add(pv); G.add(h); fl.push(pv); }
  heartG.add(G); return {o:0,set(o){ this.o=o; fl.forEach(p=>{p.rotation.y=o*1.42; p.scale.y=1-.35*o;}); }}; }
const vIn=valve(8.3), vOut=valve(-8.3); 
/* 적혈구 */
const N=260, cg=new THREE.LatheGeometry([[0,-.05],[.1,-.055],[.19,-.1],[.27,-.09],[.31,0],[.27,.09],[.19,.1],[.1,.055],[0,.05]].map(a=>new THREE.Vector2(...a)),18);
const cells=new THREE.InstancedMesh(cg,new THREE.MeshPhongMaterial({color:0xffffff,emissive:0x5a0808,shininess:60,specular:0xffb0a0}),N); cells.frustumCulled=false; heartG.add(cells);
const C=[...Array(N)].map((_,i)=>{ const a=Math.random()*6.283,r=Math.sqrt(Math.random())*2.35; cells.setColorAt(i,new THREE.Color().setHSL(.985+Math.random()*.02,.85,.42+Math.random()*.12));
  return {s:Math.random()*3,a,r,b:Math.random()*6.283,rx:Math.random()*6,ry:Math.random()*6,v:.8+Math.random()*.4,h:-2.2+Math.random()*7,q:3+Math.random()*3.6}; });
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),ONE=new THREE.Vector3(1,1,1),T3=new THREE.Vector3();
function cellPos(c,out){ const x=Math.cos(c.a)*c.r,y=Math.sin(c.a)*c.r;
  if(c.s<1){ inC.getPoint(c.s,out); out.x+=x; out.y+=y; }
  else if(c.s<2){ const t=c.s-1,w=Math.sin(Math.PI*t); const an=c.b+t*2.2; out.set(x*(1-w)+Math.cos(an)*c.q*w,TY+y*(1-w)+(c.h-TY)*w,8.2-16.4*t+Math.sin(an)*1.5*w); }
  else { const t=c.s-2; outC.getPoint(t,out); const bend=sm(.25,.8,t)*1.35; out.x+=x; out.y+=y*Math.cos(bend); out.z+=y*Math.sin(bend); } }
function moveCells(dt,sq,t){ // sq>0 오므라드는 중
  for(let i=0;i<N;i++){ const c=C[i]; const seg=c.s<1?0:c.s<2?1:2; const push=seg===0?(sq?0:.42):seg===1?(sq?.55:.1):(sq?.5:.05); let ns=c.s+push*c.v*dt;
    if(seg===0&&ns>=.985&&vIn.o<.4) ns=Math.min(ns,.985-(i%9)*.008); if(seg===1&&ns>=1.97&&vOut.o<.4) ns=Math.min(ns,1.97-(i%9)*.012);
    if(ns>=3) ns-=3; c.s=ns; cellPos(c,P); P.y+=Math.sin(t*1.3+c.b)*.12; if(c.s>=1&&c.s<2) P.y=Math.max(P.y,FLOOR+.4);
    // 얼굴 앞은 비켜 가기
    cam.getWorldPosition(T3); const d=P.distanceTo(T3); if(d<1.3){ T3.subVectors(P,T3).normalize().multiplyScalar(1.3-d); P.add(T3); }
    E.set(c.rx+t*.5*c.v,c.ry+t*.35,0); Q.setFromEuler(E); M4.compose(P,Q,ONE); cells.setMatrixAt(i,M4); }
  cells.instanceMatrix.needsUpdate=true; }
/* 살펴볼 곳 */
const ST=[{x:3.2,z:5,look:[0,TY,8.3],n:'들어오는 문',t:'여기로 혈액이 심장에 들어와. 문처럼 생긴 것은 판막이야. 심장이 오므라들면 닫혀서 혈액이 거꾸로 흐르지 못하게 막아.'},
 {x:-6,z:-.5,look:[-9,1,-.5],n:'두꺼운 근육 벽',t:'심장은 근육으로 되어 있어. 이 벽이 오므라들었다 늘어났다 하면서 펌프처럼 혈액을 밀어 내.'},
 {x:3.2,z:-5,look:[0,TY,-8.3],n:'나가는 문',t:'심장이 오므라들면 이 문이 열리고, 혈액이 혈관으로 힘차게 나가. 지금 우리는 산소가 적은 혈액이야. 그래서 온몸으로 가기 전에 먼저 폐로 가서 산소를 받아야 해.'}];
ST.forEach((s,i)=>{ const g=new THREE.Group(); g.position.set(s.x,FLOOR+.2,s.z);
  const r=new THREE.Mesh(new THREE.TorusGeometry(.95,.09,10,40),new THREE.MeshBasicMaterial({color:0xffe27a})); r.rotation.x=Math.PI/2; g.add(r);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,3.4,28,1,true),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false})); b.position.y=1.7; g.add(b);
  heartG.add(g); s.g=g; s.r=r; s.b=b; });
/* ---------- 박동 ---------- */
const beat={mode:'auto',bpm:70,t:0,fill:1,sq:0,s:0,emit:0};
let AC=null,mute=false;
function thump(f,v,at=0){ if(!AC||mute) return; const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*.45,t+.16); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+.2); o.connect(g).connect(AC.destination); o.start(t); o.stop(t+.22); }
function ding(ok){ if(!AC||mute) return; (ok?[660,880]:[220]).forEach((f,i)=>{ const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.1; o.type='triangle'; o.frequency.value=f; g.gain.setValueAtTime(.12,t); g.gain.exponentialRampToValueAtTime(.001,t+.25); o.connect(g).connect(AC.destination); o.start(t); o.stop(t+.26); }); }
function audio(){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); AC.resume(); }catch(e){} }
function squeeze(){ beat.sq=.34*clamp(75/beat.bpm,.6,1.1); beat.q0=beat.sq; thump(85,.55); thump(120,.32,beat.sq*.95); }
function stepBeat(dt){
  if(beat.mode==='auto'){ beat.t+=dt; if(beat.t>=60/beat.bpm){ beat.t=0; squeeze(); } }
  else if(beat.sq<=0) beat.fill=Math.min(1,beat.fill+dt/1.5);
  let target=0; if(beat.sq>0){ beat.sq-=dt; target=1; }
  beat.s+=(target-beat.s)*(1-Math.exp(-dt*(target?16:7))); 
  U.s.value=beat.mode==='pump'&&!target?beat.s+(1-beat.fill)*.45*(1-beat.s):beat.s;
  const k=1-Math.exp(-dt*18), sq=target>0; vIn.set(vIn.o+((sq||(beat.mode==='pump'&&beat.fill>=1)?0:1)-vIn.o)*k); vOut.set(vOut.o+((sq?1:0)-vOut.o)*k); return sq; }
/* ---------- 진행 ---------- */
const G={step:0,seen:new Set(),pumps:0,cards:0,run:false,q:0,miss:0};
const GOOD=8;
const QS=[{q:'심장이 오므라들 때 어떤 일이 일어날까?',a:['혈액이 심장 밖으로 나간다','음식물이 잘게 부서진다','공기가 심장으로 들어온다'],c:0,h:'나가는 문이 언제 열렸는지 떠올려 봐.'},
 {q:'달리기를 하면 심장이 빨리 뛰는 까닭은?',a:['뼈를 튼튼하게 하려고','산소와 영양소를 온몸에 더 많이 보내려고','오줌을 더 많이 만들려고'],c:1,h:'움직이는 근육에는 무엇이 더 필요할까?'},
 {q:'심장에서 나간 혈액은 어디로 갈까?',a:['몸 밖으로 바로 나간다','위에 모여 있는다','혈관을 따라 온몸을 돌고 다시 심장으로 온다'],c:2,h:'들어오는 문과 나가는 문이 둘 다 있었지?'}];
/* 혈액 색: 0 산소가 적음(어두움), 1 산소가 많음(밝음) */
const tcol=new THREE.Color(); function tone(b){ for(let i=0;i<N;i++) cells.setColorAt(i,b?tcol.setHSL(.985+(i%7)*.003,.88,.44+(i%5)*.025):tcol.setHSL(.945+(i%7)*.003,.75,.25+(i%5)*.02)); cells.instanceColor.needsUpdate=true; }
const second=()=>LEGS[leg]&&LEGS[leg].p===2;
const dots=n=>{ NET.progress(stage,n); return $('#dots').innerHTML=[0,1,2,3,4].map(i=>`<i class="${i<n?'d':i===n?'n':''}"></i>`).join(''); };
const mission=t=>$('#mission').innerHTML=t;
function card(h,html,btn,fn){ const c=$('#card'); c.hidden=false; $('#card h2').textContent=h; $('#card .b').innerHTML=html; const b=$('#card .go'); b.hidden=!btn; b.textContent=btn||''; b.onclick=fn||(()=>c.hidden=true); }
const hide=()=>$('#card').hidden=true;
function setStep(n){ G.step=n; $("#msg").classList.remove("on"); $('#pump').hidden=n!==2; $('#speed').hidden=n!==3;
  dots(second()&&n<2?2:n);
  ST.forEach(s=>s.g.visible=n===1);
  if(n===0) mission(second()?'산소를 실은 밝은 혈액이야. <b>앞으로</b> 걸어가 심장으로 들어가자':'저 앞이 심장 문이야. <b>앞으로</b> 걸어가 심장 안으로 들어가자');
  if(n===1) seenMsg();
  if(n===2){ hide(); beat.mode='pump'; beat.fill=0; G.pumps=0; rig.position.set(0,FLOOR,4.6); look.y=0; look.x=.02; mission('혈액이 <b>가득 차면</b> 심장을 오므려 온몸으로 내보내자'); pumpUI(); }
  if(n===3){ beat.mode='auto'; beat.bpm=70; G.ran=false; G.rest=false; mission('쉴 때와 달릴 때 심장이 어떻게 다르게 뛰는지 견주어 보자'); speed(70); }
  if(n===4){ beat.mode='auto'; beat.bpm=70; mission('심장에 대해 알아낸 것을 확인하자'); quizRun(QS,()=>setStep(5)); }
  if(n===5){ mission('심장 탐험 성공!'); card('심장 탐험 성공!',`<p>심장은 <b>오므라들었다 늘어났다</b> 하며 혈액을 온몸으로 보내는 펌프야. 혈액은 혈관을 따라 온몸을 돌고 다시 심장으로 돌아와.</p><p class="s">실제 심장 안은 방이 네 개로 나뉘어 있어. 폐로 보내는 쪽과 온몸으로 보내는 쪽이 따로 있어서, 우리가 두 번 들른 거야. 여기서는 알아보기 쉽게 방 하나로 나타냈어.</p>`,'콩팥으로 가는 혈관 타기',next); } }
function seenMsg(){ mission(`노란 빛이 나는 곳 3군데에 가 보자 <b>${G.seen.size}/3</b>`); }
function pumpUI(){ $('#pc').textContent=`${G.pumps}/${GOOD}`; }
function pump(){ if(G.step!==2||beat.sq>0) return; audio(); const f=beat.fill, ok=f>=.92; squeeze(); beat.fill=0;
  if(ok){ G.pumps++; ding(true); msg('좋아! 혈액이 온몸으로 나갔어'); } else msg(f<.5?'아직 비어 있어. 혈액이 찰 때까지 기다리자':'조금만 더! 가득 찬 다음 오므리자');
  pumpUI(); if(G.pumps>=GOOD) setTimeout(()=>G.step===2&&setStep(3),900); }
const msgv=t=>msg(t); let mt; function msg(t){ const m=$('#msg'); m.textContent=t; m.classList.add('on'); clearTimeout(mt); mt=setTimeout(()=>m.classList.remove('on'),1500); }
function speed(b){ beat.bpm=b; if(b>100) G.ran=true; else if(G.ran) G.rest=true; $('#rest').setAttribute('aria-pressed',b<100); $('#run').setAttribute('aria-pressed',b>100); $('#bpm').textContent=`1분에 약 ${b}번`; $('#toq').hidden=!G.ran; }
function quizRun(L,done,k=0){ const q=L[k]; let miss=0; const org=stage; card(`문제 ${k+1}/${L.length}`,`<p>${q.q}</p><div class="a">${q.a.map((a,i)=>`<button data-i="${i}">${i+1}. ${a}</button>`).join('')}</div><p class="s h" role="status"></p>`);
  $('#card').querySelectorAll('.a button').forEach(b=>b.onclick=()=>{ const ok=+b.dataset.i===q.c; ding(ok); if(ok){ NET.quizPt(org,k,!miss); b.classList.add('ok'); $('#card').querySelectorAll('.a button').forEach(x=>x.disabled=true); setTimeout(()=>k+1<L.length?quizRun(L,done,k+1):done(),900); } else { miss++; b.classList.add('no'); b.disabled=true; $('#card .h').textContent='다시 생각해 보자. '+q.h; } }); }
function start(){ G.seen.clear(); G.run=true; rig.position.set(0,FLOOR,15); tone(second()); look.x=0; look.y=0; beat.mode='auto'; beat.bpm=70; ST.forEach(s=>{s.done=false; s.r.material.color.set(0xffe27a); s.b.material.color.set(0xffe27a); s.b.material.opacity=.2;}); hide(); setStep(0); }
/* ---------- 기관 고르기 ---------- */
let stage='heart',paused=false,lung=null; const mod={}, MK={lung:makeLung,gut:makeGut,kidney:makeKidney,ride:makeRide}, cur=()=>mod[stage];
const LOOK={heart:{bg:0x3a0710,fog:[0x4a0a14,10,40],hemi:1.7},lung:{bg:0x8e3f45,fog:[0x9a4a4e,14,48],hemi:1.25}};
function show(n){ stage=n; heartG.visible=n==='heart'; if(MK[n]&&!mod[n]){ mod[n]=MK[n]({$,FLOOR,clamp,sm,cam,rig,look,flesh,bump,ding,mission,card,hide,msg,say:msg,quizRun,dots,lamp,next,ride:()=>RIDES[LEGS[leg].r],dragging:()=>!!drag,beat:()=>{thump(80,.28);thump(112,.16,.2);},pop:()=>thump(300,.25),ac:()=>AC,muted:()=>mute,home,vr:()=>renderer.xr.isPresenting,pause:v=>paused=v}); scene.add(mod[n].root); lung=mod.lung||null; }
  for(const k in mod) mod[k].root.visible=n===k; const L=LOOK[n]||mod[n]; hemi.intensity=L.hemi; scene.background.set(L.bg); scene.fog.color.set(L.fog[0]); scene.fog.near=L.fog[1]; scene.fog.far=L.fog[2]; }
function docks(){ for(const q of['#pump','#speed','#breath','#digest','#sift','#pee','#aim','#ride','#card']) $(q).hidden=true; }
/* ---------- 혈액이 도는 길 ---------- */
const LEGS=[{k:'gut',f:'혈액 탐험대, 먼저 작은창자에서 영양소를 싣자!'},{r:'toHeart1',f:'융털 속 혈관으로 쏙!'},{k:'heart',p:1,f:'심장에 도착!'},{r:'toLung',f:'심장 밖으로 힘차게!'},{k:'lung',f:'혈관 벽 너머, 폐 속 공기주머니로!'},
 {r:'toHeart2',f:'산소를 싣고 다시 혈관으로!'},{k:'heart',p:2,f:'다시 심장으로!'},{r:'toKidney',f:'온몸으로 힘차게!'},{k:'kidney',f:'콩팥의 거름 장치에 도착!'},{r:'loop',f:'노폐물은 내보내고, 다시 혈관으로!'}];
const STOP=['작은창자','심장','폐','심장','콩팥','작은창자'], NAME=i=>i%2?`${STOP[(i+1)/2]}${['심장','콩팥'].includes(STOP[(i+1)/2])?'으':''}로 가는 혈관`:STOP[i/2];
let leg=0,legRoom=null,tok=0,legSolo=0; try{ legSolo=+localStorage.getItem('body_leg')||0; }catch(e){}
function resume(){ let i=legSolo; if(NET.inRoom()){ if(legRoom!=null) i=legRoom; else { const d=NET.did; i=!d('gut')?0:!d('lung')?1:!d('heart')?5:!d('kidney')?7:9; } } return i>=0&&i<LEGS.length?i:0; }
function save(i){ if(NET.inRoom()) legRoom=i; else { legSolo=i; try{ localStorage.setItem('body_leg',i); }catch(e){} } }
function route(el,i){ el.innerHTML=STOP.map((s,k)=>`<li class="${k*2<i?'d':k*2===i||k*2===i+1?'n':''}">${k===5?'다시 ':''}${s}</li>`).join(''); }
function intro(){ const i=resume(); route($('#route0'),i||-2); $('#go').textContent=i?`이어서 가기 (${NAME(i)})`:'혈액을 타고 출발하기'; $('#again').hidden=!i; }
function go(i){ if(!NET.canPlay()) return home(); audio(); const L=LEGS[i],t=++tok,f=$('#fade'); leg=i; save(i); docks(); $('#msg').classList.remove('on'); $('#intro').hidden=true; $('#hud').hidden=false; $('#mission').textContent=''; $('#dots').hidden=!!L.r; $('#dots').innerHTML=''; route($('#route'),i); f.textContent=L.f; f.classList.add('on'); paused=true;
  setTimeout(()=>{ if(t!==tok) return; const n=L.k||'ride'; show(n); G.step=-1; G.run=true; for(const k in mod) if(k!==n) mod[k].idle(); paused=false; mod[n]?mod[n].start():start(); setTimeout(()=>t===tok&&f.classList.remove('on'),L.r?500:800); },900); }
function next(){ if(leg+1<LEGS.length) return go(leg+1); save(0); docks(); route($('#route'),99); $('#mission').innerHTML='<b>한 바퀴를 돌아</b> 처음 자리로 왔어!';
  card('혈액의 여행 성공!','<p><b>작은창자</b>에서 영양소를 싣고, <b>폐</b>에서 산소를 싣고, <b>심장</b>의 힘으로 온몸을 돌고, <b>콩팥</b>에서 노폐물을 걸러 냈어. 혈액은 이 길을 쉬지 않고 돌아.</p><p class="s">혈액은 심장에서 나갈 때마다 여러 갈래로 나뉘어 흘러. 우리는 그중 한 길을 이어서 따라간 거야.</p>','처음 화면으로',home); ding(true); }
function home(){ tok++; docks(); $('#fade').classList.remove('on'); paused=false; for(const k in mod) mod[k].idle(); G.step=-1; $('#hud').hidden=true; $('#intro').hidden=false; show('heart'); tone(1); idle(); intro(); }
/* ---------- 조작 ---------- */
const look={x:0,y:0}, key={}, joy={x:0,y:0}; let drag=null,near=-1;
const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{ audio(); drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,m:0}; el.setPointerCapture(e.pointerId); });
el.addEventListener('pointermove',e=>{ if(!drag||e.pointerId!==drag.id) return; look.y-=(e.clientX-drag.x)*.0045; look.x=clamp(look.x-(e.clientY-drag.y)*.0035,-1.2,1.2); drag.x=e.clientX; drag.y=e.clientY; drag.m=Math.max(drag.m,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)); });
el.addEventListener('pointerup',e=>{ if(drag&&drag.id===e.pointerId&&drag.m<9&&G.run&&cur()&&cur().tap) cur().tap(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2); });
['pointerup','pointercancel'].forEach(n=>el.addEventListener(n,()=>drag=null));
addEventListener('keydown',e=>{ if(e.code==='Space'&&cur()&&(cur().G.step===2||stage==='kidney'&&cur().G.step===3)){ e.preventDefault(); if(!e.repeat){ audio(); cur().press(true); } return; } if(e.code==='Space'&&stage==='heart'&&G.step===2){ e.preventDefault(); if(!e.repeat) pump(); return; } key[e.code]=true; if(e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup',e=>{ key[e.code]=false; if(e.code==='Space'&&lung) lung.press(false); });
const BB=$('#brb'); BB.addEventListener('pointerdown',e=>{ audio(); BB.setPointerCapture(e.pointerId); lung.press(true); }); ['pointerup','pointercancel'].forEach(n=>BB.addEventListener(n,()=>lung.press(false))); BB.addEventListener('contextmenu',e=>e.preventDefault()); addEventListener('blur',()=>{for(const k in key)key[k]=false; if(lung) lung.press(false);});
const J=$('#joy'),K=$('#joy i'); let jid=null;
const jm=e=>{ const r=J.getBoundingClientRect(); let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1; const l=Math.hypot(x,y); if(l>1){x/=l;y/=l;} joy.x=x; joy.y=y; K.style.transform=`translate(${x*34}px,${y*34}px)`; };
J.addEventListener('pointerdown',e=>{ jid=e.pointerId; J.setPointerCapture(jid); jm(e); audio(); }); J.addEventListener('pointermove',e=>e.pointerId===jid&&jm(e));
['pointerup','pointercancel'].forEach(n=>J.addEventListener(n,()=>{ jid=null; joy.x=joy.y=0; K.style.transform=''; }));
$('#pumpb').onclick=pump; $('#rest').onclick=()=>speed(70); $('#run').onclick=()=>speed(140); $('#toq').onclick=()=>setStep(4);
$('#snd').onclick=()=>{ mute=!mute; $('#snd').textContent=mute?'소리 켜기':'소리 끄기'; };
$('#go').onclick=()=>go(resume()); $('#again').onclick=()=>go(0); $('#rskip').onclick=()=>mod.ride.skip(); $('#peeb').onclick=()=>{ audio(); mod.kidney.press(true); }; $('#sprb').onclick=()=>{ audio(); mod.gut.press(true); }; $('#home').onclick=()=>home();
function okPos(x,z){ if(cur()) return cur().ok(x,z); const inT=Math.abs(x)<1.5&&((z>6&&z<30)||(z<-6&&z>-13)); return inT||(x*x/50+z*z/56<1); }
function walk(dt){ if(!G.run) return; if(cur()&&cur().steer) return cur().steer((key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0)+joy.x,(key.KeyW||key.ArrowUp?1:0)-(key.KeyS||key.ArrowDown?1:0)-joy.y,dt); if(paused){ cam.rotation.set(look.x,look.y,0,'YXZ'); return; } let f=(key.KeyW||key.ArrowUp?1:0)-(key.KeyS||key.ArrowDown?1:0)-joy.y, s=(key.KeyD?1:0)-(key.KeyA?1:0)+joy.x; look.y+=((key.ArrowLeft?1:0)-(key.ArrowRight?1:0))*1.7*dt;
  const l=Math.hypot(f,s); if(l>1){f/=l;s/=l;} const v=4.2*dt, sn=Math.sin(look.y),cs=Math.cos(look.y), dx=(-sn*f+cs*s)*v, dz=(-cs*f-sn*s)*v, p=rig.position;
  if(cur()&&cur().clamp){ p.x+=dx; p.z+=dz; cur().clamp(p); } else if(okPos(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz;} else if(Math.abs(dx)>.012&&okPos(p.x+dx,p.z)) p.x+=dx; else if(okPos(p.x,p.z+dz)) p.z+=dz; else if(stage==='heart'&&p.z>6&&Math.abs(p.x)>.2) p.x*=.97; else if(stage==='lung'&&(dx||dz)) lung.slide(p,dt);
  cam.position.set(0,1.65,0); cam.rotation.set(look.x,look.y,0,'YXZ');
  if(cur()) return cur().after(p);
  if(G.step===0&&p.z<6.4) setStep(second()?2:1);
  if(G.step===1){ let k=-1; ST.forEach((st,i)=>{ if(Math.hypot(p.x-st.x,p.z-st.z)<1.5) k=i; });
    if(k!==near){ near=k; if(k>=0){ const st=ST[k]; if(!st.done){ st.done=true; G.seen.add(k); ding(true); st.r.material.color.set(0x8ff0b0); st.b.material.color.set(0x8ff0b0); st.b.material.opacity=.1; } seenMsg(); const last=G.seen.size===3; card(st.n,`<p>${st.t}</p>`,last?'폐로 가는 혈관 타기':null,next); } else if(G.seen.size<3) hide(); } } }
/* ---------- 퀘스트 VR: 서서 둘러보기 ---------- */
const VR=[{p:[0,FLOOR,18],on:()=>tone(0),h:'혈관 속',t:['혈액이 심장으로 들어가고 있어.','방아쇠를 당기면 심장 안으로 가.']},
 {p:[0,FLOOR,2],h:'심장 안',t:['벽을 둘러보자. 근육이 오므라들었다','늘어났다 하면서 혈액을 밀어 내.']},
 {p:[0,FLOOR,-3.4],on:()=>tone(1),h:'나가는 문',t:['산소를 받은 밝은 혈액이 돌아왔어.','심장이 오므라들면 온몸으로 나가.']},
 {p:[0,FLOOR,1.5],h:'직접 뛰게 하기',t:['방아쇠를 당겨 심장을 오므려 보자.','혈액이 가득 찬 다음 당기면 돼.'],pump:1}];
const LZ=[]; let VL=VR.map(v=>({...v,s:'heart'})), vi=0,vn=0; const HINT=()=>`${vi+1}/${VL.length}   방아쇠: 다음`; const pc=document.createElement('canvas'); pc.width=1024; pc.height=440; const pt=new THREE.CanvasTexture(pc); pt.colorSpace=THREE.SRGBColorSpace;
const panel=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.99),new THREE.MeshBasicMaterial({map:pt,transparent:true,depthTest:false,fog:false})); panel.renderOrder=9; panel.visible=false; panel.position.set(0,.95,-2.4); panel.rotation.x=-.32; rig.add(panel);
function vrPanel(extra){ const s=VL[vi],g=pc.getContext('2d'); g.clearRect(0,0,1024,440); g.fillStyle='rgba(40,6,14,.88)'; g.beginPath(); g.roundRect(6,6,1012,428,40); g.fill(); g.textAlign='center'; g.fillStyle='#ffe27a'; g.font='bold 62px sans-serif'; g.fillText(s.h,512,96); g.fillStyle='#fff'; g.font='46px sans-serif'; s.t.forEach((l,i)=>g.fillText(l,512,190+i*66)); g.fillStyle='#ffb9a8'; g.font='40px sans-serif'; g.fillText(extra||HINT(),512,382); pt.needsUpdate=true; }
function vrInit(){ const t=(k,l)=>l.map(v=>({...v,s:k})); for(const k of['lung','gut','kidney']) show(k); for(const k in mod) mod[k].idle(); VL=[...t('gut',mod.gut.vr),...t('heart',VR.slice(0,2)),...t('lung',lung.vr),...t('heart',VR.slice(2)),...t('kidney',mod.kidney.vr),...t('heart',[{p:[0,FLOOR,18],on:()=>tone(0),h:'한 바퀴 끝!',t:['깨끗해진 혈액은 다시 심장과 폐를 지나','온몸을 돌아. 방아쇠: 처음 자리로']}])]; }
function vrGo(i){ vi=i%VL.length; vn=0; const v=VL[vi]; if(stage!==v.s) show(v.s); LZ.forEach(l=>l.visible=!!v.laser); rig.position.set(...v.p); if(v.s==='heart'){ beat.mode=v.pump?'pump':'auto'; beat.bpm=60; beat.fill=0; } if(v.on) v.on(); vrPanel(v.pump?'0/6번':v.hold?'0/4번':v.need?`0/${v.need}번`:null); }
function vrDown(c){ const v=VL[vi]; if(v.pump){ if(vn>=6) return vrGo(vi+1); if(beat.sq>0) return; const ok=beat.fill>=.92; squeeze(); beat.fill=0; if(ok) vn++; vrPanel(vn>=6?'잘했어! 방아쇠: 콩팥으로 가기':ok?`${vn}/6번`:`${vn}/6번  가득 찰 때까지 기다리자`); } else if(v.need){ if(vn>=v.need) return vrGo(vi+1); if(v.act(c)){ vn++; ding(true); } vrPanel(vn>=v.need?v.done:`${vn}/${v.need}번`); } else if(v.hold){ if(vn>=4) return vrGo(vi+1); lung.br.hold=true; } else vrGo(vi+1); }
function vrUp(){ if(VL[vi].hold&&lung) lung.br.hold=false; }
function vrTick(){ const v=VL[vi]; if(!v.hold) return; if(lung.handTick()){ vn++; ding(true); vrPanel(vn>=4?'잘했어! 방아쇠: 심장으로 가기':`${vn}/4번`); } }
[0,1].forEach(i=>{ const c=renderer.xr.getController(i); c.addEventListener('selectstart',()=>vrDown(c)); c.addEventListener('selectend',vrUp); const m=new THREE.Mesh(new THREE.SphereGeometry(.035,14,10),new THREE.MeshBasicMaterial({color:0xffe27a})); c.add(m); const l=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,9,6).rotateX(Math.PI/2).translate(0,0,-4.5),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.7,fog:false})); l.visible=false; c.add(l); LZ.push(l); rig.add(c); });
let saved=null;
async function enterVR(){ audio(); try{ const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking']}); $('#intro').hidden=true; G.run=false; vrInit(); ST.forEach(x=>x.g.visible=false); panel.visible=true; cam.rotation.set(0,0,0); await renderer.xr.setSession(s); vrGo(0);
   s.addEventListener('end',()=>{ panel.visible=false; home(); }); }catch(e){ $('#vrmsg').textContent='VR을 열지 못했어요. 퀘스트 브라우저에서 다시 눌러 주세요.'; } }
if(navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then(ok=>{ if(ok) $('#vr').hidden=false; }).catch(()=>{});
$('#vr').onclick=enterVR;
function idle(){ G.run=false; beat.mode='auto'; beat.bpm=66; rig.position.set(0,FLOOR,5.2); cam.position.set(0,2.2,0); cam.rotation.set(.05,0,0); ST.forEach(s=>s.g.visible=false); }
/* ---------- 반복 ---------- */
function size(){ if(renderer.xr.isPresenting) return; const w=innerWidth,h=innerHeight; renderer.setSize(w,h); cam.aspect=w/h; cam.fov=w<h?84:70; cam.updateProjectionMatrix(); }
addEventListener('resize',size); size(); idle();
let last=0,acc=0,fr=0,T=0;
function frame(now){ const dt=Math.min(.05,(now-last)/1000||0); last=now; T+=dt; tick(dt); renderer.render(scene,cam);
  if(!renderer.xr.isPresenting&&!document.hidden){ acc+=dt; fr++; if(acc>3){ if(fr/acc<30&&pr>.6){ pr=Math.max(.6,pr*.8); renderer.setPixelRatio(pr); size(); } acc=fr=0; } } }
function tick(dt){ if(cur()){ if(!renderer.xr.isPresenting) walk(dt); cur().tick(dt,T); if(renderer.xr.isPresenting) vrTick(); return; } const sq=stepBeat(dt); if(!renderer.xr.isPresenting) walk(dt); moveCells(dt,sq,T); lamp.intensity=22+beat.s*12; ST.forEach(s=>s.b.visible=Math.hypot(rig.position.x-s.x,rig.position.z-s.z)>1.8);
  if(G.step===2&&G.run){ $('#fill i').style.width=beat.fill*100+'%'; $('#fill').classList.toggle('full',beat.fill>=.92); $('#pumpb').classList.toggle('full',beat.fill>=.92); }
  if(!$('#speed').hidden) $('#hb').style.transform=`scale(${1+beat.s*.35})`; }
for(let i=0;i<60;i++){ T+=.05; stepBeat(.05); moveCells(.05,beat.sq>0,T); }
renderer.setAnimationLoop(frame);
NET.student({home,refresh:intro}); intro();
if(location.hash==='#test') window.T_={G,cam,LZ,rig,look,beat,setStep,pump,tick,start,vrGo,panel,vrDown,vrUp,vrTick,go,next,legs:LEGS,leg:()=>leg,show,home,L:()=>lung,stage:()=>stage,vrInit,mod,render:()=>renderer.render(scene,cam),stop:()=>renderer.setAnimationLoop(null),info:renderer.info,vi:()=>vi,key};
