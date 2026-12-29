(async function(){
const {CATEGORIES,NAMES,ITEMS,STATUS,HIDDEN,aed,cost,missing,isWeekend}=Core;
const $=i=>document.getElementById(i);
const DEMO=new URLSearchParams(location.search).has("demo");
let DATA;
try{DATA=await (await fetch(DEMO?"data/demo.json":"data/venues.json")).json()}catch(e){$("page").innerHTML='<div class="card">Couldn\'t load the venue list. Check your connection and reload.</div>';return}
if(DEMO)document.querySelector(".demo").innerHTML="<b>Demonstration data.</b> Every venue, package and price shown here is made up. <a href='./'>Leave demo</a>";
const SKEY=DEMO?"bp-saved-demo":"bp-saved";
const V=Object.fromEntries(DATA.venues.filter(v=>!HIDDEN.includes(v.status)).map(v=>[v.id,v]));
const K=DATA.packages.filter(p=>!p.archived&&!HIDDEN.includes(p.status)&&V[p.venueId]);
const kg=id=>K.find(p=>p.id===id),packs=v=>K.filter(p=>p.venueId===v);
const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const uniq=a=>[...new Set(a.filter(Boolean))].sort();
const AREAS=uniq(Object.values(V).map(v=>v.area)),THEMES=uniq(K.flatMap(p=>p.themes)),ACTS=Object.keys(NAMES).filter(a=>K.some(p=>p.activities.includes(a)));
const nextSat=()=>{const d=new Date();d.setDate(d.getDate()+28);d.setDate(d.getDate()+(6-d.getDay()+7)%7);return d.toLocaleDateString("en-CA")};
const blank=()=>({q:"",age:"",kids:15,adults:10,adultFood:false,budget:"",date:nextSat(),areas:[],acts:[],add:[],must:false,theme:"",full:false,ownFood:false,perChild:"",setting:"",room:false,seating:false,hours:"",ownCake:false,sort:"match"});
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
let saved=store(SKEY)||{p:[],v:[]};
const S={view:"home",id:null,f:blank(),cmp:(store(DEMO?"bp-compare-demo":"bp-compare")||[]).filter(kg).slice(0,4),calc:{id:(K.find(p=>p.weekend!=null&&p.weekday!=null)||K[0]).id,kids:15,adults:10,date:nextSat(),adultFood:false,add:[],other:0},idea:{age:6,love:"",acts:[],areas:[],setting:"",who:"",kids:15,budget:4000,len:"any"},diff:false,fo:false,shared:[]};
const P={home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',compare:'<rect x="3" y="4" width="13" height="16" rx="2"/><rect x="8" y="2" width="13" height="16" rx="2"/>',calc:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2"/>',save:'<path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.8 2.6Z"/>',filter:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="#fff"/><circle cx="15" cy="12" r="2" fill="#fff"/><circle cx="8" cy="18" r="2" fill="#fff"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/>',pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'};
const CAT={play:["#6344d6","#efeaff",'<circle cx="12" cy="12" r="8"/><path d="M12 4c3 3 3 13 0 16M4 12h16"/>'],
jump:["#1a548a","#e8f4ff",'<circle cx="12" cy="5" r="2"/><path d="M12 8v5l-3 3M12 13l3 3M8 9l4 1 4-1M4 20h16"/>'],
softplay:["#9c2f26","#ffeeea",'<rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/><circle cx="12" cy="7" r="4"/>'],
action:["#176b4a","#e6f7f1",'<path d="M6 21V4M6 4h11l-2.5 4L17 12H6"/>'],
art:["#8a2d6b","#fdeaf6",'<path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.500-2.500S14 16 16 16h2a3 3 0 0 0 3-3c0-6-4-10-9-10Z"/><path d="M7.500 11h.01M11 7.500h.01M15.500 8h.01"/>'],
science:["#0f6b78","#e3f5f7",'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9"/>'],
gaming:["#3d35a8","#ecebff",'<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01"/>'],
spa:["#a3285b","#ffeaf2",'<path d="m12 3 2 5.500L20 10l-6 1.500L12 18l-2-6.500L4 10l6-1.500Z"/><path d="M18 16v4M16 18h4"/>'],
character:["#8a4b0f","#fff1d9",'<path d="M4 5h16v6a8 8 0 0 1-16 0Z"/><path d="M8.500 10h.01M15.500 10h.01M8.500 14c2 1.500 5 1.500 7 0"/>'],
sport:["#2f6b1f","#eaf6e3",'<circle cx="12" cy="12" r="8.500"/><path d="m12 8 4 3-1.500 4.500h-5L8 11ZM12 3.500V8M16 11l4-1.500M14.500 15.500 17 19M9.500 15.500 7 19M8 11 4 9.500"/>']};
const cat=k=>CAT[k]||CAT.play;
const svg=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${cat(k)[2]}</svg>`;
const actTag=k=>`<span class="act-tag" style="color:${cat(k)[0]};background:${cat(k)[1]}">${svg(k)}${NAMES[k]||k}</span>`;
const actTags=l=>l.length?`<div class="chips tight">${l.map(actTag).join("")}</div>`:'<span class="muted">Activities not recorded</span>';
const illus=(acts,big)=>{const k=acts[0]||"play";return`<div class="ill ${big?"big":""}" style="color:${cat(k)[0]};background:linear-gradient(135deg,${cat(k)[1]},#fff)"><div>${(acts.length?acts:["play"]).slice(0,3).map(svg).join("")}</div><span>Illustration, not a venue photo</span></div>`};
const venueActs=id=>uniq(packs(id).flatMap(p=>p.activities));
const facilities=id=>{const l=packs(id),v=V[id];return[...(v.facilities||[]),l.some(p=>p.partyRoom)&&"Party room",l.some(p=>p.parentSeating)&&"Parent seating",l.some(p=>p.outsideCake===true)&&"Own cake allowed",v.setting&&v.setting+" venue"].filter(Boolean)};
const facTags=id=>facilities(id).length?`<div class="chips tight">${facilities(id).map(t=>`<span class="tag sample">${esc(t)}</span>`).join("")}</div>`:'<span class="muted">Facilities not recorded yet</span>';
const directions=v=>"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent([v.name,v.address||v.area,"Dubai"].join(", "));
const ico=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
const tag=(c,t)=>`<span class="tag ${c}">${t}</span>`,ask=tag("unk","Ask the venue");
const badge=r=>tag(...STATUS[r.status]);
const rows=a=>`<div class="rows">${a.map(([k,v])=>`<div><span class="muted">${k}</span><span>${v}</span></div>`).join("")}</div>`;
const ages=p=>p.ageMin==null&&p.ageMax==null?"not stated":p.ageMax==null?`${p.ageMin}+`:`${p.ageMin??1}–${p.ageMax}`;
const venueAges=id=>{const a=packs(id);return a.some(p=>p.ageMin==null&&p.ageMax==null)?"not stated":ages({ageMin:Math.min(...a.map(p=>p.ageMin??1)),ageMax:a.some(p=>p.ageMax==null)?null:Math.max(...a.map(p=>p.ageMax))})};
const fitsAge=(p,a)=>!a||((p.ageMin==null||a>=p.ageMin)&&(p.ageMax==null||a<=p.ageMax));
const item=(p,k)=>{const x=p.items[k];return!x?tag("unk","? Ask"):x[0]==="inc"?tag("inc","✓ Included"):x[0]==="exc"?tag("exc","✕ Not included"):tag("opt",`+ ${x[3]?"from ":""}${aed(x[1])}${x[2]==="child"?" / child":""}`)};
const query=(o={})=>({date:S.f.date,kids:+S.f.kids||1,adults:+S.f.adults||0,adultFood:S.f.adultFood,add:S.f.add,...o});
const money=c=>!c?"Not offered that day":(c.unknown.length?"From ":"")+aed(c.total);
const listed=p=>{const a=[p.weekday,p.weekend].filter(x=>x!=null);return`${aed(Math.min(...a))} ${p.priceType==="package"?`for ${p.minChildren} children`:"per child"}`};
const minimum=p=>p.minChildren>1?`${p.minChildren} children`:"not stated";
const duration=p=>p.durationHours?`${p.durationHours} hours`:"not stated";
const limits=p=>[`Ages ${ages(p)}`,p.heightMinCm?`height ${p.heightMinCm} cm or more`:"height limits not stated",p.outsideFood===false?"no outside food":"",p.weekend==null?"Mon–Thu only":"",p.weekday==null?"Fri–Sun only":""].filter(Boolean).join(" · ");
const img=(x,c="")=>`<div class="photo ${c}"><img src="${esc(x.src)}" alt="${esc(x.alt)}" loading="lazy" decoding="async"></div>`;
const photoOf=p=>{const x=V[p.venueId].photos?.[0];return x?img(x):illus(p.activities)};
const day=d=>isWeekend(d)?"Fri–Sun price":"Mon–Thu price";
const saveBtn=(t,id,label)=>{const on=saved[t].includes(id);return`<button class="save" data-save="${t}:${id}" aria-pressed="${on}" aria-label="${on?"Remove from":"Add to"} shortlist">${ico("save")}${label?`<span>${on?"Saved":"Save"}</span>`:""}</button>`};
const cmpBtn=id=>{const on=S.cmp.includes(id),full=!on&&S.cmp.length>=4;return`<button class="btn small ${on?"on":"sec"}" data-cmp="${id}" aria-pressed="${on}" ${full?"disabled":""}>${on?"✓ Comparing":full?"4 selected":"+ Compare"}</button>`};
function pkg(p,why,more){const v=V[p.venueId],q=query(),c=cost(p,q),over=c&&+S.f.budget&&c.total>+S.f.budget;
 return`<article class="card pkg" style="border-top:4px solid ${cat(p.activities[0])[0]}">${photoOf(p)}<div class="head"><div><h3>${esc(p.name)}</h3><div class="muted">${esc(v.name)} · ${esc(v.area)}</div></div>${saveBtn("p",p.id)}</div>
 <div><div class="muted">${DEMO?"Demo price":p.status==="venue_confirmed"?"Venue-confirmed price":"Listed price, not confirmed"}: from ${listed(p)}</div><div class="price">${money(c)}</div><div class="muted">${c?`estimate for ${q.kids} children, ${day(q.date)}`:"Change the date to see an estimate"}</div>${over?`<div class="tag exc">${aed(c.total-S.f.budget)} over budget</div>`:""}</div>
 <div>${badge(p)}</div>${actTags(p.activities)}
 <div class="facts muted"><span><b>Duration</b> ${duration(p)}</span><span><b>Minimum</b> ${minimum(p)}</span><span><b>Restrictions</b> ${limits(p)}</span></div>
 ${c&&c.unknown.length?`<div class="muted">Ask the venue about: ${esc(c.unknown.join(", "))}</div>`:""}
 ${why?`<div class="match">${why}</div>`:""}<div class="act"><a class="btn small" href="#package/${p.id}">View details</a>${cmpBtn(p.id)}</div>
 ${more?`<a class="muted" href="#venue/${p.venueId}">${more} more at ${esc(v.name)}</a>`:""}</article>`}
const grid=a=>`<div class="grid">${a.join("")}</div>`;
// Every filter must match; matched choices are shown as the reason.
function matches(f){const out=[];
 for(const p of K){const v=V[p.venueId],m=[];
  if(f.q&&!`${p.name} ${v.name} ${v.area} ${p.activities.map(a=>NAMES[a])} ${p.themes}`.toLowerCase().includes(f.q.toLowerCase()))continue;
  if(f.age){if(!fitsAge(p,+f.age))continue;if(p.ageMin!=null||p.ageMax!=null)m.push("age")}
  if(p.maxChildren&&+f.kids>p.maxChildren)continue;
  if(f.acts.length){if(!f.acts.some(a=>p.activities.includes(a)))continue;m.push("activities")}
  if(f.theme){if(!p.themes.includes(f.theme))continue;m.push("theme")}
  if(f.full){if(!p.fullDay)continue;m.push("full-day play")}
  if(f.ownFood&&p.outsideFood===false)continue;
  if(f.ownCake&&p.outsideCake===false)continue;
  if(f.must&&f.add.some(k=>!["inc","opt"].includes(p.items[k]?.[0])))continue;
  const unsure=[];
  if(f.setting){if(!v.setting)unsure.push("indoor or outdoor");else if(v.setting!==f.setting&&v.setting!=="Both")continue;else m.push(f.setting.toLowerCase())}
  if(f.room){if(p.partyRoom===false)continue;p.partyRoom?m.push("party room"):unsure.push("party room")}
  if(f.seating){if(p.parentSeating===false)continue;p.parentSeating?m.push("parent seating"):unsure.push("parent seating")}
  if(f.hours){if(!p.durationHours)unsure.push("duration");else if(p.durationHours!==+f.hours)continue;else m.push("duration")}
  if(f.ownCake&&p.outsideCake==null)unsure.push("outside cake");
  const c=cost(p,{date:f.date,kids:+f.kids||1,adults:+f.adults||0,adultFood:f.adultFood,add:f.add});if(!c)continue;
  const over=(+f.budget>0&&c.total>+f.budget)||(+f.perChild>0&&c.total/(+f.kids||1)>+f.perChild);if((+f.budget>0||+f.perChild>0)&&!over)m.push(c.unknown.length?"budget so far":"budget");
  if(f.areas.includes(v.area))m.push("area");
  out.push({p,c,m,unsure,over,far:f.areas.length&&!f.areas.includes(v.area)})}
 const nm=x=>V[x.p.venueId].name,ar=x=>V[x.p.venueId].area;
 return out.sort(f.sort==="cost"?(a,b)=>a.c.total-b.c.total:f.sort==="costd"?(a,b)=>b.c.total-a.c.total:f.sort==="area"?(a,b)=>ar(a).localeCompare(ar(b))||nm(a).localeCompare(nm(b))||a.c.total-b.c.total:(a,b)=>b.m.length-a.m.length||a.unsure.length-b.unsure.length||a.c.unknown.length-b.c.unknown.length||V[a.p.venueId].name.localeCompare(V[b.p.venueId].name)||a.c.total-b.c.total)}
const onePerVenue=l=>{const seen=new Set();return l.filter(x=>!seen.has(x.p.venueId)&&seen.add(x.p.venueId))};
function results(){const all=matches(S.f),card=x=>pkg(x.p,[x.m.length?`Matches your ${x.m.join(", ")}.`:"",x.unsure.length?`Not recorded yet, so ask: ${x.unsure.join(", ")}.`:""].join(" ").trim(),all.filter(y=>y.p.venueId===x.p.venueId).length-1||0);
 const within=onePerVenue(all.filter(x=>!x.over&&!x.far)),far=onePerVenue(all.filter(x=>!x.over&&x.far&&!within.some(y=>y.p.venueId===x.p.venueId))),over=onePerVenue(all.filter(x=>x.over&&!all.some(y=>y.p.venueId===x.p.venueId&&!y.over)));
 return`<p class="muted">One package per venue. ${{cost:"Lowest estimate first.",costd:"Highest estimate first.",area:"Grouped by area, A to Z."}[S.f.sort]||"Most of your choices matched first."} No venue can pay to move up.</p>
 ${within.length?grid(within.map(card)):`<div class="card">We couldn't find an exact match. Try widening your budget, location or activity preferences.</div>`}
 ${far.length?`<h2>Further away, but otherwise suitable</h2>${grid(far.map(card))}`:""}${over.length?`<h2>Over your budget</h2>${grid(over.map(card))}`:""}`}
const opts=(list,cur)=>list.map(([v,t])=>`<option value="${esc(v)}" ${String(cur)===String(v)?"selected":""}>${esc(t)}</option>`).join("");
const sel=(label,o,key,list)=>`<label class="field">${label}<select data-m="${o}.${key}">${opts(list,S[o][key])}</select></label>`;
const inp=(label,o,key,type="number",ph="")=>`<label class="field">${label}<input type="${type}" ${type==="number"?'inputmode="numeric" min="0"':""} data-m="${o}.${key}" value="${esc(S[o][key])}" placeholder="${ph}"></label>`;
const chips=(o,key,list)=>`<div class="chips">${list.map(([v,t])=>`<button class="chip" data-chip="${o}.${key}" data-v="${esc(v)}" aria-pressed="${S[o][key].includes(v)}">${esc(t)}</button>`).join("")}</div>`;
const check=(label,o,key,note="")=>`<label class="check"><input type="checkbox" data-m="${o}.${key}" ${S[o][key]?"checked":""}><span>${label}</span><span class="muted">${note}</span></label>`;
const lbl=t=>`<div class="field" style="margin-bottom:6px">${t}</div>`;
const ADD=["meal","drinks","cake","host","decor","face","show","bags"];
const tile=(h,img,t,d,bg)=>`<a class="tile" href="${h}"><span style="background:${bg}"><img src="assets/${img}.png" alt=""></span><b>${t}</b><small>${d}</small></a>`;
const views={
home:()=>`<section class="hero"><div><h1>Find the right birthday celebration for your child.</h1><p>Discover, compare and plan children's birthday parties across Dubai. Find experiences that fit your child's interests, your budget and your family's requirements.</p><div class="btns"><a class="btn" href="#explore">Explore birthday venues</a><a class="btn sec" href="#compare">Compare packages</a></div></div><img src="assets/cake.png" alt=""></section>
<h2>Plan it your way</h2><div class="tiles">${tile("#ideas","gifts","Build a party idea","Three ideas for your child","#ffeeea")}${tile("#venues","play","All venues","What each place offers","#efeaff")}${tile("#invite","balloons","Make an invite","Pick a design and share","#e8f4ff")}${tile("#cost","cake","Cost calculator","Add your extras","#e6f7f1")}</div>
<h2>What do they love?</h2><div class="chips">${ACTS.map(a=>`<button class="chip" data-love="${a}" style="color:${cat(a)[0]}">${svg(a)}<span style="color:var(--navy)">${NAMES[a]}</span></button>`).join("")}</div>
<h2>How it works</h2><div class="steps">${[["Tell us what you're looking for","Age, guests, budget, activities and area."],["Compare","See what's included, what costs extra and what needs confirmation."],["Shortlist and contact","Save options, then confirm with the venue."]].map((s,i)=>`<div class="card"><b>${i+1}</b><div><h3>${s[0]}</h3><div class="muted">${s[1]}</div></div></div>`).join("")}</div>
<p class="muted">Clear package details. Transparent costs. Choices based on what matters to your family.</p>`,
explore:()=>`<h1>Explore birthday venues</h1><button class="btn sec fopen" data-fo="1">${ico("filter")} Filters</button>
<div class="cols" style="margin-top:12px"><aside class="filters ${S.fo?"open":""}"><h3>Tell us about your party</h3>
<div class="two">${inp("Child's age","f","age","number","Any")}${inp("Budget (AED)","f","budget","number","Any")}</div><div class="two">${inp("Children","f","kids")}${inp("Adults","f","adults")}</div>${inp("Budget per child (AED)","f","perChild","number","Any")}
${inp("Party date","f","date","date")}
<div>${lbl("Areas (none means anywhere)")}${chips("f","areas",AREAS.map(a=>[a,a]))}</div>
<div>${lbl("Activities")}${chips("f","acts",ACTS.map(a=>[a,NAMES[a]]))}</div>
${sel("Theme","f","theme",[["","No preference"],...THEMES.map(t=>[t,t])])}
<div>${lbl("Include in the price")}${chips("f","add",ADD.map(k=>[k,ITEMS[k]]))}${check("Only show packages that list all of these","f","must")}</div>
<div class="two">${sel("Indoor / outdoor","f","setting",[["","Either"],["Indoor","Indoor"],["Outdoor","Outdoor"]])}${sel("Party duration","f","hours",[["","Any"],["2","2 hours"],["2.5","2.5 hours"],["3","3 hours"]])}</div>
<div>${check("Party room needed","f","room")}${check("Parent seating needed","f","seating")}${check("We want to bring our own cake","f","ownCake")}${check("Food for adults","f","adultFood")}${check("Full-day play","f","full")}${check("We want to bring our own food","f","ownFood")}</div>
<button class="link" data-reset>Clear all filters</button><p class="muted">Maximum travel time isn't offered yet: it needs a paid or limited map routing service. Use areas for now.</p>
<div class="apply"><button class="btn" data-fo="0">Show results</button></div></aside>
<div><div class="two" style="margin-bottom:8px">${inp("Search","f","q","search","Venue or activity")}${sel("Sort by","f","sort",[["match","Relevance"],["cost","Price: low to high"],["costd","Price: high to low"],["area","Location: A to Z"]])}</div><div id="res">${results()}</div></div></div>`,
venues:()=>`<h1>All venues</h1><p class="muted">${Object.keys(V).length} venues, A to Z. No venue can pay to be listed higher.</p>${grid(Object.values(V).sort((a,b)=>a.name.localeCompare(b.name)).map(v=>`<a class="card vcard" href="#venue/${v.id}">${v.photos[0]?img(v.photos[0]):illus(venueActs(v.id))}<h3>${esc(v.name)}</h3><div class="muted">${ico("pin")} ${esc(v.area)}</div>${actTags(venueActs(v.id))}${facTags(v.id)}<div class="muted">Ages ${venueAges(v.id)} · ${packs(v.id).length} packages</div></a>`))}`,
venue:()=>{const v=V[S.id],a=packs(S.id);if(!v)return views.venues();const u=f=>uniq(a.map(f)),acts=venueActs(v.id),themes=uniq(a.flatMap(p=>p.themes));
 return`<a class="link" href="#venues">← All venues</a>${v.photos[0]?img(v.photos[0],"big"):illus(acts,1)}
 ${v.photos.length>1?`<div class="gallery">${v.photos.slice(1).map(x=>img(x)).join("")}</div>`:v.photos.length?"":'<p class="muted">No venue photos yet. They are added only with the venue\'s permission.</p>'}
 <div class="head"><h1>${esc(v.name)}</h1>${saveBtn("v",v.id,1)}</div><p class="muted">${ico("pin")} ${esc(v.area)}, Dubai</p>
 <div class="actions"><a class="btn small" target="_blank" rel="noopener" href="${directions(v)}">Directions</a><a class="btn small sec" href="#venue/${v.id}" data-jump="vp">${a.length} packages</a></div>
 <h2>Activities</h2>${actTags(acts)}${themes.length?`<p class="muted">Themes listed: ${esc(themes.join(", "))}</p>`:""}
 <h2>Facilities</h2>${facTags(v.id)}
 <h2>Good to know</h2><div class="card">${rows([["Ages",venueAges(v.id)],["Adults",u(p=>p.adultNote).map(esc).join("; ")||"Entry rules not published"],["Outside cake",a[0].outsideCake===true?"Allowed":a[0].outsideCake===false?"Not allowed":ask],["Outside food",a[0].outsideFood===false?"Not allowed":a[0].outsideFood===true?"Allowed":ask],["Address",esc(v.address)||ask],["Phone",esc(v.phone)||ask],["Website",v.website?`<a href="${esc(v.website)}" rel="noopener" target="_blank">Open</a>`:ask]])}</div>
 <h2 id="vp">Birthday packages</h2>${grid(a.map(p=>pkg(p)))}
 <h2>Source and checks</h2><div class="card">${rows([["Status",badge(v)],["Source",esc(v.source)],["Collected",v.collected],["Last verified",v.lastVerified||"Not yet"]])}<p class="muted">Still to confirm: ${uniq(a.flatMap(missing)).join(", ")||"nothing listed"}.</p></div>
 <p><button class="btn sec" data-invite="${v.id}">Make an invite for this venue</button></p>`},
package:()=>{const p=kg(S.id);if(!p)return views.venues();const v=V[p.venueId],pr=n=>n==null?ask:aed(n)+(p.priceType==="per_child"?" per child":"");
 const names=st=>Object.keys(ITEMS).filter(k=>p.items[k]?.[0]===st),sec=(h,body)=>`<h2>${h}</h2><div class="card">${body}</div>`,it=k=>[ITEMS[k],item(p,k)];
 const inc=names("inc"),about=[p.durationHours?`A ${p.durationHours}-hour party`:"A party package",`at ${v.name}`,p.activities.length?`with ${p.activities.map(x=>NAMES[x].toLowerCase()).join(", ")}`:""].join(" ").trim()+"."+(inc.length?` Listed as included: ${inc.map(k=>ITEMS[k].toLowerCase()).join(", ")}.`:"");
 const acts=`<div class="actions"><button class="btn small" data-calc="${p.id}">${ico("calc")} Estimate cost</button>${cmpBtn(p.id)}${saveBtn("p",p.id,1)}</div>`;
 return`<a class="link" href="#venue/${v.id}">← ${esc(v.name)}</a>${photoOf(p)}<h1>${esc(p.name)}</h1><p class="muted">${esc(v.name)} · ${esc(v.area)}</p><div>${badge(p)}</div><p>${esc(about)}</p>${acts}
 ${sec("Price",rows([["Pricing applies to",p.priceType==="package"?`${p.minChildren} children`:"each child"],["Mon–Thu",p.weekday==null&&p.weekend!=null?"Not offered":pr(p.weekday)],["Fri–Sun",p.weekend==null&&p.weekday!=null?"Not offered":pr(p.weekend)],...(p.socksPerChild?[["Socks",aed(p.socksPerChild)+" per child"]]:[]),["VAT",p.vat==="add_5"?"5% added":"Assumed included, confirm"]]))}
 ${sec("Duration and age",rows([["Duration",p.durationHours?duration(p):ask],["Party time",esc(p.partyTime)],["Play access",esc(p.playAccess)],["Ages",ages(p)==="not stated"?ask:ages(p)]]))}
 ${sec("Guests",rows([["Minimum children",p.minChildren>1?p.minChildren:ask],["Maximum children",p.maxChildren??ask],p.priceType==="package"?["Each extra child",p.extraChild!=null?aed(p.extraChild):ask]:["Birthday child",p.birthdayChildFree?"Free":"Counted"],["Adults",esc(p.adultNote)||ask]]))}
 ${sec("Activities and entertainment",actTags(p.activities)+rows([["Themes",p.themes.length?esc(p.themes.join(", ")):ask],it("host"),it("show"),it("face")]))}
 ${sec("Food and drinks",rows([it("meal"),it("drinks"),["Cake",p.cakeNote?esc(p.cakeNote):item(p,"cake")],["For adults",esc(p.adultIncluded)||(p.adultFoodPrice?`Food from ${aed(p.adultFoodPrice)}`:ask)],["Outside cake",p.outsideCake===true?"Allowed":p.outsideCake===false?"Not allowed":ask],["Outside food",p.outsideFood===false?"Not allowed":p.outsideFood===true?"Allowed":ask]]))}
 ${sec("Room and decoration",rows([["Party room",p.partyRoom?"Yes":p.partyRoom===false?"No":ask],["Parent seating",p.parentSeating?"Yes":p.parentSeating===false?"No":ask],it("decor")]))}
 ${sec("Gifts and party bags",rows([it("bags")]))}
 ${sec("Included extras",inc.length?`<div class="chips tight">${inc.map(k=>`<span class="tag inc">✓ ${ITEMS[k]}</span>`).join("")}</div>`:'<span class="muted">Nothing is listed as included.</span>')}
 ${sec("Optional extras",names("opt").length?rows(names("opt").map(it)):'<span class="muted">No priced extras are listed.</span>')}
 ${sec("Restrictions and conditions",rows([["Height limits",p.heightMinCm?p.heightMinCm+" cm or more":ask],["Days",p.weekend==null?"Mon–Thu only":p.weekday==null?"Fri–Sun only":"Any day listed"],["Deposit and cancellation",ask]])+(p.notes?`<p>${esc(p.notes)}</p>`:""))}
 ${sec("Source",rows([["Status",badge(p)],["Source",esc(p.source)],["Collected",p.collected],["Last verified",p.lastVerified||"Not yet"]]))}
 <div style="margin-top:16px">${acts}<p><button class="btn small sec" data-invite="${v.id}">Make an invite</button></p></div>`},
compare:()=>{const ps=S.cmp.map(kg).filter(Boolean);if(ps.length<2)return`<h1>Compare your shortlisted packages</h1><div class="card"><p>Pick 2 to 4 packages. ${ps.length} selected.</p><a class="btn" href="#explore">Choose packages</a></div>`;
 const c=p=>cost(p,query()),C=["#d9d0fb","#cbe4fa","#ffd3cf","#cdeee2"],V_=p=>V[p.venueId];
 const list=(p,st)=>Object.keys(ITEMS).filter(k=>(p.items[k]?.[0]||"unk")===st).map(k=>ITEMS[k]).join(", ")||"—";
 const R=[["Venue",p=>esc(V_(p).name)],["Area",p=>esc(V_(p).area)],["Verification",badge],["Estimated total",p=>`<b>${money(c(p))}</b>`],["Per child",p=>{const x=c(p);return!x||x.unknown.length?"Not reliable yet":aed(x.total/Math.max(+S.f.kids,p.minChildren))}],
 ["Pricing conditions",p=>`From ${listed(p)}; minimum ${minimum(p)}${p.maxChildren?`, maximum ${p.maxChildren}`:""}; ${p.vat==="add_5"?"plus 5% VAT":"VAT assumed included"}${p.weekend==null?"; Mon–Thu only":p.weekday==null?"; Fri–Sun only":""}`],
 ["Age suitability",p=>ages(p)==="not stated"?ask:ages(p)],["Activities",p=>actTags(p.activities)],["Entertainment",p=>item(p,"show")],["Face painting",p=>item(p,"face")],["Children's food",p=>item(p,"meal")],["Drinks",p=>item(p,"drinks")],["Adult food",p=>esc(p.adultIncluded)||(p.adultFoodPrice?"From "+aed(p.adultFoodPrice):ask)],["Adults and entry",p=>esc(p.adultNote)||ask],
 ["Decorations",p=>item(p,"decor")],["Cake",p=>esc(p.cakeNote)||item(p,"cake")],["Gifts and party bags",p=>item(p,"bags")],["Host",p=>item(p,"host")],["Duration",duration],["Party room",p=>p.partyRoom?tag("inc","✓ Yes"):ask],["Parent seating",p=>p.parentSeating?tag("inc","✓ Yes"):ask],["Play access",p=>esc(p.playAccess)],
 ["Additional charges",p=>[p.vat==="add_5"&&"5% VAT",p.socksPerChild&&`socks ${aed(p.socksPerChild)} per child`,p.adultFee&&`extra adults ${aed(p.adultFee)} each`,p.extraChild&&`extra children ${aed(p.extraChild)} each`].filter(Boolean).join("; ")||"None listed. Ask the venue."],["Important restrictions",limits],["Optional extras",p=>list(p,"opt")],["Unknown",p=>esc([...list(p,"unk").split(", "),...missing(p)].filter((x,i,a)=>x!=="—"&&a.indexOf(x)===i).join(", "))||"—"],["Still to ask for your party",p=>esc(c(p)?.unknown.join(", "))||"—"]];
 return`<h1>Compare your shortlisted packages</h1><p class="muted">Totals are for ${S.f.kids} children on ${S.f.date}. Unknown information is shown, never assumed.</p><div class="chips tight">${tag("inc","✓ Included")}${tag("opt","+ Optional")}${tag("exc","✕ Not included")}${tag("unk","? Unknown")}</div>
 <label class="check" style="border:0"><input type="checkbox" data-m="x.diff" ${S.diff?"checked":""}><span>Show only rows that differ</span></label>
 <div style="--n:${ps.length}"><div class="legend">${ps.map((p,i)=>`<div style="--c:${C[i]}"><span class="n">${i+1}</span><br><a href="#package/${p.id}">${esc(p.name)}</a><br><button class="link muted" data-cmp="${p.id}">Remove</button></div>`).join("")}</div>
 ${R.map(([n,f])=>{const t=ps.map(f),d=new Set(t.map(String)).size>1;return S.diff&&!d?"":`<section class="crow"><h3>${n}</h3><div class="vals">${t.map((x,i)=>`<div style="--c:${C[i]}"><span class="n">${i+1}</span><span>${x}</span></div>`).join("")}</div></section>`}).join("")}</div>`},
cost:()=>{const q=S.calc,p=kg(q.id);
 const step=(n,k)=>`<div class="step"><span>${n}</span><span class="step"><button data-step="${k}" data-d="-1" aria-label="Fewer ${n}">−</button><input type="number" inputmode="numeric" min="0" data-m="calc.${k}" value="${q[k]}" aria-label="${n}"><button data-step="${k}" data-d="1" aria-label="More ${n}">+</button></span></div>`;
 const hint=k=>{const x=p.items[k];return!x?"price unknown":x[0]==="inc"?"included":x[0]==="exc"?"not included":`+${aed(x[1])}${x[2]==="child"?"/child":""}`};
 const we=isWeekend(q.date);
 return`<h1>Estimate your celebration cost</h1><p class="muted">Estimates are not booking quotes. Confirm final prices and conditions with the venue.</p>
 <div id="sum">${summary()}</div>
 <div class="card"><label class="field">Package<select data-m="calc.id">${opts(K.map(x=>[x.id,`${V[x.venueId].name} · ${x.name}`]).sort((a,b)=>a[1].localeCompare(b[1])),q.id)}</select></label>
 <div class="field" style="margin-top:10px">Day type</div><div class="chips"><button class="chip" data-day="0" aria-pressed="${!we}">Mon–Thu</button><button class="chip" data-day="1" aria-pressed="${we}">Fri–Sun</button></div>
 <div style="margin-top:10px">${inp("Party date","calc","date","date")}</div>${step("Children","kids")}${step("Adults","adults")}</div>
 <h2>Extras</h2><div class="card"><div class="chips">${ADD.map(k=>`<button class="chip" data-chip="calc.add" data-v="${k}" aria-pressed="${q.add.includes(k)}">${ITEMS[k]} <small>${hint(k)}</small></button>`).join("")}</div>${check("Food for adults","calc","adultFood")}<div style="margin-top:12px">${inp("Additional spending you expect (AED)","calc","other","number","Your own estimate")}</div></div>
 <h2>Breakdown</h2><div class="card" id="break">${breakdown()}</div>
 <h2>Assumptions</h2><div class="card"><ul class="plain"><li>Prices are ${DEMO?"made up":`marked “${STATUS[p.status][1]}”`}.</li><li>${p.vat==="add_5"?"5% VAT is added.":"VAT is assumed to be included."}</li><li>Anything marked unknown is <b>not</b> in the total and is not free.</li><li>Deposits, cancellation fees and public holiday pricing are not included.</li></ul><p><button class="btn small sec" data-pkg="${p.id}">See package details</button></p></div>`},
saved:()=>list(false),list:()=>list(true),
ideas:()=>`<h1>Build a party idea</h1><p class="muted">Tell us about your child and see packages that match.</p><div class="card stack"><div class="two">${inp("Child's age","idea","age")}${inp("Children","idea","kids")}</div>
 <div class="two">${inp("Budget (AED)","idea","budget")}${sel("How long?","idea","len",[["any","A few hours is fine"],["full","Full-day play"]])}</div>
 ${sel("Interests","idea","love",[["","Surprise me"],...uniq([...THEMES,"Space","Dinosaur","Superhero","Princess","Football","Gaming","Art"]).map(t=>[t,t])])}
 <div>${lbl("Preferred activities")}${chips("idea","acts",ACTS.map(a=>[a,NAMES[a]]))}</div>
 <div>${lbl("Preferred areas (none means anywhere)")}${chips("idea","areas",AREAS.map(a=>[a,a]))}</div>
 <div class="two">${sel("Indoor / outdoor","idea","setting",[["","Either"],["Indoor","Indoor"],["Outdoor","Outdoor"]])}${sel("Boy or girl? (optional)","idea","who",[["","Skip"],["girl","Girl"],["boy","Boy"]])}</div></div><div id="res">${ideas()}</div>`,
about:()=>`<h1>How we treat information</h1><div class="card">${rows([["Ratings and reviews","None shown"],["Paid placement","None"],["Missing details","Marked “Ask the venue”"],["Your answers","Stay in this browser until you share them"],["Child's details","Never uploaded. Saved on your phone only if you tap Save invite details"],["Demonstration data",'Kept in a separate file. <a href="./?demo=1#explore">View the demo</a>']])}</div><h2>What the labels mean</h2><div class="card">${rows(Object.entries(STATUS).filter(([k])=>!HIDDEN.includes(k)).map(([k,s])=>[tag(...s),{venue_confirmed:"The venue told us",verified_from_official_source:"Checked on the venue's own material",published_unconfirmed:"From a brochure or website, not yet checked with the venue",secondary_source_only:"From someone other than the venue",requires_confirmation:"We don't know enough",conflicting_information:"Sources disagree"}[k]]))}</div>`,
invite:()=>"",feedback:()=>""};
function ideas(){const i=S.idea,kids=Math.max(1,+i.kids||1),f={...blank(),age:i.age,kids,budget:i.budget,full:i.len==="full",acts:i.acts,areas:i.areas,setting:i.setting,date:S.f.date};
 const all=matches(f).filter(x=>!x.over&&!x.far),listed_=x=>x.p.themes.includes(i.love)?1:0,found=onePerVenue([...all].sort((a,b)=>listed_(b)-listed_(a))).slice(0,3);
 if(!found.length)return`<div class="card"><p>Nothing in our list matches all of that. Try a higher budget, more areas or fewer activities.</p></div>`;
 const general={play:["Jungle","Space"],jump:["Trampoline","Superhero"],action:["Laser tag","Secret agent"],art:["Art studio","Unicorn"],science:["Space","Dinosaur"],spa:["Spa","Princess"],"":+i.age<6?["Jungle","Dinosaur","Unicorn"]:["Gaming","Superhero","Dance party"]};
 const lean=i.who==="girl"?["Princess","Unicorn","Barbie","Dance party","Art studio","Flower tea","Spa"]:i.who==="boy"?["Superhero","Dinosaur","Football","Lego","Minecraft","Avengers","Secret agent","Laser tag"]:[];
 const order=a=>[...a].sort((x,y)=>lean.includes(y)-lean.includes(x));
 return`<h2>${found.length} matching idea${found.length>1?"s":""}</h2><p class="muted">These match what you entered. They are not ranked as best.</p>${grid(found.map((x,n)=>{const p=x.p,v=V[p.venueId],own=order(p.themes),g=order(general[i.acts[0]]||general[""]),theme=i.love||own[n%own.length]||g[n%g.length],why=[];
  why.push(p.themes.includes(theme)?`Lists a ${theme} theme.`:`${theme} isn't a listed theme here, so ask if they can do it.`);
  if(i.age)why.push(p.ageMin!=null||p.ageMax!=null?`Age ${i.age} is within its listed ages ${ages(p)}.`:"Age limits aren't stated, so ask.");
  const hit=i.acts.filter(a=>p.activities.includes(a));if(hit.length)why.push(`Has ${hit.map(a=>NAMES[a].toLowerCase()).join(" and ")}.`);
  if(i.areas.length)why.push(`In ${v.area}, which you chose.`);
  if(+i.budget)why.push(`${x.c.unknown.length?"From ":""}${aed(x.c.total)} for ${kids} children is within ${aed(i.budget)}${x.c.unknown.length?", before unknown costs":""}.`);
  if(x.unsure.length)why.push(`Not recorded: ${x.unsure.join(", ")}.`);
  return`<div><div class="match"><b>${esc(theme)} party</b><ul class="plain">${why.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>${pkgFor(p,f)}</div>`}))}`}
function pkgFor(p,f){const keep=S.f;S.f=f;const h=pkg(p);S.f=keep;return h}
const calcQ=()=>({...S.calc,kids:Math.max(1,Math.floor(+S.calc.kids)||1),adults:Math.max(0,Math.floor(+S.calc.adults)||0),other:Math.max(0,+S.calc.other||0)});
function summary(){const q=calcQ(),p=kg(q.id),c=cost(p,q),past=q.date<new Date().toLocaleDateString("en-CA");
 return`<div class="total"><div>Estimated total${DEMO?" (demonstration)":""}</div><div class="price">${money(c)}</div><div style="font-size:13px">${c?`${q.kids} ${q.kids>1?"children":"child"}, ${q.adults} adults, ${day(q.date)}${c.unknown.length?` · ${c.unknown.length} cost${c.unknown.length>1?"s":""} still unknown`:""}`:"Pick another day"}</div></div>${past?`<p>${tag("exc","That date has passed")}</p>`:""}${p.maxChildren&&q.kids>p.maxChildren?`<p>${tag("exc",`Over the limit of ${p.maxChildren} children`)}</p>`:""}`}
function breakdown(){const q=calcQ(),p=kg(q.id),c=cost(p,q);if(!c)return`<p>This package isn't offered on that day (${isWeekend(q.date)?"Fri–Sun":"Mon–Thu"}). Pick another date.</p>`;
 const row=(k,name)=>{const L=c.lines.filter(l=>l[2]===k),U=c.unknownBy[k]||[],x=p.items[k],sum=L.reduce((t,l)=>t+l[1],0);let val,why=L.map(l=>`${l[0]}${l[1]?`: ${l[1]<0?"− "+aed(-l[1]):aed(l[1])}`:""}`).join("; ");
  if(k==="allowance"){val=p.priceType==="package"?`${p.minChildren} children`:`Minimum ${p.minChildren}`;why=p.priceType==="package"?"Covered by the base price":"Each child is priced";if(p.priceType!=="package"&&p.minChildren<=1)val="No minimum stated"}
  else if(U.length){val=ask;why=`Price unknown: ${U.join(", ")}. Not in the total.`}
  else if(L.length)val=sum?(sum<0?"− "+aed(-sum):aed(sum)):"Included";
  else if(k==="children")val="None";
  else if(k==="adults"){val=p.adultFree!=null?"None":ask;why=p.adultFree!=null?"Your adults are within the free entry allowance":"Adult entry rules not published"}
  else if(k==="tax"){val="In prices";why="VAT assumed included. Other mandatory charges are not stated."}
  else if(k==="adultFood"){val="Not added"}
  else if(k==="extras")val="Not added";
  else val=!x?tag("unk","Unknown"):x[0]==="inc"?"Included":x[0]==="exc"?"Not included":`Not added (${aed(x[1])}${x[2]==="child"?" / child":""})`;
  return[`${name}${why?`<br><small>${esc(why)}</small>`:""}`,val]};
 return rows(CATEGORIES.map(([k,n])=>row(k,n)))+`<div class="total"><div>Estimated total${DEMO?" (demonstration)":""}</div><div class="price">${money(c)}</div><div style="font-size:13px">Sum of the priced lines above${p.vat==="add_5"?", including VAT":""}. ${c.unknown.length?"Some costs aren't known, so the final bill will be different.":`Prices are ${DEMO?"made up":STATUS[p.status][1].toLowerCase()}.`}</div></div>`}
function list(shared){const ids=(shared?S.shared:saved.p).filter(kg),vs=shared?[]:saved.v.filter(i=>V[i]),h=shared?"Shared shortlist":"Your shortlist";
 if(!ids.length&&!vs.length)return`<h1>${h}</h1><div class="card"><p>Your shortlist is empty. Save packages as you explore to compare them here.</p><a class="btn" href="#explore">Explore birthday venues</a></div>`;
 return`<h1>${h}</h1><p class="muted">${shared?"Someone shared these with you. Your own list isn't changed.":"Saved in this browser only. No account needed."}</p>${grid(ids.map(i=>pkg(kg(i))))}
 ${vs.length?`<h2>Saved venues</h2><div class="card">${vs.map(i=>`<div class="head"><a href="#venue/${i}">${esc(V[i].name)}</a>${saveBtn("v",i,1)}</div>`).join("")}</div>`:""}
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">${ids.length>1?`<button class="btn" data-cmpall>${ico("compare")} Compare ${Math.min(4,ids.length)}</button>`:""}${!shared&&ids.length?`<button class="btn sec" data-share>${ico("share")} Share shortlist</button>`:""}</div><div id="out2"></div>`}
const NAV=[["home","Home","home"],["explore","Explore","search"],["compare","Compare","compare"],["cost","Cost","calc"],["saved","Saved","save"]];
function render(){store(DEMO?"bp-compare-demo":"bp-compare",S.cmp);const stat=S.view==="invite"||S.view==="feedback";
 $("page").hidden=stat;$("page").innerHTML=views[S.view]();$("v-invite").hidden=S.view!=="invite";$("v-feedback").hidden=S.view!=="feedback";
 const cur={venue:"explore",venues:"explore",package:"explore",list:"saved",ideas:"home",invite:"home"}[S.view]||S.view,n={compare:S.cmp.length,saved:saved.p.length+saved.v.length};
 for(const id of["bar","topnav"])$(id).innerHTML=NAV.map(([v,t,i])=>`<a href="#${v}" ${v===cur?'aria-current="page"':""}>${id==="bar"?ico(i):""}<span>${t}${n[v]?` (${n[v]})`:""}</span></a>`).join("");
 $("tray").innerHTML=S.cmp.length&&!S.fo&&["explore","venue","package","ideas"].includes(S.view)?`<div class="tray"><span>${S.cmp.length} of 4 selected</span><a class="btn small" href="#compare">Compare</a></div>`:""}
const keep=()=>{const y=scrollY,s=document.querySelector(".filters")?.scrollTop||0;render();const b=document.querySelector(".filters");if(b)b.scrollTop=s;scrollTo(0,y)};
function route(){const[page,arg]=location.hash.slice(1).split("/");S.view=views[page]?page:"home";S.id=arg||null;S.fo=false;
 if(S.view==="list")S.shared=[...new Set((arg||"").split(","))].filter(kg);render();scrollTo(0,0)}
const go=h=>{location.hash==="#"+h?route():location.hash=h};
document.addEventListener("click",e=>{const j=e.target.closest("[data-jump]");if(j){e.preventDefault();$(j.dataset.jump).scrollIntoView();return}const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.save){const[t,id]=d.save.split(":"),a=saved[t],i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);store(SKEY,saved);keep()}
 else if(d.cmp){const i=S.cmp.indexOf(d.cmp);i<0?S.cmp.push(d.cmp):S.cmp.splice(i,1);keep()}
 else if(d.chip){const[o,k]=d.chip.split("."),a=S[o][k],i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1);keep()}
 else if(d.day!==undefined){const x=new Date(S.calc.date+"T12:00");while(isWeekend(x.toLocaleDateString("en-CA"))!==(d.day==="1"))x.setDate(x.getDate()+1);S.calc.date=x.toLocaleDateString("en-CA");keep()}
 else if(d.pkg)go("package/"+d.pkg)
 else if(d.love){S.f.acts=[d.love];go("explore")}
 else if(d.fo!==undefined){S.fo=d.fo==="1";keep()}
 else if("reset"in d){S.f=blank();keep()}
 else if("cmpall"in d){S.cmp=(S.view==="list"?S.shared:saved.p).filter(kg).slice(0,4);go("compare")}
 else if(d.calc){const p=kg(d.calc);Object.assign(S.calc,{id:p.id,kids:+S.f.kids||p.minChildren,adults:+S.f.adults||0,date:S.f.date,add:[...S.f.add],adultFood:S.f.adultFood});go("cost")}
 else if(d.step){S.calc[d.step]=Math.max(d.step==="kids"?1:0,(Math.floor(+S.calc[d.step])||0)+ +d.d);keep()}
 else if(d.invite){const v=V[d.invite];Invite.open({venue:v.name,address:`${v.area}, Dubai`,date:S.f.date,age:S.f.age,theme:S.f.theme});go("invite")}
 else if("share"in d){const u=location.href.split("#")[0]+"#list/"+saved.p.filter(kg).join(",");
  const show=()=>{$("out2").innerHTML=`<p class="muted">Copy this link:</p><input class="search" readonly value="${esc(u)}" aria-label="Shortlist link">`};
  if(navigator.share)navigator.share({title:"Birthday shortlist",url:u}).catch(show);else show()}});
