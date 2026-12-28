// A1 mock exam in the shape of Goethe-Zertifikat A1 Start Deutsch 1. All items are our own.
// 4 sections x 25 points, pass at 60. Opens after all 150 lessons.
const COURSE=150;
const mockOpen=()=>S.done.length>=COURSE;
// choice items: [text, question, correct, wrong, ...]
const MH=[ // part, plays, then items
[1,2,[['Entschuldigung, was kostet die Tasche? – Die kostet heute nur neunzehn Euro.','가방은 얼마인가요?','19유로','90유로','9유로'],
['Wann kommst du morgen? – Ich komme um halb drei.','몇 시에 오나요?','2시 30분','3시 30분','3시'],
['Wo ist denn das Buch? – Es liegt auf dem Tisch in der Küche.','책은 어디에 있나요?','부엌 식탁 위','침대 위','가방 안'],
['Was möchtest du trinken? – Einen Tee, bitte. Kaffee trinke ich nicht.','무엇을 마시나요?','차','커피','우유'],
['Wie fährst du zur Schule? – Meistens mit dem Bus, heute mit dem Fahrrad.','오늘은 학교에 어떻게 가나요?','자전거','버스','걸어서'],
['Welche Zimmernummer hat Frau Berg? – Zimmer zweihundertvierzehn.','방 번호는?','214','240','412']]],
[2,1,[['Liebe Kunden, unser Supermarkt schließt heute um zwanzig Uhr.','슈퍼마켓은 오늘 저녁 8시에 문을 닫는다.','맞음','틀림'],
['Achtung an Gleis drei: Der Zug nach Hamburg fährt heute von Gleis fünf.','함부르크행 기차는 3번 승강장에서 출발한다.','틀림','맞음'],
['Frau Kim aus Seoul, bitte kommen Sie zur Information.','김 씨는 안내 데스크로 가야 한다.','맞음','틀림'],
['Liebe Gäste, das Schwimmbad ist am Montag geschlossen.','수영장은 월요일에 연다.','틀림','맞음']]],
[3,2,[['Hallo Min, hier ist Anna. Ich komme zehn Minuten später. Bitte warte vor dem Kino.','어디에서 기다려야 하나요?','영화관 앞','역 앞','학교 앞'],
['Guten Tag, hier Praxis Doktor Weber. Ihr Termin ist nicht am Dienstag, sondern am Donnerstag.','진료 예약은 무슨 요일인가요?','목요일','화요일','수요일'],
['Hallo, hier ist Mama. Kauf bitte Milch und Eier. Brot haben wir noch.','사 오지 않아도 되는 것은?','빵','우유','달걀'],
['Hier ist Tom. Wir spielen am Samstag Fußball im Park. Bring bitte Wasser mit.','무엇을 가져가야 하나요?','물','공','신발'],
['Guten Tag, Ihr Paket ist da. Sie können es morgen ab neun Uhr abholen.','언제부터 찾을 수 있나요?','내일 9시','오늘 9시','내일 5시']]]];
const ML=[
[1,0,[['Hallo Lena, ich bin krank und kann heute nicht zum Deutschkurs kommen. Kannst du mir die Hausaufgaben schicken? Danke! Sara','Sara는 오늘 수업에 간다.','틀림','맞음'],
['Hallo Lena, … Kannst du mir die Hausaufgaben schicken? Sara','Sara는 숙제를 보내 달라고 한다.','맞음','틀림'],
['Lieber Jonas, am Sonntag werde ich elf Jahre alt. Die Party beginnt um drei Uhr bei uns zu Hause. Bitte komm! Dein Max','Max는 일요일에 열한 살이 된다.','맞음','틀림'],
['Lieber Jonas, … Die Party beginnt um drei Uhr bei uns zu Hause. Dein Max','파티는 공원에서 한다.','틀림','맞음'],
['Lieber Jonas, … Die Party beginnt um drei Uhr bei uns zu Hause. Dein Max','파티는 3시에 시작한다.','맞음','틀림']]],
[2,0,[['a) www.zug-info.de: Fahrpläne und Tickets für die Bahn\nb) www.stadtbus.de: Busse in der Stadt','기차를 타고 뮌헨에 가려고 해요.','a','b'],
['a) www.pizza-blitz.de: Pizza, wir liefern nach Hause\nb) www.kochschule.de: Kochkurse für Kinder','요리를 배우고 싶어요.','b','a'],
['a) www.wetter-heute.de: Wetter für morgen\nb) www.kino-stern.de: Filme und Zeiten','내일 비가 오는지 알고 싶어요.','a','b'],
['a) Wohnung, 3 Zimmer, mit Garten\nb) Zimmer für eine Person, 250 Euro','혼자 살 방을 싸게 구해요.','b','a'],
['a) Sportverein: Schwimmen, Montag\nb) Musikschule: Klavier und Gitarre','기타를 배우고 싶어요.','b','a']]],
[3,0,[['Bäckerei · Sonntag geschlossen','일요일에 빵을 살 수 있다.','틀림','맞음'],
['Bitte nicht rauchen!','여기서는 담배를 피우면 안 된다.','맞음','틀림'],
['Eintritt für Kinder bis 6 Jahre frei','5살 아이는 돈을 내지 않는다.','맞음','틀림'],
['Aufzug außer Betrieb. Bitte die Treppe benutzen.','엘리베이터를 탈 수 있다.','틀림','맞음'],
['Bibliothek: Montag bis Freitag, 10–18 Uhr','토요일에도 도서관이 연다.','틀림','맞음']]]];
const FORM={text:'당신의 친구 Min Park은 서울에서 왔고 열두 살이에요. 지금 베를린 Gartenstraße 8번지에 살아요. 한국어와 영어를 하고, 수영 강좌(Schwimmen)에 등록하려고 해요. 친구 대신 신청서를 채우세요.',
  f:[['Familienname (성)',['park']],['Alter (나이)',['12','zwölf']],['Straße und Hausnummer',['gartenstraße 8','gartenstrasse 8']],['Sprachen (한국어, 영어)',['koreanisch englisch','koreanisch und englisch','englisch koreanisch','englisch und koreanisch']],['Kurs',['schwimmen','schwimmkurs']]]};
