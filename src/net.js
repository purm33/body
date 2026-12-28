import qrcode from 'qrcode-generator';
/* 수업용 방: 사회 묶음 파이어베이스 프로젝트(vibe-ba579), 저장 칸 bodyRooms */
const firebaseConfig={apiKey:"AIzaSyBm3ivwvaxwKzlFgITgYzfUlGZNV488mC8",authDomain:"vibe-ba579.firebaseapp.com",databaseURL:"https://vibe-ba579-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"vibe-ba579",storageBucket:"vibe-ba579.firebasestorage.app",messagingSenderId:"875537548934",appId:"1:875537548934:web:02849083e528b4261fb307"};
const ROOT='bodyRooms', SITE='https://purm33.github.io/body/';
export const Q=new URLSearchParams(location.search), TEACHER=location.hash==='#teacher', LOCAL=Q.get('local')==='1';
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const ORG=[['gut','작은창자'],['heart','심장'],['lung','폐'],['kidney','콩팥']], GN=[1,2,3,4,5,6];
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const SS={get(k){try{return JSON.parse(sessionStorage.getItem(k))}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const getP=(t,p)=>p.split('/').reduce((o,k)=>o==null?undefined:o[k],t);
function setP(t,p,v){const ks=p.split('/'),l=ks.pop();let o=t;for(const k of ks)o=o[k]=(o[k]&&typeof o[k]==='object')?o[k]:{};if(v==null)delete o[l];else o[l]=JSON.parse(JSON.stringify(v))}
class LocalDB{ // ?local=1 : 한 컴퓨터 여러 창으로 시험
  constructor(){this.ls=[];addEventListener('storage',e=>{if(e.key==='body_local')this.emit()})}
  tree(){return LS.get('body_local')||{}} save(t){LS.set('body_local',t);this.emit()}
  emit(){const t=this.tree();for(const l of this.ls){const s=JSON.stringify(getP(t,l.p)??null);if(s!==l.s){l.s=s;l.cb(JSON.parse(s))}}}
  async get(p){return getP(this.tree(),p)??null} async set(p,v){const t=this.tree();setP(t,p,v);this.save(t)}
  async upd(p,o){const t=this.tree();for(const k in o)setP(t,p+'/'+k,o[k]);this.save(t)}
  async tx(p,f){const t=this.tree(),n=f(getP(t,p)??null);if(n===undefined)return false;setP(t,p,n);this.save(t);return true}
  on(p,cb){const l={p,cb};this.ls.push(l);l.s=JSON.stringify(getP(this.tree(),p)??null);cb(JSON.parse(l.s))}
  here(p){this.set(p,true)}
}
class FireDB{
  constructor(){firebase.initializeApp(firebaseConfig);this.d=firebase.database()}
  lim(p){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),9000))])}
  async get(p){return (await this.lim(this.d.ref(p).once('value'))).val()} async set(p,v){return this.lim(this.d.ref(p).set(v==null?null:v))}
  async upd(p,o){return this.lim(this.d.ref(p).update(o))}
  async tx(p,f){return (await this.lim(this.d.ref(p).transaction(f,undefined,false))).committed}
  on(p,cb){this.d.ref(p).on('value',s=>cb(s.val()),dbErr)}
  here(p){this.d.ref('.info/connected').on('value',s=>{if(s.val()){const r=this.d.ref(p);r.onDisconnect().set(false);r.set(true).catch(()=>{})}})}
}
const load=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
let DB=null,bad=false,CODE=null,R={meta:null,p:{},er:{}},onChange=()=>{};
async function openDB(){if(DB)return;if(LOCAL){DB=new LocalDB();return}const v='https://www.gstatic.com/firebasejs/10.12.2/firebase-';await load(v+'app-compat.js');await load(v+'database-compat.js');DB=new FireDB()}
const isBad=e=>/permission/i.test(String(e&&(e.code||'')+e.message));
function dbErr(e){console.warn(e);if(isBad(e)&&!bad){bad=true;if(TEACHER)help();else note('방에 연결할 수 없어. 선생님께 알려 줘.')}}
const P=(s='')=>ROOT+'/'+CODE+(s?'/'+s:'');
let ready=false;
function listen(){for(const k of['meta','p','er'])DB.on(P(k),v=>{R[k]=v||(k==='meta'?null:{});if(k==='er')ready=true;if(ready)onChange()})}
/* ---------- 점수 ---------- */
const nums=()=>Object.keys(R.p).filter(n=>R.p[n]&&R.p[n].g).sort((a,b)=>a-b), mem=g=>nums().filter(n=>R.p[n].g===g);
const oneDone=(x,o)=>!!(x.s&&x.s[o]&&x.s[o].done), allDone=x=>ORG.every(([o])=>oneDone(x,o));
const orgPt=(x,o)=>Object.values((x.s&&x.s[o]&&x.s[o].q)||{}).reduce((a,b)=>a+b,0);
const erPt=g=>{const e=R.er['g'+g];return e&&e.step===2?(e.wrong?3:5):0}, pt=x=>ORG.reduce((a,[o])=>a+orgPt(x,o),0)+erPt(x.g);
function ranks(){const l=GN.map(g=>{const m=mem(g);return{g,n:m.length,avg:m.length?m.reduce((a,n)=>a+pt(R.p[n]),0)/m.length:0}}).filter(x=>x.n);l.sort((a,b)=>b.avg-a.avg);l.forEach(x=>x.r=1+l.filter(y=>y.avg>x.avg+1e-9).length);return l}
/* ---------- 응급실 ---------- */
const CASE=[{o:0,s:'밥을 잘 먹는데도 힘이 없어요. 먹은 음식의 영양소가 몸으로 들어오지 못하는 것 같아요.',a:['폐가 음식물을 대신 소화한다','혈액이 온몸으로 나를 영양소가 줄어든다','아무 일도 일어나지 않는다'],c:1,h:'작은창자에서 흡수한 영양소는 무엇을 타고 갔지?'},
 {o:1,s:'가슴 속 박동이 아주 약해요. 혈액이 온몸을 천천히 돌고 있어요.',a:['콩팥이 대신 숨을 쉰다','뼈가 혈액을 내보낸다','온몸에 산소와 영양소가 잘 가지 못한다'],c:2,h:'산소와 영양소를 온몸으로 나르는 것은 무엇이었지?'},
 {o:2,s:'가만히 있어도 숨이 차요. 혈액이 산소를 잘 받지 못하고 있어요.',a:['혈액이 온몸으로 나를 산소가 줄어든다','위가 산소를 만든다','아무 일도 일어나지 않는다'],c:0,h:'폐에서 받은 산소는 무엇을 타고 갔지?'},
 {o:3,s:'오줌이 잘 만들어지지 않아요. 혈액에서 걸러져야 할 것이 걸러지지 않아요.',a:['폐가 오줌을 만든다','온몸을 도는 혈액 속에 노폐물이 쌓인다','침이 많이 나온다'],c:1,h:'콩팥이 걸러 내지 못한 노폐물은 어디에 남을까?'}];
