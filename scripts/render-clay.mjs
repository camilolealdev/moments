// Orthographic clay renderer. Inflate each approved Bézier contour into a closed
// relief, then project its front and back through a depth buffer. Units: SVG px.
import {readFileSync, mkdirSync, copyFileSync, writeFileSync} from "node:fs";
import sharp from "sharp";

const base = "assets/characters";
const {characters} = JSON.parse(readFileSync(base + "/manifest.json","utf8"));
const variants = {
  master:"Retrato maestro, tres cuartos, saludo y sonrisa.",
  front:"Frente en reposo.", profile:"Perfil derecho en reposo.", back:"Espalda en reposo.", quarter:"Tres cuartos izquierdo en reposo.",
  smile:"Sonrisa leve.", wink:"Guiño cómplice.", surprise:"Sorpresa, boca redonda.", joy:"Risa con ojos cerrados.",
  sleepy:"Somnolencia, párpados relajados.", curious:"Curiosidad, una ceja levantada.", shy:"Timidez, mejillas encendidas.", love:"Ojos de corazón.",
  wave:"Saluda con la mano derecha.", cheer:"Celebra con ambos brazos en alto.", walk:"Un paso largo.",
  deliver:"Entrega un sobre con sello de corazón.", hug:"Abre los brazos para ofrecer un abrazo.", think:"Una mano bajo la barbilla."
};
const colors = new Map();
const N=720, size=N*N, zoom=N/200;
const cream="#fff5e5", red="#e74749", dark="#30232c", gold="#ffb741";
const sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt;
const palette=c=>{
  if(!colors.has(c))colors.set(c,[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)));
  return colors.get(c);
};

async function inflate(path) {
  const n=540, A=new Float32Array(n*n), B=new Float32Array(n*n);
  const mask=await sharp(Buffer.from('<svg width="540" height="540" viewBox="0 0 180 180"><path d="'+path+'"/></svg>')).ensureAlpha().raw().toBuffer();
  // Chamfer distance field, then diffusion smooths ridges between lobes.
  for(let i=0;i<A.length;i++)A[i]=mask[i*4+3]>128?500:0;
  for(const dir of [1,-1]){
    for(let k=n+1;k<A.length-n-1;k++){
      const i=dir===1?k:A.length-k-1;
      if(A[i]) A[i]=Math.min(A[i],A[i-dir]+1,A[i-dir*n]+1,A[i-dir*(n+1)]+1.414,A[i-dir*(n-1)]+1.414);
    }
  }
  for(let i=0;i<A.length;i++){
    const t=Math.min(A[i]/182,1);
    A[i]=sqrt(t*(2-t))*47;
  }
  for(let pass=0;pass<4;pass++){
    for(const stride of [1,n]){
      const radius=12;
      for(let i=0;i<A.length;i+=n){
        const p=stride===1?i:i/n;
        let sum=0;
        for(let j=-radius;j<n;j++){
          if(j+radius<n)sum+=A[p+(j+radius)*stride];
          if(j>radius)sum-=A[p+(j-radius-1)*stride];
          if(j>=0)B[p+j*stride]=sum/(2*radius+1);
        }
      }
      for(let i=0;i<A.length;i++)if(A[i])A[i]=A[i]*.32+B[i]*.68;
    }
  }
  return (x,y)=>A[Math.round(x*3)+n*Math.round(y*3)]||0;
}

