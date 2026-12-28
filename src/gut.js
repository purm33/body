import * as THREE from 'three';
export function makeGut(K){
const {$,FLOOR,clamp,sm,cam,rig,look,flesh,bump,ding,mission,card,hide,msg,quizRun,dots}=K, TY=-1, TR=3.7;
const root=new THREE.Group(), A=new THREE.Group(), B=new THREE.Group(); root.add(A,B); const V=(x,y,z)=>new THREE.Vector3(x,y,z), R=Math.random;
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=V(),S=V(),T3=V(),UP=V(0,1,0);
let sd=11; const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
/* ---------- 구불구불한 길 ---------- */
const path=new THREE.CatmullRomCurve3([[0,46],[0,38],[3.5,31],[9.5,26.5],[11.5,20],[7,14.5],[-.5,12.5],[-6.5,8.5],[-7.5,1.5],[-3,-4.5],[4.5,-7],[13,-9]].map(([x,z])=>V(x,TY,z)));
const wrT=flesh('#eaa07f','#b9604e','#ffdcc0',80); wrT.repeat.set(16,2); const wb=bump.clone(); wb.repeat.set(16,2);
const ridge=l=>.62*Math.pow(.5+.5*Math.sin(l*2.5),3); const LEN=path.getLength();
{ const g=new THREE.TubeGeometry(path,360,TR,30,false),p=g.attributes.position,n=g.attributes.normal; for(let i=0;i<p.count;i++){ const w=Math.floor(i/31),k=ridge(w/360*LEN)*(n.getY(i)<-.75?.25:1); p.setXYZ(i,p.getX(i)-n.getX(i)*k,p.getY(i)-n.getY(i)*k,p.getZ(i)-n.getZ(i)*k); } g.computeVertexNormals();
  A.add(new THREE.Mesh(g,new THREE.MeshPhongMaterial({map:wrT,bumpMap:wb,bumpScale:1.2,specular:0x7a5040,shininess:34,side:THREE.BackSide}))); }
{ const c=new THREE.LatheGeometry([[.15,0],[.125,.2],[.12,.36],[.075,.46],[0,.49]].map(a=>new THREE.Vector2(...a)),6); const n=2800,m=new THREE.InstancedMesh(c,new THREE.MeshPhongMaterial({color:0xffd0bd,emissive:0x4a1c14,shininess:50,specular:0x886655}),n); const nr=V(),bi=V(),t=V();
  for(let i=0;i<n;i++){ const u=.02+rr()*.96; path.getPointAt(u,P); path.getTangentAt(u,t); bi.crossVectors(t,UP).normalize(); nr.crossVectors(bi,t).normalize(); let a=rr()*6.283; if(Math.sin(a)<-.78) a+=Math.PI; const d=T3.copy(bi).multiplyScalar(Math.cos(a)).addScaledVector(nr,Math.sin(a)); P.addScaledVector(d,TR-ridge(u*LEN)+.06); Q.setFromUnitVectors(UP,d.clone().negate().addScaledVector(t,(rr()-.5)*.35).normalize()); M4.compose(P,Q,S.setScalar(.7+rr()*.6)); m.setMatrixAt(i,M4); m.setColorAt(i,new THREE.Color().setHSL(.035+rr()*.02,.95,.8+rr()*.1)); } A.add(m); }
{ const e=new THREE.Mesh(new THREE.CircleGeometry(TR+.2,32),new THREE.MeshBasicMaterial({color:0xffd9b8,fog:false})); path.getPointAt(1,e.position); e.lookAt(path.getPointAt(.97)); A.add(e); }
const samp=path.getSpacedPoints(260);
/* 떠내려가는 음식물 */
const foodG=new THREE.IcosahedronGeometry(1,4); { const p=foodG.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.92+.13*Math.sin(x*3.1+1)*Math.cos(y*2.7)+.1*Math.sin(z*4.3+x*2)+.05*Math.sin(x*11+y*9)*Math.sin(z*10); p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f); } { const q=foodG.attributes.normal,d=.02,F=(x,y,z)=>.92+.13*Math.sin(x*3.1+1)*Math.cos(y*2.7)+.1*Math.sin(z*4.3+x*2)+.05*Math.sin(x*11+y*9)*Math.sin(z*10),a=V(),t1=V(),t2=V(),p0=V(),p1=V(),p2=V(),src=new THREE.IcosahedronGeometry(1,4).attributes.position; for(let i=0;i<p.count;i++){ a.fromBufferAttribute(src,i).normalize(); t1.set(a.y,-a.x,.01).cross(a).normalize(); t2.crossVectors(a,t1); const at=(o,v)=>{ v.copy(a).add(o).normalize(); return v.multiplyScalar(F(v.x,v.y,v.z)); }; at(V(),p0); at(t1.clone().multiplyScalar(d),p1); at(t2.clone().multiplyScalar(d),p2); p1.sub(p0); p2.sub(p0); a.crossVectors(p1,p2).normalize(); q.setXYZ(i,a.x,a.y,a.z); } } }
const NF=90, food=new THREE.InstancedMesh(foodG,new THREE.MeshPhongMaterial({shininess:40,specular:0x665533}),NF); food.frustumCulled=false; A.add(food);
const FD=[...Array(NF)].map((_,i)=>{ const a=R()*6.283,r=Math.sqrt(R())*2.3; food.setColorAt(i,new THREE.Color([0xd9a441,0xa9713a,0x8fae4c,0xe0c27a][i%4])); return {u:R(),x:Math.cos(a)*r,y:Math.sin(a)*r,s:.1+R()*.2,v:.6+R()*.8,b:R()*6}; });
/* ---------- 융털 숲 ---------- */
{ const dT=flesh('#e2957c','#b05a52','#ffd2ba',110); dT.repeat.set(6,2); const d=new THREE.Mesh(new THREE.SphereGeometry(19,48,24),new THREE.MeshPhongMaterial({map:dT,side:THREE.BackSide,shininess:10})); d.position.y=2; B.add(d);
  const fT=flesh('#dd8d76','#a9554c','#ffcdb4',70); fT.repeat.set(5,5); const f=new THREE.Mesh(new THREE.CircleGeometry(19,60),new THREE.MeshPhongMaterial({map:fT,bumpMap:bump,bumpScale:1.5,shininess:36,specular:0x6a4438})); f.rotation.x=-Math.PI/2; f.position.y=FLOOR; B.add(f); }
