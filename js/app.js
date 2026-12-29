(async function(){
const {CATEGORIES,NAMES,ITEMS,STATUS,HIDDEN,aed,cost,missing,isWeekend}=Core;
const $=i=>document.getElementById(i);
const DEMO=new URLSearchParams(location.search).has("demo");
let DATA;
try{DATA=await (await fetch(DEMO?"data/demo.json":"data/venues.json")).json()}catch(e){$("page").innerHTML='<div class="card"><p>Couldn\'t load the venue list. Check your connection.</p><button class="btn" onclick="location.reload()">Try again</button></div>';return}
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
const NKEY=DEMO?"bp-notes-demo":"bp-notes",TKEY=DEMO?"bp-checklist-demo":"bp-checklist";let notes=store(NKEY)||{},done=store(TKEY)||{};
const S={view:"home",id:null,f:blank(),cmp:(store(DEMO?"bp-compare-demo":"bp-compare")||[]).filter(kg).slice(0,4),calc:{id:(K.find(p=>p.weekend!=null&&p.weekday!=null)||K[0]).id,kids:15,adults:10,date:nextSat(),adultFood:false,add:[],other:0},idea:{age:6,love:[],acts:[],areas:[],setting:"",who:"",kids:15,budget:4000,len:"any"},diff:false,fo:false,shared:[]};
const CAT={play:["#6344d6","#efeaff",'<circle cx="12" cy="12" r="8"/><path d="M12 4c3 3 3 13 0 16M4 12h16"/>'],
jump:["#1a548a","#e8f4ff",'<circle cx="12" cy="5" r="2"/><path d="M12 8v5l-3 3M12 13l3 3M8 9l4 1 4-1M4 20h16"/>'],
softplay:["#1a548a","#e8f4ff",'<rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/><circle cx="12" cy="7" r="4"/>'],
action:["#176b4a","#e6f7f1",'<path d="M6 21V4M6 4h11l-2.5 4L17 12H6"/>'],
art:["#4b3f9e","#efeaff",'<path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.500-2.500S14 16 16 16h2a3 3 0 0 0 3-3c0-6-4-10-9-10Z"/><path d="M7.500 11h.01M11 7.500h.01M15.500 8h.01"/>'],
science:["#0f6b78","#e3f5f7",'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9"/>'],
gaming:["#3d35a8","#ecebff",'<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01"/>'],
spa:["#5b3fa8","#f1ecff",'<path d="m12 3 2 5.500L20 10l-6 1.500L12 18l-2-6.500L4 10l6-1.500Z"/><path d="M18 16v4M16 18h4"/>'],
character:["#8a4b0f","#fff1d9",'<path d="M4 5h16v6a8 8 0 0 1-16 0Z"/><path d="M8.500 10h.01M15.500 10h.01M8.500 14c2 1.500 5 1.500 7 0"/>'],
sport:["#2f6b1f","#eaf6e3",'<circle cx="12" cy="12" r="8.500"/><path d="m12 8 4 3-1.500 4.500h-5L8 11ZM12 3.500V8M16 11l4-1.500M14.500 15.500 17 19M9.500 15.500 7 19M8 11 4 9.500"/>']};
const cat=k=>CAT[k]||CAT.play;
const svg=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${cat(k)[2]}</svg>`;
const actTag=k=>`<span class="act-tag" style="--c:${cat(k)[0]};--bg:${cat(k)[1]}">${svg(k)}${NAMES[k]||k}</span>`;
const actTags=l=>l.length?`<div class="chips tight">${l.map(actTag).join("")}</div>`:'<span class="muted">Activities not recorded</span>';
// Generic pictures only. They never add an activity tag, and are labelled as not being venue photos.
// Generic activity pictures. They never stand in for a venue: venue and package slots use the placeholder below.
const PHOTO={jump:"trampoline",art:"arts_crafts",science:"science",softplay:"soft_play",gaming:"gaming",sport:"sports",action:"adventure",character:"character",play:"games",spa:"spa"};
const photo=(f,lazy=true)=>`<img src="assets/photo/${f}.webp" alt="" class="shot" width="408" height="408" ${lazy?'loading="lazy"':""} decoding="async">`;
const noPhoto=big=>`<div class="ill${big?" big":""}">${UI.icon("image")}<span>No venue photo yet</span></div>`;
const tileArt=k=>PHOTO[k]?photo(PHOTO[k]):`<span class="noimg">${svg(k)}</span>`;
const picNote='<p class="muted picnote">Illustrative AI-generated images; not photos of any venue.</p>';
const catTiles=(attr,cls="")=>`<div class="ctiles ${cls}">${[...ACTS].sort((x,y)=>(y in PHOTO)-(x in PHOTO)).map(k=>`<button class="ctile" ${attr(k)}>${tileArt(k)}<b>${NAMES[k]}</b></button>`).join("")}</div>`;
const unlisted=()=>Object.keys(PHOTO).filter(k=>!ACTS.includes(k));
const empty=`<span class="empty">${UI.icon("search")}</span>`;
const emptyPic=f=>`<figure class="emptypic">${photo(f)}<figcaption>Illustrative image</figcaption></figure>`;
// Cities and areas come from data/places.json, so another city is a data change, not a code change.
let PLACES={cities:[]};try{PLACES=await (await fetch("data/places.json")).json()}catch(e){}
const PKEY="bp-near",kept=store(PKEY),was=kept&&typeof kept==="object"?kept:{area:kept||""};
let cityId=PLACES.cities.some(c=>c.id===was.city)?was.city:PLACES.cities[0]?.id,radius=[0,5,10,20,30].includes(was.radius)?was.radius:10;
const city=()=>PLACES.cities.find(c=>c.id===cityId)||{name:"",areas:{},center:[25.2,55.27]},GEO=()=>city().areas;
let here=GEO()[was.area]?{at:GEO()[was.area],area:was.area}:null,pinned="";
// Only the chosen area is kept on the phone; an exact location never is.
const remember=()=>store(PKEY,{city:cityId,area:here?.area||"",radius});
const km=v=>{const g=GEO()[v.area];if(!here||!g)return null;const r=Math.PI/180,x=(g[1]-here.at[1])*r*Math.cos((g[0]+here.at[0])*r/2),y=(g[0]-here.at[0])*r;return Math.hypot(x,y)*6371};
const far=v=>!!(here&&radius&&!v.home&&!(km(v)<=radius));
const away=v=>{const k=km(v);return k==null?"":` · <b>${k<1.5?"under 2 km":`about ${Math.round(k)} km`}</b>`};
const here_=()=>here?.area||"your location";
function nearBox(map){const counts={};for(const v of Object.values(V))counts[v.area]=(counts[v.area]||0)+1;
 return`<div class="card near"><h3>${ico("pin")} Where are you?</h3>${PLACES.cities.length>1?`<label class="field">City<select id="nearCity">${opts(PLACES.cities.map(c=>[c.id,c.name]),cityId)}</select></label>`:""}
 <div class="two"><label class="field">Area<select id="nearArea"><option value="">${here&&!here.area?"My location":`All of ${city().name}`}</option>${Object.keys(GEO()).sort().map(a=>`<option value="${esc(a)}" ${here?.area===a?"selected":""}>${esc(a)}${counts[a]?` (${counts[a]})`:""}</option>`).join("")}</select></label>
 <label class="field">Distance<select id="nearKm">${opts([[5,"Within 5 km"],[10,"Within 10 km"],[20,"Within 20 km"],[30,"Within 30 km"],[0,"Any distance"]],radius)}</select></label></div>
 <div class="nearact"><button type="button" class="btn small sec" data-locate>${ico("pin")}Use my location</button>${here?'<button type="button" class="link" data-nowhere>Clear</button>':""}</div>
 ${map?`<div class="map" id="map" role="region" aria-label="Map of venues"></div><div id="pinned">${pinList()}</div>`:`<a class="link" href="#venues">${ico("pin")}See them on the map</a>`}
 <p class="muted" id="nearmsg" role="status">${here?`Distances are rough, straight-line from ${esc(here_())} to each area.`:"Pick an area to see what is close by."} Your exact location is not saved.</p></div>`}
const inArea=a=>Object.values(V).filter(v=>v.area===a);
const pinList=()=>pinned&&inArea(pinned).length?`<div class="pinbox"><b>${esc(pinned)}</b>${inArea(pinned).map(v=>`<a href="#venue/${v.id}">${esc(v.name)} ${ico("next")}</a>`).join("")}${here?.area===pinned?"":`<button type="button" class="link" data-around="${esc(pinned)}">Search around ${esc(pinned)}</button>`}</div>`:"";
function drawMap(){const el=$("map");if(!el||!window.TMap)return;
 const pins=Object.keys(GEO()).map(a=>({label:a,at:GEO()[a],count:inArea(a).length})).filter(x=>x.count).map(x=>({...x,out:far(inArea(x.label)[0])}));
 TMap.draw(el,{center:here?.at||city().center,you:here?.at,radius:here?radius:0,pins,onPin:a=>{pinned=a;$("pinned").innerHTML=pinList()}})}
if(here)S.f.sort="near";
function setHere(h){here=h;pinned="";S.f.sort=h?"near":"match";S.more=false;remember();keep()}
document.addEventListener("change",e=>{const{id,value}=e.target;if(id==="nearArea")setHere(value?{at:GEO()[value],area:value}:null);
 else if(id==="nearKm"){radius=+value;S.more=false;remember();keep()}else if(id==="nearCity"){cityId=value;setHere(null)}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-locate],[data-nowhere],[data-around],[data-more]");if(!b)return;const d=b.dataset;
 if("more"in d){S.more=true;return keep()}
 if("nowhere"in d)return setHere(null);if(d.around)return setHere({at:GEO()[d.around],area:d.around});
 const fail=()=>{const m=$("nearmsg");if(m)m.textContent="Couldn't get your location. Choose your area instead."};if(!navigator.geolocation)return fail();$("nearmsg").textContent="Finding you…";
 navigator.geolocation.getCurrentPosition(p=>setHere({at:[p.coords.latitude,p.coords.longitude]}),fail,{timeout:10000,maximumAge:600000})});
const venueActs=id=>uniq([...packs(id).flatMap(p=>p.activities),...(V[id].activities||[])]);
const facilities=id=>{const l=packs(id),v=V[id];return[...(v.facilities||[]),l.some(p=>p.partyRoom)&&"Party room",l.some(p=>p.parentSeating)&&"Parent seating",l.some(p=>p.outsideCake===true)&&"Own cake allowed",v.setting&&v.setting+" venue"].filter(Boolean)};
const facTags=id=>facilities(id).length?`<div class="chips tight">${facilities(id).map(t=>`<span class="tag sample">${esc(t)}</span>`).join("")}</div>`:'<span class="muted">Facilities not recorded yet</span>';
const directions=v=>"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent([v.name,v.address||v.area,"Dubai"].join(", "));
const ico=k=>UI.icon(k);
const tag=(c,t)=>`<span class="tag ${c}">${t}</span>`,ask=tag("unk","Ask the venue");
const badge=r=>tag(...STATUS[r.status]);
const LI={Ages:"age","Age suitability":"age",Adults:"users","Adults and entry":"users","Outside cake":"cake",Cake:"cake","Outside food":"food","Children's food":"food","Adult food":"food","Food for adults":"food","For adults":"food",Drinks:"cup",Address:"pin",Area:"pin",Phone:"phone",Website:"globe",Status:"shield",Verification:"shield",Source:"doc",Collected:"calendar","Last verified":"check","Height limits":"ruler","Deposit and cancellation":"wallet",VAT:"wallet","Estimated total":"wallet","Additional charges":"wallet","Not included":"x","Ask the venue about":"help",Unknown:"help","Still to ask for your party":"help","Pricing applies to":"tag","Pricing conditions":"tag",Socks:"tag","Mon–Thu":"calendar","Fri–Sun":"calendar",Days:"calendar","Minimum children":"users","Maximum children":"users","Each extra child":"users","Guests included":"users","Additional children":"users","Additional adults":"users","Per child":"user","Birthday child":"cake","Party time":"clock","Play access":"clock",Duration:"clock","Party room":"home","Parent seating":"users",Decoration:"balloon",Decorations:"balloon","Party bags and gifts":"gift","Gifts and party bags":"gift","Party host":"user",Host:"user","Face painting":"smile","Entertainer or character":"star",Entertainment:"star",Activities:"star",Venue:"building","Important restrictions":"alert","Optional extras":"plus","Base package":"tag","Taxes and charges":"wallet"};
const lab=k=>{const i=LI[k.split("<")[0]];return i?`<span class="lab">${ico(i)}<span>${k}</span></span>`:k};
const rows=a=>`<div class="rows">${a.map(([k,v])=>`<div><span class="muted">${lab(k)}</span><span>${v}</span></div>`).join("")}</div>`;
const ages=p=>p.ageMin==null&&p.ageMax==null?"not stated":p.ageMax==null?`${p.ageMin}+`:`${p.ageMin??1}–${p.ageMax}`;
const venueAges=id=>{const a=packs(id);return !a.length||a.some(p=>p.ageMin==null&&p.ageMax==null)?"not stated":ages({ageMin:Math.min(...a.map(p=>p.ageMin??1)),ageMax:a.some(p=>p.ageMax==null)?null:Math.max(...a.map(p=>p.ageMax))})};
const fitsAge=(p,a)=>!a||((p.ageMin==null||a>=p.ageMin)&&(p.ageMax==null||a<=p.ageMax));
const item=(p,k)=>{const x=p.items[k];return!x?tag("unk",ico("help")+"Ask"):x[0]==="inc"?tag("inc",ico("check")+"Included"):x[0]==="exc"?tag("exc",ico("x")+"Not included"):tag("opt",ico("plus")+`${x[3]?"from ":""}${aed(x[1])}${x[2]==="child"?" / child":""}`)};
const query=(o={})=>({date:S.f.date,kids:+S.f.kids||1,adults:+S.f.adults||0,adultFood:S.f.adultFood,add:S.f.add,...o});
const money=c=>!c?"Not offered that day":(c.unknown.length?"From ":"")+aed(c.total);
const listed=p=>{const a=[p.weekday,p.weekend].filter(x=>x!=null);return`${aed(Math.min(...a))} ${p.priceType==="package"?`for ${p.minChildren} children`:"per child"}`};
const minimum=p=>p.minChildren>1?`${p.minChildren} children`:"not stated";
const duration=p=>p.durationHours?`${p.durationHours} ${p.durationHours===1?"hour":"hours"}`:"not stated";
const limits=p=>[`Ages ${ages(p)}`,p.heightMinCm?`height ${p.heightMinCm} cm or more`:"height limits not stated",p.outsideFood===false?"no outside food":"",p.weekend==null?"Mon–Thu only":"",p.weekday==null?"Fri–Sun only":""].filter(Boolean).join(" · ");
const img=(x,c="")=>`<div class="photo ${c}"><img src="${esc(x.src)}" alt="${esc(x.alt)}" loading="lazy" decoding="async"></div>`;
const photoOf=p=>{const x=V[p.venueId].photos?.[0];return x?img(x):""};
const day=d=>isWeekend(d)?"Fri–Sun price":"Mon–Thu price";
const saveBtn=(t,id,label)=>{const on=saved[t].includes(id);return`<button class="save" data-save="${t}:${id}" aria-pressed="${on}" aria-label="${on?"Remove from":"Add to"} shortlist">${ico("save")}${label?`<span>${on?"Saved":"Save"}</span>`:""}</button>`};
const cmpBtn=id=>{const on=S.cmp.includes(id),full=!on&&S.cmp.length>=4;return`<button class="btn small ${on?"on":"sec"}" data-cmp="${id}" aria-pressed="${on}" ${full?"disabled":""}>${ico(on?"check":"compare")}${on?"Comparing":full?"4 selected":"Compare"}</button>`};
const back=(h,t)=>`<a class="back" href="#${h}">${ico("back")}${t}</a>`;
const KEY_ITEMS=["meal","host","decor","bags","cake","show","face","drinks"];
const inclusions=p=>{const l=KEY_ITEMS.filter(k=>p.items[k]?.[0]==="inc");return l.length?`<div class="chips tight">${l.slice(0,4).map(k=>`<span class="tag inc">${ico("check")}${ITEMS[k]}</span>`).join("")}${l.length>4?`<span class="muted">+${l.length-4} more</span>`:""}</div>`:'<span class="muted">Inclusions not recorded</span>'};
const keyTags=p=>`<div class="chips tight"><span class="tag sample">${ico("age")}${ages(p)==="not stated"?"Age not stated":"Ages "+ages(p)}</span><span class="tag sample">${ico("clock")}${p.durationHours?p.durationHours+(p.durationHours===1?" hour":" hours"):"Duration not stated"}</span>${p.weekend==null?'<span class="tag unk">Mon–Thu only</span>':p.weekday==null?'<span class="tag unk">Fri–Sun only</span>':""}</div>`;
function pkg(p,why,more){const v=V[p.venueId],q=query(),c=cost(p,q),over=c&&+S.f.budget&&c.total>+S.f.budget;
 return`<article class="card pkg" style="border-top:4px solid ${cat(p.activities[0])[0]}">${photoOf(p)}<div class="head"><div><h3><a class="plainlink" href="#package/${p.id}">${esc(p.name)}</a></h3><div class="muted">${esc(v.name)} · ${esc(v.area)}${away(v)}</div></div>${saveBtn("p",p.id)}</div>
 ${keyTags(p)}
 <div><div class="price">${money(c)}</div><div class="muted">${c?`for ${q.kids} children, ${day(q.date)} · `:""}from ${listed(p)}</div>${over?`<div class="tag exc">${aed(c.total-S.f.budget)} over budget</div>`:""}</div>
 ${inclusions(p)}
 <div>${DEMO?tag("sample","Demo data"):badge(p)}${c&&c.unknown.length?` <span class="muted">${c.unknown.length} cost${c.unknown.length>1?"s":""} to ask about</span>`:""}</div>
 ${why?`<div class="match">${why}</div>`:""}<div class="act"><a class="btn small" href="#package/${p.id}">${ico("eye")}View details</a>${cmpBtn(p.id)}</div>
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
  if(here&&radius&&!v.home&&!far(v))m.push("distance");
  out.push({p,c,m,unsure,over,far:far(v)})}
 const nm=x=>V[x.p.venueId].name,ar=x=>V[x.p.venueId].area;
 return out.sort(f.sort==="near"&&here?(a,b)=>(km(V[a.p.venueId])??999)-(km(V[b.p.venueId])??999)||a.c.total-b.c.total:f.sort==="cost"?(a,b)=>a.c.total-b.c.total:f.sort==="costd"?(a,b)=>b.c.total-a.c.total:f.sort==="area"?(a,b)=>ar(a).localeCompare(ar(b))||nm(a).localeCompare(nm(b))||a.c.total-b.c.total:(a,b)=>b.m.length-a.m.length||a.unsure.length-b.unsure.length||a.c.unknown.length-b.c.unknown.length||V[a.p.venueId].name.localeCompare(V[b.p.venueId].name)||a.c.total-b.c.total)}
