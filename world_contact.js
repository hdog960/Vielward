/* Foot contact is a render layer. No actor, terrain or save data is mutated. */
(function(){
"use strict";
const W=1850/900,H=1200/584,tracks=new WeakMap(),casts=new WeakMap();
function polygon(c,points){
 c.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
 c.closePath()
}
// Town and cave paintings use source pixels. The outdoor renderer instead
// has surveyed bank stations and actual world-coordinate cliff polygons.
function surface(c,p,stream){
 const {x,y,zone}=p;
 if(!stream?.geometry){
  const scene=window.VeilwardNav?.zones[zone];
  if(scene){
   c.beginPath();c.save();c.scale(W,H);
   for(const points of scene.ground)polygon(c,points);
   c.restore();c.clip()
  }
  return zone==="cave"?(x<334*W&&y>340*H?"wood":"stone"):zone==="village"?"snow":zone==="forge"?"stone":"path"
 }
 const g=stream.geometry,hit=g.nearRoad(x,y),e=hit?.edge;
 if(e?.crossing){
  const span=stream.routeArt?.crossings.find(q=>q.id===e.id)?.wetSpan;
  const d=hit.t*e.total;
  if(span&&d>=span.start&&d<=span.end){
   // All seven authored crossings are straight. Keep the cast between
   // the inner coping edges even when travelling diagonally.
   const [a,b,,length]=e.parts[0],tx=(b[0]-a[0])/length,ty=(b[1]-a[1])/length;
   const side=e.halfWidth*.86;
   c.beginPath();c.save();c.transform(tx,ty,-ty,tx,...a);
   c.rect(d-160,-side,320,2*side);c.restore();c.clip();
   return e.kind==="ford"?"ford":/^(wood|timber)/.test(e.deck)?"wood":"stone"
  }
 }
 const wall=g.obstacle(x,y,128);
 if(wall?.polygon){
  c.beginPath();c.rect(x-160,y-160,320,320);polygon(c,wall.polygon);c.clip("evenodd")
 }
 if(e)return e.kind==="stairs"||e.slope==="stairs"?"stone":"path";
 // Only sample climate on footfalls, never for every terrain pixel.
 return "field"
}
function silhouette(pose,img,cell){
 if(casts.has(pose))return casts.get(pose);
 const stamp=document.createElement("canvas");
 stamp.width=cell.w/2;stamp.height=cell.h/2;
 const c=stamp.getContext("2d");
 c.drawImage(img,pose.col*cell.w,pose.row*cell.h,cell.w,cell.h,0,0,stamp.width,stamp.height);
 c.globalCompositeOperation="source-in";
 const shade=c.createLinearGradient(0,stamp.height,0,0);
 shade.addColorStop(0,"#111827");shade.addColorStop(.42,"rgba(17,24,39,.83)");
 shade.addColorStop(1,"rgba(17,24,39,.24)");
 c.fillStyle=shade;c.fillRect(0,0,stamp.width,stamp.height);
 casts.set(pose,stamp);return stamp
}
function pool(c,x,y,w,h,opacity){
 c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=opacity;
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,"#14141e");g.addColorStop(.48,"rgba(18,20,31,.56)");
 g.addColorStop(1,"rgba(20,24,39,0)");
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
// A single imprint per planted half-stride. Step wraps after 100 cycles.
// A paused pose, blocked input, camera jump or save transfer cannot stamp.
function advance(p,pose,time,material,stream){
 let t=tracks.get(p);
 const plant=Math.floor((p.step||0)/Math.PI);
 if(!t||t.zone!==p.zone||time<t.time||time-t.time>.45||Math.hypot(p.x-t.x,p.y-t.y)>74){
  t={zone:p.zone,prints:[],plant};tracks.set(p,t)
 }
 const marks=t.prints;
 while(marks.length&&time-marks[0].time>=marks[0].life)marks.shift();
 if(p.moving&&t.plant!==plant&&(p.x!==t.x||p.y!==t.y)&&!p.attackV&&!p.castV&&!p.dodgeV){
  if(material==="field"&&stream?.climate?.sample(p.x,p.y).snow>.43)material="snow";
  const side=plant%2?1:-1;
  const angle=Math.atan2(p.facing?.y||0,p.facing?.x||0);
  marks.push({x:p.x+pose.boots[0],y:p.y,time,angle,side,material,
   life:material==="snow"?1.1:(material==="wood"||material==="stone") ? .24 : .49});
  if(marks.length>5)marks.shift()
 }
 t.x=p.x;t.y=p.y;t.time=time;t.plant=plant;
 return marks
}
function impression(c,mark,time){
 const {material,x,y,side,angle,life}=mark,f=(time-mark.time)/life;
 c.save();c.translate(x,y);c.scale(1,.56);c.rotate(angle+side*.11);
 c.globalAlpha*=(1-f)*(1-f);
 if(material==="ford"){
  c.strokeStyle="#d7f0ed";c.lineWidth=1.7;c.globalAlpha*=.68;
  c.beginPath();c.arc(0,0,8+f*24,0,Math.PI*2);c.stroke()
 }else if(material==="snow"||material==="path"){
  const snow=material==="snow";
  c.globalAlpha*=snow ? .48 : .31;
  for(const i of [1,0]){
   c.fillStyle=i?(snow?"#f4f7ff":"#d7b27f"):(snow?"#47546b":"#503820");
   c.beginPath();c.ellipse(2,i*2,7,4.6,0,0,Math.PI*2);c.fill();
   c.fillRect(-10,i*2-3,4,6)
  }
 }else if(material==="field"){
  // Short bent tips spring back in the direction of travel.
  for(let i=-2;i<=2;i++){
   c.strokeStyle=i%2?"#b9b066":"#54572d";c.lineWidth=1.9;
   c.beginPath();c.moveTo(i*4,4);c.lineTo(i*4-6+f*6,-5-(i%2)*3);c.stroke()
  }
 }else pool(c,0,0,14,7,.27);
 if(material==="field"||material==="path"||material==="snow"){
  c.fillStyle=material==="snow"?"#fff":material==="field"?"#d0b866":"#e3bc88";
  for(let i=0;i<4;i++){
   const a=i*1.9+side;
   c.fillRect(-6+Math.cos(a)*(8+14*f)-8*f,Math.sin(a)*(8+12*f)-14*Math.sin(f*Math.PI),3,2.5)
  }
 }
 c.restore()
}
function paint(c,{player:p,stream,time},pose,img,w,h,cell){
 const {x,y}=p,forest=stream?.forestLight;
 const amount=forest?.weight(x,y)||0;
 const forge=!stream&&p.zone==="forge";
 const lx=forge?718*W:325*W,ly=forge?227*H:432*H;
 const lamp=!stream&&(forge||p.zone==="cave")?Math.max(0,1-Math.hypot(x-lx,y-ly)/(forge?1020:275)):0;
 const dx=.36+.12*amount,dy=.18+.08*amount;
 const light=amount?forest.light(x,y):0;
 c.save();
 const material=surface(c,p,stream);
 for(const mark of advance(p,pose,time,material,stream))impression(c,mark,time);
 // Keep the anchor fixed. Project away from the local lamp, or along
 // Greenwood's light vector. Restrain projection on rising terrain.
 const sx=dx*(1-lamp)+lamp*(x-lx)/(forge?580:150);
 const sy=dy*(1-lamp)+lamp*(y-ly)/(forge?720:165);
 const rise=stream?.geometry&&Number.isFinite(p.groundHeight)?
  stream.geometry.elevationAt(x+sx*100,y+sy*100)-p.groundHeight:0;
 const foreshorten=Math.max(.55,Math.min(1.14,1-rise*.64));
 c.save();c.translate(x,y);c.transform(1,0,-sx*foreshorten,-sy*foreshorten,0,0);
 c.globalAlpha*=.32+amount*(.03+light*.17)+.14*lamp;
 c.drawImage(silhouette(pose.source||pose,img,cell),-w/2,pose.top,w,h);c.restore();
 const mid=(pose.boots[0]+pose.boots[pose.boots.length-1])/2;
 const scale=pose.scale||1;
 pool(c,x+mid*.52,y-1,43*scale,12*scale,.31+amount*.1);
 for(const foot of pose.boots)pool(c,x+foot,y,18*scale,4.8*scale,.82);
 c.restore()
}
// Building depth comes from the same sill as collision. Along a side,
// the visible length of the return wall shortens as the boots round
// the corner. Never dissolve a roof or cut a face-shaped hole in it.
function roofBounds(b,p){
 if(p.x<b.left-185||p.x>b.right+185||p.y>=b.base||p.y<b.rear-420)return null;
 const west=p.x<b.left,east=p.x>b.right;
 if(!west&&!east){
  if(p.y>=b.rear)return null; // valid boots over the sill are in front
  return [b.left-96,b.right+96]
 }
 const corner=b.front[west?0:b.front.length-1][1];
 if(p.y>=corner)return null;
 const progress=Math.max(0,(p.y-b.rear)/(corner-b.rear));
 const inset=progress*progress*(3-2*progress)*182-96;
 return [b.left+(west?inset:-96),b.right-(east?inset:-96)]
}
function stampBuilding(c,s,o){
 if(o.kind==="hermit")return s.illustration?.drawRefugeMask?.(c);
 if(o.kind==="forest_cottage"&&window.VeilwardGreenwoodHearth?.stamp(c,o))return;
 if(s.raster?.buildingMask?.(c,o)||o.kind==="workshop")return;
 s.setpieces.fallbackHouseMask(c,o)
}
let traveller;
function buildingPass(ctx,stream,state,paintActor){
 const p=stream.player,buildings=stream.setpieces.buildings;
 let c=null;
 const left=Math.round(p.x)-224,top=Math.round(p.y)-224;
 for(const b of buildings){
  const span=roofBounds(b,p);
  if(!span)continue;
  if(!c){
   // Keep the longest trail (five snow prints), shadow and full drawn
   // pose together. Leave the cached, lit building completely untouched.
   if(!traveller){traveller=document.createElement("canvas");traveller.width=traveller.height=448}
   c=traveller.getContext("2d");c.clearRect(0,0,448,448);
   c.save();c.translate(-left,-top);paintActor(c,stream,state)
  }
  c.save();c.beginPath();c.rect(span[0],top,span[1]-span[0],448);c.clip();
  c.globalCompositeOperation="destination-out";
  // Some of the original winter sheets peak at alpha 253, even inside
  // solid walls. A second subtraction squares the residual coverage:
  // at alpha 245 or above this rounds to zero, keeping antialiased edges.
  stampBuilding(c,stream,b.o);
  stampBuilding(c,stream,b.o);
  c.restore()
 }
 if(!c)return paintActor(ctx,stream,state);
 c.restore();ctx.drawImage(traveller,left,top)
}
// Only the narrow cave lantern uses a local opening over the shoulders.
let mask;
function lanternLayer(ctx,player,draw){
 if(!mask){mask=document.createElement("canvas");mask.width=176;mask.height=190}
 const c=mask.getContext("2d"),left=Math.round(player.x)-88,top=Math.round(player.y)-164;
 c.clearRect(0,0,176,190);c.save();c.translate(-left,-top);
 const drawn=draw(c);c.restore();
 if(!drawn)return;
 c.save();c.translate(88,54);c.scale(43,44);
 const reveal=c.createRadialGradient(0,0,0,0,0,1);
 reveal.addColorStop(0,"rgba(0,0,0,.82)");reveal.addColorStop(.45,"rgba(0,0,0,.61)");
 reveal.addColorStop(1,"rgba(0,0,0,0)");
 c.globalCompositeOperation="destination-out";c.fillStyle=reveal;c.fillRect(-1,-1,2,2);c.restore();
 ctx.drawImage(mask,left,top)
}
// Trace the near rope, uprights and lantern in the same 900×584 source
// coordinates as navigation. Restore actual scene pixels after actors.
const post=[[324,342],[329,344],[329,350],[334,354],[331,357],[341,367],[336,370],
 [336,389],[339,393],[335,399],[335,427],[338,431],[338,448],[312,448],[312,430],
 [315,428],[315,399],[311,393],[314,389],[314,370],[309,367],[320,357],[317,354],[322,350]];
const rope=[[68,338],[105,359],[134,370],[169,380],[204,394],[251,410],[284,419],[326,431]];
function caveForeground(ctx,p,terrain){
 if(!terrain?._sceneImage||p.x<25*W||p.x>393*W||p.y<325*H||p.y>492*H)return;
 lanternLayer(ctx,p,c=>{
  c.scale(W,H);c.beginPath();
  if(p.y<449*H)polygon(c,post);
  for(let i=1;i<rope.length;i++){
   const [x,y]=rope[i],a=rope[i-1];
   polygon(c,[[a[0],a[1]-2],[x,y-2],[x,y+2],[a[0],a[1]+2]]);
   if(i<rope.length-1)c.rect(x-2.6,y-6,5.2,32)
  }
  c.clip();c.drawImage(terrain,0,0,900,584);return true
 })
}
// Only the upright stone and the painted sign cross walkable ground.
// Replay the source pixels when boots pass behind their solid bases.
const villageLayers=[
 [665,791,151,[[671,116],[684,104],[684,93],[696,87],[705,90],[705,58],
  [710,46],[723,39],[737,42],[749,54],[750,90],[761,85],[774,93],
  [774,109],[787,116],[787,133],[748,154],[697,138],[682,131]]],
 [357,404,287,[[370,287],[370,263],[358,252],[361,244],[371,248],[371,235],
  [378,231],[383,242],[382,250],[397,250],[404,256],[399,263],[404,268],
  [399,274],[380,267],[379,287]]]
];
function villageForeground(ctx,p,terrain){
 if(!terrain?._sceneImage)return;
 for(const [left,right,base,shape] of villageLayers){
  if(p.y>=base*H||p.x<(left-32)*W||p.x>(right+32)*W)continue;
  ctx.save();ctx.beginPath();ctx.scale(W,H);polygon(ctx,shape);ctx.clip();
  ctx.drawImage(terrain,0,0,900,584);ctx.restore()
 }
}
window.VeilwardContact={paint,advance,buildingPass,caveForeground,villageForeground};
})();
