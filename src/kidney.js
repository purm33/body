import * as THREE from 'three';
export function makeKidney(K){
const {$,FLOOR,clamp,sm,cam,rig,look,flesh,bump,ding,mission,card,hide,msg,quizRun,dots}=K, TY=-1, TR=3.3;
const root=new THREE.Group(),A=new THREE.Group(),B=new THREE.Group(),D=new THREE.Group(); root.add(A,B,D); const V=(x,y,z)=>new THREE.Vector3(x,y,z),R=Math.random;
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=V(),S=V(),T3=V(),UP=V(0,1,0);
let sd=23; const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
const tex=(a,b,c,l,x,y)=>{ const t=flesh(a,b,c,l); t.repeat.set(x,y); return t; }, bm=(x,y)=>{ const t=bump.clone(); t.repeat.set(x,y); return t; };
/* 알갱이 모양 */
const cg=new THREE.LatheGeometry([[0,-.05],[.1,-.055],[.19,-.1],[.27,-.09],[.31,0],[.27,.09],[.19,.1],[.1,.055],[0,.05]].map(a=>new THREE.Vector2(...a)),18);
const wg=new THREE.SphereGeometry(.24,20,14); { const p=wg.attributes.position,v=V(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const n=v.clone().normalize(),f=1.05+.16*Math.sin(n.x*4.5+1)*Math.cos(n.y*4)+.12*Math.sin(n.z*5+n.x*3); p.setXYZ(i,v.x*f,v.y*f,v.z*f); } wg.computeVertexNormals(); }
const ng=new THREE.IcosahedronGeometry(.2,1);
const mR=new THREE.MeshPhongMaterial({color:0xe0303a,emissive:0x5a0808,shininess:60,specular:0xffb0a0}), mW=new THREE.MeshPhongMaterial({color:0xa06be0,emissive:0x3a1670,shininess:70}), mN=new THREE.MeshPhongMaterial({color:0xffdf3d,emissive:0xa86a00,shininess:90});
/* ---------- 콩팥으로 가는 혈관 ---------- */
const path=new THREE.CatmullRomCurve3([[0,42],[0,34],[-3,27],[-7,21],[-6.5,14],[-1,9],[3,3],[3,-5]].map(([x,z])=>V(x,TY,z)));
{ const g=new THREE.TubeGeometry(path,220,TR,30,false),p=g.attributes.position,n=g.attributes.normal; for(let i=0;i<p.count;i++){ const k=.12*Math.sin(Math.floor(i/31)*.9); p.setXYZ(i,p.getX(i)-n.getX(i)*k,p.getY(i)-n.getY(i)*k,p.getZ(i)-n.getZ(i)*k); } g.computeVertexNormals(); A.add(new THREE.Mesh(g,new THREE.MeshPhongMaterial({map:tex('#c24a4e','#7f1a26','#ee9088',140,11,2),bumpMap:bm(11,2),bumpScale:2,specular:0x8a4a44,shininess:36,side:THREE.BackSide}))); 
  const e=new THREE.Mesh(new THREE.CircleGeometry(TR+.2,32),new THREE.MeshBasicMaterial({color:0xffc9b4,fog:false})); path.getPointAt(1,e.position); e.lookAt(path.getPointAt(.97)); A.add(e); }
const samp=path.getSpacedPoints(200), flow=[[cg,mR,95,1],[wg,mW,42,.8],[ng,mN,22,.8]].map(([g,m,n,s])=>{ const im=new THREE.InstancedMesh(g,m,n); im.frustumCulled=false; A.add(im); return {im,s,L:[...Array(n)].map(()=>{ const a=R()*6.283,r=Math.sqrt(R())*2.5; return {u:R(),x:Math.cos(a)*r,y:Math.sin(a)*r,v:.7+R()*.6,b:R()*6}; })}; });
/* ---------- 거름 장치 ---------- */
{ const d=new THREE.Mesh(new THREE.SphereGeometry(16,56,30),new THREE.MeshPhongMaterial({map:tex('#a8483f','#6e2222','#dc8a72',130,7,3),bumpMap:bm(7,3),bumpScale:2.5,shininess:24,specular:0x5a3028,side:THREE.BackSide})); d.position.y=1; B.add(d);
  const f=new THREE.Mesh(new THREE.CircleGeometry(16,60),new THREE.MeshPhongMaterial({map:tex('#b9584b','#7c2c28','#e59a80',70,4,4),bumpMap:bm(4,4),bumpScale:1.6,shininess:34,specular:0x6a4038})); f.rotation.x=-Math.PI/2; f.position.y=FLOOR; B.add(f); }
const KC=V(0,.9,-5.4), kp=[]; for(let i=0;i<30;i++){ const a=i*2.399,h=1-2*(i+.5)/30,r=Math.sqrt(1-h*h),q=1.7+.85*((i*7)%5)/4; kp.push(V(Math.cos(a)*r*q,h*q,Math.sin(a)*r*q).add(KC)); }
for(let i=0;i<kp.length;i++){ let b=i+1,m=1e9; for(let j=i+1;j<kp.length;j++){ const d=kp[i].distanceTo(kp[j]); if(d<m){m=d;b=j;} } if(i+1<kp.length)[kp[i+1],kp[b]]=[kp[b],kp[i+1]]; }
const knot=new THREE.CatmullRomCurve3([V(-9,3.4,-12),V(-4.4,3.2,-7.6),...kp,V(4.4,3.4,-7.6),V(9,3.8,-12)]);
{ const g=new THREE.TubeGeometry(knot,420,.4,12,false); B.add(new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:0xd8343c,emissive:0x3a0508,shininess:70,specular:0xaa6060,transparent:true,opacity:.9})));
  const cup=new THREE.Mesh(new THREE.SphereGeometry(3.55,40,28),new THREE.MeshPhongMaterial({color:0xffc6a8,transparent:true,opacity:.22,shininess:90,specular:0xffffff,side:THREE.DoubleSide,depthWrite:false})); cup.position.copy(KC); cup.renderOrder=3; B.add(cup); }