const onePerVenue=l=>{const seen=new Set();return l.filter(x=>!seen.has(x.p.venueId)&&seen.add(x.p.venueId))};
function results(){const all=matches(S.f),card=x=>pkg(x.p,[x.m.length?`Matches your ${x.m.join(", ")}.`:"",x.unsure.length?`Not recorded yet, so ask: ${x.unsure.join(", ")}.`:""].join(" ").trim(),all.filter(y=>y.p.venueId===x.p.venueId).length-1||0);
 const within=onePerVenue(all.filter(x=>!x.over&&!x.far)),far_=onePerVenue(all.filter(x=>!x.over&&x.far&&!within.some(y=>y.p.venueId===x.p.venueId))),over=onePerVenue(all.filter(x=>x.over&&!all.some(y=>y.p.venueId===x.p.venueId&&!y.over)));
 return`<p class="muted">One package per venue. ${{near:here?"Nearest first.":"",cost:"Lowest estimate first.",costd:"Highest estimate first.",area:"Grouped by area, A to Z."}[S.f.sort]||"Most of your choices matched first."} No venue can pay to move up.</p><p class="muted">"From" means some costs are not known yet.</p>
 ${within.length?grid((S.more?within:within.slice(0,6)).map(card))+(within.length>6&&!S.more?`<button class="btn sec wide" data-more>Show ${within.length-6} more</button>`:""):`<div class="card">${empty}${here&&radius?`Nothing matches within ${radius} km of ${esc(here_())}. Try a bigger distance, or see further away below.`:"We couldn't find an exact match. Try widening your budget or activity choices."}<br><button class="btn small sec" data-reset>${ico("x")}Clear all filters</button></div>`}
 ${later("Further away",far_,card)}${later("Over your budget",over,card)}`}
