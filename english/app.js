const KEY='en-diag-v2',AZ='en-azure';
const NAMES={vocab:'단어',grammar:'문법',listen:'듣기',speak:'말하기'};
const LV=['중1 기초부터','중1','중2','중3','중3 이상'];
const fresh=()=>({i:0,ans:[],view:'start',plays:0});
let S=fresh(),az={key:'',region:'koreacentral'};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
try{Object.assign(az,JSON.parse(localStorage.getItem(AZ)||localStorage.getItem('de-azure'))||{})}catch(e){}
const saveKey=()=>{try{localStorage.setItem(AZ,JSON.stringify(az))}catch(e){}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const app=document.getElementById('app');
const CHECK={type:'read',text:'Nice to meet you.'};
let checked=null,voice='';
let mic=null,busy=false,note='',turn=0,playing=false,failed=false;

// ---- sound: Microsoft voice when a key is set, the phone's own voice otherwise ----
let ctx=null,sdkP=null;
function audioCtx(){const C=window.AudioContext||window.webkitAudioContext;if(!ctx||ctx.state==='closed')ctx=new C();ctx.resume();return ctx}
function session(type){try{if(navigator.audioSession)navigator.audioSession.type=type}catch(e){}}
function loadSdk(){
  if(window.SpeechSDK)return Promise.resolve();
  return sdkP||(sdkP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='speechsdk.js';s.onload=ok;s.onerror=()=>{s.remove();sdkP=null;no(new Error('load'))};document.head.appendChild(s)}));
}
const xml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function ssml(text){
  const parts=text.split('|').map(p=>p.trim()),voices=['en-US-JennyNeural','en-US-GuyNeural'];
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">${parts.map((p,i)=>`<voice name="${voices[i%2]}">${xml(p.replace(/^[AB]:\s*/,''))}</voice>`).join('')}</speak>`;
}
function phoneVoice(text){
  return new Promise(ok=>{
    if(!('speechSynthesis' in window))return ok(false);
    speechSynthesis.cancel();setTimeout(()=>ok(false),15000);
    const parts=text.split('|').map(p=>p.trim().replace(/^[AB]:\s*/,''));
    parts.forEach((p,i)=>{const u=new SpeechSynthesisUtterance(p);u.lang='en-US';u.rate=0.95;u.pitch=i%2?0.8:1.1;
      if(i===parts.length-1){u.onend=()=>ok(true);u.onerror=()=>ok(false)}speechSynthesis.speak(u)});
  });
}
async function play(text){
  session('playback');
  voice='phone';if(!az.key)return phoneVoice(text);
  try{
    const a=audioCtx();await loadSdk();
    const K=window.SpeechSDK,cfg=K.SpeechConfig.fromSubscription(az.key,az.region);
    cfg.speechSynthesisOutputFormat=K.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;
    const syn=new K.SpeechSynthesizer(cfg,null);
    const data=await new Promise((ok,no)=>syn.speakSsmlAsync(ssml(text),r=>{syn.close();r.audioData&&r.audioData.byteLength?ok(r.audioData):no(new Error(r.errorDetails))},e=>{syn.close();no(e)}));
    const buf=await a.decodeAudioData(data.slice(0));
    await new Promise(ok=>{const s=a.createBufferSource();s.buffer=buf;s.connect(a.destination);s.onended=ok;s.start()});
    voice='ms';return true;
  }catch(e){return phoneVoice(text)}
}

