/* Source-anchored ground paintings and bridge art for Thawline and Greenwood. */
(function(){
"use strict";

const ATLAS="./assets/veilward_woodland_journey.webp?v=3";
const ROUTE_FLOOR="./assets/veilward_greenwood_route_floor.webp?v=3";
const FALLS_FLIGHTS="./assets/veilward_falls_native_flights.webp?v=1";
const FALLS_FLIGHT_WIDTH=720,FALLS_FLIGHT_HEIGHT=240;
const FALLS_MASONRY="./assets/veilward_falls_masonry.webp?v=1";
const MOSS_WEST_TIMBER="./assets/veilward_mossmere_west_timber.webp?v=1";
const MOSS_WEST_RAIL="./assets/veilward_mossmere_west_rail.webp?v=1";
const MOSS_WEST_SHORE="./assets/veilward_mossmere_west_shore.webp?v=1";
const MOSS_EAST_STONE="./assets/veilward_mossmere_causeway_stone.webp?v=2";
const MOSS_EAST_SHORE="./assets/veilward_mossmere_causeway_shore.webp?v=2";
const MOSS_SOUTH_SHORE="./assets/veilward_mossmere_south_shore.webp?v=1";
const MOSS_DECK_WIDTH=2000,MOSS_DECK_HEIGHT=240;
const MOSS_CAUSEWAY_WIDTH=1480,MOSS_CAUSEWAY_HEIGHT=180;
const MOSS_CAUSEWAY_STATIONS=[0,.173,.371,.608,.808,1];
const MOSS_POST_WIDTH=128,MOSS_POST_HEIGHT=210,MOSS_ROPE_WIDTH=640,MOSS_ROPE_HEIGHT=70;
const MOSS_SHORE_WIDTH=512,MOSS_SHORE_HEIGHT=160;
const PANEL_WIDTH=704,PANEL_HEIGHT=544;
const FLOOR_WIDTH=1672,FLOOR_HEIGHT=941,FLOOR_COLUMNS=2,FLOOR_ROWS=3;
const SHELF_WIDTH=250,SHELF_HEIGHT=148;
const SPAN=[1080,1088,880,196];
const STONES=[1980,1088,132,90];
const TERRACE=[1370,1828,430,150];
let atlas=null,routeFloor=null,fallsMasonry=null,fallsFlights=null,mossmereWestTimber=null,mossmereWestRail=null,mossmereWestShore=null;
let mossmereEastStone=null,mossmereEastShore=null,mossmereSouthShore=null,loading=null;

function loadImage(url,width,height){
 return new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>resolve(image.naturalWidth===width&&image.naturalHeight===height?image:null);
  image.onerror=()=>resolve(null);
  image.src=url
 }).catch(()=>null)
}

function load(){
 if(!loading)loading=Promise.all([
  loadImage(ATLAS,2112,1978),loadImage(ROUTE_FLOOR,FLOOR_WIDTH*FLOOR_COLUMNS,FLOOR_HEIGHT*FLOOR_ROWS),
  loadImage(FALLS_MASONRY,1672,310),loadImage(MOSS_WEST_TIMBER,MOSS_DECK_WIDTH,MOSS_DECK_HEIGHT*2),
  loadImage(MOSS_WEST_RAIL,MOSS_ROPE_WIDTH*2,MOSS_POST_HEIGHT+MOSS_ROPE_HEIGHT),
  loadImage(MOSS_WEST_SHORE,MOSS_SHORE_WIDTH*3,MOSS_SHORE_HEIGHT),
  loadImage(MOSS_EAST_STONE,MOSS_CAUSEWAY_WIDTH,MOSS_CAUSEWAY_HEIGHT*5),
  loadImage(MOSS_EAST_SHORE,MOSS_SHORE_WIDTH*3,MOSS_SHORE_HEIGHT*2),
  loadImage(MOSS_SOUTH_SHORE,MOSS_SHORE_WIDTH*3,MOSS_SHORE_HEIGHT*2),
  loadImage(FALLS_FLIGHTS,FALLS_FLIGHT_WIDTH,FALLS_FLIGHT_HEIGHT*5)
 ]).then(([scenery,floor,masonry,westTimber,westRail,westShore,eastStone,eastShore,southShore,flights])=>{
  atlas=scenery;
  fallsMasonry=masonry;fallsFlights=flights;
  mossmereWestTimber=westTimber;
  mossmereWestRail=westRail;
  mossmereWestShore=westShore;mossmereEastStone=eastStone;mossmereEastShore=eastShore;mossmereSouthShore=southShore;
  if(floor){
   routeFloor=Array.from({length:FLOOR_COLUMNS*FLOOR_ROWS},(_,i)=>({image:floor,
    source:[i%FLOOR_COLUMNS*FLOOR_WIDTH,Math.floor(i/FLOOR_COLUMNS)*FLOOR_HEIGHT,FLOOR_WIDTH,FLOOR_HEIGHT]}));
  }
  return !!atlas
 });
 return loading
}

