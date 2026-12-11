/* Source-anchored ground paintings and bridge art for Thawline and Greenwood. */
(function(){
"use strict";

const ATLAS="./assets/veilward_woodland_journey.webp?v=1";
const PANEL_WIDTH=704,PANEL_HEIGHT=544;
const SHELF_WIDTH=250,SHELF_HEIGHT=148;
const SPAN=[1080,1088,880,196];
const STONES=[1980,1088,132,90];
let atlas=null,loading=null;

function load(){
 if(!loading)loading=new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>{
   if(image.naturalWidth===2112&&image.naturalHeight===1284)atlas=image;
   resolve(!!atlas)
  };
  image.onerror=()=>resolve(false);
  image.src=ATLAS
 }).catch(()=>false);
 return loading
}

function visible(x,y,pad,b){
 return x+pad>=b[0]&&x-pad<=b[2]&&y+pad>=b[1]&&y-pad<=b[3]
}

function station(route,position){
 const distance=Math.max(0,Math.min(route.total,position));
 const [a,b,prior,length]=route.parts.find(([, , prior,length])=>prior+length>=distance);
 const t=(distance-prior)/length,dx=(b[0]-a[0])/length,dy=(b[1]-a[1])/length;
 return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,nx:-dy,ny:dx,angle:Math.atan2(dy,dx)}
}

function stamp(ctx,cell,x,y,w,h,angle=0,flip=false){
 ctx.save();ctx.translate(x,y);
 if(angle)ctx.rotate(angle);
 if(flip)ctx.scale(-1,1);
 ctx.drawImage(atlas,...cell,-w*.5,-h*.5,w,h);
 ctx.restore()
}