const caseOf=g=>CASE[(g-1+(+CODE))%4];
/* ========================= 학생 ========================= */
let ME=null,busy=false,seenPhase='',api=null,erOpen=false;
const note=t=>{const n=$('#cmsg');if(n)n.textContent=t};
const my=()=>ME&&R.p[ME.n], live=g=>mem(g).filter(n=>R.p[n].on!==false);
const erReady=()=>{const x=my();if(!x||!R.meta||R.meta.phase!=='play')return false;return !!R.meta.er||live(x.g).every(n=>allDone(R.p[n]))};
export const inRoom=()=>!!ME, canPlay=()=>!ME||!!(R.meta&&R.meta.phase==='play');
export function progress(o,step){if(!ME||!my()||oneDone(my(),o))return;const u={at:Date.now()};u['s/'+o+'/st']=step;if(step===5)u['s/'+o+'/done']=true;DB.upd(P('p/'+ME.n),u).catch(dbErr)}
export function quizPt(o,k,first){if(!ME||!my())return;const q=(my().s&&my().s[o]&&my().s[o].q)||{};if(q['q'+k]!=null)return;DB.set(P('p/'+ME.n+'/s/'+o+'/q/q'+k),first?3:1).catch(dbErr)}
async function join(c,g,n,force){if(busy)return;if(!/^\d{4,5}$/.test(c))return note('방 번호를 확인해 줘.');if(!g)return note('모둠을 골라 줘.');if(!(n>=1&&n<=99))return note('내 번호를 써 줘.');
  busy=true;note('들어가는 중');try{await openDB();CODE=c;const m=await DB.get(P('meta'));if(!m){note('그런 방이 없어. 번호를 다시 확인해 줘.');CODE=null;return}
    const old=await DB.get(P('p/'+n)),s=SS.get('body_me');if(old&&old.on&&!force&&!(s&&s.c===c&&s.n===n)){note('');$('#dup').hidden=false;$('#dup b').textContent=n;$('#dupy').onclick=()=>join(c,g,n,true);CODE=null;return}
    await DB.upd(P('p/'+n),{g,at:Date.now(),on:true});DB.here(P('p/'+n+'/on'));ME={c,g,n};SS.set('body_me',ME);note('');listen()}catch(e){CODE=null;dbErr(e);if(!bad)note('인터넷 연결이 늦어. 다시 눌러 줘.')}finally{busy=false}}