// ---- recording and scoring ----
function reset(){turn++;if(mic)mic.close();mic=null;busy=false;note='';failed=false}
async function recStart(){
  reset();session('play-and-record');if('speechSynthesis' in window)speechSynthesis.cancel();const me=turn;busy=true;draw();
  let a,stream;
  try{a=audioCtx();stream=await navigator.mediaDevices.getUserMedia({audio:true})}
  catch(e){if(me!==turn)return;busy=false;failed=true;note='마이크를 쓸 수 없어요. 브라우저에서 마이크 허용을 눌러 주세요.';draw();return}
  const src=a.createMediaStreamSource(stream),node=a.createScriptProcessor(4096,1,1),chunks=[];
  let timer;
  const close=()=>{clearTimeout(timer);node.onaudioprocess=null;node.disconnect();src.disconnect();stream.getTracks().forEach(t=>t.stop())};
  if(me!==turn){close();return}
  node.onaudioprocess=e=>chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
  src.connect(node);node.connect(a.destination);
  timer=setTimeout(recStop,S.view!=='check'&&BANK[S.i].type==='answer'?25000:10000);
  mic={close,chunks,rate:a.sampleRate};busy=false;draw();
}
function to16k(chunks,rate){
  const all=new Float32Array(chunks.reduce((n,c)=>n+c.length,0));let p=0;
  chunks.forEach(c=>{all.set(c,p);p+=c.length});
  const step=rate/16000,out=new Int16Array(Math.floor(all.length/step));
  for(let i=0;i<out.length;i++){const a=Math.floor(i*step),b=Math.max(a+1,Math.floor((i+1)*step));let s=0;for(let j=a;j<b;j++)s+=all[j];out[i]=Math.max(-1,Math.min(1,s/(b-a)))*32767}
  return out;
}
async function recStop(){
  if(!mic)return;
  const {close,chunks,rate}=mic,me=turn,item=S.view==='check'?CHECK:BANK[S.i];
  close();mic=null;busy=true;draw();
  let r;
  try{await loadSdk();r=await assess(to16k(chunks,rate),item.type==='read'?item.text:'')}
  catch(e){r={err:'채점 서버에 연결하지 못했어요. 인터넷과 키를 확인해 주세요.'}}
  if(me!==turn)return;
  busy=false;
  if(r.err){failed=true;note=r.err;draw();return}
  if(S.view==='check'){checked=r;draw();return}
  let ok;
  if(item.type==='read')ok=r.total>=70;
  else ok=item.keys.test(r.text)&&r.text.trim().split(/\s+/).length>=item.need;
  next({ok,score:r.total,text:r.text,weak:r.weak,sounds:r.sounds});
}
const weakness=words=>({
  weak:words.filter(w=>{const p=w.PronunciationAssessment;return p.ErrorType&&p.ErrorType!=='None'||p.AccuracyScore<70}).map(w=>w.Word),
  sounds:words.flatMap(w=>w.Phonemes||[]).filter(p=>p.PronunciationAssessment.AccuracyScore<60).map(p=>p.Phoneme)});
function assess(pcm,text){
  const K=window.SpeechSDK,cfg=K.SpeechConfig.fromSubscription(az.key,az.region);
  cfg.speechRecognitionLanguage='en-US';
  const input=K.AudioInputStream.createPushStream(K.AudioStreamFormat.getWaveFormatPCM(16000,16,1));
  input.write(pcm.buffer);input.close();
  const rec=new K.SpeechRecognizer(cfg,K.AudioConfig.fromStreamInput(input));
  const pa=new K.PronunciationAssessmentConfig(text,K.PronunciationAssessmentGradingSystem.HundredMark,K.PronunciationAssessmentGranularity.Phoneme,!!text);
  pa.phonemeAlphabet='IPA';pa.applyTo(rec);
  return new Promise((ok,no)=>{
    const timer=setTimeout(()=>{rec.close();no(new Error('timeout'))},25000);
    if(!text){
      const said=[],scores=[],words=[];
      const done=()=>{clearTimeout(timer);rec.stopContinuousRecognitionAsync(()=>rec.close(),()=>rec.close());
        if(!said.length)return ok({err:'소리가 잘 안 들렸어요. 조금 더 크게 다시 말해 주세요.'});
        const n=scores.reduce((t,x)=>t+x[1],0);
        ok({text:said.join(' '),total:Math.round(scores.reduce((t,x)=>t+x[0]*x[1],0)/n),...weakness(words)})};
      rec.recognized=(s,e)=>{if(e.result.reason!==K.ResultReason.RecognizedSpeech||!e.result.text)return;
        const j=JSON.parse(e.result.properties.getProperty(K.PropertyId.SpeechServiceResponse_JsonResult)).NBest[0];
        said.push(e.result.text);scores.push([j.PronunciationAssessment.PronScore,(j.Words||[]).length||1]);words.push(...(j.Words||[]))};
      rec.canceled=(s,e)=>{if(e.reason===K.CancellationReason.Error){clearTimeout(timer);rec.close();no(new Error(e.errorDetails))}else done()};
      rec.startContinuousRecognitionAsync(()=>{},e=>{clearTimeout(timer);rec.close();no(e)});
      return;
    }
    rec.recognizeOnceAsync(res=>{
      clearTimeout(timer);rec.close();
      if(res.reason===K.ResultReason.Canceled)return no(new Error(res.errorDetails));
      if(res.reason!==K.ResultReason.RecognizedSpeech)return ok({err:'소리가 잘 안 들렸어요. 조금 더 크게 다시 말해 주세요.'});
      const j=JSON.parse(res.properties.getProperty(K.PropertyId.SpeechServiceResponse_JsonResult)).NBest[0];
      ok({text:res.text,total:Math.round(j.PronunciationAssessment.PronScore),...weakness(j.Words||[])});
    },e=>{clearTimeout(timer);rec.close();no(e)});
  });
}

