import * as THREE from 'three';
export function makeLung(K){
const {$,FLOOR,clamp,sm,cam,rig,look,flesh,bump,ding,mission,card,hide,msg,quizRun,dots}=K, TY=-1, TR=3, BR=2.6;
const root=new THREE.Group(), A=new THREE.Group(), B=new THREE.Group(), W=new THREE.Group(); root.add(A,B); B.add(W);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* ---------- 기관과 기관지 ---------- */
const skinT=flesh('#e79a94','#b8545a','#ffd9cc',90); skinT.repeat.set(8,2); const sb=bump.clone(); sb.repeat.set(8,2);
const mk=o=>new THREE.MeshPhongMaterial({map:skinT,bumpMap:sb,bumpScale:1.4,specular:0x8a5a54,shininess:36,side:THREE.BackSide,...o});
function tube(a,b,r,m){ const g=new THREE.TubeGeometry(new THREE.LineCurve3(a,b),40,r,36,false); const t=new THREE.Mesh(g,m); A.add(t); return t; }
tube(V(0,TY,46),V(0,TY,17),TR,mk());
const ringM=new THREE.MeshPhongMaterial({color:0xfff0e4,shininess:70,specular:0x997766});
for(let z=44;z>18;z-=2.1){ const r=new THREE.Mesh(new THREE.TorusGeometry(TR+.06,.24,10,40,Math.PI*1.5),ringM); r.rotation.z=-Math.PI*.25; r.position.set(0,TY,z); A.add(r); }
const EX=8.4,EZ=1; // 기관지 끝
for(const s of[-1,1]){ const m=mk(); m.customProgramCacheKey=()=>'br'+s; m.onBeforeCompile=sh=>{ sh.vertexShader='varying vec3 vP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
   sh.fragmentShader=`varying vec3 vP; float sd(vec3 p,vec3 a,vec3 b){vec3 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h);}\n`+sh.fragmentShader.replace('#include <clipping_planes_fragment>',
    `if(vP.z>17.||sd(vP,vec3(0.,${TY}.,17.),vec3(${(-s*EX).toFixed(1)},${TY}.,${EZ}.))<${(BR-.03).toFixed(2)}) discard;\n#include <clipping_planes_fragment>`); };
  const a=V(0,TY,17),b=V(s*EX,TY,EZ),d=b.clone().sub(a).normalize(); tube(a.clone().addScaledVector(d,-1.5),b,BR,m);
  for(let i=4;i<8;i++){ const r=new THREE.Mesh(new THREE.TorusGeometry(BR+.05,.2,10,36,Math.PI*1.5),ringM); r.position.copy(a).addScaledVector(d,i*2.2); r.lookAt(b); r.rotateZ(-Math.PI*.25); A.add(r); }
  const e=new THREE.Mesh(new THREE.CircleGeometry(BR+.1,36),new THREE.MeshBasicMaterial({color:0xffd3c4,fog:false})); e.position.copy(b); e.lookAt(a); A.add(e); }
{ const r=new THREE.Mesh(new THREE.TorusGeometry(2.86,.34,12,44),ringM); r.position.set(0,TY,17); A.add(r); }
/* ---------- 공기주머니 ---------- */
const lobes=[[0,0,0,7.2],[4,1.6,-3.2,5.4],[-4.2,1,-3,5.3],[4.6,1,3,4.9],[-4.6,1.4,3,4.9],[0,4.6,-1,5.2],[.4,1,-5,5],[-3.4,4.4,1.6,4.2],[3.6,4.6,1.2,4.2]];
const C0=V(0,1,0), rad=d=>{ let m=0; for(const [x,y,z,R] of lobes){ const q=x*d.x+y*d.y+z*d.z, k=R*R-(x*x+y*y+z*z)+q*q; if(k>0) m=Math.max(m,q+Math.sqrt(k)); } return m; };
{ const g=new THREE.SphereGeometry(1,120,80),p=g.attributes.position,v=V(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).normalize(); const r=rad(v); p.setXYZ(i,v.x*r,Math.max(FLOOR+.08*Math.sin(v.x*r*2)*Math.sin(v.z*r*2),1+v.y*r),v.z*r); } g.computeVertexNormals();
  const t=flesh('#ffc2b4','#e08a86','#fff0e8',60); t.repeat.set(5,3); const b=bump.clone(); b.repeat.set(5,3);
  const m=new THREE.MeshPhongMaterial({map:t,bumpMap:b,bumpScale:.8,transparent:true,opacity:.62,specular:0x6a4440,shininess:60,side:THREE.BackSide,depthWrite:false});
  m.onBeforeCompile=sh=>{ sh.vertexShader='varying vec3 vP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;'); sh.fragmentShader='varying vec3 vP;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`if(vP.z>4.&&length(vP.xy-vec2(0.,${TY}.))<2.55) discard;\n#include <clipping_planes_fragment>`); };
  const w=new THREE.Mesh(g,m); w.renderOrder=2; W.add(w);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(12,48),new THREE.MeshPhongMaterial({color:0xe58f88,shininess:50,specular:0x885550})); fl.rotation.x=-Math.PI/2; fl.position.y=FLOOR-.14; W.add(fl); }
{ const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(0,TY,7),V(0,TY,24)),20,2.6,32,false),mk()); B.add(t); const r=new THREE.Mesh(new THREE.TorusGeometry(2.66,.26,12,40),ringM); r.position.set(0,TY,7.6); B.add(r);
  const e=new THREE.Mesh(new THREE.CircleGeometry(2.7,32),new THREE.MeshBasicMaterial({color:0xfff0e8,fog:false})); e.position.set(0,TY,23.9); e.rotation.y=Math.PI; B.add(e); }