function render(id,body,depth,key) {
  const angle=({profile:90,back:180,quarter:-38,master:25,walk:25,think:-12,deliver:-13}[key]||0)*Math.PI/180;
  const C=cos(angle),S=sin(angle), pitch=.058, tilt=({wave:.08,think:-.1,cheer:-.05,walk:.08,shy:-.065}[key]||0);
  const ct=cos(tilt),st=sin(tilt),Z=new Float32Array(size).fill(-200), tint=new Array(size);
  function project(x,y,z){
    const u=(x-90)*C+z*S,w=z*C-(x-90)*S,v=y-90+w*pitch;
    return [(u*ct-v*st)*zoom+N/2,(v*ct+u*st)*zoom+N/2,w-(y-90)*pitch];
  }
  // Scan-convert surface triangles with interpolated depth.
  function triangle(a,b,c,rgb){
    const [x,y,z]=a, dx=b[0]-x,dy=b[1]-y, ex=c[0]-x,ey=c[1]-y;
    const d=dx*ey-dy*ex;
    if(!d)return;
    const x0=Math.max(0,Math.ceil(Math.min(x,b[0],c[0]))), x1=Math.min(N-1,Math.max(x,b[0],c[0]));
    const y0=Math.max(0,Math.ceil(Math.min(y,b[1],c[1]))), y1=Math.min(N-1,Math.max(y,b[1],c[1]));
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const u=((i-x)*ey-(j-y)*ex)/d, v=((j-y)*dx-(i-x)*dy)/d;
      if(u<-.00001||v<-.00001||u+v>1.00001)continue;
      const h=z+u*(b[2]-z)+v*(c[2]-z),k=j*N+i;
      if(h>Z[k]){Z[k]=h;tint[k]=rgb}
    }
  }
  function surface(w,h,point,color){
    let last=[];
    const rgb=palette(color);
    for(let j=0;j<=h;j++){
      const row=[];
      for(let i=0;i<=w;i++){
        const p=row[i]=point(i/w,j/h);
        if(!j||!i)continue;
        const a=last[i-1],b=last[i],c=row[i-1];
        if(p&&a&&b&&c&&(p[3]||a[3]||b[3]||c[3])){
          triangle(a,b,p,rgb);triangle(a,c,p,rgb);
        }
      }
      last=row;
    }
  }
  for(const side of [-1,1]){
    surface(240,240,(u,v)=>{
      const x=u*180,y=v*180,d=depth(x,y);
      return [...project(x,y,side*d),d];
    },body);
  }
  function ball(x,y,z,a,b,c,color,rot=0){
    const cr=cos(rot),sr=sin(rot);
    function point(u,v){
      const r=u*2*Math.PI,l=(v-.5)*Math.PI;
      const dx=a*cos(l)*sin(r),dy=b*sin(l);
      return [...project(x+dx*cr-dy*sr,y+dy*cr+dx*sr,z+c*cos(l)*cos(r)),1];
    }
    surface(a>10?40:20,b>10?24:14,point,color);
  }
  const bead=(x,y,z,r,c)=>ball(x,y,z,r,r,r,c);
  function line(p,q,r,color){
    const steps=Math.ceil(Math.hypot(...p.map((v,i)=>v-q[i]))/(r*.56));
    for(let i=0;i<=steps;i++)bead(...p.map((v,k)=>v+(q[k]-v)*i/Math.max(1,steps)),r,color);
  }
  const pad=(x,y,rx,ry,color,rot=0,d=2)=>ball(x,y,depth(x,y)+1,rx,ry,d,color,rot);
  function heart(x,y,z,r,color){
    for(const s of [-1,1])ball(x+s*.32*r,y,z,.61*r,.91*r,.33*r,color,s*.68);
  }
  function spark(x,y,r,c){
    ball(x,y,0,r*.25,r,2,c);ball(x,y,0,r*.85,r*.23,2,c);
  }
  for(const side of [-1,1]){
    const walk=key==="walk", jump=key==="cheer";
    const x=90+side*(walk?35:24),y=149+(walk?side*4:jump?-5:0);
    line([90+side*16,125,0],[x,y,walk?side*12:2],7,body);
    ball(x,y+1,walk?side*12:4,15,11,14,body,-side*(jump?.6:.16));
    const wave=(key==="wave"||key==="master")&&side===1;
    const open=key==="hug", deliver=key==="deliver", think=key==="think"&&side===1;
    const sx=id==="lumi"&&side===1?106:90+side*(id==="lulu"?35:44);
    const start=[sx,id==="lumi"&&side===1?129:108,8];
    const end=think?[99,111,52]:deliver?[90+side*28,124,61]:
      [90+side*(open?84:wave||jump?77:69),open?98:wave||jump?76:walk?115+side*13:129,open?36:wave?23:16];
    const mid=[think?144:deliver?90+side*57:90+side*72,wave||jump?113:open?108:117,think||deliver?48:18];
    let prev=start;
    for(let i=1;i<=9;i++){
      const t=i/9,p=start.map((a,j)=>a*(1-t)**2+2*mid[j]*t*(1-t)+end[j]*t*t);
      line(prev,p,5.6,body);prev=p;
    }
    bead(...end,7.5,body);
  }
  if(key==="deliver"){
    for(let j=-13;j<=13;j+=2)line([66,123+j,58],[114,123+j,58],3.3,cream);
    for(const s of [-1,1])line([90+s*23,110,62],[90,124,62],1,"#dba279");
    heart(90,124,64,6,red);
  }
  if(["momo","pipo","nubi"].includes(id)){
    const scarf=id==="momo"?red:id==="pipo"?"#4f9f70":cream;
    for(let i=0;i<=96;i++){
      const t=i*Math.PI/48,x=90+sin(t)*(id==="nubi"?64:51),y=116+8*cos(t),z=cos(t)*(id==="nubi"?46:41);
      if(id==="nubi")bead(x,y+9,z,10,"#9983c9");
      bead(x,y,z+2,9,scarf);
      if(id==="nubi"&&Math.min(i,96-i)%5===0&&cos(t)>0)bead(x,y,z+11,1.9,"#db845e");
    }
    if(id!=="nubi"){
      const s=id==="momo"?1:-1;
      ball(90+s*43,137,16,22,10,9,scarf,s*.59);
      if(s===-1)bead(60,123,38,6,gold);
    } else {
      for(let i=0;i<18;i++)bead(31-11*sin(i*.145),36-11*cos(i*.145),0,4*sin(i*.17)+1.2,gold);
    }
  }
  if(id==="pipo"){
    for(const s of [-1,1]){
      ball(90+s*19,31,0,13,27,10,"#69b76b",s*.85);
      line([90,47,5],[90+s*22,27,10],1.7,"#398953");
    }
  }
  if(id==="momo"){spark(31,29,10,red);spark(146,24,7,red)}
  if(id==="lumi")spark(140,48,16,gold);
  if(id==="miga"){
    for(const [x,y,r] of [[81,54,-.35],[106,46,.41],[127,61,-.29]])pad(x,y,5,2.6,"#9b532d",r,3);
    heart(90,123,depth(90,123)+2,8,cream);
  }
  if(id==="lulu"){
    pad(116,111,10,8,cream,-.6,4);
    line([113,109,depth(116,111)+5],[118,112,depth(116,111)+5],1.25,red);
  }
  if(id==="toto"){
    for(let i=-10;i<=10;i+=2)ball(90+i,121,depth(90+i,121)+3,6,10,5,"#e98979");
    for(const x of [84,96])ball(x,118,depth(x,121)+8,1.5,3,1.5,cream);
  }
  const scale=id==="lumi"?.67:1,cx=id==="lumi"?57:90,cy=id==="lumi"?89:84;
  function arc(x,y,w,h,r,col){
    let p;
    for(let i=-6;i<=6;i++){
      const u=x+i*w/6,v=y+h*(1-(i/6)**2),q=[u,v,depth(u,v)+1.6];
      if(p)line(p,q,r,col);p=q;
    }
  }
  for(const s of [-1,1]){
    const x=cx+s*19*scale,y=cy+(key==="shy"?3:0);
    pad(cx+s*32*scale,cy+13*scale,(key==="shy"?13:9)*scale,6*scale,"#f69289",0,2.5);
    if(key==="love")heart(x,y,depth(x,y)+2,9*scale,red);
    else if(key==="sleepy"||key==="joy"||(key==="wink"&&s===1))arc(x,y,6*scale,(key==="sleepy"?3:-5)*scale,2*scale,dark);
    else{
      pad(x,y,5.8*scale,9.4*scale,dark,0,4);
      bead(x-1.4*scale,y-3.6*scale,depth(x,y)+4.6,1.85*scale,"#ffffff");
    }
    if((key==="curious"||key==="think")&&s===1)arc(x,y-14*scale,6*scale,-2,1.65*scale,dark);
  }
  if(["surprise","joy","sleepy"].includes(key)){
    pad(cx,cy+16*scale,(key==="joy"?8:4)*scale,5*scale,dark);
    if(key==="joy")pad(cx,cy+19*scale,4*scale,1.9*scale,"#ff9587",0,3);
  }else arc(cx,cy+13*scale,(key==="shy"?5:8)*scale,(key==="think"?1:5)*scale,1.85*scale,dark);
  // Diffuse key, rim, specular and contact occlusion sampled in camera space.
  const pixels=Buffer.alloc(size*4);
  const offsets=[1,-1,N,-N,N+1,-N-1,N-1,1-N];
  for(let k=N*3;k<size-N*3;k++){
    const rgb=tint[k];if(!rgb)continue;
    const slope=(a,b)=>Math.max(-3,Math.min(3,(Z[k-a]-Z[k+a])*zoom/b));
    const nx=slope(3,6),ny=slope(3*N,6),nz=1/sqrt(1+nx*nx+ny*ny);
    let occlusion=0;
    for(const off of offsets)for(const dist of [9,28]){
      occlusion+=Math.max(0,Math.min(1,(Z[k+off*dist]-Z[k]-1)*zoom/dist))||0;
    }
    const dot=Math.max(-1,Math.min(1,nz*(.77-.43*nx-.48*ny)));
    const grain=((k*48271%127)/127-.5)*2;
    const light=.785+.242*dot-.017*occlusion;
    const shine=27*Math.pow(Math.max(0,nz*(.934-.23*nx-.27*ny)),25)+21*(1-nz)**3;
    for(let ch=0;ch<3;ch++){
      const warmer=ch===0?9:ch===2?-4:0;
      pixels[k*4+ch]=Math.min(255,Math.max(0,rgb[ch]*light+shine+grain+warmer*(1-dot)));
    }
    pixels[k*4+3]=255;
  }
  return sharp(pixels,{raw:{width:N,height:N,channels:4}}).resize(key==="master"?720:480);
}

