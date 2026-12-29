(async function(){
const {ITEMS,STATUS,NAMES,validate,missing}=Core;
const UPLOAD="https://github.com/mrcoolenator123-wq/birthday-compare/upload/app/data";
const box=document.getElementById("admin");
const data=await (await fetch("data/venues.json",{cache:"no-store"})).json();
let venue="",pack="",dirty=false;
const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const today=()=>new Date().toLocaleDateString("en-CA");
const V=()=>data.venues.find(v=>v.id===venue),P=()=>data.packages.find(p=>p.id===pack);
const opt=(list,cur)=>list.map(([v,t])=>`<option value="${esc(v)}" ${String(cur??"")===String(v)?"selected":""}>${esc(t)}</option>`).join("");
// type: text, num, date, list, bool, or a list of options
const field=(obj,key,label,type="text")=>{const r=obj==="v"?V():P(),x=r[key];
 if(Array.isArray(type))return`<label class="field">${label}<select data-o="${obj}" data-k="${key}">${opt(type,x)}</select></label>`;
 return`<label class="field">${label}<input type="${type==="num"?"number":type==="date"?"date":"text"}" data-o="${obj}" data-k="${key}" data-t="${type}" value="${esc(type==="list"?(x||[]).join(", "):x)}"></label>`};
const statuses=Object.entries(STATUS).filter(([k])=>k!=="founder_estimate_not_for_publication").map(([k,s])=>[k,s[1]]);
const yn=[["","Unknown"],["true","Yes"],["false","No"]];
const record=o=>field(o,"status","Status",statuses)+field(o,"source","Source (brochure, website, who told you)")+field(o,"collected","Date collected")+field(o,"lastVerified","Last verified","date");
function render(){
 const errors=validate(data),v=V(),p=P();
 box.innerHTML=`<div class="card"><label class="field">Venue<select id="venue">${opt([["","Choose a venue"],...data.venues.map(x=>[x.id,x.name])],venue)}</select></label><button class="link" id="addv">+ Add a venue</button>
 ${v?`<label class="field">Package<select id="pack">${opt([["","Venue details only"],...data.packages.filter(x=>x.venueId===venue).map(x=>[x.id,x.name+(x.archived?" (archived)":"")])],pack)}</select></label><button class="link" id="addp">+ Add a package</button>`:""}</div>
 ${v&&!p?`<div class="card" style="margin-top:12px"><h3>Venue</h3>${field("v","name","Name")}${field("v","area","Area")}${field("v","address","Address")}${field("v","phone","Phone")}${field("v","website","Website")}${field("v","setting","Indoor or outdoor",[["","Not checked"],["Indoor","Indoor"],["Outdoor","Outdoor"],["Both","Both"]])}${record("v")}</div>`:""}
 ${p?`<div class="card" style="margin-top:12px"><h3>Package</h3>${field("p","name","Name")}${field("p","priceType","Price is",[["per_child","Per child"],["package","For the whole package"]])}${field("p","weekday","Mon–Thu price (AED, blank if unknown)","num")}${field("p","weekend","Fri–Sun price (AED)","num")}${field("p","minChildren","Children included or minimum","num")}${field("p","maxChildren","Maximum children","num")}${field("p","extraChild","Extra child price (whole-package prices)","num")}${field("p","ageMin","Youngest age","num")}${field("p","ageMax","Oldest age","num")}${field("p","vat","VAT",[["assumed_included","Assumed included"],["add_5","5% added"]])}${field("p","partyTime","Party time")}${field("p","playAccess","Play access")}${field("p","themes","Themes (comma separated)","list")}${field("p","durationHours","Party duration in hours","num")}${field("p","heightMinCm","Minimum height (cm)","num")}${field("p","partyRoom","Party room",yn)}${field("p","parentSeating","Parent seating",yn)}${field("p","notes","Notes")}
 <h3 style="margin-top:16px">Activities</h3><div>${Object.entries(NAMES).map(([k,n])=>`<label class="check"><input type="checkbox" data-act="${k}" ${p.activities.includes(k)?"checked":""}><span>${n}</span></label>`).join("")}</div>
 <h3 style="margin-top:16px">What's in it</h3>${Object.entries(ITEMS).map(([k,n])=>{const x=p.items[k];return`<div class="item"><span>${n}</span><select data-item="${k}">${opt([["","Unknown"],["inc","Included"],["opt","Optional"],["exc","Not included"]],x?.[0])}</select>${x?.[0]==="opt"?`<input type="number" data-price="${k}" value="${x[1]??""}" aria-label="${n} price" placeholder="AED">`:"<span></span>"}</div>`}).join("")}
 ${record("p")}${field("p","archived","Archived",[["false","No"],["true","Yes, hide it"]])}
 <p class="muted">Still missing: ${missing(p).join(", ")||"nothing"}.</p>
 ${p.history.length?`<p class="muted">Changes: ${p.history.map(h=>`${h.date} ${h.field} was ${h.was??"blank"}`).join("; ")}</p>`:""}</div>`:""}
 <h2>Check and publish</h2><div class="card">${errors.length?`<p><b>Fix these first:</b></p><ul>${errors.map(e=>`<li>${esc(e)}</li>`).join("")}</ul>`:"<p>All checks pass.</p>"}
 <button class="btn" id="dl" ${errors.length?"disabled":""}>Download venues.json</button>
 <p>Then <a href="${UPLOAD}" target="_blank" rel="noopener">upload it to the data folder on GitHub</a> and commit. The site updates in a few minutes.</p></div>
 <h2>Spreadsheet</h2><div class="card"><p>Download the prices, edit them in Google Sheets or Excel, save as CSV and load it back. Only existing packages are updated.</p><button class="btn sec" id="csvout">Download CSV</button><label class="field">Load an edited CSV<input type="file" id="csvin" accept=".csv,text/csv"></label><p id="csvmsg" class="muted">${esc(csvNote)}</p></div>
 <h2>What's missing</h2><div class="card">${data.venues.map(x=>{const m=[...new Set(data.packages.filter(q=>q.venueId===x.id&&!q.archived).flatMap(missing))];return`<p><b>${esc(x.name)}</b><br><span class="muted">${m.join(", ")||"nothing"}${x.lastVerified?"":" · never verified"}</span></p>`}).join("")}</div>`;
}
const COLS=["id","name","weekday","weekend","minChildren","maxChildren","extraChild","durationHours","heightMinCm","status","source","lastVerified"],NUM=["weekday","weekend","minChildren","maxChildren","extraChild","durationHours","heightMinCm"];
let csvNote="";
function parseCSV(t){const R=[[]];let c="",q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x=='"'&&t[i+1]=='"'){c+='"';i++}else if(x=='"')q=false;else c+=x}else if(x=='"')q=true;else if(x===","){R.at(-1).push(c);c=""}else if(x==="\n"){R.at(-1).push(c.replace(/\r$/,""));c="";R.push([])}else c+=x}R.at(-1).push(c.replace(/\r$/,""));return R.filter(r=>r.join("").trim())}
function importCSV(text){const[head,...body]=parseCSV(text.replace(/^\uFEFF/,""));let n=0,skipped=[];
 for(const r of body){const o=Object.fromEntries(head.map((h,i)=>[h.trim(),(r[i]||"").trim()])),p=data.packages.find(x=>x.id===o.id);if(!p){skipped.push(o.id);continue}
  for(const k of COLS.slice(1)){if(!(k in o))continue;const v=o[k]===""?null:NUM.includes(k)?+o[k]:o[k];
   if(NUM.includes(k)&&v!==null&&Number.isNaN(v)){skipped.push(`${o.id} ${k}`);continue}
   if(v!==p[k]){p.history.push({date:today(),field:k,was:p[k]});p[k]=v;n++}}}
 csvNote=`${n} values changed.${skipped.length?" Skipped: "+skipped.join(", "):""}`;if(n)touch()}