/* 감싸는 가는 혈관: 어두운 붉은색 -> 밝은 붉은색 */
const DARK=new THREE.Color(0x4a1238), LITE=new THREE.Color(0xff2020), caps=[], tc=new THREE.Color();
for(let k=0;k<6;k++){ const el=[-13,4,20,37,54,70][k]*Math.PI/180, pts=[]; for(let i=0;i<=22;i++){ const az=(-138+276*i/22)*Math.PI/180, e=el+.09*Math.sin(i*.9+k*2), d=V(Math.sin(az)*Math.cos(e),Math.sin(e),-Math.cos(az)*Math.cos(e)); pts.push(C0.clone().addScaledVector(d,rad(d)+.42)); }
  const c=new THREE.CatmullRomCurve3(pts),g=new THREE.TubeGeometry(c,90,.5,10,false),n=g.attributes.position.count,col=new Float32Array(n*3); for(let i=0;i<n;i++){ tc.lerpColors(DARK,LITE,sm(.3,.7,Math.floor(i/11)/90)); tc.toArray(col,i*3); } g.setAttribute('color',new THREE.BufferAttribute(col,3));
  W.add(new THREE.Mesh(g,new THREE.MeshPhongMaterial({vertexColors:true,shininess:60,specular:0x995555,transparent:true,opacity:.88,depthWrite:false}))); caps.push(c); }