const later=(h,list,card)=>list.length?`<details class="card fold"><summary>${h} (${list.length})</summary>${grid(list.map(card))}</details>`:"";
const opts=(list,cur)=>list.map(([v,t])=>`<option value="${esc(v)}" ${String(cur)===String(v)?"selected":""}>${esc(t)}</option>`).join("");
const sel=(label,o,key,list)=>`<label class="field">${label}<select data-m="${o}.${key}">${opts(list,S[o][key])}</select></label>`;
const inp=(label,o,key,type="number",ph="")=>`<label class="field">${label}<input type="${type}" ${type==="number"?'inputmode="numeric" min="0"':""} data-m="${o}.${key}" value="${esc(S[o][key])}" placeholder="${ph}"></label>`;
const chips=(o,key,list)=>`<div class="chips">${list.map(([v,t])=>`<button class="chip" data-chip="${o}.${key}" data-v="${esc(v)}" aria-pressed="${S[o][key].includes(v)}">${esc(t)}</button>`).join("")}</div>`;
const check=(label,o,key,note="")=>`<label class="check"><input type="checkbox" data-m="${o}.${key}" ${S[o][key]?"checked":""}><span>${label}</span><span class="muted">${note}</span></label>`;
const lbl=t=>`<div class="field" style="margin-bottom:6px">${t}</div>`;
const ADD=["meal","drinks","cake","host","decor","face","show","bags"];
const uniqKeep=a=>[...new Set(a)];
const planned=()=>STEPS.filter(s=>done[s[0]]).length;
const duo=`<div class="duo" aria-hidden="true">${["A","B"].map(n=>`<i><em>${n}</em><b></b><b></b><b></b></i>`).join("<span>vs</span>")}</div>`;
const STEPS=[["explore","Explore venues","explore"],["shortlist","Shortlist packages","saved"],["compare","Compare packages","compare"],["budget","Estimate budget","cost"],["invite","Create invitation","invite"]];
function cmpRows(ps){ const c=p=>cost(p,query()),V_=p=>V[p.venueId];
 const list=(p,st)=>Object.keys(ITEMS).filter(k=>(p.items[k]?.[0]||"unk")===st).map(k=>ITEMS[k]).join(", ")||"—";
 const R=[["Venue",p=>esc(V_(p).name)],["Area",p=>esc(V_(p).area)],["Verification",badge],["Estimated total",p=>`<b>${money(c(p))}</b>`],["Per child",p=>{const x=c(p);return!x||x.unknown.length?"Not reliable yet":aed(x.total/Math.max(+S.f.kids,p.minChildren))}],
 ["Pricing conditions",p=>`From ${listed(p)}; minimum ${minimum(p)}${p.maxChildren?`, maximum ${p.maxChildren}`:""}; ${p.vat==="add_5"?"plus 5% VAT":p.vat==="not_stated"?"VAT not stated":"VAT assumed included"}${p.weekend==null?"; Mon–Thu only":p.weekday==null?"; Fri–Sun only":""}`],
 ["Age suitability",p=>ages(p)==="not stated"?ask:ages(p)],["Activities",p=>actTags(p.activities)],["Entertainment",p=>item(p,"show")],["Face painting",p=>item(p,"face")],["Children's food",p=>item(p,"meal")],["Drinks",p=>item(p,"drinks")],["Adult food",p=>esc(p.adultIncluded)||(p.adultFoodPrice?"From "+aed(p.adultFoodPrice):ask)],["Adults and entry",p=>esc(p.adultNote)||ask],
 ["Decorations",p=>item(p,"decor")],["Cake",p=>esc(p.cakeNote)||item(p,"cake")],["Gifts and party bags",p=>item(p,"bags")],["Host",p=>item(p,"host")],["Duration",duration],["Party room",p=>p.partyRoom?tag("inc",ico("check")+"Yes"):ask],["Parent seating",p=>p.parentSeating?tag("inc",ico("check")+"Yes"):ask],["Play access",p=>esc(p.playAccess)],
 ["Additional charges",p=>[p.vat==="add_5"&&"5% VAT",p.socksPerChild&&`socks ${aed(p.socksPerChild)} per child`,p.adultFee&&`extra adults ${aed(p.adultFee)} each`,p.extraChild&&`extra children ${aed(p.extraChild)} each`].filter(Boolean).join("; ")||"None listed. Ask the venue."],["Important restrictions",limits],["Optional extras",p=>list(p,"opt")],["Unknown",p=>esc([...list(p,"unk").split(", "),...missing(p)].filter((x,i,a)=>x!=="—"&&a.indexOf(x)===i).join(", "))||"—"],["Still to ask for your party",p=>esc(c(p)?.unknown.join(", "))||"—"]];
 return R}
const plain=h=>{const d=document.createElement("div");d.innerHTML=String(h).replace(/<\/span><span/g,"</span>, <span");return d.textContent.trim()};
function reportData(ps){const diff=[],same=[];for(const[n,f]of cmpRows(ps)){if(n==="Venue"||n==="Area")continue;const t=ps.map(p=>plain(f(p)));(new Set(t).size>1?diff:same).push([n,t])}return{diff,same}}
function reportText(ps){const {diff,same}=reportData(ps);return[`${UI.brand.name} party comparison${DEMO?" (demonstration data)":""}`,`${S.f.kids} children on ${S.f.date}. Estimates, not quotes.`,"",
 ...ps.map((p,i)=>`${i+1}. ${p.name}, ${V[p.venueId].name}: ${money(cost(p,query()))}`),"","DIFFERENCES",...diff.flatMap(([n,t])=>[n,...t.map((x,i)=>`  ${i+1}. ${x}`)]),"","SAME FOR ALL",...same.map(([n,t])=>`${n}: ${t[0]}`),"","Venue details are not confirmed. Check with each venue."].join("\n")}