// ---- flow ----
function next(rec){
  S.ans[S.i]=rec;S.i++;S.plays=0;reset();playing=false;
  if(S.i>=BANK.length)S.view='result';
  else if(BANK[S.i].a==='listen'&&BANK[S.i-1].a==='grammar')S.view='pause';
  save();draw();window.scrollTo(0,0);
}
// same order every time for one question, so a reload does not move the answers
const order=i=>{const r=(i*7+Math.floor(i/3))%3;return [0,1,2].map(k=>(k+r)%3)};

function stats(){
  return Object.keys(NAMES).map(a=>{
    const rows=BANK.map((q,i)=>({q,r:S.ans[i]})).filter(x=>x.q.a===a&&!x.r?.skipped);
    let level=0;
    for(let l=1;l<=4;l++){const b=rows.filter(x=>x.q.l===l);if(b.length&&b.filter(x=>x.r?.ok).length/b.length>=0.6)level=l;else break}
    const right=rows.filter(x=>x.r?.ok).length;
    return {a,level,right,n:rows.length,by:[1,2,3,4].map(l=>{const b=rows.filter(x=>x.q.l===l);return `${b.filter(x=>x.r?.ok).length}/${b.length}`})};
  });
}
function report(){
  const out=['[영어 진단 결과]'];
  stats().forEach(s=>out.push(`${NAMES[s.a]}: ${s.n?LV[s.level]:'평가 못 함'} (${s.right}/${s.n}, 단계별 ${s.by.join(' ')})`));
  out.push('','틀렸거나 모르는 문제 (번호 / 문제 / 고른 답)');
  BANK.forEach((q,i)=>{const r=S.ans[i];if(!r||q.a==='speak'||r.ok)return;out.push(`${i+1}. ${q.q&&q.a!=='listen'?q.q:q.say} / ${r.idk?'모름':r.pick}`)});
  out.push('','말하기');
  BANK.forEach((q,i)=>{const r=S.ans[i];if(!r||q.a!=='speak')return;
    out.push(`${i+1}. ${q.type==='read'?'읽기: '+q.text:'질문: '+q.say} → ${r.skipped?'마이크 문제로 건너뜀':r.idk?'모름':`${r.score}점, 들린 말 "${r.text}"${r.weak.length?', 약한 단어 '+r.weak.join(' '):''}${r.sounds.length?', 약한 소리 '+[...new Set(r.sounds)].join(' '):''}`}`)});
  return out.join('\n');
}

const setup=()=>`<h1>말하기 채점 설정</h1><p>부모님이 한 번만 넣으면 돼요. 키는 이 기기에만 저장돼요.</p><label class="sub" for="azkey">Azure 음성 서비스 키</label><input id="azkey" type="password" autocomplete="off" autocapitalize="off" value="${esc(az.key)}"><label class="sub" for="azregion">지역</label><input id="azregion" autocomplete="off" autocapitalize="off" value="${esc(az.region)}"><button class="main" data-act="azsave">저장</button><button data-act="azclose">돌아가기</button>`;

