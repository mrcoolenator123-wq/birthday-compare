// One outline icon family, and the appearance settings. Loaded first so the chosen look applies before drawing.
(function(){
// The consumer-facing name lives here. manifest.json holds its own copy for the installed app.
const BRAND={name:"TADA!",tagline:"Make their day magical."};
const P={image:"M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01",
home:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5',
compare:'M4 5h7v15H4zM13 4h7v15h-7z',calc:'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2',
save:'M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.8 2.6Z',
filter:'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
share:'M18 3a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M6 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M18 16a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M8.200 10.800l7.600-4.100M8.200 13.200l7.600 4.100',
pin:'M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 0 1 16 0ZM12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',
clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',age:'M5 21v-7h14v7M3 21h18M5 17c2.300 2 4.700-2 7 0s4.700 2 7 0M12 10v4M12 4c2 2 1.500 4 0 4s-2-2 0-4Z',
user:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M5 21c0-4 3-6 7-6s7 2 7 6',users:'M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M3 20c0-3.500 2.500-5.500 6-5.500s6 2 6 5.500M16 5.500a3 3 0 0 1 0 6M17 15c2.500.500 4 2.200 4 5',
food:'M7 3v7a2 2 0 0 1-4 0V3M5 3v18M19 3c-3 1-4 4-4 8h4M19 3v18',cup:'M6 8h12l-1.500 13h-9ZM12 8l2-5h3',
cake:'M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M3 21h18M8 12V9M12 12V9M16 12V9M8 6h.01M12 6h.01M16 6h.01',
balloon:'M12 3c3.500 0 6 2.700 6 6.200S14.500 16 12 16s-6-3.300-6-6.800S8.500 3 12 3ZM12 16l-1 2h2ZM12 18c-2 1 2 2 0 3',
star:'m12 3 2.700 5.600 6.100.800-4.500 4.300 1.100 6.100L12 16.900l-5.400 2.900 1.100-6.100-4.500-4.300 6.100-.800Z',
smile:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 14c2 2.500 6 2.500 8 0M9 9h.01M15 9h.01',
gift:'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.500S10 2 12 7c2-5 5-4 5-2.500S15 7 12 7',
wallet:'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2M16 14h.01',
mail:'M3 6h18v13H3zM3 7l9 7 9-7',edit:'M4 20h4L19 9l-4-4L4 16ZM13.500 6.500l4 4',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
download:'M12 3v12M7 10l5 5 5-5M4 20h16',copy:'M9 9h11v11H9zM5 15H4V4h11v1',eye:'M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
settings:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100',
check:'m4 12.500 5 5L20 6.500',x:'M6 6l12 12M18 6 6 18',plus:'M12 5v14M5 12h14',minus:'M5 12h14',back:'M20 12H4M10 6l-6 6 6 6',next:'m9 5 7 7-7 7',
help:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.800.400-1 .900-1 1.700M12 17h.01',
alert:'M12 4 2 20h20ZM12 10v4M12 17h.01',building:'M5 21V4h10v17M15 9h4v12M3 21h18M8 8h1M11 8h1M8 12h1M11 12h1M8 16h1M11 16h1',
phone:'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3.500 3.500 3.500 14.500 0 18M12 3c-3.500 3.500-3.500 14.500 0 18',
calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',shield:'M12 3 4 6v6c0 5 3.500 7.500 8 9 4.500-1.500 8-4 8-9V6ZM9 12l2 2 4-4',
doc:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',tag:'M3 12V4h8l10 10-7 7ZM8 8h.01',ruler:'M4 16 16 4l4 4L8 20ZM8 12l2 2M11 9l2 2',
bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c1 1 1 1.500 1 2.500h6c0-1 0-1.500 1-2.500A6 6 0 0 0 12 3',list:'M10 6h10M10 12h10M10 18h10M3 6l1.500 1.500L7 5M3 12l1.500 1.500L7 11M3 18l1.500 1.500L7 17',
sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',moon:'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500Z',
monitor:'M3 4h18v12H3zM8 21h8M12 16v5',type:'M4 6V4h16v2M12 4v16M9 20h6'};
const icon=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]||P.help}"/></svg>`;
function hydrate(root){document.title=BRAND.name;(root||document).querySelectorAll("[data-brand]").forEach(e=>{e.textContent=BRAND[e.dataset.brand]});(root||document).querySelectorAll("[data-icon]").forEach(e=>{e.insertAdjacentHTML("afterbegin",icon(e.dataset.icon));e.removeAttribute("data-icon")})}
const KEY="bp-look",DEF={theme:"light",font:"modern",size:"normal",backdrop:"setup",tile:"plum",fade:null};
let look={...DEF,theme:"system"};
try{look={...look,...JSON.parse(localStorage.getItem(KEY))}}catch(e){}
const mq=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)");
function apply(){const dark=look.theme==="dark"||(look.theme==="system"&&!!(mq&&mq.matches)),h=document.documentElement;
 h.dataset.theme=dark?"dark":"light";h.dataset.font=look.font;h.dataset.size=look.size;h.dataset.backdrop=look.backdrop;h.dataset.tile=look.tile;
 // fade is the picture strength in percent; unset keeps the theme's own value.
 if(look.fade)h.style.setProperty("--veil",look.fade/100);else h.style.removeProperty("--veil");
 const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=dark?"#171529":"#F6F5FB"}
if(mq&&mq.addEventListener)mq.addEventListener("change",apply);
apply();
window.UI={brand:BRAND,icon,hydrate,icons:Object.keys(P),get look(){return look},set(k,v){look={...look,[k]:v};apply();try{localStorage.setItem(KEY,JSON.stringify(look));return true}catch(e){return false}}};
})();