function studentHTML(){const el=$('#cls');const m=R.meta,x=my();
  if(!ME){return}
  if(!x){SS.set('body_me',null);location.href=location.pathname+(LOCAL?'?local=1':'');return}
  $('#joinb').hidden=true;$('#joinf').hidden=true;el.hidden=false;
  const left=ORG.filter(([o])=>!oneDone(x,o)).length,L=live(x.g),ok=L.filter(n=>allDone(R.p[n])).length;let t;
  if(m.phase==='lobby')t='선생님이 시작하면 들어갈 수 있어. 조금만 기다려 줘.';
  else if(m.phase==='end')t='';
  else if(R.er['g'+x.g]&&R.er['g'+x.g].step===2)t='우리 모둠이 몸을 되살렸어! 다른 모둠을 기다리자.';
  else if(erReady())t='응급실이 열렸어! 모둠 친구와 함께 고장 난 기관을 찾자.';
  else if(left)t=`네 기관을 모두 탐험하자. <b>${4-left}/4</b> 순서는 마음대로 골라도 돼.`;
  else t=`모두 끝냈어! 모둠 친구를 기다리는 중 <b>${ok}/${L.length}</b>`;
  el.innerHTML=`<span class="who">${x.g}모둠 ${ME.n}번 · 점수 ${pt(x)}점</span><span>${t}</span>`;
  $('#erb').hidden=!(erReady()&&!(R.er['g'+x.g]&&R.er['g'+x.g].step===2));
  document.querySelectorAll('[data-org]').forEach(b=>{const d=oneDone(x,b.dataset.org);b.disabled=m.phase!=='play';b.classList.toggle('dn',d)});
  if(seenPhase&&seenPhase!==m.phase){if(m.phase!=='play'){closeER();api.home()}}seenPhase=m.phase;
  const E=$('#endv');E.hidden=m.phase!=='end';if(m.phase==='end'){const r=ranks(),me=r.find(y=>y.g===x.g);E.innerHTML=`<h2>${me?`우리 모둠은 ${me.r}등`:'탐험을 마쳤어'}</h2>${rankList(r,x.g)}<p>내 점수 ${pt(x)}점</p>`}
  if(erOpen)drawER();else if(erReady()&&!$('#hud').hidden&&allDone(x))$('#erh').hidden=false;if($('#hud').hidden||!erReady())$('#erh').hidden=true}
