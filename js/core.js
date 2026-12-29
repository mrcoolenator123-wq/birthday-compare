// Shared rules: cost arithmetic and data checks. Used by the app, the admin page and the tests.
(function(root){
const NAMES={play:"Games and play",jump:"Trampoline",action:"Missions and adventure",art:"Art and craft",science:"Science",spa:"Spa and glam"};
const ITEMS={meal:"Kids' meal",host:"Party host",decor:"Decoration",cake:"Cake",face:"Face painting",show:"Entertainer or character",bags:"Party bags"};
const STATUS={venue_confirmed:["inc","Venue confirmed"],verified_from_official_source:["inc","Checked on official source"],published_unconfirmed:["unk","Published, not confirmed"],secondary_source_only:["unk","Secondary source only"],requires_confirmation:["unk","Requires confirmation"],conflicting_information:["exc","Conflicting information"],historical_or_expired:["exc","Old or expired"],founder_estimate_not_for_publication:["exc","Private estimate"]};
const HIDDEN=["historical_or_expired","founder_estimate_not_for_publication"];
const isWeekend=d=>[0,5,6].includes(new Date(d+"T12:00").getDay());
const aed=n=>"AED "+Math.round(n).toLocaleString("en-US");
// Returns null when the package is not offered on that day. Unknown prices are listed, never guessed.
function cost(p,q){
 const we=isWeekend(q.date),rate=we?p.weekend:p.weekday,L=[],unknown=[];
 if(rate==null)return null;
 if(p.priceType==="package"){L.push([`Package for ${p.minChildren} children`,rate]);
  const more=q.kids-p.minChildren;
  if(more>0){if(p.extraChild!=null)L.push([`${more} extra × ${p.extraChild}`,more*p.extraChild]);else unknown.push(`price for ${more} extra children`)}}
 else{const n=Math.max(q.kids-(p.birthdayChildFree?1:0),p.minChildren);
  L.push([`${n} children × ${rate}`,n*rate]);if(p.birthdayChildFree)L.push(["Birthday child",0]);
  if(p.weekdayDiscount&&!we)L.push([`Mon–Thu discount ${p.weekdayDiscount*100}% (not holidays)`,-n*rate*p.weekdayDiscount])}
 if(p.socksPerChild)L.push([`Socks ${q.kids} × ${p.socksPerChild}`,q.kids*p.socksPerChild]);
 for(const k of q.add||[]){const x=p.items[k],name=ITEMS[k]||k;
  if(x&&x[0]==="inc")L.push([name,0]);
  else if(x&&x[0]==="opt")L.push([name+(x[3]?" (starting price)":""),x[2]==="child"?x[1]*q.kids:x[1]]);
  else unknown.push(name.toLowerCase())}
 if(q.adultFood&&q.adults){if(p.adultFoodPrice)L.push(["Adult food: Silver (Gold 1,090 · Platinum 1,750)",p.adultFoodPrice]);else if(p.adultIncluded)L.push([p.adultIncluded,0]);else unknown.push("adult food")}
 if(p.adultFree!=null){const free=p.adultFree==="kids"?q.kids+p.adultFreeExtra:p.adultFree,n=Math.max((q.adults||0)-free,0);
  if(n){if(p.adultFee)L.push([`${n} extra adults × ${p.adultFee}`,n*p.adultFee]);else unknown.push(`${n} extra adults`)}}
 if(q.other>0)L.push(["Your own extras",+q.other]);
 let total=L.reduce((t,l)=>t+l[1],0);
 if(p.vat==="add_5"){L.push(["VAT 5%",total*.05]);total*=1.05}
 return{lines:L,unknown,total};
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
  if(!(p.minChildren>0))E.push(`${w}: minimum children is needed`);
  num(p.weekday,w);num(p.weekend,w);num(p.extraChild,w);
  for(const[k,x]of Object.entries(p.items)){if(!ITEMS[k])E.push(`${w}: unknown item "${k}"`);if(x[0]==="opt")num(x[1],`${w} ${k}`)}
  record(p,w)}
 return E;
}
function missing(p){const m=[];
 if(p.maxChildren==null)m.push("maximum guests");if(p.ageMin==null&&p.ageMax==null)m.push("age limits");if(!p.themes.length)m.push("themes");
 if(p.priceType==="package"&&p.extraChild==null)m.push("extra-child price");if(!p.items.cake&&!p.cakeNote)m.push("cake price");
 if(!p.adultFoodPrice&&!p.adultIncluded)m.push("adult food");if(/not (stated|broken)/.test(p.partyTime+" "+p.playAccess))m.push("timings");return m}
const api={NAMES,ITEMS,STATUS,HIDDEN,isWeekend,aed,cost,validate,missing};
if(typeof module!=="undefined")module.exports=api;else root.Core=api;
})(this);
