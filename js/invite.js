// Invite maker: the original design. Draws on the phone; nothing is uploaded. An optional map link adds a QR code.
(function(){
const $=i=>document.getElementById(i);
const MARKUP="<section class=\"card\">\n<a class=\"back\" href=\"#home\" data-icon=\"back\">Home</a><h1>Make the invite</h1>\n<div class=\"full\"><p class=\"small\">Choose a design</p><div class=\"strip\" id=\"templates\"></div></div>\n<canvas id=\"card\" width=\"1080\" height=\"1520\" aria-label=\"Invite preview\"></canvas><p class=\"small\" id=\"iload\" role=\"status\"></p>\n<div class=\"form\">\n<label class=\"full\">Invitation style<select id=\"istyle\"><option value=\"classic\">Poster (original)</option><option value=\"frame\">Picture frame</option><option value=\"minimal\">Simple and clean</option><option value=\"number\">Big birthday number</option></select></label>\n<label>Child's first name<input id=\"iname\" maxlength=\"20\" autocomplete=\"off\"></label>\n<label>Turning<input type=\"number\" id=\"iage\" min=\"1\" max=\"13\" value=\"6\"></label>\n<label>Theme<select id=\"itheme\"><option value=\"\">Confetti</option><option>Gaming</option><option>Laser tag</option><option>Trampoline</option><option>Dance party</option><option>Art studio</option><option>Dinosaur</option><option>Jungle</option><option>Princess</option><option>Superhero</option><option>Unicorn</option><option>Barbie</option><option>Lego</option><option>Minecraft</option><option>Avengers</option><option>Football</option><option>Space</option><option>Building blocks</option><option>Secret agent</option><option>Rockstar</option><option>Flower tea</option><option>Spa</option><option>Art</option></select></label>\n<label>Start time<input type=\"time\" id=\"itime\" value=\"16:00\"></label>\n<label>End time<input type=\"time\" id=\"iend\" value=\"18:00\"></label>\n<label class=\"full\">Date<input type=\"date\" id=\"idate\" value=\"2027-02-06\"></label>\n<label class=\"full\">Venue<input id=\"ivenue\" maxlength=\"50\" placeholder=\"Venue and mall\"></label>\n<label class=\"full\">Line under the venue name (optional)<input id=\"iaddr\" maxlength=\"50\" placeholder=\"Mall, floor or address\"></label>\n<label class=\"full\">RSVP contact<input id=\"irsvp\" maxlength=\"50\" placeholder=\"RSVP: name and number\"></label>\n<div class=\"full\" id=\"artbox\" hidden><p class=\"small\">Picture</p><div class=\"picks\" id=\"designs\"></div><p class=\"small\">Background colour</p><div class=\"picks\" id=\"colours\"></div></div>\n<label>Lettering<select id=\"ifont\"><option value=\"Baloo 2|700\">Rounded</option><option value=\"Fredoka|700\">Soft</option><option value=\"Lilita One|400\">Bold</option><option value=\"Luckiest Guy|400\">Comic</option><option value=\"Chewy|400\">Playful</option><option value=\"Pacifico|400\">Handwritten</option></select></label>\n<label>Name position<select id=\"ipos\"><option value=\"-100\">Higher</option><option value=\"0\" selected>Middle</option><option value=\"35\">Lower</option></select></label>\n<div class=\"full\"><p class=\"small\">Letter colour</p><div class=\"picks\" id=\"inks\"></div></div>\n<label class=\"full\">Map link for a directions QR code (optional)<input type=\"url\" id=\"imap\" placeholder=\"https://\"></label>\n<label class=\"full\">Or your own picture (optional)<input type=\"file\" id=\"iphoto\" accept=\"image/*\"></label>\n<label class=\"full\">How your picture fits<select id=\"ifit\"><option value=\"fill\">Fill the space (may crop)</option><option value=\"whole\">Show the whole picture</option></select></label>\n</div>\n<p class=\"small\">For artwork like a 3D poster: copy the prompt, make a picture in an AI image app, then add it above.</p>\n<p><button type=\"button\" id=\"prompt\" data-icon=\"copy\">Copy artwork prompt</button></p>\n<p class=\"small\" id=\"pmsg\" role=\"status\"></p>\n<p><button type=\"button\" id=\"make\" data-icon=\"eye\">Show my invite</button></p>\n<p class=\"small\" id=\"iwarn\" role=\"status\"></p>\n<div class=\"actions\"><button type=\"button\" id=\"ikeep\" data-icon=\"save\">Save invite details</button><button type=\"button\" id=\"iforget\" data-icon=\"trash\">Delete saved</button></div>\n<p class=\"small\" id=\"ikmsg\">Made on your phone. Nothing is uploaded.</p>\n\n<div class=\"actions\" id=\"iactions\"><button type=\"button\" id=\"sendcard\" data-icon=\"share\">Share invite</button><button type=\"button\" id=\"ipng\" data-icon=\"download\">Save image</button><button type=\"button\" id=\"ipdf\" data-icon=\"download\">Save PDF</button></div>\n</section>";
let ready=false;
function start(){$("v-invite").innerHTML=MARKUP;
const ART={Trampoline:["🤸","#1e1b6b"],"Dance party":["🪩","#4c1d95"],"Art studio":["🎨","#3b0a75"],"Laser tag":["🎯","#2a1670"],Gaming:["🎮","#2a1670"],Dinosaur:["🦕","#2f7d4f"],Jungle:["🐒","#4d7c0f"],Princess:["👑","#b0306f"],Superhero:["⚡","#1d4ed8"],Unicorn:["🦄","#7c3aed"],Barbie:["🎀","#db2777"],Lego:["🏎️","#c2410c"],Minecraft:["⛏️","#3f6212"],Avengers:["🛡️","#991b1b"],Football:["⚽","#166534"],"Secret agent":["🕵️","#111827"],Rockstar:["🎸","#581c87"],"Flower tea":["🌸","#9d4e7c"],Spa:["💅","#be185d"],Art:["🎨","#0f766e"],Space:["🚀","#1e1b6b"],"Building blocks":["🧱","#c2410c"],"":["🎉","#c02672"]};
const F="'Baloo 2',system-ui,sans-serif";
const slug=t=>t==="Lego"||t==="Building blocks"?"blocks":t==="Art"?"art-studio":t.toLowerCase().replace(/ /g,"-");
const PICS={Trampoline:1,"Dance party":1,"Art studio":2,Art:2,"Laser tag":1,Gaming:6,Dinosaur:5,Jungle:2,Princess:6,Superhero:3,Unicorn:2,Football:2,Space:2,"Building blocks":1,Lego:1},COLOURS=[["Original",null],["Blue","#0b5aa8"],["Green","#1f6b2a"],["Purple","#6a1b9a"],["Pink","#c2306f"],["Red","#9e1b32"],["Teal","#0f7c7c"],["Orange","#b85c00"]];
let design=1,colour=null,ink="#ffffff";
const INKS=[["White","#ffffff"],["Gold","#ffd23f"],["Pink","#ff7ac3"],["Sky blue","#6fe3ff"],["Lime","#b8f24a"],["Red","#e8233a"],["Navy","#14215c"]];
// The other styles share the same details; only the layout differs.
function altStyle(g,style,o){const W=1080,H=1520,[family,weight]=$("ifont").value.split("|"),F2="Inter,system-ui,sans-serif";
 const head=s=>`${weight} ${s}px '${family}',system-ui,sans-serif`;
 const text=(t,x,y,size,fill,max=920,font=head(size))=>{g.font=font;g.textAlign="center";g.fillStyle=fill;g.fillText(t,x,y,max)};
 const box=(x,y,w,h,r,fill)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()};
 const picture=(x,y,w,h,r)=>{g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();
  const q=g.createLinearGradient(x,y,x,y+h);q.addColorStop(0,o.bg);q.addColorStop(1,"#20243a");g.fillStyle=q;g.fillRect(x,y,w,h);
  const p=o.photo;if(p){const k=(o.whole?Math.min:Math.max)(w/p.width,h/p.height);g.drawImage(p,x+(w-p.width*k)/2,o.whole?y+(h-p.height*k)/2:y,p.width*k,p.height*k)}else text(o.icon,x+w/2,y+h/2+h*.14,h*.4,"#fff");g.restore()};
 const n=+$("iage").value||1,ord=n+(n%10===1&&n!==11?"st":n%10===2&&n!==12?"nd":n%10===3&&n!==13?"rd":"th");
 const name=$("iname").value.trim()||"Our star",theme=o.th?o.th+" party":"Celebration";
 const d=$("idate").value,time=t=>t?new Date("2000-01-01T"+t).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}):"";
 const [place,...rest]=$("ivenue").value.split(","),line2=$("iaddr").value.trim()||rest.join(",").trim();
 const lines=[d?new Date(d+"T12:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}):"",[time($("itime").value),time($("iend").value)].filter(Boolean).join(" – "),place.trim(),line2].filter(Boolean);
 const rsvp=$("irsvp").value.trim(),link=$("imap").value.trim(),qr=/^https?:\/\/\S+$/i.test(link)&&window.makeQR?makeQR(link):null;
 const details=(y,fill,gap=62)=>lines.forEach((t,i)=>text(t,540,y+i*gap,i<2?44:40,fill,900,`${i===2?700:400} ${i<2?44:40}px ${F2}`));
 const foot=(y,fill,back)=>{const w=qr?700:880;if(rsvp){box(qr?70:100,y+40,w,100,50,back);text(rsvp,(qr?70:100)+w/2,y+106,42,fill,w-60,`700 42px ${F2}`)}
  if(qr){const S=200,x0=820,y0=y,cell=S/(qr.length+4);box(x0,y0,S,S,14,"#ffffff");g.fillStyle="#000";qr.forEach((row,i)=>row.forEach((on,j)=>{if(on)g.fillRect(x0+(j+2)*cell,y0+(i+2)*cell,cell+.4,cell+.4)}))}};
 if(style==="frame"){g.fillStyle=o.bg;g.fillRect(0,0,W,H);box(40,40,1000,1440,50,"#faf8f4");picture(75,75,930,570,34);
  text("You're invited to",540,725,48,"#6344d6");text(name+"'s",540,845,128,"#20243a");text(ord+" birthday",540,925,72,o.bg);text(theme,540,980,38,"#585d75",900,`400 38px ${F2}`);
  details(1055,"#20243a",52);foot(1240,"#ffffff","#6344d6")}
 else if(style==="minimal"){g.fillStyle="#faf8f4";g.fillRect(0,0,W,H);g.strokeStyle="#b9a9f5";g.lineWidth=6;g.beginPath();g.roundRect(40,40,1000,1440,40);g.stroke();
  [["#ff8c83",150,150,38],["#9edbc8",930,190,26],["#91c9f4",170,1400,24],["#b9a9f5",920,1110,30]].forEach(([c,x,y,r])=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()});
  g.save();g.beginPath();g.arc(540,340,220,0,7);g.clip();picture(320,120,440,440,0);g.restore();
  text("PLEASE JOIN US FOR",540,660,32,"#585d75",900,`600 32px ${F2}`);text(name+"'s",540,810,140,"#20243a");text(ord+" birthday",540,900,66,"#6344d6");text(theme,540,965,36,"#585d75",900,`400 36px ${F2}`);
  g.fillStyle="#e8e4f3";g.fillRect(340,1005,400,4);details(1085,"#20243a");foot(1290,"#20243a","#f1ecff")}
 else{g.fillStyle=o.bg;g.fillRect(0,0,W,H);g.fillStyle="rgba(255,255,255,.08)";for(let x=-H;x<W;x+=150){g.save();g.translate(x,0);g.transform(1,0,.45,1,0,0);g.fillRect(0,0,70,H);g.restore()}
  picture(70,60,940,380,40);text(String(n),540,800,420,"#ffd23f");text(name+" is turning "+n+"!",540,910,76,"#ffffff");text(theme,540,970,40,"#ffffff",900,`600 40px ${F2}`);
  box(70,1000,940,lines.length*60+36,36,"#ffffff");details(1062,"#20243a",60);foot(1295,"#20243a","#ffd23f")}
}
function inkPicker(){const box=$("inks");box.textContent="";INKS.forEach(([label,c])=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label",label+" letters");b.setAttribute("aria-pressed",ink===c);b.style.background=c;
 b.addEventListener("click",()=>{ink=c;inkPicker();if(!$("card").hidden)drawCard()});box.append(b)})}