const keep=[[0,6.4,2.4],[0,2,2.3],[3.6,3.4,1.7],[-3.8,-.6,1.7],[2.6,-4,1.8],[-2,-5,1.4],[5.6,-.8,1.4]], VI=[];
for(let t=0;t<9000&&VI.length<46;t++){ const a=rr()*6.283,r=2.2+Math.sqrt(rr())*12.5,x=Math.cos(a)*r,z=Math.sin(a)*r; if(keep.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]+.75)||VI.some(v=>Math.hypot(x-v.x,z-v.z)<(r<9?2.75:2.1))) continue; VI.push({x,z,h:4.6+rr()*2.6,r:rr()*6.283,b:rr()*6}); }
const NV=VI.length, prof=[]; for(let i=0;i<=16;i++){ const t=i/16; prof.push(new THREE.Vector2(t<.78?.95-.2*t+.05*Math.sin(t*26):.79*Math.sqrt(Math.max(0,1-((t-.78)/.22)**2)),t)); } prof[0].x=1.2;
const vT=flesh('#ffb79a','#e08a74','#ffe6d4',50); vT.repeat.set(3,3);
const skin=new THREE.InstancedMesh(new THREE.LatheGeometry(prof,22),new THREE.MeshPhongMaterial({map:vT,transparent:true,opacity:.5,shininess:70,specular:0x886655,depthWrite:false,side:THREE.DoubleSide}),NV); skin.renderOrder=3; skin.frustumCulled=false;
const loop=new THREE.CatmullRomCurve3([[-.34,-.02,0],[-.36,.25,.08],[-.3,.5,-.06],[-.34,.72,.05],[-.16,.87,0],[.16,.87,0],[.34,.72,-.05],[.3,.5,.06],[.36,.25,-.08],[.34,-.02,0]].map(a=>V(...a)));
const DARK=new THREE.Color(0x6a1838), LITE=new THREE.Color(0xe8232b), tc=new THREE.Color();
{ }
const vg=new THREE.TubeGeometry(loop,50,.1,8,false); { const p=vg.attributes.position,n=vg.attributes.normal,col=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ p.setY(i,p.getY(i)-n.getY(i)*.08); tc.lerpColors(LITE,DARK,sm(.35,.65,Math.floor(i/9)/50)); tc.toArray(col,i*3); } vg.setAttribute('color',new THREE.BufferAttribute(col,3)); }
const ves=new THREE.InstancedMesh(vg,new THREE.MeshPhongMaterial({vertexColors:true,emissive:0x2a0406,shininess:60,transparent:true,opacity:.9}),NV); ves.frustumCulled=false; B.add(ves,skin);
const MV=VI.map(()=>new THREE.Matrix4());
const NC=NV*4, cg=new THREE.SphereGeometry(.085,8,6), cells=new THREE.InstancedMesh(cg,new THREE.MeshPhongMaterial({color:0xff7a6a,emissive:0x8a1010}),NC); cells.frustumCulled=false; B.add(cells);
/* 큰 음식물, 영양소 */
const CK=[[0,1.6],[3.6,-.2],[-3.6,-.8],[2.4,-4.2]].map(([x,z],i)=>{ const m=new THREE.Mesh(foodG,new THREE.MeshPhongMaterial({color:[0xf0bd62,0xd08a4e,0xe8a869,0xc9c06a][i],bumpMap:bump,bumpScale:2,shininess:46,specular:0x776040})); m.position.set(x,FLOOR+1.5,z); B.add(m); return {m,x,z,hp:3,s:.85}; });
const nM=new THREE.MeshPhongMaterial({color:0xffdf3d,emissive:0xa86a00,shininess:90}), nG=new THREE.IcosahedronGeometry(.2,1), NU=[...Array(14)].map((_,i)=>{ const m=new THREE.Mesh(nG,nM); m.visible=false; B.add(m); return {m,b:i*1.7,on:false,v:V(),to:V()}; });
const NDR=36, dr=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshPhongMaterial({color:0xc6f27a,emissive:0x4a6a10}),NDR); dr.frustumCulled=false; B.add(dr); const DR=[...Array(NDR)].map(()=>({t:9,p:V(),v:V()})); let di=0;
function spray(to){ cam.getWorldPosition(T3); for(let i=0;i<9;i++){ const d=DR[di++%NDR]; d.t=0; d.p.copy(T3); d.p.y-=.35; d.v.copy(to).sub(d.p).multiplyScalar(2.6).add(V((R()-.5)*1.6,(R()-.5)*1.6+.6,(R()-.5)*1.6)); } }
const hand=new THREE.Mesh(nG,nM); hand.position.set(.34,-.3,-.95); hand.scale.setScalar(.65); hand.visible=false; cam.add(hand);
const glow=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.35,7.5,28,1,true),new THREE.MeshBasicMaterial({color:0x8ff0b0,transparent:true,opacity:.26,side:THREE.DoubleSide,depthWrite:false})); glow.position.y=FLOOR+3.6; glow.renderOrder=5; B.add(glow);
const fly=new THREE.Mesh(nG,nM); fly.visible=false; B.add(fly); const FL={t:9,a:V(),i:0};
function mark(x,z,c){ const g=new THREE.Group(); g.position.set(x,FLOOR+.08,z); const r=new THREE.Mesh(new THREE.TorusGeometry(.95,.09,10,40),new THREE.MeshBasicMaterial({color:c})); r.rotation.x=Math.PI/2; const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,3.4,28,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false})); b.position.y=1.7; b.renderOrder=6; g.add(r,b); B.add(g); return {x,z,g,b,col(h){r.material.color.set(h);b.material.color.set(h);}}; }
const ST=[{...mark(3.6,3.4,0xffe27a),n:'융털',t:'작은창자 안쪽 벽에는 주름이 많고, 주름마다 이런 융털이 빽빽하게 나 있어. 그래서 영양소와 닿는 면이 아주 넓어.'},
 {...mark(-3.8,-.6,0xffe27a),n:'융털 속 혈관',t:'융털 속을 들여다봐. 가는 혈관이 보이지? 융털이 흡수한 영양소는 이 혈관으로 들어가 혈액을 타고 온몸으로 가.'},
 {...mark(2.6,-4,0xffe27a),n:'떠다니는 음식물',t:'위에서 온 음식물이야. 덩어리가 커서 아직 흡수할 수 없어. 작은창자에서 나오는 소화액으로 더 잘게 분해해야 해.'}];
