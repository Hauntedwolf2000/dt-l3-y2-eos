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
const PROJECT="Move Lab", MISSION="Build a classroom game that everyone can join, from the first move to the final playtest.";
const SECTIONS=[
  ["Player insights","Empathise","#6552cd",0,"You connected a player’s goals, actions and needs to moments in a game."],
  ["Game board","Define","#bd426c",1,"You marked a playtest, added a shared turn and gave trailing players a chance."],
  ["Game controller","Ideate","#b85a11",2,"You adapted a buzzer, changed its grip and protected its edges."],
  ["Play space","Iterate","#087b84",3,"You arranged an accessible classroom and revised the water station."],
  ["Wrist controller","Prototype","#295ecc",4,"You designed a wearable with a lighter build and a usable control."],
  ["Test lab","Test","#14765a",5,"You combined a survey, a split test and observations."]
].map(([name,stage,col,symbol,gain],i)=>({name,stage,col,symbol,gain,topic:ILM_NAMES[i],short:name}));
const REWARDS=["Design Intern","Junior Designer","Product Designer","Design Lead"];
const PRIZE=awards(4);
const COPY={...commonCopy,unit:"Stage",rewardLabel:"Design rank",finished:"Your game kit is complete. Review your six designs before submitting."};
function stamp(k,q,fresh){
  return `<span class="stamp${fresh?" fresh":""}" style="--c:${SECTIONS[k].col}">${icon(k)}</span>`;
}
function drawResults(s){
  block(`<div class="studioResults"><small>Design Studio</small><h2>Stage scores</h2>${resultRows(s)}</div>`,
    SECTIONS.map((sec,k)=>`${sec.name}, ${s.ilm[k].p} of 20`).join(". "));
}


const PIECES=[
  ["Player gain",0,"“I want to belong.”","Pin Mira’s goal to the moment where you want her to feel included.","Setup|First move|Scoring","Let everyone choose a role together.|Let teammates make the first move together.|Celebrate each player’s contribution."],
  ["Say and do",1,"“I like a challenge.” Mira lets others take her turns.","Place the observation where you would investigate that gap.","Setup|First move|Scoring","Check whether the rules look intimidating.|Observe what Mira does just before she passes.|Ask how Mira feels about losing points."],
  ["Priority pin",2,"Some players want speed. Others want time to think.","Pick a moment to address both needs. Your plan changes with the pin.","Setup|First move|Scoring","Offer a practice round before timed play.|Let players signal when they are ready.|Reward teamwork as well as speed."],
  ["Playtest flag",13,"A player pauses for a long time on one turn.","Mark a space to watch during the next playtest. Try a round to see where it falls."],
  ["Group move",14,"Players lose interest while waiting.","Place a space where everyone moves together. Try the round again."],
  ["Catch-up boost",15,"The same player keeps pulling ahead.","Put a boost on the track for the player behind. Test where it changes the gap."],
  ["SCAMPER add-on",2,"Combine a game buzzer with a second function.","Fit an add-on to the controller. Watch the prototype change.","Light cue|Turn timer|Sound cue","A light can signal a turn in a noisy room.|A timer tells players how long they have.|A chime signals a turn without looking down."],
  ["Grip",11,"“It works, but my fingers keep slipping.”","Adapt the grip so the buzzer is easier to use during a fast round.","Side pads|Finger ribs|Wrist loop","Soft sides give fingers a wider contact area.|Raised ribs give fingers a place to rest.|A loop helps hold the buzzer between turns."],
  ["Safety guard",12,"Players knock the hard edges against their hands.","Fit a soft guard to remove the exposed edge before another trial.","Soft rim|Foam shell|Rubber case","A rounded rim cushions the outer edge.|A padded shell covers the hard housing.|A rubber case wraps around the controller."],
  ["Visual signal",6,"Players at the back miss the spoken turn cue.","Add a visual signal in your classroom. Keep space for movement."],
  ["Lid prototype",4,"“Our water bottles leak when we move between rounds.”","Fit a new lid at the refill station. Try tipping the prototype and check the seal.","Flip cap|Twist seal|Push lock","Test the hinge after repeated opening.|Check that players can tighten the seal.|Check that the lock clicks before carrying."],
  ["Team seating",14,"Players need room to move their arms and see the signal.","Arrange the seats along the aisle. Try moving the signal to improve the view."],
  ["Light strap",11,"Players wear the turn buzzer for a whole lesson.","Choose a strap design to try for long, active sessions.","Woven loop|Air holes|Split strap","A woven band flexes around the wrist.|Holes in the strap remove some material.|Two slim strips replace one thick strap."],
  ["Case material",4,"“These look the same, but one feels lighter.”","Keep the case shape. Change the material and compare the sample weights.","Resin|Aluminium|Nylon","Try the resin shell during a long game.|Ask players how the metal sample feels.|Try a lightweight nylon shell for a full round."],
  ["Main control",16,"Shrinking the buzzer made it hard to press.","Place a large control where a moving player can reach it.","Left edge|Front face|Right edge","Try reaching across with the opposite hand.|A large front pad takes some display space.|Check reach with both left- and right-handed players."],
  ["Survey invite",5,"Before launch, collect feedback from many players.","Choose a group for your survey and inspect the example responses.","New players|Returning players|Mixed group","Find out how easily newcomers can join.|Ask experienced players about repeat use.|Compare first impressions with repeat use."],
  ["A/B test",6,"Can more players find the sign-up button?","Pick one change for version B. Compare clicks from two equal groups.","Label|Colour|Size","Only the words change in this trial.|Only the button colour changes.|Only the target size changes."],
  ["Observation",1,"Clicks tell you what happened. What might explain it?","Add a second kind of evidence to the numbers and plan the next revision.","Watch a player|Ask for reasons|Check touch errors","Observe where a player looks before signing up.|Ask players what they expect the button to do.|Compare missed taps with the click counts."]
];

