// Unit review and check built from the eight lessons just before it.
const QAREA=['듣기','읽기','쓰기','말하기'];
let Q=null;
const bare=w=>w.replace(/^(der|die|das) /,'');
function quizItems(){
  if(S.midOn)return midItems();
  const base=LESSONS.slice(S.n-(L().quiz==='check'?9:8)).slice(0,8),check=L().quiz==='check',N=base.length;
  // review asks the lesson sentences, the check asks the word examples
  const pair=(l,i)=>check?[l.words[i%3][3],l.words[i%3][4]]:[fill(l.de),fill(l.ko)];
  const choose=(k,a)=>{const [de,ko]=pair(base[k],k),others=[1,3].map(d=>pair(base[(k+d)%N],(k+d)%N)[1]),opts=[ko,...others];return {a,de,les:LESSONS.indexOf(base[k]),opts:[...opts.slice(k%3),...opts.slice(0,k%3)],ok:ko}};
  const write=k=>({a:2,les:LESSONS.indexOf(base[k]),de:check?bare(base[k].words[0][0]):fill(base[k].de)});
  const half=r=>[...base.keys()].filter(k=>k%2===r);
  return half(0).map(k=>choose(k,0)).concat(half(1).map(k=>choose(k,1)),[0,3,5,6].map(write),[1,4].map(k=>({a:3,les:LESSONS.indexOf(base[k]),de:pair(base[k],k)[0]})));
}
function quizStart(){speakReset();Q={n:S.n,mid:!!S.midOn,items:quizItems(),i:0,right:[0,0,0,0],total:[0,0,0,0],typed:'',log:[],rep:null}}
const refText=()=>S.view==='mock'?'':S.view==='quiz'&&Q&&Q.items[Q.i]?Q.items[Q.i].de:fill(L().de);
function quizAnswer(ok,mine){
  const x=Q.items[Q.i];Q.total[x.a]++;if(ok)Q.right[x.a]++;
  Q.log.push({a:x.a,les:x.les,ok,mine,de:x.de,q:x.q,ans:x.a<2?x.ok:x.de,mark:x.a===2&&!ok?diff(clean(mine),clean(x.de)).out:''});
  Q.i++;Q.typed='';speakReset();setup=false;
}
function quizView(){
  if(!Q||Q.n!==S.n||Q.mid!==!!S.midOn)quizStart();
  const top=`<button class="link" data-go="home">← 처음으로</button><h1>${Q.mid?'🎂 생일 시험 · 1~10강':`${S.n+1}강 · ${L().t}`}</h1>${Q.mid&&Q.i===0?'<div class="card warm">11강으로 가기 전에 1~10강을 확인해요. 영역마다 70% 이상이면 통과예요.</div>':''}`,x=Q.items[Q.i];
  if(!x){
    const pc=Q.total.map((n,k)=>n?Math.round(Q.right[k]/n*100):null);
    const pass=(!Q.mid&&L().quiz==='review')||pc.every(p=>p===null||p>=70);
    Q.rep=Q.rep||(S.repOpen=null,makeReport(pass));
    return `${top}<div class="card warm"><b>${pass?(Q.mid||L().quiz==='check'?'통과했어요!':'복습 끝!'):'70% 아래인 영역을 다시 익히고 도전해요.'}</b></div>${reportHTML(Q.rep)}${pass?`<button class="go" data-act="${Q.mid?'midfinish':'finish'}">${Q.mid?'11강 열기':'끝내기'}</button>`:'<button class="go" data-act="qretry">다시 점검하기</button>'}`;
  }
  let body;
  if(x.a<2)body=(x.a===0?`<div class="sub">${x.q?esc(x.q):'듣고 뜻을 고르세요.'}</div>${both(x.de)}`:`<div class="de" lang="de">${esc(x.de)}</div>${x.q?`<b>${esc(x.q)}</b>`:''}`)+x.opts.map((o,k)=>`<button data-act="qopt" data-k="${k}">${esc(o)}</button>`).join('');
  else if(x.a===2)body=`${x.make?`<div class="sub">독일어로 써 보세요.</div><b>${esc(x.q)}</b>`:`<div class="sub">듣고 써 보세요.</div>${both(x.de)}`}<input id="typed" value="${esc(Q.typed)}" lang="de" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="답"><div class="keys">${['ä','ö','ü','ß'].map(k=>`<button data-key="${k}">${k}</button>`).join('')}</div><button class="on" data-act="qwrite">답 내기</button>`;
  else body=`${x.make?`<div class="sub">독일어로 말해 보세요.</div><b>${esc(x.q)}</b>${score?`<div class="de" lang="de">${esc(x.de)}</div>`:''}`:`<div class="sub">소리 내어 읽어 보세요.</div><div class="de" lang="de">${esc(x.de)}</div>`}${scoreCard()}${score?'<button class="go" data-act="qspeak">다음</button>':'<button class="link" data-act="qskip">말하기 채점 없이 넘어가기</button>'}`;
  return `${top}<div class="sub">${QAREA[x.a]} · ${Q.i+1} / ${Q.items.length}</div><div class="card">${body}</div>`;
}
function quizClick(d){
  if(d.act==='qopt'){const o=Q.items[Q.i].opts[+d.k];quizAnswer(o===Q.items[Q.i].ok,o)}
  else if(d.act==='qwrite'){if(!Q.typed.trim())return true;quizAnswer(clean(Q.typed).toLowerCase()===clean(Q.items[Q.i].de).toLowerCase(),Q.typed.trim())}
  else if(d.act==='qspeak')quizAnswer(score.total>=70,`${score.total}점 · 약한 낱말: ${score.words.filter(weak).map(w=>w.w).join(', ')||'없음'}`);
  else if(d.act==='qskip'){Q.i++;speakReset();setup=false}
  else if(d.act==='qretry'){if(Q.mid)S.midTry=(S.midTry||0)+1;quizStart()}
  else if(d.act==='midfinish'){S.midPass=true;S.midOn=false;Q=null;studied(10);S.view='home'}
  else return false;
  hush();draw(true);return true;
}
