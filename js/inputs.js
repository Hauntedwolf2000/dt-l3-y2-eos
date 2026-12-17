"use strict";
/* Answer widgets. One way of answering for each kind of question: drag, slide, flip, toggle, pin and so on.
   Every widget works on the same idea: the options are numbered by their place on screen (0, 1, 2 ...) and the
   widget calls ctx.pick(place) when the learner chooses one. The page then calls Inputs.update(...) so the
   widget shows the choice. Nothing here knows what is right or wrong.
   ctx = { multi, pick(place), sel() -> [true,false,..], seq() -> places in the order chosen (order widget only), scale() -> stage scale } */
const Inputs=(()=>{
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const cap=u=>u.title?`<div class="cap">${esc(u.title)}</div>`:"";
  let C=null;
  const opt=(cls,i,inner)=>`<button class="opt ${cls}" type="button" data-i="${i}" role="${C.multi?"checkbox":"radio"}" aria-checked="false">${inner}</button>`;
  const at=sel=>sel.indexOf(true);
  const PIN='<svg class="pin" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="18" r="13" fill="#e7413c" stroke="#1d1b2b" stroke-width="4"/><path d="M22 31v10" stroke="#1d1b2b" stroke-width="4" stroke-linecap="round"/><circle cx="17" cy="13" r="3" fill="#fff"/></svg>';
  const FACE='<svg class="climber" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="#ffcf40" stroke="#1d1b2b" stroke-width="4"/><circle cx="18" cy="23" r="3" fill="#1d1b2b"/><circle cx="34" cy="23" r="3" fill="#1d1b2b"/><path d="M17 32q9 8 18 0" fill="none" stroke="#1d1b2b" stroke-width="4" stroke-linecap="round"/></svg>';
  const THUMB='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9zM7 11l4-7c1.6 0 2.6 1 2.1 2.6L12.5 10H19a2 2 0 0 1 2 2.4l-1.3 6a2 2 0 0 1-2 1.6H7"/></svg>';
  const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  const LOCK='<svg class="lk" viewBox="0 0 48 58" aria-hidden="true"><path class="shackle" d="M14 27V17a10 10 0 0 1 20 0v10"/><rect x="6" y="26" width="36" height="28" rx="7"/><circle cx="24" cy="39" r="4"/></svg>';
  const BIN='<svg viewBox="0 0 64 64" aria-hidden="true"><g class="lid"><path d="M10 18h44M24 18v-5h16v5"/></g><path d="M16 22l3 34h26l3-34z"/><path d="M27 29v20M37 29v20"/></svg>';

  /* Drag a chip to a target. A tap does the same thing, so it works on touch screens and from the keyboard. */
  function drag(el,target,onDrop,host){
    let id=null,sx=0,sy=0,moved=false;
    const reset=()=>{id=null;moved=false;el.classList.remove("drag");el.style.transform="";};
    el.addEventListener("pointerdown",e=>{if(host.classList.contains("locked"))return;id=e.pointerId;sx=e.clientX;sy=e.clientY;moved=false;el.setPointerCapture(id);});
    el.addEventListener("pointermove",e=>{
      if(id!==e.pointerId)return;
      const s=C.scale(),dx=(e.clientX-sx)/s,dy=(e.clientY-sy)/s;
      if(!moved&&Math.hypot(dx,dy)>10){moved=true;el.classList.add("drag");}
      if(moved)el.style.transform=`translate(${dx}px,${dy}px) rotate(2deg)`;
    });
    el.addEventListener("pointerup",e=>{
      if(id!==e.pointerId)return;
      const was=moved,r=target.getBoundingClientRect();
      reset();
      if(!was||(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom))onDrop();
    });
    el.addEventListener("pointercancel",reset);
    el.addEventListener("click",e=>{if(e.detail===0)onDrop();});     // keyboard and assistive tech
  }

  const K={
    /* drag a line into an email, or an answer onto a shield */
    drop:{
      html:(u,o)=>{
        const slot=`<div class="slot" id="slot"><span class="ph">${esc(u.slot)}</span><span class="got" id="got"></span></div>`;
        const frame=u.shape==="mail"?`<div class="mailfr"><p><b>To</b> Principal</p><p><b>Subject</b> A question</p>${slot}<u></u><u></u></div>`:slot;
        return `<div class="drop ${u.shape}">${cap(u)}${frame}<div class="chips">${o.map((x,i)=>opt("chip drg",i,esc(x.text))).join("")}</div></div>`;
      },
      bind:(h,u,o)=>{const slot=h.querySelector("#slot");h.querySelectorAll(".chip").forEach(c=>drag(c,slot,()=>C.pick(+c.dataset.i),h));},
      update:(h,sel,u,o)=>{const i=at(sel);h.querySelector("#got").textContent=i>=0?o[i].text:"";h.querySelector("#slot").classList.toggle("full",i>=0);}
    },
    /* on/off switches */
    switches:{
      html:(u,o)=>`${cap(u)}<div class="swlist">${o.map((x,i)=>opt("sw",i,`<span class="txt">${esc(x.text)}</span><span class="tog"><b></b></span>`)).join("")}</div>`
    },
    /* a dial on a rail with a stop for each answer */
    slider:{
      html:(u,o)=>`<div class="slider" style="--n:${o.length}">${cap(u)}<div class="cols">${o.map((x,i)=>opt("col",i,`<b>${i+1}</b><span>${esc(x.text)}</span>`)).join("")}</div>
        <div class="track" id="track">${o.map((_,i)=>`<i class="tick" style="left:${(i+.5)/o.length*100}%"></i>`).join("")}<div class="knob" id="knob" role="slider" tabindex="0" aria-label="Answer dial" aria-valuemin="1" aria-valuemax="${o.length}">?</div></div></div>`,
      bind:(h,u,o)=>{
        const t=h.querySelector("#track"),n=o.length;let down=false;
        const posAt=e=>{const r=t.getBoundingClientRect();return Math.max(0,Math.min(n-1,Math.floor((e.clientX-r.left)/r.width*n)));};
        t.addEventListener("pointerdown",e=>{down=true;t.setPointerCapture(e.pointerId);C.pick(posAt(e));});
        t.addEventListener("pointermove",e=>{if(down)C.pick(posAt(e));});
        t.addEventListener("pointerup",()=>{down=false;});t.addEventListener("pointercancel",()=>{down=false;});
        h.querySelector("#knob").addEventListener("keydown",e=>{
          const i=at(C.sel());
          if(e.key==="ArrowRight")C.pick(Math.min(n-1,i+1));else if(e.key==="ArrowLeft")C.pick(Math.max(0,i<0?0:i-1));else return;
          e.preventDefault();e.stopPropagation();
        });
      },
      update:(h,sel,u,o)=>{const i=at(sel),k=h.querySelector("#knob");k.style.left=i>=0?`${(i+.5)/o.length*100}%`:"3%";k.textContent=i>=0?i+1:"?";if(i>=0)k.setAttribute("aria-valuenow",i+1);}
    },
    /* flip through cards with arrows or a swipe, then choose the one on show */
    carousel:{
      html:(u,o)=>`<div class="car">${cap(u)}<div class="cstage"><button class="arr" id="cl" type="button" aria-label="Previous">&#8249;</button>
        <div class="cardx" id="cx"><small id="cn"></small><span id="ct"></span><em id="cc">${CHECK}Chosen</em></div>
        <button class="arr" id="cr" type="button" aria-label="Next">&#8250;</button></div>
        <div class="cfoot"><div class="dots" id="dots">${o.map(()=>"<i></i>").join("")}</div><button class="use" id="use" type="button">${esc(u.use)}</button></div></div>`,
      bind:(h,u,o)=>{
        const n=o.length,i=at(C.sel());h._cur=i>=0?i:0;
        const go=d=>{h._cur=(h._cur+d+n)%n;const c=h.querySelector("#cx");if(c.animate)c.animate([{transform:`translateX(${d*60}px)`,opacity:.75},{transform:"none",opacity:1}],{duration:220,easing:"ease-out"});K.carousel.update(h,C.sel(),u,o);};
        h.querySelector("#cl").onclick=()=>go(-1);h.querySelector("#cr").onclick=()=>go(1);
        h.querySelector("#use").onclick=()=>C.pick(h._cur);
        let sx=null;const cx=h.querySelector("#cx");
        cx.addEventListener("pointerdown",e=>{sx=e.clientX;});
        cx.addEventListener("pointerup",e=>{if(sx!==null&&Math.abs(e.clientX-sx)>70*C.scale())go(e.clientX<sx?1:-1);sx=null;});
      },
      update:(h,sel,u,o)=>{
        const c=h._cur||0,on=sel[c];
        h.querySelector("#ct").textContent=o[c].text;
        h.querySelector("#cn").textContent=`${u.noun||"Draft"} ${c+1} of ${o.length}`;
        h.querySelector("#cx").classList.toggle("chosen",on);
        h.querySelectorAll("#dots i").forEach((d,n)=>{d.classList.toggle("cur",n===c);d.classList.toggle("pick",sel[n]);});
        const b=h.querySelector("#use");b.classList.toggle("on",on);b.textContent=on?"Chosen":u.use;
      }
    },
    /* notes on a cork board: pin one */
    pin:{
      html:(u,o)=>`<div class="board">${cap(u)}<div class="cork">${o.map((x,i)=>opt("pinc p"+i,i,`${PIN}<span>${esc(x.text)}</span>`)).join("")}</div></div>`
    },
    /* an action sheet */
    sheet:{
      html:(u,o)=>`<div class="sheet">${cap(u)}<div class="srows">${o.map((x,i)=>opt("srow",i,`<span class="dot">${CHECK}</span><span class="txt">${esc(x.text)}</span>`)).join("")}</div></div>`
    },
    /* a settings drop-down */
    dropdown:{
      html:(u,o)=>`<div class="dd">${cap(u)}<div class="ddw"><button class="field empty" id="ddf" type="button" aria-haspopup="listbox"><span id="ddv">${esc(u.ph)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
        <div class="ddl" id="ddl" role="listbox" hidden>${o.map((x,i)=>opt("ddo",i,esc(x.text))).join("")}</div></div>
        <div class="ddp" id="ddp"><span>Your answer shows here</span></div></div>`,
      bind:(h)=>{
        const l=h.querySelector("#ddl"),f=h.querySelector("#ddf");
        f.onclick=()=>{l.hidden=!l.hidden;};
        const off=e=>{if(!h.isConnected){document.removeEventListener("click",off);return;}if(!e.target.closest(".ddw"))l.hidden=true;};
        document.addEventListener("click",off);
      },
      update:(h,sel,u,o)=>{
        const i=at(sel);h.querySelector("#ddl").hidden=true;
        h.querySelector("#ddv").textContent=i>=0?o[i].text:u.ph;
        h.querySelector("#ddf").classList.toggle("empty",i<0);
        const p=h.querySelector("#ddp");p.classList.toggle("full",i>=0);p.innerHTML=i>=0?`<b>${esc(u.pick||"Your choice")}</b><span>${esc(o[i].text)}</span>`:"<span>Your answer shows here</span>";
      }
    },
    /* a chat: tap a reply and it is sent */
    chat:{
      html:(u,o)=>`<div class="chat"><div class="thread"><div class="cm cm-them"><i class="face"></i><div class="sk"><u></u><u></u></div></div>
        <div class="cm cm-me" id="sent" hidden><div class="bub" id="bub"></div><small>Sent</small></div></div>
        <div class="replies">${cap(u)}${o.map((x,i)=>opt("reply",i,esc(x.text))).join("")}</div></div>`,
      update:(h,sel,u,o)=>{const i=at(sel),s=h.querySelector("#sent");s.hidden=i<0;if(i>=0)h.querySelector("#bub").textContent=o[i].text;}
    },
    /* steps that go up; your climber stands on the one you pick */
    stairs:{
      html:(u,o)=>`<div class="stairs">${cap(u)}<div class="flight">${o.map((x,i)=>opt("step s"+i,i,`${FACE}<b>${i+1}</b><span>${esc(x.text)}</span>`)).join("")}</div></div>`
    },
    /* lock screen notifications */
    notify:{
      html:(u,o)=>`<div class="phone"><div class="clock"><b>9:41</b><small>Tap the notification you choose</small></div>
        <div class="nstack">${o.map((x,i)=>opt("note2",i,`<span class="app">${CHECK}</span><span class="nt"><small>${esc(u.app)} &middot; now</small>${esc(x.text)}</span>`)).join("")}</div></div>`
    },
    /* thumbs up for each true statement (more than one can be right) */
    thumbs:{
      html:(u,o)=>`${cap(u)}<div class="trows">${o.map((x,i)=>opt("trow",i,`<span class="txt">${esc(x.text)}</span><span class="th">${THUMB}</span>`)).join("")}</div>`
    },
    /* put the steps in order: drag or tap a step into the next free place, tap a filled place to take it back */
    order:{
      html:(u,o)=>`<div class="seq">${cap(u)}<div class="slots2" id="sl">${o.map((_,k)=>`<div class="sl" data-k="${k}"><b>${k+1}</b><span></span></div>`).join("")}</div>
        <div class="chips">${o.map((x,i)=>opt("chip drg",i,esc(x.text))).join("")}</div></div>`,
      bind:(h)=>{
        const sl=h.querySelector("#sl");
        h.querySelectorAll(".chip").forEach(c=>drag(c,sl,()=>C.pick(+c.dataset.i),h));
        h.querySelectorAll(".sl").forEach(p=>{p.onclick=()=>{const at=C.seq()[+p.dataset.k];if(at!==undefined)C.pick(at);};});
      },
      update:(h,sel,u,o)=>{
        const q=C.seq();
        h.querySelectorAll(".sl").forEach((p,k)=>{const at=q[k];p.classList.toggle("full",at!==undefined);p.querySelector("span").textContent=at!==undefined?o[at].text:"";});
      }
    },
    /* a traffic light: switch on the lamp beside your answer */
    traffic:{
      html:(u,o)=>`<div class="tl">${cap(u)}<div class="tlw"><div class="pole">${o.map((_,i)=>`<i class="lamp l${i}" data-l="${i}"></i>`).join("")}</div><div class="tlrows">${o.map((x,i)=>opt("tlrow",i,esc(x.text))).join("")}</div></div></div>`,
      bind:h=>h.querySelectorAll(".lamp").forEach(l=>{l.onclick=()=>C.pick(+l.dataset.l);}),
      update:(h,sel)=>h.querySelectorAll(".lamp").forEach((l,i)=>l.classList.toggle("on",sel[i]))
    },
    /* padlocks: the lock you pick springs open */
    padlock:{
      html:(u,o)=>`<div class="lks">${cap(u)}<div class="lkw">${o.map((x,i)=>opt("lockrow",i,`${LOCK}<span class="txt">${esc(x.text)}</span>`)).join("")}</div></div>`
    },
    /* press and hold a card until the ring fills */
    hold:{
      html:(u,o)=>`${cap(u)}<div class="hl">${o.map((x,i)=>opt("holdc drg",i,`<span class="txt">${esc(x.text)}</span><span class="ring" style="--p:0"><b>Hold</b></span>`)).join("")}</div>`,
      bind:h=>h.querySelectorAll(".holdc").forEach(c=>{
        let t0=0,raf=0,id=null;const ring=c.querySelector(".ring");
        const stop=()=>{cancelAnimationFrame(raf);id=null;ring.style.setProperty("--p",0);c.classList.remove("holding");};
        c.addEventListener("pointerdown",e=>{
          if(h.classList.contains("locked"))return;
          id=e.pointerId;t0=performance.now();c.classList.add("holding");
          const tick=()=>{const p=Math.min(1,(performance.now()-t0)/700);ring.style.setProperty("--p",p*100);if(!h.isConnected||h.inert){stop();return;}if(p>=1){stop();C.pick(+c.dataset.i);}else raf=requestAnimationFrame(tick);};
          raf=requestAnimationFrame(tick);
        });
        ["pointerup","pointercancel","pointerleave"].forEach(ev=>c.addEventListener(ev,()=>{if(id!==null)stop();}));
        c.addEventListener("click",e=>{if(e.detail===0)C.pick(+c.dataset.i);});   // keyboard and assistive tech
      })
    },
    /* a rubber stamp: drag it onto your answer */
    stamp:{
      html:(u,o)=>`<div class="stk">${cap(u)}<div class="stw"><div class="papers">${o.map((x,i)=>opt("paper",i,`<span class="txt">${esc(x.text)}</span><span class="mark">${esc(u.mark||"CHOSEN")}</span>`)).join("")}</div>
        <div class="rub" id="rub"><svg viewBox="0 0 120 150" aria-hidden="true"><rect x="38" y="4" width="44" height="64" rx="18" fill="#c9442b" stroke="#1d1b2b" stroke-width="5"/><rect x="14" y="66" width="92" height="22" rx="6" fill="#ffd23f" stroke="#1d1b2b" stroke-width="5"/><rect x="8" y="88" width="104" height="46" rx="8" fill="#1d1b2b"/></svg><span>Drag me onto your answer</span></div></div></div>`,
      bind:h=>{
        const r=h.querySelector("#rub");let id=null,sx=0,sy=0;
        r.addEventListener("pointerdown",e=>{id=e.pointerId;sx=e.clientX;sy=e.clientY;r.setPointerCapture(id);r.classList.add("drag");});
        r.addEventListener("pointermove",e=>{if(id!==e.pointerId)return;const s=C.scale();r.style.transform=`translate(${(e.clientX-sx)/s}px,${(e.clientY-sy)/s}px) rotate(-6deg)`;});
        r.addEventListener("pointerup",e=>{
          if(id!==e.pointerId)return;id=null;
          r.style.pointerEvents="none";const el=document.elementFromPoint(e.clientX,e.clientY);r.style.pointerEvents="";
          r.classList.remove("drag");r.style.transform="";
          const p=el&&el.closest&&el.closest(".paper");if(p&&h.contains(p))C.pick(+p.dataset.i);
        });
        r.addEventListener("pointercancel",()=>{id=null;r.classList.remove("drag");r.style.transform="";});
      }
    },
    /* draw a string from the plug to your answer */
    connect:{
      html:(u,o)=>`<div class="cn">${cap(u)}<div class="cnw" id="cnw"><svg class="wire" aria-hidden="true"><path id="wp" d=""/></svg>
        <div class="srcb"><i class="plug" id="plug" role="img" aria-label="Plug: drag it to an answer"></i><span>Drag the plug to your answer</span></div>
        <div class="tgts">${o.map((x,i)=>opt("tgt",i,`<i class="dot"></i><span class="txt">${esc(x.text)}</span>`)).join("")}</div></div></div>`,
      bind:(h,u,o)=>{
        const wrap=h.querySelector("#cnw"),plug=h.querySelector("#plug"),wp=h.querySelector("#wp");let id=null;
        const at2=el=>{const r=el.getBoundingClientRect(),w=wrap.getBoundingClientRect(),s=C.scale();return[(r.left+r.width/2-w.left)/s,(r.top+r.height/2-w.top)/s];};
        const line=(x2,y2)=>{const[x1,y1]=at2(plug),dx=Math.max(80,Math.abs(x2-x1)/2);wp.setAttribute("d",`M${x1} ${y1}C${x1+dx} ${y1} ${x2-dx} ${y2} ${x2} ${y2}`);};
        h._wire=()=>{const i=at(C.sel());if(i<0){wp.setAttribute("d","");return;}const[x,y]=at2(h.querySelector('.tgt[data-i="'+i+'"] .dot'));line(x,y);};
        const watcher=new ResizeObserver(()=>{
          if(!wrap.isConnected){watcher.disconnect();return;}
          if(id===null)h._wire();
        });
        watcher.observe(wrap);
        plug.addEventListener("pointercancel",()=>{id=null;h._wire();});
        plug.addEventListener("pointerdown",e=>{id=e.pointerId;plug.setPointerCapture(id);});
        plug.addEventListener("pointermove",e=>{if(id!==e.pointerId)return;const w=wrap.getBoundingClientRect(),s=C.scale();line((e.clientX-w.left)/s,(e.clientY-w.top)/s);});
        plug.addEventListener("pointerup",e=>{
          if(id!==e.pointerId)return;id=null;
          plug.style.pointerEvents="none";const el=document.elementFromPoint(e.clientX,e.clientY);plug.style.pointerEvents="";
          const t=el&&el.closest&&el.closest(".tgt");if(t&&h.contains(t))C.pick(+t.dataset.i);
          h._wire();
        });
      },
      update:h=>{if(h._wire)h._wire();}
    },
    /* a bar chart: tap a bar and it grows */
    bars:{
      html:(u,o)=>`<div class="brs">${cap(u)}<div class="bch">${o.map((x,i)=>opt("barx",i,`<span class="bcol"><i class="bfill"></i></span><span class="lbl">${esc(x.text)}</span>`)).join("")}</div></div>`
    },
    /* a paper ballot: a pen ticks the box */
    ballot:{
      html:(u,o)=>`<div class="bal">${cap(u)}<div class="paperb"><div class="bhead">Official ballot</div>${o.map((x,i)=>opt("brow",i,`<span class="bx"><svg viewBox="0 0 40 40" aria-hidden="true"><path class="tk" d="M6 21l9 10L35 7"/></svg></span><span class="txt">${esc(x.text)}</span>`)).join("")}</div></div>`
    },
    /* balloons: the one you pick floats up */
    balloons:{
      html:(u,o)=>`<div class="bln">${cap(u)}<div class="bsky">${o.map((x,i)=>opt("balloon c"+i,i,`<span class="ball"><span class="bt">${esc(x.text)}</span></span><span class="knot"></span><span class="str"></span>`)).join("")}</div></div>`
    },
    /* browser tabs: the tab you open shows your answer */
    tabs:{
      html:(u,o)=>`<div class="tbk">${cap(u)}<div class="tabrow">${o.map((x,i)=>opt("tabx",i,`<span class="tx">${esc(x.text)}</span>`)).join("")}</div><div class="tabpage" id="tpg"><span>Open a tab to choose it</span></div></div>`,
      update:(h,sel,u,o)=>{const i=at(sel),p=h.querySelector("#tpg");p.classList.toggle("full",i>=0);p.innerHTML=i>=0?`<b>${esc(u.opened||"You opened")}</b><span>${esc(o[i].text)}</span>`:"<span>Open a tab to choose it</span>";}
    },
    /* a deck of cards: swipe right to choose, left for another */
    swipe:{
      html:(u,o)=>`<div class="swd">${cap(u)}<div class="deck"><div class="ghost g2"></div><div class="ghost g1"></div><div class="tcard" id="tc"><small id="sn"></small><span id="st"></span><em>${CHECK}Chosen</em></div></div>
        <div class="swb"><button class="sbn" id="sno" type="button">&#10005; Another</button><button class="sby" id="syes" type="button">&#10003; Choose</button></div></div>`,
      bind:(h,u,o)=>{
        const n=o.length,i=at(C.sel());h._cur=i>=0?i:0;
        const next=()=>{h._cur=(h._cur+1)%n;const c=h.querySelector("#tc");if(c.animate)c.animate([{transform:"translateX(-80px) rotate(-5deg)",opacity:.8},{transform:"none",opacity:1}],{duration:220,easing:"ease-out"});K.swipe.update(h,C.sel(),u,o);};
        h.querySelector("#sno").onclick=next;h.querySelector("#syes").onclick=()=>C.pick(h._cur);
        const c=h.querySelector("#tc");let id=null,sx=0;
        c.addEventListener("pointerdown",e=>{id=e.pointerId;sx=e.clientX;c.setPointerCapture(id);});
        c.addEventListener("pointermove",e=>{if(id!==e.pointerId)return;const dx=(e.clientX-sx)/C.scale();c.style.transform=`translateX(${dx}px) rotate(${dx/25}deg)`;});
        c.addEventListener("pointerup",e=>{if(id!==e.pointerId)return;id=null;const dx=(e.clientX-sx)/C.scale();c.style.transform="";if(dx>110)C.pick(h._cur);else if(dx<-110)next();});
        c.addEventListener("pointercancel",()=>{id=null;c.style.transform="";});
      },
      update:(h,sel,u,o)=>{
        const c=h._cur||0,on=sel[c];
        h.querySelector("#st").textContent=o[c].text;h.querySelector("#sn").textContent=`${u.noun||"Card"} ${c+1} of ${o.length}`;
        h.querySelector("#tc").classList.toggle("chosen",on);h.querySelector("#syes").classList.toggle("on",on);h.querySelector("#syes").textContent=on?"✓ Chosen":"✓ Choose";
      }
    },
    /* drag the odd one out into the bin */
    bin:{
      html:(u,o)=>`<div class="binwrap">${cap(u)}<div class="bw"><div class="bcards">${o.map((x,i)=>opt("bcard drg",i,esc(x.text))).join("")}</div>
        <div class="bin" id="bin">${BIN}<span id="binlbl">${esc(u.ph||"Drop it here")}</span></div></div></div>`,
      bind:(h)=>{const bin=h.querySelector("#bin");h.querySelectorAll(".bcard").forEach(c=>drag(c,bin,()=>C.pick(+c.dataset.i),h));},
      update:(h,sel,u)=>{const i=at(sel);h.querySelector("#bin").classList.toggle("full",i>=0);h.querySelector("#binlbl").textContent=i>=0?(u.done||"In the bin"):(u.ph||"Drop it here");}
    }
  };

  return {
    kinds:K,
    html(ctx,u,o){C=ctx;return K[u.k].html(u,o);},
    bind(ctx,h,u,o){C=ctx;if(K[u.k].bind)K[u.k].bind(h,u,o);},
    update(ctx,h,u,o){C=ctx;const sel=ctx.sel();if(K[u.k].update)K[u.k].update(h,sel,u,o);}
  };
})();