mkdirSync("public/images/characters",{recursive:true});
for(const {id,name,color} of characters){
  const dir=base+"/"+id;
  const source=readFileSync(dir+"/idle.svg","utf8");
  const paths=[...source.matchAll(/<path d="([^"]+)"/g)];
  const depth=await inflate(paths[id==="pipo"?2:0][1]);
  const identity=readFileSync(dir+"/README.md","utf8").match(/Identidad: (.+)/)?.[1]||name;
  for(const ext of ["png","webp","prompts"])mkdirSync(dir+"/"+ext,{recursive:true});
  for(const [key,description] of Object.entries(variants)){
    if(process.argv.includes("--masters")&&key!=="master")continue;
    const model=render(id,color,depth,key);
    await model.clone().png({palette:true,colours:256,dither:0}).toFile(dir+"/png/"+key+".png");
    await model.webp({quality:92,alphaQuality:100}).toFile(dir+"/webp/"+key+".webp");
    writeFileSync(dir+"/prompts/"+key+".md","# "+name+" · "+key+"\n\n"+identity+" Cuerpo "+color+". "+description+" Mantén la silueta y los accesorios del SVG idle. Retrato de cuerpo entero, figura de arcilla mate, brazos Rubber Hose, formas redondeadas, iluminación difusa superior izquierda y oclusión de contacto. Fondo transparente, formato cuadrado, sin tipografía, sin marcas.\n");
  }
  copyFileSync(dir+"/webp/master.webp","public/images/characters/"+id+".webp");
  copyFileSync(dir+"/idle.svg","public/images/characters/"+id+".svg");
  console.log(name);
}
