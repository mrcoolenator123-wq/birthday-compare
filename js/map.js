// A small street map: OpenStreetMap picture tiles, a distance circle and one pin per area. No library, no key.
(function(){
const world=z=>256*2**z;
const px=([lat,lng],z)=>{const r=lat*Math.PI/180;return[(lng+180)/360*world(z),(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*world(z)]};
const ll=([x,y],z)=>[Math.atan(Math.sinh(Math.PI*(1-2*y/world(z))))*180/Math.PI,x/world(z)*360-180];
const metres=(lat,z)=>156543.03*Math.cos(lat*Math.PI/180)/2**z;
let view=null,key="";
function draw(el,o){
 const w=el.clientWidth||340,h=el.clientHeight||300,k=JSON.stringify([o.center,o.radius]);
 if(k!==key){key=k;view={c:o.center.slice(),z:o.radius?Math.floor(Math.log2(156543.03*Math.cos(o.center[0]*Math.PI/180)*Math.min(w,h)*.92/(o.radius*2000))):10}}
 el.innerHTML='<div class="layer"></div><div class="zoom"><button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button></div><a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
 const layer=el.firstChild;
 const paint=()=>{const{c,z}=view,[cx,cy]=px(c,z),left=cx-w/2,top=cy-h/2;layer.textContent="";layer.style.transform="";
  for(let x=Math.floor(left/256);x*256<left+w;x++)for(let y=Math.floor(top/256);y*256<top+h;y++){
   const i=new Image(256,256);i.alt="";i.draggable=false;i.onerror=()=>i.remove();i.src=`https://tile.openstreetmap.org/${z}/${x}/${y}.png`;i.style.cssText=`left:${x*256-left}px;top:${y*256-top}px`;layer.append(i)}
  const at=p=>{const[x,y]=px(p,z);return[x-left,y-top]},add=(cls,p,tag="div")=>{const e=document.createElement(tag),[x,y]=at(p);e.className=cls;e.style.left=x+"px";e.style.top=y+"px";layer.append(e);return e};
  if(o.you){if(o.radius){const r=o.radius*1000/metres(o.you[0],z),ring=add("ring",o.you);ring.style.width=ring.style.height=2*r+"px"}add("you",o.you)}
  for(const pin of o.pins){const b=add("pin"+(pin.out?" out":""),pin.at,"button");b.type="button";b.textContent=pin.count;b.setAttribute("aria-label",`${pin.label}: ${pin.count} venue${pin.count>1?"s":""}`);b.onclick=()=>o.onPin(pin.label)}};
 const zoom=d=>{view.z=Math.max(8,Math.min(17,view.z+d));paint()};
 const[plus,minus]=el.querySelectorAll(".zoom button");plus.onclick=()=>zoom(1);minus.onclick=()=>zoom(-1);
 let from=null;
 el.onpointerdown=e=>{if(e.target.closest("button,a"))return;from=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(from)layer.style.transform=`translate(${e.clientX-from[0]}px,${e.clientY-from[1]}px)`};
 el.onpointerup=e=>{if(!from)return;const[x,y]=px(view.c,view.z);view.c=ll([x-(e.clientX-from[0]),y-(e.clientY-from[1])],view.z);from=null;paint()};
 el.onpointercancel=()=>{from=null;layer.style.transform=""};
 paint();
}
window.TMap={draw};
})();