// The same report drawn as a picture, so it can be sent in a chat.
function reportCanvas(ps){const c=document.createElement("canvas"),g=c.getContext("2d"),W=1080,font=b=>`${b?700:400} ${b?36:32}px Inter,system-ui,sans-serif`,out=[];
 for(const line of reportText(ps).split("\n")){const b=/^(Birthday|DIFF|SAME)/.test(line)||!!line&&!/^ /.test(line)&&!line.includes(":")&&!line.startsWith("Venue details");g.font=font(b);let cur="";
  for(const w of line.split(" ")){const t=cur?cur+" "+w:w;if(g.measureText(t).width>960&&cur.trim()){out.push([cur,b]);cur="   "+w}else cur=t}out.push([cur,b])}
 c.width=W;c.height=120+out.length*46;g.fillStyle="#faf8f4";g.fillRect(0,0,W,c.height);g.fillStyle="#7657e8";g.fillRect(0,0,W,18);
 out.forEach(([t,b],i)=>{g.font=font(b);g.fillStyle=b?"#6344d6":"#20243a";g.fillText(t,60,100+i*46)});return c}
const fadeNow=()=>UI.look.fade||(document.documentElement.dataset.theme==="dark"?34:36);
document.addEventListener("input",e=>{if(e.target.id!=="fade")return;const v=+e.target.value;UI.set("fade",v);$("fadeout").textContent=v+"%";e.target.setAttribute("aria-valuetext",v+" percent")});
document.addEventListener("click",e=>{if(!e.target.closest("[data-fadereset]"))return;UI.set("fade",null);const v=fadeNow();$("fade").value=v;$("fadeout").textContent=v+"%"});
const LOOKS={theme:["Appearance",[["light","Light","sun"],["dark","Dark","moon"],["system","System default","monitor"]]],font:["Font style",[["modern","Modern"],["rounded","Rounded"],["classic","Classic"]]],size:["Text size",[["small","Small"],["normal","Normal"],["large","Large"]]],tile:["Tile colour (dark theme)",[["plum","Plum"],["slate","Slate"],["violet","Violet"],["black","Black"]]],backdrop:["Party backdrop",[["setup","Party table"],["kids","Celebration"],["venue","Trampoline play"],["funparty","Kids’ party fun"],["funplay","Indoor play"],["none","No image backdrop"]]]};
const views={
settings:()=>`${back("home","Home")}<h1>Appearance</h1>${Object.entries(LOOKS).filter(([k])=>k!=="tile"||document.documentElement.dataset.theme==="dark").map(([k,[t,l]])=>`<h2 class="hi">${ico(k==="theme"?"sun":k==="backdrop"?"image":"type")}${t}</h2><div class="seg" role="group" aria-label="${t}">${l.map(([v,n,i])=>`<button data-look="${k}:${v}" class="o-${k==="tile"?"tile-"+v:v}" aria-pressed="${UI.look[k]===v}">${k==="backdrop"?(v==="none"?`<i class="nopic">${ico("x")}</i>`:photo({setup:"launch_1",kids:"launch_2",venue:"launch_3",funparty:"fun_party",funplay:"fun_play"}[v])):k==="tile"?`<i style="--sw:${{plum:"#231f3d",slate:"#3b405c",violet:"#4a3b82",black:"#000"}[v]}"></i>`:i?ico(i):""}<span>${n}</span></button>`).join("")}</div>`).join("")}${UI.look.backdrop==="none"?"":`<h2 class="hi">${ico("image")}Background strength</h2><div class="fade"><input type="range" id="fade" min="10" max="60" step="2" value="${fadeNow()}" aria-label="Background picture strength" aria-valuetext="${fadeNow()} percent"><div><span>Faint</span><output id="fadeout">${fadeNow()}%</output><span>Clear</span></div><button type="button" class="btn sec small" data-fadereset>Use standard</button></div>`}<h2 class="hi">${ico("eye")}Live preview</h2><div class="pv"><div class="card"><h3>Plan a birthday they’ll love.</h3><p>Explore experiences, compare packages and understand the costs.</p><span class="tag sample">Preview only</span></div></div><p class="muted" id="lookmsg" role="status">Saved on this phone. Backdrops are illustrative AI-generated images, not photos of any venue. Your invitation pictures keep their own colours and lettering.</p><p>${replay()}</p>`,
home:()=>{const n=saved.p.filter(kg).length+saved.v.filter(i=>V[i]).length;
 const row=(h,pic,t,d)=>`<a class="arow" href="${h}"><span>${photo(pic,false)}</span><div><b>${t}</b><small>${d}</small></div><i>${ico("next")}</i></a>`;
 return`<section class="hero"><div><h1>Plan a birthday they'll love.</h1><p>Compare children's parties in Dubai, with clear costs.</p></div><figure>${photo("party",false)}<figcaption>Illustrative image</figcaption></figure></section>
 ${n||S.cmp.length?`<h2>Continue planning</h2><div class="card resume">${n?`<a class="btn small sec" href="#saved">Shortlist (${n})</a>`:""}${S.cmp.length?`<a class="btn small sec" href="#compare">Comparison (${S.cmp.length})</a>`:""}</div>`:""}
 <h2>What would you like to do?</h2><div class="arows">${row("#ideas","home_build","Build a party idea","Matches for your child")}${row("#explore","home_explore","Explore venues","Filter by age, budget and distance")}${row("#compare","home_compare","Compare packages","2 to 4, side by side")}${row("#cost","cost","Estimate cost","Add guests and extras")}${row("#invite","arts_crafts","Create an invitation","Pick a style and share")}</div>
 <p class="muted picnote">Illustrative AI-generated images; not photos of any venue.</p>
 <h2>What do they love?</h2>${catTiles(k=>`data-love="${k}"`)}${picNote}
 <p><a class="link" href="#venues">${ico("pin")} See venues on the map</a></p>
 <details class="card fold plan"><summary><span class="ph"><b>Planning checklist</b><span class="muted" id="plancount">${planned()} of ${STEPS.length} complete</span></span><span class="meter" aria-hidden="true"><i id="planbar" style="width:${planned()/STEPS.length*100}%"></i></span></summary>${STEPS.map(([k,t,h])=>`<div class="todo"><label class="check"><input type="checkbox" data-todo="${k}" ${done[k]?"checked":""}><span>${t}</span></label><a href="#${h}">Open</a></div>`).join("")}</details>`},
explore:()=>`<h1>Explore birthday venues</h1>${catTiles(k=>`data-chip="f.acts" data-v="${k}" aria-pressed="${S.f.acts.includes(k)}"`,"row")}${picNote}${unlisted().length?`<details class="fold soon"><summary>Activities with no packages listed yet</summary><div class="ctiles">${unlisted().map(k=>`<div class="ctile off">${tileArt(k)}<b>${NAMES[k]}</b></div>`).join("")}</div></details>`:""}<button class="btn sec fopen" data-fo="1">${ico("filter")} Filters</button>
<div class="cols" style="margin-top:12px"><aside class="filters ${S.fo?"open":""}"><h3>Tell us about your party</h3>
<div class="two">${inp("Child's age","f","age","number","Any")}${inp("Budget (AED)","f","budget","number","Any")}</div><div class="two">${inp("Children","f","kids")}${inp("Adults","f","adults")}</div>${inp("Budget per child (AED)","f","perChild","number","Any")}
${inp("Party date","f","date","date")}
<div>${lbl("Activities")}${chips("f","acts",ACTS.map(a=>[a,NAMES[a]]))}</div>
${sel("Theme","f","theme",[["","No preference"],...THEMES.map(t=>[t,t])])}
<div>${lbl("Include in the price")}${chips("f","add",ADD.map(k=>[k,ITEMS[k]]))}${check("Only show packages that list all of these","f","must")}</div>
<div class="two">${sel("Indoor / outdoor","f","setting",[["","Either"],["Indoor","Indoor"],["Outdoor","Outdoor"]])}${sel("Party duration","f","hours",[["","Any"],["2","2 hours"],["2.5","2.5 hours"],["3","3 hours"]])}</div>
<div>${check("Party room needed","f","room")}${check("Parent seating needed","f","seating")}${check("We want to bring our own cake","f","ownCake")}${check("Food for adults","f","adultFood")}${check("Full-day play","f","full")}${check("We want to bring our own food","f","ownFood")}</div>
<button class="link" data-reset>${ico("x")}Clear all filters</button><p class="muted">Distance is chosen with your area, above the results.</p>
<div class="apply"><button class="btn" data-fo="0">Show results</button></div></aside>
<div>${nearBox()}<div class="two" style="margin-bottom:8px">${inp("Search","f","q","search","Venue or activity")}${sel("Sort by","f","sort",[["match","Relevance"],...(here?[["near","Nearest first"]]:[]),["cost","Price: low to high"],["costd","Price: high to low"],["area","Location: A to Z"]])}</div><div id="res">${results()}</div></div></div>`,
venues:()=>{const all=Object.values(V).sort((a,b)=>(here?(km(a)??999)-(km(b)??999):0)||a.name.localeCompare(b.name)),close=all.filter(v=>!far(v)),rest=all.filter(far),first=S.more?close:close.slice(0,8);
 const from=v=>{const a=packs(v.id).flatMap(p=>[p.weekday,p.weekend].filter(x=>x!=null).map(x=>[x,p.priceType])).sort((x,y)=>x[0]-y[0])[0];return a?`from ${aed(a[0])}${a[1]==="per_child"?" per child":""}`:"ask for price"};
 const line=v=>`<a class="vrow" href="#venue/${v.id}"><div><b>${esc(v.name)}</b><small>${esc(v.area)}${away(v)} · ${from(v)}</small></div><i>${ico("next")}</i></a>`;
 return`${back("home","Home")}<h1>Venues near you</h1>${nearBox(1)}<h2>${here&&radius?`${close.length} within ${radius} km`:`${all.length} venues and branches`}</h2><p class="muted">${here?"Nearest first":"A to Z"}. No venue can pay to be listed higher.</p>
 ${close.length?`<div class="vrows">${first.map(line).join("")}</div>`:`<div class="card">Nothing listed within ${radius} km yet. Try a bigger distance.</div>`}${close.length>first.length?`<button class="btn sec wide" data-more>Show ${close.length-first.length} more</button>`:""}
 ${rest.length?`<details class="card fold"><summary>Further away (${rest.length})</summary><div class="vrows">${rest.map(line).join("")}</div></details>`:""}`},
venue:()=>{const v=V[S.id],a=packs(S.id);if(!v)return views.venues();const u=f=>uniq(a.map(f)),acts=venueActs(v.id),themes=uniq(a.flatMap(p=>p.themes));
 return`${back("venues","All venues")}${v.photos[0]?img(v.photos[0],"big"):noPhoto(1)}
 ${v.photos.length>1?`<div class="gallery">${v.photos.slice(1).map(x=>img(x)).join("")}</div>`:v.photos.length?"":'<p class="muted">No venue photos yet. They are added only with the venue\'s permission.</p>'}
 <div class="head"><h1>${esc(v.name)}</h1>${saveBtn("v",v.id,1)}</div><p class="muted">${ico("pin")} ${esc(v.area)}${v.home?"":", Dubai"}${away(v)}</p>${v.priceNote?`<div class="card"><p>${esc(v.priceNote)}</p><p class="muted">No package breakdown yet. Confirm with the venue.</p></div>`:""}
 <div class="actions">${v.home?"":`<a class="btn small" target="_blank" rel="noopener" href="${directions(v)}">${ico("pin")}Directions</a>`}${a.length?`<a class="btn small sec" href="#venue/${v.id}" data-jump="vp">${a.length} packages</a>`:""}</div>
 <h2 class="hi">${ico("star")}Activities</h2>${actTags(acts)}${themes.length?`<p class="muted">Themes listed: ${esc(themes.join(", "))}</p>`:""}
 <h2 class="hi">${ico("building")}Facilities</h2>${facTags(v.id)}
 ${v.home?"":`<h2 class="hi">${ico("pin")}Location</h2><div class="card"><p>${ico("pin")} ${esc(v.address||v.area+", Dubai")}</p><a class="btn small sec" target="_blank" rel="noopener" href="${directions(v)}">${ico("pin")}Open directions</a></div>`}
 <h2 class="hi">${ico("help")}Good to know</h2><div class="card">${rows([["Ages",venueAges(v.id)],["Adults",u(p=>p.adultNote).map(esc).join("; ")||"Entry rules not published"],["Outside cake",a[0]?.outsideCake===true?"Allowed":a[0]?.outsideCake===false?"Not allowed":ask],["Outside food",a[0]?.outsideFood===false?"Not allowed":a[0]?.outsideFood===true?"Allowed":ask],["Address",esc(v.address)||ask],["Phone",esc(v.phone)||ask],["Website",v.website?`<a href="${esc(v.website)}" rel="noopener" target="_blank">Open</a>`:ask]])}</div>
 ${a.length?`<h2 id="vp" class="hi">${ico("cake")}Birthday packages</h2>${grid(a.map(p=>pkg(p)))}`:""}
 <h2 class="hi">${ico("shield")}Source and checks</h2><div class="card">${rows([["Status",badge(v)],["Source",esc(v.source)],["Collected",v.collected],["Last verified",v.lastVerified||"Not yet"]])}<p class="muted">Still to confirm: ${uniq(a.flatMap(missing)).join(", ")||"nothing listed"}.</p></div>
 <p><button class="btn sec" data-invite="${v.id}">${ico("mail")}Make an invite for this venue</button></p>`},
package:()=>{const p=kg(S.id);if(!p)return views.venues();const v=V[p.venueId],pr=n=>n==null?ask:aed(n)+(p.priceType==="per_child"?" per child":"");
 const names=st=>Object.keys(ITEMS).filter(k=>p.items[k]?.[0]===st),it=k=>[ITEMS[k],item(p,k)],fold=(h,body,open)=>`<details class="card fold" ${open?"open":""}><summary>${h}</summary>${body}</details>`;
 const c=cost(p,query()),unk=Object.keys(ITEMS).filter(k=>!p.items[k]),others=packs(p.venueId).filter(x=>x.id!==p.id);
 const grp=(t,keys)=>{const l=keys.filter(k=>["inc","opt"].includes(p.items[k]?.[0]));return l.length?`<div class="grp"><b>${t}</b>${rows(l.map(k=>k==="cake"&&p.cakeNote?["Cake",esc(p.cakeNote)]:it(k)))}</div>`:""};
 const acts=`<div class="actions"><button class="btn small" data-calc="${p.id}">${ico("calc")} Estimate cost</button>${cmpBtn(p.id)}${saveBtn("p",p.id,1)}</div>`;
 const whats=grp("Entertainment",["host","show","face"])+grp("Food and drinks",["meal","drinks","cake"])+grp("Decoration and gifts",["decor","bags"]);
 return`${back("venue/"+v.id,esc(v.name))}${photoOf(p)}<h1>${esc(p.name)}</h1><p class="muted">${esc(v.name)} · ${esc(v.area)}</p>${keyTags(p)}${actTags(p.activities)}
 <div class="card summary"><div class="price">${money(c)}</div><div class="muted">${c?`for ${S.f.kids} children, ${day(S.f.date)}${c.unknown.length?`. Still to ask: ${esc(c.unknown.join(", "))}`:""}`:"Not offered on your chosen date"}</div><div>${DEMO?tag("sample","Demo data"):badge(p)}</div></div>${acts}
 <h2 class="hi">${ico("gift")}What's included</h2><div class="card">${whats||'<span class="muted">No inclusions are recorded.</span>'}${p.themes.length?`<p class="muted">Themes: ${esc(p.themes.join(", "))}</p>`:""}</div>
 <h2 class="hi">${ico("alert")}Not included and restrictions</h2><div class="card">${rows([["Not included",names("exc").map(k=>ITEMS[k]).join(", ")||"Nothing listed"],["Ask the venue about",unk.map(k=>ITEMS[k]).join(", ")||"Nothing"],["Height limits",p.heightMinCm?p.heightMinCm+" cm or more":ask],["Outside cake",p.outsideCake===true?"Allowed":p.outsideCake===false?"Not allowed":ask],["Outside food",p.outsideFood===false?"Not allowed":p.outsideFood===true?"Allowed":ask],["Deposit and cancellation",ask]])}${p.notes?`<p>${esc(p.notes)}</p>`:""}</div>
 ${fold("Full price details",rows([["Pricing applies to",p.priceType==="package"?`${p.minChildren} children`:"each child"],["Mon–Thu",p.weekday==null&&p.weekend!=null?"Not offered":pr(p.weekday)],["Fri–Sun",p.weekend==null&&p.weekday!=null?"Not offered":pr(p.weekend)],...(p.socksPerChild?[["Socks",aed(p.socksPerChild)+" per child"]]:[]),["VAT",p.vat==="add_5"?"5% added":p.vat==="not_stated"?"Not stated, confirm":"Assumed included, confirm"],["Minimum children",p.minChildren>1?p.minChildren:ask],["Maximum children",p.maxChildren??ask],p.priceType==="package"?["Each extra child",p.extraChild!=null?aed(p.extraChild):ask]:["Birthday child",p.birthdayChildFree?"Free":"Counted"]]))}
 ${fold("Timing, room and adults",rows([["Party time",esc(p.partyTime)],["Play access",esc(p.playAccess)],["Party room",p.partyRoom?"Yes":p.partyRoom===false?"No":ask],["Parent seating",p.parentSeating?"Yes":p.parentSeating===false?"No":ask],["Adults",esc(p.adultNote)||ask],["Food for adults",esc(p.adultIncluded)||(p.adultFoodPrice?`From ${aed(p.adultFoodPrice)}`:ask)]]))}
 ${fold("Where this information came from",rows([["Source",esc(p.source)],["Collected",p.collected],["Last verified",p.lastVerified||"Not yet"]]))}
 ${v.home?"":`<h2 class="hi">${ico("pin")}Location</h2><div class="card"><p>${ico("pin")} ${esc(v.address||v.area+", Dubai")}</p><a class="btn small sec" target="_blank" rel="noopener" href="${directions(v)}">${ico("pin")}Open directions</a></div>`}
 ${others.length?`<h2>More at ${esc(v.name)}</h2>${grid(others.map(x=>pkg(x)))}`:""}
 <p><button class="btn small sec" data-invite="${v.id}">${ico("mail")}Make an invite for this venue</button></p>`},
compare:()=>{const ps=S.cmp.map(kg).filter(Boolean);if(ps.length<2)return`<h1>Compare packages</h1><div class="card blank">${duo}<p>Choose 2 to 4 packages to compare them side by side. ${ps.length?"1 selected: add at least 1 more.":"None selected yet."}</p><a class="btn" href="#explore">${ico("search")}Choose packages</a>${saved.p.filter(kg).length>1?' <button class="btn sec" data-cmpall>Use my shortlist</button>':""}</div>`;
 const R=cmpRows(ps);
 return`<h1>Compare packages</h1><p class="muted">For ${S.f.kids} children on ${S.f.date}. Swipe sideways if a package is off screen.</p>
 <label class="check" style="border:0"><input type="checkbox" data-m="x.diff" ${S.diff?"checked":""}><span>Show differences only</span></label>
 <div class="chips tight">${tag("inc",ico("check")+"Included")}${tag("opt",ico("plus")+"Optional")}${tag("exc",ico("x")+"Not included")}${tag("unk",ico("help")+"Ask")}</div>
 <div class="cmp" tabindex="0" role="region" aria-label="Comparison table"><table style="--cols:${ps.length}"><thead><tr><th>Package</th>${ps.map(p=>`<th><a href="#package/${p.id}">${esc(p.name)}</a><small>${esc(V[p.venueId].name)}</small><button class="link" data-cmp="${p.id}">${ico("trash")}Remove</button></th>`).join("")}</tr></thead>
 <tbody>${R.map(([n,f])=>{const t=ps.map(f),d=new Set(t.map(String)).size>1;return S.diff&&!d?"":`<tr class="${d?"diff":""}"><th scope="row">${lab(n)}</th>${t.map(x=>`<td>${x}</td>`).join("")}</tr>`}).join("")}</tbody></table></div>
 <p><a class="btn" href="#report">${ico("share")} Comparison report</a></p>`},
report:()=>{const ps=S.cmp.map(kg).filter(Boolean);if(ps.length<2)return`${back("compare","Compare")}<h1>Comparison report</h1><div class="card blank">${duo}<p>Pick 2 to 4 packages first.</p><a class="btn" href="#explore">${ico("search")}Choose packages</a></div>`;
 const {diff,same}=reportData(ps);
 return`${back("compare","Compare")}<h1>Comparison report</h1><p class="muted">${S.f.kids} children on ${S.f.date}. Estimates, not quotes. Your private notes are not included.</p>
 <div class="actions"><button class="btn small" data-report="share">${ico("share")}Share image</button><button class="btn small sec" data-report="pdf">${ico("download")}Save PDF</button><button class="btn small sec" data-report="text">${ico("copy")}Copy text</button></div><p class="muted" id="rmsg" role="status"></p>
 ${ps.map((p,n)=>`<div class="card rcard"><b>${n+1}. ${esc(p.name)}</b><div class="muted">${esc(V[p.venueId].name)} · ${esc(V[p.venueId].area)}</div><div class="price">${money(cost(p,query()))}</div>${DEMO?tag("sample","Demo data"):badge(p)}</div>`).join("")}
 <h2 class="hi">${ico("compare")}Differences</h2>${diff.map(([n,t])=>`<div class="card rcard"><h3>${n}</h3>${t.map((x,i)=>`<div class="rline"><span class="n">${i+1}</span><span>${esc(x)}</span></div>`).join("")}</div>`).join("")}
 <h2>The same for all</h2><div class="card">${same.length?rows(same.map(([n,t])=>[n,esc(t[0])])):"Nothing is identical."}</div>`},
cost:()=>{const q=S.calc,p=kg(q.id);
 const step=(n,k)=>`<div class="step"><span>${n}</span><span class="step"><button data-step="${k}" data-d="-1" aria-label="Fewer ${n}">${ico("minus")}</button><input type="number" inputmode="numeric" min="0" data-m="calc.${k}" value="${q[k]}" aria-label="${n}"><button data-step="${k}" data-d="1" aria-label="More ${n}">${ico("plus")}</button></span></div>`;
 const hint=k=>{const x=p.items[k];return!x?"price unknown":x[0]==="inc"?"included":x[0]==="exc"?"not included":`+${aed(x[1])}${x[2]==="child"?"/child":""}`};
 const we=isWeekend(q.date);
 return`<h1>Estimate your celebration cost</h1><p class="muted">Estimates are not booking quotes. Confirm final prices and conditions with the venue.</p>
 <div id="sum">${summary()}</div>
 <h2 class="hi">${ico("users")}Your party</h2><div class="card"><label class="field">Package<select data-m="calc.id">${opts(K.map(x=>[x.id,`${V[x.venueId].name} · ${x.name}`]).sort((a,b)=>a[1].localeCompare(b[1])),q.id)}</select></label>
 <div class="field" style="margin-top:10px">Day type</div><div class="chips"><button class="chip" data-day="0" aria-pressed="${!we}">Mon–Thu</button><button class="chip" data-day="1" aria-pressed="${we}">Fri–Sun</button></div>
 <div style="margin-top:10px">${inp("Party date","calc","date","date")}</div>${step("Children","kids")}${step("Adults","adults")}</div>
 <h2 class="hi">${ico("plus")}Optional extras</h2><div class="card"><div class="chips">${ADD.map(k=>`<button class="chip" data-chip="calc.add" data-v="${k}" aria-pressed="${q.add.includes(k)}">${ico({meal:"food",drinks:"cup",cake:"cake",host:"user",decor:"balloon",face:"smile",show:"star",bags:"gift"}[k])}${ITEMS[k]} <small>${hint(k)}</small></button>`).join("")}</div>${check("Food for adults","calc","adultFood")}<div style="margin-top:12px">${inp("Additional spending you expect (AED)","calc","other","number","Your own estimate")}</div></div>
 <h2 class="hi">${ico("calc")}Breakdown</h2><div class="card" id="break">${breakdown()}</div>
 <h2 class="hi">${ico("alert")}Assumptions</h2><div class="card"><ul class="plain"><li>Prices are ${DEMO?"made up":`marked “${STATUS[p.status][1]}”`}.</li><li>${p.vat==="add_5"?"5% VAT is added.":p.vat==="not_stated"?"VAT is not stated and is not in the total.":"VAT is assumed to be included."}</li><li>Anything marked unknown is <b>not</b> in the total and is not free.</li><li>Deposits, cancellation fees and public holiday pricing are not included.</li></ul><p><button class="btn small sec" data-pkg="${p.id}">${ico("eye")}See package details</button></p></div>`},
saved:()=>list(false),list:()=>list(true),
ideas:()=>`${back("home","Home")}<h1>Build a party idea</h1><div class="lead"><p class="muted">Tell us about your child and see packages that match.</p><figure>${photo("party")}<figcaption>Illustrative image</figcaption></figure></div><div class="card stack"><div class="two">${inp("Child's age","idea","age")}${inp("Children","idea","kids")}</div>
 <div class="two">${inp("Budget (AED)","idea","budget")}${sel("How long?","idea","len",[["any","Any length"],["full","Full day only"]])}</div>
 <details class="multi" ${S.multi?"open":""}><summary><span><b>Interests</b><small>${S.idea.love.length?esc(S.idea.love.join(", ")):"Surprise me. Pick as many as you like"}</small></span></summary>${chips("idea","love",uniq([...THEMES,"Space","Dinosaur","Superhero","Princess","Football","Gaming","Art"]).map(x=>[x,x]))}</details>
 <div>${lbl("Preferred activities")}${chips("idea","acts",ACTS.map(a=>[a,NAMES[a]]))}</div>
  <div class="two">${sel("Indoor / outdoor","idea","setting",[["","Either"],["Indoor","Indoor"],["Outdoor","Outdoor"]])}${sel("Boy or girl? (optional)","idea","who",[["","Skip"],["girl","Girl"],["boy","Boy"]])}</div></div>${nearBox()}<div id="res">${ideas()}</div>`,
about:()=>`${back("home","Home")}<h1>How we treat information</h1><div class="card">${rows([["Ratings and reviews","None shown"],["Paid placement","None"],["Missing details","Marked “Ask the venue”"],["Your answers","Stay in this browser until you share them"],["Map","Pictures come from OpenStreetMap, which can see the part of the map you view"],["Child's details","Never uploaded. Saved on your phone only if you tap Save invite details"],["Demonstration data",'Kept in a separate file. <a href="./?demo=1#explore">View the demo</a>']])}</div><p>${replay()}</p><h2>What the labels mean</h2><div class="card">${rows(Object.entries(STATUS).filter(([k])=>!HIDDEN.includes(k)).map(([k,s])=>[tag(...s),{venue_confirmed:"The venue told us",verified_from_official_source:"Checked on the venue's own material",published_unconfirmed:"From a brochure or website, not yet checked with the venue",secondary_source_only:"From someone other than the venue",requires_confirmation:"We don't know enough",conflicting_information:"Sources disagree"}[k]]))}</div>`,
invite:()=>"",feedback:()=>""};
const replay=()=>`<button class="btn sec" data-intro>${ico("eye")}Replay intro</button>`;
function ideas(){const i=S.idea,kids=Math.max(1,+i.kids||1),f={...blank(),age:i.age,kids,budget:i.budget,full:i.len==="full",acts:i.acts,setting:i.setting,date:S.f.date};
 const all=matches(f).filter(x=>!x.over&&!x.far),listed_=x=>i.love.filter(l=>x.p.themes.includes(l)).length,seen=new Set(),list=[...all].sort((a,b)=>listed_(b)-listed_(a)).filter(x=>{const k=x.p.venueId+!!x.p.fullDay;return !seen.has(k)&&seen.add(k)});
 // Any length keeps full-day packages in, and puts one among the first three when one fits.
 const day_=list.findIndex(x=>x.p.fullDay);if(day_>2)list.splice(2,0,...list.splice(day_,1));
 const key=JSON.stringify([i,here?.area,here?.at,radius]);if(key!==S.ideaKey){S.ideaKey=key;S.ideaN=3}
 const found=list.slice(0,S.ideaN),left=list.length-found.length;
 if(!list.length)return`<div class="card">${empty}<p>Nothing in our list matches all of that. Try a higher budget, a bigger distance or fewer activities.</p></div>`;
 const general={play:["Jungle","Space"],jump:["Trampoline","Superhero"],action:["Laser tag","Secret agent"],art:["Art studio","Unicorn"],science:["Space","Dinosaur"],spa:["Spa","Princess"],"":+i.age<6?["Jungle","Dinosaur","Unicorn"]:["Gaming","Superhero","Dance party"]};
 const lean=i.who==="girl"?["Princess","Unicorn","Barbie","Dance party","Art studio","Flower tea","Spa"]:i.who==="boy"?["Superhero","Dinosaur","Football","Lego","Minecraft","Avengers","Secret agent","Laser tag"]:[];
 const order=a=>[...a].sort((x,y)=>lean.includes(y)-lean.includes(x));
 return`<h2>${list.length} matching idea${list.length>1?"s":""}</h2><p class="muted">Showing ${found.length}. These match what you entered. They are not ranked as best.</p>${grid(found.map((x,n)=>{const p=x.p,v=V[p.venueId],own=order(p.themes),g=order(general[i.acts[0]]||general[""]),theme=i.love.find(l=>p.themes.includes(l))||i.love[n%i.love.length]||own[n%own.length]||g[n%g.length],why=[];
  why.push(p.themes.includes(theme)?`Lists a ${theme} theme.`:`${theme} isn't a listed theme here, so ask if they can do it.`);
  if(i.age)why.push(p.ageMin!=null||p.ageMax!=null?`Age ${i.age} is within its listed ages ${ages(p)}.`:"Age limits aren't stated, so ask.");
  const hit=i.acts.filter(a=>p.activities.includes(a));if(hit.length)why.push(`Has ${hit.map(a=>NAMES[a].toLowerCase()).join(" and ")}.`);
  if(here&&km(v)!=null)why.push(`In ${v.area}, about ${Math.max(1,Math.round(km(v)))} km from ${here_()}.`);
  if(+i.budget)why.push(`${x.c.unknown.length?"From ":""}${aed(x.c.total)} for ${kids} children is within ${aed(i.budget)}${x.c.unknown.length?", before unknown costs":""}.`);
  if(x.unsure.length)why.push(`Not recorded: ${x.unsure.join(", ")}.`);
  return`<div><div class="match"><b>${esc(theme.replace(/ party$/i,""))} party${p.fullDay?" · Full-day play":""}</b><ul class="plain">${why.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>${pkgFor(p,f)}</div>`}))}${left?`<button type="button" class="btn sec wide" data-ideas>Show ${Math.min(3,left)} more (${left} left)</button>`:""}`}
function pkgFor(p,f){const keep=S.f;S.f=f;const h=pkg(p);S.f=keep;return h}
const calcQ=()=>({...S.calc,kids:Math.max(1,Math.floor(+S.calc.kids)||1),adults:Math.max(0,Math.floor(+S.calc.adults)||0),other:Math.max(0,+S.calc.other||0)});
function summary(){const q=calcQ(),p=kg(q.id),c=cost(p,q),past=q.date<new Date().toLocaleDateString("en-CA");
 return`<div class="total"><div>Estimated total${DEMO?" (demonstration)":""}</div><div class="price">${money(c)}</div><div class="sub">${c?`${q.kids} ${q.kids>1?"children":"child"}, ${q.adults} adults, ${day(q.date)}${c.unknown.length?` · ${c.unknown.length} cost${c.unknown.length>1?"s":""} still unknown`:""}`:"Pick another day"}</div></div>${past?`<p>${tag("exc","That date has passed")}</p>`:""}${p.maxChildren&&q.kids>p.maxChildren?`<p>${tag("exc",`Over the limit of ${p.maxChildren} children`)}</p>`:""}`}
function breakdown(){const q=calcQ(),p=kg(q.id),c=cost(p,q);if(!c)return`<p>This package isn't offered on that day (${isWeekend(q.date)?"Fri–Sun":"Mon–Thu"}). Pick another date.</p>`;
 const row=(k,name)=>{const L=c.lines.filter(l=>l[2]===k),U=c.unknownBy[k]||[],x=p.items[k],sum=L.reduce((t,l)=>t+l[1],0);let val,why=L.map(l=>`${l[0]}${l[1]?`: ${l[1]<0?"− "+aed(-l[1]):aed(l[1])}`:""}`).join("; ");
  if(k==="allowance"){val=p.priceType==="package"?`${p.minChildren} children`:`Minimum ${p.minChildren}`;why=p.priceType==="package"?"Covered by the base price":"Each child is priced";if(p.priceType!=="package"&&p.minChildren<=1)val="No minimum stated"}
  else if(U.length){val=ask;why=`Price unknown: ${U.join(", ")}. Not in the total.`}
  else if(L.length)val=sum?(sum<0?"− "+aed(-sum):aed(sum)):"Included";
  else if(k==="children")val="None";
  else if(k==="adults"){val=p.adultFree!=null?"None":ask;why=p.adultFree!=null?"Your adults are within the free entry allowance":"Adult entry rules not published"}
  else if(k==="tax"){val=p.vat==="not_stated"?"Not stated":"In prices";why=p.vat==="not_stated"?"The venue does not say whether VAT is added. Ask.":"VAT assumed included. Other mandatory charges are not stated."}
  else if(k==="adultFood"){val="Not added"}
  else if(k==="extras")val="Not added";
  else val=!x?tag("unk","Unknown"):x[0]==="inc"?"Included":x[0]==="exc"?"Not included":`Not added (${aed(x[1])}${x[2]==="child"?" / child":""})`;
  return[`${name}${why?`<br><small>${esc(why)}</small>`:""}`,val]};
 // Same lines and totals as before, grouped so it is clear what is paid, free, unknown or left out.
 const G=[["In your estimate","wallet",[]],["Included at no extra cost","check",[]],["Unknown: ask the venue","help",[]],["Not added or not needed","minus",[]]];
 for(const[k,n]of CATEGORIES){const r=row(k,n),x=p.items[k],priced=c.lines.filter(l=>l[2]===k).reduce((t,l)=>t+l[1],0),unknown=(c.unknownBy[k]||[]).length||/tag unk/.test(r[1]);
  G[unknown?2:priced?0:/^(Included|In prices)$/.test(r[1])||k==="allowance"?1:3][2].push(r)}
 return G.filter(g=>g[2].length).map(([t,i,l],n)=>`<section class="bgroup g${["pay","free","unk","off"][["In your estimate","Included at no extra cost","Unknown: ask the venue","Not added or not needed"].indexOf(t)]}"><h3>${ico(i)}${t}</h3>${rows(l)}</section>`).join("")+`<div class="total"><div>Estimated total${DEMO?" (demonstration)":""}</div><div class="price">${money(c)}</div><div class="sub">Sum of the priced lines above${p.vat==="add_5"?", including VAT":""}. ${c.unknown.length?"Some costs aren't known, so the final bill will be different.":`Prices are ${DEMO?"made up":STATUS[p.status][1].toLowerCase()}.`}</div></div>`}