const cg=new THREE.LatheGeometry([[0,-.05],[.1,-.055],[.19,-.1],[.27,-.09],[.31,0],[.27,.09],[.19,.1],[.1,.055],[0,.05]].map(a=>new THREE.Vector2(...a)),14);
const NC=108, cells=new THREE.InstancedMesh(cg,new THREE.MeshPhongMaterial({emissive:0x4a0808,shininess:60}),NC); cells.frustumCulled=false; W.add(cells);
/* 산소(파랑)와 이산화 탄소(회색) 구슬 */
const NG=70, sg=new THREE.SphereGeometry(.13,14,10), ox=new THREE.InstancedMesh(sg,new THREE.MeshPhongMaterial({color:0x4fc3ff,emissive:0x1470b8,shininess:90}),NG), co=new THREE.InstancedMesh(sg,new THREE.MeshPhongMaterial({color:0xaab2be,emissive:0x3c434d,shininess:50}),NG);
ox.frustumCulled=co.frustumCulled=false; root.add(ox,co);
const R=Math.random, gas=[0,1].map(()=>[...Array(NG)].map(()=>{ const az=(R()*250-125)*Math.PI/180,e=(R()*70-15)*Math.PI/180,d=V(Math.sin(az)*Math.cos(e),Math.sin(e),-Math.cos(az)*Math.cos(e)),a=R()*6.28,r=Math.sqrt(R())*2;
  return {s:R(),v:.7+R()*.6,w:C0.clone().addScaledVector(d,rad(d)-.1),f:V((R()-.5)*8,FLOOR+.8+R()*6,(R()-.5)*7),o:V(Math.cos(a)*r,Math.sin(a)*r,0),side:R()<.5?-1:1,b:R()*6}; }));
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=V(),ONE=V(1,1,1),T3=V(),S3=V();
/* ---------- 숨 ---------- */
const br={mode:'auto',t:0,v:0,dir:1,hold:false,full:false}; let noise=null;
function sound(sp){ const ac=K.ac(); if(!ac) return; if(!noise){ const n=ac.sampleRate*2,bf=ac.createBuffer(1,n,ac.sampleRate),d=bf.getChannelData(0); for(let i=0;i<n;i++)d[i]=R()*2-1; const s=ac.createBufferSource(); s.buffer=bf; s.loop=true; const f=ac.createBiquadFilter(); f.type='bandpass'; f.Q.value=.7; const g=ac.createGain(); g.gain.value=0; s.connect(f).connect(g).connect(ac.destination); s.start(); noise={f,g}; }
  noise.f.frequency.setTargetAtTime(br.dir>0?900:520,ac.currentTime,.1); noise.g.gain.setTargetAtTime(K.muted()?0:Math.min(.09,sp*.13),ac.currentTime,.08); }
function breathe(dt){ const o=br.v; if(br.mode==='auto'){ br.t+=dt; br.v=.5-.5*Math.cos(br.t*Math.PI*2/4.8); } else br.v=clamp(br.v+(br.hold?dt/1.9:-dt/1.7),0,1);
  const sp=(br.v-o)/Math.max(dt,.001); if(Math.abs(sp)>.01) br.dir=sp>0?1:-1; const s=1+.13*sm(0,1,br.v); W.scale.setScalar(s); W.position.y=FLOOR*(1-s); sound(Math.abs(sp)); return sp; }
function gasStep(dt,sp,T){ const inR=Math.max(0,sp),outR=Math.max(0,-sp), air=A.visible;
  for(let k=0;k<2;k++) for(let i=0;i<NG;i++){ const g=gas[k][i]; let sz=1;
    if(air){ const flow=(k?-outR:inR)*.42*g.v*dt; g.s+=flow+(k?-.004:.004)*dt; if(g.s>1)g.s-=1; if(g.s<0)g.s+=1; const z=46-45*g.s; // 0 들머리, 1 기관지 끝
      if(z>17) P.set(g.o.x,TY+g.o.y,z); else { const t=(17-z)/16; P.set(g.side*EX*t+g.o.x*.85,TY+g.o.y*.85,17-16*t); } }
    else { // 산소: 문->떠다님->벽 / 이산화 탄소: 벽->떠다님->문
      const s=g.s; let rate; if(!k) rate=s<.45?inR*.75+.004:.07; else rate=s<.55?.08:outR*.8+.004; g.s+=rate*g.v*dt; if(g.s>=1) g.s=0;
      const u=k?1-g.s:g.s; if(u<.45){ const t=u/.45; P.set(g.o.x,TY+g.o.y,22-14.5*Math.min(1,t*1.6)); if(t>.625) P.lerpVectors(T3.set(g.o.x,TY+g.o.y,7.5),g.f,sm(0,1,(t-.625)/.375)); } else P.lerpVectors(g.f,g.w,sm(0,1,(u-.45)/.55)); sz=sm(0,.06,g.s)*sm(1,.94,g.s); }
    P.y+=Math.sin(T*1.4+g.b)*.12; cam.getWorldPosition(T3); const d=P.distanceTo(T3); if(d<1.1){ T3.subVectors(P,T3).normalize().multiplyScalar(1.1-d); P.add(T3); }
    M4.compose(P,Q.identity(),S3.setScalar(Math.max(.001,sz))); (k?co:ox).setMatrixAt(i,M4); }
  ox.instanceMatrix.needsUpdate=co.instanceMatrix.needsUpdate=true; }