const pipe=new THREE.CatmullRomCurve3([V(0,-2.3,-5.6),V(.5,-3.1,-6.8),V(3.6,-3,-8.2),V(6.4,-2.4,-7),V(8.2,-2.8,-9),V(12,-3.4,-11)]);
B.add(new THREE.Mesh(new THREE.TubeGeometry(pipe,80,.62,14,false),new THREE.MeshPhongMaterial({color:0xf2c65a,emissive:0x4a3000,shininess:80,transparent:true,opacity:.62,depthWrite:false})));
const NB=60, kb=new THREE.InstancedMesh(cg,mR,NB); kb.frustumCulled=false; B.add(kb); const NP=26,pw=new THREE.InstancedMesh(wg,mW,NP); pw.frustumCulled=false; B.add(pw);
/* 골라낼 것들 */
const IT=[...Array(34)].map((_,i)=>{ const k=i<14?1:i<27?0:2, m=new THREE.Mesh([cg,wg,ng][k],[mR,mW,mN][k]); m.scale.setScalar([1.35,1.25,1.4][k]); m.visible=false; B.add(m); return {k,m,a:rr()*6.283,r:3+rr()*3.4,h:FLOOR+1+rr()*3.6,v:(.1+rr()*.12)*(rr()<.5?-1:1),b:rr()*6,on:false,t:9,f:V()}; });
/* ---------- 방광 ---------- */
const sac=new THREE.Group(); D.add(sac); { const g=new THREE.SphereGeometry(8.4,80,50),p=g.attributes.position,v=V(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const n=v.clone().normalize(),f=1+.03*Math.sin(n.x*9+Math.sin(n.y*7))*Math.cos(n.z*8)+.018*Math.sin(n.y*17); p.setXYZ(i,v.x*f,v.y*f*.92,v.z*f); } g.computeVertexNormals();
  sac.add(new THREE.Mesh(g,new THREE.MeshPhongMaterial({map:tex('#e59a88','#b5605a','#ffd8c4',110,5,3),bumpMap:bm(5,3),bumpScale:2,shininess:46,specular:0x7a5a50,side:THREE.BackSide})));
  for(const s of[-1,1]){ const o=new THREE.Mesh(new THREE.TorusGeometry(.75,.24,12,30),new THREE.MeshPhongMaterial({color:0xffc7ae,shininess:70})); o.position.set(s*4.3,3.9,-5); o.lookAt(0,0,0); sac.add(o); const h=new THREE.Mesh(new THREE.CircleGeometry(.72,26),new THREE.MeshBasicMaterial({color:0x5a1c1c})); h.position.copy(o.position).multiplyScalar(1.004); h.lookAt(0,0,0); sac.add(h); } }
