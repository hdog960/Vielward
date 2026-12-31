/* The Falls to Greenwood Hearth. All light, wear and contact positions
 * come from the two physical roads and existing tree / scenery anchors. */
(function(){
"use strict";
const legs=["falls_overlook--greenwood_south","greenwood_south--greenwood_hearth"];
const sat=v=>Math.max(0,Math.min(1,v));
function smooth(a,b,v){const t=sat((v-a)/(b-a));return t*t*(3-2*t)}
function random(x,y,seed){
 let k=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(seed,1442695041);
 k=Math.imul(k^k>>>13,1274126177);return ((k^k>>>16)>>>0)/4294967296
}
function noise(x,y,size,seed){
 const a=x/size,b=y/size,i=Math.floor(a),j=Math.floor(b);
 const u=smooth(0,1,a-i),v=smooth(0,1,b-j);
 return (random(i,j,seed)*(1-u)+random(i+1,j,seed)*u)*(1-v)+
  (random(i,j+1,seed)*(1-u)+random(i+1,j+1,seed)*u)*v
}
function canvas(width,height){
 const c=document.createElement("canvas");c.width=width;c.height=height;return c
}
function pool(c,x,y,w,h,rgb,opacity){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,"rgba("+rgb+","+opacity+")");
 g.addColorStop(.50,"rgba("+rgb+","+(opacity*.51)+")");
 g.addColorStop(1,"rgba("+rgb+",0)");
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
// Cache one small patch per variant. Work in depth order from the back
// leaves through the stems to the bright tips and the litter in front.
const patches=new Map();
function herbPatch(variant){
 if(patches.has(variant))return patches.get(variant);
 const img=canvas(240,154),c=img.getContext("2d");
 let i=0;const r=()=>random(++i,variant,81);
 const bloom=variant%7,shade=variant%3;
 const greens=[["#182d32","#294435","#496136","#7f953e","#c7c85b"],
  ["#192a30","#264534","#416947","#6c9a52","#adc965"],
  ["#222634","#3c4637","#626536","#999b4a","#e1be68"]][shade];
 const flowers=[["#593975","#b377d2","#f3c3ff"],["#955733","#f5ba5b","#fff5ad"],
  ["#716e83","#dfddbb","#fff9df"]][bloom];
 const angle=(r()-.5)*.52;
 pool(c,121,90,117,61,"66,89,44",.49);
 const clumps=Array.from({length:43},()=>{
  const x=(r()+r()-1)*102,y=(r()+r()-1)*48;
  return [120+x,86+y+angle*x,(.52+r()*.66)*(1-.47*Math.abs(x/102))]
 }).sort((a,b)=>a[1]-b[1]);
 for(const [x,y,f] of clumps){
  const s=f;
  pool(c,x+4,y+3,35*s,14*s,"14,29,28",.45);
  for(let j=0;j<15;j++){
   const u=x+(r()-.5)*43*s,v=y+r()*9*s;
   const h=(6+r()*17)*s,dx=(r()-.5)*40*s;
   c.fillStyle=greens[j<5?0:j<9?1:2];
   c.beginPath();c.moveTo(u-2,v);c.quadraticCurveTo(u-4+dx*.35,v-h*.87,u+dx,v-h);
   c.quadraticCurveTo(u+dx*.47+2,v-h*.68,u+1,v);c.fill();
   if(j>=5){c.fillStyle=greens[2+(r()>.43?1:0)+(r()>.87?1:0)];
    c.beginPath();c.ellipse(u+dx,v-h,1+r()*3,.8+r()*1.7,dx/13,0,6.29);c.fill()}
  }
  if(flowers&&r()>.91)for(let j=0;j<3;j++){
   const u=x+(r()-.5)*18*s,v=y-(22+r()*26)*s;
   c.strokeStyle=greens[1];c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
   for(let k=0;k<(bloom===0?5:2);k++){
    const a=Math.round(u+(r()-.5)*5),b=Math.round(v+k*3);
    c.fillStyle=flowers[0];c.beginPath();c.arc(a+1,b+1,3.3,0,6.29);c.fill();
    c.fillStyle=flowers[1];c.beginPath();c.arc(a,b,2.7,0,6.29);c.fill();
    c.fillStyle=flowers[2];c.fillRect(a-2,b-2,2.5,2.5)
   }
  }
 }
 c.globalCompositeOperation="destination-in";
 c.translate(120,77);c.scale(120,77);
 const edge=c.createRadialGradient(0,0,.08,0,0,1);
 edge.addColorStop(0,"#fff");edge.addColorStop(.47,"rgba(255,255,255,.85)");edge.addColorStop(1,"rgba(255,255,255,0)");
 c.fillStyle=edge;c.fillRect(-1,-1,2,2);
 patches.set(variant,img);return img
}
function herbs(c,x,y,width,seed,alpha=1){
 c.save();c.globalAlpha*=alpha;c.imageSmoothingEnabled=true;c.translate(x,y);c.scale(seed<.5?-1:1,1);
 c.drawImage(herbPatch(Math.floor(seed*24)),-.5*width,-.36*width,width,width*154/240);c.restore()
}
// Feather the painted soil around a rock, fern or log in memory. The upper
// silhouette and all original atlas files remain untouched.
const contacts=new WeakMap();
function contactImage(sheet,sx,sy,w,h){
 if(!contacts.has(sheet))contacts.set(sheet,new Map());
 const frames=contacts.get(sheet),key=[sx,sy,w,h].join("/");
 if(frames.has(key))return frames.get(key);
 const img=canvas(w,h),c=img.getContext("2d");
 c.drawImage(sheet,sx,sy,w,h,0,0,w,h);
 c.globalCompositeOperation="source-atop";
 const shade=c.createLinearGradient(0,h*.2,0,h*.92);
 shade.addColorStop(0,"rgba(18,37,42,0)");shade.addColorStop(.66,"rgba(18,37,42,.18)");
 shade.addColorStop(1,"rgba(19,39,39,.62)");
 c.fillStyle=shade;c.fillRect(0,0,w,h);
 c.globalCompositeOperation="destination-in";
 const mask=c.createRadialGradient(0,-.16,.08,0,-.16,1);
 mask.addColorStop(0,"#fff");mask.addColorStop(.57,"#fff");mask.addColorStop(1,"rgba(255,255,255,0)");
 c.translate(w*.5,h*.5);c.scale(w*.61,h*.58);c.fillStyle=mask;c.fillRect(-1,-1,2,2);
 frames.set(key,img);return img
}
function create(geometry,routeArt){
 const routes=legs.map(id=>geometry.roads.find(e=>e.id===id));
 if(routes.some(e=>!e?.parts?.length))return null;
 const lines=routes.flatMap((e,leg)=>e.parts.map(([a,b,start,len])=>{
  const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len;
  const tread=routeArt?.woodlandTread?.(e.id)||[];
  return {x:a[0],y:a[1],dx,dy,len,leg,start,total:e.total,half:e.halfWidth,tread}
 }));
 // Replicate the same wear offsets used by the route renderer. The signed
 // lateral distance is continuous across cells and across the fork.
 function locate(x,y,out){
  let nearest=Infinity;
  for(const l of lines){
   const u=x-l.x,v=y-l.y,t=Math.min(l.len,Math.max(0,u*l.dx+v*l.dy));
   const a=u-t*l.dx,b=v-t*l.dy,d=a*a+b*b;
   if(d>=nearest)continue;
   nearest=d;out.line=l;out.t=t;out.side=b*l.dx-a*l.dy
  }
  const d=Math.sqrt(nearest),l=out.line;
  out.distance=d;out.weight=1-smooth(480,865,d);
  if(!out.weight)return out;
  const p=l.tread,z=(l.start+out.t)/l.total*(p.length-1);
  let offset=0;
  if(p.length>1&&d<200){
   const i=Math.min(p.length-2,Math.floor(z)),f=z-i;
   offset=(p[i].offset*(1-f)+p[i+1].offset*f)
  }
  out.wear=Math.sqrt(Math.max(0,nearest-out.side*out.side)+(out.side-offset)**2);
  out.end=l.leg?smooth(.915,1,out.t/l.len):1-smooth(0,.065,out.t/l.len);
  return out
 }
 const weight=(x,y)=>locate(x,y,{}).weight;
 function light(x,y){
  const a=x-y*.48,b=y+x*.12;
  return smooth(.28,.72,noise(a,b,312,19)*.49+noise(a,b,114,38)*.28+
   noise(a,b,41,23)*.14+noise(a,b,16,24)*.09)
 }
 function near(bounds){
  const x=(bounds[0]+bounds[2])*.5,y=(bounds[1]+bounds[3])*.5;
  return locate(x,y,{}).distance<865+Math.hypot(x-bounds[0],y-bounds[1])
 }
 // One disposable light map per streamed ground tile. The extra ring lets
 // bilinear filtering read the same samples on both sides of every seam.
 let field=null;
 function* paintFloor(ctx,bounds){
  if(!near(bounds))return;
  const step=6,n=(bounds[2]-bounds[0])/step;
  if(!Number.isInteger(n))return;
  const side=n+2;
  if(!field||field.width!==side)field=canvas(side,side);
  const c=field.getContext("2d"),data=c.createImageData(side,side),p=data.data,s={};
  // Preserve a private pixel buffer across yields. The shared scratch
  // canvas is only touched when the finished image can be copied at once.
  for(let j=0;j<side;j++){
   if(j&&j%64===0)yield;
   for(let i=0;i<side;i++){
   const x=bounds[0]+(i-.5)*step,y=bounds[1]+(j-.5)*step;
   locate(x,y,s);if(!s.weight)continue;
   const sun=light(x,y),grit=random(x,y,33),leaf=noise(x,y,68,11);
   const edge=s.wear+(leaf-.5)*63+(grit-.5)*38;
   const track=(1-smooth(14,69,edge))*(1-smooth(s.line.half-19,s.line.half,s.distance))*(1-s.end);
   const verge=smooth(34,143,edge)*(1-s.end*.47);
   const lit=sat(sun*.94+.17*grit+.12*track);
   // Broad, interlocking areas of dry grass and moss, independent of tile
   // boundaries. The warm running surface keeps its existing wear mask.
   const grass=noise(x-y*.42,y+x*.19,187,35);
   const green=verge*(.22+leaf*.29+grass*.51);
   const straw=verge*sat((.92-grass)*1.22)*(.38+.62*sun);
   const k=(j*side+i)*4;
   p[k]=24+lit*(161-74*green)+track*53+grit*19+straw*36;
   p[k+1]=39+lit*101+track*32+green*33+grit*17+straw*12;
   p[k+2]=53+lit*20+track*19+green*3+grit*10-straw*11;
   p[k+3]=s.weight*(39+39*verge+(37-16*verge)*(1-lit)+track*56+21*grit)
   }
  }
  c.putImageData(data,0,0);
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.drawImage(field,bounds[0]-step,bounds[1]-step,side*step,side*step);
  // Exposed facets in the ruts and small flecks of leaf litter break the
  // soft light map at the scale of a boot. Never invent a third route.
  for(const line of lines)for(const [i,t] of line.tread.entries()){
   if(t.x<bounds[0]-100||t.x>bounds[2]+100||t.y<bounds[1]-100||t.y>bounds[3]+100)continue;
   const sun=light(t.x,t.y),group=random(i,line.leg,70);
   for(let j=0;j<16;j++){
    const across=(random(i,j,43)-.5)*118,along=(random(i,j,94)-.5)*61;
    const x=t.x+line.dx*along-line.dy*across,y=t.y+line.dy*along+line.dx*across;
    locate(x,y,s);
    if(s.distance>line.half-9||s.end>.72)continue;
    const w=1+random(i,j,112)**3*(2+group*7),h=w*.51;
    ctx.globalAlpha=(.16+group*.32)*(1-s.end);
    ctx.fillStyle="#392a28";ctx.fillRect(x+1,y+1,w,h+1);
    ctx.fillStyle=sun>.65?"#f9d798":sun>.33?"#cea570":"#a69676";
    ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x+w*.38,y);ctx.lineTo(x+w,y+h*.2);
    ctx.lineTo(x+w*.76,y+h);ctx.closePath();ctx.fill()
   }
  }
  ctx.restore()
 }
 // Open grass carries individual seed heads and dry leaves, without a
 // coloured backing. Dense flowering plants stay at real tree and rock feet.
 const blades=new Map();
 function grasses(variant){
  if(blades.has(variant))return blades.get(variant);
  const img=canvas(96,60),c=img.getContext("2d");
  const r=i=>random(variant,i,65);
  const dry=variant>=12,tones=dry?["#443b26","#998448","#c5a85c","#f1cf83"]:
   ["#223222","#637035","#96a24d","#d1bd69"];
  for(let i=0;i<13;i++){
   const n=i*30,u=12+r(n)*69,v=22+r(n+1)*32;
   const growth=(.46+.54*r(n+2))*(1-Math.abs(48-u)*.015);
   for(let j=0;j<5;j++){
    const x=u+(r(n+4+j)-.5)*15,y=v+r(n+9+j)*5;
    const h=(6+r(n+14+j)*13)*growth,dx=(r(n+19+j)-.38)*h;
    c.fillStyle=tones[j<2?0:j<4?1:2];
    c.beginPath();c.moveTo(x-1.2,y);c.quadraticCurveTo(x+dx*.25,y-h*.71,x+dx,y-h);
    c.quadraticCurveTo(x+dx*.48+1,y-h*.68,x+1,y);c.fill();
    if(j===4&&r(n+26)>.68){c.fillStyle=tones[3];c.fillRect(x+dx-1,y-h-2,1.8,3)}
   }
   if(r(n+25)>.64){
    c.fillStyle=r(n+27)>.5?"#b98449":"#ceac61";c.beginPath();
    c.ellipse(u+4,v,2+r(n+28)*3,1.35,r(n+29)*3,0,6.29);c.fill()
   }
   if(variant%5===1&&r(n+26)>.76){
    c.strokeStyle=tones[1];c.lineWidth=1.75;c.beginPath();c.moveTo(u,v);
    c.quadraticCurveTo(u,v-13,u+7,v-20);c.stroke();
    c.fillStyle=dry?"#ffe097":"#f3e5bc";
    c.fillRect(u+4,v-21,6,2.5);c.fillRect(u+6,v-23,2.5,6)
   }
  }
  blades.set(variant,img);return img
 }
 function* paintBanks(ctx,bounds){
  if(!near(bounds))return;
  // Cold starts used to build every understorey variant in one frame.
  // Generate in small groups only on first approach to this woodland.
  if(patches.size<24)for(let i=0;i<24;i+=3){
   for(let k=i;k<i+3;k++)herbPatch(k);
   yield
  }
  const cell=39,s={};
  for(let j=Math.floor((bounds[1]-60)/cell);j<=Math.floor((bounds[3]+60)/cell);j++){
   if(j%12===0)yield;
   ctx.save();ctx.imageSmoothingEnabled=true;
   for(let i=Math.floor((bounds[0]-60)/cell);i<=Math.floor((bounds[2]+60)/cell);i++){
    const x=(i+random(i,j,31))*cell,y=(j+random(i,j,32))*cell;
    locate(x,y,s);
    if(!s.weight||s.distance<s.line.half+10||s.wear<72||s.end>.96)continue;
    const mass=noise(x-y*.42,y+x*.19,187,35),seed=random(i,j,45);
    const cover=mass*.61+noise(x+y*.4,y,59,54)*.39;
    if(cover<seed*.78||geometry.waterFootprintAt(x,y,38)||geometry.nearRoad(x,y,undefined,18))continue;
    const size=34+cover*37+random(i,j,38)*28;
    ctx.globalAlpha=s.weight*(1-s.end)*(.30+.39*light(x,y))*(.55+.6*cover);
    const key=Math.floor(random(i,j,42)*12)+(mass+.29*seed<.62?12:0);
    ctx.drawImage(grasses(key),x-size*.5,y-size*.34,size,size*.625)
   }
   ctx.restore()
  }
 }
 const actors=new Map();
 function shadowActor(ctx,player,state){
  const {x,y}=player,amount=weight(x,y),art=window.VeilwardArt;
  if(!amount||!art?.ready?.()||!art.approvedSequence)return;
  const code=art.directionRow(state.facing)+"/"+art.approvedSequence(state);
  if(!actors.has(code)){
   const img=canvas(80,80),c=img.getContext("2d");c.scale(.5,.5);
   if(!art.actor(c,80,156,"human",state.step,0,state))return;
   c.globalCompositeOperation="source-in";c.fillStyle="#111827";c.fillRect(0,0,160,160);
   if(actors.size>=32)actors.delete(actors.keys().next().value);
   actors.set(code,img)
  }
  pool(ctx,x+3,y,53,15,"11,15,25",amount*.74);
  ctx.save();ctx.translate(x,y);ctx.transform(.84,0,-.48,-.26,0,0);
  ctx.globalAlpha*=amount*(.28+.18*light(x,y));ctx.imageSmoothingEnabled=true;
  ctx.drawImage(actors.get(code),-80,-156,160,160);ctx.restore()
 }
 return {locate,weight,light,paintFloor,paintBanks,shadowActor,near}
}
window.VeilwardForestLight={create,pool,herbs,contactImage};
})();
