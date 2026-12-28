// Daily streak, points, spaced review, and one grammar question per lesson.
const GAP=[1,3,7,14,30];
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function studied(xp){
  S.days=S.days||[];if(!S.days.includes(day()))S.days.push(day());
  S.xp=(S.xp||0)+xp;
}
function streak(){
  const set=new Set(S.days||[]);let i=set.has(day())?0:-1,n=0;
  while(set.has(day(i))){n++;i--}
  return n;
}
const info=w=>DICT[w]||GLOSS[w.toLowerCase()];
// words from finished lessons come back the next day; saved words come back the same day
function sync(){
  S.srs=S.srs||{};
  S.done.forEach(n=>(LESSONS[n]?.words||[]).forEach(([w])=>{if(!S.srs[w])S.srs[w]={step:0,due:day(1)}}));
  S.words.forEach(w=>{if(!S.srs[w]&&info(w))S.srs[w]={step:0,due:day()}});
}
const due=()=>Object.keys(S.srs||{}).filter(w=>info(w)&&S.srs[w].due<=day()).sort((a,b)=>S.srs[a].due.localeCompare(S.srs[b].due));
function todayCard(){
  sync();const n=due().length,done=(S.days||[]).includes(day());
  return `<div class="card" style="flex-direction:row;align-items:center;justify-content:space-between"><div><b>🔥 ${streak()}일 연속</b> · ⭐ ${S.xp||0}점<div class="sub">${done?'오늘 공부 기록 완료':'강의나 복습을 끝내면 오늘이 기록돼요'}</div></div>${n?`<button data-act="rstart">🔁 복습 ${Math.min(n,10)}개</button>`:''}</div>`;
}
let R=null;
function reviewStart(){
  const list=due().slice(0,10),all=Object.keys(S.srs).filter(info);
  Object.keys(DICT).forEach(w=>{if(!all.includes(w))all.push(w)});
  R={list,i:0,picked:null,right:0,missed:{},opts:list.map((w,i)=>{
    const ok=info(w)[0],other=[...new Set(all.map(x=>info(x)[0]))].filter(m=>m!==ok);
    const o=[0,1].map(k=>other[(i*7+k*5+3)%other.length]);o.splice((i+new Date().getDate())%3,0,ok);return o})};
}
function reviewView(){
  if(!R)reviewStart();
  const top='<button class="link" data-go="home">← 처음으로</button><h1>오늘의 복습</h1>';
  if(R.i>=R.list.length)return `${top}<div class="card warm"><b>끝! ${R.right}개를 바로 맞혔어요.</b><div>맞힌 단어는 더 나중에, 틀린 단어는 내일 다시 나와요.</div></div>${go('home','처음으로')}`;
  const w=R.list[R.i],ok=info(w)[0],p=R.picked;
  return `${top}<div class="sub">${R.i+1} / ${R.list.length}</div><div class="card"><div class="de" lang="de">${esc(w)}</div><button data-say="${esc(w)}" data-rate="0.7">🔊 듣기</button>
${R.opts[R.i].map((o,k)=>`<button data-act="ropt" data-k="${k}" class="${p!==null&&o===ok?'on':''}">${esc(o)}</button>`).join('')}
${p===null?'':`<b>${p?'맞아요!':'정답은 파란색이에요.'}</b><button class="go" data-act="rnext">다음</button>`}</div>`;
}
// [question, options (first is right), why]
const GRAM=[
['Ich ___ Tom.',['heiße','heißt'],'ich 뒤에는 -e로 끝나요.'],
['___ geht es gut.',['Mir','Ich'],'안부는 "나에게"라는 뜻의 mir를 써요.'],
['Ich ___ aus Berlin.',['komme','kommst'],'ich 뒤에는 komme, du 뒤에는 kommst예요.'],
['Du ___ in Bonn.',['wohnst','wohne'],'du 뒤에는 -st가 붙어요.'],
['Ich ___ zehn Jahre alt.',['bin','habe'],'나이는 sein(bin)으로 말해요.'],
['Das ist ___ Vater.',['mein','meine'],'Vater는 남성이라 mein이에요.'],
['___ Banane ist gelb.',['Die','Der'],'Banane는 여성이라 die예요.'],
['Ich ___ Brot, bitte.',['möchte','möchtest'],'ich 뒤에는 möchte예요.'],
['Es ___ acht Uhr.',['ist','bin'],'es 뒤에는 ist예요.'],
['Er steht um sechs Uhr ___.',['auf','an'],'aufstehen의 auf는 문장 끝으로 가요.'],
['Meine Eltern ___ nett.',['sind','ist'],'부모님은 여럿이라 sind예요.'],
['Ich habe ___ Bruder.',['einen','eine'],'남성 명사를 "~을" 자리에 두면 einen이에요.'],
['21은 무엇일까요?',['einundzwanzig','zwanzigeins'],'"1과 20"처럼 뒤 숫자를 먼저 말해요.'],
['Das ist ___ Freundin.',['meine','mein'],'Freundin은 여성이라 meine예요.'],
['Meine Mutter ist jung. ___ ist nett.',['Sie','Er'],'어머니는 sie(그녀)예요.'],
['Du ___ Deutsch.',['sprichst','sprechst'],'sprechen은 du에서 e가 i로 바뀌어요.'],
['Wir ___ eine Katze.',['haben','hat'],'wir 뒤에는 haben이에요.'],
['Meine Familie ___ drei Personen.',['hat','haben'],'Familie는 하나라서 hat이에요.']];
let G=null;
function gramCard(){
  const g=GRAM[S.n];if(!g)return '';
  const order=S.n%2?[1,0]:[0,1];
  return `<div class="card"><b>바로 풀어 보기</b><div class="de">${esc(g[0])}</div><div class="row">${order.map(k=>`<button data-act="gram" data-k="${k}" class="${G===k?'on':''}">${g[1][k]}</button>`).join('')}</div>${G===null?'':`<b>${G?'다시 생각해 보세요.':'맞아요!'}</b><div>${g[2]}</div>`}</div>`;
}
function gameClick(d){
  if(d.act==='rstart'){reviewStart();S.view='review'}
  else if(d.act==='ropt'){
    if(R.picked!==null)return true;
    const w=R.list[R.i];R.picked=R.opts[R.i][+d.k]===info(w)[0];
    const s=S.srs[w];
    if(R.picked){if(!R.missed[w]){R.right++;s.due=day(GAP[s.step]);s.step=Math.min(s.step+1,GAP.length-1);S.xp=(S.xp||0)+2}}
    else{s.step=0;s.due=day(1);if(!R.missed[w]){R.missed[w]=1;R.list.push(w);R.opts.push(R.opts[R.i])}}
  }
  else if(d.act==='rnext'){R.i++;R.picked=null;if(R.i>=R.list.length)studied(0)}
  else if(d.act==='gram'){G=+d.k;if(!G)hush();draw(false);return true}
  else return false;
  hush();draw(true);return true;
}