// Draw each learner's actual work at the same scale in the editor, gallery and saved portfolio.
const work=Array(18).fill(null);
const parts=PIECES.map(([name,symbol,brief,action,labels="",tips=""])=>({
  name,symbol,brief,action,labels:labels.split("|"),tips:tips.split("|")
}));
const pen="#222549",muted="#586585",mint="#54dbc0",gold="#ffca4b",peach="#ff856c",lilac="#af9cf7";
GLYPHS.push(
  '<rect x="3" y="6" width="18" height="14" rx="4"/><path d="M12 6V2h3M8 11v2m8-2v2m-6 3h4M1 11v5m22-5v5"/>',
  '<path d="M2 5h10a3 3 0 0 1 0 6H8a4 4 0 0 0 0 8h14m-4-4 4 4-4 4"/><circle cx="3" cy="5" r="2"/>',
  '<path d="m2 3 20 5-7 13-4-7-8 3 4-7ZM7 10l15-2-11 6M7 10l4 4"/>',
  '<path d="M4 10q0-8 8-8t8 8M3 9h18v12H3ZM9 9v3m6-3v3"/>',
  '<path d="M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 12l3 3 5-6"/>',
  '<path d="M5 22V3q4-2 8 0t7 0v10q-3 2-7 0t-8 0"/>',
  '<circle cx="8" cy="7" r="4"/><path d="M1 21v-2q0-6 7-6t7 6v2Zm15-18q7 4 0 8m2 3q5 0 5 7h-4"/>',
  '<path d="M3 12 12 3l9 9m-18 8 9-9 9 9"/>',
  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>'
);
const box=(x,y,w,h,fill="#fff",r=18,line="none",sw=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${line}" stroke-width="${sw}"/>`;
const dot=(x,y,r,fill,line="none",sw=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${line}" stroke-width="${sw}"/>`;
const pathD=(d,col=pen,w=4,fill="none",extra="")=>`<path d="${d}" stroke="${col}" stroke-width="${w}" fill="${fill}" ${extra}/>`;
const tx=(x,y,t,size=26,col=pen,anchor="middle",weight=800)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${col}" text-anchor="${anchor}" font-weight="${weight}">${esc(t)}</text>`;
const glyph=(i,x,y,s,col=pen)=>`<g transform="translate(${x-s/2} ${y-s/2}) scale(${s/24})" color="${col}" fill="none" stroke="currentColor" stroke-width="1.9">${GLYPHS[i]}</g>`;
const group=(x,y,html,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${html}</g>`;
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const flat=(x,y,w,h,fill="#fff",r=18)=>box(x,y+6,w,h,"#25265022",r)+box(x,y,w,h,fill,r,pen,3);
const accent=i=>[gold,mint,lilac][i%3];
function choiceLabel(i,v){
  if(v==null)return "Unplaced";
  if(parts[i].labels.length>1)return parts[i].labels[v];
  if(LEVEL===3&&i>=3&&i<6)return "Space "+(v+1);
  return ["Front left","Front centre","Front right","Back left","Back centre","Back right"][v];
}
function describe(i,v){
  if(v==null)return parts[i].action;
  if(parts[i].tips[v])return parts[i].tips[v];
  if(LEVEL===3&&i>=3&&i<6)return ["Watch how players interpret this space.","Both players advance one extra space here.","The player behind catches up with the leader here."][i-3]+" Try a round to see it in action.";
  const other=LEVEL===2?(i===6?8:6):(i===9?11:9);
  if(work[other]!=null){
    const d=Math.abs(v%3-work[other]%3);
    if(LEVEL===3)return d===0?"The signal and seats line up. Check that everyone can see the cue.":"Check the view from the seats. Try moving the display closer.";
    return d===0?"The tables share a stopping point. Could a queue form here?":"The stops are spread out along the aisle. Follow the route between them.";
  }
  return "The aisle stays clear here. Try another position and compare the view.";
}
function placed(i,html,enable=true){
  return enable?`<g data-piece="${i}" class="mounted" aria-label="${esc(parts[i].name)}">${html}</g>`:html;
}
function target(i,v,x,y,w,h,label,content="",r=20){
  const on=work[i]===v,c=SECTIONS[Math.floor(i/3)].col;
  return `<g class="destination${on?" chosen":""}" role="button" tabindex="0" data-target="${v}" ${on?'data-piece="'+i+'"':""} aria-pressed="${on}" aria-label="${esc(label)}">
    <rect class="hit" x="${x}" y="${y}" rx="${r}" width="${w}" height="${h}" stroke="${on?pen:c}" fill="${on?accent(i):"#ffffffef"}" stroke-width="${on?5:3}" stroke-dasharray="${on?"none":"10 7"}"/>
    ${content||tx(x+w/2,y+h/2+9,label,27)}
    ${on?dot(x+w-8,y+7,19,pen)+pathD(`M${x+w-17} ${y+7}l6 6 12-13`,"white",4):""}
  </g>`;
}
function variants(a,render=null){
  if(a<0)return "";
  return many(3,j=>{
    const x=30+j*388,t=parts[a].labels[j];
    return target(a,j,x,474,362,102,t,(render?render(j,x+57,525):glyph(parts[a].symbol,x+56,525,47))+tx(x+212,535,t,t.length>14?24:t.length>12?26:29));
  });
}
function legend(k,y=512){
  return many(3,j=>{
    const i=k*3+j,x=23+j*390;
    return box(x,y,370,72,"#ffffffdf",18)+dot(x+37,y+36,26,accent(i))+glyph(parts[i].symbol,x+37,y+36,32)+tx(x+78,y+44,choiceLabel(i,work[i]),25,pen,"start");
  });
}
function art(k,a=-1){
  const junior=LEVEL===2;
  const sheet=(junior?[voices,brief,hall,website,kit,whyTree]:[voices,trackGame,controller,classroom,watch,testLab])[k];
  return `<svg class="drawing" viewBox="0 0 1200 600" xmlns="http://www.w3.org/2000/svg" font-family="Nunito,Arial,sans-serif" stroke-linejoin="round" stroke-linecap="round" role="${a<0?"img":"group"}" aria-label="${esc(SECTIONS[k].name)}">
    ${box(0,0,1200,600,junior?"#fff7df":"#eef1ff",24)}
    ${sheet(a)}</svg>`;
}
function portrait(x,y){
  return group(x,y,dot(0,0,61,"#a4eee1")+pathD("M-40 25Q-56-53 0-50Q55-52 44 25Z",pen,4,pen)+
    pathD("M-45 40Q0-2 45 40Q0 80-45 40",pen,3,lilac)+dot(0,0,33,"#e59964",pen)+
    pathD("M-32 -9Q-8-8 1-28Q14-13 34-11Q29-44-8-41Z",pen,4,pen)+
    pathD("M-13 0v5M13 0v5M-7 14q7 7 14 0",pen,4));
}
function voices(a){
  const junior=LEVEL===2;
  const rows=junior?["“I’m shy about joining in.”","“What do I do first?”","Many wait for help."]:["“I want to belong.”","Likes a challenge, passes","Speed vs thinking time"];
  const heads=parts[0].labels;
  let svg=box(24,21,1152,143,"white",25)+portrait(107,91)+tx(192,80,junior?"Anya’s first fair":"Mira’s first game",38,pen,"start")+
    tx(192,123,junior?"How can we help visitors get started?":"How can every player feel included?",29,muted,"start",600);
  svg+=pathD("M400 213H1040","#9fabc3",4);
  return svg+many(3,j=>{
    const x=294+j*295;
    return box(x,184,275,61,"#fff",30)+glyph((junior?[0,6,8]:[4,13,15])[j],x+37,214,35)+tx(x+158,224,heads[j],26);
  })+many(3,j=>{
    const y=272+j*104;
    return glyph(parts[j].symbol,53,y+40,43)+tx(89,y+49,parts[j].name,25,pen,"start")+
      many(3,v=>{
        const x=294+v*295;
        const note=tx(x+137,y+48,rows[j],rows[j].length>21?20:23);
        if(a===j)return target(a,v,x,y,275,82,heads[v],work[j]===v?note:glyph(16,x+137,y+41,33,"#7784a7"));
        if(work[j]===v)return placed(j,flat(x,y,275,82,accent(j),12)+note,a>=0);
        return box(x,y,275,82,"#ffffff99",15,"#cdd1dd",2);
      });
  });
}
function brief(a){
  let s=flat(38,28,1124,387,"#fffefa",24)+box(65,50,520,72,"#d6f4ec")+box(607,50,525,72,"#e5e4ff")+
    tx(325,95,"Who   ·   First-time makers",30)+tx(870,95,"Where   ·   Kit counter",30);
  const data=[
    ["Visitors can’t read the labels.","The parts are all mixed up.","One helper serves everyone."],
    ["It takes too long to choose a kit.","It takes too long to collect parts.","Makers wait too long for advice."],
    ["Enlarge labels and time five visits.","Sort parts and time collection.","Pair helpers and count the queue."]
  ];
  return s+many(3,j=>{
    const i=j+3,y=148+j*84,v=work[i];
    return placed(i,box(72,y,194,66,accent(i),14)+tx(169,y+44,["Why","What","How"][j],30)+
      (v==null?pathD(`M300 ${y+40}h780`,"#c5c9d8",3,"none",'stroke-dasharray="12 10"')+tx(309,y+29,["Possible reason","Problem to tackle","Experiment"][j],23,muted,"start"):
      tx(299,y+46,data[j][v],32,pen,"start")),v!=null&&a>=0);
  })+(a<0?legend(1):variants(a));
}
function tableItem(i,x,y){
  const row=parts[i],base=flat(-133,-68,266,136,accent(i),20);
  let picture=glyph(row.symbol,0,-15,58);
  if(i===11&&LEVEL===3)picture=many(3,z=>box(-89+65*z,-39,48,44,"white",9,pen)+box(-92+65*z,-5,54,14,peach,6,pen));
  if(i===6&&LEVEL===2)picture=box(-49,-44,98,56,"white",20,pen)+box(-38,-33,76,33,pen,12)+dot(-17,-18,6,mint)+dot(17,-18,6,mint)+pathD("M0-44V-57")+dot(0,-58,6,peach,pen);
  if(i===9&&LEVEL===3)picture=box(-60,-50,120,68,pen,10)+pathD("M-39-12h20l9-19 19 35 12-16h20",mint,6);
  return group(x,y,base+picture+tx(0,51,row.name,25));
}
function floor(a,studio=false,web=false){
  const ids=studio?[9,11]:(web||work[11]!=null)?[6,8,11]:[6,8];
  const route=studio?0:work[7];
  const line=route===1?"M412 579V300H1165":route===2?"M1165 300H35":"M35 300H1165";
  let html=box(28,26,1144,548,"#e4f4ef",30,pen,6)+
    many(18,j=>pathD(`M${65+63*j} 36v526`,"#badbd3",1.3))+many(9,j=>pathD(`M38 ${60+60*j}h1124`,"#badbd3",1.3))+
    box(15,242,1170,116,route==null?"#fffdf7":"#fff1b9",16);
  if(route!=null){
    html+=pathD(line,"#137c70",9,"none",'stroke-dasharray="17 16" class="routeLine"')+
      many(4,j=>pathD(`M${224+254*j} 279l${route===2?-22:22} 21 ${route===2?22:-22} 21`,"#137c70",8));
    if(route===1)html+=box(32,264,352,72,"#fff1b9",8)+tx(195,310,"Main aisle",28);
    const door=(x,y,label)=>box(x-72,y-33,144,66,pen,17)+tx(x,y+10,label,28,"white");
    html+=door(route===1?412:route===2?1100:100,route===1?553:300,"IN")+door(route===2?100:1100,300,"OUT");
  }else html+=tx(600,310,"Main aisle",32,muted);
  return html+many(6,j=>{
    const x=226+(j%3)*374,y=j<3?135:457;
    const id=ids.find(i=>work[i]===j);

    if(id!=null){
      const table=tableItem(id,x,y);
      const piece=placed(id,table,a>=0&&(studio||(web?id===11:id!==11)));
      if(a===id)return target(a,j,x-147,y-81,294,162,choiceLabel(a,j),table);
      return piece;
    }
    if(ids.includes(a))return target(a,j,x-137,y-68,274,136,choiceLabel(a,j),glyph(16,x,y,48,"#667e9b"));
    return box(x-131,y-66,262,132,"#ffffff66",16,"#9cbfbc",3);
  })+(a===7?[[28,255],[304,506],[960,255]].map(([x,y],v)=>target(a,v,x,y,217,72,choiceLabel(a,v),tx(x+108,y+45,["From left","From below","From right"][v],25))).join(""):"");
}
function hall(a){return floor(a);}

function website(a){
  const nav=work[9],link=work[10],editingMap=a===11;
  let s=flat(40,18,1120,editingMap?552:427,"#fff",24)+box(52,29,1096,54,"#e7e5fc",13)+
    many(3,j=>dot(82+31*j,56,10,[peach,gold,mint][j]))+tx(600,65,"maker.fair / hall-map",25,pen);
  const pages=["Welcome","Projects","Kit guide"];
  const row=(j,x,y,w)=>box(x,y,w,56,link===j?gold:"#e6e7fb",13)+tx(x+w/2,y+37,pages[j]+(link===j?"  ↗":""),25);
  if(nav!=null){
    s+=placed(9,many(3,j=>row(j,nav===1?67:90+j*345,nav===1?121+j*92:nav===2?(editingMap?496:370):96,nav===1?215:316)),a>=0);
  }
  const left=nav===1?299:84,top=nav===0?162:94,scale=editingMap?.54:.39;
  const map=group(left,top,floor(a,false,true),scale);
  const xx=left+1200*scale+16;
  s+=map+glyph(9,xx+85,top+47,68)+tx(xx+85,top+112,"Hall map",30);
  if(link!=null)s+=placed(10,box(xx-12,top+135,193,82,"#d7f6e9",16)+tx(xx+85,top+166,"Link from",21)+tx(xx+85,top+200,pages[link],25),a>=0);
  if(a===9)return s+variants(a,(v,x,y)=>box(x-32,y-24,64,48,"white",5,pen)+box(x-27,v===2?y+10:y-18,v===1?11:54,v===1?36:9,lilac,3));
  if(a===10)return s+variants(a);
  return s+(a<0?legend(3):"");
}
function kit(a){
  const [test,handle,clasp]=work.slice(12,15);
  let s=box(306,368,625,54,"#e9d8ba",50)+pathD("M379 150 530 62H900L773 150Z",pen,5,"#ffdc87")+
    pathD("M773 150 900 62V313L773 405Z",pen,5,"#bc7f4f")+
    box(379,150,394,255,"#f5bf75",6,pen,5)+box(372,143,408,77,"#ffde94",8,pen,5)+
    pathD("M780 143 908 58V137L780 220Z",pen,5,"#dfa365")+
    box(415,263,176,104,"#fffbec",13,pen)+glyph(10,503,314,75,"#376a7b");
  if(handle!=null){
    const d=["M380 226C225 130 213 367 379 346","M519 107C519 7 748 7 748 107","M900 172C1068 65 1064 329 901 307"][handle];
    s+=placed(13,pathD(d,pen,35)+pathD(d,mint,25)+pathD(d,"#fafffb",3,"none",'stroke-dasharray="4 9"'),a>=0);
  }
  if(clasp!=null)s+=placed(14,[
    dot(676,291,27,lilac,pen,5)+pathD("M656 185Q626 340 676 328Q726 340 696 185",pen,12)+box(638,168,76,34,mint,9,pen),
    box(639,174,74,113,mint,12,pen,5)+box(628,202,96,51,lilac,13,pen,5)+box(651,216,52,20,pen,7),
    pathD("M628 405V147L756 62H798L675 149V405Z",pen,4,"#9472ed")
  ][clasp],a>=0);
  const pts=[[819,83],[468,231],[858,278]];
  if(test!=null){
    const [x,y]=pts[test];
    s+=placed(12,dot(x,y,42,gold,pen,4)+glyph(1,x,y,51),a>=0);
  }
  s+=tx(164,65,"Maker kit",35)+tx(164,101,"Prototype",23,muted);
  return s+(a<0?legend(4):variants(a));
}
function whyTree(a){
  const [root,lead,proof]=work.slice(15);
  const chain=[["Parts arrived late.","Nobody fetched them."],["Boxes were packed twice.","Two helpers took one job."],["Boxes went to the wrong desk.","The teams used different routes."]];
  const next=[["No one checked the tasks.","The team skipped its huddle.","No meeting time was agreed."],
    ["The guide left out a step.","It used an old checklist.","Nobody updated the guide."],
    ["The team had no practice.","Rehearsal was cancelled.","No time was set aside."]];
  const steps=["Kits went out late",...(root==null?[]:chain[root]),...(lead==null?[]:next[lead])];
  let s=pathD("M216 143H981V346H216","#ac98d2",9);
  s+=many(6,j=>{
    const x=j<3?32+j*392:32+(5-j)*392,y=j<3?42:244;
    const t=steps[j];
    const lines=(t||"").split(" ");let top="",bottom="";
    for(const word of lines){if(!bottom&&top.length+word.length<=20)top+=word+" ";else bottom+=word+" ";}
    return placed(j<3?15:16,flat(x,y,347,160,t?(j===0?"#ffd68e":j<=2?"#efe8ff":"#d0f5ed"):"#fffef9",20)+
      tx(x+173,y+44,j?"Why "+j:"Problem",24,muted)+
      (t?tx(x+173,y+(bottom?87:110),top,27)+tx(x+173,y+121,bottom,27):tx(x+173,y+114,"?",50,"#abb1c2")),a>=0&&j>0&&!!t);
  });
  if(a<0)return s+box(197,464,806,94,"#fff",20,pen)+glyph(5,255,511,54)+tx(629,523,"Check the cause  ·  "+choiceLabel(17,proof),33);
  return s+variants(a);
}

function trackGame(a,trial=false){
  const track=Array.from({length:15},(_,v)=>[138+231*(v<5?v:v<10?9-v:v-10),111+188*Math.floor(v/5)]);
  let s=pathD("M138 111H1062V299H138V487H1062","#35375a",26)+pathD("M138 111H1062V299H138V487H1062","#fff",16);
  s+=track.map(([x,y],v)=>{
    const i=[3,4,5].find(i=>work[i]===v);
    const title=v===0?"Start":v===14?"Finish":String(v+1);
    const tile=flat(x-88,y-73,176,146,i==null?(v===0||v===14?"#292a53":["#d7f2ed","#f8e3d9","#e5e0ff"][v%3]):accent(i),27);
    const body=i==null?tx(x,y+12,title,35,v===0||v===14?"white":pen):glyph(parts[i].symbol,x,y-11,63)+tx(x,y+52,["Watch","All move","Boost"][i-3],23);
    if(a>=0&&v>0&&v<14&&(i==null||i===a))return target(a,v,x-88,y-73,176,146,"Space "+(v+1),body,27);
    return placed(i,tile+body,i!=null&&a>=0);
  }).join("");
  return s+many(2,j=>`<g class="pawn pawn${j}" transform="translate(${track[0][0]+(j?45:-45)} 55)">
    ${pathD("M-23 24Q-28 18-9-14H9Q28 18 23 24Q0 35-23 24Z",pen,4,j?gold:mint)}
    ${dot(0,-19,21,j?gold:mint,pen,4)}${dot(-6,-25,6,"white")}</g>`);
}
function controller(a){
  const [add,grip,guard]=work.slice(6);
  const shape="M351 238C351 62 480 71 600 71C720 71 849 62 849 238L855 298Q867 430 727 397L643 348H557L473 397Q333 430 345 298Z";
  let s=box(325,351,558,65,"#d0d7f0",50)+pathD(shape,pen,guard==null?6:38,"#8fece1");
  if(guard!=null)s+=placed(8,pathD(shape,[lilac,gold,peach][guard],27),a>=0);
  s+=pathD("M398 174Q411 107 500 113","#d8fffa",19)+dot(598,224,111,pen)+dot(598,218,99,"#cf4459")+dot(598,202,97,peach,pen,4)+
    pathD("M560 138Q600 114 640 138","#ffbdae",14)+pathD("M578 177 578 236 635 207Z",pen,5,"#fff");
  if(grip!=null)s+=placed(7,[many(2,j=>box(370+374*j,211,84,136,"#178d91",38,pen,5)),
    many(2,j=>many(4,n=>box(374+368*j,218+n*32,82,17,"#23818b",8,pen))),
    pathD("M838 326C1074 166 1062 482 838 326",pen,27)+pathD("M838 326C1074 166 1062 482 838 326",mint,17)][grip],a>=0);
  if(add!=null)s+=placed(6,box(697,106,106,81,pen,22)+[dot(750,146,25,gold)+dot(745,140,12,"#fff"),tx(750,157,"0:30",30,"white"),many(3,n=>box(717+25*n,126,14,40,mint,6))][add],a>=0);
  return s+(a<0?legend(2):variants(a));
}
function classroom(a){
  const cap=work[10];
  let s=group(10,41,floor(a,true),.70)+flat(872,39,295,427,"white",25)+tx(1020,88,"Refill station",28);
  const bottle=box(-39,-118,78,56,"#c7edf6",14,pen,5)+box(-77,-80,154,208,"#8bd6f3",46,pen,5)+
    pathD("M-67 5Q-35-17 3 2T67 0V75Q66 118 30 118H-30Q-67 118-67 75Z","none",0,"#469bd2")+
    pathD("M-54-39V59","#eafaff",11)+(cap==null?"":placed(10,box(-53,-142,106,44,lilac,9,pen,5)+[
      box(-46,-158,91,24,peach,12,pen),many(4,n=>pathD(`M${-30+n*20}-130v21`,pen,6)),box(-24,-168,48,26,gold,6,pen)
    ][cap],a>=0));
  s+=group(1020,280,`<g class="bottle">${bottle}</g>`)+tx(1020,439,cap==null?"Test bottle":choiceLabel(10,cap),24,muted);
  return s+(a===10?variants(a):legend(3));
}
function watch(a){
  const [band,shell,key]=work.slice(12);
  const colour=shell==null?"#d0d6e9":[peach,"#a1b4cc",mint][shell];
  let s=box(380,103,466,304,"#cdd2ec",72);
  s+=placed(12,box(481,15,238,435,band==null?"#dce1eb":lilac,57,pen,5)+
    (band===0?many(15,i=>pathD(`M${503+i*13} 39V425`,"#856cda",5)):band===1?many(10,i=>dot(520+(i%5)*40,i<5?57:411,10,pen)):band===2?box(571,13,58,441,"#eef1ff",5,pen):""),a>=0&&band!=null);
  s+=placed(13,flat(383,90,434,281,colour,71)+box(410,114,380,231,pen,54),a>=0&&shell!=null);
  s+=tx(600,180,"MOVE LAB",29,"#b5b8fd")+pathD("M446 246h62l24-43 31 88 31-68 19 23h138",mint,10);
  if(shell!=null)s+=flat(875,161,244,135,"#fff",24)+tx(997,201,"Sample case",24,muted)+tx(997,264,[19,28,16][shell]+" g",54);
  if(key!=null)s+=placed(14,dot([383,600,817][key],key===1?293:228,51,gold,pen,6)+glyph(16,[383,600,817][key],key===1?293:228,56),a>=0);
  return s+(a<0?legend(4):variants(a));
}
function testLab(a){
  const [groupId,ab,obs]=work.slice(15);
  const count=[58,82,71][groupId];
  let s=flat(30,30,355,405,"#fff",23)+tx(206,91,"Survey",36);
  s+=tx(206,134,groupId==null?"Pick an audience":choiceLabel(15,groupId),25,muted)+
    dot(206,264,89,"none","#edf0f8",25);
  if(count)s+=`<circle cx="206" cy="264" r="89" fill="none" stroke="#079983" stroke-width="25" stroke-dasharray="${5.592*count} 560" transform="rotate(-90 206 264)"/>`+tx(206,280,count+"%",46);
  s+=tx(206,401,"Found sign-up easy",24);
  s+=flat(412,30,754,405,"#fff",23)+tx(789,91,"Sign-up trial",36)+tx(789,133,"Example data · 100 players per version",24,muted);
  s+=many(2,j=>{
    const y=174+j*119,c=j?ab:null,n=j?[59,53,66][ab]:48;
    return tx(476,y+39,j?"B":"A",34)+box(522,y-5,c===2?275:235,c===2?81:68,c===1?"#236753":"#5645c1",15)+
      tx(c===2?660:640,y+(c===2?46:37),c===0?"Join the game":"Sign up",25,"white")+
      box(832,y+8,270,19,"#e7e9f6",10)+(n?box(832,y+8,2.7*n,19,j?mint:lilac,10)+tx(832,y+64,n+" clicks",25,pen,"start"):tx(832,y+64,"Choose a change",24,muted,"start"));
  });
  return s+(a<0?legend(5):variants(a));
}

/* Assessment engine. Each submitted answer opens one piece of the current design. */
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
  book.innerHTML="";book.removeAttribute("aria-label");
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
  gallery(k);
  say(milestoneHTML(k,done));
  autoVO("m"+(k+1));
}
function confirmScreen(){
  show("confirm","Final submission","Confirm submit");
  gallery(5);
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
  clearWork();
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
  else if(screen==="question")openDesign(index);
  else if(screen==="design")leaveDesign();
  else if(screen==="milestone"){question();}
  else if(screen==="confirm"){$("bgm").pause();report();}     // the music stops, the voice stays on for the result
  else if(screen==="report"){end();$("helpBtn").disabled=true;}
}
// Back goes to the question before; the answer is still there and can be changed until you submit.
function back(){
  if(moving)return;
  if(screen==="design"){leaveDesign(true);return;}
  if(screen==="question"&&index>0){index--;question();}
  else if(screen==="milestone"){index--;question();}
  else if(screen==="confirm"){index=TOTAL-1;question();}
}
const EASE="cubic-bezier(.25,.9,.3,1)";
const slideIn=el=>{if(el.animate)el.animate([{transform:"translateX(40px)",opacity:.2},{transform:"none",opacity:1}],{duration:500,easing:EASE});};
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
  const designing=screen==="design";
  const host=designing?panel:$("inp"),onQ=designing||(screen==="question"&&host);
  const spec=designing?{from:"#token",to:".destination",t:"Drag the piece to a dashed space or tap a space. You can move it again."}:onQ?(HINT[UI[index].k]||{}):{};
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
  clearWork();
  index=0;answers=[];order=[];
  $("helpBtn").disabled=false;
  setSound(false);
  intro();
}
// The assessment and the design portfolio are separate. Replaying a question edits the same piece.
let activePiece=0,unlocked=0,galleryPage=0,returnScreen="",pending=null,runId=0;
const panel=$("designer");
function clearWork(){
  work.fill(null);
  activePiece=unlocked=galleryPage=0;
  pending=null;returnScreen="";
  hideDesign();
}
function hideDesign(){
  runId++;
  panel.hidden=true;panel.innerHTML="";
  document.querySelector(".app").inert=false;
  stage.classList.remove("designing");
  backBtn.disabled=false;
  moving=false;
}
function drawCover(final=false){
  if(final){gallery(0);return;}
  const content=`<div class="projectCover"><div class="coverTitle"><small>YOUR DESIGN PROJECT</small><h2>${PROJECT}</h2></div>
    <div class="coverPicture"><img src="img/project.png" alt="${LEVEL===2?"Makers trying robots and crafts in a school hall":"A game board with a buzzer and a wrist controller"}"></div>
    <div class="mission">${LEVEL===2?'<img src="img/tink.png" alt="Tink">':icon(4)}
    <div><strong>${MISSION}</strong><p>After each answer, place a new piece. Keep all six designs at the end.</p></div></div></div>`;
  block(LEVEL===2?notebook(content):content,PROJECT+". "+MISSION);
}
function gallery(k){
  galleryPage=k;
  const browse=screen==="end"||screen==="confirm";
  const info=SECTIONS[k];
  const content=`<div class="showcase" style="--c:${info.col}">
    <div class="galleryHead">${browse?'<button id="prevPage" aria-label="Previous design">‹</button>':""}
      <div><small>${PROJECT} · ${k+1} / 6</small><h2>${esc(info.name)}</h2></div>
      ${browse?'<button id="nextPage" aria-label="Next design">›</button>':""}</div>
    <div class="printArt">${art(k)}</div>
    <div class="choices">${many(3,n=>{
      const i=k*3+n;
      return `<div>${icon(parts[i].symbol)}${parts[i].name}<b>${esc(choiceLabel(i,work[i]))}</b></div>`;
    })}</div>
    <button class="action" id="editPage">${screen==="end"?"Save my six designs":"Edit this design"}</button>
    </div>`;
  block(LEVEL===2?notebook(content):content,info.name);
  if(browse){
    $("prevPage").onclick=()=>gallery((k+5)%6);
    $("nextPage").onclick=()=>gallery((k+1)%6);
  }
  $("editPage").onclick=screen==="end"?savePortfolio:()=>openDesign(k*3+2,screen);
}
function savePortfolio(){
  const pages=SECTIONS.map(({name},k)=>`<section><small>${esc(PROJECT)} · ${k+1} / 6</small>
    <h2>${esc(name)}</h2>${art(k)}
    ${many(3,j=>{
      const i=k*3+j;
      return `<p><b>${esc(parts[i].name)} · ${esc(choiceLabel(i,work[i]))}</b> &nbsp; ${esc(describe(i,work[i]))}</p>`;
    })}</section>`).join("");
  const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>My designs · ${esc(PROJECT)}</title>
    <style>body{font:17px/1.5 system-ui;color:#182644;background:#eff2fa;margin:0}section{max-width:920px;background:white;margin:26px auto;padding:4%;border-radius:22px;break-after:page}section:last-child{break-after:auto}svg{width:100%;height:auto}small{font-weight:bold;color:#5944a3}h2{margin:6px 0 18px}p{margin:.55em 0}@media print{body{background:white}section{margin:0 auto;padding:0;font-size:14px}}</style>${pages}</html>`;
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));
  a.download=PROJECT.replaceAll(" ","-")+"-designs.html";
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
function openDesign(i,from="question"){
  stopVO();
  activePiece=i;unlocked=Math.max(unlocked,i+1);returnScreen=from;
  screen="design";
  document.querySelector(".app").inert=true;
  stage.classList.add("designing");
  panel.hidden=false;
  backBtn.style.visibility="visible";
  nextBtn.hidden=false;
  nextBtn.textContent=from!=="question"?"Save changes":i===17?"Review":i%3===2?"Finish page":"Next question";
  renderDesign();
  panel.animate([{transform:"translateX(-102%)"},{transform:"translateX(0)"}],{duration:480,easing:EASE});
  $("designName").focus({preventScroll:true});
}
function leaveDesign(backward=false){
  if(moving||(!backward&&returnScreen==="question"&&work[index]==null))return;
  const from=returnScreen,k=Math.floor(activePiece/3);
  moving=true;runId++;pending=null;
  nextBtn.disabled=backBtn.disabled=true;
  panel.inert=true;
  const slide=panel.animate([{transform:"translateX(0)"},{transform:"translateX(-102%)"}],{duration:410,easing:"ease-in"});
  slide.onfinish=()=>{
    panel.inert=false;hideDesign();
    if(from!=="question"){
      screen=from;
      nextBtn.disabled=false;nextBtn.textContent=from==="confirm"?"Confirm submit":"Continue";
      gallery(k);return;
    }
    if(backward){question();return;}
    const prior=SEC_OF[index++];
    if(index>=TOTAL)confirmScreen();
    else if(SEC_OF[index]!==prior)milestone(prior);
    else question();
    slideIn(pad);
  };
}
function renderDesign(){
  const i=activePiece,k=Math.floor(i/3),s=SECTIONS[k],part=parts[i],p=work[i];
  const placedCount=work.filter(v=>v!=null).length;
  runId++;
  const demo=LEVEL===3&&(k===1||(k===3&&work[10]!=null));
  panel.innerHTML=`<div class="desk" style="--c:${s.col};--token:${accent(i)}">
    <div class="canvas card">
      <div class="sheetHead"><div><small>${PROJECT} &nbsp; / &nbsp; ${s.stage}</small>
      <h1 id="designName" tabindex="-1">${s.name}</h1></div>
      ${demo?`<button class="action" id="tryDesign">▶ &nbsp;${k===1?"Try a round":"Tilt bottle"}</button>`:`<div class="count">${placedCount} / 18 placed</div>`}</div>
      <div id="surface">${art(k,i)}</div>
      <div class="guidance" id="guidance" aria-live="polite">${p==null?"Drag the piece here or tap a dashed space.":esc(describe(i,p))}</div>
    </div>
    <aside class="rail card">
      <small>${p==null?"New piece":"Editing your design"} · ${i+1} / 18</small>
      <h2>${part.name}</h2>
      <p class="brief">${esc(part.brief)}</p>
      <button class="token" id="token" type="button" aria-label="Drag ${esc(part.name)} or tap to focus a destination">
        <span>${icon(part.symbol)}</span><strong>${part.name}</strong><i aria-hidden="true">⠿</i>
      </button>
      <p class="instruction">${esc(part.action)}</p>
      <div class="pieceTabs"><small>${returnScreen==="question"&&work[index]==null&&index!==i?"Select the new piece to finish":"Pieces on this page"}</small>
      <div>${many(3,j=>{
        const q=k*3+j,on=q===activePiece,earned=q<unlocked;
        const waiting=earned&&work[q]==null&&!on;
        return `<button data-edit="${q}" class="${waiting?"unplaced":""}" aria-label="${waiting?"New piece, ":""}${earned?esc(parts[q].name):"Locked piece"}" aria-pressed="${on}" ${earned?"":"disabled"} style="--chip:${accent(q)}">${earned?icon(parts[q].symbol):"?"}<span>${earned?esc(parts[q].name):"Locked"}</span></button>`;
      })}</div></div>
    </aside></div>`;
  nextBtn.disabled=returnScreen==="question"&&work[index]==null;
  panel.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{activePiece=+b.dataset.edit;renderDesign();$("token").focus();});
  if(demo)$("tryDesign").onclick=k===1?playRound:tiltBottle;
  linkSurface();
}
function place(v){
  if(!panel.querySelector(`[data-target="${v}"]`))return;
  work[activePiece]=v;
  renderDesign();
  const node=panel.querySelector(".chosen");
  if(node){
    node.focus({preventScroll:true});
    node.animate([{opacity:.45},{opacity:1}],{duration:300});
  }
}
function linkSurface(){
  const token=$("token"),surface=$("surface");
  token.onclick=e=>{if(e.detail===0||!pending)surface.querySelector(".destination")?.focus();};
  for(const el of surface.querySelectorAll(".destination")){
    el.onkeydown=e=>{
      if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();place(+el.dataset.target);}
    };
    el.onclick=e=>{if(e.detail===0)place(+el.dataset.target);};
  }
  panel.onpointerdown=e=>{
    if(moving||pending||!e.isPrimary||e.button!==0)return;
    const node=e.target.closest("#token,[data-piece],[data-target]");
    if(!node)return;
    e.preventDefault();
    const source=node.dataset.piece!=null?+node.dataset.piece:activePiece;
    if(source!==activePiece){
      activePiece=source;renderDesign();
    }
    pending={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,source,target:node.dataset.target};
    panel.setPointerCapture(e.pointerId);
  };
  const point=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest(".destination");
  panel.onpointermove=e=>{
    if(!pending||pending.id!==e.pointerId)return;
    if(!pending.drag&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)<8)return;
    pending.drag=true;
    if(!$("carry")){
      panel.insertAdjacentHTML("beforeend",`<div id="carry" style="background:${accent(activePiece)}">${icon(parts[activePiece].symbol)}</div>`);
    }
    const r=panel.getBoundingClientRect();
    $("carry").style.transform=`translate(${(e.clientX-r.left)/CTX.scale()-44}px,${(e.clientY-r.top)/CTX.scale()-55}px)`;
    panel.querySelector(".aim")?.classList.remove("aim");
    point(e)?.classList.add("aim");
  };
  const stop=()=>{
    pending=null;$("carry")?.remove();panel.querySelector(".aim")?.classList.remove("aim");
  };
  panel.onpointerup=e=>{
    if(!pending||pending.id!==e.pointerId)return;
    const v=pending.drag?point(e)?.dataset.target:pending.target;
    stop();
    if(v!=null)place(+v);
  };
  panel.onpointercancel=panel.onlostpointercapture=stop;
}
function playRound(){
  const id=++runId,players=[0,0],tokens=panel.querySelectorAll(".pawn");
  $("tryDesign").disabled=true;
  let turn=0,shared=false;
  // Each board space gets a turn in the animation, including a shared extra move.
  const tick=()=>{
    if(id!==runId)return;
    players[0]++;
    if(shared||turn++%4!==0)players[1]++;
    const space=players[0];
    shared=space===work[4];
    let action="";
    if(space===work[3])action="Watch for hesitation";
    if(shared)action="Both get an extra move";
    if(space===work[5]&&players[1]<space){
      players[1]=space;
      action="Gold gets a boost and draws level";
    }
    tokens.forEach((token,j)=>{
      const v=players[j],x=138+231*(v<5?v:v<10?9-v:v-10)+(j?45:-45);
      token.setAttribute("transform",`translate(${x} ${55+188*Math.floor(v/5)})`);
    });
    if(space===14)action=players[1]===14?"Tie!":"Try moving a rule and compare the gap.";
    $("guidance").textContent=`Teal ${space+1}   ·   Gold ${players[1]+1}     ${action}`;
    if(space<14)setTimeout(tick,action?1000:300);
    else $("tryDesign").disabled=false;
  };
  tick();
}
function tiltBottle(){
  const id=++runId;
  $("tryDesign").disabled=true;
  $("guidance").textContent="Tilt the sample. Watch the cap. Would the seal stay shut in a bag?";
  const b=panel.querySelector(".bottle");
  b.style.transformBox="fill-box";b.style.transformOrigin="center";
  b.animate([{transform:"rotate(0)"},{transform:"rotate(110deg)"},{transform:"rotate(110deg)"},{transform:"rotate(0)"}],{duration:1650,easing:"ease-in-out"}).onfinish=()=>{
    if(id!==runId)return;
    $("tryDesign").disabled=false;
    $("guidance").textContent="Next test · "+describe(10,work[10]);
  };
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
  if(screen==="design"&&e.target.closest?.(".destination"))return;
  const pick={1:0,2:1,3:2}[e.key];
  if(pick!==undefined&&!e.ctrlKey&&!e.metaKey&&!e.altKey)choose(pick);
  else if(e.key==="Enter"&&!e.repeat&&!(e.target.closest&&e.target.closest("button"))){e.preventDefault();next();}
});
addEventListener("resize",fit);
fit();
setSound(false);
intro();
