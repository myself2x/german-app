const AZ='en-azure',KEY='en-learn-v1';
let az={key:'',region:'koreacentral'};
try{Object.assign(az,JSON.parse(localStorage.getItem(AZ)||localStorage.getItem('de-azure'))||{})}catch(e){}
let P={done:{},words:{},hard:[],cur:null};
try{Object.assign(P,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const STEPS=['review','listen','say','why','talk','fresh','recap','done'];
const SNAME={review:'지난 복습',listen:'듣기',say:'따라 말하기',why:'왜 이렇게?',talk:'대화',fresh:'처음 듣는 문장',recap:'바로 복습',done:'마무리'};
const CHEER={start:['좋아요, 천천히 해 봐요.','오늘도 와 줘서 반가워요.','귀부터 열어 볼까요?','하나씩만 가면 돼요.','부담 없이 시작해요.'],
good:['아주 좋아요!','방금 또렷했어요.','그거예요!','귀가 열리고 있어요.','자연스러웠어요.','잘하고 있어요.'],
again:['괜찮아요, 원래 처음엔 그래요.','한 번만 더 해 볼까요?','거의 다 왔어요.','천천히 말해도 돼요.','틀려야 늘어요.'],
end:['오늘은 여기까지만 해도 충분해요.','오늘 한 만큼 분명히 늘었어요.','수고했어요. 내일 또 만나요.','꾸준함이 제일 큰 실력이에요.']};
const pick=a=>a[Math.floor(Math.random()*a.length)];
// view state
let V={screen:'home',step:0,i:0,show:false,ans:null,res:null,mic:null,busy:false,note:'',items:[],line:'',turn:0};
const lesson=()=>LESSONS[V.n];
const today=()=>Math.floor((Date.now()+9*36e5)/864e5);

function reviewItems(){
  const old=Object.entries(P.done).map(([n,d])=>({n:+n,age:today()-d})).filter(x=>x.n!==V.n);
  if(!old.length)return [];
  const due=old.filter(x=>[1,3,7,14,30].includes(x.age));
  const from=(due.length?due:old.slice(-1)).flatMap(x=>LESSONS[x.n].rv);
  const hard=P.hard.filter(h=>!from.some(f=>f[1]===h[1]));
  return [...hard.slice(-2),...from].slice(0,5);
}
function items(step){
  const l=lesson();
  if(step==='review')return reviewItems();
  if(step==='listen'||step==='say')return l.core;
  if(step==='why')return l.quiz;
  if(step==='talk')return l.dia;
  if(step==='fresh')return l.heard;
  if(step==='recap')return [...l.rv,[l.core[0][1],l.core[0][0]],[l.core[1][1],l.core[1][0]]];
  return [];
}
function stop(){V.turn++;if(V.mic)V.mic.close();V.mic=null;V.busy=false;if('speechSynthesis' in window)speechSynthesis.cancel()}
function clear(){stop();V.show=false;V.ans=null;V.res=null;V.note='';V.line=''}
function enter(k){
  clear();V.step=k;V.i=0;V.items=items(STEPS[k]);
  if(!V.items.length&&STEPS[k]!=='done')return enter(k+1);
  if(STEPS[k]==='done'){
    P.done[V.n]=today();P.cur=null;
    lesson().words.forEach(([w,m])=>P.words[w]=m);V.line=pick(CHEER.end);
  }else P.cur={n:V.n,step:k};
  if(STEPS[k]==='talk')V.line=pick(V.items[0][0].split('|'));
  save();draw();window.scrollTo(0,0);
}
function forward(){
  clear();V.i++;
  if(V.i>=V.items.length)return enter(V.step+1);
  if(STEPS[V.step]==='talk')V.line=pick(V.items[V.i][0].split('|'));
  draw();window.scrollTo(0,0);
}

async function say(text){const me=V.turn;V.busy=true;draw();session('playback');await play(text);if(me===V.turn){V.busy=false;draw()}}
function target(){
  const s=STEPS[V.step],x=V.items[V.i];
  if(s==='say')return x[0];if(s==='talk')return x[2];return x[1];
}
async function recStart(){
  stop();V.res=null;V.note='';const me=V.turn;V.busy=true;draw();session('play-and-record');
  let a,stream;
  try{a=audioCtx();stream=await navigator.mediaDevices.getUserMedia({audio:true})}
  catch(e){V.busy=false;V.note='마이크를 쓸 수 없어요. 마이크 허용을 눌러 주세요.';draw();return}
  const src=a.createMediaStreamSource(stream),node=a.createScriptProcessor(4096,1,1),chunks=[];let timer;
  const close=()=>{clearTimeout(timer);node.onaudioprocess=null;node.disconnect();src.disconnect();stream.getTracks().forEach(t=>t.stop())};
  if(me!==V.turn){close();return}
  node.onaudioprocess=e=>chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
  src.connect(node);node.connect(a.destination);timer=setTimeout(recStop,12000);
  V.mic={close,chunks,rate:a.sampleRate};V.busy=false;draw();
}
async function recStop(){
  if(!V.mic)return;
  const {close,chunks,rate}=V.mic,me=V.turn,s=STEPS[V.step],t=target();
  close();V.mic=null;V.busy=true;draw();
  let r;
  try{await loadSdk();r=await assess(to16k(chunks,rate),s==='talk'?'':t)}
  catch(e){r={err:'채점에 연결하지 못했어요. 인터넷과 키를 확인해 주세요.'}}
  if(me!==V.turn)return;
  V.busy=false;
  if(r.err){V.note=r.err;draw();return}
  r.ok=s==='talk'?true:r.total>=75&&r.weak.length<=1;
  V.res=r;V.line2=pick(r.ok?CHEER.good:CHEER.again);
  if(!r.ok&&s!=='talk'){const ko=s==='say'?V.items[V.i][1]:V.items[V.i][0];if(!P.hard.some(h=>h[1]===t)){P.hard.push([ko,t]);P.hard=P.hard.slice(-20);save()}}
  else if(s==='review'){P.hard=P.hard.filter(h=>h[1]!==t);save()}
  draw();
}

const btn=(act,label,cls='',dis=false)=>`<button class="${cls}" data-act="${act}" ${dis?'disabled':''}>${label}</button>`;
function mic(){
  if(!az.key)return `<div class="card warn"><b>말하기 채점을 켜려면 키를 한 번만 넣어 주세요.</b><input id="azkey" type="password" placeholder="마이크로소프트 키 붙여 넣기" autocomplete="off">${btn('key','저장하고 말하기 켜기')}<div class="sub">키 없이 하려면 소리 내어 말한 뒤 다음을 누르세요.</div></div>`;
  return V.mic?btn('stop','■ 다 말했어요','rec'):V.busy?btn('x','잠깐만요…','rec',true):btn('rec',V.res?'🎤 다시 말하기':'🎤 누르고 말하기','rec');
}
function feedback(){
  const r=V.res;if(!r)return V.note?`<div class="card warn">${esc(V.note)}</div>`:'';
  return `<div class="card soft"><b>${esc(V.line2)}</b><br><span class="sub">들린 말</span> ${esc(r.text)}${r.weak.length&&STEPS[V.step]!=='talk'?`<br><span class="sub">다시 연습할 단어</span> <b>${esc(r.weak.join(', '))}</b>`:''}</div>`;
}
const listen=(text,label='▶ 듣기')=>`<button data-say="${esc(text)}" ${V.busy?'disabled':''}>${label}</button>`;
const next=()=>btn('next',V.i+1<V.items.length?'다음':'다음 단계로','main');
const opts=(x,first)=>{const o=[x[first],x[first+1],x[first+2]],r=(V.i+V.n)%3;return [0,1,2].map(k=>(k+r)%3).map(k=>`<button class="opt ${V.ans!==null&&k===0?'right':''} ${V.ans===k&&k?'wrong':''}" data-ans="${k}">${esc(o[k])}</button>`).join('')};

function home(){
  const count=Object.keys(P.done).length,nextN=LESSONS.findIndex((_,n)=>!(n in P.done));
  const words=Object.entries(P.words);
  return `<div class="sub teal">영어 말하기</div><h1>${count?'다시 와서 반가워요.':'처음 만나서 반가워요.'}<br>천천히 시작해요.</h1>
  ${P.cur?`<button class="main" data-open="${P.cur.n}" data-step="${P.cur.step}">${P.cur.n+1}강 이어서 하기</button>`:nextN>=0?`<button class="main" data-open="${nextN}">${nextN+1}강 시작 · ${LESSONS[nextN].verb}</button>`:'<div class="card soft">열 강을 모두 마쳤어요. 정말 잘했어요.</div>'}
  <div class="card"><div class="row"><b>내가 걸어온 길</b><span class="sub">${count} / 100강</span></div><div class="bar"><i style="width:${count}%"></i></div></div>
  <div class="card">${LESSONS.map((l,n)=>`<button class="line" data-open="${n}"><span>${n+1}. <b>${l.verb}</b> · ${l.title}</span><span>${n in P.done?'✓':''}</span></button>`).join('')}</div>
  <details class="card"><summary><b>100강 전체 순서</b></summary>${MAP.map(([name,v],u)=>`<p><b>${u*10+1}–${u*10+10} ${name}</b><br>${v.split(' ').map(w=>w.replace('-',' ')).join(' · ')}</p>`).join('')}</details>
  <details class="card"><summary><b>단어장 (${words.length})</b></summary>${words.map(([w,m])=>`<button class="line" data-say="${esc(w)}"><span><b>${esc(w)}</b> ${esc(m)}</span><span>▶</span></button>`).join('')||'<p>강을 마치면 여기에 모여요.</p>'}</details>
  <a class="sub" href="index.html">진단 평가로 가기</a>`;
}
function view(){
  if(V.screen==='home')return home();
  const l=lesson(),s=STEPS[V.step],x=V.items[V.i];
  const head=`<div class="row sub"><span>${V.n+1}강 · ${l.verb}</span><span>${SNAME[s]} ${s==='done'?'':(V.i+1)+' / '+V.items.length}</span></div><div class="bar"><i style="width:${Math.round(V.step/7*100)}%"></i></div>`;
  const quit='<div class="grow"></div><button class="link" data-act="home">잠깐 멈추기</button>';
  let b='';
  if(s==='review'||s==='recap')b=`<h2>영어로 말해 보세요</h2><div class="card q">${esc(x[0])}</div>${mic()}${feedback()}${V.show?`<div class="card"><b lang="en">${esc(x[1])}</b></div>${listen(x[1])}`:btn('show','정답 보기')}${next()}`;
  else if(s==='listen')b=`<p class="teal">${V.i?'':esc(l.ko)}</p><h2>글자 없이 먼저 들어 보세요</h2>${listen(x[0],'▶ 소리 듣기')}${V.show>=1?`<div class="card">${esc(x[1])}</div>`:btn('show1','뜻 보기')}${V.show===2?`<div class="card q" lang="en">${esc(x[0])}</div>`:btn('show2','글자 보기')}${next()}`;
  else if(s==='say')b=`<h2>듣고 그대로 말해 보세요</h2><div class="card q" lang="en">${esc(x[0])}</div><div class="sub">${esc(x[1])}</div>${listen(x[0])}${mic()}${feedback()}${next()}`;
  else if(s==='why')b=`<h1>왜 이렇게?</h1>${V.i?'':l.why.map(([t,d])=>`<div class="card"><b lang="en">${esc(t)}</b><br>${esc(d)}</div>`).join('')}<div class="card soft"><b>바로 해 보기</b><br>${esc(x[0])}</div>${opts(x,1)}${V.ans!==null?next():''}`;
  else if(s==='talk')b=`<h2>상대 말을 듣고 대답하세요</h2>${listen(V.line,'▶ 상대 말 듣기')}${V.show?`<div class="card" lang="en">${esc(V.line)}</div>`:btn('show','상대 말 글자 보기')}<div class="card soft">${esc(x[1])}</div>${mic()}${feedback()}${V.res||V.ans!==null?`<div class="card"><span class="sub">이렇게도 말해요</span><br><b lang="en">${esc(x[2])}</b></div>${listen(x[2])}`:btn('model','모르겠어요 · 예시 보기')}${next()}`;
  else if(s==='fresh')b=`<h2>처음 듣는 문장이에요<br>${esc(x[1])}</h2>${listen(x[0],'▶ 소리 듣기')}${opts(x,2)}${V.ans!==null?`<div class="card q" lang="en">${esc(x[0])}</div>${next()}`:''}`;
  else{
    b=`<h1>${esc(V.line)}</h1><div class="card"><b>오늘의 단어</b>${l.words.map(([w,m])=>`<button class="line" data-say="${esc(w)}"><span><b>${esc(w)}</b> ${esc(m)}</span><span>▶</span></button>`).join('')}</div>
    <div class="card"><b>AI 프리토킹 연습 (하고 싶은 날만)</b><textarea id="prompt" readonly>${esc(prompt())}</textarea><button data-act="copy">프롬프트 복사하기</button><div class="sub">${esc(V.note||'Claude 앱에 붙여 넣고 음성으로 시작하세요.')}</div></div>${btn('home','오늘은 끝내기','main')}`;
    return head+b;
  }
  return head+b+quit;
}
const prompt=()=>`너는 내 영어 대화 선생님이야. 미국 영어로, 중2~중3 수준의 쉬운 말로 10분 동안 대화해 줘. 오늘 배운 동사는 ${lesson().verb}야. 핵심 문장: ${lesson().core.map(c=>c[0]).join(' / ')} 이 표현을 내가 쓰게 질문해 줘. 내가 말하는 중에는 끊지 말고, 끝난 뒤에 틀린 것 두세 개만 한국어로 알려 줘.`;
function draw(){app.innerHTML=view()}

app.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.open!==undefined){audioCtx();V.screen='lesson';V.n=+d.open;V.line=pick(CHEER.start);return enter(+(d.step||0))}
  if(d.say!==undefined){stop();return say(d.say)}
  if(d.ans!==undefined){if(V.ans===null){V.ans=+d.ans;draw()}return}
  const a=d.act;
  if(a==='next')return forward();
  if(a==='rec')return recStart();
  if(a==='stop')return recStop();
  if(a==='home'){clear();V.screen='home';V.note=''}
  else if(a==='key'){const k=document.getElementById('azkey').value.trim();if(!k)return;az.key=k;try{localStorage.setItem(AZ,JSON.stringify(az))}catch(e){}}
  else if(a==='show')V.show=true;
  else if(a==='show1')V.show=Math.max(V.show||0,1);
  else if(a==='show2')V.show=2;
  else if(a==='model')V.ans=0;
  else if(a==='copy'){try{await navigator.clipboard.writeText(prompt());V.note='복사했어요.'}catch(e){V.note='위 글을 길게 눌러 복사해 주세요.'}}
  draw();
});
draw();
