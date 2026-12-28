import * as THREE from 'three';
/* 혈관 타기: 기관과 기관 사이를 혈액과 함께 흘러가는 장면 */
export const RIDES={
 toHeart1:{len:105,time:25,seed:3,rad:[[0,1.75],[.35,2.5],[1,3.1]],tone:[[0,0],[1,0]],item:'nut',bag:['nut','co','waste'],title:'작은창자에서 심장으로',
  cap:[[0,'노란 <b>영양소</b>를 실은 혈액을 타고 출발! 둥둥 떠 있는 영양소를 더 모아 보자.'],[.34,'가는 혈관들이 모여 점점 굵어졌어. 지금은 간을 지나는 중이야.'],[.68,'혈액은 심장이 펌프처럼 밀어 주는 힘으로 흘러. 곧 심장이야!']],gate:[[.4,'간'],[.95,'심장']]},
 toLung:{len:100,time:25,seed:8,rad:[[0,3.1],[.55,2.6],[1,1.75]],tone:[[0,0],[1,0]],item:'co',bag:['nut','co','waste'],title:'심장에서 폐로',
  cap:[[0,'온몸에 산소를 나누어 주고 온 혈액이라 산소가 적어. 그래서 <b>어두운 붉은색</b>이야.'],[.34,'회색 구슬은 온몸에서 받아 온 <b>이산화 탄소</b>야. 모아서 폐에 내려놓자.'],[.7,'혈관이 점점 가늘어지고 있어. 폐에 거의 다 왔어!']],gate:[[.95,'폐']]},
 toHeart2:{len:100,time:25,seed:14,rad:[[0,1.75],[.45,2.6],[1,3.1]],tone:[[0,1],[1,1]],item:'ox',bag:['nut','ox','waste'],title:'폐에서 다시 심장으로',
  cap:[[0,'산소를 받은 혈액이 <b>밝은 붉은색</b>으로 바뀌었어!'],[.3,'파란 <b>산소</b>를 더 모으자. 산소는 붉고 납작한 적혈구가 날라.'],[.64,'온몸으로 가려면 힘차게 밀어 주어야 해. 그래서 심장으로 한 번 더 돌아가.']],gate:[[.95,'심장']]},
 toKidney:{len:135,time:27,seed:21,rad:[[0,3.3],[.6,2.8],[1,1.9]],tone:[[0,1],[1,1]],item:'waste',bag:['nut','ox','waste'],strong:1,title:'심장에서 콩팥으로',
  cap:[[0,'심장이 힘차게 밀어 주어서 아주 빨라. 이제 <b>온몸</b>으로 가는 길이야!'],[.27,'갈림길이야. 다른 혈액은 뇌와 근육으로 가서 <b>산소와 영양소</b>를 나누어 줘.'],[.62,'보라색은 온몸에서 생긴 <b>노폐물</b>이야. 모아서 콩팥으로 가져가자.']],gate:[[.95,'콩팥']],side:[[.36,-1,'뇌'],[.5,1,'팔다리 근육']]},
 loop:{len:190,time:42,seed:30,rad:[[0,1.9],[.2,2.9],[.42,2.9],[.5,1.9],[.58,2.8],[.8,2.9],[1,1.75]],tone:[[0,0],[.46,0],[.54,1],[1,1]],item:'',bag:['nut','co'],bag2:[2,['nut','ox']],title:'한 바퀴 돌아 처음 자리로',
  cap:[[0,'콩팥이 노폐물을 걸러 내서 혈액이 <b>깨끗해졌어</b>. 이제 처음 자리로 돌아가자.'],[.17,'다시 <b>심장</b>이야. 이번에도 먼저 폐로 가.'],[.4,'<b>폐</b>에서 산소를 받아 다시 밝은 붉은색이 됐어.'],[.62,'또 <b>심장</b>을 지나 온몸으로 나가.'],[.82,'저기가 처음 출발했던 <b>작은창자</b>야. 혈액은 이렇게 쉬지 않고 돌아.']],gate:[[.24,'심장'],[.5,'폐'],[.7,'심장'],[.95,'작은창자']]}};