function bind(t){const[o,k]=t.dataset.m.split("."),v=t.type==="checkbox"?t.checked:t.value;if(o==="x")S.diff=v;else S[o][k]=v}
// Typing updates only the results, so the keyboard stays open.
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset.m||t.tagName!=="INPUT"||t.type==="checkbox")return;bind(t);
 if(S.view==="explore")$("res").innerHTML=results();else if(S.view==="ideas")$("res").innerHTML=ideas();else if(S.view==="cost"&&t.type!=="date"){$("break").innerHTML=breakdown();$("sum").innerHTML=summary()}});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.m&&(t.tagName==="SELECT"||t.type==="checkbox"||t.type==="date")){bind(t);if(t.type==="date"&&!t.value)S[t.dataset.m.split(".")[0]].date=nextSat();keep()}});
// Parent feedback (same storage key as earlier versions, so saved answers carry over).
const KEY="party-feedback";let memory=[],start=Date.now();
const load=()=>store(KEY)||memory,count=()=>{$("count").textContent=`Parent answers saved on this phone: ${load().length}`};
function copy(text,msg){const out=$("out"),fb=()=>{out.hidden=false;out.value=text;out.select();$("msg").textContent="Press and hold the text below to copy it."};
 navigator.clipboard?navigator.clipboard.writeText(text).then(()=>{$("msg").textContent=msg}).catch(fb):fb()}