function blood(T){ if(!B.visible) return; for(let i=0;i<NC;i++){ const c=caps[i%6], t=((i*.618)%1+T*.045)%1; c.getPointAt(t,P); P.x+=Math.sin(i*7)*.12; P.y+=Math.cos(i*5)*.12; E.set(i+T*.6,i*2+T*.4,0); M4.compose(P,Q.setFromEuler(E),ONE); cells.setMatrixAt(i,M4); cells.setColorAt(i,tc.lerpColors(DARK,LITE,sm(.35,.65,t))); } cells.instanceMatrix.needsUpdate=true; cells.instanceColor.needsUpdate=true; }
/* ---------- 살펴볼 곳, 나르기 ---------- */
function mark(x,z,c){ const g=new THREE.Group(); g.position.set(x,FLOOR+.12,z); const r=new THREE.Mesh(new THREE.TorusGeometry(.95,.09,10,40),new THREE.MeshBasicMaterial({color:c})); r.rotation.x=Math.PI/2; const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,3.4,28,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false})); b.position.y=1.7; b.renderOrder=4; g.add(r,b); B.add(g); return {x,z,g,b,col(h){r.material.color.set(h);b.material.color.set(h);}}; }
const ST=[{...mark(3,4.4,0xffe27a),n:'공기가 드나드는 길',t:'숨을 들이쉬면 코, 기관, 기관지를 지난 공기가 이 길로 들어와. 숨을 내쉬면 다시 이 길로 나가.'},
 {...mark(-5.4,-.4,0xffe27a),n:'아주 얇은 벽',t:'폐 속에는 이런 작은 공기주머니가 아주 많아. 폐포라고 불러. 벽이 아주 얇아서 산소와 이산화 탄소가 지나다닐 수 있어.'},
 {...mark(3.4,-4.4,0xffe27a),n:'감싸고 있는 혈관',t:'벽 너머로 가는 혈관이 보이지? 어두운 붉은색 혈액이 여기서 산소를 받으면 밝은 붉은색으로 바뀌어.'}];
const PA=mark(0,5.2,0x4fc3ff), PB=mark(0,-5.4,0xff6b6b);
const hand=new THREE.Mesh(new THREE.SphereGeometry(.16,20,14),new THREE.MeshPhongMaterial({color:0x4fc3ff,emissive:0x1470b8,shininess:90})); hand.position.set(.34,-.3,-.85); hand.visible=false; cam.add(hand);
const G={step:0,seen:new Set(),n:0,carry:0,trip:0}; const NB=5,NT=3;
const QS=[{q:'숨을 들이쉴 때 공기가 지나가는 차례는?',a:['코 → 기관지 → 폐 → 기관','코 → 기관 → 기관지 → 폐','코 → 식도 → 위 → 폐'],c:1,h:'큰 길을 걷다가 두 갈래로 나뉘는 길을 만났지?'},
 {q:'폐에서 혈액이 받아들이는 것은?',a:['산소','이산화 탄소','음식물'],c:0,h:'파란 구슬이 무엇이었는지 떠올려 봐.'},
 {q:'혈액이 폐에 내려놓아서 숨을 내쉴 때 몸 밖으로 나가는 것은?',a:['영양소','산소','이산화 탄소'],c:2,h:'혈관에서 받아 온 회색 구슬을 떠올려 봐.'}];