const G={step:0,seen:new Set(),n:0,carry:0,trip:0,goal:0}; const NT=5;
const QS=[{q:'작은창자가 하는 일은?',a:['음식물을 더 잘게 분해하고 영양소를 흡수한다','혈액을 온몸으로 내보낸다','오줌을 모아 둔다'],c:0,h:'소화액을 뿌리고 나서 무엇을 융털에 가져다주었지?'},
 {q:'융털이 빽빽하게 많아서 좋은 점은?',a:['음식물이 빨리 밖으로 나간다','뼈가 튼튼해진다','영양소를 더 많이 흡수할 수 있다'],c:2,h:'융털이 많으면 영양소와 닿는 면이 어떻게 될까?'},
 {q:'융털이 흡수한 영양소는 어떻게 온몸으로 갈까?',a:['기관지를 따라간다','혈액을 타고 간다','식도로 다시 올라간다'],c:1,h:'융털 속에 무엇이 들어 있었지?'}];
/* ---------- 진행 ---------- */
function resetFood(){ CK.forEach(c=>{ c.hp=3; c.s=.85; c.m.visible=true; }); NU.forEach(n=>{n.on=false;n.m.visible=false;}); hold(0); }
function hold(k){ G.carry=k; hand.visible=!!k; glow.visible=G.step===3&&!!k; }
function spawn(x,z,k){ for(const n of NU){ if(k<=0) break; if(n.on) continue; n.on=true; n.m.visible=true; n.v.set(x,FLOOR+1.4,z); let a=R()*6.283,r=.7+R()*1.1; n.to.set(x+Math.cos(a)*r,FLOOR+1+R()*.8,z+Math.sin(a)*r); clampB(n.to,1.35); k--; } }
function goal(){ const p=rig.position; const L=VI.map((v,i)=>[i,Math.hypot(v.x-p.x,v.z-p.z),Math.hypot(v.x,v.z)]).filter(a=>a[1]>2.6&&a[2]<7.4&&a[0]!==G.goal); L.sort((a,b)=>a[1]-b[1]); G.goal=L[Math.min(L.length-1,1+G.trip%3)][0]; glow.position.x=VI[G.goal].x; glow.position.z=VI[G.goal].z; }
function step(n){ G.step=n; $('#msg').classList.remove('on'); $('#digest').hidden=n!==2; dots(n); ST.forEach(s=>s.g.visible=n===1); hold(0);
  if(n===0) mission('구불구불한 작은창자를 따라 <b>앞으로</b> 걸어가자');
  if(n===1){ A.visible=false; B.visible=true; rig.position.set(0,FLOOR,6.6); look.x=.05; look.y=0; seen(); }
  if(n===2){ hide(); G.n=0; mission('음식물 덩어리 <b>가까이</b> 가서 소화액을 뿌리자'); ui(); }
  if(n===3){ G.trip=0; if(NU.filter(n=>n.on).length<NT) spawn(0,1.6,8); carryMsg(); }
  if(n===4){ mission('작은창자에 대해 알아낸 것을 확인하자'); quizRun(QS,()=>step(5)); }
  if(n===5){ mission('작은창자 탐험 성공!'); card('작은창자 탐험 성공!','<p>작은창자는 소화액으로 음식물을 <b>더 잘게 분해</b>하고, 융털로 <b>영양소를 흡수</b>해. 흡수한 영양소는 혈액을 타고 온몸으로 가. 혈액을 온몸으로 보내는 곳은 어디일까?</p><p class="s">실제 작은창자는 어른이 6미터쯤이고, 융털은 1밀리미터도 안 될 만큼 작아. 영양소는 눈에 보이지 않아서 노란 알갱이로 나타냈어.</p>','이어서 심장으로 가기',()=>K.play('heart')); } }
