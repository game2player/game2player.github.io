// All data is local so the report also works when opened directly from disk.
(() => {
"use strict";
const D = window.SKY_DATA, R = window.SKY_REPORT;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const DIFF = { vh: "very hard", h: "hard", m: "medium", e: "easy" };
const CLIPS = [
  { id: "dusk_child", game: "Dusk Child", d: "m", speed: "3×",
    task: "Turn into living fire, find the giant statue and light it.",
    s: "3:43 · benchmark run", h: "6:26 · one run",
    replayNote: "The video shows a second run (1:22), excluded from the benchmark." },
  { id: "kingdom_rush", game: "Kingdom Rush", d: "vh", speed: "5×", url: "https://www.newgrounds.com/portal/view/587194",
    task: "Win Southport with 3 stars, losing at most 2 of 20 lives.", s: "Done in 2:24", h: "Done in 5:03" },
  { id: "dominoir", game: "Dominoir", d: "vh", speed: "20×", url: "https://kawakubo.itch.io/dominoir",
    task: "Win six rounds in a row, building a deck between rounds.", s: "Lost three runs, then won all six on the fourth, with 7 seconds left", h: "Reached 15%",
    extra: "The game displays “ROUND 1 COMPLETE” on the last frame. The task tracker records all six wins." },
  { id: "handshakes", game: "Handshakes", d: "h", speed: "15×", url: "https://petpumpkin.itch.io/handshakes",
    task: "Solve puzzles 20 through 24 in a row by guiding two hands to meet.", s: "All five in 7:02", h: "Two of five in 10 minutes",
    extra: "On the third puzzle the progress bar sits at 40% for over a minute before it is solved." },
  { id: "hit8ox", game: "Hit8ox", d: "h", speed: "4×", url: "https://vladcomarlau.itch.io/hit8ox",
    task: "Beat the HARD CPU on all three stages of this fighting game.", s: "All three in 1:56", h: "Won one stage, stopped after 2:04" },
  { id: "trichromat", game: "Trichromat", d: "h", speed: "5×", url: "https://spratt.itch.io/trichromat",
    task: "Solve levels 13, 14 and 15 in a row.", s: "All three in 2:15", h: "One of three in 10 minutes" },
  { id: "zombotron", game: "Zombotron Reboot", d: "h", speed: "10×", url: "https://antkarlov.itch.io/zombotron-reboot",
    task: "Take out 12 enemies.", s: "Done in 4:36", h: "Done in 8:18",
    extra: "Across all Zombotron tasks, people still finished more (−11 points)." },
  { id: "shift2", game: "Shift 2", d: "h", speed: "real time", url: "https://armorgames.com/play/964/shift-2",
    task: "Final chamber: flip gravity and the whole room turns upside down.", s: "Done in 0:23", h: "Done in 0:33" },
  { id: "skyfyre", game: "SkyFyre II", d: "m", speed: "12×", url: "https://armorgames.com/play/10666/skyfyre-ii",
    task: "Clear stage 1, boss included.", s: "Lost three times, upgraded, then beat the boss at 5:42", h: "15% of the way after 10 minutes" },
  { id: "last_seen_online", game: "Last Seen Online", d: "m", speed: "5×", url: "https://qwook.itch.io/last-seen-online",
    task: "A horror puzzle: work out a seven-symbol code from a bleeding fountain.", s: "Done in 1:56", h: "88% of the way, stopped at 9:40" },
  { id: "fair_squares", game: "Fair Squares", d: "m", speed: "2×", url: "https://kindanice.itch.io/fair-squares",
    task: "Beat the saw boss with 3 hit points.", s: "Done in 0:47, with 1 hit point left", h: "Got the boss down by 68%" },
];
const LIMITS = [
  { id: "give_up", game: "Give Up", d: "e", speed: "20×", url: "https://armorgames.com/play/13662/give-up",
    task: "Clear floors 6 through 10 of this precision platformer.", s: "Still on floor 6 when the 10 minutes ran out", h: "All five floors in 1:17" },
];
LIMITS.push(
  {id:"rhythm_quest", game:"Rhythm Quest", d:"h", speed:"20×", task:"Clear level 2-3 on Normal.", s:"Under 1% after 10 minutes", h:"Done in 2:07"},
  {id:"snug_near_miss", game:"Snug", d:"h", speed:"20×", task:"Fit all 22 items into the hiking backpack.",s:"95% at the time limit",h:"Done in 6:27"}
);
const aliases = {rhythm_quest:"rhythm-quest-demo", snug_near_miss:"snug", skyfyre:"skyfyre-ii", shift2:"shift-2", zombotron:"zombotron-reboot"};
const demos = [...CLIPS,...LIMITS];
for(const c of demos){
  c.slug = aliases[c.id] || c.id.replaceAll("_","-");
  c.type = D.games.find(g=>g.slug===c.slug).type;
  c.success = CLIPS.includes(c);
}
const byID = new Map(demos.map(c=>[c.id,c]));
const asset = id => "assets/skydives/clips/"+id;
const playIcon = '<svg class="i" aria-hidden="true"><use href="#play"/></svg>';
const groups = ["All tasks","Strategy & puzzle","Timing-intensive"];
const percent = v => v.toFixed(1)+"%";
const signed = v => (v>0?"+":v<0?"−":"")+Math.abs(v).toFixed(1);

const clock = v => Math.floor(Math.round(v)/60)+":"+String(Math.round(v)%60).padStart(2,"0");
const axis = (v,lo,hi) => (v-lo)*100/(hi-lo);
const key = '<span class="s">Skydive</span><span class="h">Humans</span>';
$$(".key").forEach(el=>el.innerHTML=el.classList.contains("triple")?'<span class="s">Skydive</span><span class="tie">Tie</span><span class="h">Humans</span>':key);
function table(labels,rows){
  return `<div class="overflow" tabindex="0"><table><thead><tr>${labels.map(t=>`<th scope="col">${esc(t)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>i?`<td>${esc(v)}</td>`:`<th scope="row">${esc(v)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function selector(id,labels) {
  $(id).insertAdjacentHTML("beforeend",labels.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join(""));
}
function switcher(id,handler){
  const root = $(`[data-switch="${id}"]`);
  root.setAttribute("role","group");
  root.setAttribute("aria-label","Metric for "+id);
  root.classList.add("seg");
  root.innerHTML='<button aria-pressed="true">Success</button><button aria-pressed="false">Progress</button>';
  [...root.children].forEach((btn,i)=>btn.onclick=()=>{
    for(const b of root.children)b.setAttribute("aria-pressed",b===btn);
    handler(Boolean(i));
  });
  handler(false);
}
function headline(){
  $("#headline").innerHTML=D.overview.map((r,i)=>{
    const [v,l,h]=R.intervals[i];
    return `<article>
     <div class="cardhead"><h3>${groups[i]}</h3><span>${r.n} tasks</span></div>
     ${[r.s,r.h].map((p,j)=>`<div class="barline ${j?"h":"s"}"><span>${j?"Humans":"Skydive"}</span><i><b style="width:${p}%"></b></i><strong>${percent(p)}</strong></div>`).join("")}
     <div class="confidence"><b>${signed(v)} pp</b> <span>95% CI [${signed(l)}, ${signed(h)}]</span></div>
     </article>`;
  }).join("");
}
// Put the two exact values in fixed columns, so coincident dots never hide a label.
function pairChart(sel,rows,fmt=percent,max=100){
  $(sel).innerHTML=`<div class="pair-chart"><div class="compare axisrow"><span></span><div class="ruler"><span>0</span><span>${fmt(max/2)}</span><span>${fmt(max)}</span></div><strong>Skydive</strong><strong>Humans</strong></div>`+
  rows.map(([label,sub,a,b])=>`<div class="compare"><div>${esc(label)}<small>${esc(sub)}</small></div><div class="track" aria-hidden="true"><i style="left:${Math.min(a,b)/max*100}%;width:${Math.abs(a-b)/max*100}%"></i><b class="s" style="--value:${a/max*100}%"></b><b class="h" style="--value:${b/max*100}%"></b></div><strong class="agent">${fmt(a)}</strong><strong class="human">${fmt(b)}</strong></div>`).join("")+"</div>";
}
function comparison(id,rows,progress){
  pairChart("#ch-"+id,rows.map(r=>[r.label,r.n+" tasks",progress?r.ps:r.s,progress?r.ph:r.h]));
}
function intervals(){
  const labels=[...groups,...D.types.map(r=>r.label)];
  $("#ch-intervals").innerHTML='<div class="cirow axisrow"><span>Group</span><span>95% interval</span><span>Gap in pp</span></div>'+R.intervals.map(([v,l,h,n],i)=>
   `<div class="cirow"><span>${esc(labels[i])}<small>${n} games</small></span><span class="ci-track" aria-hidden="true"><i class="${l>0?"clear":""}" style="left:${l+50}%;width:${h-l}%"><b style="left:${axis(v,l,h)}%"></b></i></span><span><strong>${signed(v)}</strong><small>[${signed(l)}, ${signed(h)}]</small></span></div>`).join("");
}
function progress(){
  const pair=(a,b)=>percent(a)+" / "+percent(b);
  const durations=(a,b)=>a+" s / "+b+" s";
  $("#all-results").innerHTML=table(["Group","Tasks","Completion","Progress","Mean time","Both completed","Mean if both","Median if both"],[...D.overview,...D.types].map((r,i)=>[groups[i]||r.label,r.n,pair(r.s,r.h),pair(r.ps,r.ph),durations(r.ts,r.th),r.both,durations(r.bs,r.bh),durations(r.ms,r.mh)]));
  $("#ch-ahead").innerHTML=D.overview.map((r,i)=>`<div class="stackrow"><span>${groups[i]}</span><div>${[r.sa,r.tie,r.ha].map((v,j)=>`<b style="flex:${v}" aria-label="${v} ${["Skydive ahead","tied","humans ahead"][j]}">${v}</b>`).join("")}</div></div>`).join("");
  pairChart("#ch-fails",D.overview.map((r,i)=>[groups[i],r.nfs+" vs "+r.nfh+" unfinished",r.fs,r.fh]));
  $("#progress-table").innerHTML=table(["Genre","Skydive further","Tied","Humans further","Unfinished · Skydive","Unfinished · humans"],D.types.map(r=>[r.label,r.sa,r.tie,r.ha,percent(r.fs)+" (n="+r.nfs+")",percent(r.fh)+" (n="+r.nfh+")"]));
}
function curve(){
  const container=$("#curve"), range=$("#moment"), group=$("#curve-group");
  const x=t=>47+535*t/600, y=v=>243-2.65*v;
  function draw(){
    const idx=+group.value, r=D.overview[idx], events=R.curves[idx];
    $("#curve-caption").textContent=[
      "Across all 287 tasks, Skydive completed 51.6% within five minutes and participants completed 42.0%. By ten minutes the gap had narrowed to 7.3 percentage points.",
      "After five minutes, Skydive had completed 66.4% of the strategy and puzzle tasks. Participants reached 56.4% by the end of ten minutes.",
      "The two curves stay close on timing-intensive tasks. By five minutes, Skydive completed 38.3% and participants completed 40.6%."
    ][idx];
    const paths=events.map((series,i)=>{
      let sum=0;
      const d=series.map(([t,w])=>{ sum+=w;return `H${x(t).toFixed(2)}V${y(sum*100/r.n).toFixed(2)}`; }).join("");
      return `<path class="${i?"h":"s"}" d="M47 243${d}H582"/>`;
    });
    container.innerHTML=`<svg viewBox="0 0 605 278" role="img" aria-label="${groups[idx]} completion within ten minutes. Skydive ${percent(r.s)}, humans ${percent(r.h)}.">
      ${[0,20,40,60,80].map(v=>`<text x="37" y="${y(v)+5}" text-anchor="end">${v}%</text><line x1="47" x2="582" y1="${y(v)}" y2="${y(v)}"/>`).join("")}
      ${[0,2,4,6,8,10].map(v=>`<text x="${x(v*60)}" y="269" text-anchor="middle">${v}${v===10?" min":""}</text>`).join("")}
      ${paths.join("")}<g id="cursor"></g></svg>`;
    update();
  }
  function update(){
    const idx=+group.value,r=D.overview[idx],t=+range.value;
    const [a,b]=R.curves[idx].map(series=>series.reduce((sum,[end,w])=>sum+(end<=t?w:0),0)*100/r.n);
    $("#stamp").textContent=clock(t);
    range.setAttribute("aria-valuetext",clock(t)+" elapsed");
    $("#cursor").innerHTML=`<line x1="${x(t)}" x2="${x(t)}" y1="15" y2="243"/>${[a,b].map((v,i)=>`<circle class="${i?"h":"s"}" cx="${x(t)}" cy="${y(v)}" r="6"/>`).join("")}`;
    $("#time-summary").innerHTML=`<div class="caption">${groups[idx]} · ${r.n} tasks</div><h3>By ${clock(t)}</h3><div class="pair-read"><span>Skydive<b class="agent">${percent(a)}</b></span><span>Humans<b class="human">${percent(b)}</b></span></div><hr><b>${r.faster} of ${r.both} shared completions</b><p>Skydive finished faster on ${Math.round(r.faster/r.both*100)}% of tasks both sides completed over the full ten minutes. Median time was ${Math.round(r.ms)} s for Skydive and ${Math.round(r.mh)} s for people.</p>`;
  }
  function point(e){
    const rect=container.firstElementChild.getBoundingClientRect();
    range.value=Math.round(Math.max(0,Math.min(600,((e.clientX-rect.left)*605/rect.width-47)*600/535)));
    update();
  }
  container.onpointermove=e=>{if(e.pointerType==="mouse"||e.buttons)point(e)};
  container.onpointerdown=point;
  group.onchange=draw; range.oninput=update; draw();
}
function scatter(){
  const X=v=>69+420*Math.log(Math.max(v,1))/Math.log(600), Y=v=>368-338*Math.log(Math.max(v,1))/Math.log(600);
  const ticks=[[1,"1 s"],[10,"10 s"],[60,"1 min"],[600,"10 min"]];
  const desc=p=>`${p.game} · ${p.id} · ${p.d.replace("_"," ")} · Skydive ${clock(p.s)} · Human ${clock(p.h)}`;
  const root=$("#ch-scatter");
  root.innerHTML=`<svg viewBox="0 0 520 432" aria-label="Time for each task both sides completed. Full table below." role="img">
   <path fill="var(--player-wash)" d="M69 368L489 30V368Z"/><path fill="var(--turn-wash)" d="M69 368V30H489Z"/>
   ${ticks.map(([v,t])=>`<line x1="${X(v)}" y1="30" x2="${X(v)}" y2="368"/><line x1="69" x2="489" y1="${Y(v)}" y2="${Y(v)}"/><text x="${X(v)}" y="390" text-anchor="middle">${t}</text><text x="60" y="${Y(v)+5}" text-anchor="end">${t}</text>`).join("")}
   <path stroke="#838997" stroke-dasharray="5 4" d="M69 368L489 30"/>
   <text x="69" y="18">Skydive time</text><text x="278" y="422" text-anchor="middle">Human time</text>
   <text x="83" y="54" class="human">Humans faster</text><text x="478" y="346" class="agent" text-anchor="end">Skydive faster</text>
   ${D.both.map((p,i)=>`<circle class="${p.grp}" data-i="${i}" cx="${X(p.h)}" cy="${Y(p.s)}" r="5"><title>${esc(desc(p))}</title></circle>`).join("")}
   </svg>`;
  function pick(dot){
    if(!dot || !dot.hasAttribute("data-i"))return;
    root.querySelector(".picked")?.classList.remove("picked");
    dot.classList.add("picked"); $("#point-info").textContent=desc(D.both[+dot.dataset.i]);
  }
  root.onpointerover=root.onclick=e=>pick(e.target);
  pick(root.querySelector(`[data-i="${D.both.findIndex(p=>p.id==="64_06")}"]`));
  pairChart("#ch-median",D.types.map(r=>[r.label,`Faster on ${r.faster} of ${r.both}`,r.ms,r.mh]),v=>Math.round(v)+" s",200);
}
function games(){
  const search=$("#search"),genre=$("#genre"),expand=$("#expand-games");
  let showAll=false, progress=false;
  selector("#genre",D.types.map(r=>[r.label,r.label]));
  function draw(){
    const rows=D.games.map(g=>{
      const a=progress?g.ps:g.s,b=progress?g.ph:g.h;
      return {...g,a,b,delta:R.gameGaps[g.slug][progress?1:0]};
    }).sort((a,b)=>b.delta-a.delta || a.label.localeCompare(b.label));
    const pos=rows.filter(g=>g.delta>0),neg=rows.filter(g=>g.delta<0);
    $("#games-count").textContent=`On ${progress?"progress":"completion"}, Skydive led in ${pos.length} games, people in ${neg.length} and ${rows.length-pos.length-neg.length} were tied.`;
    const q=search.value.trim().toLowerCase(),filtered=q||genre.value;
    const visible=filtered?rows.filter(g=>(!genre.value||g.type===genre.value)&&g.label.toLowerCase().includes(q)):showAll?rows:[...pos.slice(0,8),...neg.slice(-8)];
    $("#match-count").textContent=filtered||showAll?`${visible.length} of 50 games`:"8 largest leads per side";
    expand.hidden=Boolean(filtered);
    expand.textContent=showAll?"Show largest gaps":"View all 50 games";
    $("#ch-games").innerHTML=visible.length?`<div class="gamerow axisrow"><span>Game</span><span>Skydive</span><span>Humans</span><span>Gap (pp)</span></div>`+visible.map(g=>{
      const c=demos.find(c=>c.slug===g.slug);
      const marker=c?`<button data-watch="${c.id}" aria-label="Watch ${esc(g.label)}">${playIcon}</button>`:g.slug==="a-dance-of-fire-and-ice"?'<a href="#clip-human_vs_skydives">2-X</a>':"";
      return `<div class="gamerow"><div><span>${esc(g.label)}<small>${g.n} tasks</small></span>${marker}</div><span class="agent">${percent(g.a)}</span><span class="human">${percent(g.b)}</span><div><i aria-hidden="true"><b class="${g.delta>=0?"s":"h"}" style="width:${Math.abs(g.delta)/2}%"></b></i><strong>${signed(g.delta)}</strong></div></div>`;
    }).join(""):'<p>No matching games. Try another name or genre.</p>';
  }
  search.oninput=genre.onchange=draw;
  expand.onclick=()=>{showAll=!showAll;draw();if(!showAll)$("#by-game").scrollIntoView()};
  switcher("games",p=>{progress=p;draw()});
}
function leaderboard(){
  const rows=[...R.realtime,...R.paused];
  $("#ch-realtime").innerHTML='<div class="lbrow axisrow"><span>Player</span><span>Setting</span><span>Success</span><span>Progress</span></div>'+rows.map(r=>`<div class="lbrow"><div><b>${esc(r.name)}</b><small>${esc(r.note||"")}</small></div><span>${r.k?"Real time · 10 min":"Paused · ≤100 steps"}</span>${[r.s,r.p].map(p=>`<div class="meter ${r.k||""}"><i><b style="width:${p}%"></b></i>${percent(p)}</div>`).join("")}</div>`).join("");
}
const featured = [
  ["kingdom_rush", "Three stars · Skydive 2:24 · Human 5:03"],
  ["skyfyre", "Three losses, an upgrade, then a win"],
  ["last_seen_online", "Decode the fountain’s seven symbols"],
  ["zombotron", "Defeat 12 enemies in 4:36"],
  ["snug_near_miss", "Time ran out at 95%"]
];
function feature(){
  const root=$("#featured-list"),hero=$("#feature-play");
  root.innerHTML=featured.map(([id])=>`<button aria-pressed="false"><img alt="" src="${asset("feature-"+id)}.jpg">${esc(byID.get(id).game)}</button>`).join("");
  function choose(i){
    const [id,caption]=featured[i], c=byID.get(id);
    [...root.children].forEach((el,k)=>el.setAttribute("aria-pressed",k===i));
    hero.dataset.watch=c.id;
    hero.setAttribute("aria-label", "Play "+c.game+" at "+c.speed+" speed");
    hero.querySelector("img").src=asset("feature-"+c.id)+".jpg";
    hero.querySelector("strong").textContent=c.game;
    hero.querySelector("small").textContent=caption;
    hero.querySelector(".speed").textContent=c.speed+" speed";
  }
  [...root.children].forEach((btn,i)=>btn.onclick=()=>choose(i));choose(0);
}
function gallery(){
  const order=featured.map(([id])=>id);
  order.splice(1,0,"dusk_child");
  const items=[...order.map(id=>byID.get(id)),...demos.filter(c=>!order.includes(c.id))];
  const [outcome,level,category,more]=["#outcome","#level","#category","#more-clips"].map($);
  selector("#level",Object.entries(DIFF).reverse().map(([k,v])=>[k,v[0].toUpperCase()+v.slice(1)]));
  selector("#category",[...new Set(items.map(c=>c.type))].map(v=>[v,v]));
  let expanded=false;
  const score=c=>`<dl class="score"><dt class="agent">Skydive</dt><dd>${esc(c.s)}</dd><dt class="human">Human</dt><dd>${esc(c.h)}</dd></dl>${c.replayNote?`<small class="demo-note">${esc(c.replayNote)}</small>`:""}`;
  function display(){
    const filtered=items.filter(c=>(!outcome.value||c.success===(outcome.value==="yes"))&&(!level.value||c.d===level.value)&&(!category.value||c.type===category.value));
    const show=expanded||level.value||outcome.value||category.value;
    const visible=show?filtered:filtered.slice(0,order.length);
    more.hidden=!!(level.value||outcome.value||category.value);
    more.textContent=expanded?"Show featured runs":"View all "+items.length+" demos";
    $("#demo-count").textContent=filtered.length?`Showing ${visible.length} of ${filtered.length} runs`:"No runs match these filters. Try another combination.";
    $("#clip-grid").innerHTML=visible.map(c=>`<article id="clip-${c.id}"><button class="preview" data-watch="${c.id}" aria-label="Play ${esc(c.game)}"><img loading="lazy" alt="" src="${asset(c.id)}.jpg"><span class="playmark">${playIcon}</span></button>
    <div class="demotitle"><h3>${esc(c.game)}</h3><small>${DIFF[c.d]} · ${c.speed}</small></div>
    <p>${esc(c.task)}</p>${score(c)}</article>`).join("");
  }
  outcome.onchange=level.onchange=category.onchange=display;
  more.onclick=()=>{expanded=!expanded;display();if(!expanded)$("#clips").scrollIntoView()};
  display();
  const link=c=>c.url?`<a href="${c.url}" target="_blank" rel="noopener noreferrer">${esc(c.game)} ↗</a>`:esc(c.game);
  $("#credits").innerHTML=items.map(link).concat('<a href="https://fizzd.itch.io/a-dance-of-fire-and-ice" rel="noopener noreferrer" target="_blank">A Dance of Fire and Ice ↗</a>').join(" · ");
  const modal=$("#player"), v=modal.querySelector("video");
  function open(c){
    $("#player-name").textContent=c.game;
    $("#player-info").innerHTML=`<p>${esc(c.task)} <small>${DIFF[c.d]} · ${c.speed}</small></p>${score(c)}${c.extra?`<p>${esc(c.extra)}</p>`:""}${c.url?link(c):""}`;
    v.poster=asset(c.id)+".jpg";v.src=asset(c.id)+".mp4";
    v.setAttribute("aria-label",c.game+" gameplay by Skydive");
    modal.showModal();v.play().catch(()=>{});
  }
  document.addEventListener("click",e=>{
    const btn=e.target.closest("[data-watch]");
    if(btn)open(byID.get(btn.dataset.watch));
  });
  $("#close").onclick=()=>modal.close();
  modal.onclick=e=>{
    const rect=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))modal.close();
  };
  modal.onclose=()=>{v.pause();v.removeAttribute("src");v.load()};
  function target(){
    const hash=location.hash.slice(1);
    if(hash==="limits"){outcome.value="no";level.value=category.value="";display();$("#clips").scrollIntoView();return}
    if(hash==="clip-human_vs_skydives"){document.getElementById(hash).scrollIntoView();return}
    if(hash.startsWith("clip-")&&byID.has(hash.slice(5))){
      expanded=true;outcome.value=level.value=category.value="";display();document.getElementById(hash).scrollIntoView();
    }
  }
  target();addEventListener("hashchange",target);
}
// The participant recording stays local. A hosted report uses the participant's
// tile counts beside the agent recording, with exactly the same chapter times.
function rhythm(){
  const video=$("#rhythm-video"), duel=$("#duel"), retry=$("#retry");
  const local=location.protocol==="file:";
  const primary=local?"human_vs_skydives_2x":"offbeats_progress";
  let current="";
  function select(mode,play){
    const second=mode==="offbeats_retry";
    if(mode!==current) {
      current=mode;
      video.pause();
      video.poster=asset(mode===primary && local?"offbeats_title":mode)+".jpg";
      video.src=asset(mode)+".mp4";
      video.setAttribute("aria-label",second?"Skydive attempts 4 and 22, aligned at tile 65":"Human vs. Skydive on A Dance of Fire and Ice 2-X");
      duel.setAttribute("aria-pressed",!second);
      retry.setAttribute("aria-pressed",second);
      $("#duel-text").hidden=second;
      $("#finish-note").hidden=second;
      $("#retry-text").hidden=!second;
      $("#replay-note").textContent=second
        ?"0:14 · Both Skydive attempts play at real speed, aligned at tile 65. The left frame holds after the miss."
        :"1:31 · "+(mode==="human_vs_skydives_2x"?"Human gameplay on the left, Skydive on the right.":"Human progress on the left, Skydive gameplay on the right.")+" Early attempts play at 12×. The final attempts are aligned at normal speed.";
    }
    if(play){
      document.querySelector("#player[open]")?.close();
      video.play().catch(()=>{});
    }
  }
  function start(mode){
    select(mode,true);
    if(video.getBoundingClientRect().top<60 || video.getBoundingClientRect().bottom>innerHeight)
      $("#clip-human_vs_skydives").scrollIntoView({block:"start"});
  }
  video.addEventListener("error",()=>{
    if(current==="human_vs_skydives_2x")select("offbeats_progress",false);
  });
  duel.onclick=$("#compare-players").onclick=()=>start(primary);
  retry.onclick=$("#compare-retries").onclick=()=>start("offbeats_retry");
  $("#watch-comparison").onclick=()=>start(primary);
  $("#player video").addEventListener("play",()=>video.pause());
  select(primary,false);
}

function navigation(){
  const links=$$("#sky-links a"),menu=$("#section-menu");
  selector("#section-menu",links.map(a=>[a.hash,a.textContent]));
  menu.onchange=()=>{if(location.hash===menu.value)$(menu.value).scrollIntoView();else location.hash=menu.value};
  const sections=links.map(a=>$(a.hash));
  let active=-1;
  function update(){
    let idx=0;
    sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<Math.min(innerHeight*.32,230))idx=i});
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)idx=sections.length-1;
    if(active===idx)return;
    active=idx;menu.selectedIndex=idx;
    links.forEach((a,i)=>{a.classList.toggle("on",i===idx); if(i===idx)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")});
  }
  addEventListener("scroll",update,{passive:true});addEventListener("resize",update);update();
}
feature();headline();
switcher("types",p=>comparison("types",D.types,p));
switcher("difficulty",p=>comparison("difficulty",D.difficulty,p));
intervals();progress();curve();scatter();games();leaderboard();gallery();rhythm();navigation();
})();
