"use strict";
const byId = id => document.getElementById(id);
const set = (id,text) => { byId(id).textContent = text; };
const pc = (part,all) => 100 * part / all;
const show = n => n.toFixed(1) + "%";
const escapeHtml = str => str.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const topicsInSample = [...new Set(reviews.map(r=>r.topic).filter(Boolean))];
const checks = {
 C01:"Open an existing photo in a Fieldnote 4.2 note. Try the same photo on 4.1 and record whether the viewer closes.",
 C02:"Drop a pin on the map in 4.2, then pan the map. Compare response time with 4.1 at the same location.",
 C03:"In Fieldnote 4.2, attach one photo to a note, then add a second. Repeat on 4.1 to check for a regression.",
 C04:"Open a shared note from its link, then open it from the notes list. Check whether both paths show a black screen.",
 C05:"Tap Attach in a new note and in an existing note. Record whether the editor closes before the file picker opens.",
 C06:"Request a password reset and open the newest link immediately. Check its expiration time and repeat on 4.1.",
 C07:"Edit a note on a phone, reconnect the tablet, and compare the text and timestamps on both devices.",
 C13:"Open a long saved route in Trailbook 1.6 and repeat on 1.5. Keep this separate from the photo issue in Fieldnote.",
 C14:"Request a sign-in code for a test account. Compare the request time with the delivery log and the time it arrives.",
 C15:"Sign in on a replacement phone with a test account. Record the last successful step and compare it with the original phone.",
 C16:"Create a route and finish a backup. On another device, check the restore date and verify that the new route is present.",
 C17:"Compare receipt IDs and renewal dates in a billing sandbox. Check whether two completed charges cover the same service period.",
 P01:"Save a photo to a note in 4.1, then repeat on 4.2. Record when the editor stops responding, if it does.",
 P02:"Ask someone to find their most recent note without guidance. Record the first control they try.",
 P03:"Create a note on a tablet and edit it on a phone. Check both copies after sync finishes and compare with 4.2.",
 P09:"Restore a valid test subscription in Trailbook 1.5. Compare the receipt expiration date with the access shown in the app.",
 P10:"Sign in with a test account in 1.5, close the app, and reopen it. Repeat in 1.6 and compare session persistence."
};
let app="All apps",topic="Crashes",period="current",idx=0,brief="";
function toggle(id,active) {
  for(const b of byId(id).querySelectorAll("button")) b.setAttribute("aria-pressed",String((b.dataset.topic || b.textContent).toLowerCase()===active.toLowerCase()));
}
function selected() {return reviews.filter(r=>app==="All apps"||r.app===app)}
function refreshChart(){
  const group=selected(),now=group.filter(r=>r.period==="current"),prev=group.filter(r=>r.period==="previous");
  const rate=rows=>pc(rows.filter(r=>r.topic).length,rows.length);
  const diff=rate(now)-rate(prev);
  set("rate",show(rate(now)));set("then",show(rate(prev)));set("change",(diff>0?"+":"")+diff.toFixed(1)+" pp");
  const topics=topicsInSample.map(key=>({key,n:now.filter(r=>r.topic===key).length,p:prev.filter(r=>r.topic===key).length})).filter(x=>x.n+x.p).sort((a,b)=>b.n-a.n||b.p-a.p);
  byId("topics").innerHTML=topics.map(t=>{
    const a=pc(t.n,now.length),b=pc(t.p,prev.length);
    return '<button class="topic" data-topic="'+escapeHtml(t.key)+'" aria-label="'+escapeHtml(t.key)+', '+t.n+' of '+now.length+' now, '+t.p+' of '+prev.length+' previously"><b>'+escapeHtml(t.key)+'</b><span class="bar"><em style="width:'+a+'%"></em><s style="left:'+b+'%"></s></span><span class="percent">'+show(a)+'</span></button>';
  }).join("");
  toggle("apps",app);
  chooseTopic(topics[0].key);
}
function chooseTopic(key){
  topic=key;period=selected().some(x=>x.topic===key&&x.period==="current")?"current":"previous";idx=0;render();
}
function render(){
  const active=selected().filter(r=>r.topic===topic);
  const match=active.filter(r=>r.period===period),r=match[idx];
  const n=active.filter(r=>r.period==="current").length;
  toggle("topics",topic);toggle("periods",period);
  set("counter",n+" current   /   "+(active.length-n)+" previous");
  set("topic",topic);
  const hint=checks[r?.id];
  const stars=r?Number(r.rating):0;
  byId("quotes").innerHTML=r?
    '<div class="stars" aria-label="'+stars+' of 5 stars"><b>'+'★'.repeat(stars)+'</b>'+'★'.repeat(5-stars)+'</div><blockquote>“'+escapeHtml(r.review)+'”</blockquote><div class="source">'+[r.id,r.app+" "+r.version,r.store].map(escapeHtml).join(" · ")+'</div>':
    '<p>No low ratings in this topic for the selected period. Switch periods to read the other reviews.</p>';
  set("page",match.length?(idx+1)+" of "+match.length:"0 of 0");
  byId("back").disabled=idx===0;byId("next").disabled=idx>=match.length-1;
  set("check",r?hint:"Compare both periods before closing an issue. A small sample can hide a recurring problem.");
  brief=r?["Fictional review · "+r.id+" · "+topic,r.app+" "+r.version+" · "+r.store+" · "+r.rating+"/5",r.review,"Suggested check — "+hint].join("\n"):"";
  const copy=byId("copy");
  copy.hidden=!r;copy.textContent="Copy issue brief";byId("manual-copy")?.remove();
}
byId("apps").onclick=e=>{const b=e.target.closest("button");if(b){app=b.textContent;refreshChart()}};
byId("topics").onclick=e=>{const b=e.target.closest("button");if(b)chooseTopic(b.dataset.topic)};
byId("periods").onclick=e=>{const b=e.target.closest("button");if(b){period=b.textContent.toLowerCase();idx=0;render()}};
byId("back").onclick=()=>{if(idx>0){idx--;render()}};
byId("next").onclick=()=>{idx++;render()};
byId("copy").onclick=async()=>{
  try{await navigator.clipboard.writeText(brief);set("copy","Copied");}
  catch{byId("manual-copy")?.remove();const box=document.createElement("textarea");box.value=brief;box.id="manual-copy";box.setAttribute("aria-label","Issue brief to copy");box.style.cssText="display:block;width:100%;height:9rem;margin-top:12px";box.readOnly=true;byId("copy").after(box);box.select();set("copy","Select and copy below");}
};
refreshChart();
