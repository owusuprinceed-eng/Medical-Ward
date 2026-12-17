/* Voice and AI for the website version. No account needed. */
window.host={use:async name=>{
 if(name=='sample'){const r=await fetch('/api/ask').then(r=>r.ok?r.json():null).catch(()=>null);if(!r?.ready)return null;
  return{json:async(body,o={})=>{const r=await fetch('/api/ask',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:o.signal});if(!r.ok)throw{code:r.status==429?'rate_limited':'failed'};return r.json()}}}
 if(name=='dictation'){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
  let rec=null,long=false,want=false,done=null,P=()=>{},F=()=>{},S=()=>{};const phone=/Android|iPhone|iPad/i.test(navigator.userAgent);
  const finish=()=>{rec=null;want=false;S({state:'idle'});done?.();done=null};
  const run=()=>new Promise((ok,no)=>{const r=rec=new SR();let begun=false,bad='';r.lang='en-GH';r.interimResults=true;r.continuous=!phone;
   r.onstart=()=>{begun=true;S({state:'listening'});ok()};
   r.onresult=e=>{let live='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)F({text:t});else live+=t}if(live)P({text:live})};
   r.onerror=e=>{bad=e.error;if(!begun||bad=='not-allowed'||bad=='service-not-allowed'){want=false;no({code:/not-allowed/.test(bad)?'not_granted':bad})}};
   r.onend=()=>{if(want&&long&&(!bad||bad=='no-speech')){setTimeout(()=>want?run().catch(finish):finish(),150);return}finish()};
   try{r.start()}catch(e){no({code:'busy'});finish()}});
  return{start:l=>{long=!!l;want=true;return run()},stop:()=>new Promise(ok=>{if(!rec){want=false;ok();return}want=false;done=ok;try{rec.stop()}catch(e){finish()}setTimeout(()=>done===ok&&finish(),1500)}),onPartial:f=>{P=f},onFinal:f=>{F=f},onState:f=>{S=f}}}
 if(name=='tts'){const ss=window.speechSynthesis;if(!ss)return null;let cur=0,list=ss.getVoices();ss.addEventListener?.('voiceschanged',()=>{list=ss.getVoices()});
  const FEM=/female|ezinne|asilia|chilemba|leah|imani|samantha|zira|jenny|aria|sonia|libby|karen|moira|tessa|hazel|susan|serena|google uk english female|google us english/i,MAL=/\bmale\b|abeo|elimu|luke|daniel|david|mark|guy|ryan|george|alex|fred|rishi|thomas|google uk english male/i;
  const pick=(sex,seed)=>{const en=list.filter(v=>/^en/i.test(v.lang)),fit=en.filter(v=>(sex=='f'?FEM:MAL).test(v.name)&&!(sex=='m'&&/female/i.test(v.name))),af=/en.(GH|NG|KE|TZ|ZA)/i,a=fit.filter(v=>af.test(v.lang)),pool=a.length?a:fit.length?fit:en.filter(v=>af.test(v.lang)).concat(en);return{v:pool[(a.length||fit.length)?seed%pool.length:0],sure:!!fit.length}};
  let open=false;const unlock=()=>{if(open)return;open=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;ss.speak(u)}catch(e){}};for(const n of['click','touchend','keydown'])addEventListener(n,unlock,{capture:true,passive:true});let hold=[];
  return{speak:async(text,o={})=>{const me=++cur;if(ss.speaking||ss.pending){ss.cancel();await new Promise(r=>setTimeout(r,120))}if(me!=cur)throw{code:'stopped'};try{ss.resume()}catch(e){}if(!list.length)list=ss.getVoices();const {v,sure}=pick(o.sex,o.seed||0),bits=text.match(/[^.!?]+[.!?]*\s*/g)||[text];
   return new Promise((ok,no)=>{let i=0,heard=false;hold=[];const dog=setTimeout(()=>{if(!heard&&me==cur){cur++;ss.cancel();no({code:'silent'})}},3500);const next=()=>{if(me!=cur){clearTimeout(dog);return no({code:'stopped'})}if(i>=bits.length)return ok();const u=new SpeechSynthesisUtterance(bits[i++]);hold.push(u);u.volume=1;u.onstart=()=>{heard=true;clearTimeout(dog)};if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=o.rate||.95;u.pitch=(sure?1:o.sex=='m'?.75:1.15)+((o.seed||0)%5-2)*.04;u.onend=()=>{heard=true;clearTimeout(dog);next()};u.onerror=e=>{clearTimeout(dog);no({code:e.error})};ss.speak(u)};next()})},stop:()=>{cur++;ss.cancel()}}}
 return null}};