function seen(){ mission(`노란 빛이 나는 곳 3군데에 가 보자 <b>${G.seen.size}/3</b>`); }
function carryMsg(){ mission((G.carry?'<b>초록 빛</b>이 나는 융털에 영양소를 가져다주자':'떠다니는 <b>노란 영양소</b>를 모으자')+` <b>${G.trip}/${NT}</b>`); }
function ui(){ $('#dc').textContent=`${G.n}/${CK.length}`; }
const nearC=()=>{ let b=null,m=3.1; const p=rig.position; for(const c of CK){ if(c.hp<=0) continue; const d=Math.hypot(p.x-c.x,p.z-c.z); if(d<m){m=d;b=c;} } return b; };
function hit(c){ spray(c.m.position); c.hp--; if(c.hp<=0){ c.m.visible=false; spawn(c.x,c.z,3); return true; } return false; }
function press(d){ if(!d||G.step!==2) return; const c=nearC(); if(!c){ msg('덩어리에 더 가까이 가자'); return; }
  if(hit(c)){ G.n++; ding(true); msg('잘게 분해되어 영양소가 나왔어'); ui(); if(G.n>=CK.length) setTimeout(()=>G.step===2&&step(3),1300); } else K.pop(); }
let near=-1,fade=0;
function after(p){
  if(G.step===0&&!fade&&Math.hypot(p.x-samp[232].x,p.z-samp[232].z)<2.4){ fade=1; const f=$('#fade'); f.textContent='더 작아져서 융털 숲으로!'; f.classList.add('on'); K.pause(true); setTimeout(()=>{ if(G.step===0) step(1); setTimeout(()=>{ f.classList.remove('on'); K.pause(false); fade=0; },700); },900); }
  if(G.step===1){ let k=-1; ST.forEach((s,i)=>{ if(Math.hypot(p.x-s.x,p.z-s.z)<1.4) k=i; }); if(k!==near){ near=k; if(k>=0){ const s=ST[k]; if(!G.seen.has(k)){ G.seen.add(k); ding(true); s.col(0x8ff0b0); } seen(); card(s.n,`<p>${s.t}</p>`,G.seen.size===3?'소화액 뿌리러 가기':null,()=>step(2)); } else if(G.seen.size<3) hide(); } }
  if(G.step===3){ if(!G.carry){ for(const n of NU) if(n.on&&Math.hypot(p.x-n.m.position.x,p.z-n.m.position.z)<1.15){ n.on=false; n.m.visible=false; goal(); hold(1); K.pop(); carryMsg(); break; } if(!G.carry&&!NU.some(n=>n.on)) spawn(0,2,6); }
    else { const v=VI[G.goal]; if(Math.hypot(p.x-v.x,p.z-v.z)<2.15){ cam.getWorldPosition(FL.a); FL.a.y-=.3; FL.t=0; FL.i=G.goal; hold(0); G.trip++; ding(true); msg('융털이 영양소를 흡수했어'); carryMsg(); if(G.trip>=NT){ G.step=3.5; setTimeout(()=>G.step===3.5&&step(4),1700); } } } } }