const rankList=(r,g)=>`<ol class="rk">${r.map(x=>`<li class="${x.g===g?'me':''}"><b>${x.r}등</b><span>${x.g}모둠</span><span>한 사람 평균 ${x.avg.toFixed(1)}점</span></li>`).join('')}</ol>`;
function openER(){erOpen=true;$('#erv').hidden=false;$('#erh').hidden=true;drawER()} function closeER(){erOpen=false;$('#erv').hidden=true}
function drawER(){const x=my(),g=x.g,c=caseOf(g),e=R.er['g'+g]||{step:0,wrong:0},v=e.v||{},L=live(g),mine=v[ME.n],step=e.step||0,op=step===0?ORG.map(o=>o[1]):c.a;
  if(step===2){$('#erv').innerHTML=`<div class="eb"><h2>몸을 되살렸어!</h2><p>고장 난 곳은 <b>${ORG[c.o][1]}</b>${c.o%2?'이었어':'였어'}. 그러면 <b>${c.a[c.c]}.</b> 기관은 이렇게 서로 이어져 있어.</p><p>${e.wrong?'한 사람마다 3점':'한 번에 해결해서 한 사람마다 5점'}을 받았어.</p><p class="tip">다른 기관이 고장 나면 어떻게 될지도 모둠 친구와 이야기해 보자.</p><button data-x>처음 화면으로</button></div>`;$('#erv [data-x]').onclick=()=>{closeER();api.home()};return}
  $('#erv').innerHTML=`<div class="eb"><h2>응급실</h2><p class="sym">${c.s}</p><p><b>${step===0?'어느 기관이 고장 났을까?':`${ORG[c.o][1]}${c.o%2?'이':'가'} 고장 나면 몸에 또 어떤 일이 생길까?`}</b></p><div class="op">${op.map((t,i)=>{const w=Object.keys(v).filter(n=>v[n]===i&&L.includes(n));return `<button data-i="${i}" class="${mine===i?'on':''}">${t}<span>${w.map(n=>n+'번').join(' ')}</span></button>`}).join('')}</div><p class="tip">${e.hint&&!Object.keys(v).length?`<b>모두 같은 답을 골랐지만 아니야.</b> ${step===0?'증상을 다시 읽어 보자.':c.h}`:`모둠 친구와 의논해서 <b>모두 같은 답</b>을 고르면 정해져. (${L.filter(n=>v[n]!=null).length}/${L.length}명 고름)`}</p><button class="q" data-x>나가기</button></div>`;
  $('#erv').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>vote(+b.dataset.i));$('#erv [data-x]').onclick=()=>{closeER();api.home()}}
function vote(i){const x=my(),g=x.g,c=caseOf(g),L=live(g),st=(R.er['g'+g]||{}).step||0;DB.tx(P('er/g'+g),e=>{e=e||{step:0,wrong:0};if((e.step||0)!==st)return e;e.v=e.v||{};e.v[ME.n]=i;e.hint=false;if(L.every(n=>e.v[n]===i)){const ok=i===(st===0?c.o:c.c);e.v=null;if(ok)e.step=st+1;else{e.wrong=(e.wrong||0)+1;e.hint=true}}return e}).catch(dbErr)}
export function student(a){api=a;onChange=()=>{if(R.meta)studentHTML()};
  const f=$('#joinf');$('#gsel').innerHTML=GN.map(g=>`<button type="button" data-g="${g}" aria-pressed="false">${g}</button>`).join('');let g=0;$('#gsel').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;g=+b.dataset.g;$('#gsel').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
  $('#joinb').onclick=()=>{f.hidden=false;$('#joinb').hidden=true;$('#pick').hidden=true;$('#rc').focus()};$('#joinx').onclick=()=>{f.hidden=true;$('#joinb').hidden=false;$('#pick').hidden=false};
  f.onsubmit=e=>{e.preventDefault();$('#dup').hidden=true;join($('#rc').value.trim(),g,+$('#rn').value).then(()=>{if(ME)$('#pick').hidden=false})};
  $('#erb').onclick=$('#erh').onclick=()=>{api.home();openER()};
  const s=SS.get('body_me'),r=Q.get('room');if(r){$('#rc').value=r;$('#joinb').onclick()}
  if(s&&(!r||r===s.c)){$('#rc').value=s.c;f.hidden=true;$('#pick').hidden=false;join(s.c,s.g,s.n,true)}}
/* ========================= 교사 ========================= */
const app=()=>$('#t');
async function claim(){ // 한 번 나온 방 번호는 어느 컴퓨터에서도 다시 나오지 않게 영원히 등록 (_used 는 지우지 마세요)
  for(let i=0;i<60;i++){const b=i<40?1000:10000,c=String(b+Math.floor(Math.random()*b*9));if(await DB.get(ROOT+'/'+c+'/meta'))continue;if(await DB.tx(ROOT+'/_used/'+c,v=>v?undefined:Date.now()))return c}throw new Error('no code')}
