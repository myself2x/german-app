// Instructions used in the A1 exam: German, Korean reading, meaning.
const INS=[
['Was ist richtig? Kreuzen Sie an: a, b oder c.','바스 이스트 리히티히? 크로이첸 지 안: 아, 베 오더 체','무엇이 맞나요? a, b, c 중에 표시하세요.'],
['Sie hören jeden Text zweimal.','지 회렌 예덴 텍스트 츠바이말','각 글을 두 번 듣습니다.'],
['Sie hören jeden Text einmal.','지 회렌 예덴 텍스트 아인말','각 글을 한 번 듣습니다.'],
['Kreuzen Sie an: Richtig oder Falsch?','크로이첸 지 안: 리히티히 오더 팔쉬?','맞는지 틀린지 표시하세요.'],
['Lesen Sie die Texte und die Aufgaben.','레젠 지 디 텍스테 운트 디 아우프가벤','글과 문제를 읽으세요.'],
['Wo finden Sie Informationen? Kreuzen Sie an: a oder b.','보 핀덴 지 인포마치오넨? 크로이첸 지 안: 아 오더 베','정보를 어디에서 찾나요? a나 b에 표시하세요.'],
['Füllen Sie das Formular aus.','퓔렌 지 다스 포물라 아우스','신청서를 채우세요.'],
['Schreiben Sie zu jedem Punkt ein bis zwei Sätze.','슈라이벤 지 추 예뎀 풍크트 아인 비스 츠바이 제체','항목마다 한두 문장을 쓰세요.'],
['Vergessen Sie nicht die Anrede und den Gruß.','페어게센 지 니히트 디 안레데 운트 덴 그루스','부르는 말과 끝인사를 잊지 마세요.'],
['Stellen Sie sich vor.','슈텔렌 지 지히 포어','자기를 소개하세요.'],
['Fragen Sie und antworten Sie.','프라겐 지 운트 안트보어텐 지','묻고 대답하세요.'],
['Bitten Sie um etwas und reagieren Sie.','비텐 지 움 에트바스 운트 레아기렌 지','무언가를 부탁하고 대답하세요.']];
// which lines head each step of the mock exam
const insFor=st=>st.k==='form'?[6]:st.k==='msg'?[7,8]:st.k==='talk'?[[9],[10],[11]][cur().TALK[st.i][0]]:st.s?[[4,3],[4,5],[4,3]][st.p]:[[0,1],[3,2],[0,1]][st.p];
const insHead=(st,show)=>`<div class="ex" style="flex-direction:column;align-items:stretch;gap:4px">${insFor(st).map(i=>`<div><b lang="de">${INS[i][0]}</b>${show?`<div class="sub">${INS[i][2]}</div>`:''}</div>`).join('')}${show?'':'<button class="link" data-act="mins">지시문 뜻 보기</button>'}</div>`;
function insView(){
  return `<button class="link" data-go="home">← 처음으로</button><h1>📣 시험 지시문</h1><div class="card sub">A1 시험에 나오는 지시문이에요. 뜻을 가리고도 알 수 있을 때까지 들어 보세요.</div>${INS.map(([de,pr,ko])=>`<div class="card"><b lang="de">${de}</b><div class="sub">${pr}</div><div>${ko}</div>${both(de)}</div>`).join('')}`;
}