const touch=()=>{dirty=true;data.updated=today()};
document.addEventListener("change",e=>{const t=e.target,d=t.dataset;
 if(t.id==="csvin"){t.files[0]?.text().then(x=>{importCSV(x);render()});return}
 if(t.id==="venue"){venue=t.value;pack=""}else if(t.id==="pack")pack=t.value;
 else if(d.k){const r=d.o==="v"?V():P();let x=t.value.trim();
  if(d.t==="num")x=x===""?null:+x;else if(d.t==="list")x=x.split(",").map(s=>s.trim()).filter(Boolean);else if(d.k==="archived")x=x==="true";else if(["partyRoom","parentSeating"].includes(d.k))x=x===""?null:x==="true";else if(x===""&&["lastVerified","address","phone","website","setting","notes"].includes(d.k))x=null;
  if(d.o==="p"&&["weekday","weekend","extraChild","status"].includes(d.k)&&r[d.k]!==x)r.history.push({date:today(),field:d.k,was:r[d.k]});
  r[d.k]=x;touch()}
 else if(d.act){const p=P(),was=p.activities.join(" ");p.activities=t.checked?[...p.activities,d.act]:p.activities.filter(x=>x!==d.act);p.history.push({date:today(),field:"activities",was});touch()}
 else if(d.item){const p=P(),was=p.items[d.item]?.join(" ")??null;if(t.value)p.items[d.item]=t.value==="opt"?["opt",null,"flat",false]:[t.value];else delete p.items[d.item];p.history.push({date:today(),field:d.item,was});touch()}
 else if(d.price){P().items[d.price][1]=t.value===""?null:+t.value;touch()}
 else return;
 render()});
document.addEventListener("click",e=>{const id=e.target.id;
 if(id==="addv"){const name=prompt("Venue name");if(!name||!slug(name))return;venue=slug(name);pack="";if(!V())data.venues.push({id:venue,name,area:"",address:null,website:null,phone:null,setting:null,facilities:[],photos:[],source:"",status:"requires_confirmation",collected:today().slice(0,7),lastVerified:null});touch();render()}
 else if(id==="addp"){const name=prompt("Package name");if(!name||!slug(name))return;pack=venue+"-"+slug(name);if(!P())data.packages.push({id:pack,venueId:venue,name,ageMin:null,ageMax:null,priceType:"per_child",weekday:null,weekend:null,minChildren:1,maxChildren:null,extraChild:null,birthdayChildFree:false,weekdayDiscount:0,socksPerChild:0,vat:"assumed_included",items:{},activities:[],partyTime:"not stated",playAccess:"not stated",fullDay:false,themes:[],adultFree:null,adultFreeExtra:0,adultFee:null,adultNote:null,adultIncluded:null,adultFoodPrice:null,outsideCake:null,outsideFood:null,cakeNote:null,notes:null,source:"",status:"requires_confirmation",collected:today().slice(0,7),lastVerified:null,archived:false,history:[]});touch();render()}
 else if(id==="csvout"){const q=v=>`"${String(v??"").replace(/"/g,'""')}"`,a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\uFEFF"+[COLS.join(","),...data.packages.map(p=>COLS.map(k=>q(p[k])).join(","))].join("\n")],{type:"text/csv"}));a.download="packages.csv";a.click()}
 else if(id==="dl"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}));a.download="venues.json";a.click();dirty=false}});
addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});
render();
})();