const liqM=new THREE.MeshPhongMaterial({color:0xf5cf4a,emissive:0x5a4200,transparent:true,opacity:.82,shininess:120,specular:0xffffff}); const lg=new THREE.CircleGeometry(1,64,0); const lgg=new THREE.RingGeometry(0,1,64,24); const liq=new THREE.Mesh(lgg,liqM); liq.rotation.x=-Math.PI/2; D.add(liq); lg.dispose(); const lp0=lgg.attributes.position.array.slice();
const raft=new THREE.Group(); { const t=new THREE.Mesh(new THREE.TorusGeometry(.95,.24,14,36),new THREE.MeshPhongMaterial({color:0xff7a4d,shininess:60})); t.rotation.x=Math.PI/2; const d=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.1,30),new THREE.MeshPhongMaterial({color:0xfff1e2})); raft.add(t,d); D.add(raft); }
const ND=40,drop=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshPhongMaterial({color:0xffdf6a,emissive:0x6a4a00,shininess:100}),ND); drop.frustumCulled=false; D.add(drop);
const bl={v:.05,out:false,full:false,on:false};
function mark(x,z){ const c=0xffe27a,g=new THREE.Group(); g.position.set(x,FLOOR+.08,z); const r=new THREE.Mesh(new THREE.TorusGeometry(.95,.09,10,40),new THREE.MeshBasicMaterial({color:c})); r.rotation.x=Math.PI/2; const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,3.4,28,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false})); b.position.y=1.7; b.renderOrder=6; g.add(r,b); B.add(g); return {x,z,g,b,col(h){r.material.color.set(h);b.material.color.set(h);}}; }
const ST=[{...mark(-4.4,-2.6),n:'콩팥으로 온 혈액',t:'온몸을 돌고 온 혈액이야. 몸에서 영양소를 쓰고 나면 노폐물이 생기는데, 이 노폐물이 혈액에 섞여 있어. 보라색 알갱이가 노폐물이야.'},
 {...mark(0,.2),n:'거름 장치',t:'가는 혈관이 실뭉치처럼 엉켜 있어. 콩팥은 여기서 혈액 속 노폐물을 걸러 내. 콩팥 하나에 이런 거름 장치가 아주 많아.'},
 {...mark(4.6,-3.4),n:'오줌이 지나는 길',t:'걸러 낸 노폐물은 물과 함께 오줌이 되어 이 길을 지나 방광으로 가. 깨끗해진 혈액은 다시 온몸을 돌아.'}];
const G={step:0,seen:new Set(),n:0,out:0}; const NW=10,NO=2;
const QS=[{q:'콩팥이 하는 일은?',a:['음식물을 잘게 부순다','혈액 속 노폐물을 걸러 낸다','산소를 받아들인다'],c:1,h:'보라색 알갱이만 골라냈던 것을 떠올려 봐.'},
 {q:'콩팥에서 만들어진 오줌은 어디에 모였다가 몸 밖으로 나갈까?',a:['방광','큰창자','심장'],c:0,h:'튜브를 타고 떠 있던 곳이 어디였지?'},
 {q:'콩팥이 제 일을 하지 못하면 어떻게 될까?',a:['숨을 쉴 수 없게 된다','뼈가 약해져서 바로 넘어진다','혈액 속에 노폐물이 쌓인다'],c:2,h:'노폐물을 걸러 내지 않으면 어디에 남아 있을까?'}];
