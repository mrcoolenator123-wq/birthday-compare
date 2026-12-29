// Invitation creator. Draws on the phone; nothing is uploaded. Themes come from data/invitations.json.
(function(){
const $=i=>document.getElementById(i),W=1080;
const SIZES={portrait:[1080,1520,"Portrait"],square:[1080,1080,"Square"],story:[1080,1920,"Phone story"]};
const FONTS=[["Baloo 2|700","Rounded"],["Fredoka|700","Soft"],["Lilita One|400","Bold"],["Luckiest Guy|400","Comic"],["Chewy|400","Playful"],["Pacifico|400","Handwritten"],["Nunito|800","Clean"]];
const INKS=["","#ffffff","#ffd23f","#ff7ac3","#6fe3ff","#b8f24a","#e8233a","#14215c"],BGS=["","#0b5aa8","#1f6b2a","#6a1b9a","#c2306f","#9e1b32","#0f7c7c","#b85c00"],NAMES=["Theme colour","Blue","Green","Purple","Pink","Red","Teal","Orange"];
const fresh=()=>({theme:"space",pic:0,size:"portrait",headline:"YOU'RE INVITED TO",name:"",age:"6",title:"",date:"",time:"16:00",end:"18:00",venue:"",address:"",map:"",qr:true,rsvp:"",message:"",font:"Baloo 2|700",ink:"",bg:"",pos:"0",sticker:"none"});
let D=fresh(),themes=[],venues=[],photo=null,timer,built=false;
try{Object.assign(D,JSON.parse(localStorage.getItem("bp-invite"))||{})}catch(e){}
const save=()=>{try{localStorage.setItem("bp-invite",JSON.stringify(D))}catch(e){}};
const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const theme=()=>themes.find(t=>t.id===D.theme)||themes[0];
const opts=(l,c)=>l.map(([v,t])=>`<option value="${esc(v)}" ${v===c?"selected":""}>${esc(t)}</option>`).join("");
const input=(k,label,type="text",extra="")=>`<label class="field">${label}<input data-i="${k}" type="${type}" value="${esc(D[k])}" ${extra}></label>`;
const select=(k,label,l)=>`<label class="field">${label}<select data-i="${k}">${opts(l,D[k])}</select></label>`;
function build(){const el=$("v-invite");
 el.innerHTML=`<h1>Create your invitation</h1><p class="muted">Choose a design, add your details, then download or share. Your draft stays on this phone.</p>
 <h3>1. Template</h3><div class="themes" id="themes"></div><div class="picks" id="pics" style="margin:8px 0"></div>
 <div class="invite"><div class="card form" style="align-content:start">
 <h3 class="full">2. Party details</h3>${input("name","Child's first name","text",'maxlength="20" autocomplete="off"')}${input("age","Turning","number",'min="1" max="16"')}
 <div class="full">${input("headline","Top line","text",'maxlength="30"')}</div><div class="full">${input("title","Party title (blank uses the theme)","text",'maxlength="24"')}</div>
 <div class="full">${input("date","Date","date")}</div>${input("time","Starts","time")}${input("end","Ends","time")}
 <h3 class="full">3. Location</h3><label class="field full">Pick a venue<select id="ivenues"></select></label><div class="full">${input("venue","Venue or place name","text",'maxlength="40"')}</div><div class="full">${input("address","Area or address","text",'maxlength="60"')}</div>
 <p class="small full">For a home party, add only what you're happy for every recipient to pass on.</p>
 <div class="full">${input("map","Map link (optional)","url",'placeholder="https://"')}</div><button type="button" class="link full" id="mapfill">Make a Google Maps search link from the venue</button>
 <label class="check full"><input type="checkbox" data-i="qr" ${D.qr?"checked":""}><span>Add a directions QR code</span></label><p class="small full" id="mapmsg"></p>
 <div class="full">${input("rsvp","RSVP line","text",'maxlength="50" placeholder="RSVP: name and number"')}</div><div class="full">${input("message","Short message (optional)","text",'maxlength="60"')}</div>
 <details class="full"><summary>4. Colours, lettering and extras</summary><div class="form">${select("font","Lettering",FONTS)}${select("size","Shape",Object.entries(SIZES).map(([k,v])=>[k,v[2]]))}${select("pos","Text position",[["-90","Higher"],["0","Normal"],["40","Lower"]])}${select("sticker","Stickers",[["none","None"],["balloons","Balloons"],["stars","Stars"],["confetti","Confetti"],["cake","Cake and gift"]])}
 <div class="full"><p class="small">Letter colour</p><div class="picks" id="inks"></div></div><div class="full" id="bgwrap"><p class="small">Background colour</p><div class="picks" id="bgs"></div></div>
 <label class="field full">Your own background picture (not saved in the draft)<input type="file" id="iphoto" accept="image/*"></label></div></details>
 <button type="button" class="link full" id="iclear">Clear this invitation</button></div>
 <div class="prev"><h3>Preview</h3><canvas id="card" aria-label="Invitation preview"></canvas>
 <div class="two" style="margin-top:10px"><button type="button" class="btn" id="ishare">Share</button><button type="button" class="btn sec" id="ipng">PNG</button></div><div class="two" style="margin-top:8px"><button type="button" class="btn sec" id="ijpg">JPEG</button><button type="button" class="btn sec" id="ipdf">PDF</button></div>
 <p class="small" id="imsg" role="status">The downloaded file matches this preview. No watermark.</p></div></div>`;
 built=true;refresh()}
function swatches(box,list,key,label){box.innerHTML="";list.forEach((c,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label",label(c,i));b.setAttribute("aria-pressed",D[key]===c);b.style.background=c||"linear-gradient(135deg,#fff,#B9A9F5,#20243A)";b.onclick=()=>{D[key]=c;refresh()};box.append(b)})}
function refresh(){if(!built)return;const t=theme();D.theme=t.id;if(D.pic>=t.art.length)D.pic=0;
 $("themes").innerHTML=themes.map(x=>`<button type="button" data-theme="${x.id}" aria-pressed="${x.id===t.id}"><i style="background-image:${x.art[0]?`url(${x.art[0]})`:`linear-gradient(160deg,${x.gradient.join(",")})`}"></i>${esc(x.name)}</button>`).join("");
 const p=$("pics");p.innerHTML="";if(t.art.length>1)t.art.forEach((a,i)=>{const b=document.createElement("button");b.type="button";b.className="d";b.setAttribute("aria-label","Picture "+(i+1));b.setAttribute("aria-pressed",D.pic===i);b.style.backgroundImage=`url(${a})`;b.onclick=()=>{D.pic=i;refresh()};p.append(b)});
 swatches($("inks"),INKS,"ink",(c,i)=>["Theme","White","Gold","Pink","Sky blue","Lime","Red","Navy"][i]+" letters");swatches($("bgs"),BGS,"bg",(c,i)=>NAMES[i]+" background");$("bgwrap").hidden=!t.art.length;
 $("ivenues").innerHTML=opts([["","Custom location"],...venues.map(v=>[v.name,v.name])],venues.some(v=>v.name===D.venue)?D.venue:"");
 later()}
const later=()=>{save();clearTimeout(timer);timer=setTimeout(draw,120)};
const images={};const image=src=>images[src]||(images[src]=fetch(src).then(r=>r.blob()).then(createImageBitmap).catch(()=>{delete images[src];return null}));
// Repaints only the plain backdrop: spreads from the middle while colours change smoothly, so artwork edges stop it.
function recolour(g,hex,H){const y0=Math.round(H*.28),h=H-y0,im=g.getImageData(0,y0,W,h),d=im.data,src=new Uint8ClampedArray(d),t=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const lum=(a,i)=>.3*a[i]+.59*a[i+1]+.11*a[i+2],tl=.3*t[0]+.59*t[1]+.11*t[2],chroma=i=>{const s=src[i]+src[i+1]+src[i+2]+30;return[(src[i]+10)/s,(src[i+1]+10)/s]};
 const seen=new Uint8Array(W*h),q=new Int32Array(W*h),ref=[];let n=0,k=0;
 for(let y=0;y<h;y++){ref.push(chroma((y*W+540)*4));if(y>h*.25&&y<h-60){seen[y*W+540]=1;q[n++]=y*W+540}}
 while(k<n){const p=q[k++],x=p%W,y=(p/W)|0,i=p*4;for(const o of[x>0?-1:0,x<W-1?1:0,y>0?-W:0,y<h-1?W:0]){const m=p+o;if(!o||seen[m])continue;const j=m*4;
   if(Math.abs(src[i]-src[j])+Math.abs(src[i+1]-src[j+1])+Math.abs(src[i+2]-src[j+2])>24)continue;const c=chroma(j),r=ref[(m/W)|0];if(Math.hypot(c[0]-r[0],c[1]-r[1])>.22)continue;seen[m]=1;q[n++]=m}}
 const base=lum(src,((h/2|0)*W+540)*4)||1;
 for(let p=0;p<W*h;p++){const x=p%W,y=(p/W)|0;let a=0;for(const o of[0,-3,3,-3*W,3*W])a+=seen[p+o]||0;a=a/5*Math.min(1,y/160);if(!a)continue;const i=p*4,f=Math.min(1.6,Math.max(.45,lum(src,i)/base))*Math.min(1.15,Math.max(.6,base/tl));for(let c=0;c<3;c++)d[i+c]=src[i+c]*(1-a)+Math.min(255,t[c]*f)*a}
 g.putImageData(im,0,y0)}
const webLink=u=>/^https?:\/\/\S+$/i.test(u.trim())?u.trim():"";
let drawing=0;
async function draw(){const run=++drawing,t=theme(),d={...D},[,H]=SIZES[d.size],[family,weight]=d.font.split("|");
 try{await Promise.all([document.fonts.load(`${weight} 80px '${family}'`),document.fonts.load("700 40px 'Inter'")])}catch(e){}
 const bg=photo||(t.art.length?await image(t.art[d.pic]):null);if(run!==drawing)return;
 const c=$("card");c.width=W;c.height=H;const g=c.getContext("2d"),ink=d.ink||t.ink,edge=["#14215c","#e8233a","#20243A"].includes(ink)?"#ffffff":"#14215c";
 const F=s=>`${weight} ${s}px '${family}',system-ui,sans-serif`,B=(s,w=600)=>`${w} ${s}px Inter,system-ui,sans-serif`;
 const box=(x,y,w,h,r,fill)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()};
 const text=(s,x,y,font,fill,max=940,stroke)=>{g.font=font;g.textAlign="center";if(stroke){g.lineJoin="round";g.lineWidth=14;g.strokeStyle=stroke;g.strokeText(s,x,y,max)}g.fillStyle=fill;g.fillText(s,x,y,max)};
 if(bg){const k=Math.max(W/bg.width,H/bg.height);g.drawImage(bg,(W-bg.width*k)/2,(H-bg.height*k)*.15,bg.width*k,bg.height*k);if(d.bg&&!photo&&t.art.length)recolour(g,d.bg,H)}
 else{const q=g.createLinearGradient(0,0,W,H);(t.gradient||["#20243A","#6344d6"]).forEach((x,i)=>q.addColorStop(i,x));g.fillStyle=q;g.fillRect(0,0,W,H);
  g.globalAlpha=.28;g.fillStyle="#B9A9F5";g.beginPath();g.arc(960,120,260,0,7);g.fill();g.fillStyle="#91C9F4";g.beginPath();g.arc(70,H*.34,150,0,7);g.fill();g.fillStyle="#FF8C83";g.beginPath();g.arc(150,130,38,0,7);g.fill();g.globalAlpha=1}
 // The text block is measured, then anchored to the bottom and scaled to fit any shape.
 const link=webLink(d.map),qr=d.qr&&link&&window.makeQR?makeQR(link):null,panel=qr?360:250,total=70+180+150+110+panel+(d.rsvp.trim()?125:0)+(d.message.trim()?70:0);
 const s=Math.min(1,(H*(d.size==="square"?.95:.72))/total);
 if(bg){const top=H-total*s-70,q=g.createLinearGradient(0,top-160,0,H);q.addColorStop(0,"rgba(10,14,40,0)");q.addColorStop(.3,"rgba(10,14,40,.42)");q.addColorStop(1,"rgba(10,14,40,.72)");g.fillStyle=q;g.fillRect(0,top-160,W,H-top+160)}
 g.save();g.translate(540,H-25-total*s+Math.min(20,+d.pos*.4)+(+d.pos<0?+d.pos:0));g.scale(s,s);g.translate(-540,0);
 let y=0;const headInk=ink,n=+d.age||0,ord=n+(n%10===1&&n%100!==11?"ST":n%10===2&&n%100!==12?"ND":n%10===3&&n%100!==13?"RD":"TH");
 text(d.headline.trim()||"YOU'RE INVITED TO",540,y+52,F(54),headInk,960,bg?edge:null);y+=70;
 const typed=d.name.trim()||"Our star",name=family==="Pacifico"?typed+"'s":typed.toUpperCase()+"'S";text(name,540,y+140,F(150),headInk,960,bg?edge:null);y+=180;
 box(140,y,800,128,36,t.band);text(n?`${ord} BIRTHDAY`:"BIRTHDAY",540,y+93,F(90),t.bandInk||"#14215c",750);y+=150;
 box(280,y,520,82,24,t.panel);text((d.title.trim()||(t.id==="minimal"?"Let's celebrate":t.name+" party")).trim().toUpperCase(),540,y+57,F(44),t.panelInk||"#fff",480);y+=110;
 box(50,y,980,panel-20,40,t.panel);const fill=t.panelInk||"#fff",cx=qr?385:540,max=qr?620:920;
 const day=d.date?new Date(d.date+"T12:00"):null,tm=x=>x?new Date("2000-01-01T"+x).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}):"";
 let ly=y+(qr?80:62);
 text(day?day.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}):"Date to be confirmed",cx,ly,B(44,600),fill,max);ly+=62;
 text([tm(d.time),tm(d.end)].filter(Boolean).join(" – "),cx,ly,B(40),fill,max);ly+=68;
 text(d.venue.trim()||"Venue to be confirmed",cx,ly,F(52),fill,max);ly+=52;
 if(d.address.trim())text(d.address.trim(),cx,ly,B(34,400),fill,max);
 if(qr){const size=250,x0=740,y0=y+28,cell=size/(qr.length+4);box(x0,y0,size,size,16,"#ffffff");g.fillStyle="#000";qr.forEach((r,i)=>r.forEach((on,j)=>{if(on)g.fillRect(x0+(j+2)*cell,y0+(i+2)*cell,cell+.4,cell+.4)}));text("Scan for directions",x0+size/2,y0+size+36,B(28),fill,size+20)}
 y+=panel;
 if(d.rsvp.trim()){box(110,y,860,105,52,t.band);text(d.rsvp.trim(),540,y+68,B(44,700),t.bandInk||"#14215c",800);y+=125}
 if(d.message.trim())text(d.message.trim(),540,y+45,B(38),headInk,960,bg?edge:null);
 g.restore();
 const at=[[95,150],[985,130],[120,H*.3],[960,H*.27]];
 if(d.sticker==="balloons")at.forEach(([x,y],i)=>{const k=["#FF8C83","#ffd23f","#91C9F4","#9EDBC8"][i];g.strokeStyle="rgba(255,255,255,.8)";g.lineWidth=3;g.beginPath();g.moveTo(x,y+66);g.quadraticCurveTo(x+24,y+110,x-6,y+150);g.stroke();g.fillStyle=k;g.beginPath();g.ellipse(x,y,52,64,0,0,7);g.fill()});
 else if(d.sticker==="stars")at.forEach(([x,y],i)=>{g.fillStyle="#ffd23f";g.beginPath();for(let k=0;k<10;k++){const r=k%2?22:56-i*5,a=k*Math.PI/5-Math.PI/2;g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}g.fill()});
 else if(d.sticker==="confetti")for(let i=0;i<70;i++){g.fillStyle=["#ffd23f","#3ec1d3","#ff7eb6","#b5e655"][i%4];g.save();g.translate((i*197)%W,(i*131)%(H*.3));g.rotate(i);g.fillRect(-9,-4,18,8);g.restore()}
 else if(d.sticker==="cake"){text("🎂",110,170,"110px sans-serif","#000");text("🎁",970,170,"110px sans-serif","#000")}
 c.dataset.drawn=run}
const filename=ext=>`invitation-${(D.name.trim()||"party").replace(/[^A-Za-z0-9]+/g,"-")}.${ext}`;
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const blob=type=>new Promise(r=>$("card").toBlob(r,type,.92));
async function pdf(){const jpg=new Uint8Array(await (await blob("image/jpeg")).arrayBuffer()),w=$("card").width,h=$("card").height,pw=420,ph=Math.round(pw*h/w);
 const parts=[],off=[];let len=0;const add=x=>{const b=typeof x==="string"?new TextEncoder().encode(x):x;parts.push(b);len+=b.length};const obj=(n,body)=>{off[n]=len;add(`${n} 0 obj\n${body}\nendobj\n`)};
 add("%PDF-1.4\n");obj(1,"<</Type/Catalog/Pages 2 0 R>>");obj(2,"<</Type/Pages/Kids[3 0 R]/Count 1>>");obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
 off[4]=len;add(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`);add(jpg);add("\nendstream\nendobj\n");
 const draw=`q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;obj(5,`<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
 const x=len;add("xref\n0 6\n0000000000 65535 f \n"+[1,2,3,4,5].map(n=>String(off[n]).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
 return new Blob(parts,{type:"application/pdf"})}
const root=()=>$("v-invite");
document.addEventListener("input",e=>{const k=e.target.dataset.i;if(!k||!root().contains(e.target))return;D[k]=e.target.type==="checkbox"?e.target.checked:e.target.value;if(k==="map")$("mapmsg").textContent=D.map&&!webLink(D.map)?"Use a full link starting with https://":"";later()});
document.addEventListener("change",async e=>{const t=e.target;if(!root().contains(t))return;
 if(t.id==="ivenues"){const v=venues.find(x=>x.name===t.value);if(v){D.venue=v.name;D.address=v.area+", Dubai";D.map="";build()}}
 else if(t.id==="iphoto"){try{photo=t.files[0]?await createImageBitmap(t.files[0]):null}catch(x){$("imsg").textContent="Couldn't read that picture. Try a JPG or PNG."}later()}
 else if(t.tagName==="SELECT"&&t.dataset.i){D[t.dataset.i]=t.value;later()}});
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b||!root().contains(b))return;
 if(b.dataset.theme){D.theme=b.dataset.theme;D.pic=0;D.ink="";D.bg="";photo=null;refresh()}
 else if(b.id==="mapfill"){if(!D.venue.trim()){$("mapmsg").textContent="Add a venue or place name first.";return}D.map="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(D.venue+" "+D.address);root().querySelector('[data-i=map]').value=D.map;$("mapmsg").textContent="Link added. Open it once to check it finds the right place.";later()}
 else if(b.id==="iclear"){Invite.reset()}
 else if(b.id==="ipng"){await draw();download(await blob("image/png"),filename("png"))}
 else if(b.id==="ijpg"){await draw();download(await blob("image/jpeg"),filename("jpg"))}
 else if(b.id==="ipdf"){await draw();download(await pdf(),filename("pdf"))}
 else if(b.id==="ishare"){await draw();const file=new File([await blob("image/png")],filename("png"),{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file],text:webLink(D.map)?"Directions: "+webLink(D.map):""}).catch(()=>{});
  else{download(file,file.name);$("imsg").textContent="Sharing isn't supported here, so the image was downloaded. Attach it in WhatsApp."}}});
window.Invite={
 async init(list){venues=list;try{themes=(await (await fetch("data/invitations.json")).json()).themes}catch(e){$("v-invite").innerHTML='<div class="card">Couldn\'t load the invitation designs. Reload to try again.</div>';return}build()},
 open(o){if(o.venue){D.venue=o.venue;D.address=o.address||"";D.map=""}if(o.date)D.date=o.date;if(o.age)D.age=o.age;const t=themes.find(x=>x.name===o.theme);if(t){D.theme=t.id;D.pic=0}save();if(themes.length)build()},
 reset(){D=fresh();photo=null;save();if(themes.length)build()}};
})();
