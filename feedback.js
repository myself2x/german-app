// Feedback after an exam: what went well, what is weak, and what to do next.
const AREATIP=['틀린 문장을 🔊 천천히로 두 번 듣고 따라 해 보세요.','문장에서 모르는 낱말을 눌러 뜻을 확인해 보세요.','정답을 가리고 한 번 더 써 보세요. ä ö ü ß와 낱말 순서를 살펴요.','강의의 3. 말하기에서 색칠된 낱말을 다시 말해 보세요.'];
function makeReport(pass){
  const kind=Q.mid?'mid':'u'+S.n,old=[...(S.reports||[])].reverse().find(r=>r.kind===kind);
  const pc=Q.total.map((n,k)=>n?Math.round(Q.right[k]/n*100):null);
  const les={};Q.log.forEach(e=>{const t=les[e.les]||(les[e.les]=[0,0]);t[1]++;if(e.ok)t[0]++});
  const rep={kind,title:Q.mid?'생일 시험 · 1~10강':`${S.n+1}강 · ${L().t}`,date:day(),pass,pc,prev:old?old.pc:null,les,wrong:Q.log.filter(e=>!e.ok)};
  S.reports=[...(S.reports||[]),rep].slice(-60);save();return rep;
}
const lesName=k=>`${+k+1}강 ${LESSONS[k].t}`;
function reportHTML(r){
  const areas=QAREA.map((a,k)=>{const p=r.pc[k];if(p===null)return `<div><b>${a}</b> <span class="sub">채점 안 함</span></div>`;
    const d=r.prev&&r.prev[k]!==null?p-r.prev[k]:null;
    return `<div><div style="display:flex;justify-content:space-between"><b>${a} · ${p>=90?'아주 잘해요':p>=70?'잘해요':'더 연습해요'}</b><span class="${p<70?'bad':''}">${p}%${d?` (지난번보다 ${d>0?'+':''}${d})`:''}</span></div>${p<90?`<div class="sub">${AREATIP[k]}</div>`:''}</div>`}).join('');
  const keys=Object.keys(r.les),good=keys.filter(k=>r.les[k][0]===r.les[k][1]),weakest=keys.filter(k=>r.les[k][0]<r.les[k][1]).sort((a,b)=>r.les[a][0]/r.les[a][1]-r.les[b][0]/r.les[b][1]);
  return `<div class="card">${areas}</div>
${good.length?`<div class="card"><b>👍 잘하는 부분</b><div>${good.map(lesName).join(', ')}</div></div>`:''}
${weakest.length?`<div class="card warm"><b>💪 더 열심히 할 부분</b><div class="sub">눌러서 다시 공부해요.</div>${weakest.map(k=>`<button data-lesson="${k}" style="justify-content:space-between"><span>${lesName(k)}</span><span>${r.les[k][0]}/${r.les[k][1]} 맞음</span></button>`).join('')}</div>`:''}
${r.wrong.length?`<div class="card"><b>틀린 문제 ${r.wrong.length}개</b>${r.wrong.map(e=>`<div class="ex" style="flex-direction:column;align-items:stretch;gap:4px"><div class="sub">${QAREA[e.a]}${e.q?' · '+esc(e.q):''}</div>${e.a<2?`<div lang="de">${esc(e.de)}</div>`:''}<div class="sub">내 답: ${esc(e.mine)}</div><b>정답: ${e.mark||esc(e.ans)}</b><button data-say="${esc(e.de)}" data-rate="0.6">🔊 듣기</button></div>`).join('')}</div>`:''}`;
}
function reportView(){
  const all=S.reports||[],open=S.repOpen??all.length-1,r=all[open];
  // number each attempt within its own exam
  const nth=i=>all.slice(0,i+1).filter(x=>x.kind===all[i].kind).length;
  return `<button class="link" data-go="home">← 처음으로</button><h1>시험 기록</h1>${r?`<div class="card">${all.map((x,i)=>`<button data-act="repshow" data-i="${i}" class="${i===open?'on':''}" style="flex-direction:column;align-items:stretch;text-align:left"><b>${x.title} · ${nth(i)}번째 · ${x.pass?'통과':'다시 도전'}</b><span style="font-size:13px">${x.date} · ${QAREA.map((a,k)=>x.pc[k]===null?'':`${a} ${x.pc[k]}%`).filter(Boolean).join(' · ')}</span><span style="font-size:13px">${QAREA.filter((_,k)=>x.pc[k]!==null&&x.pc[k]<70).map(a=>a).join(', ')?'부족: '+QAREA.filter((_,k)=>x.pc[k]!==null&&x.pc[k]<70).join(', '):'부족한 영역 없음'}</span></button>`).join('')}</div><b>${r.title} · ${nth(open)}번째 자세히</b>${reportHTML(r)}`:'<div class="card">아직 본 시험이 없어요.</div>'}`;
}