function room(n){ A.visible=n===0; B.visible=n===1; D.visible=n===2; }
function items(on){ IT.forEach(t=>{ t.on=on; t.t=9; t.m.visible=on; }); }
function fadeTo(txt,fn){ const f=$('#fade'); f.textContent=txt; f.classList.add('on'); K.pause(true); setTimeout(()=>{ if(root.visible&&G.step>=0) fn(); setTimeout(()=>{ f.classList.remove('on'); K.pause(false); fading=0; },700); },900); }
let near=-1,fading=0;
function step(n){ G.step=n; $('#msg').classList.remove('on'); $('#sift').hidden=n!==2; $('#aim').hidden=n!==2; $('#pee').hidden=n!==3; dots(n); ST.forEach(s=>s.g.visible=n===1); 
  if(n===0) mission('혈관을 따라 <b>앞으로</b> 걸어 콩팥으로 가자');
  if(n===1){ room(1); items(false); rig.position.set(0,FLOOR,5.4); look.x=.04; look.y=0; seen(); }
  if(n===2){ hide(); G.n=0; items(true); rig.position.set(0,FLOOR,5.4); look.x=.02; look.y=0; mission('<b>보라색 노폐물</b>만 눌러서 걸러 내자'); ui(); }
  if(n===3){ items(false); room(2); bl.v=.05; bl.out=bl.full=false; bl.on=true; G.out=0; rig.position.set(0,FLOOR,1.5); look.x=-.12; look.y=0; mission('방광에 오줌이 <b>가득 모이면</b> 몸 밖으로 내보내자'); ui(); }
  if(n===4){ mission('콩팥과 방광에 대해 알아낸 것을 확인하자'); quizRun(QS,()=>step(5)); }
  if(n===5){ mission('콩팥 탐험 성공!'); card('콩팥 탐험 성공!','<p>콩팥은 혈액 속 <b>노폐물</b>을 걸러 오줌을 만들고, <b>방광</b>은 오줌을 모았다가 몸 밖으로 내보내. 작은창자, 심장, 폐, 콩팥은 모두 <b>혈액</b>으로 이어져 있어.</p><p class="s">콩팥은 등 쪽 허리께에 두 개 있어. 노폐물은 눈에 보이지 않아서 보라색 알갱이로 나타냈어.</p>','처음 화면으로',K.home); } }
function seen(){ mission(`노란 빛이 나는 곳 3군데에 가 보자 <b>${G.seen.size}/3</b>`); }
function ui(){ $('#wc').textContent=`${G.n}/${NW}`; $('#oc').textContent=`${G.out}/${NO}`; }
const ray=new THREE.Raycaster(), N2=new THREE.Vector2();
function pickRay(o,d,tol){ let b=null,m=tol; for(const t of IT){ if(!t.on||t.t<2) continue; T3.subVectors(t.m.position,o); const l=T3.dot(d); if(l<.3) continue; const k=T3.addScaledVector(d,-l).length()-l*.012; if(k<m){m=k;b=t;} } return b; }
function take(t){ if(!t) return 0; if(t.k===1){ t.t=0; t.f.copy(t.m.position); return 1; } return -1; }
function judge(r){ if(r===1){ G.n++; ding(true); ui(); msg(G.n>=NW?'혈액이 깨끗해졌어':'노폐물을 걸러 냈어'); if(G.n>=NW){ G.step=2.5; setTimeout(()=>{ if(G.step===2.5) fadeTo('걸러 낸 노폐물과 함께 방광으로!',()=>step(3)); },1300); } } else if(r===-1){ ding(false); msg('이건 우리 몸에 필요해. 혈액에 남겨 두자'); } }
function tap(x,y){ if(G.step!==2) return; cam.updateMatrixWorld(); ray.setFromCamera(N2.set(x,y),cam); judge(take(pickRay(ray.ray.origin,ray.ray.direction,.5))); }
function press(d){ if(!d) return; if(G.step===2) tap(0,0); else if(G.step===3) empty(); }
function empty(){ if(bl.out) return false; if(bl.v<.9){ msg('아직 덜 모였어. 조금 더 기다리자'); return false; } bl.out=true; K.pop(); msg('방광이 오므라들며 오줌이 몸 밖으로 나가'); return true; }
function after(p){
  if(G.step===0&&!fading&&Math.hypot(p.x-samp[176].x,p.z-samp[176].z)<2.4){ fading=1; fadeTo('더 작아져서 콩팥의 거름 장치로!',()=>step(1)); }
  if(G.step===1){ let k=-1; ST.forEach((s,i)=>{ if(Math.hypot(p.x-s.x,p.z-s.z)<1.4) k=i; }); if(k!==near){ near=k; if(k>=0){ const s=ST[k]; if(!G.seen.has(k)){ G.seen.add(k); ding(true); s.col(0x8ff0b0); } seen(); card(s.n,`<p>${s.t}</p>`,G.seen.size===3?'노폐물 걸러 내기':null,()=>step(2)); } else if(G.seen.size<3) hide(); } } }
