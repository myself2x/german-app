// Pronunciation scoring with Azure Speech. The key stays on this phone only.
const AZ='de-azure';
let az={key:'',region:'koreacentral'};
try{Object.assign(az,JSON.parse(localStorage.getItem(AZ))||{})}catch(e){}
let mic=null,score=null,busy=false,note='',setup=false,turn=0;

function loadSdk(){
  if(window.SpeechSDK)return Promise.resolve();
  return new Promise((ok,no)=>{const s=document.createElement('script');s.src='speechsdk.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('load'))};document.head.appendChild(s)});
}
function speakReset(){turn++;if(mic)mic.close();mic=null;score=null;busy=false;note=''}

async function recStart(){
  speakReset();hush();const me=turn;busy=true;draw(false);
  const Ctx=window.AudioContext||window.webkitAudioContext;
  let ctx,stream;
  try{
    ctx=new Ctx();ctx.resume(); // must be created inside the tap on iPhone
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
  }catch(e){if(ctx)ctx.close();if(me!==turn)return;busy=false;note='마이크를 쓸 수 없어요. 마이크 허용을 눌렀는지 확인해 주세요.';draw(false);return}
  const src=ctx.createMediaStreamSource(stream),node=ctx.createScriptProcessor(4096,1,1),chunks=[];
  const close=()=>{clearTimeout(timer);node.onaudioprocess=null;node.disconnect();src.disconnect();stream.getTracks().forEach(t=>t.stop());ctx.close()};
  let timer;
  if(me!==turn){close();return}
  node.onaudioprocess=e=>chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
  src.connect(node);node.connect(ctx.destination);
  timer=setTimeout(recStop,10000);
  mic={close,chunks,rate:ctx.sampleRate};busy=false;draw(false);
}
// float samples at the phone's rate -> 16 kHz 16-bit mono
function to16k(chunks,rate){
  const all=new Float32Array(chunks.reduce((n,c)=>n+c.length,0));let p=0;
  chunks.forEach(c=>{all.set(c,p);p+=c.length});
  const step=rate/16000,out=new Int16Array(Math.floor(all.length/step));
  for(let i=0;i<out.length;i++){
    const a=Math.floor(i*step),b=Math.max(a+1,Math.floor((i+1)*step));let s=0;
    for(let j=a;j<b;j++)s+=all[j];
    out[i]=Math.max(-1,Math.min(1,s/(b-a)))*32767;
  }
  return out;
}
async function recStop(){
  if(!mic)return;
  const {close,chunks,rate}=mic,me=turn,text=refText();
  close();mic=null;busy=true;draw(false);
  let r;
  try{await loadSdk();r=await assess(to16k(chunks,rate),text)}
  catch(e){r={err:'채점 서버에 연결하지 못했어요. 인터넷, 키, 지역을 확인해 주세요.'}}
  if(me!==turn)return;
  busy=false;if(r.err)note=r.err;else score=r;draw(false);
}
function assess(pcm,text){
  const K=window.SpeechSDK,cfg=K.SpeechConfig.fromSubscription(az.key,az.region);
  cfg.speechRecognitionLanguage='de-DE';
  const input=K.AudioInputStream.createPushStream(K.AudioStreamFormat.getWaveFormatPCM(16000,16,1));
  input.write(pcm.buffer);input.close();
  const rec=new K.SpeechRecognizer(cfg,K.AudioConfig.fromStreamInput(input));
  new K.PronunciationAssessmentConfig(text,K.PronunciationAssessmentGradingSystem.HundredMark,K.PronunciationAssessmentGranularity.Phoneme,!!text).applyTo(rec); // empty text = free speech
  return new Promise((ok,no)=>{
    const timer=setTimeout(()=>{rec.close();no(new Error('timeout'))},20000);
    rec.recognizeOnceAsync(res=>{
      clearTimeout(timer);rec.close();
      if(res.reason===K.ResultReason.Canceled){no(new Error(res.errorDetails));return}
      if(res.reason!==K.ResultReason.RecognizedSpeech){ok({err:'소리가 잘 안 들렸어요. 조금 더 크게 다시 말해 보세요.'});return}
      const j=JSON.parse(res.properties.getProperty(K.PropertyId.SpeechServiceResponse_JsonResult)).NBest[0];
      ok({text:res.text,total:Math.round(j.PronunciationAssessment.PronScore),words:(j.Words||[]).map(w=>({w:w.Word,s:Math.round(w.PronunciationAssessment.AccuracyScore||0),e:w.PronunciationAssessment.ErrorType})).filter(w=>w.e!=='Insertion')});
    },e=>{clearTimeout(timer);rec.close();no(e)});
  });
}
const weak=w=>w.e!=='None'||w.s<80;
function advise(r){
  const bad=r.words.filter(weak);
  if(!bad.length)return r.total>=80?'아주 좋아요! 발음이 또렷해요.':'단어는 잘 냈어요. 끊지 말고 이어서 한 번 더 말해 보세요.';
  const miss=bad.filter(w=>w.e==='Omission').length;
  return miss?'빠뜨린 단어가 있어요. 색칠된 단어를 듣고 다시 말해 보세요.':'색칠된 단어를 천천히 듣고 다시 말해 보세요.';
}
function setupCard(){
  return `<div class="card"><b>말하기 채점 설정 (부모님용)</b><label class="sub" for="azkey">Azure 음성 서비스 키</label><input id="azkey" type="password" autocomplete="off" autocorrect="off" autocapitalize="off" value="${esc(az.key)}"><label class="sub" for="azregion">지역 (예: koreacentral)</label><input id="azregion" autocomplete="off" autocapitalize="off" value="${esc(az.region)}"><button data-act="azsave">이 휴대폰에 저장</button><div class="sub">키는 이 휴대폰에만 저장돼요.</div></div>`;
}
function scoreCard(){
  if(!az.key||setup)return setupCard();
  const btn=mic?'<button class="go" data-act="recstop">■ 다 말했어요</button>':busy?'<button class="go" disabled>잠깐만요…</button>':`<button class="go" data-act="rec">🎤 ${score?'다시 말하기':'말하고 채점받기'}</button>`;
  const res=score?`<div class="card"><b style="font-size:24px">${score.total}점</b><div class="words" lang="de">${score.words.map(w=>`<button data-say="${esc(w.w)}" data-rate="0.6"><span class="${weak(w)?'bad':'ok'}">${esc(w.w)} ${w.e==='Omission'?'빠짐':w.s}</span></button>`).join('')}</div><div>${advise(score)}</div><button data-ko="${advise(score)}">🔊 선생님 설명 듣기</button></div>`:'';
  return `${btn}${note?`<div class="card warm">${note}</div>`:''}${res}<button class="link" data-act="azopen">채점 설정</button>`;
}
function speakClick(act){
  if(act==='rec')recStart();
  else if(act==='recstop')recStop();
  else if(act==='azopen'){speakReset();setup=true;draw(false)}
  else if(act==='azsave'){
    az={key:document.getElementById('azkey').value.trim(),region:document.getElementById('azregion').value.trim().toLowerCase()||'koreacentral'};
    try{localStorage.setItem(AZ,JSON.stringify(az))}catch(e){}
    setup=false;speakReset();draw(false);
  }else return false;
  return true;
}
