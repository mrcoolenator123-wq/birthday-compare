// Shared rules: cost arithmetic and data checks. Used by the app, the admin page and the tests.
(function(root){
const NAMES={play:"Games and play",jump:"Trampoline and jumping",action:"Adventure and missions",art:"Arts and crafts",science:"Science and discovery",spa:"Spa and glamour",softplay:"Soft play",gaming:"Gaming",character:"Character entertainment",sport:"Sports and outdoor"};
const ITEMS={meal:"Children's food",drinks:"Drinks",host:"Party host",decor:"Decoration",cake:"Cake",face:"Face painting",show:"Entertainer or character",bags:"Party bags and gifts"};
const CATEGORIES=[["base","Base package"],["allowance","Guests included"],["children","Additional children"],["adults","Additional adults"],["adultFood","Adult food"],["meal","Children's food"],["drinks","Drinks"],["cake","Cake"],["decor","Decorations"],["bags","Gifts and party bags"],["extras","Optional extras"],["tax","Taxes and charges"]];
const STATUS={venue_confirmed:["inc","Venue confirmed"],verified_from_official_source:["inc","Checked on official source"],published_unconfirmed:["unk","Published, not confirmed"],secondary_source_only:["unk","Secondary source only"],requires_confirmation:["unk","Requires confirmation"],conflicting_information:["exc","Conflicting information"],historical_or_expired:["exc","Old or expired"],founder_estimate_not_for_publication:["exc","Private estimate"]};
const HIDDEN=["historical_or_expired","founder_estimate_not_for_publication"];
const isWeekend=d=>[0,5,6].includes(new Date(d+"T12:00").getDay());
const aed=n=>"AED "+Math.round(n).toLocaleString("en-US");
// Returns null when the package is not offered on that day. Unknown prices are listed, never guessed.
function cost(p,q){
 const we=isWeekend(q.date),rate=we?p.weekend:p.weekday,L=[],unknown=[],by={};
 const miss=(cat,text)=>{unknown.push(text);(by[cat]=by[cat]||[]).push(text)};
 const itemCat=k=>["meal","drinks","cake","decor","bags"].includes(k)?k:"extras";
 if(rate==null)return null;
 if(p.priceType==="package"){L.push([`Package for ${p.minChildren} children`,rate,"base"]);
  const more=q.kids-p.minChildren;
  if(more>0){if(p.extraChild!=null)L.push([`${more} extra × ${p.extraChild}`,more*p.extraChild,"children"]);else miss("children",`price for ${more} extra children`)}}
 else{const n=Math.max(q.kids-(p.birthdayChildFree?1:0),p.minChildren);
  L.push([`${n} children × ${rate}`,n*rate,"base"]);if(p.birthdayChildFree)L.push(["Birthday child free",0,"base"]);
  if(p.weekdayDiscount&&!we)L.push([`Mon–Thu discount ${p.weekdayDiscount*100}% (not holidays)`,-n*rate*p.weekdayDiscount,"base"])}
 if(p.minSpend){const s=L.reduce((t,l)=>t+l[1],0);if(s<p.minSpend)L.push([`Top-up to the minimum spend of ${aed(p.minSpend)}`,p.minSpend-s,"base"])}
 if(p.socksPerChild)L.push([`Socks ${q.kids} × ${p.socksPerChild}`,q.kids*p.socksPerChild,"extras"]);
 for(const k of q.add||[]){const x=p.items[k],name=ITEMS[k]||k;
  if(x&&x[0]==="inc")L.push([name,0,itemCat(k)]);
  else if(x&&x[0]==="opt")L.push([name+(x[3]?" (starting price)":""),x[2]==="child"?x[1]*q.kids:x[1],itemCat(k)]);
  else miss(itemCat(k),name.toLowerCase())}
 if(q.adultFood&&q.adults){if(p.adultFoodPrice)L.push(["Adult food: Silver (Gold 1,090 · Platinum 1,750)",p.adultFoodPrice,"adultFood"]);else if(p.adultIncluded)L.push([p.adultIncluded,0,"adultFood"]);else miss("adultFood","adult food")}
 if(p.adultFree!=null){const free=p.adultFree==="kids"?q.kids+p.adultFreeExtra:p.adultFree,n=Math.max((q.adults||0)-free,0);
  if(n){if(p.adultFee)L.push([`${n} extra adults × ${p.adultFee}`,n*p.adultFee,"adults"]);else miss("adults",`${n} extra adults`)}}
 if(q.other>0)L.push(["Your own extras",+q.other,"extras"]);
 let total=L.reduce((t,l)=>t+l[1],0);
 if(p.vat==="add_5"){L.push(["VAT 5%",total*.05,"tax"]);total*=1.05}
 return{lines:L,unknown,unknownBy:by,total};
}
function validate(d){
 const E=[],ids=new Set(),venues=new Set();
 const num=(v,where)=>{if(v!=null&&!(typeof v==="number"&&v>0))E.push(`${where}: use a price above zero, or leave it blank if unknown`)};
 const record=(r,w)=>{if(!STATUS[r.status])E.push(`${w}: unknown status "${r.status}"`);
  if(r.status==="founder_estimate_not_for_publication")E.push(`${w}: private estimates must not be in this public file`);
  if(!r.source)E.push(`${w}: add a source`);
  if(["venue_confirmed","verified_from_official_source"].includes(r.status)&&!r.lastVerified)E.push(`${w}: add the date it was verified`)};
 for(const v of d.venues){const w=v.name||v.id||"A venue";if(!v.id||venues.has(v.id))E.push(`${w}: venue id is missing or repeated`);venues.add(v.id);if(!v.name||!v.area)E.push(`${w}: name and area are needed`);record(v,w)}
 for(const p of d.packages){const w=`${p.venueId} / ${p.name||p.id}`;
  if(!p.id||ids.has(p.id)||!/^[a-z0-9-]+$/.test(p.id))E.push(`${w}: package id is missing, repeated or has odd characters`);ids.add(p.id);
  if(!venues.has(p.venueId))E.push(`${w}: venue does not exist`);
  if(p.weekday==null&&p.weekend==null&&!p.archived)E.push(`${w}: add a weekday or weekend price, or archive it`);
  if(p.minChildren!=null&&!(p.minChildren>0))E.push(`${w}: minimum children must be above zero, or blank if unknown`);
  num(p.weekday,w);num(p.weekend,w);num(p.extraChild,w);
  for(const[k,x]of Object.entries(p.items)){if(!ITEMS[k])E.push(`${w}: unknown item "${k}"`);if(x[0]==="opt")num(x[1],`${w} ${k}`)}
  record(p,w)}
 for(const r of [...d.venues,...d.packages])if(r.sourceId&&!(d.sources||[]).some(x=>x.id===r.sourceId))E.push(`${r.name}: source record ${r.sourceId} is missing`);
 return E;
}
function missing(p){const m=[];
 if(p.maxChildren==null)m.push("maximum guests");if(p.ageMin==null&&p.ageMax==null)m.push("age limits");if(!p.themes.length)m.push("themes");
 if(p.priceType==="package"&&p.extraChild==null)m.push("extra-child price");if(!p.items.cake&&!p.cakeNote)m.push("cake price");
 if(!p.adultFoodPrice&&!p.adultIncluded)m.push("adult food");if(p.heightMinCm==null)m.push("height limits");if(p.durationHours==null)m.push("party duration");if(!p.partyRoom)m.push("party room");if(!p.parentSeating)m.push("parent seating");if(/not (stated|broken)/.test(p.partyTime+" "+p.playAccess))m.push("timings");return m}
const api={CATEGORIES,NAMES,ITEMS,STATUS,HIDDEN,isWeekend,aed,cost,validate,missing};
if(typeof module!=="undefined")module.exports=api;else root.Core=api;
})(this);