function clampP(p){ if(A.visible){ let b=0,m=1e9; for(let i=0;i<samp.length;i++){ const d=(p.x-samp[i].x)**2+(p.z-samp[i].z)**2; if(d<m){m=d;b=i;} } b=clamp(b,8,184); const c=samp[b],dx=p.x-c.x,dz=p.z-c.z,l=Math.hypot(dx,dz); if(l>1.5){ p.x=c.x+dx/l*1.5; p.z=c.z+dz/l*1.5; } }
  else if(B.visible){ const dx=p.x-KC.x,dz=p.z-KC.z,l=Math.hypot(dx,dz)||.01; if(l<4.3){ p.x=KC.x+dx/l*4.3; p.z=KC.z+dz/l*4.3; } const q=Math.hypot(p.x,p.z); if(q>8){ p.x*=8/q; p.z*=8/q; } }
  else { const q=Math.hypot(p.x,p.z); if(q>3.4){ p.x*=3.4/q; p.z*=3.4/q; } } }
const t_=V(),b_=V(); let ph=0;
function anim(dt,T){ cam.getWorldPosition(b_); const ex=b_.x,ey=b_.y,ez=b_.z;
  if(A.visible) for(const F of flow){ F.L.forEach((f,i)=>{ f.u+=dt*.022*f.v*(1+.7*Math.sin(T*5)); if(f.u>.995)f.u=.004; path.getPointAt(f.u,P); path.getTangentAt(f.u,t_); T3.crossVectors(t_,UP).normalize(); P.addScaledVector(T3,f.x); P.y+=f.y; T3.set(P.x-ex,P.y-ey,P.z-ez); const d=T3.length(); if(d<1.3) P.addScaledVector(T3.normalize(),1.3-d); M4.compose(P,Q.setFromEuler(E.set(T*.5+f.b,T*.4+f.b,0)),S.setScalar(F.s)); F.im.setMatrixAt(i,M4); }); F.im.instanceMatrix.needsUpdate=true; }
  if(B.visible){ for(let i=0;i<NB;i++){ knot.getPoint((i/NB+T*.012)%1,P); M4.compose(P,Q.setFromEuler(E.set(i+T,i*2,0)),S.setScalar(.95)); kb.setMatrixAt(i,M4); } kb.instanceMatrix.needsUpdate=true;
    for(let i=0;i<NP;i++){ const u=(i/NP+T*.05)%1; if(u<.3){ const k=kp[(i*5)%30]; pipe.getPoint(0,T3); P.lerpVectors(k,T3,sm(0,.3,u)); } else pipe.getPoint((u-.3)/.7,P); M4.compose(P,Q.setFromEuler(E.set(T+i,T,0)),S.setScalar(.62)); pw.setMatrixAt(i,M4); } pw.instanceMatrix.needsUpdate=true;
    for(const t of IT){ if(!t.on) continue; if(t.t<2){ t.t+=dt; const e=sm(0,1.1,t.t); P.lerpVectors(t.f,KC,e); P.y+=Math.sin(e*Math.PI)*.8; t.m.position.copy(P); t.m.scale.setScalar(1.25*(1-.6*e)); if(t.t>1.1){ t.on=false; t.m.visible=false; } continue; }
      t.a+=t.v*dt; P.set(Math.cos(t.a)*t.r*1.1,t.h+Math.sin(T*.9+t.b)*.25,1.2+Math.sin(t.a)*t.r*.8); const kd=Math.hypot(P.x-KC.x,P.z-KC.z); if(kd<4){ P.x=KC.x+(P.x-KC.x)/kd*4; P.z=KC.z+(P.z-KC.z)/kd*4; } T3.set(P.x-ex,P.y-ey,P.z-ez); const d=T3.length(); if(d<1.5) P.addScaledVector(T3.normalize(),1.5-d); t.m.position.copy(P); t.m.rotation.set(T*.5+t.b,T*.4,0); } }
  if(D.visible){ let done=false; if(bl.on){ if(bl.out){ bl.v-=dt/2.6; if(bl.v<=.05){ bl.v=.05; bl.out=false; done=true; } } else bl.v=Math.min(1,bl.v+dt/8); }
    const s=.84+.2*sm(0,1,bl.v)-(bl.out?.03:0), y=FLOOR-1.6+bl.v*4.6; sac.scale.setScalar(s); liq.position.y=y; const rad=8.4*s*Math.sqrt(Math.max(.05,1-(y/(8.4*.92*s))**2))+.2; liq.scale.set(rad,rad,1); const p=lgg.attributes.position; for(let i=0;i<p.count;i++) p.setZ(i,.07*Math.sin(lp0[i*3]*9+T*1.8)*Math.cos(lp0[i*3+1]*8+T*1.4)); p.needsUpdate=true; lgg.computeVertexNormals();
    raft.position.set(rig.position.x,y+.12+Math.sin(T*1.6)*.05,rig.position.z); rig.position.y=y+.2+Math.sin(T*1.6)*.05; raft.rotation.z=Math.sin(T*1.1)*.04;
    for(let i=0;i<ND;i++){ const q=i%2?1:-1,u=(i/ND+T*.35)%1; P.set(q*4.3*s*(1-.45*u),3.9*s-(3.9*s-y)*u*u,-5*s*(1-.45*u)); M4.compose(P,Q.identity(),S.setScalar(bl.out||bl.v>=1?.0001:1)); drop.setMatrixAt(i,M4); } drop.instanceMatrix.needsUpdate=true; return done; } }