export const LOAD={nut:['영양소','#ffdf3d'],ox:['산소','#4fc3ff'],co:['이산화 탄소','#aab2be'],waste:['노폐물','#a06be0']};
export function makeRide(K){
const {$,clamp,sm,cam,rig,look,flesh,bump,ding,mission}=K, V=(x,y,z)=>new THREE.Vector3(x,y,z), root=new THREE.Group(), NS=400, RM=30, NC=170, NI=13;
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=V(),T3=V(),ONE=V(1,1,1),UP=V(0,1,0),tc=new THREE.Color();
const DARK=new THREE.Color(0x8a1233), LITE=new THREE.Color(0xff2f2a), WD=new THREE.Color(0xb98aa6), WL=new THREE.Color(0xffd6ca);
const key=(l,u)=>{ let a=l[0]; for(const b of l){ if(u<=b[0]) return b[0]===a[0]?b[1]:a[1]+(b[1]-a[1])*sm(a[0],b[0],u); a=b; } return a[1]; };
const wt=flesh('#c2414a','#7d1522','#ee8a84',140), wb=bump.clone(); wt.repeat.set(1,1); wb.repeat.set(1,1);
const wallM=new THREE.MeshPhongMaterial({map:wt,bumpMap:wb,bumpScale:2.2,vertexColors:true,specular:0x8a4a44,shininess:36,side:THREE.DoubleSide});
const ringM=new THREE.MeshPhongMaterial({color:0xf2b8a6,shininess:60,specular:0xffffff}), holeM=new THREE.MeshBasicMaterial({color:0x4a0a18});
const cg=new THREE.LatheGeometry([[0,-.05],[.1,-.055],[.19,-.1],[.27,-.09],[.31,0],[.27,.09],[.19,.1],[.1,.055],[0,.05]].map(a=>new THREE.Vector2(...a)),18);
const cells=new THREE.InstancedMesh(cg,new THREE.MeshPhongMaterial({color:0xffffff,emissive:0x3a0508,shininess:60,specular:0xffb0a0}),NC); cells.frustumCulled=false; root.add(cells);
for(let i=0;i<NC;i++) cells.setColorAt(i,LITE);
const sph=new THREE.SphereGeometry(.24,18,12), IM={nut:[new THREE.IcosahedronGeometry(.27,1),0xffdf3d,0xa86a00],ox:[sph,0x4fc3ff,0x1470b8],co:[sph,0xaab2be,0x3c434d],waste:[sph,0xa06be0,0x3a1670]};
for(const k in IM) IM[k]=[IM[k][0],new THREE.MeshPhongMaterial({color:IM[k][1],emissive:IM[k][2],shininess:90})];
const items=[...Array(NI)].map(()=>{ const m=new THREE.Mesh(sph,IM.nut[1]); root.add(m); return {m,s:0,x:0,y:0,on:false}; });
let deco=new THREE.Group(), wall=null, F=[], C=null, L=1; root.add(deco);
const cd=[...Array(NC)].map(()=>{ const a=Math.random()*6.283; return {s:Math.random()*52-10,c:Math.cos(a),n:Math.sin(a),q:Math.sqrt(Math.random()),v:.75+Math.random()*.5,b:Math.random()*6}; });
const at=s=>{ const x=clamp(s/L,0,1)*NS,i=Math.min(NS-1,Math.floor(x)); return [F[i],F[i+1],x-i]; };
function place(s,x,y,out){ const [a,b,t]=at(s); out.lerpVectors(a.p,b.p,t); return out.addScaledVector(a.r,x).addScaledVector(a.u,y); }
const radAt=s=>key(C.rad,clamp(s/L,0,1));
function sign(txt){ const c=document.createElement('canvas'); c.width=512; c.height=160; const g=c.getContext('2d'); g.font='bold 84px Pretendard,"Noto Sans KR","Malgun Gothic",sans-serif'; const w=Math.min(500,g.measureText(txt).width+90); g.fillStyle='#ffe27a'; g.beginPath(); g.roundRect(256-w/2,14,w,132,46); g.fill(); g.fillStyle='#3a0710'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,256,84); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,fog:false,transparent:true,depthTest:false})); m.scale.set(2.4,.75,1); m.renderOrder=8; return m; }
function build(){ root.remove(deco); deco.traverse(o=>{ if(o.isSprite){ o.material.map.dispose(); o.material.dispose(); } else if(o.geometry) o.geometry.dispose(); }); deco=new THREE.Group(); root.add(deco); L=C.len;
  let sd=C.seed; const rr=()=>(sd=(sd*16807)%2147483647)/2147483647; for(let i=0;i<5;i++) rr();
  const pts=[V(0,0,0)]; let yaw=0,pit=0; for(let i=1;i<=Math.ceil(L/11)+1;i++){ yaw=clamp(yaw+(rr()-.5)*1.5,-1,1); pit=clamp((rr()-.5)*.75,-.32,.32); if(i===1) yaw=pit=0; const p=pts[i-1]; pts.push(V(p.x-Math.sin(yaw)*Math.cos(pit)*11,p.y+Math.sin(pit)*11,p.z-Math.cos(yaw)*Math.cos(pit)*11)); }
  const cv=new THREE.CatmullRomCurve3(pts); cv.arcLengthDivisions=600; const CL=cv.getLength(); F=[]; L=Math.min(L,CL);
  for(let i=0;i<=NS;i++){ const u=i/NS*L/CL,p=cv.getPointAt(u),t=cv.getTangentAt(u),r=V().crossVectors(t,UP).normalize(),n=V().crossVectors(r,t).normalize(); F.push({p,t,r,u:n}); }
  const ps=[],co=[],uv=[],ix=[]; for(let i=0;i<=NS;i++){ const f=F[i],u=i/NS,R=radAt(u*L),k=key(C.tone,u); for(let j=0;j<=RM;j++){ const a=j/RM*6.2832,q=R*(1+.035*Math.sin(u*L*1.15+Math.sin(a*2))+.03*Math.sin(a*5+u*L*.5)); T3.copy(f.p).addScaledVector(f.r,Math.cos(a)*q).addScaledVector(f.u,Math.sin(a)*q); ps.push(T3.x,T3.y,T3.z); tc.lerpColors(WD,WL,k); co.push(tc.r,tc.g,tc.b); uv.push(u*L/9,j/RM*2); if(i<NS&&j<RM){ const b=i*(RM+1)+j; ix.push(b,b+RM+1,b+1,b+1,b+RM+1,b+RM+2); } } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(co,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals(); { const n=g.attributes.normal; for(let i=0;i<=NS;i++){ const a=i*(RM+1),b=a+RM; T3.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize(); n.setXYZ(a,T3.x,T3.y,T3.z); n.setXYZ(b,T3.x,T3.y,T3.z); } } deco.add(new THREE.Mesh(g,wallM));
  const e=new THREE.Mesh(new THREE.CircleGeometry(radAt(L)+.4,32),new THREE.MeshBasicMaterial({color:0xffc9b4,fog:false})); e.position.copy(F[NS].p); e.lookAt(F[NS-6].p); deco.add(e);
  for(const [u,t] of C.gate){ const s=u*L,[a]=at(s),R=radAt(s),r=new THREE.Mesh(new THREE.TorusGeometry(R+.05,.24,12,44),ringM); r.position.copy(a.p); r.lookAt(T3.copy(a.p).add(a.t)); deco.add(r); const l=sign(t); place(s,0,R*.62,l.position); l.userData.s=s; deco.add(l); }
  for(const [u,d,t] of C.side||[]){ const s=u*L,[a]=at(s),R=radAt(s); place(s,d*R*.93,0,P); const n=a.r.clone().multiplyScalar(-d).addScaledVector(a.t,-.25); const r=new THREE.Mesh(new THREE.TorusGeometry(1.25,.24,12,36),ringM), h=new THREE.Mesh(new THREE.CircleGeometry(1.25,32),holeM); for(const m of[r,h]){ m.position.copy(P); m.lookAt(T3.copy(P).add(n)); deco.add(m); } const l=sign(t); place(s-.4,d*R*.62,1.35,l.position); l.userData.s=s; deco.add(l); }
  items.forEach((o,i)=>{ o.on=!!C.item; o.m.visible=o.on; if(!o.on) return; [o.m.geometry,o.m.material]=IM[C.item]; o.s=L*(.1+.8*i/(NI-1)); const a=rr()*6.283,q=(radAt(o.s)-.75)*(.35+.6*rr()); o.x=Math.cos(a)*q; o.y=Math.sin(a)*q; }); }
const G={step:-1,s:0,x:0,y:0,n:0,end:false}; let ci=-1,ph=0;
function hud(){ $('#rbag').innerHTML='<span>싣고 가는 것</span>'+(C.bag2&&ci>=C.bag2[0]?C.bag2[1]:C.bag).map(k=>`<span class="ld"><i style="background:${LOAD[k][1]}"></i>${LOAD[k][0]}${k===C.item?` <b>+${G.n}</b>`:''}</span>`).join(''); }
function aim(){ const R=Math.max(.2,radAt(G.s)-1),l=Math.hypot(G.x,G.y); if(l>R){ G.x*=R/l; G.y*=R/l; } place(G.s,G.x,G.y,rig.position); rig.position.y-=1.65; const [a,b,t]=at(G.s+3); T3.lerpVectors(a.t,b.t,t); cam.position.set(0,1.65,0); cam.rotation.set(clamp(Math.asin(clamp(T3.y,-1,1))+look.x,-1.3,1.3),Math.atan2(-T3.x,-T3.z)+look.y,0,'YXZ'); }
return {root,get bg(){return key(K.ride().tone,0)?0x5a1016:0x2c0718;},get fog(){return [key(K.ride().tone,0)?0x6a141c:0x380a20,7,34];},hemi:1.6,G,
 start(){ C=K.ride(); build(); G.step=0; G.s=L*.015; G.x=G.y=0; G.n=0; G.end=false; ci=-1; ph=0; look.x=look.y=0; mission(`<b>${C.title}</b> 혈관을 타고 가자`); $('#ride').hidden=false; hud(); aim(); },
 idle(){ G.step=-1; },
 steer(x,y,dt){ if(G.step!==0) return aim(); const l=Math.max(1,Math.hypot(x,y)); G.x+=x/l*3.6*dt; G.y+=y/l*3.6*dt; if(!K.dragging()){ const k=Math.exp(-dt*1.2); look.x*=k; look.y*=k; } aim(); },
 skip(){ if(G.step===0){ G.s=L; } },
 tick(dt,T){ if(!C) return; K.lamp.intensity=0; const o=ph; ph+=dt/.86; const f=ph%1,pu=Math.exp(-f*4.5)*(C.strong?1.9:1.1); if(G.step===0&&Math.floor(o)!==Math.floor(ph)) K.beat();
  if(G.step===0){ G.s+=L/C.time*dt*(C.strong?.6:.76)*(1+pu); const u=G.s/L; let k=0; C.cap.forEach((c,i)=>{ if(u>=c[0]) k=i; }); if(k!==ci){ ci=k; $('#rcap').innerHTML=C.cap[k][1]; hud(); } $('#rbar i').style.width=clamp(u,0,1)*100+'%';
   if(u>=.965){ G.step=1; $('#ride').hidden=true; K.next(); } }
  const u0=G.s; for(let i=0;i<NC;i++){ const c=cd[i]; c.s+=(c.v-1)*L/C.time*dt; let d=c.s; if(d>42) d=c.s=-10; if(d<-10) d=c.s=42; const s=u0+d,R=Math.max(.3,radAt(s)-.45)*c.q; place(clamp(s,0,L),c.c*R,c.n*R+Math.sin(T+c.b)*.08,P); T3.subVectors(P,cam.getWorldPosition(V3)); const l=T3.length(); if(l<1.3) P.addScaledVector(T3.normalize(),1.3-l); M4.compose(P,Q.setFromEuler(E.set(c.b+T*.5*c.v,c.b*2+T*.35,0)),s<0||s>L?ZERO:ONE); cells.setMatrixAt(i,M4); cells.setColorAt(i,tc.lerpColors(DARK,LITE,key(C.tone,clamp(s/L,0,1)))); } cells.instanceMatrix.needsUpdate=cells.instanceColor.needsUpdate=true;
  for(const m of items){ if(!m.on) continue; const d=m.s-G.s; if(d<9&&d>0){ const h=Math.hypot(m.x-G.x,m.y-G.y); if(h<1.7){ const k=Math.min(1,dt*1.6); m.x+=(G.x-m.x)*k; m.y+=(G.y-m.y)*k; } } if(d<.7){ m.on=false; m.m.visible=false; if(Math.hypot(m.x-G.x,m.y-G.y)<.95){ G.n++; ding(true); hud(); } continue; } place(m.s,m.x,m.y+Math.sin(T*1.6+m.s)*.08,m.m.position); m.m.rotation.y=T; }
  deco.children.forEach(o=>{ if(o.isSprite){ const d=o.userData.s-G.s; o.visible=d>1.5&&d<30; } }); } };
}
const V3=new THREE.Vector3(), ZERO=new THREE.Vector3(.0001,.0001,.0001);
