/* VEILWARD v1.3.8 — Hollowreach raster pilot.
 * Authored painted pixel objects in a transparent 288x96 PNG atlas. Draw
 * against real physical world anchors; no composited screenshot backdrops.
 * This is an unapproved FIRST STEP toward the original environment style.
 */
(function(){
"use strict";
const VERSION="1.3.32",URL="./assets/hollowreach_pilot_sprites_v1.png?v=1";
const DETAIL="./assets/hollowreach_bridge_stairs_lamp_v2.png?v=1";
const GROUND="./assets/hollowreach_ground_painted_v2.webp?v=1";
const NEIGHBORHOOD="./assets/hollowreach_neighborhood_r6.png?v=1";
// Two high-detail cliff masses, low rooted brush and shallow winter drifts.
// Four original transparent 144px sprites. Never paste the reference painting.
const ENVIRONMENT="./assets/hollowreach_environment_r15.webp?v=1";
const WINTER_SCENERY="./assets/veilward_winter_setpieces.webp?v=1";
const LANDMARK_SCENERY="./assets/veilward_landmark_setpieces.webp?v=5";
const HOLLOWREACH_COTTAGES="./assets/veilward_hollowreach_square_cottages.webp?v=1";
const HOLLOWREACH_SHELTERBELT="./assets/veilward_hollowreach_square_shelterbelt.webp?v=1";
const HOLLOWREACH_SHELTERBELT_WIDTH=1723,HOLLOWREACH_SHELTERBELT_HEIGHT=1315;
const HOLLOWREACH_FIELD_STONES="./assets/veilward_hollowreach_fieldstones.webp?v=1";
const HOLLOWREACH_FIELD_STONE_FRAMES=[[6,39,388,162,0.480363,0.873646],[406,31,388,177,0.550669,0.966387],[10,246,379,228,0.480843,0.920382],[406,293,388,133,0.600000,0.964000]];
const HOLLOWREACH_FIELD_SPRUCES="./assets/veilward_hollowreach_snowfield_spruces.webp?v=1";
const HOLLOWREACH_FIELD_SPRUCE_FRAMES=[[59,9,266,510,0.500000,0.937409],[392,29,368,470,0.325279,0.933042],[8,537,368,510,0.445736,0.935664],[411,537,330,510,0.548387,0.934631]];
const HOLLOWREACH_RETAINING_CELLS=new Map([
 ["hollowreach_west_retaining_upper",[12,12,890,172]],
 ["hollowreach_west_retaining_lower",[914,12,797,259]]
]);
const HOLLOWREACH_SPRUCE_CELLS=[[12,283,641,1020,0.5323],[665,283,384,1020,0.4224]];
const VILLAGE_SPRUCE_PROFILES=new Map([
 ["hollowreach_west_spruce_upper",[0,false]], ["hollowreach_west_spruce_gate",[1,false]],
 ["hollowreach_west_spruce_court",[0,true]], ["hollowreach_west_spruce_lower",[1,true]]
]);
const HOLLOWREACH_COTTAGES_WIDTH=3708,HOLLOWREACH_COTTAGES_HEIGHT=1129;
const HOLLOWREACH_COTTAGE_CELLS=new Map([
 [11,[12,12,1260,833,420]],
 [13,[1284,12,1400,760,441]],
 [39,[2696,12,1000,1105,278]]
]);
const HOLLOWREACH_COTTAGE_WINDOWS=new Map([
 [11,[[.35,.69],[.84,.77]]],
 [13,[[.18,.70],[.62,.71]]],
 [39,[[.24,.61]]]
]);
const COLDPINE_LODGE_SCENERY="./assets/veilward_coldpine_lodge_scenery.webp?v=1";
const COLDPINE_LODGE_WIDTH=2376,COLDPINE_LODGE_HEIGHT=974;
const COLDPINE_LODGE_CELLS=new Map([
 ["snow_cottage",[12,12,1360,950]],
 ["woodpile",[1384,12,980,461]]
]);
const SMUGGLERS_THRESHOLD="./assets/veilward_smugglers_native_threshold.webp?v=1";
const THRESHOLD_WIDTH=1500,THRESHOLD_HEIGHT=911;
const SMUGGLERS_SCENERY="./assets/veilward_smugglers_cave_scenery.webp?v=1";
const SMUGGLERS_SCENERY_WIDTH=1499,SMUGGLERS_SCENERY_HEIGHT=668;
const SMUGGLERS_SCENERY_CELLS=new Map([
 ["brazier",[12,12,663,644]],
 ["woodpile",[687,12,800,349]]
]);
const WORLDSCAR_STONES="./assets/veilward_worldscar_standing_stones.webp?v=1";
const WORLDSCAR_STONE_WIDTH=1748,WORLDSCAR_STONE_HEIGHT=1971;
const THAW_CAMP_SCENERY="./assets/veilward_thawline_camp_shelter.webp?v=1";
const THAW_CAMP_WIDTH=2014,THAW_CAMP_HEIGHT=1054;
const THAW_CAMP_CELLS=new Map([
 ["canvas_tent",[12,12,978,1030]],
 ["woodpile",[1002,12,1000,879]]
]);
const WORLDSCAR_STONE_CELLS=new Map([
 ["worldscar_pillar_n",[12,12,431,1180,3.79]],
 ["worldscar_pillar_e",[455,12,801,1180,2.75]],
 ["worldscar_pillar_w",[1268,12,468,1180,3.85]],
 ["worldscar_pillar_s",[12,1216,1120,743,1.34]]
]);
const WATCHTOWER_NATIVE="./assets/veilward_old_crown_watchtower.webp?v=1";
const WATCHTOWER_WIDTH=1672,WATCHTOWER_HEIGHT=941,WATCHTOWER_FOOT=922;
const WATCHTOWER_REAR="./assets/veilward_old_crown_rear_wall.webp?v=1";
const WATCHTOWER_REAR_WIDTH=2172,WATCHTOWER_REAR_HEIGHT=724,WATCHTOWER_REAR_FOOT=400;
const NORTHWATCH_MEMORIAL="./assets/veilward_northwatch_memorial.webp?v=1";
const MEMORIAL_WIDTH=1359,MEMORIAL_HEIGHT=1158,MEMORIAL_FOOT=1120;
const MARKET_STALLS="./assets/veilward_heatherwood_market_stalls.webp?v=1";
const MARKET_STALL_WIDTH=960,MARKET_STALL_HEIGHT=760,MARKET_STALL_FOOT=715;
const MARKET_STALL_EXTENTS=[[799, 693], [777, 663]];
const WORKSHOP_SCENERY="./assets/veilward_workshop_setpieces.webp?v=1";
const EAST_RIDGE_CAIRN="./assets/veilward_east_ridge_cairns.webp?v=1";
const HIGH_PASS_ROCKS="./assets/veilward_northwatch_worldscar_rocks.webp?v=1";
const RAVINE_LAMPS="./assets/veilward_ravine_bridge_lamps.webp?v=1";
const RAVINE_LAMP_WIDTH=416,RAVINE_LAMP_HEIGHT=704,RAVINE_LAMP_FOOT_Y=659;
const RAVINE_LAMP_CELLS=new Map([["ravine_lamp_w",0],["ravine_lamp_e",1]]);
const FALLS_LAMPS="./assets/veilward_falls_trail_lanterns.webp?v=1";
const FALLS_LAMP_WIDTH=432,FALLS_LAMP_HEIGHT=960,FALLS_LAMP_FOOT_Y=875;
const FALLS_LAMP_CELLS=new Map([["falls_lantern_w",0],["falls_lantern_e",1]]);

const PASS_STONE_WIDTH=560,PASS_STONE_HEIGHT=412,PASS_STONE_FOOT_Y=370,PASS_STONE_COLUMNS=3;
const PASS_CAIRN_CELLS=new Map([
 ["field_93_41",0],["field_92_40",1],["field_91_41",2],
 ["field_84_26",0],["field_86_27",2],["field_87_24",1],["field_88_27",0],
 ["field_101_18",1],["field_103_18",2]
]);
const PASS_ROCK_CELLS=new Map([
 ["field_88_24","field_94_22","field_108_16"],
 ["field_89_24","field_96_21","field_106_18"],
 ["field_90_23","field_95_24","field_116_15"],
 ["field_125_17","field_128_17","field_135_17"],
 ["field_126_17","field_130_17","field_144_21"],
 ["field_126_15","field_134_17","field_138_16","field_156_24"]
].flatMap((ids,cell)=>ids.map(id=>[id,cell])));
let workshopScenery=null,workshopSceneryLoad=null;
function loadWorkshopScenery(){
 if(!workshopSceneryLoad)workshopSceneryLoad=decode(WORKSHOP_SCENERY,484,296,"Joren's workshop")
  .then(image=>{workshopScenery=image;return image})
  .catch(error=>{console.warn("Workshop scenery unavailable; using established art",error);return null});
 return workshopSceneryLoad
}
const WINTER_LANDMARK_RAILS="./assets/veilward_northwatch_ravine_rails.webp?v=1";
const WINTER_RAIL_FRAMES=[[[7,74,498,171],[519,74,498,171],[210,327,92,306,0.497041,0.985714],[723,327,90,306,0.500000,0.987611]],[[7,733,498,134],[519,732,498,136],[204,967,103,306,0.500000,0.961336],[718,967,100,306,0.500000,0.966372]]];
const LANDMARK_CELLS={cave:[0,0,184,144],watchtower:[184,0,183,144],rune:[367,0,113,144],
 stall:[480,0,162,136],reeds:[642,0,170,89],memorial:[812,0,138,144],wall:[0,144,240,68],
 worldscar_pillar_n:[0,212,98,196],worldscar_pillar_e:[112,212,138,168],
 worldscar_pillar_w:[272,212,108,194],worldscar_pillar_s:[400,212,146,158],
 mossmere_shrine:[610,212,230,200],
 heatherwood_dyer:[0,412,218,172],heatherwood_herbalist:[230,412,230,172]};
let landmarkScenery=null,landmarkRails=null,marketStalls=null,watchtowerNative=null,watchtowerRear=null,northwatchMemorial=null,worldscarStones=null,thawCampScenery=null,smugglersThreshold=null,smugglersScenery=null,coldpineLodgeScenery=null,hollowreachCottages=null,hollowreachShelterbelt=null,hollowreachFieldSpruces=null,hollowreachFieldStones=null,landmarkSceneryLoad=null;
function loadLandmarkScenery(){
 if(!landmarkSceneryLoad)landmarkSceneryLoad=Promise.all([
  decode(LANDMARK_SCENERY,950,584,"landmark scenery")
   .catch(error=>{console.warn("Landmark scenery unavailable; using established art",error);return null}),
  decode(WINTER_LANDMARK_RAILS,1024,1280,"Northwatch and Ravine railings").catch(()=>null),
  decode(MARKET_STALLS,MARKET_STALL_WIDTH*2,MARKET_STALL_HEIGHT,"Heatherwood market stalls").catch(()=>null),
  decode(WATCHTOWER_NATIVE,WATCHTOWER_WIDTH,WATCHTOWER_HEIGHT,"Old Crown watchtower").catch(()=>null),
  decode(WATCHTOWER_REAR,WATCHTOWER_REAR_WIDTH,WATCHTOWER_REAR_HEIGHT,"Old Crown rear wall").catch(()=>null),
  decode(NORTHWATCH_MEMORIAL,MEMORIAL_WIDTH,MEMORIAL_HEIGHT,"Northwatch memorial").catch(()=>null),
  decode(WORLDSCAR_STONES,WORLDSCAR_STONE_WIDTH,WORLDSCAR_STONE_HEIGHT,"Worldscar standing stones").catch(()=>null),
  decode(THAW_CAMP_SCENERY,THAW_CAMP_WIDTH,THAW_CAMP_HEIGHT,"Thawline wayside shelter").catch(()=>null),
  decode(SMUGGLERS_THRESHOLD,THRESHOLD_WIDTH,THRESHOLD_HEIGHT,"Smuggler’s Hollow cave entrance").catch(()=>null),
  decode(SMUGGLERS_SCENERY,SMUGGLERS_SCENERY_WIDTH,SMUGGLERS_SCENERY_HEIGHT,"Smuggler’s Hollow brazier and fuel").catch(()=>null),
  decode(COLDPINE_LODGE_SCENERY,COLDPINE_LODGE_WIDTH,COLDPINE_LODGE_HEIGHT,"Coldpine trail lodge").catch(()=>null),
  decode(HOLLOWREACH_COTTAGES,HOLLOWREACH_COTTAGES_WIDTH,HOLLOWREACH_COTTAGES_HEIGHT,"Hollowreach square cottages").catch(()=>null),
  decode(HOLLOWREACH_SHELTERBELT,HOLLOWREACH_SHELTERBELT_WIDTH,HOLLOWREACH_SHELTERBELT_HEIGHT,"Hollowreach shelterbelt and stone walls").catch(()=>null),
  decode(HOLLOWREACH_FIELD_STONES,800,480,"Hollowreach open-field stones").catch(()=>null),
  decode(HOLLOWREACH_FIELD_SPRUCES,768,1056,"Hollowreach open-field spruces").then(async image=>{
   if(typeof image.decode==="function")await image.decode().catch(()=>{});
   return image
  }).catch(()=>null)
 ]).then(([scenery,rails,stalls,tower,rear,memorial,stones,camp,threshold,caveProps,lodge,cottages,shelterbelt,fieldStones,fieldSpruces])=>{
  landmarkScenery=scenery;landmarkRails=rails;marketStalls=stalls;watchtowerNative=tower;watchtowerRear=rear;
  northwatchMemorial=memorial;worldscarStones=stones;thawCampScenery=camp;smugglersThreshold=threshold;smugglersScenery=caveProps;coldpineLodgeScenery=lodge;hollowreachCottages=cottages;hollowreachShelterbelt=shelterbelt;hollowreachFieldSpruces=fieldSpruces;hollowreachFieldStones=fieldStones;return scenery
 });
 return landmarkSceneryLoad
}
function stampLandmark(ctx,kind,x,y,width,mirror=false){
 const cell=LANDMARK_CELLS[kind];
 if(!landmarkScenery||!cell)return false;
 const height=width*cell[3]/cell[2];
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.translate(Math.round(x),Math.round(y));ctx.scale(mirror?-1:1,1);
 ctx.drawImage(landmarkScenery,...cell,-width*.5,-height,width,height);
 ctx.restore();return true
}
const SCENERY={stall:[0,0,144,144],ledge:[144,0,176,72],brazier:[320,0,64,116],
 sign:[384,0,68,124],scrub:[452,0,140,68]};
const PAINTED_GROUND_REGIONS=new Set(["hollowreach","northwatch","coldpine","frost_river","thawline"]);
const PAINTED_MATERIALS=new Set(["snow","frost","stone","cliff","road","dirt","thaw","ruin","moss","grass","wetland"]);
let winterScenery=null,winterSceneryLoad=null;

let picture=null,detail=null,ground=null,neighborhood=null,environment=null,passCairns=null,passRocks=null,ravineLamps=null,fallsLamps=null;
let groundPlates=null,pending=null,error=null;
const PLATE_CELLS=8,PLATE_CELL=32,PLATE_SIZE=PLATE_CELLS*PLATE_CELL;
// Hand-selected material variations, used only with the NEW independent
// authored raster atlas. Never sample, mirror, or tile the reference painting.
const WINTER_LAYOUT=[
 [0,2,1,3,2,0,3,1],[3,1,0,2,1,3,2,0],
 [1,3,2,0,3,1,0,2],[2,0,3,1,0,2,1,3],
 [3,0,1,2,1,2,0,3],[1,2,3,0,2,3,1,0],
 [0,3,2,1,3,0,2,1],[2,1,0,3,0,1,3,2]
];
// Assemble each painted material's 8x8 world-scale plate ONCE, in native
// source pixels, with genuinely shared pixels at internal/outer boundaries.
// This prevents each 96-unit cell looking like a separate framed carpet.
function makeGroundPlates(source){
 if(typeof document==="undefined"||!document.createElement)return null;
 const bases=[[202,217,231],[173,182,194],[158,169,184],[165,184,181]];
 const result=[];
 for(let row=0;row<4;row++){
  const c=document.createElement("canvas");c.width=PLATE_SIZE;c.height=PLATE_SIZE;
  const t=c.getContext("2d",{willReadFrequently:true});
  if(!t?.getImageData||!t?.putImageData)return null;
  t.imageSmoothingEnabled=false;
  for(let gy=0;gy<PLATE_CELLS;gy++)for(let gx=0;gx<PLATE_CELLS;gx++){
   const variant=WINTER_LAYOUT[gy][gx];
   t.drawImage(source,variant*PLATE_CELL,row*PLATE_CELL,
    PLATE_CELL,PLATE_CELL,gx*PLATE_CELL,gy*PLATE_CELL,PLATE_CELL,PLATE_CELL)
  }
  const pixels=t.getImageData(0,0,PLATE_SIZE,PLATE_SIZE),original=pixels.data;
  const intermediate=new Uint8ClampedArray(original.length);
  const at=(x,y,ch)=>((y+PLATE_SIZE)%PLATE_SIZE*PLATE_SIZE+
    (x+PLATE_SIZE)%PLATE_SIZE)*4+ch;
  // Seam-only wrapped brush: never blur the artist's native pixel details
  // across the interior of a material swatch. Seam width is 5/32 pixels.
  for(let y=0;y<PLATE_SIZE;y++)for(let x=0;x<PLATE_SIZE;x++){
   const d=Math.min(x%PLATE_CELL,PLATE_CELL-1-x%PLATE_CELL);
   const strength=d<6?(6-d)/6*.88:0;
   for(let ch=0;ch<4;ch++){
    const originalValue=original[at(x,y,ch)];
    if(!strength||ch===3){intermediate[at(x,y,ch)]=originalValue;continue}
    let total=0,weights=0;
    for(let dx=-6;dx<=6;dx++){
     const w=7-Math.abs(dx);total+=original[at(x+dx,y,ch)]*w;weights+=w
    }
    intermediate[at(x,y,ch)]=originalValue*(1-strength)+(total/weights)*strength
   }
  }
  for(let y=0;y<PLATE_SIZE;y++)for(let x=0;x<PLATE_SIZE;x++){
   const d=Math.min(y%PLATE_CELL,PLATE_CELL-1-y%PLATE_CELL);
   const strength=d<6?(6-d)/6*.88:0;
   for(let ch=0;ch<4;ch++){
    const idx=at(x,y,ch),value=intermediate[idx];
    if(ch===3){original[idx]=255;continue}
    let smoothed=value;
    if(strength){
     let total=0,weights=0;
     for(let dy=-6;dy<=6;dy++){
      const w=7-Math.abs(dy);total+=intermediate[at(x,y+dy,ch)]*w;weights+=w
     }
     smoothed=value*(1-strength)+(total/weights)*strength
    }
    // A coherent cool daylight grade counteracts the noisy high-contrast
    // snow checker without replacing the illustrated source with flat fill.
    const grade=[.12,.10,.09,.11][row];
    original[idx]=Math.round(smoothed*(1-grade)+bases[row][ch]*grade)
   }
  }
  t.putImageData(pixels,0,0);result.push(c)
 }
 return result
}

function decode(url,width,height,label){
 return new Promise((resolve,reject)=>{
  if(typeof Image!=="function"){reject(Error("Cannot decode "+label));return}
  const img=new Image();img.decoding="async";
  img.onload=()=>img.naturalWidth===width&&img.naturalHeight===height?
   resolve(img):reject(Error("Wrong "+label+" dimensions: "+img.naturalWidth+"×"+img.naturalHeight));
  img.onerror=()=>reject(Error("Missing "+label+" painted sprite atlas"));
  img.src=url
 })
}
function load(){
 if(picture&&detail&&ground&&neighborhood)return Promise.resolve(picture);
 if(pending)return pending;
 pending=Promise.all([
  decode(URL,288,96,"original winter sprite"),
  decode(DETAIL,216,72,"painted bridge/stairs/lantern"),
  decode(GROUND,128,128,"painted winter terrain"),
  decode(NEIGHBORHOOD,288,144,"eight illustrated Hollowreach environment objects"),
  // Keep the original production sprites and gameplay alive even if this
  // optional richer environment asset is blocked by an old iPhone cache.
  decode(ENVIRONMENT,576,144,"R15 independent winter landscape sprites")
   .catch(e=>{console.warn("R15 art unavailable; retaining established terrain",e);return null}),
  decode(EAST_RIDGE_CAIRN,PASS_STONE_WIDTH*PASS_STONE_COLUMNS,PASS_STONE_HEIGHT,"winter cairns").catch(()=>null),
  decode(HIGH_PASS_ROCKS,PASS_STONE_WIDTH*PASS_STONE_COLUMNS,PASS_STONE_HEIGHT*2,"high pass rocks").catch(()=>null),
  decode(RAVINE_LAMPS,RAVINE_LAMP_WIDTH*RAVINE_LAMP_CELLS.size,RAVINE_LAMP_HEIGHT,"Ravine bridge lamps").catch(()=>null),
  decode(FALLS_LAMPS,FALLS_LAMP_WIDTH*FALLS_LAMP_CELLS.size,FALLS_LAMP_HEIGHT,"Falls trail lanterns").catch(()=>null)
 ]).then(images=>{
  [picture,detail,ground,neighborhood,environment,passCairns,passRocks,ravineLamps,fallsLamps]=images;
  // The material stage is optional ONLY in synthetic test canvases. Normal
  // browsers produce four composited plates from the real source art.
  try{groundPlates=makeGroundPlates(ground)}catch(e){
   groundPlates=null;console.warn("Winter plate composition unavailable",e)
  }
  try{window.VeilwardArchitectureAtlas?.load?.()}catch(err){
   console.warn("High-resolution winter architecture atlas failed; preserved cottage fallback",err)
  }
  error=null;return picture
 },e=>{error=e;pending=null;throw e});
 return pending
}
function loadWinterScenery(){
 if(!winterSceneryLoad)winterSceneryLoad=decode(WINTER_SCENERY,592,144,"winter workshop and trail scenery")
  .then(image=>{winterScenery=image;return image})
  .catch(error=>{console.warn("Winter scenery unavailable; using established art",error);return null});
 return winterSceneryLoad
}
function create(model,geometry,options={}){
 if(!picture||!detail||!ground||!neighborhood)throw Error("All Hollowreach painted atlases must load before streaming world");
 const footprint=options.footprint,climate=options.climate,hollowreach=options.hollowreach;
 // Creator's gold-reference aesthetic is mandatory. The R13 cottage art
 // FAILED actual gameplay screenshot comparison; default to the better
 // existing painted PNG. Only isolated explicit test previews may opt in.
 const architectureExperiment=options.experimentalArchitecture===true;
 const composedCourt=options.composedCourt===true;
 if(!geometry||!footprint||!climate)throw Error("Hollowreach art requires physical world geometry");
 const region="hollowreach";
 const winter=(x,y)=>footprint.regionAt(x,y)?.id===region;
 const nodes=new Map(model.nodes.map(n=>[n.id,n]));
 const frostbridgeWest=nodes.get("bridge_w")?.point.map(value=>value*model.worldDesign.worldUnitScale);
 const villagePoint=nodes.get("village")?.point;
 const openFieldY=villagePoint&&model.worldDesign?villagePoint[1]*model.worldDesign.worldUnitScale+1440:Infinity;
 function frostbridgeWestFir(o){
  if(o.kind!=="pine"||!frostbridgeWest||Math.hypot(o.x-frostbridgeWest[0],o.y-frostbridgeWest[1])>=900)return null;
  return window.VeilwardIllustration?.frostbridgeFirFrame?.(o)
 }
 const workshopPolygon=geometry.solids.find(solid=>solid.id==="joren_building")?.polygon;
 const hasMossmereShrine=geometry.solids.some(solid=>solid.id==="mossmere_shrine"&&solid.shape==="circle");
 const workshopBounds=workshopPolygon&&[
  Math.min(...workshopPolygon.map(p=>p[0])),Math.min(...workshopPolygon.map(p=>p[1])),
  Math.max(...workshopPolygon.map(p=>p[0])),Math.max(...workshopPolygon.map(p=>p[1]))
 ];
 const workshopNode=nodes.get("joren")?.point.map(value=>value*model.worldDesign.worldUnitScale);
 const workshopDoor=workshopScenery&&workshopBounds?{
  x:workshopBounds[0]+(workshopBounds[2]-workshopBounds[0])*.14,
  y:workshopBounds[3]
 }:null;
 const marketNode=nodes.get("market")?.point.map(value=>value*model.worldDesign.worldUnitScale);
 const thawCampNode=nodes.get("thaw_camp")?.point.map(value=>value*model.worldDesign.worldUnitScale);
 const coldpineLodgeNode=nodes.get("colp_lodge")?.point.map(value=>value*model.worldDesign.worldUnitScale);
 function landmarkFrame(polygon,sourceWidth,sourceHeight,sourceFoot){
  if(!polygon?.length)return null;
  const left=Math.min(...polygon.map(([x])=>x)),right=Math.max(...polygon.map(([x])=>x));
  const footY=Math.max(...polygon.map(([,y])=>y)),width=(right-left)*.92,scale=width/sourceWidth;
  return {x:(left+right)*.5,footY,width,height:sourceHeight*scale,foot:sourceFoot*scale}
 }
 const towerPolygon=geometry.solids.find(solid=>solid.id==="old_crown_tower")?.polygon;
 const watchtowerFrame=landmarkFrame(towerPolygon,WATCHTOWER_WIDTH,WATCHTOWER_HEIGHT,WATCHTOWER_FOOT);
 if(watchtowerFrame){
  const backLeft=towerPolygon[0],backRight=towerPolygon[1];
  const backY=(backLeft[1]+backRight[1])*.5,backX=(backLeft[0]+backRight[0])*.5;
  const rearWidth=(backRight[0]-backLeft[0])*.99,rearScale=rearWidth/WATCHTOWER_REAR_WIDTH;
  Object.assign(watchtowerFrame,{backX,backY,rearWidth,rearTop:backY-WATCHTOWER_REAR_FOOT*rearScale,rearHeight:WATCHTOWER_REAR_HEIGHT*rearScale})
 }
 const memorialPolygon=geometry.solids.find(solid=>solid.id==="northwatch_plinth")?.polygon;
 const memorialFrame=landmarkFrame(memorialPolygon,MEMORIAL_WIDTH,MEMORIAL_HEIGHT,MEMORIAL_FOOT);
 const caveHub=footprint.source?.hubs?.find(hub=>hub.id==="smuggler_cave");
 const cavePoint=nodes.get(caveHub?.anchor)?.point;
 let caveFrame=null;
 if(caveHub&&cavePoint){
  const unit=model.worldDesign.worldUnitScale,radius=caveHub.radius*unit,width=radius*.65;
  const height=width*THRESHOLD_HEIGHT/THRESHOLD_WIDTH;
  caveFrame={x:cavePoint[0]*unit+radius*.34,footY:cavePoint[1]*unit-24,width,height,
   foot:height*.965,anchorMax:.81,fitFromPlayer:true}
 }
 const worldscarStoneFrames=new Map(geometry.solids.flatMap(({id,cx,cy,radius})=>{
  const source=WORLDSCAR_STONE_CELLS.get(id);
  if(!source)return [];
  const [,,sourceWidth,sourceHeight,heightToRadius]=source;
  const height=radius*heightToRadius;
  const width=height*sourceWidth/sourceHeight;
  const footY=cy+radius*.36,foot=height*.97;
  return [[id,{x:cx,footY,width,height,foot,radius,source,fitFromPlayer:true}]]
 }));
 function regionOfAnchor(id){return nodes.get(id)?.region}
 const supported=new Set(["snow_cottage","brazier","bridge_post","sign"]);
 const workshop=o=>o.kind==="forge_stall"&&o.anchor==="joren";
 const coveredSetpiece=o=>!!o&&supported.has(o.kind)&&regionOfAnchor(o.anchor)===region;
 function stampWinterScenery(ctx,kind,x,y,width){
  if(!winterScenery)return false;
  const cell=SCENERY[kind],height=width*cell[3]/cell[2];
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(winterScenery,...cell,Math.round(x-width*.5),Math.round(y-height),
   Math.round(width),Math.round(height));
  ctx.restore();return true
 }
 function marketStallFrame(o){
  const cell=o.seed===121?0:1;
  const [paintedWidth,paintedHeight]=MARKET_STALL_EXTENTS[cell];
  const scale=Math.min(o.r*2.24/paintedWidth,o.r*2.03/paintedHeight);
  const width=MARKET_STALL_WIDTH*scale,height=MARKET_STALL_HEIGHT*scale,foot=o.y+o.r*.57;
  return {cell,width,height,foot,left:o.x-width*.5,top:foot-MARKET_STALL_FOOT*scale}
 }
 function paintMarketStall(ctx,o,foreground=false){
  if(!marketStalls)return false;
  const {cell,width,height,foot,left,top}=marketStallFrame(o);
  if(!foreground&&typeof ctx.createRadialGradient==="function"){
   ctx.save();ctx.translate(o.x+12,foot-9);ctx.scale(o.r*1.29,o.r*.36);
   const contact=ctx.createRadialGradient(0,0,.16,0,0,1);
   contact.addColorStop(0,"rgba(56,41,26,.47)");
   contact.addColorStop(.58,"rgba(56,41,26,.20)");
   contact.addColorStop(1,"rgba(56,41,26,0)");
   ctx.fillStyle=contact;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.drawImage(marketStalls,cell*MARKET_STALL_WIDTH,0,MARKET_STALL_WIDTH,MARKET_STALL_HEIGHT,
   left,top,width,height);
  ctx.restore();return true
 }
 function paintWinterScenery(ctx,o){
  if(o.kind==="bridge_post"&&o.anchor==="bridge_w"&&hollowreach){
   window.VeilwardHollowreachArt.paintBridgePost(ctx,o.x,o.y,o.r*2.72);return true
  }
  if(o.kind==="market_stall"){
   if(o.anchor==="market"&&paintMarketStall(ctx,o))return true;
   const kind=o.anchor==="market"?(o.seed===121?"heatherwood_dyer":"heatherwood_herbalist"):"stall";
   return stampLandmark(ctx,kind,o.x,o.y+o.r*.57,o.r*2.24,kind==="stall"&&o.seed%2===0)
  }
  if(o.kind==="stone_wall")return stampLandmark(ctx,"wall",o.x,o.y+o.r*.23,o.r*2.4,o.seed%2===0);
  if(o.kind==="obelisk"){
   const kind=regionOfAnchor(o.anchor)==="northwatch"?"memorial":"rune";
   return stampLandmark(ctx,kind,o.x,o.y+o.r*.55,o.r*1.92,o.seed%2===0)
  }
  if(!PAINTED_GROUND_REGIONS.has(regionOfAnchor(o.anchor)))return false;
  if(o.anchor==="colp_lodge"&&paintColdpineScenery(ctx,o))return true;
  if(o.anchor==="colp_lodge"&&o.kind==="snow_cottage")
   return stamp(ctx,1,o.x,o.y+o.r*.48,o.r*3.35,o.r*3.15);
  if(workshop(o))return stampWinterScenery(ctx,"stall",o.x,o.y+o.r*.57,o.r*2.35);
  if(o.kind==="brazier")return stampWinterScenery(ctx,"brazier",o.x,o.y+o.r*.3,72);
  if(o.kind==="sign")return stampWinterScenery(ctx,"sign",o.x+14,o.y+6,84);
  return false
 }
 const coveredHub=h=>!!h&&regionOfAnchor(h.anchor)===region;
 function stamp(ctx,index,x,y,width,height,flip=false,alpha=1,variant=0){
  if(!ctx?.drawImage)return false;
  // Four full-size independent illustrated source sprites replace repeated
  // 96px village cottages. This is source art on the same physical object
  // rather than a separate screenshot or a new stand-alone polygon house.
  if(index===1&&architectureExperiment&&window.VeilwardArchitectureAtlas?.stamp?.(
    ctx,variant,x,y,width,height,flip,alpha))return true;
  ctx.save();
  ctx.globalAlpha=(typeof ctx.globalAlpha==="number"?ctx.globalAlpha:1)*alpha;
  ctx.imageSmoothingEnabled=false;
  const w=Math.round(width),h=Math.round(height);
  if(flip){
   ctx.translate(Math.round(x),0);
   ctx.scale(-1,1);
   ctx.drawImage(picture,index*96,0,96,96,Math.round(-w/2),Math.round(y-h),w,h)
  }else ctx.drawImage(picture,index*96,0,96,96,Math.round(x-w/2),Math.round(y-h),w,h);
  ctx.restore();return true
 }
 function drawNeighborhood(ctx,index,x,y,width,height,flip=false,alpha=1){
  // Original alpha cutouts: two winter firs, two glacial formations,
  // snow thicket, timber rail, retaining wall, and hanging lantern.
  if(!neighborhood||!ctx?.drawImage||index<0||index>7)return false;
  const w=Math.round(width),h=Math.round(height);
  // Crop transparent cell margins around the tall firs: keep the actual
  // winter canopy proportion rather than shrinking it into a narrow pole.
  const srcX=(index%4)*72+(index<2?10:0),
   srcY=Math.floor(index/4)*72,srcW=index<2?52:72;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha=(typeof ctx.globalAlpha==="number"?ctx.globalAlpha:1)*alpha;
  if(flip){
   ctx.translate(Math.round(x),0);ctx.scale(-1,1);
   ctx.drawImage(neighborhood,srcX,srcY,srcW,72,
    Math.round(-w/2),Math.round(y-h),w,h)
  }else ctx.drawImage(neighborhood,srcX,srcY,srcW,72,
    Math.round(x-w/2),Math.round(y-h),w,h);
  ctx.restore();return true
 }
 function winterVariant(o){
  const n=(Math.round(o.x/29)+Math.round(o.y/43)+(o.id?.length||0))>>>0;
  return n%2
 }
 function paintPassFeature(ctx,o){
  // Individual source contacts keep the original solid footprint and depth order.
  const cairn=o.kind==="cairn";
  const cell=cairn?PASS_CAIRN_CELLS.get(o.id):PASS_ROCK_CELLS.get(o.id);
  const atlas=cairn?passCairns:passRocks;
  if(cell===undefined||!atlas)return false;
  const width=(o.radius||40)*(cairn?2.45:2.36),scale=width/PASS_STONE_WIDTH;
  const col=cell%PASS_STONE_COLUMNS,row=Math.floor(cell/PASS_STONE_COLUMNS);
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.drawImage(atlas,col*PASS_STONE_WIDTH,row*PASS_STONE_HEIGHT,PASS_STONE_WIDTH,PASS_STONE_HEIGHT,
   o.x-width*.5,o.y-PASS_STONE_FOOT_Y*scale,width,PASS_STONE_HEIGHT*scale);
  ctx.restore();return true
 }
 function winterSpruceFrame(o,height){
  const profile=hollowreachShelterbelt&&VILLAGE_SPRUCE_PROFILES.get(o.id);
  if(profile){
   const [variant,flip]=profile,[sx,sy,sw,sh,footX]=HOLLOWREACH_SPRUCE_CELLS[variant];
   return {image:hollowreachShelterbelt,source:[sx,sy,sw,sh],x:o.x,y:o.y,
    footX,footY:.976,flip,width:height*sw/sh,height}
  }
  if(o.kind!=="pine"||o.material==="tree-trunk"||!hollowreachFieldSpruces||o.y<openFieldY||frostbridgeWestFir(o))return null;
  let seed=Math.imul(Math.round(o.x),374761393)^Math.imul(Math.round(o.y),668265263);
  seed=Math.imul(seed^(seed>>>13),1274126177);
  // Adjacent grove cells use different profiles, including diagonally.
  const grove=o.id?.match(/^grove_(\d+)_(\d+)$/);
  const cell=grove?(Number(grove[1])+Number(grove[2])*2)%4:(seed^(seed>>>16))>>>30;
  const [sx,sy,sw,sh,footX,footY]=HOLLOWREACH_FIELD_SPRUCE_FRAMES[cell];
  const treeHeight=height*[1.08,1,.95,.80][cell];
  return {image:hollowreachFieldSpruces,source:[sx,sy,sw,sh],x:o.x,y:o.y,
   footX,footY,flip:(seed&64)!==0,width:treeHeight*sw/sh,height:treeHeight}
 }
 function paintRootedScenery(ctx,frame){
  const {image,source,x,y,footX,footY,flip,width,height}=frame;
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(x,y);
  if(flip)ctx.scale(-1,1);
  ctx.drawImage(image,...source,-width*footX,-height*footY,width,height);
  ctx.restore()
 }
 function paintFieldStone(ctx,o){
  const sample=o.variant??.5,cell=Math.min(HOLLOWREACH_FIELD_STONE_FRAMES.length-1,Math.floor(sample*HOLLOWREACH_FIELD_STONE_FRAMES.length));
  const [sx,sy,sw,sh,footX,footY]=HOLLOWREACH_FIELD_STONE_FRAMES[cell];
  const width=o.radius*(2.38+sample*.22);
  window.VeilwardHollowreachArt.paintTreeContact(ctx,o,.82);
  paintRootedScenery(ctx,{image:hollowreachFieldStones,source:[sx,sy,sw,sh],x:o.x,y:o.y,footX,footY,
   flip:sample>.5,width,height:width*sh/sw});
  return true
 }
 function drawFeature(ctx,o){
  if(!o||!coversGround(o.x,o.y))return false;
  if(paintPassFeature(ctx,o))return true;
  const r=o.radius||40,flip=(o.variant??0)>.5;
  if(o.kind==="pine"||o.kind==="oak"){
   if(hollowreach&&winter(o.x,o.y)){
    const art=window.VeilwardHollowreachArt,growth=hollowreach.canopyScale(o);
    const frame=winterSpruceFrame(o,art.treeDimensions(o,growth).height*.93);
    const frostFir=frostbridgeWestFir(o);
    if(frame)paintRootedScenery(ctx,frame);
    else if(frostFir)window.VeilwardIllustration.paintFrostbridgeFir(ctx,o,frostFir);
    else art.paintWinterTree(ctx,o,growth);
    return true
   }
   const h=Math.min(385,Math.max(160,r*3.85));
   if(footprint.regionAt(o.x,o.y)?.id==="thawline"&&
      window.VeilwardGreenwoodArt?.drawWoodlandScenery?.(ctx,o.kind,o.x,o.y,h*(o.kind==="pine"?.62:.95),h,flip))
    return true;
   return drawNeighborhood(ctx,winterVariant(o),o.x,o.y,h*.73,h,flip)
  }
  if(hollowreachFieldStones&&o.y>=openFieldY&&(o.kind==="boulder"||o.kind==="snowstone")&&winter(o.x,o.y))
   return paintFieldStone(ctx,o);
  if(["boulder","snowstone","cairn","ruin","crystal"].includes(o.kind)){
   const w=Math.min(265,Math.max(88,r*2.8));
   return drawNeighborhood(ctx,2+winterVariant(o),o.x,o.y,w,w*.95,flip)
  }
  if(o.kind==="scrub"||o.kind==="flowerbed"){
   const w=Math.max(50,Math.min(155,r*2.55));
   return window.VeilwardIllustration?.stampHabitat?.(ctx,"snowbank",o.x,o.y,w,flip)||
    stampWinterScenery(ctx,"scrub",o.x,o.y,w)||drawNeighborhood(ctx,4,o.x,o.y,w,w*.68,flip)
  }
  // No placeholder white flower mats or procedural reeds in winter.
  if(["reeds","fallenlog"].includes(o.kind))return true;
  return false
 }
 function drawDetail(ctx,index,x,y,w,h,flip=false,alpha=1){
  if(!ctx?.drawImage)return false;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha=(typeof ctx.globalAlpha==="number"?ctx.globalAlpha:1)*alpha;
  if(flip){ctx.translate(Math.round(x),0);ctx.scale(-1,1);
   ctx.drawImage(detail,index*72,0,72,72,Math.round(-w/2),Math.round(y-h),Math.round(w),Math.round(h))}
  else ctx.drawImage(detail,index*72,0,72,72,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));
  ctx.restore();return true
 }
 function drawStatic(ctx,s){
  if(s?.id==="village_notice_post"&&stampWinterScenery(ctx,"sign",s.cx,s.cy,126))return true;
  if(s?.material==="lantern-post"&&winter(s.cx,s.cy))
   return drawNeighborhood(ctx,7,s.cx,s.cy,108,169);
  if(!s||!["tree-trunk","pine-trunk"].includes(s.material)||!winter(s.cx,s.cy))return false;
  return drawFeature(ctx,{id:s.id,kind:s.material==="pine-trunk"?"pine":"oak",
   x:s.cx,y:s.cy,radius:s.radius,variant:Math.abs(Math.floor(s.cx/73))%2})
 }
 function drawHub(ctx,h){
  if(!coveredHub(h)||h.kind!=="smithy")return false;
  if(workshopScenery&&workshopBounds){
   drawWorkshop(ctx);
   return true
  }
  return stamp(ctx,1,h.x,h.y,410,355,false,1,2)
 }
 function drawWorkshop(ctx){
  const [left,top,right,bottom]=workshopBounds;
  const height=(bottom-top)*1.09;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(workshopScenery,left-22,bottom-height,right-left+44,height);
  ctx.restore()
 }
 // The clear lane between the existing spruce roots is only 70 units
 // wide. Bend towards it early, then turn onto the recessed doorstep.
 function workshopApproach(t){
  const [x,y]=workshopNode,lane=workshopDoor.y+165;
  return [x+(workshopDoor.x-x)*t,
   lane+(y-lane)*Math.max(0,1-t/.22)**2-84*Math.max(0,(t-.76)/.24)**2]
 }
 function drawWorkshopGround(ctx,bounds){
  if(!workshopScenery||!workshopBounds||!workshopNode||
     typeof ctx.createRadialGradient!=="function")return;
  const [left,top,right,bottom]=workshopBounds,[entryX,entryY]=workshopNode;
  if(entryX-160>bounds[2]||right+190<bounds[0]||top-200>bounds[3]||entryY+210<bounds[1])return;
  ctx.save();
  const span=right-left,depth=bottom-top;
  // An apron on the original dry doorstep leads toward the already
  // collision-backed southwest face. The inspect point stays put.
  for(let col=0;col<31;col++)for(let row=-1;row<=1;row++){
   const n=Math.sin(col*1.8+row*5.49),t=(col+Math.abs(row)*.45)/31;
   const [cx,cy]=workshopApproach(t),x=cx+n*3,y=cy+row*19+n*3-8;
   if(footprint.blocked(x+15,y+8,8)||geometry.waterAt(x+15,y+8,8))continue;
   const width=30+n*3,height=16+n*2;
   ctx.save();ctx.beginPath();ctx.moveTo(x+4,y+n*2);ctx.lineTo(x+width*.83,y);
   ctx.lineTo(x+width,y+height*.72);ctx.lineTo(x+width*.73,y+height);
   ctx.lineTo(x,y+height*.83);ctx.closePath();ctx.clip();
   ctx.globalAlpha=(.53+.18*t)*(1-Math.abs(row)*.34);
   ctx.drawImage(ground,(col%4)*32,64,32,32,x,y,width,height);
   ctx.restore()
  }
  ctx.translate(left+span*.57,bottom-24);ctx.scale(span*.58,depth*.14);
  const shade=ctx.createRadialGradient(0,0,.18,0,0,1);
  shade.addColorStop(0,"rgba(33,43,57,.60)");
  shade.addColorStop(.7,"rgba(33,43,57,.31)");
  shade.addColorStop(1,"rgba(33,43,57,0)");
  ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);
  ctx.restore()
 }
 function drawSetpieces(ctx,bounds,objects){
  let count=0;
  for(const o of objects||[]){
   if(!coveredSetpiece(o))continue;
   if(o.x<bounds[0]-500||o.x>bounds[2]+500||o.y<bounds[1]-500||o.y>bounds[3]+500)continue;
   if(paintWinterScenery(ctx,o)){count++;continue}
   if(o.kind==="snow_cottage"){
    if(paintVillageCottage(ctx,o)){count++;continue}
    // Three distinct existing solid footprints receive distinct proportions
    // and a connected painted porch edge, not a detached fence in the square.
    const type=o.seed%4,flipped=type===1,
     w=Math.min(415,330+o.r*.45+(type-1)*19),
     h=Math.min(380,295+o.r*.38+(type===2?15:0));
    if(stamp(ctx,1,o.x,o.y,w,h,flipped,1,type))count++;
    const accent=type===1?6:5,side=type===1?-.40:.40;
    drawNeighborhood(ctx,accent,o.x+o.r*side,o.y-o.r*.06,
     o.r*(type===1?.72:.96),o.r*(type===1?.61:.67),flipped,.89);
    if(type!==2)drawNeighborhood(ctx,4,o.x-o.r*.62,o.y-o.r*.06,
     o.r*.66,o.r*.42,type===1,.9)
   }
   if(o.kind==="brazier"&&drawNeighborhood(ctx,7,o.x,o.y,89,132))count++;
   if(o.kind==="sign"&&drawDetail(ctx,2,o.x,o.y,66,111))count++;
   if(o.kind==="bridge_post"&&drawDetail(ctx,0,o.x,o.y,230,172))count++
  }
  return count
 }

 function groundRow(material){
  return material==="road"||material==="dirt"?1:
   ["stone","frost","cliff","ruin"].includes(material)?2:
   material==="thaw"?3:0
 }
 function groundIndex(material,gx,gy){
  const row=groundRow(material);
  let n=Math.imul(gx+317,73428767)^Math.imul(gy-29,192486581)^row*0x45d9f3b;
  n=(n^(n>>>16))>>>0;
  return row*4+(n%4)
 }
 function paintWatchtowerRear(ctx){
  if(!watchtowerRear||!watchtowerFrame)return;
  const {backX,rearWidth,rearTop,rearHeight}=watchtowerFrame;
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.drawImage(watchtowerRear,backX-rearWidth*.5,rearTop,rearWidth,rearHeight);
  ctx.restore()
 }
 function paintWorldscarStone(ctx,frame,contact){
  const {x,footY,width,height,foot,radius,source}=frame;
  ctx.save();
  if(contact&&typeof ctx.createRadialGradient==="function"){
   ctx.translate(x+radius*.13,footY-6);ctx.scale(radius*1.05,radius*.46);
   const shade=ctx.createRadialGradient(0,0,.20,0,0,1);
   shade.addColorStop(0,"rgba(35,25,40,.55)");shade.addColorStop(.62,"rgba(35,25,40,.19)");
   shade.addColorStop(1,"rgba(35,25,40,0)");ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);
   ctx.restore();ctx.save()
  }
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(worldscarStones,...source.slice(0,4),x-width*.5,footY-foot,width,height);
  ctx.restore()
 }
 const railGeometry=new Map(geometry.solids.filter(solid=>solid.shape==="segment"&&solid.material==="railing")
  .map(solid=>{
   const [ax,ay]=solid.a,[bx,by]=solid.b,dx=bx-ax,dy=by-ay;
   const length=Math.hypot(dx,dy),count=Math.max(1,Math.ceil(length/318));
   const ravine=solid.id.startsWith("ravine");
   const nodes=Array.from({length:count+1},(_,i)=>{
    const fraction=(i+(i>0&&i<count?Math.sin(i*2.17+length)*.13:0))/count;
    return [ax+dx*fraction,ay+dy*fraction]
   });
   return [solid.id,{solid,nodes,frames:WINTER_RAIL_FRAMES[ravine?1:0]}]
  }));
 function paintRailing(ctx,rail,bounds,contact=true){
  if(!landmarkRails||typeof ctx.transform!=="function")return false;
  const {nodes,frames,solid}=rail;
  const [x0,y0,x1,y1]=bounds;
  ctx.save();ctx.imageSmoothingEnabled=true;
  for(let i=1;i<nodes.length;i++){
   const [x,y]=nodes[i-1],[tx,ty]=nodes[i];
   if(Math.min(x,tx)>x1+100||Math.max(x,tx)<x0-100||Math.min(y,ty)>y1+155||Math.max(y,ty)<y0-100)continue;
   const dx=tx-x,dy=ty-y,length=Math.hypot(dx,dy),source=frames[i%2];
   if(!length)continue;
   ctx.save();ctx.translate(x,y);
   // The poles stay vertical in the camera even where the rails run diagonally.
   ctx.transform(dx/length,dy/length,0,1,0,0);
   ctx.drawImage(landmarkRails,...source,-7,-101,length+14,65);
   ctx.restore()
  }
  for(let i=0;i<nodes.length;i++){
   const [x,y]=nodes[i];
   if(x<x0-110||x>x1+110||y<y0-105||y>y1+160)continue;
   const [sx,sy,sw,sh,footX,footY]=frames[2+i%2];
   const height=128+Math.sin(i*2.39)*9,width=height*sw/sh;
   if(contact)window.VeilwardHollowreachArt?.paintTreeContact?.(ctx,{x,y,radius:solid.radius*.82},.72);
   ctx.drawImage(landmarkRails,sx,sy,sw,sh,x-width*footX,y-height*footY,width,height)
  }
  ctx.restore();return true
 }
 function drawLandmarkRailForeground(ctx,player){
  if(!landmarkRails)return;
  for(const rail of railGeometry.values()){
   const {solid}=rail,point=window.VeilwardGeometry.closest(player.x,player.y,solid.a,solid.b);
   const footY=solid.a[1]+(solid.b[1]-solid.a[1])*point.t;
   if(point.d>solid.radius+85||player.y>=footY)continue;
   const bounds=[player.x-56,player.y-118,player.x+56,player.y+13];
   ctx.save();ctx.beginPath();ctx.rect(bounds[0],bounds[1],112,131);ctx.clip();
   paintRailing(ctx,rail,bounds,false);
   ctx.restore()
  }
 }
 function paintLandmarkSolid(ctx,solid,bounds){
  const rail=railGeometry.get(solid.id);
  if(rail&&bounds&&paintRailing(ctx,rail,bounds))return true;
  const stone=worldscarStones&&worldscarStoneFrames.get(solid.id);
  if(stone){paintWorldscarStone(ctx,stone,true);return true}
  if(watchtowerNative&&watchtowerFrame&&solid.id==="old_crown_tower"){
   const {x,footY,width,height,foot}=watchtowerFrame;
   paintWatchtowerRear(ctx);
   ctx.save();ctx.imageSmoothingEnabled=true;
   ctx.drawImage(watchtowerNative,x-width*.5,footY-foot,width,height);
   ctx.restore();return true
  }
  if(northwatchMemorial&&memorialFrame&&solid.id==="northwatch_plinth"){
   const {x,footY,width,height,foot}=memorialFrame;
   if(typeof ctx.createRadialGradient==="function"){
    ctx.save();ctx.translate(x+11,footY-1);ctx.scale(width*.56,height*.077);
    const contact=ctx.createRadialGradient(0,0,.18,0,0,1);
    contact.addColorStop(0,"rgba(28,40,53,.38)");
    contact.addColorStop(.60,"rgba(28,40,53,.18)");
    contact.addColorStop(1,"rgba(28,40,53,0)");
    ctx.fillStyle=contact;ctx.fillRect(-1,-1,2,2);ctx.restore()
   }
   ctx.save();ctx.imageSmoothingEnabled=true;
   ctx.drawImage(northwatchMemorial,x-width*.5,footY-foot,width,height);
   ctx.restore();return true
  }
  const ravineLamp=RAVINE_LAMP_CELLS.get(solid.id);
  const fallsLamp=FALLS_LAMP_CELLS.get(solid.id);
  if(ravineLamps&&ravineLamp!==undefined){
   const {cx,cy,radius}=solid,width=radius*1.78,height=radius*2.7;
   ctx.save();ctx.imageSmoothingEnabled=true;
   ctx.drawImage(ravineLamps,ravineLamp*RAVINE_LAMP_WIDTH,0,RAVINE_LAMP_WIDTH,RAVINE_LAMP_HEIGHT,
    cx-width*.5,cy-height*RAVINE_LAMP_FOOT_Y/RAVINE_LAMP_HEIGHT,width,height);
   ctx.restore();return true
  }
  if(fallsLamps&&fallsLamp!==undefined){
   const {cx,cy,radius}=solid;
   const scale=radius*3.2/FALLS_LAMP_HEIGHT;
   const width=FALLS_LAMP_WIDTH*scale,height=FALLS_LAMP_HEIGHT*scale;
   ctx.save();
   if(typeof ctx.createRadialGradient==="function"){
    ctx.translate(cx,cy);ctx.scale(radius*.89,radius*.34);
    const contact=ctx.createRadialGradient(0,0,.12,0,0,1);
    contact.addColorStop(0,"rgba(28,25,23,.63)");
    contact.addColorStop(1,"rgba(28,25,23,0)");
    ctx.fillStyle=contact;ctx.fillRect(-1,-1,2,2);
    ctx.restore();ctx.save()
   }
   ctx.imageSmoothingEnabled=true;
   ctx.drawImage(fallsLamps,fallsLamp*FALLS_LAMP_WIDTH,0,FALLS_LAMP_WIDTH,FALLS_LAMP_HEIGHT,
    cx-width*.5,cy-FALLS_LAMP_FOOT_Y*scale,width,height);
   ctx.restore();return true
  }
  if(!landmarkScenery)return false;
  if(solid.id.startsWith("worldscar_pillar_")||solid.id==="mossmere_shrine"){
   const {cx,cy,radius}=solid;
   if(typeof ctx.createRadialGradient==="function"){
    ctx.save();ctx.translate(cx+radius*.19,cy+radius*.27);ctx.scale(radius*1.15,radius*.47);
    const shade=ctx.createRadialGradient(0,0,.23,0,0,1);
    shade.addColorStop(0,"rgba(34,27,39,.52)");shade.addColorStop(1,"rgba(34,27,39,0)");
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore()
   }
   return stampLandmark(ctx,solid.id,cx,cy+radius*.46,radius*1.82)
  }
  const kind=solid.id==="northwatch_plinth"?"memorial":
   solid.id==="old_crown_tower"?"watchtower":null;
  if(!kind)return false;
  const xs=solid.polygon.map(point=>point[0]),ys=solid.polygon.map(point=>point[1]);
  const left=Math.min(...xs),right=Math.max(...xs);
  return stampLandmark(ctx,kind,(left+right)*.5,Math.max(...ys),(right-left)*.92)
 }
 function paintLandmarkHub(ctx,hub){
  if(smugglersThreshold&&caveFrame&&hub.id==="smuggler_cave"){
   const {x,footY,width,height,foot}=caveFrame;
   ctx.save();
   if(typeof ctx.createRadialGradient==="function"){
    ctx.translate(x+20,footY-7);ctx.scale(width*.61,height*.15);
    const shade=ctx.createRadialGradient(0,0,.19,0,0,1);
    shade.addColorStop(0,"rgba(42,31,24,.57)");shade.addColorStop(.61,"rgba(42,31,24,.23)");
    shade.addColorStop(1,"rgba(42,31,24,0)");ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);
    ctx.restore();ctx.save()
   }
   ctx.imageSmoothingEnabled=true;
   ctx.drawImage(smugglersThreshold,x-width*.5,footY-foot,width,height);
   ctx.restore();return true
  }
  if(!landmarkScenery)return false;
  if(hub.id==="mossmere_island"&&hasMossmereShrine)return true;
  if(["monument","watchtower","arcane"].includes(hub.kind))return true;
  if(hub.kind==="cave"){
   // Its apron sits east of the trail junction. Keep both existing
   // northwest and southwest approaches readable through the viewport.
   return stampLandmark(ctx,"cave",hub.x+hub.r*.34,hub.y-24,hub.r*.65)
  }
  return false
 }
 function paintWetlandReeds(ctx,object){
  if(object.kind!=="reeds")return false;
  const region=footprint.regionAt(object.x,object.y)?.id;
  if(region!=="mossmere"&&region!=="greenwood_falls")return false;
  return stampLandmark(ctx,"reeds",object.x,object.y,object.radius*(region==="mossmere"?2.5:2.08),(object.variant??0)>.5)
 }
 function coversGround(x,y){return PAINTED_GROUND_REGIONS.has(footprint.regionAt(x,y)?.id)}
 function paintGroundCell(ctx,material,gx,gy,x,y,size){
  const cx=x+size*.5,cy=y+size*.5;
  if(!coversGround(cx,cy)||!PAINTED_MATERIALS.has(material))return false;
  const softGround=["snow","thaw","moss","grass","wetland"].includes(material);
  const snow=softGround&&!winter(cx,cy)&&climate.sample?.(cx,cy)?.snow;
  const blend=typeof snow==="number"?Math.max(0,Math.min(1,(snow-.42)/.40)):null;
  const row=blend===null?groundRow(material):3;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.fillStyle=row===0?"#c4d4e1":row===1?"#aeb4bd":row===2?"#a5afc2":blend===null?"#b0c1bf":"#758d76";
  ctx.fillRect(x,y,size,size);
  ctx.globalAlpha=blend!==null?.45:row===0?.64:row===1?.67:.72;
  if(groundPlates?.[row]){
   // Global modulo means the exact same source pixels meet across EVERY
   // streamed chunk; no chunk-local randomness or repeating 96px frames.
   const px=((gx%PLATE_CELLS)+PLATE_CELLS)%PLATE_CELLS*PLATE_CELL;
   const py=((gy%PLATE_CELLS)+PLATE_CELLS)%PLATE_CELLS*PLATE_CELL;
   ctx.drawImage(groundPlates[row],px,py,PLATE_CELL,PLATE_CELL,x,y,size,size);
   if(blend>0){
    ctx.globalAlpha=blend*.93;
    ctx.drawImage(groundPlates[0],px,py,PLATE_CELL,PLATE_CELL,x,y,size,size)
   }
  }else{
   const cell=groundIndex(material,gx,gy);
   ctx.drawImage(ground,(cell%4)*32,row*32,32,32,x,y,size,size)
  }
  ctx.restore();return true
 }
 let stonePattern=null;
 function paintedRoad(ctx,e,bounds){
  const from=nodes.get(e.from),to=nodes.get(e.to);
  const m=e.path[Math.floor(e.path.length/2)];
  const paintedEnds=PAINTED_GROUND_REGIONS.has(from?.region)&&PAINTED_GROUND_REGIONS.has(to?.region);
  if(!m||(!winter(m[0],m[1])&&!paintedEnds)||e.crossing||
     e.kind==="stairs"||e.slope==="stairs"||e.kind==="switchback"||e.slope==="switchback")return false;
  // R7: a worn snowbound lane follows the EXACT original route, never a new
  // invented walking corridor. Tiny visual bends stay well within its bounds.
  const center=[];
  for(const [a,b,prior,len] of e.parts){
   if(len<1)continue;
   const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,
    nx=-dy,ny=dx,n=Math.max(1,Math.ceil(len/70));
   for(let i=0;i<=n;i++){
    if(center.length&&i===0)continue;
    const t=i/n,dist=prior+t*len;
    const bend=Math.sin(Math.PI*t)*(Math.sin(dist*.019+e.id.length*.71)*4+
     Math.sin(dist*.041+e.id.length*.27)*2);
    center.push([a[0]+dx*len*t+nx*bend,a[1]+dy*len*t+ny*bend])
   }
  }
  if(center.length<2)return false;
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  function stroke(color,width,opacity=1){
   ctx.globalAlpha=opacity;
   ctx.beginPath();
   center.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  // Bleed the illustrated road material into the snow with layered, low-
  // contrast shoulders, not an uninterrupted white-edged concrete ribbon.
  stroke("#8797ac",e.halfWidth*1.23,.075);
  stroke("#dbe1e5",e.halfWidth*1.02,.17);
  stroke("#91a0b0",e.halfWidth*.84,.19);
  if(!stonePattern&&typeof ctx.createPattern==="function"&&
    typeof document!=="undefined"&&document.createElement){
   const tile=groundPlates?.[1]||document.createElement("canvas");
   if(!groundPlates?.[1]){
    tile.width=32;tile.height=32;
    const c=tile.getContext("2d");
    c.drawImage(ground,32,32,32,32,0,0,32,32)
   }
   stonePattern=ctx.createPattern(tile,"repeat")
  }
  stroke(stonePattern||"#a7acb6",e.halfWidth*.60,.51);
  stroke("#d9e0e5",e.halfWidth*.20,.13);
  // Brushed snow berms are aligned to the EXACT existing physical route;
  // continuous roadside brush strokes visually connect the route to the
  // weathered winter ground without adding unwalkable decorative fences.
  const villageNode=nodes.get("village");
  const localCenter=villageNode?.point.map(v=>v*model.worldDesign.worldUnitScale);
  if(localCenter){
   for(const [a,b,prior,len] of e.parts){
    if(!len)continue;
    const segments=Math.ceil(len/108),dx=(b[0]-a[0])/len,
     dy=(b[1]-a[1])/len,nx=-dy,ny=dx;
    for(let i=0;i<=segments;i++){
     const u=i/segments,wx=a[0]+(b[0]-a[0])*u,wy=a[1]+(b[1]-a[1])*u;
     if(Math.hypot(wx-localCenter[0],wy-localCenter[1])>2050)continue;
     if(bounds&&(wx<bounds[0]-130||wx>bounds[2]+130||
       wy<bounds[1]-130||wy>bounds[3]+130))continue;
     const n=Math.sin((prior+len*u)*.033+e.id.length*.59);
     if(n<-.4)continue;
     for(const sign of [-1,1]){
      const side=e.halfWidth*.52+12,xx=wx+nx*side*sign,yy=wy+ny*side*sign;
      if(geometry.waterAt(xx,yy,0)||geometry.obstacle(xx,yy,0))continue;
      const ww=22+12*(1+n),hh=7+3.5*(1+n);
      ctx.save();ctx.translate(xx,yy);ctx.scale(ww,hh);
      ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);
      ctx.fillStyle="rgba(64,92,122,.15)";ctx.fill();
      ctx.restore();
      ctx.save();ctx.translate(xx-4,yy-5);ctx.scale(ww*.94,hh*.83);
      ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);
      ctx.fillStyle="rgba(226,236,239,.43)";ctx.fill();
      ctx.restore()
     }
    }
   }
  }
  ctx.restore();
  return true
 }
 function decorateRoute(ctx,e,bounds){
  if(e.crossing&&e.kind==="bridge"){
   const center=e.path[Math.floor(e.path.length/2)];
   if(center&&winter(center[0],center[1])&&e.total<820)
    drawDetail(ctx,0,center[0],center[1],e.halfWidth*2.15,e.halfWidth*1.56)
  }
  if(e.kind!=="stairs"&&e.slope!=="stairs")return;
  for(const [a,b,,len] of e.parts){
   const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
   if(!winter(x,y)||x<bounds[0]-350||x>bounds[2]+350||
    y<bounds[1]-350||y>bounds[3]+350)continue;
   drawDetail(ctx,1,x,y,Math.max(170,e.halfWidth*1.6),Math.min(300,Math.max(160,len*.6)))
  }
 }

 // Isolated landscape sprites follow AUTHORITATIVE rock/tree geometry.
 // The atlas is not a collidable invisible prop collection or flat screenshot.
 function drawEnvironment(ctx,index,x,y,w,h,flip=false,alpha=1){
  if(!environment||!ctx?.drawImage||index<0||index>3)return false;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha=(typeof ctx.globalAlpha==="number"?ctx.globalAlpha:1)*alpha;
  const ww=Math.round(w),hh=Math.round(h);
  if(flip){
   ctx.translate(Math.round(x),0);ctx.scale(-1,1);
   ctx.drawImage(environment,index*144,0,144,144,Math.round(-ww/2),Math.round(y-hh),ww,hh)
  }else{
   ctx.drawImage(environment,index*144,0,144,144,
    Math.round(x-ww/2),Math.round(y-hh),ww,hh)
  }
  ctx.restore();return true
 }
 function drawSourceWinterDrifts(ctx,bounds){
  if(!environment)return 0;
  let n=0;
  for(const id of ["hollowreach_west_snow_terrace",
   "hollowreach_north_terrace","hollowreach_west_lower_lip"]){
   const rock=(geometry.solids||[]).find(o=>o.id===id);
   if(!rock?.polygon)continue;
   const xs=rock.polygon.map(p=>p[0]),ys=rock.polygon.map(p=>p[1]);
   const x=(Math.min(...xs)+Math.max(...xs))*.5+22,
    y=Math.max(...ys)+56;
   if(x+250<bounds[0]||x-250>bounds[2]||
      y+170<bounds[1]||y-170>bounds[3])continue;
   // A low, passable lip under the actual rock footprint, painted before
   // the original road material. This is not a new boulder/collider.
   if(drawEnvironment(ctx,3,x,y,310,160,id.includes("north"),.56))n++
  }
  return n
 }
 function drawCliff(ctx,s){
  if(!s||s.material!=="cliff-face"||!s.polygon?.length)return false;
  const pts=s.polygon,cx=pts.reduce((sum,p)=>sum+p[0],0)/pts.length,
    cy=pts.reduce((sum,p)=>sum+p[1],0)/pts.length;
  if(!winter(cx,cy))return false;
  const left=Math.min(...pts.map(p=>p[0])),right=Math.max(...pts.map(p=>p[0])),
    top=Math.min(...pts.map(p=>p[1])),foot=Math.max(...pts.map(p=>p[1]));
  // Physical snowy cliffs can now use a fuller illustrated face. We only
  // replace three *existing* winter polygon blockers. The foot anchor
  // shares the source polygon; all other terrain keeps its prior renderer.
  const richer=(s.id==="hollowreach_west_snow_terrace"||
   s.id==="hollowreach_north_terrace"||
   s.id==="hollowreach_west_lower_lip");
  if(s.id==="hollowreach_west_lower_lip"&&stampWinterScenery(ctx,"ledge",cx,foot+14,right-left))return true;
  if(richer&&environment){
   const span=right-left,depth=foot-top,
    width=Math.min(960,Math.max(410,span*1.03)),
    height=Math.min(740,Math.max(400,Math.max(depth*1.17,width*.78)));
   const kind=s.id==="hollowreach_north_terrace"||s.id==="hollowreach_west_lower_lip"?1:0;
   if(drawEnvironment(ctx,kind,cx,foot+36,width,height,s.id==="hollowreach_west_lower_lip",.97))return true
  }
  const span=right-left,segments=Math.max(1,Math.min(40,Math.ceil(span/148)));
  const width=Math.min(330,Math.max(185,span/segments*1.45));
  // A wide, soft-grounded shadow and snow wash bind this real rock mass to
  // the surrounding winter terrain. Only the original polygon is solid.
  if(typeof ctx.createRadialGradient==="function"){
   ctx.save();ctx.translate(cx,foot+8);
   ctx.scale(Math.max(130,span*.77),Math.max(70,(foot-top)*.54));
   const shade=ctx.createRadialGradient(0,0,.08,0,0,1);
   shade.addColorStop(0,"rgba(43,69,103,.24)");
   shade.addColorStop(.48,"rgba(82,111,143,.13)");
   shade.addColorStop(1,"rgba(149,174,200,0)");
   ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  ctx.save();ctx.beginPath();
  pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
  ctx.closePath();ctx.clip();
  // An escarpment is one source-backed rock mass, not independent sticker props:
  // stagger painted glacial rock beneath a continuous snow cornice. Everything
  // is clipped to the same impassable polygon that the player collides with.
  ctx.fillStyle="#394c63";ctx.fillRect(left,top,right-left,foot-top);
  for(let i=0;i<segments;i++){
   const x=left+span*(i+.5)/segments;
   const shift=((i%3)-1)*Math.min(12,(foot-top)*.06);
   const height=Math.max(195,Math.min(350,width*.95));
   drawNeighborhood(ctx,2+i%2,x,foot+shift,width,height,i%2===1,.98)
  }
  // Deep cracks run through (not outside) the actual rock collider.
  for(let i=0;i<segments*2;i++){
   const x=left+(i+.42)*span/(segments*2),fract=Math.sin(i*7.37+cx*.013);
   const y=top+(foot-top)*(.36+.36*((fract+1)*.5));
   ctx.beginPath();ctx.moveTo(x-12,y-28);ctx.lineTo(x+fract*12,y-3);
   ctx.lineTo(x+fract*8+4,y+18);
   ctx.strokeStyle="rgba(31,48,67,.31)";ctx.lineWidth=3.5;ctx.stroke()
  }
  // Top snow is a continuous terrace lip across source edge 0→1.
  const a=pts[0],b=pts[1],dx=b[0]-a[0],dy=b[1]-a[1];
  const ledgeLength=Math.hypot(dx,dy),steps=Math.max(3,Math.ceil(ledgeLength/48));
  ctx.beginPath();
  for(let i=0;i<=steps;i++){
   const t=i/steps,px=a[0]+dx*t,py=a[1]+dy*t;
   const drift=Math.sin(t*Math.PI*6+cx*.019)*3.5+Math.cos(t*Math.PI*13)*2;
   i?ctx.lineTo(px,py+24+drift):ctx.moveTo(px,py+24+drift)
  }
  for(let i=steps;i>=0;i--){
   const t=i/steps,px=a[0]+dx*t,py=a[1]+dy*t;
   const drift=Math.sin(t*Math.PI*5+cx*.011)*3;
   ctx.lineTo(px,py+4+drift)
  }
  ctx.closePath();ctx.fillStyle="rgba(204,224,236,.91)";ctx.fill();
  ctx.beginPath();
  for(let i=0;i<=steps;i++){
   const t=i/steps,px=a[0]+dx*t,py=a[1]+dy*t;
   const drift=Math.sin(t*Math.PI*5+cx*.011)*3;
   i?ctx.lineTo(px,py+4+drift):ctx.moveTo(px,py+4+drift)
  }
  ctx.strokeStyle="rgba(248,251,246,.89)";ctx.lineWidth=7;ctx.stroke();
  ctx.restore();
  // Irregular snow skirting lies on existing ground outside the physical
  // escarpment, so there is no invisible extra wall at the stone/snow seam.
  if(pts.length>=4){
   const l=pts[3],r=pts[2],dx=r[0]-l[0],dy=r[1]-l[1];
   const steps=Math.max(3,Math.ceil(Math.hypot(dx,dy)/54));
   ctx.beginPath();
   for(let i=0;i<=steps;i++){
    const t=i/steps,xx=l[0]+dx*t,yy=l[1]+dy*t;
    const frost=Math.sin(t*15+cx*.007)*5+Math.cos(t*23+cy*.015)*3;
    i?ctx.lineTo(xx,yy-5+frost):ctx.moveTo(xx,yy-5+frost)
   }
   for(let i=steps;i>=0;i--){
    const t=i/steps,xx=l[0]+dx*t,yy=l[1]+dy*t;
    const frost=Math.sin(t*17+cx*.014)*6;
    ctx.lineTo(xx,yy+17+frost)
   }
   ctx.closePath();ctx.fillStyle="rgba(221,231,236,.67)";ctx.fill();
   ctx.beginPath();ctx.moveTo(l[0],l[1]-6);
   ctx.lineTo(r[0],r[1]-6);
   ctx.strokeStyle="rgba(245,249,246,.48)";ctx.lineWidth=4;ctx.stroke()
  }
  return true
 }
 function drawForeground(ctx,player){
  if(!winter(player.x,player.y))return false;
  if(hollowreach){
   const art=window.VeilwardHollowreachArt;
   const bounds=[player.x-355,player.y-88,player.x+355,player.y+560];
   const trees=[...footprint.cells(bounds,0),...footprint.groves(bounds,0),
    ...geometry.solids.filter(s=>s.material==="pine-trunk"||s.material==="tree-trunk")
     .map(s=>({...s,x:s.cx,y:s.cy,kind:"pine",variant:Math.abs(Math.floor(s.cx/73))%2}))];
   const seen=new Set();
   for(const tree of trees.sort((a,b)=>a.y-b.y)){
    if(!["pine","oak"].includes(tree.kind)||seen.has(tree.id)||tree.y<=player.y||
       Math.abs(tree.x-player.x)>350||!winter(tree.x,tree.y))continue;
    seen.add(tree.id);
    const growth=hollowreach.canopyScale(tree);
    const dimensions=art.treeDimensions(tree,growth);
    const frame=winterSpruceFrame(tree,dimensions.height*.93),frostFir=frostbridgeWestFir(tree);
    const {width,height}=frame||frostFir||dimensions;
    if(Math.abs(tree.x-player.x)>width*.63+48||tree.y-height>player.y+12)continue;
    // The cached tree remains in the normal terrain order. Mask only the
    // character pixels where a rooted tree in front crosses their silhouette.
    ctx.save();ctx.beginPath();ctx.rect(player.x-48,player.y-112,96,125);ctx.clip();
    ctx.globalAlpha=.86;
    if(frame)paintRootedScenery(ctx,frame);
    else if(frostFir)window.VeilwardIllustration.paintFrostbridgeFir(ctx,tree,frostFir);
    else art.paintWinterTree(ctx,tree,growth);
    ctx.restore();
   }
   return true
  }
  const bounds=[player.x-310,player.y-270,player.x+310,player.y+300];
  for(const o of [...footprint.cells(bounds),...footprint.groves(bounds)]){
   if(!["pine","oak"].includes(o.kind)||o.y<=player.y||
    o.y-player.y>o.radius*1.4||Math.abs(o.x-player.x)>o.radius*1.25)continue;
   // Soft canopy occlusion only when a tree lies physically in front of hero.
   drawNeighborhood(ctx,winterVariant(o),o.x,o.y,Math.min(385,Math.max(160,o.radius*3.85))*.73,
    Math.min(385,Math.max(160,o.radius*3.85)),(o.variant??0)>.5,.19)
  }
  return true
 }
 function paintSmugglersScenery(ctx,o){
  const source=smugglersScenery&&o.anchor==="cave_mouth"&&SMUGGLERS_SCENERY_CELLS.get(o.kind);
  if(!source)return false;
  const isBrazier=o.kind==="brazier";
  const width=o.r*(isBrazier?2.62:3.04),height=width*source[3]/source[2];
  const footY=o.y+o.r*.37,left=o.x-width*.5,top=footY-height*.972;
  ctx.save();
  if(typeof ctx.createRadialGradient==="function"){
   ctx.translate(o.x+o.r*.10,footY-2);ctx.scale(width*.53,Math.max(12,height*.13));
   const shade=ctx.createRadialGradient(0,0,.15,0,0,1);
   shade.addColorStop(0,"rgba(39,29,22,.49)");shade.addColorStop(1,"rgba(39,29,22,0)");
   ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();ctx.save()
  }
  ctx.imageSmoothingEnabled=true;ctx.drawImage(smugglersScenery,...source,left,top,width,height);
  ctx.restore();return true
 }
 function thawCampFrame(o){
  const source=THAW_CAMP_CELLS.get(o.kind);
  if(!source||o.anchor!=="thaw_camp")return null;
  const tent=o.kind==="canvas_tent";
  const width=o.r*(tent?2.77:3.05),height=width*source[3]/source[2];
  const footY=o.y+o.r*(tent?.50:.32),left=o.x-width*.5,top=footY-height*.972;
  return {source,left,top,x:o.x,footY,width,height,foot:height*.972,anchorMax:.79}
 }
 function hollowreachCottageFrame(o){
  if(architectureExperiment||!hollowreachCottages||o.kind!=="snow_cottage"||
   (o.anchor!=="village"&&o.anchor!=="joren"))return null;
  const cell=HOLLOWREACH_COTTAGE_CELLS.get(o.seed);
  if(!cell)return null;
  const [sx,sy,sourceWidth,sourceHeight,width]=cell;
  const height=width*sourceHeight/sourceWidth,footY=o.y+o.r*.25,foot=height*.98;
  return {source:[sx,sy,sourceWidth,sourceHeight],x:o.x,left:o.x-width*.5,top:footY-foot,footY,width,height,foot,fitFromPlayer:true,anchorMax:.84,topClearance:.155}
 }
 function hollowreachCottageLights(o){
  const frame=hollowreachCottageFrame(o);
  if(!frame)return null;
  return HOLLOWREACH_COTTAGE_WINDOWS.get(o.seed).map(([x,y])=>({
   x:frame.left+frame.width*x,y:frame.top+frame.height*y,radius:68
  }))
 }
 function paintVillageCottage(ctx,o,contact=true){
  const frame=hollowreachCottageFrame(o);
  return frame?paintShelterScenery(ctx,hollowreachCottages,o,frame,contact):false
 }
 function coldpineLodgeFrame(o){
  const source=coldpineLodgeScenery&&o.anchor==="colp_lodge"&&COLDPINE_LODGE_CELLS.get(o.kind);
  if(!source)return null;
  const lodge=o.kind==="snow_cottage";
  const width=o.r*(lodge?3.46:3.18),height=width*source[3]/source[2];
  const footY=o.y+o.r*(lodge?.48:.30),foot=height*.976;
  return {source,x:o.x,left:o.x-width*.5,top:footY-foot,footY,width,height,foot,anchorMax:.79,fitFromPlayer:true}
 }
 function paintThawCampScenery(ctx,o,contact=true){
  const frame=thawCampScenery&&thawCampFrame(o);
  return frame?paintShelterScenery(ctx,thawCampScenery,o,frame,contact):false
 }
 function paintColdpineScenery(ctx,o,contact=true){
  const frame=coldpineLodgeFrame(o);
  return frame?paintShelterScenery(ctx,coldpineLodgeScenery,o,frame,contact):false
 }
 function paintShelterScenery(ctx,image,o,frame,contact){
  const {source,left,top,footY,width,height}=frame;
  ctx.save();
  if(contact&&typeof ctx.createRadialGradient==="function"){
   ctx.translate(o.x+o.r*.08,footY-3);ctx.scale(width*.61,height*.19);
   const shade=ctx.createRadialGradient(0,0,.14,0,0,1);
   shade.addColorStop(0,"rgba(37,31,25,.54)");shade.addColorStop(.58,"rgba(37,31,25,.25)");
   shade.addColorStop(1,"rgba(37,31,25,0)");ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);
   ctx.restore();ctx.save()
  }
  ctx.imageSmoothingEnabled=true;ctx.drawImage(image,...source,left,top,width,height);
  ctx.restore();return true
 }
 function drawMarketForeground(ctx,player,objects){
  if(!marketStalls||!marketNode||Math.abs(player.x-marketNode[0])>560||
   Math.abs(player.y-marketNode[1])>560)return 0;
  let drawn=0;
  for(const stall of objects){
   if(stall.anchor!=="market"||stall.kind!=="market_stall"||stall.y<=player.y)continue;
   const {left,top,width,foot}=marketStallFrame(stall);
   if(player.x<left-34||player.x>left+width+34||player.y<top-6||player.y-105>foot)continue;
   // The cached structure stays in place. Paint over the actor only where
   // the original stall is physically in front of the Wanderer's feet.
   ctx.save();ctx.beginPath();ctx.rect(player.x-38,player.y-113,76,126);ctx.clip();
   paintMarketStall(ctx,stall,true);
   ctx.restore();drawn++
  }
  return drawn
 }
 function drawShelterForeground(ctx,player,objects,anchor,frameFor,paint,managed=false){
  for(const o of objects){
   if(managed&&o.kind==="snow_cottage")continue;
   if(o.anchor!==anchor||o.y<=player.y)continue;
   const frame=frameFor(o);
   if(!frame||player.x<frame.left-34||player.x>frame.left+frame.width+34||player.y<frame.top-6)continue;
   ctx.save();ctx.beginPath();ctx.rect(player.x-38,player.y-113,76,126);ctx.clip();
   paint(ctx,o,false);ctx.restore();return 1
  }
  return 0
 }
 // The actor layer needs only the opaque building art, never the apron
 // shadow, window light or another copy of the terrain beneath it.
 function buildingMask(ctx,o){
  if(o.kind==="workshop"){
   if(!workshopScenery||!workshopBounds)return false;
   drawWorkshop(ctx);return true
  }
  if(o.kind!=="snow_cottage")return false;
  if(paintVillageCottage(ctx,o,false)||paintColdpineScenery(ctx,o,false))return true;
  if(o.anchor==="colp_lodge")return paintWinterScenery(ctx,o);
  return drawSetpieces(ctx,[o.x-500,o.y-500,o.x+500,o.y+500],[o])>0
 }
 function drawArchitectureForeground(ctx,player,objects=[],masked=false){
  // Cached world chunks paint before the actor. A cottage whose BOOTS are
  // closer to camera MUST occlude a character physically behind its roof.
  // Repaint ONLY the correctly-frontmost authored roof, not the whole world.
  if(!player)return 0;
  if(!winter(player.x,player.y)){
   const tower=watchtowerNative&&watchtowerRear&&watchtowerFrame;
   if(tower&&player.y<tower.backY&&player.y>=tower.rearTop&&
    Math.abs(player.x-tower.backX)<tower.rearWidth*.5+25){
    ctx.save();ctx.beginPath();ctx.rect(player.x-38,player.y-113,76,126);ctx.clip();
    paintWatchtowerRear(ctx);ctx.restore();return 1
   }
   if(worldscarStones)for(const stone of worldscarStoneFrames.values()){
    const {x,footY,width,foot}=stone;
    if(player.y>=footY||player.y<footY-foot||Math.abs(player.x-x)>width*.5+29)continue;
    ctx.save();ctx.beginPath();ctx.rect(player.x-38,player.y-113,76,126);ctx.clip();
    paintWorldscarStone(ctx,stone,false);ctx.restore();return 1
   }
   if(thawCampScenery&&thawCampNode&&Math.abs(player.x-thawCampNode[0])<710&&Math.abs(player.y-thawCampNode[1])<530)
    return drawShelterForeground(ctx,player,objects,"thaw_camp",thawCampFrame,paintThawCampScenery);
   if(coldpineLodgeScenery&&coldpineLodgeNode&&Math.abs(player.x-coldpineLodgeNode[0])<680&&Math.abs(player.y-coldpineLodgeNode[1])<545)
    return drawShelterForeground(ctx,player,objects,"colp_lodge",coldpineLodgeFrame,paintColdpineScenery,masked);
   return drawMarketForeground(ctx,player,objects)
  }
  let drawn=0;
  const houses=(objects||[]).filter(o=>o.y>player.y&&
   ((!masked&&coveredSetpiece(o)&&o.kind==="snow_cottage")||(winterScenery&&workshop(o)))).sort((a,b)=>a.y-b.y);
  for(const o of houses){
   const cottage=hollowreachCottageFrame(o);
   if(cottage){
    if(player.x<cottage.left-34||player.x>cottage.left+cottage.width+34||player.y<cottage.top-6)continue;
    ctx.save();ctx.beginPath();ctx.rect(player.x-38,player.y-113,76,126);ctx.clip();
    paintVillageCottage(ctx,o,false);ctx.restore();drawn++;continue
   }
   const type=o.seed%4,w=workshop(o)?o.r*2.35:Math.min(415,330+o.r*.45+(type-1)*19),
    h=workshop(o)?w:Math.min(380,295+o.r*.38+(type===2?15:0));
   if(Math.abs(o.x-player.x)>w*.55+18||
     player.y<o.y-h-30||player.y>o.y+o.r*.08)continue;
   ctx.save();
   if(!paintWinterScenery(ctx,o))drawSetpieces(ctx,[o.x-550,o.y-550,o.x+550,o.y+550],[o]);
   ctx.restore();drawn++
  }
  if(!masked&&workshopScenery&&workshopBounds){
   const [left,top,right]=workshopBounds;
   if(player.x>=left&&player.x<=right&&player.y>=top-180&&player.y<top){
    ctx.save();drawWorkshop(ctx);ctx.restore();drawn++
   }
  }
  return drawn
 }
 function drawVillageAtmosphere(ctx,bounds,objects=[]){
  // Warm light belongs to the painted village structures and physical lamps:
  // one cohesive environment layer, never fake illuminated proxy buildings.
  if(typeof ctx.createRadialGradient!=="function")return 0;
  const sources=[];
  for(const o of objects){
    if(!coveredSetpiece(o)||!["snow_cottage","brazier","sign"].includes(o.kind))continue;
    const windows=hollowreachCottageLights(o);
    if(windows){
     for(const {x,y,radius} of windows)sources.push({x,y,power:.08,r:radius});
     continue
    }
    sources.push({x:o.x+(o.kind==="snow_cottage"?o.r*.28:0),
      y:o.y-(o.kind==="snow_cottage"?o.r*.95:65),
      power:o.kind==="snow_cottage"?.15:.19,r:o.kind==="snow_cottage"?230:155})
  }
  for(const s of geometry.solids||[]){
    if(s.material==="lantern-post"&&winter(s.cx,s.cy))
      sources.push({x:s.cx,y:s.cy-100,power:.18,r:140})
  }
  let painted=0;
  for(const {x,y,r,power} of sources){
    if(x+r<bounds[0]||x-r>bounds[2]||y+r<bounds[1]||y-r>bounds[3])continue;
    ctx.save();
    const glow=ctx.createRadialGradient(x,y,2,x,y,r);
    glow.addColorStop(0,"rgba(255,200,117,"+power+")");
    glow.addColorStop(.42,"rgba(247,186,122,"+(power*.42)+")");
    glow.addColorStop(1,"rgba(238,182,136,0)");
    ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
    ctx.restore();painted++
  }
  return painted
 }
 function handlesWinterSolid(s){
  if(!s)return false;
  if(["pine-trunk","tree-trunk","lantern-post"].includes(s.material))
   return Number.isFinite(s.cx)&&winter(s.cx,s.cy);
  if(s.material==="retaining-wall"&&s.shape==="segment"&&s.a&&s.b){
   return winter((s.a[0]+s.b[0])*.5,(s.a[1]+s.b[1])*.5)
  }
  if(s.material==="cliff-face"&&s.polygon?.length){
   const cx=s.polygon.reduce((total,p)=>total+p[0],0)/s.polygon.length;
   const cy=s.polygon.reduce((total,p)=>total+p[1],0)/s.polygon.length;
   return winter(cx,cy)
  }
  return false
 }
 function drawWinterScene(ctx,bounds,objects=[]){
  // A SINGLE physical feet-Y painter order for authored firs, cliffs,
  // cottages, lanterns and source-defined geometry. Previously cottages
  // were all rendered on top of every tree regardless of actual position.
  const tasks=[];
  const visible=(x,y,pad=440)=>x>=bounds[0]-pad&&x<=bounds[2]+pad&&
    y>=bounds[1]-pad&&y<=bounds[3]+pad;
  const seen=new Set();
  const padding=hollowreach?580:460;
  const features=[...footprint.cells(bounds,padding),...footprint.groves(bounds,padding)];
  for(const o of features){
   if(!winter(o.x,o.y)||!visible(o.x,o.y,padding))continue;
   if(seen.has(o.id))continue;seen.add(o.id);
   if(hollowreach&&(o.kind==="pine"||o.kind==="oak"))
    window.VeilwardHollowreachArt.paintTreeContact(ctx,o,hollowreach.canopyScale(o));
   tasks.push({y:o.y,id:"a"+o.id,paint:()=>drawFeature(ctx,o)})
  }
  for(const h of footprint.source.hubs){
   if(regionOfAnchor(h.anchor)!==region||h.kind!=="smithy")continue;
   const n=nodes.get(h.anchor);if(!n)continue;
   const x=n.point[0]*model.worldDesign.worldUnitScale;
   const y=n.point[1]*model.worldDesign.worldUnitScale;
   if(workshopScenery&&workshopBounds){
    const [left,top,right,bottom]=workshopBounds;
    if(left-40<=bounds[2]&&right+40>=bounds[0]&&top-220<=bounds[3]&&bottom+60>=bounds[1])
     tasks.push({y:bottom,id:"h"+h.anchor,paint:()=>drawWorkshop(ctx)});
    if(visible(x+104,y+54,150))
     tasks.push({y:y+54,id:"s-workshop-sign",paint:()=>stampWinterScenery(ctx,"sign",x+104,y+54,114)});
   }else if(visible(x,y,530))tasks.push({y,id:"h"+h.anchor,
    paint:()=>drawHub(ctx,{...h,x,y})})
  }
  for(const o of objects){
   if(!coveredSetpiece(o)||!visible(o.x,o.y,540))continue;
   tasks.push({y:o.y,id:"o"+o.id,paint:()=>drawSetpieces(ctx,bounds,[o])})
  }
  for(const s of geometry.solids||[]){
   if(!handlesWinterSolid(s))continue;
   const points=s.polygon||null;
   const x=points?points.reduce((a,p)=>a+p[0],0)/points.length:
     s.shape==="segment"?(s.a[0]+s.b[0])*.5:s.cx;
   const y=points?Math.max(...points.map(p=>p[1])):
     s.shape==="segment"?Math.max(s.a[1],s.b[1]):s.cy;
   if(!visible(x,y,650))continue;
   if(hollowreach&&(s.material==="pine-trunk"||s.material==="tree-trunk"))
    window.VeilwardHollowreachArt.paintTreeContact(ctx,{...s,x:s.cx,y:s.cy});
   tasks.push({y,id:"s"+s.id,paint:()=>s.material==="cliff-face"?
     drawCliff(ctx,s):s.material==="retaining-wall"?
     drawRetainingWall(ctx,s):drawStatic(ctx,s)})
  }
  tasks.sort((a,b)=>a.y-b.y||a.id.localeCompare(b.id));
  for(const task of tasks)task.paint();
  return tasks.length
 }

 // R12: snow mantle follows actual upper/lower cliffs and four REAL
 // spruce roots. It is a connected terrain underpainting, never an
 // invented road, foreground prop or extra collision wall.
 function drawVillageTerrainSpine(ctx,bounds){
  const find=id=>(geometry.solids||[]).find(s=>s.id===id);
  const upper=find("hollowreach_west_snow_terrace");
  const lower=find("hollowreach_west_lower_lip");
  const roots=["upper","gate","court","lower"].map(name=>
   find("hollowreach_west_spruce_"+name));
  if(!upper?.polygon||!lower?.polygon||roots.some(root=>!root))return 0;
  const center=solid=>({
   x:solid.polygon.reduce((n,p)=>n+p[0],0)/solid.polygon.length,
   y:solid.polygon.reduce((n,p)=>n+p[1],0)/solid.polygon.length
  });
  const knots=[center(upper),...roots.map(root=>({x:root.cx,y:root.cy})),center(lower)];
  const left=Math.min(...knots.map(p=>p.x))-280,right=Math.max(...knots.map(p=>p.x))+280,
   top=Math.min(...knots.map(p=>p.y))-280,bottom=Math.max(...knots.map(p=>p.y))+280;
  if(right<bounds[0]||left>bounds[2]||bottom<bounds[1]||top>bounds[3])return 0;
  function trace(){
   ctx.beginPath();
   knots.forEach((p,i)=>{
    const x=p.x+(i===0?-16:i===knots.length-1?-40:0);
    i?ctx.lineTo(x,p.y):ctx.moveTo(x,p.y)
   })
  }
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  for(const [width,color] of [
   [430,"rgba(44,73,107,.085)"],[350,"rgba(114,142,171,.105)"],
   [255,"rgba(224,231,236,.22)"],[169,"rgba(240,246,244,.27)"]
  ]){
   trace();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  // Native independent snow-plate texture, NOT fragments of a backdrop.
  const plate=groundPlates?.[0]||ground;
  if(plate&&typeof ctx.createPattern==="function"){
   const pattern=ctx.createPattern(plate,"repeat");
   if(pattern){
    trace();ctx.globalAlpha=.17;ctx.strokeStyle=pattern;
    ctx.lineWidth=141;ctx.stroke();ctx.globalAlpha=1
   }
  }
  ctx.restore();return knots.length
 }
 function drawShelterbeltGround(ctx,bounds){
  // R9: a CONNECTED snowy forest verge, tied to four real tree colliders.
  // Its drifts are walkable soft ground: trees are the ONLY solid features.
  const roots=(geometry.solids||[]).filter(s=>
   s.id?.startsWith("hollowreach_west_spruce_")&&
   s.material==="pine-trunk"&&winter(s.cx,s.cy))
   .sort((a,b)=>a.cy-b.cy);
  if(roots.length!==4)return 0;
  const left=Math.min(...roots.map(s=>s.cx-s.radius*2.3)),
    right=Math.max(...roots.map(s=>s.cx+s.radius*2.3)),
    top=Math.min(...roots.map(s=>s.cy-s.radius*1.9)),
    bottom=Math.max(...roots.map(s=>s.cy+s.radius*1.9));
  if(right<bounds[0]||left>bounds[2]||bottom<bounds[1]||top>bounds[3])return 0;
  function follow(){
   ctx.beginPath();
   for(let i=0;i<roots.length;i++){
    const s=roots[i];
    if(!i)ctx.moveTo(s.cx,s.cy);
    else ctx.lineTo(s.cx,s.cy)
   }
  }
  ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
  // Broken icy ground and windblown powder form one natural edge from the
  // upper escarpment towards the lower cottages. No hard polygon perimeter.
  const bands=[
   [192,"rgba(53,86,120,.14)"],
   [154,"rgba(119,149,177,.19)"],
   [115,"rgba(207,221,235,.31)"],
   [80,"rgba(240,244,238,.34)"]
  ];
  for(const [width,color] of bands){
   follow();ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  const painted=groundPlates?.[0]||ground;
  if(painted&&typeof ctx.createPattern==="function"){
   const pattern=ctx.createPattern(painted,"repeat");
   if(pattern){
    follow();ctx.lineWidth=69;ctx.strokeStyle=pattern;
    ctx.globalAlpha=.25;ctx.stroke();ctx.globalAlpha=1
   }
  }
  ctx.restore();
  // Each real tree-root transitions into its own small drift lobes. All
  // boughs are then painted in source foot-depth order above this substrate.
  for(const s of roots){
   ctx.save();ctx.translate(s.cx+10,s.cy+10);
   ctx.scale(s.radius*1.33,s.radius*.36);
   ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);
   ctx.fillStyle="rgba(38,67,97,.21)";ctx.fill();ctx.restore();
   ctx.save();ctx.translate(s.cx-9,s.cy+2);
   ctx.scale(s.radius*1.18,s.radius*.30);
   ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);
   ctx.fillStyle="rgba(227,238,241,.40)";ctx.fill();ctx.restore()
  }
  // Existing AUTHOR-PAINTED undergrowth follows the grove's village-facing
  // side in linked clusters, rather than arbitrary standalone white blocks.
  for(let seg=0;seg<roots.length-1;seg++){
   const a=roots[seg],b=roots[seg+1];
   const length=Math.hypot(b.cx-a.cx,b.cy-a.cy);
   const n=Math.max(1,Math.ceil(length/135));
   for(let k=0;k<n;k++){
    const t=(k+.5)/n;
    const px=a.cx+(b.cx-a.cx)*t+74;
    const py=a.cy+(b.cy-a.cy)*t+26+(seg%2)*9;
    if(geometry.nearRoad(px,py,()=>true,60)||geometry.waterAt(px,py,0))continue;
    const ww=108+(seg+k)%3*12,hh=69+(seg+k)%2*10;
    if(!drawEnvironment(ctx,2,px,py,ww*1.55,hh*1.48,(seg+k)%2===1,.78))
     drawNeighborhood(ctx,4,px,py,ww,hh,(seg+k)%2===1,.84)
   }
  }
  return roots.length
 }
 function drawWinterFootpaths(ctx,bounds){
  // R11: a visibly inhabited snow village. Every compressed boot-print
  // follows an AUTHORED, WALKABLE source road, never an imaginary shortcut.
  // Ground impressions have no physics and introduce no new path geometry.
  const village=nodes.get("village");
  if(!village)return 0;
  const unit=model.worldDesign.worldUnitScale,
   centerX=village.point[0]*unit,centerY=village.point[1]*unit;
  const reach=2490;
  if(centerX+reach<bounds[0]||centerX-reach>bounds[2]||
   centerY+reach<bounds[1]||centerY-reach>bounds[3])return 0;
  let imprints=0;
  function footprint(x,y,dx,dy,n){
   const nx=-dy,ny=dx,side=n%2?-1:1;
   const turn=Math.sin(n*.77)*.13,scale=.91+Math.sin(n*2.6)*.11;
   const ux=dx+nx*turn,uy=dy+ny*turn,
     px=x+nx*side*20,py=y+ny*side*20;
   const heel=[px-ux*8,py-uy*8],toe=[px+ux*9,py+uy*9];
   const w=9.25*scale;
   ctx.beginPath();
   ctx.moveTo(heel[0]-nx*w*.91,heel[1]-ny*w*.91);
   ctx.lineTo(heel[0]+nx*w*.88,heel[1]+ny*w*.88);
   ctx.lineTo(toe[0]+nx*w*.60,toe[1]+ny*w*.60);
   ctx.lineTo(toe[0]-nx*w*.68,toe[1]-ny*w*.68);
   ctx.closePath();
   ctx.fillStyle="rgba(53,82,109,.37)";ctx.fill();
   // Uneven toe/heel separation makes this compressed snow rather than a
   // dotted straight line, with a faint sunward displaced ridge.
   ctx.beginPath();
   ctx.moveTo(toe[0]+nx*w*.60+4,toe[1]+ny*w*.60-4);
   ctx.lineTo(toe[0]-nx*w*.45+4,toe[1]-ny*w*.45-4);
   ctx.lineTo(heel[0]-nx*w*.65+4,heel[1]-ny*w*.65-4);
   ctx.strokeStyle="rgba(239,247,246,.51)";
   ctx.lineWidth=3.5;ctx.stroke();
  }
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  for(const road of geometry.roads||[]){
   if(road.crossing||
    !["village","joren","village_north","village_south","bridge_w"]
      .includes(road.from)&&
    !["village","joren","village_north","village_south","bridge_w"]
      .includes(road.to))continue;
   for(const [a,b,prior,len] of road.parts){
    if(len<1)continue;
    const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len;
    const stride=56;
    for(let step=Math.ceil(prior/stride);step*stride<=prior+len;step++){
     const distance=step*stride;
     if(distance<75||distance>road.total-75)continue;
     if((step+road.id.length)%11===0)continue; // wind-covered gaps
     const t=(distance-prior)/len;
     const offset=Math.sin(step*1.91+road.id.length*.3)*5;
     const x=a[0]+dx*len*t-dy*offset,
      y=a[1]+dy*len*t+dx*offset;
     if(Math.hypot(x-centerX,y-centerY)>reach||!winter(x,y))continue;
     if(x<bounds[0]-34||x>bounds[2]+34||
      y<bounds[1]-34||y>bounds[3]+34)continue;
     const side=step%2?-1:1;
     const bx=x-dy*side*20,by=y+dx*side*20;
     if(geometry.waterAt(bx,by,8)||geometry.obstacle(bx,by,8))
      continue;
     footprint(x,y,dx,dy,step);imprints++;
    }
   }
  }
  ctx.restore();return imprints
 }
 function drawRetainingWallGround(ctx,bounds){
  // The base of every retaining wall is a single broad snow/cold-stone
  // transition, never a free-floating wall sprite or a separate false path.
  const walls=(geometry.solids||[]).filter(o=>o.material==="retaining-wall"&&
    o.shape==="segment"&&o.id?.startsWith("hollowreach_west_retaining_"));
  let count=0;
  for(const wall of walls){
   const {a,b,radius}=wall;
   if(Math.max(a[0],b[0])+100<bounds[0]||
      Math.min(a[0],b[0])-100>bounds[2]||
      Math.max(a[1],b[1])+110<bounds[1]||
      Math.min(a[1],b[1])-110>bounds[3])continue;
   ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
   const stroke=(width,color)=>{
    ctx.beginPath();ctx.moveTo(a[0],a[1]+9);
    ctx.lineTo(b[0],b[1]+9);
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
   };
   if(hollowreachShelterbelt&&HOLLOWREACH_RETAINING_CELLS.has(wall.id)){
    stroke(radius*2.2+28,"rgba(46,47,42,.11)");
    stroke(radius*1.9+12,"rgba(49,45,38,.18)");
   }else{
    stroke(radius*2.6+95,"rgba(62,86,116,.11)");
    stroke(radius*2.4+54,"rgba(136,159,183,.18)");
    stroke(radius*2.1+26,"rgba(232,239,242,.30)");
   }
   ctx.restore();count++
  }
  return count
 }
 function wallSegments(s){
  const len=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]);
  const count=Math.max(2,Math.min(20,Math.ceil(len/81)));
  const out=[];
  for(let i=0;i<count;i++){
   const t=(i+.5)/count;
   out.push({x:s.a[0]+(s.b[0]-s.a[0])*t,
     y:s.a[1]+(s.b[1]-s.a[1])*t,
     width:123+(i%3)*8,height:98+(i%2)*9,flip:i%2===1})
  }
  return out
 }
 function drawRetainingWall(ctx,s){
  if(s?.material!=="retaining-wall"||s.shape!=="segment"||!s.a||!s.b)return false;
  const a=s.a,b=s.b,cx=(a[0]+b[0])*.5,cy=(a[1]+b[1])*.5;
  if(!winter(cx,cy))return false;
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(len<1)return false;
  const source=hollowreachShelterbelt&&HOLLOWREACH_RETAINING_CELLS.get(s.id);
  if(source){
   const width=len+26,height=width*source[3]/source[2];
   ctx.save();ctx.imageSmoothingEnabled=true;
   ctx.drawImage(hollowreachShelterbelt,...source,cx-width*.5,cy+11-height,width,height);
   ctx.restore();return true
  }
  // A long, LOW retaining wall follows an actual horizontal physical
  // segment. A single stone-textured face replaces the prior detached
  // pillar/vertical-strip attempts. Do not rotate the authored wall sprite.
  const left=Math.min(a[0],b[0])-13,right=Math.max(a[0],b[0])+13;
  const top=Math.min(a[1],b[1])-76,foot=Math.max(a[1],b[1])+13;
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  ctx.beginPath();ctx.moveTo(a[0],a[1]+13);ctx.lineTo(b[0],b[1]+13);
  ctx.strokeStyle="rgba(40,64,93,.20)";
  ctx.lineWidth=s.radius*2.4+24;ctx.stroke();
  // Source-painted stonework is stitched into one continuous wall panel.
  ctx.save();ctx.beginPath();
  ctx.moveTo(left,top);ctx.lineTo(right,top);
  ctx.lineTo(right,foot);ctx.lineTo(left,foot);ctx.closePath();ctx.clip();
  ctx.fillStyle="#617587";ctx.fillRect(left,top,right-left,foot-top);
  const panels=Math.max(2,Math.ceil((right-left)/91));
  for(let i=0;i<panels;i++){
   const xx=left+i*87-5;
   ctx.save();
   ctx.globalAlpha=(typeof ctx.globalAlpha==="number"?ctx.globalAlpha:1)*.86;
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(neighborhood,144,72,72,72,Math.round(xx),
    Math.round(top-12),116,116);
   ctx.restore()
  }
  ctx.restore();
  // Continuous windblown cornice on the TOP, never a laser-bright vertical
  // stripe. The lower edge remains grounded in its painted snow apron.
  const steps=Math.max(4,Math.ceil((right-left)/29));
  ctx.beginPath();
  for(let i=0;i<=steps;i++){
   const t=i/steps,x=left+(right-left)*t,
    drift=Math.sin(t*14+cx*.008)*2.5+Math.cos(t*27)*1.4;
   i?ctx.lineTo(x,top+5+drift):ctx.moveTo(x,top+5+drift)
  }
  ctx.strokeStyle="rgba(239,246,242,.85)";ctx.lineWidth=10;ctx.stroke();
  ctx.beginPath();ctx.moveTo(left+7,foot-5);ctx.lineTo(right-7,foot-5);
  ctx.strokeStyle="rgba(73,94,112,.34)";ctx.lineWidth=5;ctx.stroke();
  ctx.restore();return true
 }
 function drawRetainingWallForeground(ctx,player){
  if(!player||!winter(player.x,player.y))return 0;
  let count=0;
  for(const wall of geometry.solids||[]){
   if(wall.material!=="retaining-wall"||wall.shape!=="segment")continue;
   const near=wallSegments(wall).some(part=>
    part.y>player.y+5&&
    Math.abs(player.x-part.x)<part.width*.56&&
    player.y>=part.y-part.height*1.07);
   if(!near)continue;
   ctx.save();ctx.beginPath();
   ctx.moveTo(player.x-84,player.y-135);
   ctx.lineTo(player.x+84,player.y-135);
   ctx.lineTo(player.x+84,player.y+12);
   ctx.lineTo(player.x-84,player.y+12);
   ctx.closePath();ctx.clip();
   ctx.globalAlpha=(typeof ctx.globalAlpha==="number"?ctx.globalAlpha:1)*.68;
   drawRetainingWall(ctx,wall);
   ctx.restore();count++
  }
  return count
 }

 // Phase 9 R14: continuous snow / rock weathering contours belong to real
 // cliffs and road shoulders. This never creates new scenery silhouettes,
 // fake cliffs, colliders or walkable shortcuts; road decks still paint above.

 // R16 snow sediment fans are bound to the SAME three polygon cliffs used
 // by collision. They are background terrain underneath all original roads,
 // not detached props, new obstacles, or false stair/path surfaces.
 function drawSourceSnowFans(ctx,bounds){
  const atlas=groundPlates?.[0]||ground;
  const ids=["hollowreach_west_snow_terrace","hollowreach_north_terrace",
   "hollowreach_west_lower_lip"];
  let count=0;
  for(let k=0;k<ids.length;k++){
   const s=(geometry.solids||[]).find(o=>o.id===ids[k]);
   if(!s?.polygon?.length)continue;
   const xs=s.polygon.map(p=>p[0]),ys=s.polygon.map(p=>p[1]),
    left=Math.min(...xs),right=Math.max(...xs),
    foot=Math.max(...ys),span=right-left;
   if(span<50||right+360<bounds[0]||left-360>bounds[2]||
      foot+450<bounds[1]||foot-160>bounds[3])continue;
   const n=Math.max(16,Math.ceil(span/35)),rim=[],outer=[];
   for(let i=0;i<=n;i++){
    const t=i/n,x=left+span*t;
    const wave=Math.sin(t*13.7+k*.63)*11+Math.sin(t*31.1+k*1.77)*5;
    const taper=Math.pow(Math.sin(Math.PI*t),.78);
    rim.push([x,foot-10+wave*.43]);
    outer.push([x+(t-.5)*60*taper,
     foot+34+340*taper+Math.sin(t*9.9+k*2)*30*taper+wave])
   }
   ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
   ctx.beginPath();
   rim.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
   for(let i=outer.length-1;i>=0;i--)ctx.lineTo(outer[i][0],outer[i][1]);
   ctx.closePath();ctx.clip();
   if(atlas&&typeof ctx.createPattern==="function"){
    const pattern=ctx.createPattern(atlas,"repeat");
    if(pattern){
     ctx.globalAlpha=.23;ctx.fillStyle=pattern;
     ctx.fillRect(left-100,foot-90,span+200,570);ctx.globalAlpha=1
    }
   }
   if(typeof ctx.createRadialGradient==="function"){
    const shade=ctx.createRadialGradient(
     (left+right)*.5,foot+38,1,(left+right)*.5,
     foot+130,Math.max(210,span*.7));
    shade.addColorStop(0,"rgba(57,79,110,.24)");
    shade.addColorStop(.36,"rgba(106,135,163,.11)");
    shade.addColorStop(1,"rgba(229,238,243,0)");
    ctx.fillStyle=shade;ctx.fillRect(left-120,foot-70,span+240,560)
   }
   ctx.restore();
   ctx.save();ctx.beginPath();
   rim.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]+11):
    ctx.moveTo(p[0],p[1]+11));
   ctx.strokeStyle="rgba(233,241,240,.24)";
   ctx.lineWidth=22;ctx.stroke();ctx.restore();
   count++
  }
  return count
 }
 function drawVillageLandContours(ctx,bounds){
  const village=nodes.get("village");if(!village)return 0;
  const scale=model.worldDesign.worldUnitScale,
   hubX=village.point[0]*scale,hubY=village.point[1]*scale;
  if(hubX+2400<bounds[0]||hubX-2400>bounds[2]||
     hubY+2450<bounds[1]||hubY-2450>bounds[3])return 0;
  let count=0;
  const groundArt=groundPlates?.[0]||ground;
  const stoneArt=groundPlates?.[2]||ground;
  // Snow-mantled geology is derived from the SAME physical cliff polygons
  // used by blocked(), rather than invented polygon props in open snow.
  const ids=["hollowreach_west_snow_terrace",
   "hollowreach_north_terrace","hollowreach_west_lower_lip"];
  for(const id of ids){
   const solid=(geometry.solids||[]).find(s=>s.id===id);
   if(!solid?.polygon)continue;
   const xs=solid.polygon.map(p=>p[0]),ys=solid.polygon.map(p=>p[1]);
   const xmin=Math.min(...xs),xmax=Math.max(...xs),
    ymin=Math.min(...ys),ymax=Math.max(...ys);
   if(xmax+215<bounds[0]||xmin-215>bounds[2]||
      ymax+175<bounds[1]||ymin-175>bounds[3])continue;
   const span=Math.max(1,xmax-xmin),steps=Math.max(6,Math.ceil(span/42));
   const front=[];
   for(let i=0;i<=steps;i++){
    const t=i/steps,wx=xmin+span*t;
    const wiggle=Math.sin(t*12.1+xmin*.003)*7+
     Math.sin(t*26.7+ymin*.002)*3;
    front.push([wx,ymax+wiggle])
   }
   ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
   function trace(offset=0){
    ctx.beginPath();
    front.forEach((p,i)=>{
     if(i)ctx.lineTo(p[0],p[1]+offset);
     else ctx.moveTo(p[0],p[1]+offset)
    })
   }
   // A soft lower-strata wash visually extends the existing rock onto snow.
   for(const [offset,width,color] of [
    [26,122,"rgba(37,59,85,.12)"],
    [6,87,"rgba(70,98,126,.12)"],
    [-20,51,"rgba(190,207,218,.27)"]]){
    trace(offset);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
   }
   // The lower bank is sampled from native author-painted stone/snow atlas,
   // clipped to the actual cliff's footprint-shaped transition footprint.
   if(stoneArt&&ctx.drawImage){
    ctx.save();ctx.beginPath();
    front.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]+19):ctx.moveTo(p[0],p[1]+19));
    for(let i=front.length-1;i>=0;i--)
     ctx.lineTo(front[i][0],front[i][1]+64+
      Math.sin(i*.83+id.length)*9);
    ctx.closePath();ctx.clip();ctx.globalAlpha=.24;
    ctx.imageSmoothingEnabled=false;
    const tileSize=groundPlates?.[2]?256:128;
    const sx=Math.floor((xmin-80)/tileSize)*tileSize;
    for(let x=sx;x<xmax+140;x+=tileSize){
     ctx.drawImage(stoneArt,x,ymax-80,tileSize,tileSize)
    }
    ctx.restore()
   }
   // A narrow windward cornice connects existing cliffs with their snowy
   // surroundings; it cannot be mistaken for a new climbable stone wall.
   trace(-34);ctx.strokeStyle="rgba(239,248,245,.43)";
   ctx.lineWidth=12;ctx.stroke();ctx.restore();count++
  }
  // Road shoulders receive a continuous material feather, not rows of
  // cloned decorations. The authoritative road geometry paints on top.
  const localRoads=(geometry.roads||[]).filter(e=>!e.crossing&&
   (e.from==="village"||e.to==="village"));
  for(const e of localRoads){
   const points=e.path;
   if(!points?.length)continue;
   const xMin=Math.min(...points.map(p=>p[0])),
    xMax=Math.max(...points.map(p=>p[0])),
    yMin=Math.min(...points.map(p=>p[1])),
    yMax=Math.max(...points.map(p=>p[1]));
   if(xMax+175<bounds[0]||xMin-175>bounds[2]||
      yMax+175<bounds[1]||yMin-175>bounds[3])continue;
   ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
   function trace(){
    ctx.beginPath();
    points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]))
   }
   for(const [w,color] of [
    [2*e.halfWidth+145,"rgba(59,86,116,.072)"],
    [2*e.halfWidth+95,"rgba(161,183,205,.12)"],
    [2*e.halfWidth+42,"rgba(222,234,235,.23)"]]){
    trace();ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
   }
   // Global repeating source atlas is stroked only INSIDE the existing
   // path's walkable material, with no per-chunk image loops or empty clips.
   if(groundArt&&typeof ctx.createPattern==="function"){
    const pattern=ctx.createPattern(groundArt,"repeat");
    if(pattern){
     ctx.save();trace();ctx.globalAlpha=.09;ctx.lineWidth=2*e.halfWidth+36;
     ctx.strokeStyle=pattern;ctx.stroke();ctx.restore()
    }
   }
   ctx.restore();count++
  }
  return count
 }
 function drawVillageGround(ctx,bounds,objects=[]){
  // A source-authored square and connected cottage thresholds: NO painted
  // background, invented route, changed collider or free-floating art cards.
  drawWorkshopGround(ctx,bounds);
  const node=nodes.get("village");if(!node)return false;
  const unit=model.worldDesign.worldUnitScale,x=node.point[0]*unit,y=node.point[1]*unit;
  // Landforms extend past the square; keep the distant chunks coherent
  // without wasting plaza paving work outside the village itself.
  const reach=2650;
  if(x+reach<bounds[0]||x-reach>bounds[2]||
    y+reach<bounds[1]||y-reach>bounds[3])return false;
  if(!hollowreach){
   drawVillageTerrainSpine(ctx,bounds);
   drawVillageLandContours(ctx,bounds);
   drawSourceSnowFans(ctx,bounds);
   drawSourceWinterDrifts(ctx,bounds);
   drawShelterbeltGround(ctx,bounds);
  }
  drawRetainingWallGround(ctx,bounds);
  if(x+1280<bounds[0]||x-1280>bounds[2]||
    y+1280<bounds[1]||y-1280>bounds[3])return true;
  function oval(px,py,rx,ry,color){
   ctx.save();ctx.translate(px,py);ctx.scale(rx,ry);
   ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);
   ctx.fillStyle=color;ctx.fill();ctx.restore()
  }
  // Cool recessed snow in a continuous gathering apron, feathered at edges.
  if(!composedCourt&&typeof ctx.createRadialGradient==="function"){
   ctx.save();ctx.translate(x,y);ctx.scale(1,.67);
   const g=ctx.createRadialGradient(0,0,35,0,0,475);
   g.addColorStop(0,"rgba(82,106,128,.22)");
   g.addColorStop(.38,"rgba(115,135,152,.18)");
   g.addColorStop(.69,"rgba(177,197,214,.075)");
   g.addColorStop(1,"rgba(213,228,240,0)");
   ctx.fillStyle=g;ctx.fillRect(-480,-480,960,960);ctx.restore()
  }
  // Hand-laid winter flagstones: coherent bands and missing stones, not
  // isolated random pixel confetti. Most are partly submerged in snow.
  if(!composedCourt)for(let gy=-5;gy<=5;gy++)for(let gx=-7;gx<=7;gx++){
   const key=(gx*53+gy*101),h=Math.sin(key*2.17+19)*43758.5453;
   const f=h-Math.floor(h);
   const px=x+gx*51+(gy%2)*24+(f-.5)*13;
   const py=y+gy*43+(f-.5)*9;
   const rr=Math.pow((px-x)/415,2)+Math.pow((py-y)/290,2);
   if(rr>1||f<.11||geometry.waterAt(px,py,0)||geometry.obstacle(px,py,3))continue;
   const ww=29+f*16,hh=10+f*7,skew=(f-.5)*6;
   ctx.beginPath();ctx.moveTo(px-ww*.49,py-hh*.28);
   ctx.lineTo(px-ww*.26+skew,py-hh*.6);
   ctx.lineTo(px+ww*.47,py-hh*.23);
   ctx.lineTo(px+ww*.5,py+hh*.39);
   ctx.lineTo(px-ww*.27,py+hh*.5);ctx.closePath();
   // Source-painted stone is clipped into the irregular flagstone shape,
   // replacing the previous flat polygon color fill.
   ctx.save();ctx.clip();ctx.globalAlpha=.50;ctx.imageSmoothingEnabled=false;
   ctx.drawImage(ground,(Math.abs(key)%4)*32,64,32,32,
    px-ww*.54,py-hh*.70,ww*1.08,hh*1.40);
   ctx.restore();
   ctx.beginPath();ctx.moveTo(px-ww*.34,py-hh*.22);
   ctx.lineTo(px+ww*.23,py-hh*.15);
   ctx.strokeStyle="rgba(236,242,244,.26)";ctx.lineWidth=3;ctx.stroke()
  }
  // Architecture ground shadows and worn entry landings tie real cottages to
  // the square. Use only existing placed, collision-backed cottage footprints.
  for(const o of objects){
   if(!coveredSetpiece(o)||o.kind!=="snow_cottage")continue;
   if(Math.abs(o.x-x)>1800||Math.abs(o.y-y)>1450)continue;
   if(o.x+235<bounds[0]||o.x-235>bounds[2]||
     o.y+240<bounds[1]||o.y-300>bounds[3])continue;
   const side=o.seed%2?1:-1;
   if(composedCourt&&typeof ctx.createRadialGradient==="function"){
    ctx.save();ctx.translate(o.x+o.r*.20,o.y+o.r*.26);ctx.scale(o.r*1.85,o.r*.87);
    const shade=ctx.createRadialGradient(0,0,.12,0,0,1);
    shade.addColorStop(0,"rgba(32,47,65,.42)");
    shade.addColorStop(.52,"rgba(44,62,82,.26)");
    shade.addColorStop(1,"rgba(58,79,97,0)");
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
    if(hollowreach){
     // Color from the real cottage windows reaches the snow in front of
     // the foundation. Lay it into the terrain before drawing the house.
     ctx.save();ctx.translate(o.x+o.r*.23,o.y+o.r*.54);ctx.scale(o.r*1.2,o.r*.64);
     const light=ctx.createRadialGradient(0,0,.05,0,0,1);
     light.addColorStop(0,"rgba(238,177,107,.23)");
     light.addColorStop(.43,"rgba(229,172,117,.14)");
     light.addColorStop(1,"rgba(225,187,138,0)");
     ctx.fillStyle=light;ctx.fillRect(-1,-1,2,2);ctx.restore()
    }
    drawEnvironment(ctx,3,o.x+o.r*.84*side,o.y+o.r*.32,o.r*1.5,o.r*.71,side<0,.64);
    continue
   }
   oval(o.x+15,o.y+14,o.r*1.7,o.r*.67,"rgba(45,64,84,.13)");
   oval(o.x-5,o.y+o.r*.62,o.r*1.36,o.r*.59,"rgba(116,138,159,.12)");
   // Two staggered bands of entrance paving immediately OUTSIDE the structure.
   for(let k=0;k<9;k++){
    const px=o.x+(k-4)*28+side*3,py=o.y+o.r*.60+(k%3)*24;
    if(geometry.obstacle(px,py,3)||geometry.waterAt(px,py,3))continue;
    oval(px,py,12+(k%3)*3,5+(k%2)*2,
     k%2?"rgba(116,132,151,.27)":"rgba(223,233,236,.23)")
   }
   // A few contiguous drift lobes around the cottage foundation.
   for(const k of [-1,0,1]){
    const xx=o.x+k*o.r*.75,yy=o.y+o.r*.16+(k%2)*11;
    oval(xx,yy+9,o.r*.42,o.r*.18,"rgba(69,100,134,.13)");
    oval(xx-4,yy,o.r*.44,o.r*.16,"rgba(235,241,240,.38)")
   }
  }
  return true
 }
 function stats(){return{version:VERSION,source:"authored raster assets (3 object + 3 infrastructure + 16 ground)",
  artworkCells:30,pilotRegion:region,materialPlateSize:PLATE_SIZE,
  neighborhoodAtlasReady:!!neighborhood,neighborhoodSprites:8,
  winterDepthSorted:true,physicalRoadWeathering:true,
  sourceCottageVariants:window.VeilwardArchitectureAtlas?.count||0,
  sourceCottagePixels:window.VeilwardArchitectureAtlas?.sourceSize||0,
  architectureRasterReady:!!window.VeilwardArchitectureAtlas?.ready,
  architectureExperimentActive:architectureExperiment,
  artistAcceptedArchitecture:false,
  winterTerraces:true,forecourtPaving:true,groundedCottageApproaches:true,composedCourt,
  sourceRootedLandscape:true,paintedStoneFlagstones:true,crispRasterSprites:true,
  sourceLandscapeAtlasReady:!!environment,sourceLandscapeSourcePixels:environment?144:0,
  sourceWinterCliffSprites:environment?2:0,sourcePassableDriftSprites:environment?1:0,
  physicallyBoundSnowContours:true,terrainPhysicsChanged:false,
  sourceLinkedSnowFans:true,distantSnowRenderRadius:2650,
  inhabitedSnowRoadImpressions:true,sourceBoundWinterFootpaths:true,
  westernShelterbelt:true,frontmostCottageOcclusion:true,
  retainingWallSegments:(geometry.solids||[]).filter(s=>s.material==='retaining-wall').length,
  physicallyAnchoredStonework:true,
  continuousRetainingFace:true,shelterbeltSourceTrees:(geometry.solids||[]).filter(s=>s.id?.startsWith('hollowreach_west_spruce_')).length,
  materialPlateMode:groundPlates?"seam-composed":"single-cell fallback",geometryChanged:false,
  fullBackgroundPasted:false,creatorApproved:false}}
 return{version:VERSION,drawFeature,drawStatic,drawHub,drawSetpieces,drawDetail,buildingMask,workshopDoor,workshopApproach,
  drawEnvironment,drawSourceWinterDrifts,drawCliff,drawForeground,drawVillageAtmosphere,drawWinterScene,drawVillageGround,drawVillageTerrainSpine,drawVillageLandContours,drawSourceSnowFans,drawShelterbeltGround,drawWinterFootpaths,drawRetainingWallGround,drawRetainingWall,drawRetainingWallForeground,drawArchitectureForeground,handlesWinterSolid,paintGroundCell,paintedRoad,decorateRoute,handlesSetpiece:coveredSetpiece,
  handlesHub:coveredHub,covers:winter,coversGround,paintWinterScenery,paintThawCampScenery,paintSmugglersScenery,thawCampFrame,coldpineLodgeFrame,hollowreachCottageFrame,hollowreachCottageLights,paintLandmarkSolid,drawLandmarkRailForeground,paintLandmarkHub,get watchtowerFrame(){return watchtowerNative?watchtowerFrame:null},get memorialFrame(){return northwatchMemorial?memorialFrame:null},get caveFrame(){return smugglersThreshold?caveFrame:null},get worldscarStoneFrames(){return worldscarStones?[...worldscarStoneFrames]:[]},paintWetlandReeds,paintPassFeature,stats}
}
window.VeilwardRasterPilot={version:VERSION,load,loadWinterScenery,loadLandmarkScenery,loadWorkshopScenery,create,
 get workshopSceneryReady(){return !!workshopScenery},
 get landmarkSceneryReady(){return !!landmarkScenery},get marketStallsReady(){return !!marketStalls},get watchtowerNativeReady(){return !!watchtowerNative&&!!watchtowerRear},get northwatchMemorialReady(){return !!northwatchMemorial},get worldscarStonesReady(){return !!worldscarStones},get thawCampSceneryReady(){return !!thawCampScenery},get smugglersThresholdReady(){return !!smugglersThreshold},get smugglersSceneryReady(){return !!smugglersScenery},get coldpineLodgeSceneryReady(){return !!coldpineLodgeScenery},get hollowreachCottagesReady(){return !!hollowreachCottages},get hollowreachShelterbeltReady(){return !!hollowreachShelterbelt},get hollowreachFieldSprucesReady(){return !!hollowreachFieldSpruces},get hollowreachFieldStonesReady(){return !!hollowreachFieldStones},get landmarkRailsReady(){return !!landmarkRails},
 get winterSceneryReady(){return !!winterScenery},
 get ready(){return !!picture&&!!detail&&!!ground&&!!neighborhood},
 get materialPlateMode(){return groundPlates?"seam-composed":"single-cell fallback"},
 get error(){return error}};
})();