function list(shared){const ids=(shared?S.shared:saved.p).filter(kg),vs=shared?[]:saved.v.filter(i=>V[i]),h=shared?"Shared shortlist":"Your shortlist";
 if(!ids.length&&!vs.length)return`<h1>${h}</h1><div class="card blank">${emptyPic("party")}<p>Packages you save appear here.</p><a class="btn" href="#explore">${ico("search")}Explore venues</a></div>`;
 return`${shared?back("saved","Saved"):""}<h1>${h}</h1><p class="muted">${shared?"Someone shared these with you. Your own list isn't changed.":"Saved on this phone only. Notes are never shared. Tap + Compare to select."}</p>${grid(ids.map(i=>shared?pkg(kg(i)):`<div>${pkg(kg(i))}<label class="field note">${ico("edit")} Private note<textarea data-note="${i}" rows="2" maxlength="300" placeholder="Only you can see this">${esc(notes[i]||"")}</textarea></label></div>`))}
 ${vs.length?`<h2>Saved venues</h2><div class="card">${vs.map(i=>`<div class="head"><a href="#venue/${i}">${esc(V[i].name)}</a>${saveBtn("v",i,1)}</div>`).join("")}</div>`:""}
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">${!shared&&S.cmp.length>1?`<a class="btn" href="#compare">${ico("compare")} Compare selected (${S.cmp.length})</a>`:ids.length>1?`<button class="btn" data-cmpall>${ico("compare")} Compare ${Math.min(4,ids.length)}</button>`:""}${!shared&&ids.length?`<button class="btn sec" data-share>${ico("share")} Share shortlist</button>`:""}</div><div id="out2"></div>`}
const NAV=[["home","Home","home"],["explore","Explore","search"],["compare","Compare","compare"],["cost","Cost","calc"],["saved","Saved","save"]];
function render(){store(DEMO?"bp-compare-demo":"bp-compare",S.cmp);const stat=S.view==="invite"||S.view==="feedback";
 $("page").hidden=stat;$("page").innerHTML=views[S.view]();$("v-invite").hidden=S.view!=="invite";$("v-feedback").hidden=S.view!=="feedback";
 const cur={venue:"explore",venues:"explore",package:"explore",list:"saved",ideas:"home",invite:"home",report:"compare",about:"home",feedback:"home",settings:"home"}[S.view]||S.view,n={compare:S.cmp.length,saved:saved.p.length+saved.v.length};
 for(const id of["bar","topnav"])$(id).innerHTML=NAV.map(([v,t,i])=>`<a href="#${v}" ${v===cur?'aria-current="page"':""} aria-label="${t}${n[v]?`, ${n[v]}`:""}"><span class="ni">${ico(i)}${n[v]?`<b class="badge">${n[v]}</b>`:""}</span><span>${t}</span></a>`).join("");
 $("tray").innerHTML=S.cmp.length&&!S.fo&&["explore","venue","package","ideas"].includes(S.view)?`<div class="tray"><span>${S.cmp.length} of 4 selected</span><a class="btn small" href="#compare">Compare</a></div>`:"";document.body.classList.toggle("has-tray",!!$("tray").innerHTML);UI.hydrate();drawMap()}