function pickers(){const th=$("itheme").value,n=PICS[th]||0;$("artbox").hidden=!n;if(!n)return;
 const make=(box,list)=>{box.textContent="";list.forEach(([label,on,set,style,cls])=>{const b=document.createElement("button");b.type="button";b.className=cls;b.setAttribute("aria-label",label);b.setAttribute("aria-pressed",on);Object.assign(b.style,style);
  b.addEventListener("click",()=>{set();pickers();if(!$("card").hidden)drawCard()});box.append(b)})};
 make($("designs"),Array.from({length:n},(_,i)=>["Picture "+(i+1),design===i+1,()=>{design=i+1},{backgroundImage:`url(art/thumbs/${slug(th)}-${i+1}.jpg)`},"d"]));
 make($("colours"),COLOURS.map(([label,c])=>[label,colour===c,()=>{colour=c},{background:c||"linear-gradient(135deg,#1f6b2a,#0b5aa8,#6a1b9a)"},""]))}
// Repaints only the plain backdrop: spreads out from the middle while colours change smoothly, so artwork edges stop it.
function recolour(g,hex){const W=1080,H=1520,y0=430,h=H-y0,im=g.getImageData(0,y0,W,h),d=im.data,src=new Uint8ClampedArray(d),t=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const lum=(a,i)=>.3*a[i]+.59*a[i+1]+.11*a[i+2],tl=.3*t[0]+.59*t[1]+.11*t[2];
 const chroma=i=>{const s=src[i]+src[i+1]+src[i+2]+30;return[(src[i]+10)/s,(src[i+1]+10)/s]};
 const seen=new Uint8Array(W*h),q=new Int32Array(W*h),ref=[];let n=0,k=0;
 for(let y=0;y<h;y++){ref.push(chroma((y*W+540)*4));if(y>250&&y<h-60){seen[y*W+540]=1;q[n++]=y*W+540}}
 while(k<n){const p=q[k++],x=p%W,y=(p/W)|0,i=p*4;
  for(const o of [x>0?-1:0,x<W-1?1:0,y>0?-W:0,y<h-1?W:0]){const m=p+o;if(!o||seen[m])continue;const j=m*4;
   if(Math.abs(src[i]-src[j])+Math.abs(src[i+1]-src[j+1])+Math.abs(src[i+2]-src[j+2])>24)continue;
   const c=chroma(j),r=ref[(m/W)|0];if(Math.hypot(c[0]-r[0],c[1]-r[1])>.22)continue;seen[m]=1;q[n++]=m}}
 const base=lum(src,((h/2|0)*W+540)*4)||1;
 for(let p=0;p<W*h;p++){const x=p%W,y=(p/W)|0;let a=0;for(const o of [0,-3,3,-3*W,3*W])a+=seen[p+o]||0;a=a/5*Math.min(1,y/160);if(!a)continue;
  const i=p*4,f=Math.min(1.6,Math.max(.45,lum(src,i)/base))*Math.min(1.15,Math.max(.6,base/tl));
  for(let c=0;c<3;c++)d[i+c]=src[i+c]*(1-a)+Math.min(255,t[c]*f)*a}
 g.putImageData(im,0,y0)}
