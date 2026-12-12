/* One winter landscape from the village forecourt to the Frostbridge banks.
 * The ground, treads and low shelves stay in world space. Trees use the same
 * trunk contact in the cached scenery and in front of the player.
 */
(function(){
"use strict";

const ATLAS="./assets/veilward_hollowreach_landscape.webp?v=4";
const BRIDGE_DECK="./assets/veilward_frostbridge_timber.webp?v=1";
const FROSTBRIDGE_CROSSING="./assets/veilward_frostbridge_native_crossing.webp?v=2";
const FROSTBRIDGE_CROSSING_SIZE=[1696,1664];
const FROSTBRIDGE_CELLS=[[12, 12, 1672, 468], [12, 492, 1672, 124], [12, 628, 1672, 133], [12, 773, 795, 351], [819, 773, 795, 338]];
const FROSTBRIDGE_ICE_SHELVES=[[12, 1136, 1629, 266], [12, 1414, 1672, 238]];
const NORTHWATCH_DECK="./assets/veilward_northwatch_span_masonry.webp?v=1";
const PANEL_WIDTH=704,PANEL_HEIGHT=544;
const TREE_WIDTH=156,TREE_HEIGHT=256;
const VERGE_WIDTH=220,VERGE_HEIGHT=104;
const TREAD_WIDTH=240,TREAD_HEIGHT=76;
const FROST_LIGHT=[980,800,104,214],DECK_POST=[1090,800,104,214];
const COPING=[1210,800,226,76],COBBLES=[1440,800,248,82];
const WINTER_TREE_FEET=[[75,245],[75,244],[80,244],[80,243],[79,246]];
const winterRoads=new Set(["village--joren","village--bridge_w","bridge_w--bridge_e"]);
// Deliberate visual bends between the square, wind-scoured middle and
// shelter on the east ridge. The dimensions describe wear inside one road.
const eastLane=[
 [0,0,.9],[.11,-.48,.65],[.24,.64,.94],[.37,.32,.49],
 [.48,-.62,.89],[.61,-.14,.57],[.73,.64,1.06],[.87,-.58,.72],[1,0,.94]
];
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
let atlas=null,bridgeDeck=null,northwatchDeck=null,frostbridgeCrossing=null,loading=null;

function loadPainting(url,width,height){
 return new Promise(resolve=>{
  const image=new Image();
  image.decoding="async";
  image.onload=()=>resolve(image.naturalWidth===width&&image.naturalHeight===height?image:null);
  image.onerror=()=>resolve(null);
  image.src=url
 }).catch(()=>null)
}
function load(){
 if(!loading)loading=Promise.all([loadPainting(ATLAS,2112,2176),loadPainting(BRIDGE_DECK,1672,337),
  loadPainting(NORTHWATCH_DECK,1672,462),loadPainting(FROSTBRIDGE_CROSSING,...FROSTBRIDGE_CROSSING_SIZE)])
  .then(([winter,timber,masonry,crossing])=>{
    atlas=winter;bridgeDeck=timber;northwatchDeck=masonry;frostbridgeCrossing=crossing;return !!atlas
  });
 return loading
}

function stamp(ctx,cell,x,y,width,height,pivotX=.5,pivotY=1,flip=false){
 ctx.save();
 ctx.translate(x,y);
 if(flip)ctx.scale(-1,1);
 ctx.drawImage(atlas,...cell,-width*pivotX,-height*pivotY,width,height);
 ctx.restore()
}

function treeDimensions(o,scale=1){
 const variant=Math.abs(Math.floor(o.x/29)+Math.floor(o.y/43))%WINTER_TREE_FEET.length;
 const height=clamp(o.radius*(variant===1?4.65:4.0)*scale,175,560);
 return {variant,height,width:height*TREE_WIDTH/TREE_HEIGHT,flip:(o.variant??0)>.5}
}

function paintWinterTree(ctx,o,scale=1){
 const {variant,height,width,flip}=treeDimensions(o,scale);
 const [footX,footY]=WINTER_TREE_FEET[variant];
 stamp(ctx,[variant*TREE_WIDTH,544,TREE_WIDTH,TREE_HEIGHT],o.x,o.y,width,height,
  footX/TREE_WIDTH,footY/TREE_HEIGHT,flip)
}

function paintBridgePost(ctx,x,y,width,deck=false,flip=false){
 const cell=deck?DECK_POST:FROST_LIGHT;
 stamp(ctx,cell,x,y,width,width*cell[3]/cell[2],deck?.36:.42,.97,flip)
}

function paintTreeContact(ctx,o,scale=1){
 if(typeof ctx.createRadialGradient!=="function")return;
 // A broad shadow falls away from the shaded trunk, with a second, tight
 // contact at the actual root rather than the middle of the canopy.
 const radius=o.radius;
 for(const [x,y,w,h,opacity] of [
  [o.x+radius*(.46+(scale-1)*1.4),o.y+radius*.12,radius*1.4*scale,radius*.47*scale,.25],
  [o.x,o.y-1,radius*.57,radius*.23,.38]
 ]){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  const shade=ctx.createRadialGradient(0,0,.10,0,0,1);
  shade.addColorStop(0,"rgba(34,47,76,"+opacity+")");
  shade.addColorStop(1,"rgba(54,71,105,0)");
  ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
}

function onRoad(road,distance){
 const [a,b,prior,length]=road.parts.find(([, , prior,length])=>distance<=prior+length);
 const t=(distance-prior)/length,nx=(a[1]-b[1])/length,ny=(b[0]-a[0])/length;
 return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,nx,ny}
}

function visible(x,y,pad,bounds){
 return x+pad>=bounds[0]&&x-pad<=bounds[2]&&y+pad>=bounds[1]&&y-pad<=bounds[3]
}

function create(geometry,footprint){
 if(!atlas||!geometry||!footprint)return null;
 const road=geometry.roads.find(e=>e.id==="village--bridge_w");
 const bridge=geometry.roads.find(e=>e.crossing==="frostbridge_main");
 if(!road||!bridge)return null;
 let bankDistance=0,exitBank=0;
 for(let at=0;at<bridge.total;at+=24){
  const {x,y}=onRoad(bridge,at);
  if(geometry.waterFootprintAt(x,y,bridge.halfWidth+38)?.id===bridge.waterway){bankDistance=at;break}
 }
 for(let at=bridge.total;at>bankDistance;at-=24){
  const {x,y}=onRoad(bridge,at);
  if(geometry.waterFootprintAt(x,y,bridge.halfWidth+38)?.id===bridge.waterway){exitBank=at;break}
 }
 if(!bankDistance||!exitBank)return null;
 const village=onRoad(road,0),landing=onRoad(bridge,bankDistance*.48);
 const west=onRoad(bridge,Math.max(0,bankDistance-220)),east=onRoad(bridge,Math.min(bridge.total,exitBank+320));
 const scenes=[
  [village.x+34,village.y+35,3330,2670,0,0],
  [landing.x+85,landing.y+6,3580,2840,2*PANEL_WIDTH,0],
  [west.x,west.y+37,1820,2310,0,1088],
  [east.x,east.y-52,2250,2410,PANEL_WIDTH,1088]
 ];
 for(const [i,at,dx,dy,width,height] of [
  [0,.245,8,12,2720,2080],
  [1,.485,60,-36,2780,2220],
  [2,.735,4,30,2840,2110]
 ]){
  const p=onRoad(road,road.total*at);
  scenes.push([p.x+dx,p.y+dy,width,height,i*PANEL_WIDTH,1632])
 }
 const verges=[];
 function addVerge(route,distance,side,gap,cell,width){
  const p=onRoad(route,distance),x=p.x+p.nx*side*gap,y=p.y+p.ny*side*gap;
  const along=[-p.ny*.37*width,p.nx*.37*width];
  if(![-1,0,1].every(sign=>{
   const px=x+along[0]*sign,py=y+along[1]*sign;
   return footprint.onLand(px,py)&&!geometry.waterFootprintAt(px,py,22)&&
    !geometry.obstacle(px,py,24)&&!geometry.nearRoad(px,py,undefined,26)&&!footprint.blocked(px,py,18)
  }))return;
  verges.push({x,y,cell,width,flip:side<0});
 }
 // The larger shapes frame alternating sides of the actual east lane. Each
 // shelf has several ground contacts verified clear of the physical path.
 for(const [distance,side,gap,cell,width] of [
  [480,-1,290,0,470],[645,-1,331,3,268],[1070,1,272,1,448],
  [1210,1,398,0,340],[1370,1,337,3,320],[1680,-1,228,3,343],
  [2190,-1,275,1,450],[2330,-1,361,0,368],[2580,-1,260,3,350],
  [2930,1,339,0,510],[3220,1,325,3,460],[3730,-1,221,3,377],
  [4010,-1,265,1,490],[4190,-1,377,3,410],[4480,-1,356,2,586],
  [5000,1,330,0,510],[5130,1,466,3,477],[5420,1,257,3,359]
 ])if(distance<road.total)addVerge(road,distance,side,gap,cell,width);
 for(const [fraction,side,gap,cell,width] of [
  [.18,1,326,1,440],[.29,-1,295,0,450],[.48,1,260,3,340],
  [.60,1,357,0,470],[.73,-1,250,2,440],[.91,-1,238,2,435],[.92,1,282,1,480]
 ])addVerge(bridge,bankDistance*fraction,side,gap,cell,width);

 const shores=[];
 const water=geometry.waterways.find(w=>w.id===bridge.waterway);
 const midpoint=onRoad(bridge,(bankDistance+exitBank)*.5);
 const mainBank=[];
 const line=water?.line??[];
 let nearestVertex=0;
 for(let i=1;i<line.length;i++){
  const [bestX,bestY]=line[nearestVertex],[x,y]=line[i];
  if(Math.hypot(x-midpoint.x,y-midpoint.y)<Math.hypot(bestX-midpoint.x,bestY-midpoint.y))nearestVertex=i
 }
 const vertex=line[nearestVertex];
 if(vertex&&nearestVertex>0&&nearestVertex<line.length-1){
  for(const [direction,width,position] of [[-1,850,350],[1,1030,420]]){
   const other=line[nearestVertex+direction],length=Math.hypot(other[0]-vertex[0],other[1]-vertex[1]);
   if(length<width||!frostbridgeCrossing)continue;
   const dx=(other[0]-vertex[0])*direction/length,dy=(other[1]-vertex[1])*direction/length;
   for(const side of [-1,1]){
    const nx=-dy*side,ny=dx*side;
    const x=vertex[0]+dx*position*direction+nx*water.halfWidth;
    const y=vertex[1]+dy*position*direction+ny*water.halfWidth;
    if(geometry.waterFootprintAt(x-nx*24,y-ny*24)?.id!==water.id||geometry.waterFootprintAt(x+nx*24,y+ny*24))continue;
    mainBank.push({x,y,angle:Math.atan2(dy,dx),side,cell:side===1?1:0,width,height:direction<0?126:139})
   }
  }
 }
 function paintFrostbridgeShore(ctx,bounds){
  let drawn=0;
  for(const {x,y,width,height,angle,side,cell} of mainBank){
   if(!visible(x,y,width*.58,bounds))continue;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(1,-side);ctx.imageSmoothingEnabled=true;
   ctx.globalAlpha=.88;
   ctx.drawImage(frostbridgeCrossing,...FROSTBRIDGE_ICE_SHELVES[cell],-width*.5,-height*.60,width,height);
   ctx.restore();drawn++
  }
  return drawn
 }

 for(let i=1;i<(water?.line.length||0);i++){
  const a=water.line[i-1],b=water.line[i];
  const nearest=window.VeilwardGeometry.closest(midpoint.x,midpoint.y,a,b);
  if(nearest.d>360)continue;
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/length,ty=(b[1]-a[1])/length;
  for(const [step,side,cell,width] of [
   [-889,1,0,390],[-590,1,2,415],[-358,-1,1,325],[-320,1,2,365],
   [278,1,2,385],[321,-1,2,356],[555,-1,0,424],[635,1,1,355],[862,-1,2,425]
  ]){
   const distance=nearest.t*length+step;
   if(distance<115||distance>length-115)continue;
   const x=a[0]+tx*distance-ty*side*(water.halfWidth+82);
   const y=a[1]+ty*distance+tx*side*(water.halfWidth+82);
   if(!footprint.onLand(x,y)||geometry.waterFootprintAt(x,y,37)||
      geometry.nearRoad(x,y,undefined,119)||geometry.obstacle(x,y,38))continue;
   shores.push({x,y,cell,width:width*.88,angle:side*.39,flip:side<0})
  }
 }
 const terrainEdges=verges.concat(shores);

 function paintGround(ctx,bounds){
  for(const [x,y,width,height,sx,sy] of scenes){
   if(!visible(x,y,Math.max(width,height)*.5,bounds))continue;
   stamp(ctx,[sx,sy,PANEL_WIDTH,PANEL_HEIGHT],x,y,width,height,.5,.5)
  }
 }
 function paintVerges(ctx,bounds){
  for(const {x,y,cell,width,angle=0,flip} of terrainEdges){
   if(!visible(x,y,width,bounds))continue;
   const size=width*.84;
   // Cool, soft contact at the base of the stone picks up the same ground
   // color as the drift, without a second visible outline around the sprite.
   paintTreeContact(ctx,{x,y:y+size*.08,radius:size*.32});
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   stamp(ctx,[780+cell*VERGE_WIDTH,544,VERGE_WIDTH,VERGE_HEIGHT],0,0,size,
    size*VERGE_HEIGHT/VERGE_WIDTH,.5,.75,flip);ctx.restore()
  }
 }
 function paintWear(ctx,samples,bounds,offset=0){
  if(typeof ctx.rotate!=="function")return;
  for(let i=0;i<samples.length;i++){
   const o=samples[i],index=offset+i;
   if(!visible(o.x,o.y,155,bounds))continue;
   const width=o.wearWidth;
   if(width<18)continue;
   const variation=.5+.5*Math.sin(index*2.398+1.7);
   const cell=(index*7+1)%4;
   ctx.save();ctx.translate(o.x,o.y);ctx.rotate(Math.atan2(-o.nx,o.ny));
   ctx.globalAlpha=Math.min(.83,(.50+variation*.24)*(o.wearStrength??1));
   stamp(ctx,[cell*TREAD_WIDTH,800,TREAD_WIDTH,TREAD_HEIGHT],0,0,
    124+variation*124,Math.min(width,70+variation*42),.5,.5,variation<.3);
   ctx.restore()
  }
 }
 function paintCoping(ctx,route,from,to,offset,bounds,bankAt=(from+to)*.5){
  const side=Math.sign(offset);
  for(let i=0,at=from+42;at<to-26;i++,at+=122+Math.abs(Math.sin(i*2.43+side))*54){
   const p=onRoad(route,at),x=p.x+p.nx*offset,y=p.y+p.ny*offset;
   if(!visible(x,y,98,bounds))continue;
   const width=104+Math.abs(Math.sin(i*1.8+side))*52;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(-p.nx,p.ny));
   const atBank=clamp(1-Math.abs(at-bankAt)/840,0,1);
   ctx.globalAlpha=.38+.35*atBank+(i%3)*.06;
   stamp(ctx,COPING,0,0,width,width*.26,.5,.55,side<0);ctx.restore()
  }
 }
 function paintAbutment(ctx,route,from,direction,bounds){
  // The cobbles are half buried in the landing. Smaller broken patches
  // lead away from each squared timber end into the packed-snow approach.
  const p=onRoad(route,from);
  if(!visible(p.x,p.y,290,bounds))return;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(-p.nx,p.ny)+direction*.05);
  if(frostbridgeCrossing&&route.crossing==="frostbridge_main"){
   const cell=FROSTBRIDGE_CELLS[direction<0?3:4],length=270,width=route.halfWidth*2.12;
   ctx.imageSmoothingEnabled=true;
   ctx.drawImage(frostbridgeCrossing,...cell,direction*82-length*.5,-width*.5,length,width);
   ctx.restore();return
  }
  stamp(ctx,COBBLES,direction*36,0,162,route.halfWidth*1.96,.5,.5,direction<0);
  ctx.globalAlpha=.83;
  stamp(ctx,COBBLES,direction*93,-6,204,route.halfWidth*1.57,.5,.5,direction<0);
  ctx.globalAlpha=.63;
  stamp(ctx,COBBLES,direction*155,19,141,route.halfWidth*.82,.5,.5,direction>0);
  ctx.restore()
 }
 function paintDeck(ctx,a,b,width,northwatch=false){
  const native=!northwatch&&frostbridgeCrossing;
  const painting=northwatch?northwatchDeck:(native||bridgeDeck);
  if(!painting)return false;
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  if(!length)return false;
  ctx.save();ctx.translate(...a);ctx.rotate(Math.atan2(dy,dx));ctx.imageSmoothingEnabled=true;
  if(native)ctx.drawImage(painting,...FROSTBRIDGE_CELLS[0],0,-width*.5,length,width);
  else ctx.drawImage(painting,0,-width*.5,length,width);
  ctx.restore();return true
 }
 function paintFrostbridgeRail(ctx,line,south){
  if(!frostbridgeCrossing||line.length!==2)return false;
  const [a,b]=line,dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  if(!length)return false;
  const height=68;
  ctx.save();ctx.translate(...a);ctx.rotate(Math.atan2(dy,dx));ctx.imageSmoothingEnabled=true;
  ctx.drawImage(frostbridgeCrossing,...FROSTBRIDGE_CELLS[south?2:1],-5,-height+9,length+10,height);
  ctx.restore();return true
 }
 function laneProfile(edge,distance){
  if(edge!==road)return null;
  const t=clamp(distance/road.total,0,1);
  const upper=Math.max(1,eastLane.findIndex(([at])=>at>=t));
  const [a,driftA,wearA]=eastLane[upper-1],[b,driftB,wearB]=eastLane[upper];
  const linear=clamp((t-a)/(b-a),0,1),ease=linear*linear*(3-2*linear);
  return {drift:driftA+(driftB-driftA)*ease,wear:wearA+(wearB-wearA)*ease}
 }
 function canopyScale(o){
  const [a,b]=road.path;
  const at=window.VeilwardGeometry.closest(o.x,o.y,a,b);
  // Existing trunks shelter this side of the ridge. Keep the square and
  // the bridge approach in their existing scale so each has its own shape.
  if(at.t<.31||at.t>.86||at.d>520)return 1;
  const sunward=(b[0]-a[0])*(o.y-a[1])-(b[1]-a[1])*(o.x-a[0])>0;
  return sunward?1.52:1.27
 }
 return {paintGround,paintVerges,paintWear,laneProfile,canopyScale,vergeCount:verges.length,shoreCount:shores.length,
  paintCoping,paintAbutment,paintDeck,paintFrostbridgeRail,paintFrostbridgeShore,frostbridgeCrossingReady:!!frostbridgeCrossing,northwatchDeckReady:!!northwatchDeck,treatsRoad:route=>winterRoads.has(route.id)}
}

window.VeilwardHollowreachArt={load,create,treeDimensions,paintWinterTree,paintTreeContact,paintBridgePost,
 get ready(){return !!atlas},get bridgeDeckReady(){return !!bridgeDeck},get frostbridgeCrossingReady(){return !!frostbridgeCrossing},get northwatchDeckReady(){return !!northwatchDeck}};
})();