const MSG={task:'독일 친구 Tom에게 30낱말 안팎의 편지를 쓰세요. ① 다음 달에 베를린에 간다 ② 언제 도착하는지 ③ 만날 수 있는지 물어보기',
  model:'Lieber Tom,\nich komme im Mai nach Berlin. Ich komme am Samstag um zehn Uhr an. Hast du am Sonntag Zeit? Wir können zusammen essen. Ich freue mich!\nViele Grüße\nMin',
  points:[['베를린에 간다고 알리기',/(komme|fahre|fliege|besuche)[^.!?]*berlin|berlin[^.!?]*(komme|fahre|fliege)/i,3],['언제 도착하는지',/(am|um|im)\s+[\wäöüß]+/i,3],['만날 수 있는지 묻기',/(hast du|kannst du|können wir|treffen wir|wollen wir)[^?]*\?/i,3],['인사말로 시작하고 끝내기',/(hallo|lieber|liebe)[\s\S]*(grüße|gruß|tschüss|bis bald|bis dann)/i,1]]};
const MSEC=['듣기','읽기','쓰기','말하기'];
const SETS=[{H:MH,L:ML,FORM,MSG},...MOCKSETS].map((x,i)=>({...x,TALK:TALKSETS[i]}));
const setNo=()=>(S.mock?S.mock.set:(S.mockLog||[]).at(-1)?.set)||0;
const cur=()=>SETS[setNo()%SETS.length];
function mockSteps(){
  const a=[];
  [cur().H,cur().L].forEach((sec,s)=>sec.forEach(([part,plays,items],p)=>items.forEach((_,i)=>a.push({k:'c',s,p,i}))));
  return [...a,{k:'form',s:2},{k:'msg',s:2},...cur().TALK.map((_,i)=>({k:'talk',s:3,i}))];
}
// options in a stable but mixed order
const mockOpts=(o,i)=>{if(o.length===2)return o.includes('맞음')?['맞음','틀림']:['a','b'];const k=(i+(S.mockLog||[]).length)%o.length;return [...o.slice(k),...o.slice(0,k)]};
const norm=s=>(s||'').toLowerCase().replace(/[.,!]/g,' ').replace(/\s+/g,' ').trim();
// each new exam takes the next set
function mockStart(){const last=(S.mockLog||[]).at(-1);S.mock={i:0,ans:{},plays:0,set:last?((last.set||0)+1)%SETS.length:0}}
function mockScore(m){
  const {FORM,MSG,TALK}=cur();
  const raw=[0,0,0,0],wrong=[];let heard=0;
  mockSteps().forEach((st,n)=>{const v=m.ans[n];
    if(st.k==='c'){const [de,q,ok]=(st.s?cur().L:cur().H)[st.p][2][st.i];if(v===ok)raw[st.s]++;else wrong.push({s:st.s,part:st.p+1,de,q,mine:v,ok})}
    else if(st.k==='form')FORM.f.forEach(([label,ok],k)=>{const t=norm((v||[])[k]);if(ok.includes(t))raw[2]++;else wrong.push({s:2,part:1,q:label,mine:t||'(빈칸)',ok:ok[0]})});
    else if(st.k==='msg')MSG.points.forEach(([label,re,pt])=>{if(re.test(v||''))raw[2]+=pt;else wrong.push({s:2,part:2,q:label,mine:'빠진 것 같아요'})});
    else{const [part,q,model]=TALK[st.i],value=talkValue(v);
      raw[3]+=TEIL[part][1]*value/TALK.filter(x=>x[0]===part).length;
      if(v)heard++;
      if(value<1)wrong.push({s:3,part:part+1,q,mine:v?`${v.t||'(안 들림)'} · 발음 ${v.s}점`:'말하지 않음',ok:model,say:model});}
  });
  // without a single scored answer, speaking counts as not taken and there is no pass or fail
  const pts=raw.map((r,k)=>k===3&&!heard?null:Math.round(r*25/15*10)/10),total=Math.round(raw.reduce((a,b)=>a+b,0)*25/15);
  return {set:m.set,date:day(),pts,total,pass:heard>0&&total>=60,wrong,msg:m.ans[mockSteps().findIndex(x=>x.k==='msg')]||''};
}
function mockReport(r){
  const log=S.mockLog||[],{MSG}=SETS[r.set||0],prev=log[log.indexOf(r)-1];
  const none=r.pts[3]===null,best=MSEC.filter((_,k)=>r.pts[k]!==null&&r.pts[k]>=20),low=MSEC.filter((_,k)=>r.pts[k]!==null&&r.pts[k]<15);
  const summary=`${best.length?`<div>👍 잘한 영역: <b>${best.join(', ')}</b></div>`:''}${low.length?`<div>💪 더 열심히 할 영역: <b>${low.join(', ')}</b></div>`:''}${prev&&!none&&prev.pts[3]!==null?`<div class="sub">지난번 ${prev.total}점 → 이번 ${r.total}점</div>`:''}`;
  const grade=r.total>=90?'sehr gut (아주 우수)':r.total>=80?'gut (우수)':r.total>=70?'befriedigend (보통)':r.total>=60?'ausreichend (합격)':'아직 합격선 아래';
  const tip=['짧은 안내와 메시지를 🔊 듣고 숫자, 시간, 요일을 받아 적어 보세요.','표지판과 쪽지에서 nicht, geschlossen, frei 같은 낱말을 먼저 찾아보세요.','신청서 낱말(Familienname, Alter)과 편지의 세 가지 내용을 빠짐없이 쓰는 연습을 하세요.','자기소개를 외우지 말고 질문을 바꿔 가며 말해 보세요.'];
  return `<div class="card warm"><b style="font-size:24px">${none?`필기 ${r.total} / 75점`:`${r.total} / 100점 · ${r.pass?'합격!':'불합격'}`}</b><div>${none?'말하기를 채점하지 않아서 합격 여부는 나오지 않아요.':`${grade} · 60점부터 합격`}</div>${summary}</div>
<div class="card">${MSEC.map((n,k)=>`<div style="display:flex;justify-content:space-between"><b>${n}</b><span class="${r.pts[k]!==null&&r.pts[k]<15?'bad':''}">${r.pts[k]===null?'채점 안 함':`${r.pts[k]} / 25`}</span></div>${r.pts[k]!==null&&r.pts[k]<20?`<div class="sub">${tip[k]}</div>`:''}`).join('')}<div class="sub">편지는 필요한 내용이 있는지, 말하기는 필요한 말을 했는지와 발음을 자동으로 확인해요. 실제 시험에서는 채점관이 평가해요.</div></div>
${r.wrong.length?`<div class="card"><b>다시 볼 문제 ${r.wrong.length}개</b>${r.wrong.map(w=>`<div class="ex" style="flex-direction:column;align-items:stretch;gap:4px"><div class="sub">${MSEC[w.s]} ${w.part}부 · ${esc(w.q)}</div>${w.de?`<div lang="de">${esc(w.de)}</div>`:''}<div class="sub">내 답: ${esc(w.mine||'(없음)')}</div>${w.ok?`<b>정답: ${esc(w.ok)}</b>`:''}${w.say?`<button data-say="${esc(w.say)}" data-rate="0.8">🔊 예시 듣기</button>`:''}${w.s===0?`<button data-say="${esc(w.de)}" data-rate="0.8">🔊 듣기</button>`:''}</div>`).join('')}</div>`:''}
<div class="card"><b>편지 모범 답안</b><div lang="de" style="white-space:pre-line">${MSG.model}</div>${r.msg?`<div class="sub">내가 쓴 편지</div><div lang="de" style="white-space:pre-line">${esc(r.msg)}</div>`:''}</div>`;
}
function mockHistory(){
  const log=S.mockLog||[];if(!log.length)return '';
  const open=S.mockOpen??log.length-1;
  return `<h1>시험 기록 (${log.length}번)</h1><div class="card">${log.map((r,i)=>{const low=MSEC.filter((_,k)=>r.pts[k]!==null&&r.pts[k]<15);
    return `<button data-act="mshowlog" data-i="${i}" class="${i===open?'on':''}" style="flex-direction:column;align-items:stretch;text-align:left"><span style="display:flex;justify-content:space-between"><b>${i+1}번째 · ${r.date}</b><b>${r.pts[3]===null?`필기 ${r.total}점`:`${r.total}점 ${r.pass?'합격':'불합격'}`}</b></span><span style="font-size:13px">${MSEC.map((n,k)=>`${n} ${r.pts[k]??'-'}`).join(' · ')}</span><span style="font-size:13px">${low.length?'부족: '+low.join(', '):'부족한 영역 없음'}</span></button>`}).join('')}</div>
<b>${open+1}번째 시험 자세히</b>${mockReport(log[open])}`;
}
function mockView(){
  const back='<button class="link" data-go="home">← 처음으로</button><h1>🎓 A1 모의 시험</h1>';
  const m=S.mock,last=(S.mockLog||[]).at(-1),steps=mockSteps();
  if(!m)return `${back}<div class="card">듣기 · 읽기 · 쓰기 · 말하기, 각 25점이에요. 100점에 60점부터 합격이에요.<div class="sub">듣기 1·3부는 두 번, 2부는 한 번만 들을 수 있어요. 답은 끝난 뒤에 알려 줘요.</div>${mockOpen()?'':`<div class="sub">정식 응시는 ${COURSE}강을 모두 마치면 열려요. 지금은 미리 보기예요.</div>`}</div><button class="go" data-act="mstart">${last?'🔄 새 시험 (다른 문제)':'시험 시작'}</button>${mockHistory()}`;
  if(m.i>=steps.length)return `${back}${mockReport(last)}<button class="go" data-act="mstart">🔄 새 시험 (다른 문제)</button><button data-act="mquit">마치기</button>`;
  const st=steps[m.i],v=m.ans[m.i],next=(ok=true)=>ok?'<button class="go" data-act="mnext">다음</button>':'';
  let body;
  if(st.k==='c'){
    const [part,plays,items]=(st.s?cur().L:cur().H)[st.p],[de,q,...o]=items[st.i];
    body=(st.s?`<div class="de" lang="de" style="white-space:pre-line">${esc(de)}</div>`:`<button data-act="mplay" ${m.plays>=plays?'disabled':''}>🔊 듣기 (${plays-m.plays}번 남음)</button>`)+`<b>${esc(q)}</b>`+mockOpts(o,st.i+st.p).map(t=>`<button data-act="mpick" data-v="${esc(t)}" class="${v===t?'on':''}">${esc(t)}</button>`).join('')+next(v!==undefined);
  }else if(st.k==='form')body=`<div>${cur().FORM.text}</div>${cur().FORM.f.map(([label],k)=>`<label class="sub">${label}<input data-m="${k}" value="${esc((v||[])[k]||'')}" lang="de" autocomplete="off" autocorrect="off" spellcheck="false"></label>`).join('')}${next()}`;
  else if(st.k==='msg')body=`<div>${cur().MSG.task}</div><textarea data-m="text" lang="de" rows="7" autocorrect="off" spellcheck="false" style="font:18px inherit;border-radius:14px;padding:10px" aria-label="편지">${esc(v||'')}</textarea><div class="sub">ä ö ü ß는 자판에서 길게 누르면 나와요.</div>${next()}`;
  else{const [part,q,model]=cur().TALK[st.i];
    body=`<b>${TEIL[part][0]}</b><div>${q}</div>${scoreCard()}${score?`<div class="sub">들린 말: <span lang="de">${esc(score.text||'')}</span></div><button class="go" data-act="mtalk">다음</button>`:'<button class="link" data-act="mskip">이 문제 넘어가기 (0점)</button>'}`}
  return `${back}<div class="sub">${MSEC[st.s]} · ${m.i+1} / ${steps.length}</div><div class="card">${insHead(st,m.ins)}${body}</div><button class="link" data-act="mquit">시험 그만두기</button>`;
}
function mockNext(){const m=S.mock;m.i++;m.plays=0;m.ins=false;speakReset();setup=false;if(m.i>=mockSteps().length){S.mockLog=[...(S.mockLog||[]),mockScore(m)].slice(-30);studied(10)}}
function mockClick(d){
  const m=S.mock;
  if(d.act==='mshowlog'){S.mockOpen=+d.i;draw(false);return true}
  if(d.act==='mins'){m.ins=true;draw(false);return true}
  if(d.act==='mstart'){S.mockOpen=null;mockStart()}
  else if(d.act==='mquit')S.mock=null;
  else if(d.act==='mplay'){const st=mockSteps()[m.i];const H=cur().H;if(m.plays<H[st.p][1]){m.plays++;say(H[st.p][2][st.i][0],0.85)}draw(false);return true}
  else if(d.act==='mpick'){m.ans[m.i]=d.v;draw(false);return true}
  else if(d.act==='mtalk'){const re=cur().TALK[mockSteps()[m.i].i][3];m.ans[m.i]={s:score.total,t:score.text,ok:re.test(score.text||'')};mockNext()}
  else if(d.act==='mskip'){delete m.ans[m.i];mockNext()}
  else if(d.act==='mnext')mockNext();
  else return false;
  hush();draw(true);return true;
}
document.addEventListener('input',e=>{
  const k=e.target.dataset.m;if(k===undefined||!S.mock)return;const n=S.mock.i;
  if(k==='text')S.mock.ans[n]=e.target.value;else{S.mock.ans[n]=S.mock.ans[n]||[];S.mock.ans[n][+k]=e.target.value}
  save();
});