const rooms=()=>(LS.get('body_rooms')||[]).slice(0,3);
function openRoom(c){const l=rooms(),o=l.find(x=>x.c===c);LS.set('body_rooms',[o||{c,t:Date.now()},...l.filter(x=>x.c!==c)].slice(0,3));SS.set('body_open',c);if(CODE&&CODE!==c)return location.reload();CODE=c;listen()}
async function newRoom(){if(busy)return;busy=true;try{const c=await claim();await DB.set(ROOT+'/'+c+'/meta',{created:Date.now(),phase:'lobby'});openRoom(c)}catch(e){dbErr(e);if(!bad&&!CODE)retry();else if(!bad)alert('인터넷 연결이 늦어요. 다시 눌러 주세요.')}finally{busy=false}}
function retry(){app().innerHTML='<main><div class="c"><h2>방을 만들지 못했어요</h2><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button data-a="reload">다시 하기</button></div></main>'}
function help(){app().innerHTML=`<main><div class="c"><h2>파이어베이스에서 저장 칸을 한 번 열어 주세요</h2><p>파이어베이스 콘솔에서 사회 묶음 프로젝트(vibe-ba579)의 Realtime Database 규칙을 열고, 다른 게임 줄(예: disasterRooms) 아래에 이 줄을 넣고 게시하세요. 앞줄 끝에는 쉼표(,)가 있어야 해요.</p><code>"bodyRooms": { ".read": true, ".write": true }</code><button data-a="reload">넣었어요, 다시 열기</button></div></main>`}
const url=()=>location.protocol==='file:'&&!LOCAL?SITE:location.origin.replace('null','file://')+location.pathname.replace(/index\.html$/,'');
const reopen=()=>{const l=rooms().filter(x=>x.c!==CODE);return l.length?l.map(x=>`<button class="s" data-a="open" data-c="${x.c}">${x.c}번 방 다시 열기</button>`).join(''):'<button class="s" disabled>이전 방 다시 열기 (아직 없음)</button>'};
const STEP=['들어감','살펴보기','활동','활동','퀴즈','끝'];
function cellT(x,o){const s=x.s&&x.s[o];if(!s)return'<td class="no">아직</td>';if(s.done)return`<td class="dn">${orgPt(x,o)}점</td>`;return`<td class="go">${STEP[s.st||0]}</td>`}
let qrKey='';
function drawT(){const m=R.meta;if(!m||bad)return;const u=url(),link=u+'?room='+CODE+(LOCAL?'&local=1':''),N=nums();
  const head=`<header><h1>몸속 탐험대</h1><span class="rc">방 번호 <b>${CODE}</b></span></header>`,foot=`<div class="row">${reopen()}<button class="s" data-a="new">새 방 만들기</button></div>`;
  if(m.phase==='lobby'){app().innerHTML=head+`<main class="lob"><div class="c"><p>학생 주소</p><p class="url">${esc(u)}</p><div class="cq"><div><p>방 번호</p><p class="code">${CODE}</p></div><div id="qr"></div></div><div class="row"><button class="s" data-a="copy" data-t="${esc(link)}">주소 복사</button></div>${foot}</div>
    <div><div class="c"><button class="y" data-a="start" ${N.length?'':'disabled'}>${N.length?`${N.length}명으로 시작하기`:'학생을 기다리는 중'}</button><p class="mut">늦게 온 학생은 시작한 뒤에도 들어올 수 있어요.</p></div>
    <div class="c gs">${GN.map(g=>`<div><b>${g}모둠</b> ${mem(g).map(n=>`<button class="n" data-a="kick" data-n="${n}" title="누르면 내보내요">${n}번</button>`).join('')||'<span class="mut">아직 없음</span>'}</div>`).join('')}</div>
    <div class="c"><h3>진행 방법</h3><ol><li>학생은 QR이나 주소로 들어와 모둠과 번호를 골라요.</li><li>시작하면 각자 네 기관을 원하는 순서로 탐험해요. 한 기관에 활동과 퀴즈 3문제가 있어요.</li><li>모둠 모두가 네 기관을 끝내면 응급실이 열려요. 모둠이 같은 답을 골라야 정해져요.</li><li>퀴즈는 한 번에 맞히면 3점, 다시 풀면 1점이에요. 응급실은 한 사람마다 5점이나 3점이에요.</li></ol></div></div></main>`;
    const q=qrcode(0,'M');q.addData(link);q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:8,margin:16,scalable:true});return}
  const r=ranks(),end=m.phase==='end';
  app().innerHTML=head+`<main>${end?`<div class="c"><h2>결과</h2>${rankList(r)}<p class="mut">순위는 모둠 총점 ÷ 인원이에요.</p></div>`:''}<div class="c bar"><span>네 기관을 끝낸 학생 <b>${N.filter(n=>allDone(R.p[n])).length}/${N.length}명</b></span>${end?'<button data-a="back">이어서 더 하기</button>':`<button data-a="er" ${m.er?'disabled':''}>${m.er?'응급실 모두 열림':'응급실 모두 열기'}</button><button class="y" data-a="end">마치고 순위 보기</button>`}</div>
   <div class="grid">${GN.filter(g=>mem(g).length).map(g=>{const e=R.er['g'+g],k=r.find(x=>x.g===g),c=caseOf(g);return`<div class="c"><div class="gh"><h3>${g}모둠</h3><span>평균 ${k.avg.toFixed(1)}점</span></div><table><tr><th></th>${ORG.map(o=>`<th>${o[1]}</th>`).join('')}</tr>${mem(g).map(n=>`<tr class="${R.p[n].on===false?'off':''}"><th><button class="n" data-a="kick" data-n="${n}" title="누르면 내보내요">${n}번</button></th>${ORG.map(([o])=>cellT(R.p[n],o)).join('')}</tr>`).join('')}</table><p class="ert">응급실: ${!e?'아직':e.step===2?`해결 (${ORG[c.o][1]} 고장, ${e.wrong?`${e.wrong}번 틀림`:'한 번에'})`:e.step===1?'고장 난 기관을 찾음':'의논 중'}</p></div>`}).join('')}</div>
   <div class="c"><p><b>학생 주소</b> ${esc(u)} &nbsp; <b>방 번호</b> ${CODE}</p><p class="mut">흐리게 보이는 학생은 연결이 끊긴 학생이에요. 응급실에서는 연결된 학생끼리만 답을 맞춰요.</p>${foot}</div></main>`}