function checkView(){
  const btn=mic?'<button class="rec" data-act="stop">■ 다 말했어요</button>':busy?'<button class="rec" disabled>잠깐만요…</button>':'<button class="rec" data-act="rec">🎤 누르고 말하기</button>';
  const heard=voice==='ms'?'<div class="card soft">✓ 마이크로소프트 목소리로 나왔어요.</div>':voice==='phone'?'<div class="card warn">폰 기본 목소리로 나왔어요. 키나 인터넷을 확인해 주세요.</div>':'';
  return `<div class="sub teal">시험해 보기</div><h1>소리와 채점이<br>되는지 확인해요</h1><p>진단 결과에는 들어가지 않아요.</p><div class="sub">소리가 안 나면: 무음 모드를 끄고 볼륨을 올린 뒤, 카카오톡 안이 아니라 사파리에서 열어 주세요.</div>
    <button data-act="checkplay" ${playing?'disabled':''}>${playing?'듣는 중…':'▶ 소리 듣기'}</button>${heard}
    <h2>이 문장을 읽어 주세요</h2><div class="card q" lang="en">${CHECK.text}</div>${btn}
    ${note?`<div class="card warn">${esc(note)}</div>`:''}${checked?`<div class="card soft">✓ 채점이 돼요. <b>${checked.score??checked.total}점</b><br>들린 말: ${esc(checked.text)}</div>`:''}
    <div class="grow"></div><button class="main" data-act="checkclose">처음 화면으로</button><button class="link" data-act="azopen">채점 키 바꾸기</button>`;
}
function view(){
  if(S.view==='setup')return setup();
  if(S.view==='check')return checkView();
  if(S.view==='start')return `<div class="sub teal">시작하기 전에</div><h1>지금 실력을<br>솔직하게 알려 주세요</h1>
    <p>높은 점수를 받으려는 시험이 아니에요. 어디에 보여 줄 것도 아니고요. 지금 수준을 정확히 알아야 나한테 맞는 강의를 만들 수 있어요.</p>
    <div class="card soft">정확히 모르면 찍지 말고<br><span class="teal">“잘 모르겠어요”</span>를 눌러 주세요.</div>
    <div class="card"><div class="row"><b>1일차 · 약 30분</b><span class="sub">단어 25 · 문법 25</span></div><div class="row"><b>2일차 · 약 30분</b><span class="sub">듣기 25 · 말하기 15</span></div></div>
    <div class="sub">원하면 하루에 이어서 끝낼 수도 있어요.</div>
    ${az.key?'<div class="sub teal">✓ 말하기 채점 키가 저장돼 있어요</div>':'<div class="card"><label for="azkey"><b>말하기 채점 키</b> <span class="sub">(부모님이 한 번만)</span></label><input id="azkey" type="password" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="Azure 키 붙여 넣기"><div class="sub">시작 버튼을 누르면 이 기기에 저장돼요.</div></div>'}
    <div class="grow"></div>
    <button class="main" data-act="go">${S.i?'이어서 풀기':'진단 시작하기'}</button>
    <a class="sub" href="learn.html" style="text-align:center;font-weight:700">강의실로 가기 →</a>
    <button data-act="check">소리·채점 시험해 보기</button>
    <button class="link" data-act="azopen">${az.key?'채점 키 바꾸기':'지역 바꾸기'} (부모님용)</button>`;
  if(S.view==='pause')return `<h1>1일차 끝!<br>수고했어요.</h1><p>단어와 문법을 마쳤어요. 남은 건 듣기와 말하기예요. 소리를 들을 수 있는 조용한 곳에서 해 주세요.</p>${az.key?'':'<div class="card warn">말하기 채점 키가 아직 없어요. 부모님께 설정을 부탁해 주세요.</div><button data-act="azopen">채점 설정 열기</button>'}<div class="grow"></div><button class="main" data-act="go">지금 이어서 하기</button><button data-act="home">내일 할게요</button>`;
  if(S.view==='result'){
    const st=stats(),low=st.filter(s=>s.n&&s.level<2).map(s=>NAMES[s.a]);
    return `<div class="sub teal">진단 결과</div><h1>수고했어요.<br>출발점을 찾았어요.</h1><div class="card">${st.map(s=>`<div style="padding:8px 0"><div class="row"><b>${NAMES[s.a]}</b><span class="sub">${s.n?LV[s.level]+' · '+s.right+'/'+s.n:'평가 못 함'}</span></div><div class="bar"><i class="${s.level<2?'low':''}" style="width:${s.n?Math.round(s.right/s.n*100):0}%"></i></div></div>`).join('')}</div>
    <div class="card soft">${low.length?'<b>'+low.join(', ')+'</b>부터 먼저 채워 가면 돼요.':'기초가 잘 잡혀 있어요. 더 높은 단계로 올라가요.'}<br>아래 버튼으로 결과를 복사해서 보내 주세요.</div>
    <div class="grow"></div><button class="main" data-act="copy">결과 복사하기</button><a class="sub" href="learn.html">강의 시작하기 →</a>${note?`<div class="sub">${esc(note)}</div>`:''}<textarea id="rep" readonly aria-label="결과 내용">${esc(report())}</textarea><button class="link" data-act="restart">처음부터 다시 풀기</button>`;
  }
  const q=BANK[S.i],idx=BANK.slice(0,S.i).filter(x=>x.a===q.a).length,total=BANK.filter(x=>x.a===q.a).length;
  const head=`<div class="row sub"><span>${S.i<50?'1일차':'2일차'} · ${NAMES[q.a]}</span><span>${idx+1} / ${total}</span></div><div class="bar"><i style="width:${Math.round(idx/total*100)}%"></i></div>`;
  const idk='<div class="grow"></div><button class="idk" data-act="idk">잘 모르겠어요</button><button class="link" data-act="home">잠깐 멈추기</button>';
  const opts=()=>order(S.i).map(k=>`<button class="opt" data-pick="${k}" lang="${q.a==='grammar'?'en':'ko'}">${esc(q.o[k])}</button>`).join('');
  const listenBtn=(max)=>`<button data-act="play" ${playing||(max&&S.plays>=max)?'disabled':''}>${playing?'듣는 중…':S.plays?(max&&S.plays>=max?'두 번 모두 들었어요':'▶ 한 번 더 듣기'):'▶ 소리 듣기'}</button>`;
  if(q.a==='vocab'){const ask=/[가-힣]\?$/.test(q.q)?'':/___/.test(q.q)?'빈칸에 알맞은 말은?':/^[가-힣]+$/.test(q.q)?'영어로 알맞은 말은?':'무슨 뜻일까요?';return head+`<div class="sub">${ask}</div><div class="q">${esc(q.q)}</div>`+opts()+idk}
  if(q.a==='grammar')return head+`<div class="sub">빈칸에 알맞은 말은? (${esc(q.ko)})</div><div class="q" lang="en">${esc(q.q)}</div>`+opts()+idk;
  if(q.a==='listen')return head+`<h2>${esc(q.q)}</h2>${listenBtn(2)}`+opts()+idk;
  if(!az.key)return head+`<div class="card warn">말하기 채점에는 키가 필요해요. 부모님께 설정을 부탁해 주세요.</div><button class="main" data-act="azopen">채점 설정 열기</button><div class="grow"></div><button data-act="skip">마이크 문제로 건너뛰기</button>`;
  const btn=mic?'<button class="rec" data-act="stop">■ 다 말했어요</button>':busy?'<button class="rec" disabled>잠깐만요…</button>':'<button class="rec" data-act="rec">🎤 누르고 말하기</button>';
  return head+(q.type==='read'?`<h2>소리 내어 읽어 주세요</h2><div class="card q" lang="en">${esc(q.text)}</div>`:`<h2>듣고 영어로 대답해 주세요</h2><p>말은 글자로 보여 주지 않아요. 생각나는 대로 두세 문장도 좋아요.</p>${listenBtn(2)}`)+btn+(note?`<div class="card warn">${note}</div>`:'')+(failed?'<button data-act="skip">마이크 문제로 건너뛰기</button>':'')+idk;
}
function draw(){app.innerHTML=view()}

