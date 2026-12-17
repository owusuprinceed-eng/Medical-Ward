{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
Object.assign(GLOSS,{ananse:'Local name for shingles','by heart':'Talking without sense, confused',Omo:'Washing powder that foams','tot':'Small measure of alcohol',mallam:'Muslim spiritual healer',pito:'Millet beer','small small':'Little by little','paa':'Very much','dum-dum-dum':'Pounding','pure water':'Water in a sealed sachet'});
const GL=new RegExp('(^|[^\\p{L}])('+Object.keys(GLOSS).sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}])','giu');
const MIC=$('mic').innerHTML;document.querySelectorAll('[data-mic]').forEach(b=>b.innerHTML=MIC);
const TICK='<svg class="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>',CROSS='<svg class="bad" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',ASK='<svg class="bad" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M8 9a4 4 0 1 1 6 3.4c-1.6 1-2 1.6-2 3M12 19.4v.1"/></svg>';

/* ---------- services that may be absent ---------- */
const svc={sample:undefined,tts:undefined,dict:undefined,db:undefined,uid:null},use=n=>window.host?.use?Promise.resolve(window.host.use(n)).catch(()=>null):Promise.resolve(null);
const ready={};for(const n of['sample','tts'])ready[n]=use(n).then(v=>(svc[n]=v,v));
let micTo=null,heard='',timer=0,listening=false;
use('dictation').then(d=>{svc.dict=d;if(!d){noMic();return}
 d.onPartial(({text})=>{if(!micTo)return;clearTimeout(timer);put(heard+' '+text)});
 d.onFinal(({text})=>{if(!micTo)return;heard=(heard+' '+text).trim();put(heard);clearTimeout(timer);timer=setTimeout(()=>micStop(true),micTo=='pres'?9000:1700)});
 d.onState(({state})=>{listening=state=='listening';paintMic();if(state=='idle'&&micTo&&!stopping)micStop(true)})});
let stopping=false;const put=t=>{$(micTo).value=t.trim()};
const TIPS=['Start open, then narrow down.','Listen first. Then ask about the clue you heard.','When did it start? How has it changed?','Ask about herbal medicine kindly.','One question at a time.','What are they afraid of?'];let tip=0,meT;const TURN='Your turn. Ask the patient.';function doc(c,t){clearTimeout(meT);$('me').className=c;if(t)$('mine2').textContent=t}function yay(t){doc('');void $('me').offsetWidth;doc('yay',t);meT=setTimeout(()=>doc('',TURN),4200)}
$('doc').onclick=()=>yay(TIPS[tip++%TIPS.length]);
function paintMic(){if(!R?.busy)doc(listening?'hear':'',listening?'I am listening. Ask your question.':TURN);$('mic').classList.toggle('on',listening&&micTo=='q');document.querySelectorAll('[data-mic]').forEach(b=>b.classList.toggle('on',listening&&micTo==b.dataset.mic));$('q').placeholder=listening&&micTo=='q'?'Listening...':'Ask your patient'}
function noMic(){$('mic').hidden=true;document.querySelectorAll('[data-mic]').forEach(b=>b.hidden=true);note('To speak, open this in Chrome, Edge or Safari, or use the microphone on your phone keyboard.')}
function note(t){$('note').textContent=t||'';$('note').hidden=!t}
async function micStop(go){if(stopping)return;stopping=true;clearTimeout(timer);try{await svc.dict.stop()}catch(e){}const t=micTo;micTo=null;listening=false;stopping=false;paintMic();if(go&&t=='q'&&$('q').value.trim())ask($('q').value)}
function micGo(to){if(!svc.dict){note('The microphone is still getting ready. You can type.');return}if(listening){micStop(true);return}
 quiet();micTo=to;heard=to=='pres'?$(to).value:'';if(to!='pres')$(to).value='';svc.dict.start(to=='pres').catch(e=>{micTo=null;listening=false;paintMic();if(e?.code=='not_granted'){noMic();note('The microphone is blocked here. Allow it in your settings, or use the microphone on your phone keyboard.')}else note('The microphone did not start. Tap it again, or type.')})}

/* ---------- progress ---------- */
let prog={};try{prog=JSON.parse(localStorage.getItem('wardround1')||'{}')||{}}catch(e){}
Promise.all([use('db'),use('user')]).then(async([db,user])=>{if(!db||!user)return;const id=await user.id();if(!id)return;svc.db=db;svc.uid=id;
 const s=await db.collection('data/users/'+id).get();s.docs.forEach(d=>{const v=d.data(),k=d.id;if(v&&(!prog[k]||(v.best||0)>=(prog[k].best||0)))prog[k]={best:+v.best||0,tries:+v.tries||1,right:!!v.right}});beds()}).catch(()=>{});