let seq=0;
async function drawCard(){
 const my=++seq,style=$("istyle").value,whole=$("ifit").value==="whole";$("iload").textContent="Loading preview…";
 const [family,weight]=$("ifont").value.split("|"),face=`${weight} 80px '${family}'`;
 try{await Promise.all([document.fonts.load(face),document.fonts.load("700 80px 'Baloo 2'")])}catch(e){}
 const head=(size)=>`${weight} ${size}px '${family}',system-ui,sans-serif`,edge=ink==="#14215c"||ink==="#e8233a"?"#ffffff":"#14215c",shift=+$("ipos").value;
 const c=$("card"),g=c.getContext("2d"),th=$("itheme").value,[icon,col]=ART[th],W=1080,H=1520;
 const box=(x,y,w,h,r,fill)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()};
 const grad=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 const text=(t,x,y,size,fill,max=960,font=`700 ${size}px ${F}`)=>{g.font=font;g.textAlign="center";g.fillStyle=fill;g.fillText(t,x,y,max)};
 const solid=(t,y,size,face,side,depth)=>{g.font=head(size);g.textAlign="center";g.lineJoin="round";g.lineWidth=22;g.strokeStyle=side;
  for(let i=depth;i>=0;i-=3)g.strokeText(t,540,y+i,940);g.fillStyle=face;g.fillText(t,540,y,940)};
 const file=$("iphoto").files[0];let photo=null;
 const art=!file&&PICS[th];
 if(art)try{photo=await createImageBitmap(await (await fetch(`art/${slug(th)}-${design}.jpg`)).blob())}catch(e){$("pmsg").textContent="Couldn't load that picture. Check your connection."}
 if(file)try{photo=await createImageBitmap(file)}catch(e){$("pmsg").textContent="Couldn't read that picture. Try a JPG or PNG."}
 if(my!==seq)return;$("iload").textContent="";
 g.setTransform(1,0,0,1,0,0);
 if(style!=="classic"){altStyle(g,style,{photo,whole:whole&&!!file,bg:colour||col,icon,th});c.hidden=false;$("iactions").hidden=false;return}
 if(photo){if(file&&whole){g.fillStyle="#0b1030";g.fillRect(0,0,W,H);const k=Math.min(W/photo.width,H/photo.height);g.drawImage(photo,(W-photo.width*k)/2,0,photo.width*k,photo.height*k)}
  else{const k=Math.max(W/photo.width,H/photo.height);g.drawImage(photo,(W-photo.width*k)/2,(H-photo.height*k)/2,photo.width*k,photo.height*k)}
  if(art){if(colour)recolour(g,colour)}else{g.fillStyle=grad(250,H,"rgba(8,12,40,0)","rgba(8,12,40,.92)");g.fillRect(0,0,W,H)}}
 else{g.fillStyle=grad(0,H,col,"#0b1030");g.fillRect(0,0,W,H);
  for(let i=0;i<14;i++){g.save();g.translate(540,520);g.rotate(i*Math.PI/7);g.fillStyle="rgba(255,255,255,.05)";g.beginPath();g.moveTo(0,0);g.lineTo(1300,-110);g.lineTo(1300,110);g.fill();g.restore()}
  const balloon=(x,y,r,k)=>{g.strokeStyle="rgba(255,255,255,.6)";g.lineWidth=3;g.beginPath();g.moveTo(x,y+r*1.2);g.quadraticCurveTo(x+30,y+r*2,x-10,y+r*2.8);g.stroke();
   const q=g.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.25);q.addColorStop(0,"#fff");q.addColorStop(.25,k);q.addColorStop(1,"#40104a");g.fillStyle=q;g.beginPath();g.ellipse(x,y,r,r*1.22,0,0,7);g.fill()};
  balloon(120,170,85,"#ff4f9a");balloon(245,100,60,"#ffd23f");balloon(955,150,88,"#2fd0e6");balloon(840,90,55,"#9ee64a");
  for(let i=0;i<110;i++){g.fillStyle=["#ffd23f","#3ec1d3","#ff7eb6","#b5e655"][i%4];g.save();g.translate((i*197)%W,(i*331)%H);g.rotate(i);g.fillRect(-9,-4,18,8);g.restore()}
  text(icon,540,390,250,"#fff")}
 const brick=(x,y,w,k)=>{for(let i=0;i<Math.floor(w/55);i++)box(x+12+i*55,y-18,34,26,8,k);box(x,y,w,75,12,k);box(x,y+55,w,20,8,"rgba(0,0,0,.2)")};
 if(th==="Lego"){brick(20,1420,170,"#e53935");brick(890,1420,170,"#1e88e5");brick(75,1335,110,"#fdd835")}
 const low=art&&photo,o=(n,move=0)=>{g.setTransform(1,0,0,1,0,(low?n:0)+move)};
 o(95,shift);g.lineJoin="round";g.lineWidth=10;g.strokeStyle=edge;g.font=head(56);g.textAlign="center";g.strokeText("YOU'RE INVITED TO",540,505,960);
 text("YOU'RE INVITED TO",540,505,56,ink,960,head(56));
 const typed=$("iname").value.trim()||"Our star",name=family==="Pacifico"?typed:typed.toUpperCase(),n=+$("iage").value,
  ord=n+(n%10===1&&n!==11?"ST":n%10===2&&n!==12?"ND":n%10===3&&n!==13?"RD":"TH");
 o(90,shift);solid(name+(family==="Pacifico"?"'s":"'S"),660,170,ink,edge,18);
 o(85,shift);box(105,725,870,175,40,"#c98a00");box(105,710,870,175,40,grad(710,885,"#ffe35c","#ffc21a"));
 text(ord+" BIRTHDAY",540,835,112,"#14215c",820,head(112));
 o(70,shift);box(285,865,510,85,24,grad(865,950,"#ff5a4f","#c41f2b"));text(th?th.toUpperCase()+" PARTY":"CELEBRATION",540,925,48,"#fff",470,head(48));
 o(65);g.shadowColor="#c56bff";g.shadowBlur=35;box(55,1000,970,260,40,"rgba(14,22,70,.94)");g.strokeStyle="#8fb4ff";g.lineWidth=5;g.stroke();g.shadowBlur=0;
 const d=$("idate").value,day=d?new Date(d+"T12:00"):null,time=t=>t?new Date("2000-01-01T"+t).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}):"";
 const [place,...rest]=$("ivenue").value.split(",");
 const cols=[["📅",day?day.toLocaleDateString("en-GB",{weekday:"long"}).toUpperCase()+",":"",day?day.toLocaleDateString("en-GB",{day:"numeric",month:"long"}).toUpperCase():""],
  ["🕒",time($("itime").value)+($("iend").value?" –":""),time($("iend").value)],["📍",place.trim().toUpperCase(),$("iaddr").value.trim()||rest.join(",").trim()]];
 cols.forEach((t,i)=>{const x=218+i*322;text(t[0],x,1085,62,"#ffd23f");text(t[1],x,1160,40,i===2&&ink!=="#14215c"?ink:"#fff",290,i===2?head(40):undefined);text(t[2],x,1215,i===2?32:40,"#fff",290);
  if(i){g.fillStyle="rgba(255,255,255,.35)";g.fillRect(x-162,1045,3,175)}});
 o(15);const r=$("irsvp").value.trim(),link=$("imap").value.trim(),qr=/^https?:\/\/\S+$/i.test(link)&&window.makeQR?makeQR(link):null;
 const rx=qr?60:110,rw=qr?760:860;if(r){box(rx,1310,rw,115,55,grad(1310,1425,"#ffdf4d","#ffb01f"));text(r,rx+rw/2,1383,48,"#14215c",rw-70)}
 if(qr){g.setTransform(1,0,0,1,0,0);const S=200,x0=850,y0=1290,cell=S/(qr.length+4);box(x0,y0,S,S,14,"#ffffff");g.fillStyle="#000";qr.forEach((row,i)=>row.forEach((on,j)=>{if(on)g.fillRect(x0+(j+2)*cell,y0+(i+2)*cell,cell+.4,cell+.4)}))}
 g.setTransform(1,0,0,1,0,0);c.hidden=false;$("iactions").hidden=false;
}
const KEEP="bp-invite-saved",FIELDS=["iname","iage","itime","iend","idate","ivenue","iaddr","irsvp","imap","ifont","ipos","istyle","ifit"];
function templates(){const box=$("templates"),cur=$("itheme").value;box.textContent="";["",...Object.keys(PICS).filter(t=>t!=="Art"&&t!=="Lego")].forEach(t=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-pressed",cur===t);b.textContent=t||"Confetti";
 b.style.backgroundImage=t?`url(art/thumbs/${slug(t)}-1.jpg)`:`linear-gradient(${ART[""][1]},#0b1030)`;
 b.addEventListener("click",()=>{const x=box.scrollLeft;$("itheme").value=t;design=1;colour=null;pickers();templates();box.scrollLeft=x;drawCard()});box.append(b)})}
