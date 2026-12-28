// Placement test. Four areas, four levels each, easy to hard. In options the FIRST one is correct.
const AREAS=['듣기','읽기','쓰기','말하기'];
const BANK=[
[ // listening: [spoken German, question, correct, wrong, wrong]
[['Hallo!','무슨 말일까요?','안녕','잘 가','고마워'],['Danke!','무슨 말일까요?','고마워','미안해','부탁해'],['Tschüss!','무슨 말일까요?','잘 가','안녕하세요(아침)','잘 자'],['Nein.','무슨 말일까요?','아니','응','아마도'],['Guten Morgen!','언제 하는 인사인가요?','아침','저녁','자기 전'],['eins, zwei, drei','무엇을 말했나요?','1, 2, 3','3, 4, 5','1, 3, 5']],
[['Ich komme aus Korea.','무슨 말일까요?','한국에서 왔어','한국에 가고 싶어','한국어를 배워'],['Das kostet fünf Euro.','얼마인가요?','5유로','15유로','50유로'],['Meine Schwester ist zehn Jahre alt.','누가 몇 살인가요?','여자 형제가 10살','남자 형제가 10살','여자 형제가 2살'],['Ich habe Hunger.','어떤 상태인가요?','배고파','목말라','피곤해'],['Das Buch ist blau.','책은 무슨 색인가요?','파랑','빨강','초록'],['Wo ist die Toilette?','무엇을 묻나요?','화장실 위치','시간','가격']],
[['Der Zug fährt um halb drei ab.','기차는 몇 시에 떠나나요?','2시 30분','3시 30분','3시'],['Am Samstag kann ich leider nicht kommen.','무슨 말인가요?','토요일엔 못 가','토요일에 갈게','토요일에 올 수 있어?'],['Ich möchte einen Kaffee mit Milch, bitte.','무엇을 주문하나요?','우유 넣은 커피','설탕 넣은 커피','따뜻한 우유'],['Gehen Sie geradeaus und dann links.','어떻게 가라고 하나요?','직진 후 왼쪽','직진 후 오른쪽','왼쪽 후 직진'],['Morgen regnet es, nimm einen Schirm mit.','무엇을 챙기라고 하나요?','우산','모자','외투'],['Mein Vater arbeitet im Krankenhaus.','아버지는 어디에서 일하나요?','병원','학교','은행']],
[['Bitte rufen Sie mich morgen Nachmittag an.','무엇을 해 달라고 하나요?','내일 오후에 전화','내일 오전에 방문','오늘 오후에 편지'],['Achtung, der Zug nach Bonn fährt heute von Gleis sieben.','무엇이 안내되나요?','본행 기차는 7번 승강장','본행 기차는 7시 출발','본행 기차는 7분 지연'],['Die Apotheke ist von neun bis achtzehn Uhr geöffnet.','약국은 언제까지 여나요?','오후 6시','오후 8시','오전 9시'],['Ich kann heute nicht zum Unterricht kommen, ich bin krank.','왜 못 오나요?','아파서','일이 있어서','늦잠 자서'],['Der Kurs beginnt nicht am Montag, sondern am Mittwoch.','수업은 언제 시작하나요?','수요일','월요일','금요일'],['Die Jacke kostet normal achtzig Euro, heute nur sechzig.','오늘 재킷 값은?','60유로','80유로','20유로']]],
[ // reading: [German text, question, correct, wrong, wrong]
[['Mama und Papa','누구를 말하나요?','엄마와 아빠','형과 누나','할머니와 할아버지'],['rot','무슨 색인가요?','빨강','파랑','노랑'],['das Wasser','무엇인가요?','물','빵','우유'],['Guten Abend!','언제 하는 인사인가요?','저녁','아침','점심'],['Ja, bitte.','무슨 뜻인가요?','네, 부탁해요','아니요, 됐어요','잘 모르겠어요'],['die Schule','무엇인가요?','학교','집','가게']],
[['Ich heiße Anna.','무슨 뜻인가요?','내 이름은 안나야','나는 안나를 알아','안나는 집에 있어'],['Der Apfel ist rot.','맞는 설명은?','사과가 빨갛다','사과가 달다','사과가 크다'],['Wir haben zwei Kinder.','아이가 몇 명인가요?','두 명','한 명','세 명'],['Wie alt bist du?','무엇을 묻나요?','나이','이름','사는 곳'],['Ich trinke gern Milch.','무슨 뜻인가요?','우유 마시는 걸 좋아해','우유를 못 마셔','우유를 사러 가'],['Tom wohnt in Berlin.','Tom은?','베를린에 산다','베를린에 간다','베를린에서 일한다']],
[['Das Café ist heute geschlossen.','카페는 오늘?','닫았다','열었다','새로 생겼다'],['Ich stehe jeden Tag um sieben Uhr auf.','무엇을 말하나요?','7시에 일어난다','7시에 잔다','7시에 먹는다'],['Rauchen ist hier verboten.','무슨 안내인가요?','금연','흡연 가능','담배 판매'],['Die Wohnung hat drei Zimmer und kostet 600 Euro im Monat.','맞는 설명은?','방 3개, 월 600유로','방 6개, 월 300유로','방 3개, 연 600유로'],['Liebe Mia, ich komme am Freitag um fünf. Dein Paul','Paul은 언제 오나요?','금요일 5시','화요일 5시','금요일 3시'],['Eingang links, Ausgang rechts','출구는 어느 쪽인가요?','오른쪽','왼쪽','앞쪽']],
[['Kreuzen Sie an: Richtig oder Falsch?','무엇을 하라는 말인가요?','맞는지 틀린지 표시','소리 내어 읽기','빈칸에 쓰기'],['Lesen Sie die Anzeigen und die Aufgaben.','무엇을 읽으라고 하나요?','광고와 문제','편지와 답장','신문과 잡지'],['Schreiben Sie circa 30 Wörter.','무엇을 하라는 말인가요?','30단어쯤 쓰기','30분 동안 말하기','30단어 외우기'],['Sie hören jeden Text zweimal.','무슨 안내인가요?','글마다 두 번 듣는다','두 글을 한 번 듣는다','두 번 읽는다'],['Füllen Sie das Formular aus.','무엇을 하라는 말인가요?','서식 채우기','서식 보내기','서식 읽기'],['Der Supermarkt ist sonntags nicht geöffnet. Sie brauchen am Sonntag Brot: Die Bäckerei am Bahnhof hat auf.','일요일에 빵은 어디서?','역 앞 빵집','슈퍼마켓','살 수 없다']]],
[ // writing: [what is spoken or shown, instruction, answer, 'blank' shows the text]
[['Hallo','듣고 쓰세요','Hallo'],['danke','듣고 쓰세요','danke'],['Mama','듣고 쓰세요','Mama'],['nein','듣고 쓰세요','nein'],['Tom','듣고 쓰세요','Tom']],
[['ich bin Tom','듣고 쓰세요','ich bin Tom'],['Ich ___ Anna. (내 이름은 안나야)','빈칸의 단어만 쓰세요','heiße','blank'],['gut','듣고 쓰세요','gut'],['Ich ___ aus Korea. (한국에서 왔어)','빈칸의 단어만 쓰세요','komme','blank'],['zwei Kinder','듣고 쓰세요','zwei Kinder']],
[['Ich möchte Wasser','듣고 쓰세요','Ich möchte Wasser'],['Wie heißt du','듣고 쓰세요','Wie heißt du'],['Ich wohne in Seoul','듣고 쓰세요','Ich wohne in Seoul'],['Er ___ gern Fußball. (그는 축구를 즐겨 해)','빈칸의 단어만 쓰세요','spielt','blank'],['Das ist meine Familie','듣고 쓰세요','Das ist meine Familie']],
[['Am Montag gehe ich zur Schule','듣고 쓰세요','Am Montag gehe ich zur Schule'],['Ich kann heute nicht kommen','듣고 쓰세요','Ich kann heute nicht kommen'],['Wann beginnt der Kurs','듣고 쓰세요','Wann beginnt der Kurs'],['Ich habe gestern Pizza ___. (어제 피자를 먹었어)','빈칸의 단어만 쓰세요','gegessen','blank'],['Vielen Dank für die Einladung','듣고 쓰세요','Vielen Dank für die Einladung']]],
[ // speaking (self check): [Korean task, model answer]
[['인사해 보세요','Hallo! Guten Tag!'],['고맙다고 말해 보세요','Danke schön!']],
[['이름을 말해 보세요','Ich heiße Min.'],['어디에서 왔는지 말해 보세요','Ich komme aus Korea.']],
[['나이를 말해 보세요','Ich bin fünfzehn Jahre alt.'],['물을 달라고 해 보세요','Ich möchte Wasser, bitte.']],
[['가족을 두 문장으로 소개해 보세요','Das ist meine Familie. Ich habe einen Bruder.'],['시간을 물어보세요','Entschuldigung, wie spät ist es?']]]
];
const PASS=0.6, AGE=[1,4,7,10,13];
const newTest=()=>({a:0,l:0,i:0,right:0,passed:[0,0,0,0],raw:[[0,0],[0,0],[0,0],[0,0]],pause:false,done:false,text:'',show:false});