function save(id,score,right){const o=prog[id]||{best:0,tries:0,right:false},n={best:Math.max(o.best,score),tries:o.tries+1,right:o.right||right};prog[id]=n;try{localStorage.setItem('wardround1',JSON.stringify(prog))}catch(e){}
 if(svc.db)svc.db.doc('data/users/'+svc.uid+'/'+id).set({...n,last:score,at:Date.now()}).catch(()=>{});beds()}

/* ---------- home ---------- */
let filt='all',set={hints:true,voice:true};try{Object.assign(set,JSON.parse(localStorage.getItem('wardset')||'{}'))}catch(e){}
const keep=()=>{try{localStorage.setItem('wardset',JSON.stringify(set))}catch(e){}};
const slim=l=>l.map(({q,a})=>({q,a}));
const ageT=c=>typeof c.age=='number'?c.age+' years':c.age;
const crop=c=>{const L=c.look,y=L.child?(L.baby?235:190):L.high?105:130;return c.by?(L.child?'215 160 320 294':'232 130 320 294'):'250 '+y+' 300 276'};
function beds(){const seen=Object.keys(prog).length;$('tally').textContent=seen+' of '+CASES.length+' patients seen';
 $('filters').innerHTML=[['all','All beds'],['y4',WARDS.y4],...Object.entries(WARDS).filter(x=>x[0]!='y4')].map(([k,v])=>`<button data-f="${k}" aria-pressed="${k==filt}">${v}</button>`).join('')+'<button data-f="?">Surprise me</button>';
 $('beds').querySelectorAll('.bed').forEach(b=>b.hidden=filt!='all'&&b.dataset.w!=filt);
 if(!$('beds').children.length)$('beds').innerHTML=CASES.map(c=>`<button class="bed" data-id="${c.id}" data-w="${c.ward}"><span class="pic"><svg viewBox="${crop(c)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene(c,{uid:'t',thumb:1})}</svg><span class="score" hidden></span></span><b>${esc(c.name)}</b><span>Bed ${c.bed}, ${esc(ageT(c))}</span></button>`).join('');
 $('beds').querySelectorAll('.bed').forEach(b=>{const p=prog[b.dataset.id],s=b.querySelector('.score');s.hidden=!p;if(p)s.textContent=p.best+'%'})}
$('filters').onclick=e=>{const f=e.target.dataset.f;if(!f)return;if(f=='?'){const pool=CASES.filter(c=>!prog[c.id]),l=pool.length?pool:CASES;door(l[Math.random()*l.length|0]);return}filt=f;beds()};
$('beds').onclick=e=>{const b=e.target.closest('.bed');if(b)door(CASES.find(c=>c.id==b.dataset.id))};
let pend;function door(c){pend=c;$('dpic').innerHTML=`<svg viewBox="${c.by?'200 70 480 260':'170 90 460 250'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene(c,{uid:'d',thumb:1})}</svg>`;$('dname').textContent=c.name+', '+ageT(c);$('dinfo').textContent=`Bed ${c.bed}. ${c.place}.`+(c.by?` ${c.by.name}, the ${c.by.rel}, will speak.`:'');sws();$('door').showModal()}
function sws(){$('dh').setAttribute('aria-checked',set.hints);$('dv').setAttribute('aria-checked',set.voice);$('hintb').setAttribute('aria-pressed',set.hints);$('hintb').textContent=set.hints?'Hints on':'Hints off';$('voiceb').setAttribute('aria-pressed',set.voice);$('voiceb').textContent=set.voice?'Voice on':'Voice off'}
$('dh').onclick=$('hintb').onclick=()=>{set.hints=!set.hints;keep();sws();if(R)hint()};
$('dv').onclick=$('voiceb').onclick=()=>{set.voice=!set.voice;keep();sws();if(!set.voice)quiet()};
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('enter').onclick=()=>{$('door').close();enter(pend)};