let timer;FIELDS.concat("iaddr").forEach(i=>$(i).addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(()=>{warn();if(!$("card").hidden)drawCard()},350)}));
function warn(){const s=$("itime").value,e=$("iend").value,d=$("idate").value;$("iwarn").textContent=d&&d<new Date().toLocaleDateString("en-CA")?"Check the date: it has passed.":s&&e&&e<=s?"Check the times: the party ends before it starts.":""}
$("itheme").addEventListener("change",()=>setTimeout(templates));$("make").addEventListener("click",warn);
$("ikeep").addEventListener("click",()=>{const o={theme:$("itheme").value,design,colour,ink};FIELDS.forEach(i=>o[i]=$(i).value);
 try{localStorage.setItem(KEEP,JSON.stringify(o));$("ikmsg").textContent="Saved on this phone. It will be here next time."}catch(e){$("ikmsg").textContent="This phone wouldn't save it."}});
$("iforget").addEventListener("click",()=>{try{localStorage.removeItem(KEEP)}catch(e){}$("ikmsg").textContent="Saved details deleted."});
try{const o=JSON.parse(localStorage.getItem(KEEP));if(o){$("itheme").value=o.theme;FIELDS.forEach(i=>{if(o[i]!=null)$(i).value=o[i]});design=o.design||1;colour=o.colour;ink=o.ink||"#ffffff";inkPicker();pickers();$("ikmsg").textContent="Your saved invite is loaded. "}}catch(e){}
templates();
["ifont","ipos","imap"].forEach(i=>$(i).addEventListener("change",()=>{if(!$("card").hidden)drawCard()}));inkPicker();
$("itheme").addEventListener("change",()=>{design=1;colour=null;pickers()});
$("prompt").addEventListener("click",()=>{const t=`Glossy 3D cartoon poster background for a child's ${$("itheme").value||"colourful"} birthday party at an indoor play park. Neon lights, slides, ball pit, balloons, vivid colours. Portrait 2:3. No text, logos, brands or known characters. Put the action in the top third and keep the lower two thirds simple and dark.`;
 (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$("pmsg").textContent="Prompt copied."}).catch(()=>{$("pmsg").textContent=t})});