function visible(x,y,pad,b){
 return x+pad>=b[0]&&x-pad<=b[2]&&y+pad>=b[1]&&y-pad<=b[3]
}

// Sample the six original full-resolution floor paintings once. Keeping the
// soft edge in the brush avoids hard strips and per-frame compositing work.
const loamBrushes=new Map();
function floorBrush(cell,variant){
 if(!routeFloor||typeof document==="undefined")return null;
 const key=cell*4+variant;
 if(loamBrushes.has(key))return loamBrushes.get(key);
 const brush=document.createElement("canvas");
 brush.width=192;brush.height=112;
 const c=brush.getContext("2d",{willReadFrequently:true});
 if(!c?.createRadialGradient||!c.getImageData||!c.putImageData)return null;
 const {image,source:[left,top]}=routeFloor[cell];
 const sx=left+250+variant%2*575,sy=top+158+(variant>>1)*306;
 c.drawImage(image,sx,sy,236,138,0,0,192,112);
 // Break up the edge with grit from the painting, keeping patches of
 // underlying stone and leaves visible even in the middle of the tread.
 const grain=c.getImageData(0,0,192,112),pixels=grain.data;
 for(let y=0;y<112;y++)for(let x=0;x<192;x++){
  const i=(y*192+x)*4;
  const near=pixels[(y*192+Math.max(0,x-4))*4+1];
  const grit=pixels[i+1]-near;
  const furrow=Math.abs(y-52-8*Math.sin(.04*x+variant));
  pixels[i+3]=Math.max(35,Math.min(255,187+grit*3-(furrow<11?35:0)));
 }
 c.putImageData(grain,0,0);
 c.globalCompositeOperation="destination-in";
 c.translate(96,56);c.scale(96,56);
 const edge=c.createRadialGradient(variant%2?.13:-.14,.06,0,0,0,1);
 edge.addColorStop(0,"#fff");edge.addColorStop(.40,"rgba(255,255,255,.89)");
 edge.addColorStop(.75,"rgba(255,255,255,.35)");edge.addColorStop(1,"rgba(255,255,255,0)");
 c.fillStyle=edge;c.fillRect(-1,-1,2,2);
 loamBrushes.set(key,brush);
 return brush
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

function createMossmere(geometry,footprint){
 const lake=geometry.waterways.find(w=>w.id==="mossmere_lake");
 if(!lake?.island.length)return null;
 const isWater=(x,y)=>geometry.waterFootprintAt(x,y,0,w=>w===lake)===lake;
 const pockets=[],reeds=[],pads=[],shorePieces=[],wetSilt=[];
 const landings=[];
 const southNode=geometry.model.nodes.find(node=>node.id==="mossmere_s");
 const southBankLine=(southNode?.point[1]??Infinity)*geometry.model.worldDesign.worldUnitScale-1450;
 for(const [id,image] of [["mossmere_west_footbridge",mossmereWestShore],["mossmere_east_causeway",mossmereEastShore]]){
  if(!image)continue;
  const crossing=geometry.roads.find(road=>road.crossing===id);
  if(!crossing)continue;
  let first,last;
  for(let distance=0;distance<=crossing.total;distance+=20){
   const p=station(crossing,distance);
   if(isWater(p.x,p.y)){first??=p;last=p}
  }
  if(first)landings.push({...first,image},{...last,image})
 }
 for(const ring of [lake.polygon,lake.island])for(let side=0;side<ring.length;side++){
  const a=ring[side],b=ring[(side+1)%ring.length];
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const tx=(b[0]-a[0])/length,ty=(b[1]-a[1])/length;
  const sections=Math.max(2,Math.ceil(length/285));
  for(let i=0;i<sections;i++){
   const t=(i+.5)/sections,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
   const sign=isWater(x-ty*42,y+tx*42)?1:-1,nx=-ty*sign,ny=tx*sign;
   if(!isWater(x+nx*42,y+ny*42)||isWater(x-nx*42,y-ny*42))continue;
   const variation=.5+.5*Math.sin(i*1.63+side*4.19);
   const ripple=length/sections*(.87+.28*variation),reach=148+183*variation;
   const angle=Math.atan2(ty,tx);
   pockets.push({x:x+nx*56,y:y+ny*56,angle,ripple,reach,variation});
   const landing=landings.find(p=>Math.hypot(x-p.x,y-p.y)<975);
   if(landing){
    const east=landing.image===mossmereEastShore;
    wetSilt.push({x,y,angle,ripple,depth:58+variation*25});
    const narrow=east&&geometry.nearRoad(x,y,undefined,118);
    const width=Math.min(388,ripple*(narrow?.72:1.05+.15*variation));
    const clear=[-.41,0,.41].every(part=>{
     const px=x+tx*width*part,py=y+ty*width*part;
     return footprint.onLand(px-nx*50,py-ny*50)&&isWater(px+nx*32,py+ny*32)&&
      !isWater(px-nx*53,py-ny*53)&&!geometry.nearRoad(px,py,undefined,east?25:65)&&
      !geometry.obstacle(px-nx*34,py-ny*34,10)
    });
    if(clear){
     const cell=east?(i*3+side*2)%5:(i+side*2)%3;
     const outerWest=!east&&ring===lake.polygon?Math.hypot(x-landing.x,y-landing.y):0;
     shorePieces.push({x,y,angle,sign,width,height:width*(east?.43:.31),cell,image:landing.image,outerWest})
    }
   }else if(mossmereSouthShore&&ring===lake.polygon&&y>southBankLine){
    const width=ripple*(1.07+variation*.36),height=width*(.205+variation*.035);
    const clear=[-.40,0,.40].every(part=>{
     const px=x+tx*width*part,py=y+ty*width*part;
     const dryX=px-nx*51,dryY=py-ny*51;
     return footprint.onLand(dryX,dryY)&&!isWater(dryX,dryY)&&isWater(px+nx*36,py+ny*36)&&
      !geometry.nearRoad(px,py,undefined,62)&&!geometry.obstacle(dryX,dryY,12)
    });
    if(clear){
     const inset=(variation-.59)*44;
     wetSilt.push({x,y,angle,ripple,depth:42+variation*39,outer:true});
     shorePieces.push({x:x+nx*inset,y:y+ny*inset,angle,sign,width,height,
      cell:(i*5+side*3)%6,image:mossmereSouthShore})
    }
   }
   // Reeds sit behind the actual shoreline and are omitted at deck entries.
   // Lily pads stay entirely on the wet side with space around the crossings.
   const rx=x-nx*(68+variation*25),ry=y-ny*(68+variation*25);
   if((i+side)%3!==0&&[-.24,0,.24].every(offset=>{
    const px=rx+tx*ripple*offset,py=ry+ty*ripple*offset;
    return footprint.onLand(px,py)&&!geometry.waterFootprintAt(px,py,19)&&
     !geometry.nearRoad(px,py,undefined,72)&&!geometry.obstacle(px,py,25)&&!footprint.blocked(px,py,18)
   }))reeds.push({x:rx,y:ry,angle:Math.sin(i+side)*.30,width:157+variation*139,cell:(i+side)%4===1?1:0});
   const lx=x+nx*reach*.66,ly=y+ny*reach*.66;
   if((i+side)%4===1&&[-32,0,32].every(offset=>isWater(lx+tx*offset,ly+ty*offset))&&
      !geometry.nearRoad(lx,ly,undefined,164)){
    pads.push({x:lx,y:ly,angle:Math.sin(i+side)*.27,width:76+variation*73,cell:2});
   }
  }
 }
 function plant(ctx,o){
  stamp(ctx,[o.cell*SHELF_WIDTH,1828,SHELF_WIDTH,SHELF_HEIGHT],o.x,o.y,o.width,
   o.width*SHELF_HEIGHT/SHELF_WIDTH,o.angle)
 }
 function paintShallows(ctx,bounds){
  for(const p of pockets){
   if(!visible(p.x,p.y,Math.max(p.ripple,p.reach),bounds))continue;
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.scale(p.ripple,p.reach);
   const wash=ctx.createRadialGradient(0,0,.04,0,0,1);
   wash.addColorStop(0,`rgba(128,157,109,${.30+p.variation*.20})`);
   wash.addColorStop(.49,"rgba(130,160,133,.14)");
   wash.addColorStop(1,"rgba(110,155,143,0)");
   ctx.fillStyle=wash;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
 }
 function paintPads(ctx,bounds){
  for(const o of pads)if(visible(o.x,o.y,o.width,bounds))plant(ctx,o)
 }
 function paintReeds(ctx,bounds,nativeOuterBank=false){
  for(const {x,y,angle,ripple,depth,outer} of wetSilt){
   if(nativeOuterBank&&outer||!visible(x,y,ripple,bounds))continue;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(ripple*.75,depth);
   const silt=ctx.createRadialGradient(0,0,.05,0,0,1);
   silt.addColorStop(0,"rgba(49,57,39,.64)");
   silt.addColorStop(.48,"rgba(49,57,39,.35)");
   silt.addColorStop(1,"rgba(49,57,39,0)");
   ctx.fillStyle=silt;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  for(const {x,y,angle,sign,width,height,cell,image,outerWest} of shorePieces){
   if(nativeOuterBank&&image===mossmereSouthShore||!visible(x,y,width*.65,bounds))continue;
   const opacity=nativeOuterBank&&outerWest?1-Math.max(0,Math.min(1,(outerWest-250)/185)):1;
   if(!opacity)continue;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(1,sign);
   ctx.globalAlpha=opacity;
   ctx.imageSmoothingEnabled=true;
   if(image===mossmereEastShore){
    ctx.globalAlpha=.61;
    ctx.globalCompositeOperation="multiply"
   }
   ctx.drawImage(image,cell%3*MOSS_SHORE_WIDTH,Math.floor(cell/3)*MOSS_SHORE_HEIGHT,MOSS_SHORE_WIDTH,MOSS_SHORE_HEIGHT,
    -width*.5,-height*.5,width,height);
   ctx.restore()
  }
  for(const o of reeds)if(visible(o.x,o.y,o.width,bounds))plant(ctx,o)
 }
 return {paintShallows,paintPads,paintReeds,reedCount:reeds.length,padCount:pads.length,
  westShorePieces:shorePieces.filter(piece=>piece.image===mossmereWestShore).length,
  eastShorePieces:shorePieces.filter(piece=>piece.image===mossmereEastShore).length,
  southShorePieces:shorePieces.filter(piece=>piece.image===mossmereSouthShore).length}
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
 const mossmere=createMossmere(geometry,footprint);
 if(mossmere){
  panel(6,place("mossmere_w"),46,45,3370,2510);
  panel(7,place("island"),154,190,2790,2150);
  panel(8,place("mossmere_e"),-75,-29,3620,2690);
 }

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
 const floorPlans=plans.filter(({cell})=>cell<2).map(({cell,x,y})=>({
  cell,x:x-(cell===1?330:35),y:y+(cell===1?-28:0),width:2250,height:1290
 }));
 const hillside=station(steps,steps.total*.62),lookout=place("falls_overlook");
 const gateGrove=station(hearth,hearth.total*.18),hearthWood=station(hearth,hearth.total*.51);
 const fork=place("greenwood_south");
 floorPlans.push({cell:2,x:hillside.x-32,y:hillside.y+48,width:2170,height:1290},
  {cell:3,x:lookout.x+38,y:lookout.y+122,width:2050,height:1260},
  {cell:4,x:gateGrove.x,y:gateGrove.y+24,width:2230,height:1290},
  {cell:5,x:hearthWood.x-21,y:hearthWood.y+14,width:2210,height:1290},
  {cell:5,x:fork.x+105,y:fork.y+146,width:1830,height:1210});
 function paintGround(ctx,bounds,drawGroundPainting){
  for(const {cell,x,y,width,height} of plans){
   if(!visible(x,y,Math.max(width,height)*.5,bounds))continue;
   const sourceY=cell>=6?1284:Math.floor(cell/3)*PANEL_HEIGHT;
   ctx.save();
   if(routeFloor&&cell<2)ctx.globalAlpha=cell===0?.30:.24;
   if(routeFloor&&cell===3)ctx.globalAlpha=.30;
   stamp(ctx,[(cell%3)*PANEL_WIDTH,sourceY,PANEL_WIDTH,PANEL_HEIGHT],
    x,y,width,height)
   ctx.restore()
  }
  if(routeFloor){
   ctx.save();ctx.imageSmoothingEnabled=true;
   for(const {cell,x,y,width,height} of floorPlans){
    const left=x-width*.5,top=y-height*.5;
    if(left+width<bounds[0]||left>bounds[2]||top+height<bounds[1]||top>bounds[3])continue;
    drawGroundPainting(ctx,routeFloor[cell],left,top,width,height)
   }
   ctx.restore()
  }
 }
 function paintOverlook(ctx,bounds){
  const [x,y]=nodes.get("falls_overlook");
  if(visible(x,y,395,bounds))stamp(ctx,TERRACE,x+62,y+27,702,385,-.12);
 }
 function paintVerges(ctx,bounds,nativeOuterBank=false,forestLight){
  for(const {x,y,width,cell,angle,flip} of shelfArt){
   if(!visible(x,y,width*.75,bounds))continue;
   const size=cell===2?width*.57:width*.78;
   const bed=floorBrush(4,cell);
   if(bed)ctx.drawImage(bed,x-size*.69,y-size*.32,size*1.38,size*.77);
   if(forestLight?.weight(x,y)>.15){
    const {contactImage,pool,herbs}=window.VeilwardForestLight;
    const img=contactImage(atlas,cell*SHELF_WIDTH,1088,SHELF_WIDTH,SHELF_HEIGHT);
    const w=size*.86,h=w*SHELF_HEIGHT/SHELF_WIDTH;
    pool(ctx,x+w*.1,y+h*.18,w*.56,h*.46,"15,25,37",.69);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(flip?-1:1,1);
    ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-w*.5,-h*.5,w,h);
    herbs(ctx,w*.17,h*.23,w*.84,(cell+.5)/4,.86);ctx.restore();continue
   }
   stamp(ctx,[cell*SHELF_WIDTH,1088,SHELF_WIDTH,SHELF_HEIGHT],x,y,size,
    size*SHELF_HEIGHT/SHELF_WIDTH,angle,flip)
  }
  mossmere?.paintReeds(ctx,bounds,nativeOuterBank)
 }
 const climbFlights=[[.152,275,108,-7,-.025],[.311,345,112,6,.015],[.479,414,124,-3,-.03],
  [.638,350,114,8,.024],[.811,305,126,-4,-.01]];
 function paintAscentFlights(ctx,bounds){
  if(!fallsFlights)return false;
  for(const [cell,[at,length,width,offset,yaw]] of climbFlights.entries()){
   const p=station(steps,steps.total*at);
   const x=p.x+p.nx*offset,y=p.y+p.ny*offset;
   if(!visible(x,y,length*.62,bounds))continue;
   ctx.save();ctx.translate(x,y);ctx.rotate(p.angle+yaw);
   ctx.imageSmoothingEnabled=true;
   ctx.drawImage(fallsFlights,0,cell*FALLS_FLIGHT_HEIGHT,FALLS_FLIGHT_WIDTH,FALLS_FLIGHT_HEIGHT,
    -length*.5,-width*.5,length,width);
   ctx.restore()
  }
  return true
 }
 function bridgeDeck(ctx,route,span,bounds){
  const midpoint=station(route,(span.start+span.end)*.5),width=span.end-span.start;
  if(!visible(midpoint.x,midpoint.y,width*.63,bounds))return;
  const depth=route.halfWidth*1.91;
  if(!fallsMasonry){stamp(ctx,SPAN,midpoint.x,midpoint.y,width,depth,midpoint.angle);return}
  ctx.save();ctx.translate(midpoint.x,midpoint.y);ctx.rotate(midpoint.angle);
  const contact=ctx.createLinearGradient(0,depth*.30,0,depth*.63);
  contact.addColorStop(0,"rgba(25,36,41,.47)");
  contact.addColorStop(.55,"rgba(25,36,41,.38)");
  contact.addColorStop(1,"rgba(25,36,41,0)");
  ctx.fillStyle=contact;ctx.fillRect(-width*.48,depth*.30,width*.96,depth*.33);
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(fallsMasonry,-width*.5,-depth*.5,width,depth);
  ctx.restore()
 }
 function bridgeApron(ctx,route,edge,direction,bounds,marsh=false){
  if(mossmereEastStone&&route.crossing==="mossmere_east_causeway")return;
  for(const [distance,side,width] of [[69,-4,235],[157,24,181],[242,-17,142],[428,13,155]]){
   const p=station(route,edge+direction*distance);
   if(!visible(p.x,p.y,width,bounds))continue;
   const x=p.x+p.nx*side,y=p.y+p.ny*side;
   ctx.save();ctx.globalAlpha=!marsh&&fallsMasonry?(distance<155?.71:.33):distance<155?.87:.56;
   const source=marsh?[3*SHELF_WIDTH,1828,SHELF_WIDTH,SHELF_HEIGHT]:STONES;
   stamp(ctx,source,x,y,width,Math.min(route.halfWidth*1.4,width*.58),p.angle+direction*distance*.0007,direction>0);
   ctx.restore()
  }
 }
 function mossmereDeck(ctx,route,span,bounds){
  const west=route.crossing==="mossmere_west_footbridge";
  const image=west?mossmereWestTimber:mossmereEastStone;
  if(!image)return false;
  const stations=west?[0,.5,1]:MOSS_CAUSEWAY_STATIONS;
  const from=Math.max(0,span.start-(west?26:100)),to=Math.min(route.total,span.end+(west?54:120));
  const sourceW=west?MOSS_DECK_WIDTH:MOSS_CAUSEWAY_WIDTH,sourceH=west?MOSS_DECK_HEIGHT:MOSS_CAUSEWAY_HEIGHT;
  const reach=to-from,depth=route.halfWidth*(west?1.98:2.09);
  for(let i=0;i<stations.length-1;i++){
   const length=(stations[i+1]-stations[i])*reach;
   const p=station(route,from+stations[i]*reach+length*.5);
   if(!visible(p.x,p.y,length*.64,bounds))continue;
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
   const shadow=ctx.createLinearGradient(0,depth*.22,0,depth*.74);
   shadow.addColorStop(0,"rgba(18,30,28,.40)");
   shadow.addColorStop(1,"rgba(18,30,28,0)");
   ctx.fillStyle=shadow;ctx.fillRect(-length*.5,depth*.22,length,depth*.52);
   ctx.imageSmoothingEnabled=true;
   ctx.drawImage(image,0,i*sourceH,sourceW,sourceH,
    -length*.5-2,-depth*.5,length+4,depth);
   ctx.restore()
  }
  return true
 }
 function paintMossmereRail(ctx,route,from,to,offset,bounds){
  if(!mossmereWestRail||to<=from)return;
  const count=Math.max(1,Math.round((to-from)/229));
  const posts=Array.from({length:count+1},(_,i)=>{
   const p=station(route,from+(to-from)*i/count);
   const variation=.5+.5*Math.sin(i*2.23+offset),height=38+variation*9;
   return {x:p.x+p.nx*offset,y:p.y+p.ny*offset,height,variant:i%2}
  });
  ctx.save();ctx.imageSmoothingEnabled=true;
  for(let i=0;i<count;i++){
   const a=posts[i],b=posts[i+1],dx=b.x-a.x,dy=b.y-a.y-(b.height-a.height)*.64;
   const length=Math.hypot(dx,dy);
   if(!visible((a.x+b.x)*.5,(a.y+b.y)*.5,length*.65+30,bounds))continue;
   ctx.save();ctx.translate(a.x,a.y-a.height*.64);ctx.rotate(Math.atan2(dy,dx));
   ctx.drawImage(mossmereWestRail,a.variant*MOSS_ROPE_WIDTH,MOSS_POST_HEIGHT,MOSS_ROPE_WIDTH,MOSS_ROPE_HEIGHT,
    0,-3,length,16);
   ctx.restore()
  }
  for(const {x,y,height,variant} of posts){
   if(!visible(x,y,height,bounds))continue;
   const width=height*.55;
   ctx.drawImage(mossmereWestRail,variant*MOSS_POST_WIDTH,0,MOSS_POST_WIDTH,MOSS_POST_HEIGHT,
    x-width*.5,y-height,width,height)
  }
  ctx.restore()
 }
 function bridgeCoping(ctx,route,from,to,offset,span,bounds){
  const length=to-from;
  if(length<24)return;
  const count=Math.max(1,Math.round(length/141)),stride=length/count;
  const side=Math.sign(offset);
  for(let i=0;i<count;i++){
   const weathering=.5+.5*Math.sin(i*2.81+side*1.9);
   const distance=from+(i+.35+.3*weathering)*stride;
   const p=station(route,distance);
   const edge=offset+side*weathering*5,x=p.x+p.nx*edge,y=p.y+p.ny*edge;
   const width=stride*(.65+weathering*.34);
   if(!visible(x,y,width,bounds))continue;
   const wetBank=Math.min(Math.abs(distance-span.start),Math.abs(distance-span.end));
   const wear=Math.max(.16,1-wetBank/860);
   const rock=i%3===0?[SHELF_WIDTH,1088,SHELF_WIDTH,SHELF_HEIGHT]:STONES;
   ctx.save();ctx.globalAlpha=.25+.42*wear+weathering*.12;
   stamp(ctx,rock,x,y,width,23+weathering*24,p.angle+side*.08*(weathering-.5),i%2===0);
   ctx.restore()
  }
 }
 const trails=new Set([gate,hearth,south,overlook,paths.get("greenwood_south--greenwood_gate")]);
 return {paintGround,paintOverlook,paintVerges,paintAscentFlights,bridgeDeck,bridgeApron,bridgeCoping,mossmereDeck,paintMossmereRail,mossmere,routeFloorReady:!!routeFloor,
  floorPainting:cell=>routeFloor?.[cell],
  mossmereWestDeckReady:!!mossmereWestTimber,mossmereRailReady:!!mossmereWestRail,mossmereEastDeckReady:!!mossmereEastStone,
  fallsDeckReady:!!fallsMasonry,
  routeFloorPlacements:routeFloor?floorPlans.map(({width,height})=>({
   width,height,sourceWidth:FLOOR_WIDTH,sourceHeight:FLOOR_HEIGHT
  })):[],
  treatsTrail:route=>trails.has(route),treatsBridge:route=>route===bridge,
  treatsStair:route=>route===steps,
  treatsMossmere:route=>!!mossmere&&(route.crossing==="mossmere_west_footbridge"||route.crossing==="mossmere_east_causeway"),
  vergeCount:verges.length,shelfCount:shelves.length}
}

window.VeilwardWoodlandArt={load,create,floorBrush,get ready(){return !!atlas},get fallsFlightsReady(){return !!fallsFlights}};
})();