function hold(k){ G.carry=k; hand.visible=!!k; if(k){ hand.material.color.set(k===1?0x4fc3ff:0x8e96a3); hand.material.emissive.set(k===1?0x1470b8:0x23272e); } }
function pads(){ const s=G.step===3; PA.g.visible=s&&G.carry!==1; PB.g.visible=s&&G.carry===1; }
function step(n){ G.step=n; $('#msg').classList.remove('on'); $('#breath').hidden=n!==2; dots(n); ST.forEach(s=>s.g.visible=n===1); hold(0); pads();
  if(n===0) mission('기관을 따라 <b>앞으로</b> 걸어가 갈림길을 찾자');
  if(n===1){ A.visible=false; B.visible=true; rig.position.set(0,FLOOR,5.6); look.x=0; look.y=0; seen(); }
  if(n===2){ hide(); br.mode='hand'; br.v=0; br.hold=false; br.full=false; G.n=0; rig.position.set(0,FLOOR,4.6); look.y=0; look.x=.04; mission('<b>깊게</b> 들이쉬었다가 <b>끝까지</b> 내쉬자'); ui(); }
  if(n===3){ br.mode='auto'; G.trip=0; carryMsg(); }
  if(n===4){ mission('폐에 대해 알아낸 것을 확인하자'); quizRun(QS,()=>step(5)); }
  if(n===5){ mission('폐 탐험 성공!'); card('폐 탐험 성공!','<p>숨을 들이쉬면 폐에서 <b>산소</b>가 혈액으로 들어가고, 혈액에 있던 <b>이산화 탄소</b>는 숨을 내쉴 때 몸 밖으로 나가. 산소를 받은 혈액은 심장으로 가서 온몸으로 퍼져.</p><p class="s">산소와 이산화 탄소는 실제로는 눈에 보이지 않아. 여기서는 파란 구슬과 회색 구슬로 나타냈어.</p>','이어서 콩팥으로 가기',()=>K.play('kidney')); } }
function seen(){ mission(`노란 빛이 나는 곳 3군데에 가 보자 <b>${G.seen.size}/3</b>`); }
function carryMsg(){ pads(); mission((G.carry===1?'파란 산소를 <b>빨간 빛</b>이 나는 혈관 쪽으로 가져다주자':G.carry===2?'회색 이산화 탄소를 <b>파란 빛</b>이 나는 공기 길로 내보내자':'<b>파란 빛</b>이 나는 공기 길에서 산소를 받자')+` <b>${G.trip}/${NT}</b>`); }
function ui(){ $('#bc').textContent=`${G.n}/${NB}`; }
let near=-1,fade=0;
function after(p){
  if(G.step===0&&p.z<7.5&&!fade){ fade=1; const f=$('#fade'); f.textContent='더 작아져서 폐 속 공기주머니로!'; f.classList.add('on'); K.pause(true); setTimeout(()=>{ step(1); setTimeout(()=>{ f.classList.remove('on'); K.pause(false); fade=0; },700); },900); }
  if(G.step===1){ let k=-1; ST.forEach((s,i)=>{ if(Math.hypot(p.x-s.x,p.z-s.z)<1.4) k=i; }); if(k!==near){ near=k; if(k>=0){ const s=ST[k]; if(!G.seen.has(k)){ G.seen.add(k); ding(true); s.col(0x8ff0b0); } seen(); card(s.n,`<p>${s.t}</p>`,G.seen.size===3?'직접 숨 쉬어 보기':null,()=>step(2)); } else if(G.seen.size<3) hide(); } }
  if(G.step===3){ if(G.carry!==1&&Math.hypot(p.x-PA.x,p.z-PA.z)<1.5){ if(G.carry===2){ G.trip++; ding(true); msg('이산화 탄소를 내보냈어'); if(G.trip>=NT){ hold(0); pads(); carryMsg(); K.pause(true); setTimeout(()=>{ K.pause(false); step(4); },1100); return; } } else ding(true); hold(1); carryMsg(); }
    else if(G.carry===1&&Math.hypot(p.x-PB.x,p.z-PB.z)<1.5){ hold(2); ding(true); msg('산소를 주고 이산화 탄소를 받았어'); carryMsg(); } } }