$("make").addEventListener("click",drawCard);
$("sendcard").addEventListener("click",()=>shareCanvas($("card"),"invite.png"));
$("ipng").addEventListener("click",async()=>saveFile(await canvasBlob($("card"),"image/png"),"invite.png"));
$("ipdf").addEventListener("click",async()=>saveFile(await canvasPdf($("card")),"invite.pdf"));
$("make").addEventListener("click",()=>$("card").scrollIntoView({block:"center"}));
["itheme","istyle","ifit","iphoto"].forEach(i=>$(i).addEventListener("change",()=>setTimeout(drawCard)));
drawCard();
window.Invite.open=o=>{if(o.venue)$("ivenue").value=o.venue+(o.address?", "+o.address.replace(/, Dubai$/,""):"");if(o.date)$("idate").value=o.date;if(o.age)$("iage").value=o.age;if(o.theme){$("itheme").value=o.theme;design=1;colour=null;pickers();templates()}};
window.Invite.reset=()=>{["iname","ivenue","iaddr","irsvp","imap","iphoto"].forEach(i=>$(i).value="");design=1;colour=null;pickers();ink="#ffffff";inkPicker();$("ifont").selectedIndex=0;$("ipos").value="0";$("istyle").value="classic";$("ifit").value="fill";try{localStorage.removeItem(KEEP)}catch(e){}templates();drawCard()};
}
window.Invite={init(){if(!ready){ready=true;start()}},open(){},reset(){}};
try{localStorage.removeItem("bp-invite")}catch(e){}
})();