return {root,bg:0x5a1c1c,fog:[0x7a2e2a,10,36],hemi:1.5,G,step,press,tap,after,clamp:clampP,samp,IT,bl,ST,
 start(){ G.seen.clear(); near=-1; fading=0; ST.forEach(s=>s.col(0xffe27a)); room(0); items(false); bl.on=false; hide(); rig.position.set(0,FLOOR,36); look.x=0; look.y=0; step(0); },
 idle(){ G.step=-1; room(1); items(false); bl.on=false; ST.forEach(s=>s.g.visible=false); },
 tick(dt,T){ const done=anim(dt,T); K.lamp.intensity=B.visible?24:D.visible?16:0; for(const s of ST) s.b.visible=Math.hypot(rig.position.x-s.x,rig.position.z-s.z)>1.8;
   if(G.step===3){ $('#ur i').style.width=bl.v*100+'%'; const f=bl.v>=.9&&!bl.out; $('#peeb').classList.toggle('full',f); $('#ot').textContent=bl.out?'내보내는 중':f?'방광이 꽉 찼어! 화장실에 가고 싶다는 신호야':'콩팥에서 온 오줌이 모이는 중'; if(done){ G.out++; ding(true); ui(); if(G.out>=NO){ bl.on=false; setTimeout(()=>G.step===3&&step(4),900); } } } },
 vr:[{p:[samp[70].x,FLOOR,samp[70].z],h:'콩팥으로 가는 혈관',t:['보라색 알갱이가 노폐물이야.','혈액에 섞여 콩팥으로 가고 있어.'],on(){G.step=-1;room(0);}},
  {p:[0,FLOOR,4.6],h:'노폐물 걸러 내기',t:['손에서 나오는 빛으로 보라색 노폐물을','가리키고 방아쇠를 당기자.'],need:5,laser:1,done:'혈액이 깨끗해졌어! 방아쇠: 방광으로',on(){G.step=-1;room(1);items(true);},act(c){ c.updateMatrixWorld(true); const o=V().setFromMatrixPosition(c.matrixWorld),d=V(0,0,-1).transformDirection(c.matrixWorld); const r=take(pickRay(o,d,.45)); if(r===-1) ding(false); return r===1; }},
  {p:[0,FLOOR,.5],h:'방광',t:['콩팥에서 온 오줌이 모이는 곳이야.','가득 차면 방아쇠를 당겨 내보내자.'],need:1,done:'오줌이 몸 밖으로 나갔어! 방아쇠: 처음으로',on(){G.step=-1;room(2);bl.v=.3;bl.out=false;bl.on=true;},act(){return empty();}}] };
}
