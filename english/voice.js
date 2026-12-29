// Sound and scoring used by the lessons (same code as the placement test).
let voice='';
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

function to16k(chunks,rate){
  const all=new Float32Array(chunks.reduce((n,c)=>n+c.length,0));let p=0;
  chunks.forEach(c=>{all.set(c,p);p+=c.length});
  const step=rate/16000,out=new Int16Array(Math.floor(all.length/step));
  for(let i=0;i<out.length;i++){const a=Math.floor(i*step),b=Math.max(a+1,Math.floor((i+1)*step));let s=0;for(let j=a;j<b;j++)s+=all[j];out[i]=Math.max(-1,Math.min(1,s/(b-a)))*32767}
  return out;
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