function clampA(p){ let b=0,m=1e9; for(let i=0;i<samp.length;i++){ const d=(p.x-samp[i].x)**2+(p.z-samp[i].z)**2; if(d<m){m=d;b=i;} } b=clamp(b,8,240); const c=samp[b],dx=p.x-c.x,dz=p.z-c.z,l=Math.hypot(dx,dz); if(l>1.7){ p.x=c.x+dx/l*1.7; p.z=c.z+dz/l*1.7; } }
function clampB(p,r=1.45){ for(let k=0;k<2;k++) for(const v of VI){ const dx=p.x-v.x,dz=p.z-v.z,l=Math.hypot(dx,dz)||.01; if(l<r){ p.x=v.x+dx/l*r; p.z=v.z+dz/l*r; } } const l=Math.hypot(p.x,p.z); if(l>9){ p.x*=9/l; p.z*=9/l; } }
const t_=V(),b_=V(),n_=V();
function anim(dt,T){
  if(A.visible) for(let i=0;i<NF;i++){ const f=FD[i]; f.u+=dt*.012*f.v*(1+.8*Math.sin(T*1.6-f.u*40)); if(f.u>.995) f.u=.005; path.getPointAt(f.u,P); path.getTangentAt(f.u,t_); b_.crossVectors(t_,UP).normalize(); P.addScaledVector(b_,f.x); P.y+=f.y+Math.sin(T+f.b)*.12; cam.getWorldPosition(T3); const d=P.distanceTo(T3); if(d<1.4){ T3.subVectors(P,T3).normalize().multiplyScalar(1.4-d); P.add(T3); } M4.compose(P,Q.setFromEuler(E.set(T*.4+f.b,T*.3+f.b,0)),S.setScalar(f.s)); food.setMatrixAt(i,M4); }
  food.instanceMatrix.needsUpdate=true;
  if(B.visible){ VI.forEach((v,i)=>{ const w=Math.sin(T*1.1+v.b)*.045,u=Math.cos(T*.9+v.b)*.045; Q.setFromEuler(E.set(w,v.r,u)); M4.compose(P.set(v.x,FLOOR-.05,v.z),Q,S.set(1,v.h,1)); MV[i].copy(M4); skin.setMatrixAt(i,M4); ves.setMatrixAt(i,M4); });
    skin.instanceMatrix.needsUpdate=ves.instanceMatrix.needsUpdate=true;
    for(let i=0;i<NC;i++){ const k=Math.floor(i/4); loop.getPoint(((i%4)/4+T*.12+VI[k].b)%1,P); P.applyMatrix4(MV[k]); M4.compose(P,Q.identity(),S.setScalar(1)); cells.setMatrixAt(i,M4); } cells.instanceMatrix.needsUpdate=true;
    CK.forEach((c,i)=>{ const g=.4+.15*c.hp; c.s+=(g-c.s)*Math.min(1,dt*8); c.m.scale.setScalar(c.s); c.m.position.y=FLOOR+1.5+Math.sin(T+i*2)*.12; c.m.rotation.set(T*.2+i,T*.3,0); });
    NU.forEach(n=>{ if(!n.on) return; n.v.lerp(n.to,Math.min(1,dt*3)); n.m.position.copy(n.v); n.m.position.y+=Math.sin(T*1.6+n.b)*.12; n.m.rotation.y=T+n.b; });
    if(FL.t<1){ FL.t+=dt/1.1; const e=sm(0,1,FL.t); T3.set(-.34,.72,.05).applyMatrix4(MV[FL.i]); if(FL.t<.6) fly.position.lerpVectors(FL.a,T3,sm(0,.6,FL.t)); else { loop.getPoint(.3+.6*(FL.t-.6)/.4,fly.position); fly.position.applyMatrix4(MV[FL.i]); } fly.visible=FL.t<1; } }
  for(let i=0;i<NDR;i++){ const d=DR[i]; d.t+=dt; d.p.addScaledVector(d.v,dt); d.v.y-=3*dt; M4.compose(d.p,Q.identity(),S.setScalar(d.t<.45?1:.0001)); dr.setMatrixAt(i,M4); } dr.instanceMatrix.needsUpdate=true; }
