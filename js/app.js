"use strict";
const LEVEL=3,INTRO=[
  "Hey, creative problem-solvers! You've completed your journey in Design Thinking, exploring user research, ideation techniques, prototyping, and improving ideas through feedback.",
  "Now it's time to see how much you've progressed! You'll answer 18 multiple choice questions, so read each one carefully and choose the best option.",
  "Think critically and apply what you've learned. Stay attentive, trust what you've learned, and get those brain gears turning!"
],OUTRO=[
  "You've completed the End of Skill challenge, the final step in your learning journey! Along the way, you explored six exciting Design Thinking concepts, worked on engaging projects, and even completed a mega capstone project.",
  "Now it's time to take what you've learned into the real world. Remember, the best learning happens by doing, so keep practising, keep experimenting, and keep exploring!"
],SUBMIT="Use Back to review your answers. Choose Confirm submit to see your score. Once you submit, you can’t change your answers.";
/* Options are shuffled the same way every time (a fixed seed for each question). The right answer is then moved
   to the place CORRECT_AT gives it, so the right answers are spread evenly (6 first, 6 second, 6 third). */
function shuffle(list,seed){
  const a=list.slice();
  let x=(seed>>>0)||123456789;
  for(let i=a.length-1;i>0;i--){x=(1664525*x+1013904223)>>>0;const j=x%(i+1);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function arrangeOptions(q,i){
  const a=shuffle(q.options.map((text,original)=>({text,original})),(i+1)*997+q.question.length);
  const from=a.findIndex(o=>o.original===q.correct);
  [a[from],a[CORRECT_AT[i]]]=[a[CORRECT_AT[i]],a[from]];
  return a;
}

// A widget's index is its position on screen. Only the engine handles the original sheet index.
const BTN={switches:"Check",thumbs:"Check",padlock:"Check",ballot:"Check",bars:"Check",tabs:"Check",stairs:"Check",
  dropdown:"Check",drop:"Submit",stamp:"Submit",connect:"Submit",carousel:"Submit",swipe:"Submit",hold:"Submit",
  slider:"Submit",bin:"Confirm",pin:"Pin it",chat:"Send"};
const WIDGETS={
  pin:{title:"Tap a note to pin your answer"},
  drop:{title:"Drag your answer into the box or tap it",shape:"plain",slot:"Drop your answer here"},
  stairs:{title:"Tap a step to choose your answer"},
  carousel:{title:"Flip through all three cards, then choose one",use:"Choose this card",noun:"Card"},
  chat:{title:"Tap the reply you would send"},
  padlock:{title:"Tap a lock to open it"},
  tabs:{title:"Open the tab with your answer",opened:"Your choice"},
  slider:{title:"Slide the dial to your answer"},
  swipe:{title:"Swipe left for another card or right to choose",noun:"Card"},
  thumbs:{title:"Give one answer a thumbs up"},
  switches:{title:"Switch on the answer you choose"},
  dropdown:{title:"Open the menu and choose one answer",ph:"Select an answer",pick:"Your choice"},
  stamp:{title:"Drag the stamp onto your answer",mark:"PICK"},
  bars:{title:"Tap the bar for your answer to raise it"},
  bin:{title:"Drag your choice into the answer bin",ph:"Answer bin",done:"Answer saved"},
  ballot:{title:"Tick one box to vote for your answer"},
  hold:{title:"Hold your answer until the ring fills"},
  connect:{title:"Connect the plug to your answer"}
};
const widgets=list=>list.split(" ").map(k=>({k,...WIDGETS[k]}));
const commonCopy={
  start:"Start assessment",introSpeech:INTRO.join(" "),again:"You can change your answer",
  waiting:"Read the question",ready:"Choose one answer",points:"Points earned"
};

// In order: empathy, investigation, ideas, iterations, prototype and testing.
const GLYPHS=[
  '<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M12 14l-3.5-3.3C6 8 10 6 12 8.6 14 6 18 8 15.5 10.7Z" fill="currentColor" stroke-width="1"/>',
  '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10q0-3 3-3"/>',
  '<path d="M9 16c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8ZM9 19h6m-5 3h4m-2-6V9m-3-1 3 3 3-3"/>',
  '<path d="M3 10a9 9 0 0 1 15-5l3 3m0-6v6h-6M21 14a9 9 0 0 1-15 5l-3-3m0 6v-6h6"/>',
  '<path d="m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10M8 4.5l9 5"/>',
  '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="white"/><path d="m8 13 3 3 5-6"/>',
  '<rect x="2" y="3" width="20" height="15" rx="2"/><path d="M2 8h20M7 8v10m1 3h8m-4-3v3"/>',
  '<path d="M12 21V9M5 3q7 0 7 7-7 0-7-7ZM12 13q0-8 8-8 0 8-8 8ZM4 16h16M9 16l-4 5m10-5 4 5"/>'
];
function icon(i){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[i]}</svg>`;
}
function awards(symbol){
  return ["#8999b0","#3695db","#7755cd","#ef9a17"].map((colour,n)=>{
    const stars=Array.from({length:n+1},(_,j)=>`<path transform="translate(${100+(j-n/2)*34},156)" d="M0-14 4-5 14-4 7 3 9 13 0 8-9 13-7 3-14-4-4-5Z" fill="#ffe174" stroke-width="3"/>`).join("");
    return `<svg viewBox="0 0 200 200" aria-hidden="true" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round">
      <path d="M48 87 24 181l38-9 25 20 13-75 14 75 25-20 37 9-24-94Z" fill="${colour}"/>
      <circle cx="100" cy="78" r="71" fill="${colour}"/><circle cx="100" cy="78" r="55" fill="#fff8df"/>
      <g transform="translate(64 43) scale(3)" stroke-width="2" stroke-linecap="round" fill="none">${GLYPHS[symbol]}</g>
      <rect x="19" y="135" width="162" height="42" rx="13" fill="var(--bar)"/><g stroke="${colour}">${stars}</g></svg>`;
  });
}
function drawProg(){
  const got=QUESTIONS.filter((q,i)=>isAnswered(i)).length;
  prog.innerHTML=SECTIONS.map((sec,k)=>{
    const places=Array.from({length:SIZE[k]},(_,j)=>START[k]+j);
    const full=places.every(isAnswered);
    const dots=places.map(i=>`<i class="${isAnswered(i)?"on":""}${screen==="question"&&index===i?" now":""}"></i>`).join("");
    return `<div class="pg${full?" full":""}" style="--c:${sec.col};--n:${SIZE[k]}" title="${esc(sec.name)}"><span class="pi">${full?stamp(k,k,false):k+1}</span><span class="sg">${dots}</span></div>`;
  }).join("")+`<span class="pct">${Math.round(got/TOTAL*100)}%</span>`;
  prog.setAttribute("aria-valuenow",got);
}
function block(content,label){
  book.innerHTML=`<div class="blk">${content}</div>`;
  book.setAttribute("aria-label",label);
}
function paragraphs(lines){
  const [lead,...rest]=lines;
  const end=lead.indexOf("!")+1;
  return `<h1>${esc(lead.slice(0,end))}</h1>`+[lead.slice(end).trim(),...rest].map(line=>`<p>${esc(line)}</p>`).join("");
}
function introHTML(){
  return `<div class="sub">Design Thinking · Level ${LEVEL}</div>${listenBtn("introListen")}${paragraphs(INTRO)}`;
}
function endHTML(){
  return `<div class="sub">Design Thinking · Level ${LEVEL}</div>${paragraphs(OUTRO)}`;
}
function milestoneHTML(k,done){
  return `<div class="sub">${COPY.unit} ${k+1} of ${NSEC} · ${done} answers saved</div>
    <h1>${esc(SECTIONS[k].name)} complete!</h1><p>${esc(SECTIONS[k].gain)}</p>
    <div class="upcoming" style="--c:${SECTIONS[k+1].col}">${icon(SECTIONS[k+1].symbol)}<div><small>Up next</small>${esc(SECTIONS[k+1].name)}</div></div>`;
}
function confirmHTML(){
  return `<div class="sub">18 of 18 answers saved</div><h1>Ready to submit?</h1><p>${COPY.finished}</p><p>${SUBMIT}</p>`;
}
function resultRows(s){
  return SECTIONS.map((sec,k)=>{
    const {p,max}=s.ilm[k];
    return `<div class="summaryRow" style="--c:${sec.col}">${stamp(k,k,false)}<div><h3>${esc(sec.name)}</h3><div class="meter"><b style="width:${100*p/max}%"></b></div></div><strong>${p}/${max}</strong></div>`;
  }).join("");
}

const CORRECT_AT=[2,0,1,1,2,0,0,1,2,2,0,1,1,2,0,0,1,2];
const UI=widgets("switches slider pin thumbs carousel stamp tabs hold padlock ballot chat connect dropdown swipe bars stairs drop bin");
const SECTIONS=[
  ["Empathise","Persona","#6552cd","Your prototype now has a user. Meet Mira, a student who loves to run."],
  ["Define","Problem brief","#bd426c","The brief is ready. Mira needs a way to track her runs with her hands free."],
  ["Ideate","Ideas","#b85a11","Your idea board is ready with three ways to help Mira track her runs."],
  ["Iterate","Versions","#087b84","You’ve explored three versions of the design for Mira’s wristband."],
  ["Prototype","Wearable band","#295ecc","Your wearable prototype is ready. Now you can see how it performs."],
  ["Test","Test results","#14765a","The test results are in. Your prototype is ready to launch."]
].map(([name,short,col,gain],i)=>({name,short,col,gain,symbol:i,stage:name,topic:ILM_NAMES[i]}));
const REWARDS=["Design Intern","Junior Designer","Product Designer","Design Lead"];
const PRIZE=awards(4);
const COPY={...commonCopy,unit:"Stage",rewardLabel:"Design rank",finished:"Your prototype is complete. You’ve finished all six stages."};
const FIDELITY=["Sketch","Wireframe","Mock-up","Prototype","Launch-ready"];
function stamp(k,q,fresh){
  return `<span class="stamp${fresh?" fresh":""}" style="--c:${SECTIONS[k].col}">${icon(k)}</span>`;
}
function drawCover(final){drawBook(final?5:0,final?TOTAL:0,false);}
function drawResults(s){
  block(`<div class="studioResults"><small>Design Studio</small><h2>Stage scores</h2>${resultRows(s)}</div>`,
    SECTIONS.map((sec,k)=>`${sec.name}, ${s.ilm[k].p} of 20`).join(". "));
}

// The three parts of each module acquire colour and content one at a time.
function prototype(done,fresh){
  const part=(i,html,cls="")=>`<div class="part ${cls} ${i<done?"built":"wireframe"}${fresh&&i===done-1?" newPart":""}">${html}</div>`;
  const avatar=`<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#c4afff"/>
    <path d="M6 47Q1 5 30 5t24 42" fill="#31245d"/><path d="M11 53q19-25 38 0a30 30 0 0 1-38 0" fill="#6434c9"/>
    <path d="M14 26q10-1 18-12 3 8 14 12v4a16 16 0 0 1-32 0Z" fill="#d58c60"/>
    <path d="M23 28v2m14-2v2m-11 5q4 4 8 0" fill="none" stroke="#31245d" stroke-width="2.8" stroke-linecap="round"/></svg>`;
  const wearable=`<svg viewBox="0 0 70 80" aria-hidden="true" style="transform:rotate(16deg)">
    <rect x="20" width="30" height="80" rx="9" fill="#6995f9"/><rect x="10" y="14" width="50" height="52" rx="13" fill="#172756" stroke="#4c68a0" stroke-width="3"/>
    <circle cx="35" cy="39" r="16" stroke="#72edc0" fill="none" stroke-width="4" stroke-dasharray="80 22"/><path d="M18 39h10l5-9 5 18 4-9h10" fill="none" stroke="white" stroke-width="2"/></svg>`;
  const versions=[0,1,2].map(i=>`<svg viewBox="0 0 46 46" aria-hidden="true"><path d="M16 1h14v44H16Z" fill="#4fccc3"/>
    <rect x="8" y="9" width="30" height="28" rx="${3+i*5}" fill="#117e8a"/>
    <path d="${["M14 18h18m-18 6h15m-15 5h9","M15 21h16m-16 6h10","M13 23h5l4-8 4 15 3-7h4"][i]}" stroke="#fff" stroke-width="2.5" fill="none"/></svg>`);
  return `<div class="device">
    <div class="glass"><div class="system"><b>9:41</b><i></i><span>▮▮▮</span></div>
    <div class="brand"><svg viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#6253df"/><path d="M4 16h7l4-10 5 19 3-9h5" stroke="white" stroke-width="3" fill="none"/></svg>Stride <i>•••</i></div>
    <div class="module persona">${part(0,avatar,"picture")}<div>${part(1,"<b>Mira</b>","word")}${part(2,"Student · Runner","word")}</div></div>
    <div class="module brief">${part(3,"<b>Design brief</b>","word")}${part(4,"Track every run","word")}${part(5,"with hands free.","word")}</div>
    <div class="module ideas">${["Clip","Band","Ring"].map((x,i)=>part(6+i,x,"idea")).join("")}</div>
    <div class="module versions">${versions.map((x,i)=>part(9+i,x+"v"+(i+1),"version")).join("")}</div>
    <div class="module band">${part(12,wearable,"picture")}<div>${part(13,"<b>Stride Band</b>","word")}${part(14,"Lightweight fit","word")}</div></div>
    <div class="module tests">${["Fit","Ease","Feel"].map((x,i)=>part(i+15,`${x}<i style="--size:${[90,84,96][i]}%"></i>`,"metric")).join("")}</div>
    <div class="homeBar"></div></div>
    <svg class="pointer" viewBox="0 0 54 62" aria-hidden="true"><path d="m5 5 44 26-22 4-13 21Z" fill="#6951ee" stroke="white" stroke-width="5" stroke-linejoin="round"/></svg></div>`;
}
function drawBook(k,done,fresh){
  const step=done===TOTAL?4:Math.floor(done*4/TOTAL);
  const stages=SECTIONS.map((s,i)=>{
    const n=Math.min(3,Math.max(0,done-START[i]));
    return `<li style="--c:${s.col}" class="${k===i&&done<TOTAL?"active":""}">
      ${stamp(i,i,fresh&&n===3&&k===i)}<div>${s.name}<small>${s.short}</small></div>
      <span class="tally">${n===3?'<svg viewBox="0 0 24 24"><path d="m4 12 5 5L20 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>':n+"/3"}</span></li>`;
  }).join("");
  block(`<div class="blueprint">${prototype(done,fresh)}
    <div class="stages"><div class="fidelity"><small>Prototype fidelity</small><h2>${FIDELITY[step]}</h2>
      <div class="segments">${FIDELITY.map((x,i)=>`<i title="${x}" class="${i<=step?"lit":""}"></i>`).join("")}</div></div>
      <ol>${stages}</ol></div></div>`,
    `Stride phone prototype. ${FIDELITY[step]}. ${done} of 18 details built. ${SECTIONS[k].name}.`);
}

/* ================= Assessment engine (shared by Level 2 and Level 3) =================
   Needs from the theme part above: SECTIONS, UI, BTN, CORRECT_AT, REWARDS, PRIZE, COPY, stamp(), drawProg(),
   drawBook(), drawCover(), drawResults(), introHTML(), milestoneHTML(), confirmHTML(), endHTML(). */
const POINTS={"Recall/Understand":4,"Application":6,"HOTS":10};
const TOTAL=QUESTIONS.length;                              // 18
const NSEC=SECTIONS.length;                                // 6 sections of 3 questions
const SEC_OF=QUESTIONS.map(q=>q.ilm);
const SIZE=SECTIONS.map((_,k)=>SEC_OF.filter(x=>x===k).length);
const START=SIZE.map((_,k)=>SIZE.slice(0,k).reduce((a,b)=>a+b,0));
const READ_LONG=8000,READ_SHORT=5000,LONG_QUESTION=85;     // reading time before the options open
const isAnswered=i=>answers[i]!==null&&answers[i]!==undefined;

const $=id=>document.getElementById(id);
const stage=$("stage"),nextBtn=$("nextBtn"),backBtn=$("backBtn"),prog=$("prog"),book=$("book"),pad=$("pad");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let screen="intro",index=0,answers=[],order=[],sound=false,readTimer=null,moving=false;

const SPEAKER='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 15h8l9-8v26l-9-8H6Z" fill="currentColor"/><path d="M29 14q6 6 0 12M33 9q10 11 0 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const listenBtn=id=>`<button class="listen" id="${id}" type="button" aria-label="Read it aloud">${SPEAKER}Listen</button>`;

/* ---------- Screens ---------- */
function say(html){pad.className="pad";pad.innerHTML=`<div class="card say">${html}</div>`;}
function intro(){
  show("intro","",COPY.start);
  drawCover();
  say(introHTML());
  $("introListen").onclick=()=>playVO("intro",COPY.introSpeech);
}
function question(){
  const q=QUESTIONS[index],k=SEC_OF[index],u=UI[index];
  show("question","",BTN[u.k]||"Next");
  drawBook(k,index,false);
  const again=isAnswered(index);                       // coming back to a question already answered: no waiting
  pad.className="pad";
  pad.innerHTML=`<div class="card ask" style="--c:${SECTIONS[k].col}">
    <div class="meta"><span class="gate">${esc(SECTIONS[k].stage)}</span>${"speechSynthesis" in window||window.NARRATION?listenBtn("listen"):""}</div>
    <div class="qtext" id="qtext" tabindex="-1">${esc(q.question)}</div>
    <div class="status${again?" ready":""}" id="status"><i></i><span>${again?COPY.again:COPY.waiting}</span><div class="wait"><b id="wait"></b></div></div>
    <div class="inp k-${u.k}${again?"":" locked"}" id="inp" role="group" aria-labelledby="qtext"${again?"":" inert"}>${Inputs.html(CTX,u,order[index])}</div></div>`;
  const host=$("inp");
  host.querySelectorAll(".opt[data-i]:not(.drg)").forEach(b=>{b.onclick=()=>choose(+b.dataset.i);});
  Inputs.bind(CTX,host,u,order[index]);
  const w=$("wait");
  if(again){w.style.transform="scaleX(1)";refresh();}
  else{
    const time=q.question.length>LONG_QUESTION?READ_LONG:READ_SHORT;
    w.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:time,easing:"linear",fill:"forwards"});
    nextBtn.disabled=true;
    $("qtext").focus({preventScroll:true});
    readTimer=setTimeout(()=>{host.classList.remove("locked");host.inert=false;$("status").classList.add("ready");$("status").querySelector("span").textContent=COPY.ready;refresh();},time);
  }
  const l=$("listen");if(l)l.onclick=speak;
  autoVO("q"+(index+1));
}
function milestone(k){
  const done=START[k]+SIZE[k];
  show("milestone",`${SECTIONS[k].name} complete`,"Continue");
  drawBook(k,done,false);
  say(milestoneHTML(k,done));
  autoVO("m"+(k+1));
}
function confirmScreen(){
  show("confirm","Final submission","Confirm submit");
  drawBook(NSEC-1,TOTAL,false);
  say(confirmHTML());
  autoVO("submit");
}
function report(){
  const s=score();
  show("report","Result report","End");
  drawResults(s);
  pad.className="pad result";
  pad.innerHTML=`<h1>You scored ${s.pct.toFixed(1)}%</h1>
    <div class="card prize"><div class="award">${PRIZE[s.reward-1]}<div><strong>${REWARDS[s.reward-1]}</strong><span>${COPY.rewardLabel} ${s.reward} of 4</span></div></div>
      <div class="points"><strong>${s.points}/${s.max}</strong><span>${COPY.points}</span></div></div>
    <div class="card levels"><h2>Results by thinking level</h2>${levelBars(s)}</div>`;
  autoVO("r"+s.reward);
}
function end(){
  show("end","","");
  drawCover(true);
  say(endHTML());
  autoVO("end");
}

function fit(){                               // fixed 1920 x 1080 stage, scaled to fit the window
  const s=Math.min(innerWidth/1920,innerHeight/1080);
  stage.style.transform=`translate(-50%,-50%) scale(${s})`;
}
const SPK='<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>';
function setSound(on){
  sound=on;
  const b=$("soundBtn");
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+SPK+(on?'<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>':'<path d="M17 9l5 6M22 9l-5 6"/>')+'</svg>';
  b.setAttribute("aria-pressed",on);
  b.setAttribute("aria-label",on?"Sound on":"Sound off");
  const a=$("bgm");
  if(!on){stopVO();a.pause();return;}
  a.volume=.16;
  const p=a.play();
  if(p)p.catch(()=>{if(sound)setSound(false);});
}
function show(name,label,button){
  clearTimeout(readTimer);
  stopVO();
  screen=name;
  stage.dataset.screen=name;
  nextBtn.hidden=!button;
  nextBtn.textContent=button;
  nextBtn.disabled=false;
  backBtn.style.visibility=(name==="question"&&index>0)||name==="milestone"||name==="confirm"?"visible":"hidden";
  drawProg();
}
function start(){
  index=0;
  answers=QUESTIONS.map(()=>null);
  order=QUESTIONS.map(arrangeOptions);
  setSound(true);
  question();
}
/* What the widgets use to talk to this page. Places are the order the options are shown in. */
const CTX={
  multi:false,
  pick:i=>choose(i),
  sel:()=>order[index].map(o=>answers[index]===o.original),
  seq:()=>[],
  scale:()=>stage.getBoundingClientRect().width/1920
};
function choose(i){
  const host=$("inp");
  if(moving||screen!=="question"||!host||host.classList.contains("locked")||!order[index][i])return;
  answers[index]=order[index][i].original;
  if(["swipe","carousel"].includes(UI[index].k))host._cur=i;
  refresh();
}
// Shows the choice already made, tells the widget, and switches the green button on when there is an answer.
function refresh(){
  const host=$("inp");
  if(screen!=="question"||!host)return;
  const sel=CTX.sel();
  host.querySelectorAll(".opt[data-i]").forEach(b=>{const on=sel[+b.dataset.i];b.classList.toggle("selected",on);b.setAttribute("aria-checked",on);});
  Inputs.update(CTX,host,UI[index],order[index]);
  nextBtn.disabled=host.classList.contains("locked")||!isAnswered(index);
  drawProg();
}
/* ---------- Voice-over ----------
   Level 2 has recorded clips: vo/<clip id>.mp3 (made from narration.js). Level 3 has none; its Listen button uses the browser voice. */
let clip=null;const noClip={};
function browserSpeak(text){
  return; /* Level 3 has no voice-over */
  if(!("speechSynthesis" in window))return;
  const u=new SpeechSynthesisUtterance(text);
  u.lang="en-GB";u.rate=.92;
  speechSynthesis.speak(u);
}
function stopVO(){
  if(clip){clip.onended=clip.onerror=null;clip.pause();clip=null;}
  if("speechSynthesis" in window)speechSynthesis.cancel();
  $("bgm").volume=.16;
}
function playVO(id,fallback){
  stopVO();
  if(!window.NARRATION||noClip[id]){if(fallback)browserSpeak(fallback);return;}
  const a=clip=new Audio("vo/"+id+".mp3");
  const back=()=>{if(clip===a){clip=null;$("bgm").volume=.16;}};
  a.onended=back;
  a.onerror=()=>{noClip[id]=true;back();if(fallback)browserSpeak(fallback);};
  $("bgm").volume=.05;                                   // the music steps back while the voice talks
  const p=a.play();
  if(p&&p.catch)p.catch(back);
}
const autoVO=id=>{if(sound&&window.NARRATION&&NARRATION[id])playVO(id);};
const speak=()=>playVO("q"+(index+1),[QUESTIONS[index].question,...order[index].map((o,i)=>`${i+1}. ${o.text}`)].join(" "));
const isRight=(q,i)=>answers[i]===q.correct;
function score(){
  const level={},sec=SECTIONS.map(()=>({p:0,max:0}));
  Object.keys(POINTS).forEach(k=>{level[k]={p:0,max:0};});
  let points=0,correct=0,max=0;
  QUESTIONS.forEach((q,i)=>{
    const v=POINTS[q.thinking],k=SEC_OF[i];
    max+=v;level[q.thinking].max+=v;sec[k].max+=v;
    if(!isRight(q,i))return;
    points+=v;correct++;level[q.thinking].p+=v;sec[k].p+=v;
  });
  const pct=Math.round(points/max*1000)/10;
  return {level,ilm:sec,points,correct,max,pct,reward:pct>=85?4:pct>=70?3:pct>=50?2:1};
}
function levelBars(s){
  return Object.entries(s.level).map(([k,v])=>
    `<div class="bar"><span>${esc(k)}</span><em>${v.p}/${v.max}</em><i><b style="width:${v.max?v.p/v.max*100:0}%"></b></i></div>`).join("");
}
function next(){
  if(moving||nextBtn.disabled||nextBtn.hidden)return;
  if(screen==="intro")start();
  else if(screen==="question"){
    const i=index,k=SEC_OF[i];
    glide(k,i+1,()=>{
      index=i+1;
      if(index>=TOTAL)confirmScreen();               // the last section goes straight to the submit page
      else if(SEC_OF[index]!==k)milestone(k);else question();
    });
  }
  else if(screen==="milestone"){question();}
  else if(screen==="confirm"){$("bgm").pause();report();}     // the music stops, the voice stays on for the result
  else if(screen==="report"){end();$("helpBtn").disabled=true;}
}
// Back goes to the question before; the answer is still there and can be changed until you submit.
function back(){
  if(moving)return;
  if(screen==="question"&&index>0){index--;question();}
  else if(screen==="milestone"){index--;question();}
  else if(screen==="confirm"){index=TOTAL-1;question();}
}
/* After each answer the progress block grows in beside the question and the question shrinks.
   When the next question comes, it slides out again and the question fills the screen. These always play. */
const EASE="cubic-bezier(.25,.9,.3,1)";
const slideIn=el=>{if(el.animate)el.animate([{transform:"translateX(40px)",opacity:.2},{transform:"none",opacity:1}],{duration:500,easing:EASE});};
function glide(k,done,go){
  if(!pad.animate){go();return;}
  moving=true;nextBtn.disabled=true;backBtn.disabled=true;
  stopVO();
  $("inp").inert=true;
  $("status").querySelector("span").textContent="Answer saved";
  drawBook(k,done,true);
  book.querySelectorAll(".stamp.fresh").forEach(e=>{e.style.animationDelay=".7s";});
  stage.classList.add("with-block");
  setTimeout(()=>{
    stage.classList.remove("with-block");
    backBtn.disabled=false;moving=false;
    go();slideIn(pad);
  },2400);
}
const dialogOpen=()=>document.querySelector(".overlay:not([hidden])");
const HAND='<svg class="hand" id="hand" viewBox="0 0 64 76" aria-hidden="true"><path d="M17 46V10a7 7 0 0 1 14 0v24c0-4 3-6 6-6s6 2 6 6c0-3 3-5 6-5s6 2 6 5c0-2 3-4 5-4s5 2 5 5v14c0 12-8 22-22 22h-4c-8 0-12-4-16-10L8 52c-2-3 0-7 4-7 3 0 5 2 5 4Z" fill="#fff" stroke="#14213d" stroke-width="4" stroke-linejoin="round"/><path d="M31 34v10M43 34v8M55 35v8" stroke="#14213d" stroke-width="3" stroke-linecap="round" fill="none"/></svg>';
/* The hint: a hand shows what to do on this question. It taps, drags or holds, and says it in one line. */
const HINT={
  drop:{from:".chip",to:"#slot",t:"Drag an answer into the box. Tapping it works too."},
  bin:{from:".bcard",to:"#bin",t:"Drag your answer into the bin."},
  stamp:{from:"#rub",to:".paper",t:"Drag the stamp onto your answer."},
  connect:{from:"#plug",to:".tgt",t:"Drag the plug to your answer."},
  slider:{from:"#knob",move:[330,0],t:"Slide the dial to your answer."},
  swipe:{from:"#tc",move:[360,0],t:"Swipe the card right to choose it, or tap Choose."},
  hold:{from:".holdc",hold:true,t:"Press and hold your answer until the ring fills."},
  carousel:{from:"#cr",t:"Tap the arrows to flip, then press the choose button."},
  dropdown:{from:"#ddf",t:"Tap the menu, then tap your answer."},
  switches:{t:"Tap a switch to turn it on."},thumbs:{t:"Tap the thumbs up on your answer."},
  traffic:{from:".lamp",t:"Switch on the lamp beside your answer."},padlock:{t:"Tap the lock you want to open."},
  ballot:{t:"Tap a box to tick it."},balloons:{t:"Tap the balloon you choose."},bars:{t:"Tap a bar to raise it."},
  tabs:{t:"Tap the tab you want to open."},pin:{t:"Tap a note to pin it."},sheet:{t:"Tap the action you choose."},
  chat:{t:"Tap a reply to send it."},stairs:{t:"Tap the step you choose."},notify:{t:"Tap the notification you choose."}
};
let handAnims=[];
function help(open){
  const ov=$("overlay");
  handAnims.forEach(a=>a.cancel());handAnims=[];
  if(open&&moving)return;
  ov.hidden=!open;
  if(!open){ov.innerHTML="";$("helpBtn").focus();return;}
  const host=$("inp"),onQ=screen==="question"&&host,spec=onQ?(HINT[UI[index].k]||{}):{};
  const A=(onQ&&host.querySelector(spec.from||".opt"))||nextBtn;
  const B=onQ&&spec.to?host.querySelector(spec.to):null;
  const text=onQ?spec.t||"Tap your answer.":(screen==="intro"?"Press the green button to begin.":"Press the green button to carry on.");
  ov.innerHTML='<div class="hbub">'+text+'<small>Tap anywhere to close</small></div><i class="rip" id="rip"></i>'+HAND;
  const s=CTX.scale(),st=stage.getBoundingClientRect();
  const pt=el=>{const r=el.getBoundingClientRect();return [(r.left+r.width/2-st.left)/s,(r.top+r.height/2-st.top)/s];};
  const [ax,ay]=pt(A);
  let [bx,by]=B?pt(B):spec.move?[ax+spec.move[0],ay+spec.move[1]]:[ax,ay];
  const hand=$("hand"),rip=$("rip"),TX=41,TY=5;
  const at=(x,y,k)=>"translate("+(x-TX)+"px,"+(y-TY)+"px) scale("+(k||1)+")";
  rip.style.left=ax+"px";rip.style.top=ay+"px";
  if(!hand.animate){hand.style.transform=at(ax,ay);return;}
  const drag=B||spec.move;
  const frames=drag
    ?[{transform:at(ax+90,ay+110),opacity:0,offset:0},{transform:at(ax,ay),opacity:1,offset:.2},{transform:at(ax,ay,.88),opacity:1,offset:.28},{transform:at(bx,by,.88),opacity:1,offset:.7},{transform:at(bx,by),opacity:1,offset:.78},{transform:at(bx,by),opacity:0,offset:1}]
    :spec.hold
    ?[{transform:at(ax+90,ay+110),opacity:0,offset:0},{transform:at(ax,ay),opacity:1,offset:.2},{transform:at(ax,ay,.88),opacity:1,offset:.26},{transform:at(ax,ay,.88),opacity:1,offset:.8},{transform:at(ax,ay),opacity:1,offset:.86},{transform:at(ax,ay),opacity:0,offset:1}]
    :[{transform:at(ax+90,ay+110),opacity:0,offset:0},{transform:at(ax,ay),opacity:1,offset:.35},{transform:at(ax,ay,.86),opacity:1,offset:.5},{transform:at(ax,ay),opacity:1,offset:.65},{transform:at(ax,ay),opacity:0,offset:1}];
  const dur=drag?3200:spec.hold?3000:2000;
  handAnims.push(hand.animate(frames,{duration:dur,iterations:Infinity,easing:"ease-in-out"}));
  if(!drag)handAnims.push(rip.animate([{transform:"scale(.3)",opacity:0,offset:0},{transform:"scale(.3)",opacity:.9,offset:spec.hold?.26:.5},{transform:"scale(1.7)",opacity:0,offset:spec.hold?.8:.85},{transform:"scale(1.7)",opacity:0,offset:1}],{duration:dur,iterations:Infinity}));
}
function askRestart(open){
  if(open&&moving)return;
  $("overlayRestart").hidden=!open;
  (open?$("restartNo"):$("restartBtn")).focus();
}
function restart(){
  askRestart(false);
  clearTimeout(readTimer);
  stage.classList.remove("with-block");
  index=0;answers=[];order=[];
  $("helpBtn").disabled=false;
  setSound(false);
  intro();
}
nextBtn.onclick=next;
backBtn.onclick=back;
$("helpBtn").onclick=()=>help(true);
$("overlay").onclick=()=>help(false);
$("soundBtn").onclick=()=>setSound(!sound);
$("restartBtn").onclick=()=>askRestart(true);
$("restartNo").onclick=()=>askRestart(false);
$("restartYes").onclick=restart;
addEventListener("keydown",e=>{
  if(dialogOpen()){
    if(e.key==="Escape"){if(!$("overlay").hidden)help(false);else askRestart(false);}
    if(e.key==="Tab"){
      e.preventDefault();
      if(!$("overlayRestart").hidden)(document.activeElement===$("restartYes")?$("restartNo"):$("restartYes")).focus();
    }
    return;
  }
  const pick={1:0,2:1,3:2}[e.key];
  if(pick!==undefined&&!e.ctrlKey&&!e.metaKey&&!e.altKey)choose(pick);
  else if(e.key==="Enter"&&!e.repeat&&!(e.target.closest&&e.target.closest("button"))){e.preventDefault();next();}
});
addEventListener("resize",fit);
fit();
setSound(false);
intro();