const keep=()=>{const y=scrollY,s=document.querySelector(".filters")?.scrollTop||0;render();const b=document.querySelector(".filters");if(b)b.scrollTop=s;scrollTo(0,y)};
function route(){const[page,arg]=location.hash.slice(1).split("/");S.view=views[page]?page:"home";S.id=arg||null;S.fo=false;S.more=false;S.multi=false;pinned="";
 if(S.view==="list")S.shared=[...new Set((arg||"").split(","))].filter(kg);render();scrollTo(0,0)}
const go=h=>{location.hash==="#"+h?route():location.hash=h};
document.addEventListener("click",e=>{const j=e.target.closest("[data-jump]");if(j){e.preventDefault();$(j.dataset.jump).scrollIntoView();return}const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.save){const[t,id]=d.save.split(":"),a=saved[t],i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);store(SKEY,saved);keep()}
 else if(d.cmp){const i=S.cmp.indexOf(d.cmp);i<0?S.cmp.push(d.cmp):S.cmp.splice(i,1);keep()}
 else if(d.chip){const[o,k]=d.chip.split("."),a=S[o][k],i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1);keep()}
 else if(d.report){const ps=S.cmp.map(kg).filter(Boolean),say=t=>{$("rmsg").textContent=t};
  if(d.report==="text"){const t=reportText(ps);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>say("Copied.")).catch(()=>say("Couldn't copy on this phone. Use Share image."))}
  else if(d.report==="pdf")canvasPdf(reportCanvas(ps)).then(f=>saveFile(f,"comparison.pdf"));else shareCanvas(reportCanvas(ps),"comparison.png")}
 else if(d.look){const[k,v]=d.look.split(":"),ok=UI.set(k,v);keep();if(!ok)$("lookmsg").textContent="This phone couldn't save the choice."}
 else if(d.day!==undefined){const x=new Date(S.calc.date+"T12:00");while(isWeekend(x.toLocaleDateString("en-CA"))!==(d.day==="1"))x.setDate(x.getDate()+1);S.calc.date=x.toLocaleDateString("en-CA");keep()}
 else if("intro"in d)Intro.play()
 else if(d.pkg)go("package/"+d.pkg)
 else if(d.love){S.f.acts=[d.love];go("explore")}
 else if(d.fo!==undefined){S.fo=d.fo==="1";keep()}
 else if("reset"in d){S.f=blank();setHere(null)}
 else if("cmpall"in d){S.cmp=uniqKeep([...S.cmp,...(S.view==="list"?S.shared:saved.p).filter(kg)]).slice(0,4);go("compare")}
 else if(d.calc){const p=kg(d.calc);Object.assign(S.calc,{id:p.id,kids:+S.f.kids||p.minChildren,adults:+S.f.adults||0,date:S.f.date,add:[...S.f.add],adultFood:S.f.adultFood});go("cost")}
 else if(d.step){S.calc[d.step]=Math.max(d.step==="kids"?1:0,(Math.floor(+S.calc[d.step])||0)+ +d.d);keep()}
 else if(d.invite){const v=V[d.invite];Invite.open({venue:v.name,address:`${v.area}, Dubai`,date:S.f.date,age:S.f.age,theme:S.f.theme});go("invite")}
 else if("share"in d){const u=location.href.split("#")[0]+"#list/"+saved.p.filter(kg).join(",");
  const show=()=>{$("out2").innerHTML=`<p class="muted">Copy this link:</p><input class="search" readonly value="${esc(u)}" aria-label="Shortlist link">`};
  if(navigator.share)navigator.share({title:"Birthday shortlist",url:u}).catch(show);else show()}});
