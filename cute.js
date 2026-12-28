// Home scenery and a little party for right answers (design preview).
const plainDraw=draw;let lastCheer='';
function cheer(){
  const c=document.createElement('div');c.className='cheer';c.innerHTML=MIA+'<span>Super! 잘했어!</span>';document.body.appendChild(c);
  const colors=['#f26f55','#ffc558','#4457c9','#72c7a6','#9aa6ea'];
  for(let i=0;i<28;i++){const d=document.createElement('i');d.className='pop-dot';const a=i/28*6.28,r=80+(i%4)*35;
    d.style.cssText=`left:50%;top:42%;background:${colors[i%5]};--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px`;document.body.appendChild(d);setTimeout(()=>d.remove(),950)}
  setTimeout(()=>c.remove(),1350);
}
function scenery(){
  if(S.view!=='home')return;
  const age=myAge(),from=S.midPass?10:0,next=S.done.filter(k=>k>=from&&k<from+10).length;
  const n=examsPassed(),grow=ageAfter(n+1)>ageAfter(n),exam=grow?'생일 시험':'점검 시험';
  const until=S.done.includes(19)?'지금 있는 시험을 모두 통과했어요':next>=(from?9:10)?(grow?'생일 시험을 보면 한 살 더!':'이번 시험은 실력 점검이에요'):`${exam}까지 ${(from?9:10)-next}강`;
  app.querySelector('.top').remove();
  [...app.querySelectorAll('.card')].find(c=>c.textContent.includes('끝낸 강의'))?.remove();
  app.insertAdjacentHTML('afterbegin',`<div class="scene"><i class="sun"></i><i class="cloud"></i><i class="hill"></i><i class="hill2"></i><div class="kid">${CHARS[stageOf(age)]}</div>
<div class="bubble"><b>Hallo${S.name.trim()?', '+esc(name()):''}!</b><div class="sub">독일어 ${age}살</div><div class="bar"><div style="width:${next*10}%"></div></div><div class="sub">${until}</div><button class="link" data-say="Hallo! Ich bin Mia, deine Lehrerin." data-rate="0.8">🔊 선생님 인사</button></div></div>`);
}
// line icons drawn on a 24x24 grid
const ICON={lessons:'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13',
list:'M6 3h11a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 0-1z',
ins:'M4 10v4h3l8 5V5l-8 5zM18 9c1.5 1.5 1.5 4.5 0 6',
mock:'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
report:'M5 21V11M12 21V4M19 21v-7M3 21h18',
map:'M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-4 3-7 7-7 0 4-3 7-7 7z',
result:'M6 3h9l4 4v14H6zM9 13l2 2 4-4'};
const LABEL={lessons:'강의',list:'단어장',ins:'지시문',mock:'모의 시험',report:'시험 기록',map:'성장 지도',result:'진단 결과'};
// home: one big start button, then everything else as tidy tiles
function tidyHome(){
  if(S.view!=='home')return;
  const tiles=[...app.querySelectorAll('button[data-go]')].filter(b=>ICON[b.dataset.go]&&!b.classList.contains('go')||b.dataset.go==='mock');
  if(tiles.length){
    const menu=document.createElement('nav');menu.className='menu';
    ['lessons','list','ins','report','mock','map','result'].forEach(k=>{const b=tiles.find(x=>x.dataset.go===k);if(!b)return;
      const n=k==='list'&&S.words.length?` ${S.words.length}`:'';
      b.className='tile t-'+k;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg><span>${LABEL[k]}${n}</span>`;menu.appendChild(b)});
    app.querySelectorAll('.row').forEach(r=>{if(!r.children.length)r.remove()});
    (app.querySelector('button.go')||app.lastElementChild).after(menu);
  }
  // the name box stays out of the way until it is wanted
  const card=app.querySelector('#name')?.parentElement,hello=app.querySelector('.bubble b');
  if(card&&hello){card.classList.add('namecard');card.hidden=!S.editName;
    hello.insertAdjacentHTML('afterend','<button class="pen" data-act="editname" aria-label="이름 바꾸기">✎</button>')}
}
// lesson list in units of ten, one numbered tile per lesson
function tidyLessons(){
  if(S.view!=='lessons')return;
  const old=app.querySelector('.card');if(!old)return;
  const list=[...old.querySelectorAll('button[data-lesson]')];
  for(let u=0;u*10<list.length;u++){
    const part=list.slice(u*10,u*10+10),done=part.filter(b=>S.done.includes(+b.dataset.lesson)).length;
    const sec=document.createElement('section');sec.className='card unit';
    sec.innerHTML=`<div class="uhead"><b>${u+1}단원</b><span class="sub">${done} / ${part.length}</span></div><div class="bar"><div style="width:${done/part.length*100}%"></div></div>`;
    part.forEach(b=>{const k=+b.dataset.lesson,l=LESSONS[k],ok=S.done.includes(k),rec=S.d.done&&k===startAt()&&!ok;
      b.removeAttribute('style');b.className='lrow'+(ok?' done':'')+(rec?' rec':'');
      b.innerHTML=`<i>${ok?'✓':k+1}</i><span>${l.quiz==='check'?'🎂 생일 시험':l.t}</span>${rec?'<em>추천</em>':''}`;sec.appendChild(b)});
    app.appendChild(sec);
  }
  old.remove();
}
// patterns borrowed from well-known apps: a visible path, a week of streak dots, weak-point review
function homeExtras(){
  if(S.view!=='home'||!(S.d.done||S.skip))return;
  const start=app.querySelector('button.go[data-lesson]'),menu=app.querySelector('.menu');if(!start||!menu)return;
  const k=nextLesson(),u=Math.floor(k/10),part=LESSONS.slice(u*10,u*10+10);
  start.insertAdjacentHTML('beforebegin',`<div class="card path"><div class="uhead"><b>${u+1}단원 길</b><span class="sub">${part.filter((_,i)=>S.done.includes(u*10+i)).length} / ${part.length}</span></div><div class="steps">${part.map((l,i)=>{const n=u*10+i,ok=S.done.includes(n);
    return `<button data-lesson="${n}" class="${ok?'done':n===k?'now':''}" aria-label="${n+1}강 ${esc(l.t)}">${ok?'✓':l.quiz==='check'||i===9?'🎂':n+1}</button>`}).join('')}</div></div>`);
  const today=[...app.querySelectorAll('.card')].find(c=>c.textContent.includes('일 연속'));
  if(today){const week=[...Array(7)].map((_,i)=>{const d=day(i-6),on=(S.days||[]).includes(d);
      return `<i class="${on?'on':''}${i===6?' today':''}">${on?'✓':'일월화수목금토'[new Date(d+'T00:00').getDay()]}</i>`}).join('');
    today.insertAdjacentHTML('afterend',`<div class="week" aria-label="최근 7일">${week}</div>`);today.nextElementSibling.before(today)}
  const last=(S.reports||[]).at(-1);
  const weak=last?Object.keys(last.les).filter(n=>last.les[n][0]<last.les[n][1]).sort((a,b)=>last.les[a][0]/last.les[a][1]-last.les[b][0]/last.les[b][1]).slice(0,2):[];
  if(weak.length)menu.insertAdjacentHTML('beforebegin',`<div class="card warm"><b>💪 지난 시험에서 약했던 강의</b><div class="row">${weak.map(n=>`<button data-lesson="${n}">${+n+1}강 ${esc(LESSONS[n].t)}</button>`).join('')}</div></div>`);
}
draw=function(top){
  plainDraw(top);scenery();tidyHome();homeExtras();tidyLessons();fit();
  const hit=(app.textContent.match(/맞아요!|정답이에요!|완벽해요!|통과했어요!|복습 끝!|끝! \d/)||[])[0];
  const key=hit?S.view+S.n+hit+(typeof R!=='undefined'&&R?R.i:''):'';
  if(key&&key!==lastCheer)cheer();
  lastCheer=key;
};
app.addEventListener('click',e=>{if(e.target.closest('[data-act=editname]')){S.editName=!S.editName;draw(false);if(S.editName)document.getElementById('name').focus()}});
draw();