/* ---------- the bedside ---------- */
let R=null,svg=null;
const items=c=>[...GEN.filter(g=>g[1]=='Meet'||g[0]=='open').map(gx),...(c.em?[{id:'call',step:'Meet',q:'Tell the supervising team now. This patient is unstable.',at:'head',re:'^$',hint:'This patient looks unstable. Who should know?',why:'History must never delay emergency care. Call, then keep asking while help comes.',gen:true,key:true}]:[]),...c.hpc.map(f=>({id:f[0],step:'Story',q:f[1],at:f[2],re:f[3],a:f[4],why:f[5],key:!!f[6],hint:f[7]})),...GEN.filter(g=>g[1]!='Meet'&&g[0]!='open'&&(g[0]=='sum'||c.g[g[0]])).map(gx)].map(i=>({...i,a:i.a??c.g[i.id],key:i.key||!!(c.kg||{})[i.id],why:(c.kg||{})[i.id]||i.why,gen:!!i.gen}));
const gx=g=>({id:g[0],step:g[1],q:g[2],at:g[3],re:g[4],hint:g[5],why:g[6],gen:true});
function enter(c,old){R={c,items:items(c),log:old?.log||[],cov:old?.cov||[],t0:Date.now()-(old?.ms||0),next:null,busy:false,used:old?.used||0,called:old?.called,mood:c.look.mood||'calm',local:false};
 $('home').hidden=true;$('rep').hidden=true;$('room').hidden=false;note(svc.dict===null?'To speak, open this in Chrome, Edge or Safari, or use the microphone on your phone keyboard.':'');
 draw();$('again2').hidden=!R.log.length;$('gloss').hidden=true;$('you').textContent='';$('cap').classList.remove('clue');
 if(R.log.length){const l=R.log[R.log.length-1];caption(l.a)}else{$('say').textContent=c.by?`${c.name} is in bed. ${c.by.name} stands up as you come in.`:`${c.name} looks up as you come in. Greet and begin.`}
 hint();$('q').value=''}
