// Opening intro: three illustrative pictures, then the logo. Plays each time the app is opened; Skip ends it.
(function(){
const PICS=[["launch_1"],["launch_2"],["games","trampoline"]],HEAD=["Every great celebration starts with an idea.","Find experiences they’ll remember.","Discover, compare and plan — all in one place."];
const AWAY=5*60*1000;
let box=null,timers=[];
const close=()=>{timers.forEach(clearTimeout);timers=[];if(!box)return;const b=box;box=null;document.documentElement.classList.remove("intro-on");b.classList.add("out");setTimeout(()=>b.remove(),350)};
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
function play(){if(box)return;const {name,tagline}=UI.brand;
 const d=box=document.createElement("div");d.className="intro";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label",name+" introduction");
 d.innerHTML=`<div class="scene end"><img src="icons/tada26-192.png" alt="" width="112" height="112"><b>${name}</b><p>${tagline}</p></div><button type="button" class="skip">Skip</button>`;
 document.body.appendChild(d);document.documentElement.classList.add("intro-on");
 const skip=d.querySelector(".skip");skip.onclick=close;d.onkeydown=e=>{if(e.key==="Escape")close()};skip.focus();
 const slow=new Promise((ok,no)=>timers.push(setTimeout(no,4000)));
 Promise.race([Promise.all(PICS.map(set=>Promise.all(set.map(n=>load(`assets/photo/${n}.webp`))))),slow]).then(imgs=>{if(box!==d)return;
  const end=d.querySelector(".end"),scenes=imgs.map((set,n)=>{const s=document.createElement("div");s.className=set.length>1?"scene pic split":"scene pic";set.forEach(img=>{img.alt="";s.append(img)});
   s.insertAdjacentHTML("beforeend",`<p>${HEAD[n]}</p><small>Illustrative AI-generated image</small>`);d.insertBefore(s,skip);return s});
  const show=s=>{d.querySelectorAll(".scene").forEach(x=>x.classList.toggle("on",x===s))};
  end.classList.remove("on");show(scenes[0]);
  [[2000,scenes[1]],[4000,scenes[2]],[6000,end]].forEach(([t,s])=>timers.push(setTimeout(show,t,s)));
  timers.push(setTimeout(close,7600))}).catch(()=>{if(box===d)close()});
}
window.Intro={play};
// A shared shortlist link opens straight on the list.
const shared=()=>location.hash.startsWith("#list/");
if(!shared())play();
// A phone often keeps the app in memory, so "opening" it can mean coming back to it after a while.
let left=0;document.addEventListener("visibilitychange",()=>{if(document.hidden)left=Date.now();else if(left&&Date.now()-left>AWAY&&!shared())play()});
})();