const picks=()=>{const cur=$("pick").value;$("pick").innerHTML=["Not sure yet",...saved.p.filter(kg).map(i=>`${V[kg(i).venueId].name} ${kg(i).name}`),"None of them"].map(t=>`<option>${esc(t)}</option>`).join("");$("pick").value=cur;if(!$("pick").value)$("pick").selectedIndex=0};
$("pick").addEventListener("focus",picks);
$("save").addEventListener("click",()=>{const f=S.f,l=load();l.push(`Parent ${l.length+1}
Useful (1-5): ${$("useful").value}
Easy to use (1-5): ${$("ease").value}
Problems: ${$("problems").value}
Shortlist: ${$("pick").value}
Saved packages: ${saved.p.join(", ")||"none"}
Cost clarity: ${$("sure").value}/5
Missing: ${$("missing").value}
Last party: ${$("last").value}
Minutes: ${Math.round((Date.now()-start)/60000)}
Brief: age ${f.age||"any"}, ${f.kids} children, ${f.adults} adults, budget ${f.budget||"any"}, areas ${f.areas.join("/")||"anywhere"}, activities ${f.acts.join("/")||"any"}, theme ${f.theme||"any"}`);
 memory=l;let msg="Saved. Tap Send answers to share them.";
 try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){msg="Couldn't save on this phone. Copy all answers before closing."}
 if($("wipe").checked){S.f=blank();S.cmp=[];saved={p:[],v:[]};store(SKEY,saved);Invite.reset();msg="Saved. The app is cleared for the next parent."}
 ["useful","ease","problems","sure","missing","last"].forEach(i=>{const e=$(i);e.tagName==="SELECT"?e.selectedIndex=0:e.value=""});picks();start=Date.now();$("out").hidden=true;count();render();$("msg").textContent=msg});
$("all").addEventListener("click",()=>{const l=load();l.length?copy(l.join("\n\n"),"Copied all answers."):$("msg").textContent="No answers saved yet."});
$("send").addEventListener("click",()=>{const l=load();if(!l.length){$("msg").textContent="Save your answers first.";return}const text=l.join("\n\n");
 if(navigator.share)navigator.share({title:"Birthday Platform feedback",text}).catch(()=>{});else copy(text,"Copied. Paste it into a message.")});
count();picks();
Invite.init(Object.values(V).map(v=>({name:v.name,area:v.area})));
addEventListener("hashchange",()=>{route();if(S.view==="feedback"){picks();count()}});route();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
})();