let vc=0;
return {root,bg:0x8a4334,fog:[0x9c5442,9,38],hemi:1.45,G,step,press,after,VI,NU,CK,samp,path,
 clamp:p=>A.visible?clampA(p):clampB(p),
 start(){ G.seen.clear(); near=-1; fade=0; ST.forEach(s=>s.col(0xffe27a)); resetFood(); A.visible=true; B.visible=false; hide(); rig.position.set(0,FLOOR,40); look.x=0; look.y=0; step(0); },
 idle(){ G.step=-1; A.visible=false; B.visible=true; ST.forEach(s=>s.g.visible=false); hold(0); },
 tick(dt,T){ anim(dt,T); K.lamp.intensity=A.visible?0:20; for(const s of ST) s.b.visible=Math.hypot(rig.position.x-s.x,rig.position.z-s.z)>1.8;
   if(G.step===2){ const c=nearC(),b=$('#sprb'); b.classList.toggle('full',!!c); $('#dt').textContent=c?`남은 크기 ${'●'.repeat(c.hp)}`:G.n>=CK.length?'모두 잘게 분해했어':'덩어리를 찾아 가까이 가자'; } },
 vr:[{p:[samp[80].x,FLOOR,samp[80].z],h:'작은창자 속',t:['길고 구불구불한 길이야. 벽에 주름이 많고','주름마다 융털이 빽빽해.'],on(){G.step=-1;A.visible=true;B.visible=false;}},
  {p:[0,FLOOR,4.6],h:'융털 숲',t:['훨씬 더 작아졌어. 융털 속에','가는 혈관이 보여.'],on(){G.step=-1;A.visible=false;B.visible=true;resetFood();}},
  {p:[0,FLOOR,4.2],h:'소화액 뿌리기',t:['앞에 있는 음식물 덩어리에','방아쇠를 당겨 소화액을 뿌리자.'],need:3,done:'잘게 분해됐어! 방아쇠: 심장으로 가기',on(){A.visible=false;B.visible=true;resetFood();},act(){hit(CK[0]);return true;}}] };
}