// record one answer; a level under 60% ends that area
function answer(ok){
  const d=S.d,items=BANK[d.a][d.l];
  d.raw[d.a][1]++;if(ok){d.raw[d.a][0]++;d.right++}
  d.i++;d.text='';d.show=false;
  if(d.i<items.length)return;
  const pass=d.right/items.length>=PASS;if(pass)d.passed[d.a]++;
  d.i=0;d.right=0;
  if(pass&&d.l<3){d.l++;return}
  d.l=0;d.a++;
  if(d.a===2)d.pause=true;
  if(d.a>=4){d.done=true;S.view='result'}
}
const age=()=>AGE[Math.round((S.d.passed[0]+S.d.passed[1]+S.d.passed[2])/3)];

function diagView(){
  const d=S.d;
  if(d.pause)return `<h1>1일차 끝!</h1><div class="card">듣기와 읽기를 마쳤어요. 남은 것은 쓰기와 말하기예요. 내일 이어서 해도 되고, 지금 계속해도 돼요.</div>${'<button class="go" data-act="resume">지금 이어서 하기</button>'}<button data-go="home">내일 할게요</button>`;
  const q=BANK[d.a][d.l][d.i];
  let body='';
  if(d.a<2){
    const opts=[q[2],q[3],q[4]].map((t,k)=>[t,k===0]),r=(d.l+d.i*2)%3;
    body=(d.a===0?both(q[0]):`<div class="de" lang="de">${q[0]}</div>`)+`<div><b>${q[1]}</b></div>`+[...opts.slice(r),...opts.slice(0,r)].map(([t,ok])=>`<button data-ans="${ok?1:0}">${t}</button>`).join('')+'<button class="link" data-ans="0">모르겠어요</button>';
  }else if(d.a===2){
    body=`<div><b>${q[1]}</b></div>${q[3]?`<div class="de" lang="de">${q[0]}</div>`:both(q[0])}<input id="qtext" value="${esc(d.text)}" lang="de" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="답"><div class="keys">${['ä','ö','ü','ß'].map(k=>`<button data-key="${k}">${k}</button>`).join('')}</div><button class="on" data-act="qsend">답 내기</button><button class="link" data-ans="0">모르겠어요</button>`;
  }else{
    body=`<div><b>${q[0]}</b></div><div class="sub">먼저 소리 내어 말해 보고, 예시와 비교하세요.</div>${d.show?`<div class="de" lang="de">${q[1]}</div>${both(q[1])}<div class="row"><button data-ans="1">말할 수 있었어요</button><button data-ans="0">못 했어요</button></div>`:'<button data-act="reveal">예시 보기</button>'}`;
  }
  const size=k=>BANK[k].reduce((n,x)=>n+x.length,0),total=[0,1,2,3].reduce((n,k)=>n+size(k),0);
  const at=[0,1,2,3].filter(k=>k<d.a).reduce((n,k)=>n+size(k),0)+BANK[d.a].slice(0,d.l).reduce((n,x)=>n+x.length,0)+d.i;
  const len=BANK[d.a][d.l].length,pct=Math.round(at/total*100);
  const chips=AREAS.map((n,k)=>`<div style="padding:8px 0;border-radius:10px;text-align:center;font-weight:700;background:${k===d.a?'var(--blue)':k<d.a?'#d9f2e0':'var(--soft)'};color:${k===d.a?'#fff':'var(--ink)'}">${k<d.a?'✓ ':''}${n}</div>`).join('');
  const dots=Array.from({length:len},(_,k)=>`<div style="flex:1;height:10px;border-radius:5px;background:${k<d.i?'var(--blue)':k===d.i?'var(--cta)':'var(--soft)'}"></div>`).join('');
  return `<div class="dg"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">${chips}</div>
<div class="card" style="gap:6px">
<div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px"><b style="font-size:17px">${d.l+1}단계 <span class="sub">/ 4</span></b><b style="font-size:20px">${d.i+1}번째 <span class="sub">/ ${len}문제</span></b></div>
<div style="display:flex;gap:5px">${dots}</div>
<div class="sub" style="display:flex;justify-content:space-between;align-items:center"><button class="link" data-go="home" style="min-height:28px">← 잠시 멈추기</button><span>${d.a<2?'1일차':'2일차'} · 전체 <b>${pct}%</b></span></div>
</div><div class="card">${body}</div></div>`;
}
function resultView(){
  const d=S.d;
  return `<h1>진단 결과</h1><div class="card" style="background:var(--blue);color:#fff;text-align:center"><div>지금 실력은 이 나이 수준 (추정)</div><div style="font-size:44px;font-weight:800">${age()}살</div><div>키우는 캐릭터는 1살부터 자라요.</div></div>
<div class="card">${AREAS.map((n,k)=>`<div style="display:flex;justify-content:space-between;gap:8px"><b>${n}</b><span>${d.passed[k]} / 4단계 · ${d.raw[k][1]}문제 중 ${d.raw[k][0]}개${k===3?' (스스로 평가)':''}</span></div>`).join('')}
<div class="sub">나이는 듣기·읽기·쓰기로 계산해요. 괴테 시험 점수는 아니에요.</div></div>${recommendCard()}${go('listen',(nextLesson()+1)+'강 시작')}<button data-go="home">처음으로</button><button class="link" data-act="retake">진단 다시 하기</button>`;
}