function draw(){const c=R.c;$('stage').querySelector(':scope>svg')?.remove();const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('aria-hidden','true');n.innerHTML=scene(c,{uid:'r',mood:c.by?undefined:R.mood,mood2:c.by?R.mood2:undefined})+'<g id="rings"></g>';$('stage').prepend(n);svg=n;n.querySelector(`[data-who="${c.by?'by':'pt'}"]`).classList.add('sp');fit()}
function setMood(m){const ok=['calm','pain','worried','sad','annoyed','relieved','tired'];if(!ok.includes(m))return;const c=R.c,k=c.by?'mood2':'mood';if(R[k]==m)return;R[k]=m;const g=svg.querySelector('.sp'),L=c.by?c.by.look:c.look;g.innerHTML=face(L,m,'r'+c.id+(c.by?'b':'p'))}
let box=[0,0,800,600];function fit(){if(!svg||$('room').hidden)return;const w=$('stage').clientWidth,h=$('stage').clientHeight;if(!w||!h)return;const a=w/h;let H=600,W=H*a,cx=R.c.by?425:400;const min=R.c.by?430:400;if(W<min){W=min;H=W/a}const y=a<1?Math.min(-46,600-H*.94):-8;box=[cx-W/2,y,W,H];svg.setAttribute('viewBox',box.join(' '))}
const ro=new ResizeObserver(()=>{fit();if(R)ring()});ro.observe($('stage'));
setInterval(()=>{if(!R||$('room').hidden)return;const s=(Date.now()-R.t0)/1000|0;$('clock').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0')},500);

/* hints: the next useful thing, shown in the scene */
function pick(){const left=R.items.filter(i=>!R.cov.includes(i.id));if(!left.length)return null;const n=R.log.length>2&&left.some(i=>i.id=='call')?null:left.find(i=>i.id==R.next);if(n&&(R.cov.includes('intro')||R.log.length>1))return n;const told=R.items.some(i=>i.step=='Story'&&R.cov.includes(i.id));const em=left.find(i=>i.id=='call');if(em&&R.log.length>2)return em;return (!told&&left.find(i=>i.step=='Meet'&&i.id!='call'&&R.log.length<3))||(!told&&left.find(i=>i.id=='open'))||left.find(i=>i.step=='Story'&&i.id!='open')||left.find(i=>i.id!='open')||left[0]}
function hint(show){const n=set.hints&&pick();$('hint').hidden=!n;$('hint').classList.toggle('ask',!show);R.h=show&&n||null;if(n&&!show)$('hint').textContent='Stuck? Tap for a hint';else if(n){R.used++;$('hint').innerHTML=`<small>${esc({Meet:'First meeting',Story:'The story',Past:'Past health',Medicines:'Medicines',Family:'Family',Life:'Daily life',Women:'Menstrual history',Child:'Child health','Head to toe':'Head to toe',Worries:'What they fear',Close:'Before you leave'}[n.step])}</small>${esc(n.hint)}`}ring()}
function ring(){const g=svg?.querySelector('#rings');if(!g)return;if(!R.h||R.h.step=='Meet'||R.h.id=='open'){g.innerHTML='';return}let[x,y,r]=spot(R.c,R.h.at);x=Math.max(box[0]+46,Math.min(box[0]+box[2]-46,x));g.innerHTML=`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffd24a" stroke-width="6" opacity=".9"/><circle class="ring" cx="${x}" cy="${y}" r="${r+26}" fill="none" stroke="#ffd24a" stroke-width="7"/>`}

$('hint').onclick=()=>{if(R&&!R.h)hint(true)};
/* speech out */
let turn=0,mt;
function caption(t){const w=R.c.by?R.c.by.name:R.c.call;$('say').innerHTML=`<span id="who">${esc(w)}:</span> `+esc(t).replace(/&#39;/g,"'").replace(GL,(m,p,k)=>`${p}<button type="button" class="gl">${k}</button>`)}
$('say').onclick=e=>{const b=e.target.closest('.gl');if(!b)return;const k=b.textContent,g=GLOSS[k]||GLOSS[k.toLowerCase()];$('gloss').textContent=k+': '+g;$('gloss').hidden=false};
$('again2').onclick=()=>{const l=R?.log[R.log.length-1];if(!l||R.busy)return;note('');if(!set.voice){set.voice=true;keep();sws()}speak(l.a)};
const mouth=on=>{svg?.classList.toggle('talk',on);svg?.querySelector('.sp')?.classList.toggle('mouth',on)};
function quiet(){turn++;clearTimeout(mt);mouth(false);try{svc.tts?.stop()}catch(e){}}
async function speak(t){quiet();const me=turn;mouth(true);const fake=()=>{mt=setTimeout(()=>me==turn&&mouth(false),Math.min(9000,900+t.length*52))};
 if(set.voice&&svc.tts===null)note('This browser cannot speak. Open the link in Chrome or Safari, not inside WhatsApp.');if(!set.voice||!svc.tts){fake();return}const b=R.c.look.breath,kid=R.c.by;try{await svc.tts.speak(t.slice(0,1900),{sex:R.c.by?(R.c.by.rel=='father'?'m':'f'):R.c.sex,seed:R.c.bed,rate:kid?1.02:R.mood=='tired'?.86:b=='fast'?.95:.92});if(me==turn)mouth(false)}catch(e){if(me!=turn)return;if(e?.code=='silent'||e?.code=='not-allowed'||/unavailable|failed/.test(e?.code||''))note('No sound yet. Tap Hear again. If it stays silent, turn your volume up, turn silent mode off, and open this link in Chrome or Safari, not inside WhatsApp.');fake()}}

/* ---------- asking ---------- */
$('mic').onclick=()=>micGo('q');document.querySelectorAll('[data-mic]').forEach(b=>b.onclick=()=>micGo(b.dataset.mic));
$('ask').onsubmit=e=>{e.preventDefault();if(listening){micStop(true);return}ask($('q').value)};
async function ask(t){t=t.trim().slice(0,600);if(!t||!R||R.busy)return;R.busy=true;note('');quiet();$('q').value='';$('gloss').hidden=true;$('cap').classList.remove('clue');$('you').textContent='Dr. Martha: '+t;$('say').textContent='...';doc('talk2','Waiting for the answer...');$('hint').hidden=true;const me=R;
 let r=null;if(!R.local){if(svc.sample===undefined)await Promise.race([ready.sample,new Promise(f=>setTimeout(f,7000))]);if(svc.sample)r=await live(t)}
 if(R!==me)return;if(!r)r=simple(t);
 const fresh=r.asked.filter(i=>!R.cov.includes(i));R.cov.push(...fresh);R.next=r.next;R.log.push({q:t,a:r.say,ids:r.asked});R.busy=false;
 setMood(r.mood);caption(r.say);$('again2').hidden=false;if(r.act=='cough'){const g=svg.querySelector('.headw.sp');g.classList.add('shake');setTimeout(()=>g.classList.remove('shake'),1300)}
 if(set.hints&&fresh.some(i=>R.items.find(x=>x.id==i)?.key))$('cap').classList.add('clue');hint();if(set.hints&&fresh.some(i=>R.items.find(x=>x.id==i)?.key))yay('Good question. That is a strong clue.');else doc('',TURN);speak(r.say)}
async function live(t){const c=R.c,ids=R.items.map(i=>i.id).filter(i=>i!='call'),left=ids.filter(i=>!R.cov.includes(i)),ab=new AbortController(),to=setTimeout(()=>ab.abort(),28000);
 try{const j=await svc.sample.json({kind:'turn',id:c.id,log:slim(R.log),cov:R.cov,text:t},{signal:ab.signal});if(!j||typeof j.say!='string'||!j.say.trim())return null;note('');return{say:j.say.trim().slice(0,700),mood:j.mood,act:j.act,asked:(Array.isArray(j.asked)?j.asked:[]).filter(i=>ids.includes(i)),next:j.next}}
 catch(e){if(e?.code=='not_granted'){R.local=true;svc.sample=null;note('Simple mode: the patient follows common questions only. ')}else if(e?.code=='rate_limited')note('The AI is busy, so the patient is giving simple answers for now.');return null}finally{clearTimeout(to)}}
const bit=a=>{const p=a.match(/[^.!?]+[.!?]+\s*/g)||[a];let o='';for(const x of p){o+=x;if(o.length>16)break}return o.trim()};
/* without the AI: match words to the sheet */
function simple(t){const c=R.c,low=t.toLowerCase(),hit=R.items.filter(i=>{try{return new RegExp(i.re instanceof RegExp?i.re.source:i.re,'i').test(low)}catch(e){return false}}),greet=/\b(hello|hi|good (morning|afternoon|evening)|maakye|maaha|akwaaba)\b/i.test(low);
 const meet=hit.filter(i=>['intro','id','consent','sum'].includes(i.id)),story=hit.filter(i=>i.a&&!['intro','id','consent','sum','open'].includes(i.id)),open=hit.some(i=>i.id=='open');
 const words=i=>(low.match(new RegExp(i.re,'ig'))||[]).join('').length-(R.cov.includes(i.id)?4:0)+(i.gen?0:1);if(/herb|concoct|bitters/.test(low))story.sort((a,b)=>(b.id=='herb')-(a.id=='herb'));else story.sort((a,b)=>words(b)-words(a));
 const asked=meet.map(i=>i.id);let say='';const me=c.by?`I am ${c.by.name}, the ${c.by.rel}. This is ${c.name}, ${ageT(c)}.`:`I am ${c.name}. I am ${ageT(c)} old.`;
 if(open&&(!story.length||!R.cov.includes('open'))){asked.push('open');say=c.open}
 else if(!story.length&&c.full&&/how long|when did|since when/.test(low))say=c.full
 else if(story.length){asked.push(story[0].id);say=R.cov.includes(story[0].id)?story[0].a:bit(story[0].a)}
 else if(meet.some(i=>i.id=='id'))say=me;else if(meet.some(i=>i.id=='consent'))say='Yes please, you can ask me.';else if(meet.some(i=>i.id=='sum'))say='Yes, that is how it is. Thank you, doctor.';else if(meet.length||greet)say='Good day, doctor. You are welcome.';
 else say=['Please, I don\'t understand. Ask me another way.','Hmm. How do you mean?','Please say it again, in simple words.'][R.log.length%3];
 if(greet&&say==c.open)say='Good day, doctor. '+say;
 const L=R.items.filter(i=>!R.cov.includes(i.id)&&!asked.includes(i.id));return{say,mood:c.by?'worried':c.look.mood||'calm',act:/cough/i.test(say)?'cough':'none',asked,next:null}}

/* ---------- leaving, log, diagnosis ---------- */
function home(){quiet();if(listening)micStop(false);R=null;$('room').hidden=true;$('rep').hidden=true;$('home').hidden=false}
$('leave').onclick=home;
$('share').onclick=async()=>{const u=location.origin+location.pathname;try{if(navigator.share)await navigator.share({title:'Ward round Ghana',url:u});else{await navigator.clipboard.writeText(u);$('share').textContent='Link copied';setTimeout(()=>$('share').textContent='Share',2000)}}catch(e){}};
$('team').onclick=()=>{if(!R||R.busy)return;quiet();const was=R.cov.includes('call'),em=R.c.em;if(em&&!was){R.cov.push('call');R.called=(Date.now()-R.t0)/1000|0}
 $('you').textContent='You called the team.';$('say').textContent=em?(was?'The team is already on the way. Keep asking the key questions.':'The nurse runs to get the doctor. Good call. Keep asking the key questions while help comes.'):'The nurse checks and says this patient is stable for now. Carry on with your history.';$('gloss').hidden=true;hint()};
$('logb').onclick=()=>{$('lines').innerHTML=R.log.length?R.log.map(l=>`<p class="me">Dr. Martha: ${esc(l.q)}</p><p>${esc(R.c.by?R.c.by.name:R.c.call)}: ${esc(l.a)}</p>`).join(''):'<p>Nothing yet. Say good morning.</p>';$('logd').showModal()};
let list=[],main=-1,warned=false;
const showList=()=>{$('dlist').innerHTML=list.map((d,i)=>`<div class="${i==main?'on':''}"><button type="button" data-i="${i}" role="radio" aria-checked="${i==main}">${esc(d)}${i==main?'<b>Most likely</b>':''}</button><button type="button" data-d="${i}" aria-label="Remove ${esc(d)}">Remove</button></div>`).join('');$('dmsg').textContent=!list.length?'Start with any disease that fits. You choose the final one after.':list.length<3?'Good. What else could it be?':main<0?'Now tap the one you think is most likely.':'Ready to submit.';$('whyb').hidden=main<0};
const addDx=()=>{const t=$('dx').value.trim();if(!t)return false;for(const x of t.split(/[,;\n]| or /i)){const n=x.trim().slice(0,80);if(n&&list.length<8&&!list.some(d=>d.toLowerCase()==n.toLowerCase()))list.push(n[0].toUpperCase()+n.slice(1))}$('dx').value='';warned=false;showList();return true};
$('dadd').onclick=async()=>{if(listening)await micStop(false);addDx();$('dx').focus()};$('dx').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();addDx()}};
$('dlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d!=null){const i=+b.dataset.d;list.splice(i,1);main=main==i?-1:main>i?main-1:main}else main=+b.dataset.i;showList()};
$('know').onclick=()=>{quiet();showList();$('dxd').showModal()};
$('dxf').onsubmit=async e=>{e.preventDefault();if(listening)await micStop(false);if($('dx').value.trim()){addDx();return}if(!list.length){$('dx').focus();return}if(main<0){$('dmsg').textContent='Tap the one you think is most likely.';return}
 if(list.length<3&&!warned){warned=true;$('dmsg').textContent='Your consultant will ask for at least three. Add another, or press Submit again.';return}
 const d=list[main],o=list.filter((x,i)=>i!=main),w=$('ddx').value.trim();$('dxd').close();$('ddx').value='';list=[];main=-1;warned=false;judge(d,o,w)};

/* ---------- case-note words and presenting ---------- */
function terms(S){const out=[],seen=new Set;for(const l of S.log)for(const s of l.a.split(/(?<=[.!?])\s+/)){if(/\b(no|not a|never)\b/i.test(s)&&!/not com|no more/i.test(s))continue;for(const[re,t]of VOC)if(!seen.has(t)&&re.test(s)){seen.add(t);out.push([s,t])}}
 return out.length?`<section><h2>In your notes, write</h2><div id="voc">${out.slice(0,8).map(([s,t])=>`<p><span>"${esc(s)}"</span><b>${esc(t)}</b></p>`).join('')}</div></section>`:''}
const PARTS=['Biodata','Presenting complaints with duration','History of presenting complaints','Past medical and surgical history','Drug and allergy history','Family history','Social history','Systemic inquiry','Summary','Working diagnosis and differentials'];
let PS;function present(S,dx,ddx){PS={S,dx,ddx};$('pname').textContent=S.c.name+', '+ageT(S.c);$('pres').value='';$('pout').innerHTML='';$('psend').disabled=false;$('presd').showModal()}
$('pf').onsubmit=async e=>{e.preventDefault();if(listening)await micStop(false);const t=$('pres').value.trim().slice(0,7000);if(!t){$('pres').focus();return}const{S,dx,ddx}=PS,c=S.c,out=$('pout'),me=PS;$('psend').disabled=true;out.innerHTML='<p id="pwait">Your consultant is listening...</p>';
 const own=()=>{const g={};S.log.forEach(l=>l.ids.forEach(i=>{const x=S.items.find(y=>y.id==i);if(x&&x.a)(g[x.step]??=[]).push(l.a)}));return'<p>The consultant could not comment this time. Check that you covered each part, in this order, using only what you were told:</p><ol>'+PARTS.map(p=>`<li>${p}</li>`).join('')+'</ol>'+Object.entries(g).map(([k,v])=>`<p><b>${esc(k)}:</b> ${esc([...new Set(v)].join(' '))}</p>`).join('')};
 if(!svc.sample){out.innerHTML=own();$('psend').disabled=false;return}
 const ab=new AbortController(),to=setTimeout(()=>ab.abort(),80000);
 try{const j=await svc.sample.json({kind:'present',id:c.id,log:slim(S.log),text:t},{cache:false,signal:ab.signal});
  if(PS!==me)return;const A=x=>Array.isArray(x)?x:[];out.innerHTML=`<p><b style="font-size:24px">${Math.max(0,Math.min(10,+j.score||0))} out of 10</b></p><p>${esc(j.good)}</p>${A(j.parts).map(p=>`<div class="it">${p.state=='good'?TICK:p.state=='missing'?CROSS:ASK}<div><p class="qq">${esc(p.part)}</p><p class="why">${esc(p.note)}</p></div></div>`).join('')}${A(j.invented).length?`<p class="bad"><b>You said things you were never told:</b> ${esc(A(j.invented).join('; '))}</p>`:''}${A(j.words).map(w=>`<p>"${esc(w.said)}" is better as <b>${esc(w.better)}</b></p>`).join('')}<details><summary>Hear how it could sound</summary><p>${esc(j.model)}</p></details>`}
 catch(e){if(PS===me)out.innerHTML=own()}finally{clearTimeout(to);$('psend').disabled=false}};

/* ---------- feedback ---------- */
async function judge(dx,others,why){const ddx=others.join('; ');quiet();const S=R,c=S.c,its=S.items,has=i=>S.cov.includes(i.id),secs=(Date.now()-S.t0)/1000|0;
 const hitD=(d,t)=>new RegExp(d[1],'i').test(t)||t.toLowerCase().includes(d[0].toLowerCase()),isOk=t=>c.ok.test(t);let v=isOk(dx)?'right':others.some(isOk)?'listed':c.near.test(dx)?'near':'no';
 const fits=others.filter(o=>isOk(o)||c.ddx.some(d=>hitD(d,o))),missD=c.ddx.filter(d=>![dx,...others].some(o=>hitD(d,o)));let dd=Math.min(100,fits.length*50);
 const keys=its.filter(i=>i.key),clues=its.filter(i=>i.key||!i.gen),wt=i=>i.key?3:1,cl=Math.round(100*clues.filter(has).reduce((a,i)=>a+wt(i),0)/clues.reduce((a,i)=>a+wt(i),0)),rout=its.filter(i=>i.gen),ro2=Math.round(100*rout.filter(has).length/rout.length);
 let man=null;const D=()=>({right:100,listed:60,near:50,no:0}[v]),total=()=>Math.round(man==null?(D()*.22+dd*.13+cl*.4+ro2*.25):(D()*.2+dd*.1+cl*.36+ro2*.24+man*20*.1));
 const steps=[...new Set(its.map(i=>i.step))],names={Meet:'Introduction',Story:'Complaint and HPC',Past:'Past medical and surgical',Medicines:'Drugs and allergies',Family:'Family history',Life:'Social history and NHIS',Women:'Menstrual history',Child:'Immunization and growth','Head to toe':'Systemic inquiry',Worries:'Ideas and concerns',Close:'Summary and thanks'};
 const missK=keys.filter(i=>!has(i)),missO=its.filter(i=>!i.key&&!has(i)),gotK=keys.filter(has);
 const it=(ic,q,w,b)=>`<div class="it">${ic}<div><p class="qq">${esc(q)}</p>${w?`<p class="why">${esc(w)}</p>`:''}${b?`<p class="bet">${esc(b)}</p>`:''}</div></div>`;
 const ddHtml=ai=>others.map(o=>{const d=c.ddx.find(d=>hitD(d,o)),a=ai?.[o.toLowerCase()];return isOk(o)?it(TICK,o,'This was the answer. The clues you collected should have moved it to the top.'):d?it(TICK,o,'Good to consider. '+d[2]):a?it(a.ok?TICK:CROSS,o,a.why):it(ASK,o,ai?'':'Not one of the usual ones for this story. Check it with your books.')}).join('')+(others.length?'':'<p>You gave only one disease. Examiners expect at least three.</p>')+(missD.length?`<details ${others.length<2?'open':''}><summary>Others you could have listed, and how the history separates them</summary>${missD.map(d=>it(ASK,d[0],d[2])).join('')}</details>`:'');
 const bars=()=>`<div id="big">${total()}<small>%</small></div>`+[['Diagnosis',D()],['Differentials',dd],['Finding clues',cl],['Exam routine',ro2],...(man==null?[]:[['Manner',man*20]])].map(([n,x])=>`<div class="m" style="--v:${x}%"><b><span>${n}</span><span>${x}%</span></b><i></i></div>`).join('');
 const head=()=>({right:'You found it',listed:'It was on your list',near:'Close, not complete',no:'Not this one'}[v]);
 $('room').hidden=true;const P=$('rep');P.hidden=false;P.scrollTop=0;
 P.innerHTML=`<div id="verd" class="${v}"><div class="wrap"><div><h1>${head()}</h1><p id="vt">${esc(c.name)} has <b>${esc(c.dx)}</b>. You said "${esc(dx)}".</p><p id="vw"></p></div><svg viewBox="${crop(c)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene(c,{uid:'v',thumb:1,mood:v=='right'&&!c.by?'relieved':undefined})}</svg></div></div>
 <div class="wrap"><div id="bars">${bars()}</div>
 <section><h2>Your questions</h2><div id="mine">${svc.sample&&S.log.length?'<p id="wait">Your examiner is going through each question...</p>':S.log.length?gotK.map(i=>it(TICK,i.q,i.why)).join('')||'<p>None of your questions reached a key clue this time.</p>':'<p>You named a disease without asking anything. Go back and talk to the patient first.</p>'}</div></section>
 ${missK.length?`<section><h2>What you should have asked</h2>${missK.map(i=>it(ASK,i.q,i.why,i.a?'They would have said: '+i.a:'')).join('')}</section>`:'<section><h2>You reached every key clue</h2></section>'}
 <section><h2>Your differentials</h2><div id="dds">${ddHtml()}</div></section>
 ${terms(S)}<section><h2>The exam routine</h2><div id="steps">${steps.map(s=>{const a=its.filter(i=>i.step==s),n=a.filter(has).length;return`<span class="${n==a.length?'y':n?'h':''}">${names[s]} ${n}/${a.length}</span>`}).join('')}</div>
 ${missO.length?`<details style="margin-top:14px"><summary>Smaller things you left out (${missO.length})</summary>${missO.map(i=>it(ASK,i.q,i.why)).join('')}</details>`:''}</section></div>
 <section id="fast"><div class="wrap"><h2>How a doctor gets there quickly</h2><ol>${keys.filter(i=>!i.gen).slice(0,5).map(i=>`<li><b>${esc(i.q)}</b> ${esc(i.why)}</li>`).join('')}</ol><p style="margin:12px 0 0"><b>Next step:</b> ${esc(c.next)}</p></div></section>
 <div class="wrap"><div id="end"><button class="pri" id="pre">Present to the consultant</button><button class="sec" id="again">Try this patient again</button><button class="sec" id="back">Choose another bed</button></div></div>`;
 $('pre').onclick=()=>present(S,dx,ddx);$('again').onclick=()=>enter(c);$('back').onclick=home;let saved=false;const store=()=>{if(saved)return;saved=true;save(c.id,total(),v=='right')};
 if(!svc.sample||!S.log.length){store();return}
 const ab=new AbortController(),to=setTimeout(()=>ab.abort(),70000);
 try{const j=await svc.sample.json({kind:'mark',id:c.id,log:slim(S.log),cov:S.cov,called:S.called||0,secs,dx,ddx,why},{signal:ab.signal});if(!P.contains($('mine')))throw 0;const here=$('mine')&&$('again')&&!P.hidden;
  if(v!='right'&&(j.verdict=='right'||v!='listed'&&['near','no'].includes(j.verdict)))v=j.verdict;const ai={};(Array.isArray(j.ddx)?j.ddx:[]).forEach(x=>{if(x?.name)ai[String(x.name).toLowerCase()]=x});dd=Math.min(100,others.filter(o=>fits.includes(o)||ai[o.toLowerCase()]?.ok===true).length*50);man=Math.max(0,Math.min(5,+j.manner||0));store();if(!here)return;
  $('verd').className=v;$('verd').querySelector('h1').textContent=head();$('vw').textContent=j.reason||'';$('bars').innerHTML=bars();$('dds').innerHTML=ddHtml(ai);
  const ql=n=>S.log[n-1]?.q,arr=a=>(Array.isArray(a)?a:[]).filter(x=>x&&ql(x.n));
  $('mine').innerHTML=arr(j.good).map(x=>it(TICK,'"'+ql(x.n)+'"',x.why)).join('')+arr(j.fix).map(x=>it(CROSS,'"'+ql(x.n)+'"',x.why,x.better?'Say instead: "'+String(x.better).replace(/^"|"$/g,'')+'"':'')).join('')+(j.tip?`<p class="bet" style="padding:12px 0;border-top:2px solid var(--line);margin:0;font-weight:600">For your next patient: ${esc(j.tip)}</p>`:'')||'<p>No comments this time.</p>'}
 catch(e){store();if($('wait'))$('mine').innerHTML='<p class="why">The examiner could not comment this time, so here are the key clues you reached.</p>'+gotK.map(i=>it(TICK,i.q,i.why)).join('')}finally{clearTimeout(to)}}

/* keep an unfinished conversation through a page update */
const hot=null;hot?.snapshot?.(()=>R&&!$('room').hidden?{id:R.c.id,log:R.log,cov:R.cov,called:R.called,ms:Date.now()-R.t0,used:R.used,q:$('q').value}:{});
const boot=d=>{beds();sws();const c=d?.id&&CASES.find(x=>x.id==d.id);if(c){enter(c,d);$('q').value=d.q||''}};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