function create(geometry,footprint){
 if(!atlas||!geometry||!footprint)return null;
 const unit=geometry.model.worldDesign.worldUnitScale;
 const nodes=new Map(geometry.model.nodes.map(n=>[n.id,n.point.map(p=>p*unit)]));
 const paths=new Map(geometry.roads.map(r=>[r.id,r]));
 const gate=paths.get("thaw_upper--greenwood_gate");
 const hearth=paths.get("greenwood_gate--greenwood_hearth");
 const south=paths.get("greenwood_south--greenwood_hearth");
 const steps=paths.get("falls_e--falls_overlook");
 const overlook=paths.get("falls_overlook--greenwood_south");
 const bridge=paths.get("falls_w--falls_e");
 if(!gate||!hearth||!south||!steps||!overlook||!bridge)return null;

 const plans=[];
 function panel(cell,anchor,dx,dy,width,height){
  plans.push({cell,x:anchor.x+dx,y:anchor.y+dy,width,height})
 }
 function place(id){const [x,y]=nodes.get(id);return {x,y}}
 panel(4,place("thaw_upper"),66,44,3430,2630);
 panel(0,station(gate,gate.total*.83),60,38,4300,2650);
 panel(1,place("greenwood_hearth"),-55,80,2810,2340);
 panel(2,station(south,south.total*.53),41,-38,3540,2670);
 panel(5,place("falls_e"),-22,2,2840,2380);
 panel(3,place("falls_overlook"),25,14,2830,2140);

 const verges=[];
 function dry(x,y,clearance){
  return footprint.onLand(x,y)&&!geometry.waterFootprintAt(x,y,18)&&
   !geometry.obstacle(x,y,17)&&!footprint.blocked(x,y,14)&&
   !geometry.nearRoad(x,y,undefined,clearance)
 }
 function verge(route,fraction,side,offset,cell,width){
  const p=station(route,route.total*fraction),x=p.x+p.nx*side*offset,y=p.y+p.ny*side*offset;
  // Check both contact ends. The material can frame the trail while the
  // stone or fern's ground footprint stays wholly on the original verge.
  if(![-.31,0,.31].every(f=>dry(x+p.ny*f*width,y-p.nx*f*width,30)))return;
  verges.push({x,y,cell,width,angle:Math.sin(fraction*37)*.30,flip:side<0});
 }

 for(const [route,spots] of [
  [gate,[[.34,1,278,3,380],[.46,-1,279,0,450],[.64,-1,311,2,385],[.89,1,245,2,417]]],
  [hearth,[[.19,1,241,0,460],[.34,1,329,3,350],[.46,-1,235,2,390],
   [.60,1,296,3,390],[.74,-1,278,1,440],[.87,1,277,2,378]]],
  [south,[[.12,1,258,0,412],[.21,1,259,2,375],[.37,-1,263,1,429],
   [.47,1,316,3,400],[.56,1,282,0,446],[.67,-1,295,3,348],[.81,-1,283,2,455]]],
  [overlook,[[.16,1,299,0,486],[.30,-1,304,2,440],[.43,1,288,1,520],
   [.58,-1,287,2,426],[.76,-1,293,0,475],[.88,1,258,3,368]]],
  [steps,[[.22,1,274,2,427],[.41,-1,248,3,353],[.59,1,242,0,482],[.82,-1,241,1,392]]]
 ])for(const spot of spots)verge(route,...spot);

 const water=geometry.waterways.find(w=>w.id===bridge.waterway);
 const samples=Math.ceil(bridge.total/18);
 const exposed=Array.from({length:samples+1},(_,i)=>bridge.total*i/samples).filter(distance=>{
  const {x,y}=station(bridge,distance);
  return geometry.waterFootprintAt(x,y)?.id===bridge.waterway
 });
 if(!exposed.length)return null;
 const falls=station(bridge,(exposed[0]+exposed.at(-1))*.5);
 const shelves=[];
 for(let i=1;i<(water?.line.length||0);i++){
  const a=water.line[i-1],b=water.line[i];
  const local=window.VeilwardGeometry.closest(falls.x,falls.y,a,b);
  if(local.d>330)continue;
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/length,ty=(b[1]-a[1])/length;
  for(const [step,side,cell,size] of [[-685,-1,1,382],[-458,-1,0,410],[-353,1,2,370],
    [-254,-1,1,405],[282,1,1,410],[531,1,0,459],[630,-1,1,473],[849,1,3,370]]){
   const along=length*local.t+step;
   if(along<90||along>length-90)continue;
   const dryInset=water.halfWidth+103;
   const x=a[0]+tx*along-ty*side*dryInset,y=a[1]+ty*along+tx*side*dryInset;
   if(!dry(x,y,108))continue;
   shelves.push({x,y,cell,width:size,angle:side*.35,flip:side<0});
  }
 }

 const shelfArt=verges.concat(shelves);
 function paintGround(ctx,bounds){
  for(const {cell,x,y,width,height} of plans){
   if(!visible(x,y,Math.max(width,height)*.5,bounds))continue;
   stamp(ctx,[(cell%3)*PANEL_WIDTH,Math.floor(cell/3)*PANEL_HEIGHT,PANEL_WIDTH,PANEL_HEIGHT],
    x,y,width,height)
  }
 }
 function paintVerges(ctx,bounds){
  for(const {x,y,width,cell,angle,flip} of shelfArt){
   if(!visible(x,y,width*.75,bounds))continue;
   stamp(ctx,[cell*SHELF_WIDTH,1088,SHELF_WIDTH,SHELF_HEIGHT],x,y,width,
    width*SHELF_HEIGHT/SHELF_WIDTH,angle,flip)
  }
 }
 function bridgeDeck(ctx,route,span,bounds){
  const midpoint=station(route,(span.start+span.end)*.5),width=span.end-span.start;
  if(!visible(midpoint.x,midpoint.y,width*.63,bounds))return;
  stamp(ctx,SPAN,midpoint.x,midpoint.y,width,route.halfWidth*1.91,midpoint.angle)
 }
 function bridgeApron(ctx,route,edge,direction,bounds){
  for(const [distance,side,width] of [[69,-4,235],[157,24,181],[242,-17,142],[428,13,155]]){
   const p=station(route,edge+direction*distance);
   if(!visible(p.x,p.y,width,bounds))continue;
   const x=p.x+p.nx*side,y=p.y+p.ny*side;
   ctx.save();ctx.globalAlpha=distance<155?.87:.56;
   stamp(ctx,STONES,x,y,width,Math.min(route.halfWidth*1.4,width*.58),p.angle+direction*distance*.0007,direction>0);
   ctx.restore()
  }
 }

 const trails=new Set([gate,hearth,south,overlook,paths.get("greenwood_south--greenwood_gate")]);
 return {paintGround,paintVerges,bridgeDeck,bridgeApron,
  treatsTrail:route=>trails.has(route),treatsBridge:route=>route===bridge,
  vergeCount:verges.length,shelfCount:shelves.length}
}

window.VeilwardWoodlandArt={load,create,get ready(){return !!atlas}};
})();
