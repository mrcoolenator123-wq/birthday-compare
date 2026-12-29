// Saving and sharing files made on the phone.
function saveFile(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const canvasBlob=(c,type)=>new Promise(r=>c.toBlob(r,type,.92));
async function shareCanvas(c,name){const b=await canvasBlob(c,"image/png"),f=new File([b],name,{type:"image/png"});
 if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else saveFile(b,name)}
// A one-page PDF holding the canvas as a JPEG.
async function canvasPdf(c){const jpg=new Uint8Array(await (await canvasBlob(c,"image/jpeg")).arrayBuffer()),w=c.width,h=c.height,pw=420,ph=Math.round(pw*h/w);
 const parts=[],off=[];let len=0;const add=x=>{const u=typeof x==="string"?new TextEncoder().encode(x):x;parts.push(u);len+=u.length},obj=(n,body)=>{off[n]=len;add(`${n} 0 obj\n${body}\nendobj\n`)};
 add("%PDF-1.4\n");obj(1,"<</Type/Catalog/Pages 2 0 R>>");obj(2,"<</Type/Pages/Kids[3 0 R]/Count 1>>");obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
 off[4]=len;add(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`);add(jpg);add("\nendstream\nendobj\n");
 const draw=`q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;obj(5,`<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
 const x=len;add("xref\n0 6\n0000000000 65535 f \n"+[1,2,3,4,5].map(n=>String(off[n]).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
 return new Blob(parts,{type:"application/pdf"})}