function press(d){ if(br.mode!=='hand'||d===br.hold) return; br.hold=d; if(!d&&!br.full&&br.v>.05){ K.say(br.v<.5?'너무 얕아! 더 깊게 들이쉬자':'조금만 더 들이쉬자'); } }
function handTick(){ if(br.hold&&br.v>=.97) br.full=true; if(!br.hold&&br.full&&br.v<=.03){ br.full=false; return true; } return false; }
function segEnd(x,z){ const t=clamp((17-z)/16,0,1); return Math.abs(Math.abs(x)-EX*t); }
return {name:'폐',root,bg:0x7a2a34,fog:[0xa04850,14,46],G,br,step,A,B,
 ok:(x,z)=>A.visible?(z>=16?Math.abs(x)<1.5&&z<44:z>3&&segEnd(x,z)<1.25&&(z>13.5||segEnd(x,z)<1.25)):x*x+z*z<42,
 slide:(p,dt)=>{ if(A.visible&&p.z<18&&Math.abs(p.x)<EX*(17-p.z)/16+.6) p.x+=(p.x<0?-1:1)*3.2*dt; },
 after, press,
 start(){ G.seen.clear(); near=-1; fade=0; ST.forEach(s=>s.col(0xffe27a)); A.visible=true; B.visible=false; br.mode='auto'; hide(); rig.position.set(0,FLOOR,36); look.x=0; look.y=0; step(0); },
 idle(){ A.visible=false; B.visible=true; br.mode='auto'; ST.forEach(s=>s.g.visible=false); hold(0); G.step=-1; pads(); rig.position.set(0,FLOOR,4.6); },
 tick(dt,T){ const sp=breathe(dt); gasStep(dt,sp,T); blood(T); K.lamp.intensity=A.visible?26:11; for(const s of[...ST,PA,PB]) s.b.visible=Math.hypot(rig.position.x-s.x,rig.position.z-s.z)>1.8;
  if(G.step===2&&br.mode==='hand'){ if(handTick()&&!K.vr()){ G.n++; ding(true); msg('좋아! 산소가 들어오고 이산화 탄소가 나갔어'); ui(); if(G.n>=NB) setTimeout(()=>G.step===2&&step(3),1200); }
   $('#air i').style.width=br.v*100+'%'; $('#air').classList.toggle('full',br.full); $('#brb').textContent=br.hold?(br.full?'이제 손을 떼자':'들이쉬는 중'):(br.v>.04?'내쉬는 중':'누르고 있으면 들이쉬기 (스페이스바)'); } },
 vr:[{p:[0,FLOOR,27],h:'기관 속',t:['숨을 쉴 때 공기가 지나가는 길이야.','앞쪽에서 두 갈래로 나뉘어.'],on(){A.visible=true;B.visible=false;br.mode='auto';}},
  {p:[0,FLOOR,1.5],h:'폐 속 공기주머니',t:['파란 구슬은 산소, 회색 구슬은 이산화 탄소야.','벽 너머에 가는 혈관이 보여.'],on(){A.visible=false;B.visible=true;br.mode='auto';}},
  {p:[0,FLOOR,2.5],h:'직접 숨 쉬기',t:['방아쇠를 누르고 있으면 들이쉬고','놓으면 내쉬어.'],hold:1,on(){A.visible=false;B.visible=true;br.mode='hand';br.v=0;br.hold=false;br.full=false;}}],
 handTick };
}
