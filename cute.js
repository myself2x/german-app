// Home scenery and a little party for right answers (design preview).
const plainDraw=draw;let lastCheer='';
function cheer(){
  const c=document.createElement('div');c.className='cheer';c.innerHTML=MIA+'<span>Super! 잘했어!</span>';document.body.appendChild(c);
  const colors=['#e8557a','#ffc53d','#5b5bd6','#6fcb91','#63b7ff'];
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
draw=function(top){
  plainDraw(top);scenery();fit();
  const hit=(app.textContent.match(/맞아요!|정답이에요!|완벽해요!|통과했어요!|복습 끝!|끝! \d/)||[])[0];
  const key=hit?S.view+S.n+hit+(typeof R!=='undefined'&&R?R.i:''):'';
  if(key&&key!==lastCheer)cheer();
  lastCheer=key;
};
draw();