function bind(t){const[o,k]=t.dataset.m.split("."),v=t.type==="checkbox"?t.checked:t.value;if(o==="x")S.diff=v;else S[o][k]=v}
document.addEventListener("input",e=>{const id=e.target.dataset.note;if(id){notes[id]=e.target.value;store(NKEY,notes)}});
document.addEventListener("change",e=>{const k=e.target.dataset.todo;if(k){done[k]=e.target.checked;store(TKEY,done);const s=$("plancount");if(s){s.textContent=`${planned()} of ${STEPS.length} complete`;$("planbar").style.width=planned()/STEPS.length*100+"%"}}});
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
Brief: age ${f.age||"any"}, ${f.kids} children, ${f.adults} adults, budget ${f.budget||"any"}, area ${here?`${here_()}${radius?` within ${radius} km`:""}`:"anywhere"}, activities ${f.acts.join("/")||"any"}, theme ${f.theme||"any"}`);
 memory=l;let msg="Saved. Tap Send answers to share them.";
 try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){msg="Couldn't save on this phone. Copy all answers before closing."}
 if($("wipe").checked){S.f=blank();S.cmp=[];saved={p:[],v:[]};store(SKEY,saved);notes={};done={};store(NKEY,notes);store(TKEY,done);Invite.reset();msg="Saved. The app is cleared for the next parent."}
 ["useful","ease","problems","sure","missing","last"].forEach(i=>{const e=$(i);e.tagName==="SELECT"?e.selectedIndex=0:e.value=""});picks();start=Date.now();$("out").hidden=true;count();render();$("msg").textContent=msg});
$("all").addEventListener("click",()=>{const l=load();l.length?copy(l.join("\n\n"),"Copied all answers."):$("msg").textContent="No answers saved yet."});
$("send").addEventListener("click",()=>{const l=load();if(!l.length){$("msg").textContent="Save your answers first.";return}const text=l.join("\n\n");
 if(navigator.share)navigator.share({title:`${UI.brand.name} feedback`,text}).catch(()=>{});else copy(text,"Copied. Paste it into a message.")});
count();picks();
document.addEventListener("click",e=>{if(!e.target.closest("[data-ideas]"))return;const y=scrollY;S.ideaN+=3;$("res").innerHTML=ideas();UI.hydrate();scrollTo(0,y)});
document.addEventListener("toggle",e=>{if(e.target.classList?.contains("multi"))S.multi=e.target.open},true);
Invite.init(Object.values(V).map(v=>({name:v.name,area:v.area})));
addEventListener("hashchange",()=>{route();if(S.view==="feedback"){picks();count()}});route();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
})();