export async function teacher(){document.title='선생님, 몸속 탐험대';document.body.className='tch';document.body.innerHTML='<div id="t"><main><p>방을 준비하고 있어요.</p></main></div>';onChange=drawT;
  app().onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;try{
    if(a==='reload')location.reload();else if(a==='open')openRoom(b.dataset.c);else if(a==='new'){if(!nums().length||confirm('새 방을 만들까요? 지금 방은 ‘다시 열기’로 돌아올 수 있어요.'))newRoom()}
    else if(a==='copy'){await navigator.clipboard.writeText(b.dataset.t);b.textContent='복사했어요'}
    else if(a==='start'||a==='back')await DB.upd(P('meta'),{phase:'play'});else if(a==='er')await DB.upd(P('meta'),{er:true});else if(a==='end'){if(confirm('탐험을 마치고 순위를 볼까요?'))await DB.upd(P('meta'),{phase:'end'})}
    else if(a==='kick'){if(confirm(b.dataset.n+'번 학생을 내보낼까요? 이 학생의 점수도 지워져요.'))await DB.set(P('p/'+b.dataset.n),null)}}catch(x){dbErr(x);if(!bad)alert('인터넷 연결이 늦어요. 다시 눌러 주세요.')}};
  try{await openDB()}catch(e){return retry()}
  const l=rooms(),c=SS.get('body_open')||(l[0]&&Date.now()-l[0].t<12*3600e3?l[0].c:null);try{if(c&&await DB.get(ROOT+'/'+c+'/meta'))return openRoom(c)}catch(e){dbErr(e);if(!bad)retry();return}newRoom()}