app.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const q=BANK[S.i];
  if(b.dataset.pick!==undefined){const k=+b.dataset.pick;return next({ok:k===0,pick:q.o[k]})}
  const act=b.dataset.act;
  const typed=document.getElementById('azkey')?.value.trim();
  if((act==='go'||act==='azopen'||act==='check')&&S.view==='start'&&typed){az.key=typed;saveKey()}
  if(act==='go'){S.view='test';audioCtx()}
  else if(act==='home'){reset();S.view='start'}
  else if(act==='check'){reset();checked=null;voice='';S.view='check';audioCtx()}
  else if(act==='checkclose'){reset();playing=false;S.view='start'}
  else if(act==='checkplay'){playing=true;voice='';draw();await play('Nice to meet you.');playing=false;if(S.view!=='check')return}
  else if(act==='idk')return next({ok:false,idk:true});
  else if(act==='skip')return next({ok:false,skipped:true});
  else if(act==='play'){
    const me=S.i;playing=true;draw();await play(q.say);
    if(me!==S.i)return;playing=false;S.plays++;save();
  }
  else if(act==='rec'){checked=null;return recStart()}
  else if(act==='stop')return recStop();
  else if(act==='azopen'){reset();S.back=S.view;S.view='setup'}
  else if(act==='azclose')S.view=S.back||'start';
  else if(act==='azsave'){az={key:document.getElementById('azkey').value.trim(),region:document.getElementById('azregion').value.trim().toLowerCase()||'koreacentral'};saveKey();S.view=S.back||'start'}
  else if(act==='copy'){
    try{await navigator.clipboard.writeText(report());note='복사했어요. 카카오톡 등에 붙여 넣어 보내 주세요.'}
    catch(e){note='복사가 안 되면 아래 글을 길게 눌러 복사해 주세요.'}
  }
  else if(act==='restart'){if(!confirm('지금까지의 결과가 지워져요. 다시 풀까요?'))return;S=fresh();note=''}
  save();draw();
});
draw();
