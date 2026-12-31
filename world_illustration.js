/* VEILWARD VISUAL RECOVERY R1 — source-anchored illustrated outdoor props.
 * No fake background screenshot. Every major tree, building, boulder and monument
 * is drawn in world space from the real collision / footprint assets. Art only:
 * movement, map, saves, road links and collision are not changed.
 */
(function(){
"use strict";
const V="1.3.32",PI=Math.PI;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const HABITAT_SCENERY="./assets/veilward_habitat_setpieces.webp?v=2";
const HIGHLAND_STONES="./assets/veilward_worldscar_waystones.webp?v=1";
const RAVINE_STONES="./assets/veilward_ravine_rim_features.webp?v=1";
const RAVINE_FIELD_RUBBLE="./assets/veilward_ravine_field_rubble.webp?v=1";
const RAVINE_RUBBLE_FRAMES=[[6,76,428,176,0.490305,0.912458],[446,75,428,178,0.550498,0.911263],[6,402,428,180,0.530259,0.941781],[446,420,428,144,0.469863,0.893878]];
const RAVINE_SCRUB="./assets/veilward_ravine_scrub.webp?v=1";
const RAVINE_JUNIPERS="./assets/veilward_ravine_junipers.webp?v=1";
const MOSS_HEATH="./assets/veilward_mossmere_east_heath.webp?v=1";
const MOSS_ALDERS="./assets/veilward_mossmere_south_alder.webp?v=1";
const WORLDSCAR_TREES="./assets/veilward_worldscar_approach_trees.webp?v=1";
const WEST_WORLDSCAR_TREES="./assets/veilward_worldscar_western_trees.webp?v=1";
const COLDPINE_LODGE_TREES="./assets/veilward_coldpine_lodge_spruces.webp?v=2";
const FROSTBRIDGE_FIRS="./assets/veilward_frostbridge_riverside_firs.webp?v=1";
const HEATHERWOOD_TRACK_HABITAT="./assets/veilward_heatherwood_track_habitat.webp?v=1";
const HEATHERWOOD_TREE_EXTENTS=[[556, 492], [628, 416]];
const FROSTBRIDGE_FIR_EXTENTS=[[480, 391], [524, 696]];
const COLDPINE_LODGE_TREE_EXTENTS=[[396, 695], [429, 695], [366, 695]];
const COLDPINE_LODGE_TREE_FEET=[681,673,684];
const WEST_WORLDSCAR_STONES="./assets/veilward_worldscar_western_stones.webp?v=1";
const WORLDSCAR_SHELF_CAIRNS="./assets/veilward_worldscar_east_cairns.webp?v=1";
const SHELF_CAIRN_SIZE=512,SHELF_CAIRN_FOOT=458;
const NORTHWATCH_BENCH_STONES="./assets/veilward_northwatch_bench_stones.webp?v=1";
const NORTHWATCH_BENCH_FRAMES=[[6,34,404,187,0.469697,0.973770],[422,60,404,135,0.550355,0.889831],[6,309,404,149,0.510549,0.969466],[422,331,404,105,0.569444,0.962766]];
const NORTHWATCH_BENCH_CAIRNS=[[32,518,352,244,0.480374,0.983827],[446,518,355,244,0.529730,0.968504],[38,774,340,244,0.490741,0.950904],[435,774,377,244,0.500942,0.970930]];
const WEST_STONE_WIDTH=640,WEST_STONE_HEIGHT=500,WEST_STONE_FOOT=410;
const WEST_STONE_EXTENTS=[[511, 207], [458, 341], [494, 258], [493, 356]];
const MOSS_VERGES="./assets/veilward_mossmere_east_verges.webp?v=1";
const NORTHERN_VERGES="./assets/veilward_northern_winter_verges.webp?v=1";
const EAST_HEARTH_VERGES="./assets/veilward_greenwood_east_hearth_verges.webp?v=1";
const VERGE_WIDTH=416,VERGE_HEIGHT=356,VERGE_FOOT=306;
const mossmereVergeExtents=[263,291,252,228];
const winterVergeExtents=[361,388,392,377];
const eastHearthVergeExtents=[362, 347, 359, 357];
const eastHearthVergeSites=[
 [.066,-218,75,0],[.096,249,90,2],[.142,202,69,1],[.198,-252,91,3],
 [.249,231,78,0],[.297,-216,101,1],[.341,246,91,2],[.385,-251,65,0],
 [.442,-198,72,3],[.484,260,86,1],[.538,207,93,3],[.575,-251,100,2],
 [.634,250,87,0],[.680,-232,81,1],[.715,-271,66,3],[.759,209,85,0],
 [.813,-250,73,2],[.866,232,94,1],[.914,-222,82,3],[.943,259,75,2]
];
const northernVergeSites=[
 ["village--village_north",[[.271,-241,89,2],[.347,212,91,1],[.583,-194,80,0],[.745,232,82,3]]],
 ["village_north--north_bridge_w",[[.120,218,86,1],[.239,-219,94,0],[.318,-249,70,2],[.427,208,74,3],
  [.542,-207,88,2],[.628,224,97,1],[.771,-198,65,3],[.856,223,83,0]]],
 ["village_north--colp_lodge",[[.143,237,83,2],[.257,-244,91,1],[.366,218,76,0],
  [.508,-216,94,3],[.609,-245,71,2],[.738,215,83,1],[.855,-207,81,0]]],
];
// Travel fraction, side offset, painted width and native plant profile.
const mossmereVergeSites=[
 [.027,-239,89,2],[.040,-282,62,3],[.064,185,92,0],[.081,222,57,3],
 [.143,-245,76,1],[.166,207,84,2],[.216,257,68,3],[.239,193,86,0],
 [.280,-229,95,2],[.295,-289,58,3],[.341,228,74,1],[.372,-181,69,0],
 [.422,224,90,2],[.429,274,65,0],[.486,-233,72,1],[.520,182,58,3],
 [.559,-229,75,0],[.567,-281,66,2],[.613,199,72,1],[.665,232,91,0],
 [.677,288,63,3],[.748,-219,77,2],[.792,227,63,3],[.826,-200,70,1],
 [.859,263,84,0],[.918,214,62,3],[.944,-225,81,2],[.976,-212,67,0]
];
const ROOTED_TREE_WIDTH=768,ROOTED_TREE_HEIGHT=832,ROOTED_TREE_FOOT=708;
const ALDER_EXTENTS=[[332,515],[421,590],[481,568]];
const WORLDSCAR_TREE_EXTENTS=[[401,496],[347,482],[325,485]];
const WEST_WORLDSCAR_TREE_EXTENTS=[[420, 296], [387, 277], [387, 283]];
const THAW_SAPLINGS="./assets/veilward_thawline_rooted_saplings.webp?v=1";
const THAW_FIELD_TREES="./assets/veilward_thawline_field_trees.webp?v=1";
const THAW_FIELD_FRAMES=[[56,6,368,528,0.437637,0.896183],[486,106,468,327,0.412322,0.857466],[6,549,468,521,0.394790,0.895683],[486,625,468,370,0.079734,0.880252]];
const THAW_SAPLING_WIDTH=704,THAW_SAPLING_HEIGHT=768,THAW_SAPLING_FOOT=632;
const WAYSTONE_WIDTH=544,WAYSTONE_HEIGHT=528,WAYSTONE_FOOT=502;
const RIM_WIDTH=736,RIM_HEIGHT=576,RIM_FOOT=553;
const GROUNDED_PLANT_WIDTH=640,GROUNDED_PLANT_HEIGHT=480,GROUNDED_PLANT_FOOT=414;
const habitatCells={
 alder:[0,0,152,152],birch:[152,0,118,158],spruce:[270,0,96,174],juniper:[366,0,162,120],
 scree:[0,174,156,98],snowbank:[156,174,162,88],tent:[318,174,150,142],fire:[468,174,127,78],
 windpine:[0,340,196,192],thawBirch:[196,340,196,192],meadowOak:[392,340,196,192],
 uplandLarch:[0,532,196,192],heather:[196,532,196,192],micaScrub:[392,598,196,126]
};
// Contacts in the original atlas cells, measured at the visible base of each trunk.
const treeContacts={alder:[.49,.94],birch:[.50,.94],spruce:[.40,.96],juniper:[.40,.88],
 windpine:[.46,.94],thawBirch:[.45,.94],meadowOak:[.51,.94],uplandLarch:[.46,.94]};
let habitatAtlas=null,waystoneAtlas=null,ravineAtlas=null,ravineRubble=null,ravineScrub=null,ravineJunipers=null,thawSaplings=null,thawFieldTrees=null,mossHeath=null,mossAlders=null,mossVerges=null,worldscarTrees=null,westWorldscarTrees=null,westWorldscarStones=null,northwatchBenchStones=null,northernVerges=null,eastHearthVerges=null,coldpineLodgeSpruces=null,frostbridgeFirs=null,heatherwoodTrackHabitat=null,habitatLoad=null;
let worldscarShelfCairns=null;
function loadHabitat(){
 function loadSheet(url,width,height){return new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>resolve(image.naturalWidth===width&&image.naturalHeight===height?image:null);
  image.onerror=()=>resolve(null);
  image.src=url
 }).catch(()=>null)}
 if(!habitatLoad)habitatLoad=Promise.all([
  loadSheet(HABITAT_SCENERY,608,724),loadSheet(HIGHLAND_STONES,WAYSTONE_WIDTH*3,WAYSTONE_HEIGHT),
  loadSheet(RAVINE_STONES,RIM_WIDTH*3,RIM_HEIGHT),loadSheet(RAVINE_FIELD_RUBBLE,880,656),loadSheet(RAVINE_SCRUB,GROUNDED_PLANT_WIDTH*3,GROUNDED_PLANT_HEIGHT),
  loadSheet(RAVINE_JUNIPERS,GROUNDED_PLANT_WIDTH*3,GROUNDED_PLANT_HEIGHT),
  loadSheet(THAW_SAPLINGS,THAW_SAPLING_WIDTH*2,THAW_SAPLING_HEIGHT*2),loadSheet(THAW_FIELD_TREES,960,1080),
  loadSheet(MOSS_HEATH,GROUNDED_PLANT_WIDTH*3,GROUNDED_PLANT_HEIGHT),
  loadSheet(MOSS_ALDERS,ROOTED_TREE_WIDTH*3,ROOTED_TREE_HEIGHT),loadSheet(MOSS_VERGES,VERGE_WIDTH*4,VERGE_HEIGHT),
  loadSheet(WORLDSCAR_TREES,ROOTED_TREE_WIDTH*3,ROOTED_TREE_HEIGHT),
  loadSheet(WEST_WORLDSCAR_TREES,ROOTED_TREE_WIDTH*3,ROOTED_TREE_HEIGHT),
  loadSheet(WEST_WORLDSCAR_STONES,WEST_STONE_WIDTH*4,WEST_STONE_HEIGHT),loadSheet(NORTHWATCH_BENCH_STONES,832,1024),
  loadSheet(NORTHERN_VERGES,VERGE_WIDTH*4,VERGE_HEIGHT),loadSheet(EAST_HEARTH_VERGES,VERGE_WIDTH*4,VERGE_HEIGHT),
  loadSheet(COLDPINE_LODGE_TREES,ROOTED_TREE_WIDTH*3,ROOTED_TREE_HEIGHT),
  loadSheet(FROSTBRIDGE_FIRS,ROOTED_TREE_WIDTH*2,ROOTED_TREE_HEIGHT),
  loadSheet(HEATHERWOOD_TRACK_HABITAT,GROUNDED_PLANT_WIDTH*3,ROOTED_TREE_HEIGHT+GROUNDED_PLANT_HEIGHT),
  loadSheet(WORLDSCAR_SHELF_CAIRNS,SHELF_CAIRN_SIZE*2,SHELF_CAIRN_SIZE*2)
 ]).then(([habitat,waystones,ravine,rubble,scrub,junipers,saplings,fieldTrees,heath,alders,verges,foothillTrees,westernTrees,westernStones,benchStones,iceVerges,hearthVerges,lodgeSpruces,riverFirs,meadowPlants,shelfCairns])=>{
  habitatAtlas=habitat;waystoneAtlas=waystones;ravineAtlas=ravine;ravineRubble=rubble;ravineScrub=scrub;ravineJunipers=junipers;thawSaplings=saplings;thawFieldTrees=fieldTrees;mossHeath=heath;mossAlders=alders;mossVerges=verges;worldscarTrees=foothillTrees;westWorldscarTrees=westernTrees;westWorldscarStones=westernStones;northwatchBenchStones=benchStones;northernVerges=iceVerges;eastHearthVerges=hearthVerges;coldpineLodgeSpruces=lodgeSpruces;frostbridgeFirs=riverFirs;heatherwoodTrackHabitat=meadowPlants;
  worldscarShelfCairns=shelfCairns;
  return !!habitatAtlas
 });
 return habitatLoad
}
function stampHabitat(ctx,kind,x,y,width,flip=false,contact=treeContacts[kind]||[.5,1]){
 if(!habitatAtlas)return false;
 const source=habitatCells[kind],height=width*source[3]/source[2];
 const [rootX,rootY]=contact;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.translate(Math.round(x),Math.round(y));ctx.scale(flip?-1:1,1);
 ctx.drawImage(habitatAtlas,...source,-width*rootX,-height*rootY,width,height);
 ctx.restore();
 return true
}
function paintPlantContact(ctx,x,y,width){
 if(typeof ctx.createRadialGradient!=="function")return;
 ctx.save();ctx.translate(x,y);ctx.scale(width*.19,width*.10);
 const contact=ctx.createRadialGradient(0,0,.14,0,0,1);
 contact.addColorStop(0,"rgba(39,27,20,.47)");
 contact.addColorStop(.58,"rgba(39,27,20,.19)");
 contact.addColorStop(1,"rgba(39,27,20,0)");
 ctx.fillStyle=contact;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function stampGroundedPlant(ctx,o,atlas,width,flip,row=0){
 if(!atlas)return false;
 const cell=clamp(Math.floor((o.variant??0)*3),0,2),scale=width/GROUNDED_PLANT_WIDTH;
 paintPlantContact(ctx,o.x,o.y,width);
 ctx.save();ctx.imageSmoothingEnabled=true;
 ctx.translate(o.x,o.y);
 ctx.scale(flip?-1:1,1);
 ctx.drawImage(atlas,cell*GROUNDED_PLANT_WIDTH,row,GROUNDED_PLANT_WIDTH,GROUNDED_PLANT_HEIGHT,
  -width*.5,-GROUNDED_PLANT_FOOT*scale,width,GROUNDED_PLANT_HEIGHT*scale);
 ctx.restore();return true
}
function hash(a,b,c=0){let n=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1442695041);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296}
function rect(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function poly(ctx,pts,col){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=col;ctx.fill()}
function oval(ctx,x,y,rx,ry,col){ctx.save();ctx.translate(x,y);ctx.scale(Math.max(1,rx),Math.max(1,ry));ctx.beginPath();ctx.arc(0,0,1,0,PI*2);ctx.fillStyle=col;ctx.fill();ctx.restore()}
function line(ctx,a,b,color,w){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()}
function inView(x,y,b,pad=400){return x>b[0]-pad&&x<b[2]+pad&&y>b[1]-pad&&y<b[3]+pad}
function paintColdpineRootContact(ctx,x,y,width){
 if(typeof ctx.createRadialGradient!=="function")return;
 ctx.save();ctx.translate(x,y);ctx.scale(width*.29,width*.125);
 const contact=ctx.createRadialGradient(0,-.11,.10,0,0,1);
 contact.addColorStop(0,"rgba(36,32,27,.67)");
 contact.addColorStop(.48,"rgba(51,45,38,.38)");
 contact.addColorStop(.77,"rgba(58,53,45,.15)");
 contact.addColorStop(1,"rgba(58,53,45,0)");
 ctx.fillStyle=contact;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function paintRootedTree(ctx,o,atlas,[paintedWidth,paintedHeight],cell,variant,lodgeSpruce=false){
 const scale=Math.min(o.radius*(3.25+variant*.49)/paintedWidth,o.radius*4.4/paintedHeight);
 const width=ROOTED_TREE_WIDTH*scale,height=ROOTED_TREE_HEIGHT*scale;
 const foot=lodgeSpruce?COLDPINE_LODGE_TREE_FEET[cell]:ROOTED_TREE_FOOT;
 const contact=lodgeSpruce?paintColdpineRootContact:paintPlantContact;
 contact(ctx,o.x,o.y,paintedWidth*scale*1.5);
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(o.x,o.y);ctx.scale(variant<.5?-1:1,1);
 ctx.drawImage(atlas,cell*ROOTED_TREE_WIDTH,0,ROOTED_TREE_WIDTH,ROOTED_TREE_HEIGHT,
  -width*.5,-foot*scale,width,height);
 ctx.restore();return true
}
function frostbridgeFirFrame(o){
 if(!frostbridgeFirs)return null;
 const variant=hash(Math.round(o.x),Math.round(o.y),2017),cell=Math.floor(variant*2);
 const [width,height]=FROSTBRIDGE_FIR_EXTENTS[cell],radius=o.radius||40;
 const scale=Math.min(radius*(3.25+variant*.49)/width,radius*4.4/height);
 return {variant,cell,width:width*scale,height:height*scale}
}
function paintFrostbridgeFir(ctx,o,frame){
 return paintRootedTree(ctx,o,frostbridgeFirs,FROSTBRIDGE_FIR_EXTENTS[frame.cell],frame.cell,frame.variant)
}
function create(model,geometry,options={}){
 const footprint=options.footprint,climate=options.climate,setpieces=options.setpieces||null,raster=options.raster||null,unit=model.worldDesign.worldUnitScale;
 if(!footprint||!climate||!geometry?.roads)throw Error("Illustrated environment requires the actual land, climate and solid sources");
 const {forestLight}=options;
 const greenwood=window.VeilwardGreenwoodArt?.create({
  footprint,geometry,climate,model,composedLookout:options.composedLookout,paintRootBed,forestLight,
  sheets:{alder:mossAlders,heath:heatherwoodTrackHabitat,juniper:ravineJunipers,
   highland:worldscarTrees,meadow:thawFieldTrees,young:thawSaplings}
 })||null;
 const anchors=Object.fromEntries(model.nodes.map(n=>[n.id,n.point.map(q=>q*unit)]));
 const hubs=footprint.source.hubs.map(h=>({...h,x:anchors[h.anchor][0],y:anchors[h.anchor][1],r:h.radius*unit}));
 const solidById=new Map(geometry.solids.map(s=>[s.id,s]));
 const wetlandY=(anchors.mossmere_s?.[1]??Infinity)-1450;
 const exteriorLakeBank=geometry.waterways.find(water=>water.id==="mossmere_lake")?.polygon??[];
 const routeVerges=[];
 function paintWoodlandPlant(ctx,x,y,cell,width,flip,wet=false){
  const sheet=wet?mossVerges:eastHearthVerges;
  if(!sheet)return false;
  const scale=width/(wet?mossmereVergeExtents:eastHearthVergeExtents)[cell];
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(x,y);ctx.scale(flip?-1:1,1);
  ctx.drawImage(sheet,cell*VERGE_WIDTH,0,VERGE_WIDTH,VERGE_HEIGHT,
   -VERGE_WIDTH*.5*scale,-VERGE_FOOT*scale,VERGE_WIDTH*scale,VERGE_HEIGHT*scale);
  ctx.restore();return true
 }
 function paintRootBed(ctx,root,reach,seed){
  // Small asymmetrical colonies gather against the actual trunk. Both
  // clusters fit inside the ground clearance checked by the tree painter.
  const side=seed<.5?-1:1,scale=Math.min(reach,root.radius*2.85);
  const v=hash(root.x,root.y,776);
  const wet=root.biome==="greenwood_falls"&&v>.59;
  paintWoodlandPlant(ctx,side*scale*.41,scale*.13,wet?3:v<.24?2:v<.53?0:3,scale*.65,side<0,wet);
  if(v>.38)paintWoodlandPlant(ctx,-side*scale*.34,scale*.08,v>.72?0:3,scale*.46,side>0)
 }
 function placeRouteVerges(roadId,sites,atlas,extents){
  const road=geometry.roads.find(edge=>edge.id===roadId);
  if(!atlas||!road)return 0;
  const initialCount=routeVerges.length;
  for(const [fraction,offset,width,cell] of sites){
   const distance=road.total*fraction;
   const [a,b,prior,length]=road.parts.find(([, ,p,n])=>n>0&&p+n>=distance);
   const t=(distance-prior)/length,dx=b[0]-a[0],dy=b[1]-a[1];
   const x=a[0]+dx*t-dy/length*offset,y=a[1]+dy*t+dx/length*offset;
   const clear=width*.48;
   if(!footprint.onLand(x,y)||geometry.waterFootprintAt(x,y,clear)||
      geometry.nearRoad(x,y,undefined,clear+55)||geometry.obstacle(x,y,clear)||
      footprint.blocked(x,y,clear)||setpieces?.blocked(x,y,clear))continue;
   routeVerges.push({x,y,width,cell,atlas,sourceWidth:extents[cell],flip:hash(Math.round(x),Math.round(y),78)<.5})
  }
  return routeVerges.length-initialCount
 }
 const mossmereEastVergeCount=placeRouteVerges("mossmere_s--mossmere_e",mossmereVergeSites,mossVerges,mossmereVergeExtents);
 const eastHearthVergeCount=placeRouteVerges("greenwood_hearth--greenwood_east",eastHearthVergeSites,eastHearthVerges,eastHearthVergeExtents);
 // Low bracken, fallen twigs and ground ivy on the wide dry turns. Pairs
 // share a bank, leaving the opposite side open to frame the next bend.
 const woodlandBanks=[
  ["falls_overlook--greenwood_south",[[.211,201,86,0],[.253,264,108,2],[.336,-202,78,3],
   [.405,242,137,0],[.429,212,85,3],[.478,-227,125,2],[.503,-195,74,0],
   [.565,181,66,0],[.624,-207,92,3],[.695,225,126,2],[.732,169,63,0],[.838,-195,97,3]]],
  ["greenwood_south--greenwood_hearth",[[.075,-227,122,0],[.12,203,102,2],[.18,-182,73,3],
   [.245,-250,111,2],[.312,183,72,0],[.388,260,109,3],[.463,204,86,0],[.526,-190,85,2],
   [.622,-222,106,0],[.706,230,96,2],[.819,-249,104,3],[.872,177,65,0]]],
  ["greenwood_hearth--hermit",[[.092,206,88,0],[.18,-241,119,3],[.31,186,81,0],[.345,232,108,2],
   [.406,-224,92,3],[.482,192,93,2],[.57,-220,110,0],[.65,203,93,3],[.74,-243,122,2],[.81,-192,80,0]]],
  ["falls_w--mossmere_w",[[.155,216,97,2],[.288,-217,123,0],[.344,201,91,3],[.386,252,108,2],
   [.457,-183,79,0],[.53,-211,114,2],[.589,232,99,0],[.641,190,86,3],[.712,-243,114,0],[.766,192,81,2]]]
 ];
 const woodlandBankCount=woodlandBanks.reduce((total,[road,sites])=>
  total+placeRouteVerges(road,sites,eastHearthVerges,eastHearthVergeExtents),0);
 const northernWinterVergeCount=northernVergeSites.reduce((count,[road,sites])=>
  count+placeRouteVerges(road,sites,northernVerges,winterVergeExtents),0);
 const fires=new Map();
 if(habitatAtlas)for(const hub of hubs){
  if(hub.kind!=="camp"&&hub.kind!=="market")continue;
  for(const [side,forward] of [[.25,.23],[-.25,.22],[.32,.17],[-.34,.1]]){
   const x=hub.x+side*hub.r,y=hub.y+forward*hub.r;
   if(!footprint.onLand(x,y)||geometry.waterAt(x,y,78)||
      geometry.nearRoad(x,y,undefined,76)||geometry.obstacle(x,y,72)||
      footprint.blocked(x,y,70)||setpieces?.blocked(x,y,70))continue;
   fires.set(hub.id,{x,y});
   break
  }
 }
 function lightSnow(x,y){return climate.sample(x,y).snow}
 function shadow(ctx,x,y,rx,ry){oval(ctx,x+15,y+13,rx,ry,"rgba(20,30,48,.31)")}
 function bough(ctx,x,y,w,dy,level,snow,seed){
  // Jagged tiered silhouette with an interior dark face and staggered needles.
  const base=y+dy,reach=w;
  poly(ctx,[[x,base-level],[x-reach*.36,base-level*.45],[x-reach,base],[x+reach,base],[x+reach*.32,base-level*.46]],"#263f4c");
  poly(ctx,[[x,base-level*.94],[x-reach*.28,base-level*.43],[x-reach*.80,base-6],[x+reach*.62,base-5],[x+reach*.28,base-level*.5]],seed%2?"#385967":"#426770");
  poly(ctx,[[x-reach*.82,base-8],[x-reach*.68,base-19],[x-reach*.29,base-24],[x,base-19],
   [x+reach*.4,base-23],[x+reach*.70,base-6],[x+reach*.42,base-10],[x-reach*.42,base-10]],
   snow>.36?"#879eaa":"#557a73");
  if(snow>.13){
   const mix=clamp(snow);
   for(let i=0;i<5;i++){
    const q=hash(seed,i,77);if(q>mix*.95)continue;
    const xx=x-reach*.72+i*reach*.33,yy=base-15-(i%2)*9;
    poly(ctx,[[xx-14,yy+5],[xx-5,yy-5],[xx+11,yy],[xx+20,yy+6]],
     mix>.60?"#d9e6e7":"#b4c9c9");
    rect(ctx,xx+2,yy+4,8,4,"#f1f2ed")
   }
  }else{
   for(let i=0;i<6;i++){
    const xx=x-reach*.72+i*reach*.27,yy=base-17+(i%2)*5;
    rect(ctx,xx,yy,15,5,i%2?"#719480":"#5a8076")
   }
  }
 }
 function pine(ctx,o){
  const x=o.x,y=o.y,r=o.radius,seed=Math.floor(o.variant*1024),snow=typeof o.snow==="number"?o.snow:lightSnow(x,y);
  const height=r*3.5;
  shadow(ctx,x,y,r*1.25,r*.35);
  // Roots grow from the exact collider footpoint.
  poly(ctx,[[x-r*.21,y],[x-r*.24,y-height*.35],[x+r*.18,y-height*.43],[x+r*.25,y]],"#493d3c");
  rect(ctx,x-7,y-r*.6,r*.10,r*.6,"#987d69");
  for(let k=0;k<6;k++){
   const yy=y-height*.28-k*height*.12;
   bough(ctx,x+(hash(seed,k,31)-.5)*r*.09,yy,r*(1.18-k*.125),r*.45,r*.56,snow,seed+k)
  }
  // Soft upper ridge and glistening snow on the highest crown.
  poly(ctx,[[x-9,y-height*.96],[x,y-height*1.09],[x+10,y-height*.95]],snow>.33?"#e2e9e7":"#81a7a1");
  rect(ctx,x+13,y-height*.77,r*.12,5,snow>.4?"#ecf2ed":"#789d94")
 }
 function oak(ctx,o){
  const x=o.x,y=o.y,r=o.radius,snow=o.snow??lightSnow(x,y),seed=Math.floor(o.variant*997);
  shadow(ctx,x,y,r*1.25,r*.35);
  const treeY=y-r*.72;
  poly(ctx,[[x-r*.17,y],[x-r*.18,treeY-15],[x-r*.43,treeY-r*.65],[x-r*.20,treeY-r*.8],[x+8,treeY-r*.36],[x+r*.36,treeY-r*.75],[x+r*.43,treeY-r*.64],[x+r*.16,treeY-15],[x+r*.19,y]],"#55443f");
  line(ctx,[x,treeY],[x-r*.50,treeY-r*.90],"#86725e",8);
  line(ctx,[x,treeY],[x+r*.60,treeY-r*.95],"#86725e",7);
  const cold=snow>.42;
  for(let i=0;i<11;i++){
   const a=(i/11)*PI*2,s=hash(seed,i,7);
   const xx=x+Math.cos(a)*r*(.56+s*.3),yy=y-r*1.95+Math.sin(a)*r*(.52+s*.25);
   oval(ctx,xx+5,yy+11,r*(.54+s*.14),r*.35,cold?"#536875":"#2e574c");
   oval(ctx,xx,yy,r*(.53+s*.14),r*.32,cold?(i%3?"#7c9294":"#8da3a7"):
       (i%3?"#567e5d":"#6b9067"));
   if(i%2===0){
    poly(ctx,[[xx-r*.29,yy-9],[xx-r*.02,yy-21],[xx+r*.37,yy-6],[xx+r*.15,yy+1]],
     cold?"#c7d4d3":"#a0af7d")
   }
  }
  for(let i=0;i<8;i++){
   const xx=x+(hash(seed,i,43)-.5)*r*1.55,yy=y-r*1.90+(hash(seed,i,15)-.5)*r*.85;
   rect(ctx,xx,yy,12,5,cold?"#d9e2df":"#b4bd8d")
  }
 }
 function rock(ctx,o){
  const x=o.x,y=o.y,r=o.radius,seed=Math.floor(o.variant*1000),snow=o.snow??lightSnow(x,y);
  shadow(ctx,x,y,r*1.16,r*.28);
  const c=o.kind==="ruin"?"#777487":o.kind==="crystal"?"#635c83":"#646f80";
  if(o.kind==="crystal"){
   poly(ctx,[[x-r*.55,y-2],[x-r*.25,y-r*1.8],[x+r*.16,y-r*1.5],[x+r*.5,y-12],[x+r*.26,y+7]],"#4a456f");
   poly(ctx,[[x-r*.15,y-13],[x-r*.20,y-r*1.55],[x+r*.12,y-r*1.22],[x+r*.17,y-4]],"#9a9bc1");
   line(ctx,[x-r*.12,y-r*1.5],[x+r*.13,y-r*1.25],"#d3d6dc",5);
   return
  }
  poly(ctx,[[x-r,y-10],[x-r*.80,y-r*.56],[x-r*.34,y-r*.93],[x+r*.32,y-r*.78],
    [x+r*.89,y-r*.35],[x+r,y+3],[x+r*.65,y+r*.22],[x-r*.61,y+r*.18]],"#394555");
  poly(ctx,[[x-r*.86,y-r*.54],[x-r*.33,y-r*.95],[x+r*.32,y-r*.78],
    [x+r*.87,y-r*.34],[x+r*.55,y-7],[x-r*.55,y-13]],c);
  poly(ctx,[[x-r*.86,y-r*.54],[x-r*.33,y-r*.95],[x+r*.17,y-r*.87],[x-r*.05,y-r*.58],[x-r*.55,y-r*.42]],"#a0a7b2");
  poly(ctx,[[x+r*.2,y-r*.72],[x+r*.84,y-r*.32],[x+r*.58,y-7],[x+r*.17,y-17]],"#83889a");
  for(let k=0;k<3;k++){
   const px=x-r*.49+k*r*.45,py=y-r*.38+(k%2)*r*.13;
   line(ctx,[px,py],[px+16,py+6],"#435565",4)
  }
  if(snow>.15){
   poly(ctx,[[x-r*.63,y-r*.58],[x-r*.31,y-r*.97],[x+r*.04,y-r*.88],[x+r*.3,y-r*.66],[x-r*.12,y-r*.57]],
    snow>.65?"#e1e8e7":"#b9c9c8");
  }else{
   for(let i=0;i<5;i++)rect(ctx,x-r*.58+i*r*.23,y-6-i%2*5,10,5,"#8c9c7a")
  }
  if(o.kind==="cairn"||o.kind==="ruin"){
   rect(ctx,x-19,y-r*1.26,36,25,"#5c6473");rect(ctx,x-16,y-r*1.29,31,8,"#bbc4c2")
  }
 }
 function shrubs(ctx,o){
  const x=o.x,y=o.y,r=o.radius,kind=o.kind,snow=o.snow??lightSnow(x,y),seed=Math.floor(o.variant*10000);
  for(let i=0;i<14;i++){
   const px=x+(hash(seed,i,3)-.5)*r*1.5,py=y+(hash(seed,i,17)-.5)*r*.65;
   const v=hash(seed,i,9),h=14+v*19;
   line(ctx,[px,py],[px+3,py-h],kind==="reeds"?"#657f79":snow>.5?"#73848c":"#587760",2.5);
   if(kind==="flowerbed"){
    rect(ctx,px-3,py-h-3,7,7,i%4===0?"#d9c4d6":i%3===0?"#dfddbd":"#b8b4d1")
   }else if(kind==="scrub"){
    rect(ctx,px-5,py-h*.6,13,7,snow>.55?"#d9dfd9":"#83a07e")
   }else if(kind==="reeds")rect(ctx,px+1,py-h,3,7,"#ccb98a");
  }
 }
 function log(ctx,o){
  const x=o.x,y=o.y,r=o.radius;shadow(ctx,x,y,r,10);
  poly(ctx,[[x-r,y-19],[x+r*.8,y-38],[x+r,y-22],[x-r*.8,y-3]],"#493a3b");
  poly(ctx,[[x-r,y-28],[x+r*.8,y-43],[x+r*.86,y-31],[x-r*.9,y-14]],"#91775f");
  oval(ctx,x-r*.82,y-21,10,14,"#c3a384");oval(ctx,x-r*.82,y-21,5,8,"#5f4b43");
  for(let i=0;i<5;i++)line(ctx,[x-r*.65+i*r*.34,y-27-i*2],[x-r*.63+i*r*.34,y-22-i*2],"#b99a79",3)
 }
 const fieldTransition=model.nodes.find(node=>node.id==="thaw_camp")?.point[1];
 const thawFieldY=Number.isFinite(fieldTransition)&&model.worldDesign?fieldTransition*model.worldDesign.worldUnitScale-1270:Infinity;
 function canPaintThawFieldTree(o){
  return o.y>=thawFieldY&&(o.kind==="oak"?!!thawFieldTrees:!!thawSaplings)
 }
 function paintThawFieldTree(ctx,o){
  const sample=hash(Math.round(o.x),Math.round(o.y),1739);
  const grove=o.id?.match(/^grove_(\d+)_(\d+)$/);
  const cell=grove?(Number(grove[1])+2*Number(grove[2]))%4:Math.floor(sample*4);
  const [sx,sy,sw,sh,footX,footY]=THAW_FIELD_FRAMES[cell];
  const height=clamp(o.radius*[4.2,3.05,4.05,3.2][cell],136,303),width=height*sw/sh;
  paintPlantContact(ctx,o.x,o.y,width*1.22);
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(sample>.5?-1:1,1);ctx.imageSmoothingEnabled=true;
  ctx.drawImage(thawFieldTrees,sx,sy,sw,sh,-width*footX,-height*footY,width,height);
  ctx.restore();return true
 }
 function nearThawTrail(o){
  return geometry.nearRoad(o.x,o.y,edge=>edge.id==="village_south--thaw_camp"||
   edge.id==="thaw_camp--thaw_lower"||edge.id==="thaw_lower--ford_w",570)
 }
 function paintThawSapling(ctx,o){
  const pine=o.kind==="pine",variant=hash(Math.round(o.x),Math.round(o.y),379);
  const height=clamp(o.radius*(pine?3.67:3.51),130,222),scale=height/THAW_SAPLING_HEIGHT;
  const width=THAW_SAPLING_WIDTH*scale;
  paintPlantContact(ctx,o.x,o.y,width*1.36);
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(o.x,o.y);ctx.scale(variant<.5?-1:1,1);
  ctx.drawImage(thawSaplings,Math.floor(variant*4)%2*THAW_SAPLING_WIDTH,pine?THAW_SAPLING_HEIGHT:0,
   THAW_SAPLING_WIDTH,THAW_SAPLING_HEIGHT,-width*.5,-THAW_SAPLING_FOOT*scale,width,height);
  ctx.restore()
 }
 function nearMossmereHeath(o){
  return geometry.nearRoad(o.x,o.y,edge=>edge.id==="falls_e--mossmere_e",500)
 }
 function nearSouthernMossmere(o){
  return o.y>wetlandY||geometry.nearRoad(o.x,o.y,edge=>edge.id==="mossmere_w--mossmere_s"||edge.id==="mossmere_s--mossmere_e",600)
 }
 function nearWorldscarApproach(o){
  return geometry.nearRoad(o.x,o.y,edge=>edge.id==="north_woods--worldscar_foothill",530)
 }
 const worldscarWallToe=geometry.solids.find(solid=>solid.id==="worldscar_cliff_face")?.polygon?.slice(-2);
 function nearWorldscarWall(o){
  if(!worldscarWallToe)return false;
  const [[eastX,eastY],[westX,westY]]=worldscarWallToe;
  if(o.x<westX-620||o.x>eastX+820)return false;
  const along=clamp((o.x-westX)/(eastX-westX),0,1),toeY=westY+(eastY-westY)*along;
  return o.y>=toeY-130&&o.y<=toeY+1080
 }
 function worldscarBench(o){
  return (o.x>=56250&&o.x<=60800&&o.y>=15100&&o.y<=18000)||nearWorldscarWall(o)
 }
 const worldscarCourt=model.nodes.find(node=>node.id==="worldscar_ring")?.point.map(coordinate=>coordinate*model.worldDesign.worldUnitScale);
 function worldscarEastShelf(o){
  if(!worldscarCourt)return false;
  const x=o.x-worldscarCourt[0],y=o.y-worldscarCourt[1];
  return x>=-210&&x<=3410&&y>=-2320&&y<=-370
 }
 function eastShelfFrame(o){
  const field=o.id?.match(/^field_(\d+)_(\d+)$/);
  return field?(Number(field[1])+Number(field[2]))%4:Math.floor((o.variant??0)*4)
 }
 function eastShelfMarker(o){
  return !!worldscarShelfCairns&&o.solid&&o.biome==="worldscar"&&
   (o.kind==="cairn"||o.kind==="ruin")&&worldscarEastShelf(o)
 }
 function worldscarGrove(o){
  if(worldscarBench(o)||worldscarEastShelf(o))return true;
  return !!worldscarCourt&&Math.abs(o.x-worldscarCourt[0])<2480&&o.y>worldscarCourt[1]-2080&&o.y<worldscarCourt[1]+2620
 }
 function paintNorthwatchBenchStone(ctx,o){
  const variant=hash(Math.round(o.x),Math.round(o.y),2963),cell=Math.floor(variant*4);
  const cairn=o.kind==="cairn",frames=cairn?NORTHWATCH_BENCH_CAIRNS:NORTHWATCH_BENCH_FRAMES;
  const [sx,sy,sw,sh,footX,footY]=frames[cell];
  const width=clamp(o.radius*(cairn?2.10:[2.28,2.51,2.23,2.60][cell]),94,247),height=width*sh/sw;
  window.VeilwardHollowreachArt?.paintTreeContact?.(ctx,o,.83);
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.variant>.5?-1:1,1);ctx.imageSmoothingEnabled=true;
  ctx.drawImage(northwatchBenchStones,sx,sy,sw,sh,-width*footX,-height*footY,width,height);
  ctx.restore();return true
 }
 function paintWorldscarStone(ctx,o){
  const sample=hash(Math.round(o.x),Math.round(o.y),978);
  let cell=Math.floor(sample*4);
  if(nearWorldscarWall(o))cell=(Math.floor(o.x/440)+Math.floor(o.y/360))%4;
  else if(o.kind==="snowstone")cell=3;
  else if(worldscarEastShelf(o))cell=eastShelfFrame(o);
  const [paintedWidth,paintedHeight]=WEST_STONE_EXTENTS[cell];
  const scale=Math.min(o.radius*(2.65+sample*.25)/paintedWidth,o.radius*1.8/paintedHeight);
  const width=WEST_STONE_WIDTH*scale,height=WEST_STONE_HEIGHT*scale;
  paintPlantContact(ctx,o.x,o.y,paintedWidth*scale);
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.variant>.5?-1:1,1);
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(westWorldscarStones,cell*WEST_STONE_WIDTH,0,WEST_STONE_WIDTH,WEST_STONE_HEIGHT,
   -width*.5,-WEST_STONE_FOOT*scale,width,height);
  ctx.restore();return true
 }
 const coldpineLodge=model.nodes.find(node=>node.id==="colp_lodge")?.point.map(coordinate=>coordinate*model.worldDesign.worldUnitScale);
 function nearColdpineSpruceStand(o){
  const inLodgeStand=!!coldpineLodge&&Math.hypot(o.x-coldpineLodge[0],o.y-coldpineLodge[1])<1420;
  return inLodgeStand||geometry.nearRoad(o.x,o.y,edge=>edge.id==="colp_lodge--colp_ridge",510)
 }
 function nearHeatherwoodTrack(o){
  return geometry.nearRoad(o.x,o.y,edge=>edge.id==="commons--heather_path"||edge.id==="heather_path--ravine_w",490)
 }
 function nearMossmereBank(o){
  if(nearSouthernMossmere(o))return true;
  return exteriorLakeBank.some((point,index)=>
   window.VeilwardGeometry.closest(o.x,o.y,point,exteriorLakeBank[(index+1)%exteriorLakeBank.length]).d<1040)
 }
 function nearFrostbridgeFooting(o){
  return geometry.nearRoad(o.x,o.y,edge=>edge.crossing==="frostbridge_main",575)
 }
 function liveNativeTree(o){
  if(o.kind!=="oak"&&o.kind!=="pine")return false;
  const region=footprint.regionAt(o.x,o.y)?.id;
  if(region==="greenwood"||region==="greenwood_falls")return true;
  if(!o.solid||raster?.covers(o.x,o.y))return false;
  if(region==="mossmere")return !!mossAlders&&o.kind==="oak"&&nearMossmereBank(o);
  if(region==="heatherwood")return !!heatherwoodTrackHabitat&&o.kind==="oak"&&nearHeatherwoodTrack(o);
  if(region==="thawline")return !!thawSaplings&&nearThawTrail(o)||canPaintThawFieldTree(o);
  if(region==="coldpine")return !!coldpineLodgeSpruces&&o.kind==="pine"&&nearColdpineSpruceStand(o);
  if(region==="frost_river")return !!frostbridgeFirs&&o.kind==="pine"&&nearFrostbridgeFooting(o);
  if(region==="smugglers")return !!ravineJunipers;
  if(region==="worldscar"&&westWorldscarTrees&&worldscarGrove(o))return true;
  return !!worldscarTrees&&(region==="worldscar"||region==="old_crown")&&nearWorldscarApproach(o)
 }
 function paintMossmereAlder(ctx,o){
  if(!mossAlders||!nearMossmereBank(o))return false;
  const variant=hash(Math.round(o.x),Math.round(o.y),773),cell=Math.floor(variant*6)%3;
  return paintRootedTree(ctx,o,mossAlders,ALDER_EXTENTS[cell],cell,variant)
 }
 function drawHabitatFeature(ctx,o){
  if(!habitatAtlas)return false;
  const region=footprint.regionAt(o.x,o.y)?.id;
  if(region==="greenwood"||region==="greenwood_falls"){
   if(!options.composedLookout)return false;
   const stone=o.kind==="boulder"||o.kind==="snowstone";
   if(!stone&&o.kind!=="scrub"&&o.kind!=="flowerbed")return false;
   const wet=region==="greenwood_falls"&&o.variant>.43;
   const cell=stone?1:o.kind==="scrub"?0:3;
   const width=o.radius*(stone?2.35:1.69);
   const sheet=wet?mossVerges:eastHearthVerges;
   if(sheet&&forestLight?.weight(o.x,o.y)>.15){
    const {pool,herbs,contactImage}=window.VeilwardForestLight;
    const scale=width/(wet?mossmereVergeExtents:eastHearthVergeExtents)[cell];
    const img=contactImage(sheet,cell*VERGE_WIDTH,0,VERGE_WIDTH,VERGE_HEIGHT);
    pool(ctx,o.x+width*.14,o.y-width*.05,width*.73,width*.29,"13,25,32",.69);
    ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.variant<.5?-1:1,1);ctx.imageSmoothingEnabled=true;
    ctx.drawImage(img,-VERGE_WIDTH*scale*.5,-VERGE_FOOT*scale,VERGE_WIDTH*scale,VERGE_HEIGHT*scale);
    ctx.restore();
    if(stone)herbs(ctx,o.x+(o.variant<.5?-.28:.28)*width,o.y,width*1.15,o.variant,.89);
    return true
   }
   paintPlantContact(ctx,o.x,o.y,width*1.52);
   return paintWoodlandPlant(ctx,o.x,o.y,cell,width,o.variant<.5,wet)
  }
  if(region==="hollowreach")return false;
  const radius=o.radius||40,flip=(o.variant??0)>.5;
  if(o.kind==="oak"||o.kind==="pine"){
   if(coldpineLodgeSpruces&&region==="coldpine"&&o.kind==="pine"&&nearColdpineSpruceStand(o)){
    const variant=hash(Math.round(o.x),Math.round(o.y),1987),cell=Math.floor(variant*3);
    return paintRootedTree(ctx,o,coldpineLodgeSpruces,COLDPINE_LODGE_TREE_EXTENTS[cell],cell,variant,true)
   }
   if(frostbridgeFirs&&region==="frost_river"&&o.kind==="pine"&&nearFrostbridgeFooting(o)){
    return paintFrostbridgeFir(ctx,o,frostbridgeFirFrame(o))
   }
   if(heatherwoodTrackHabitat&&region==="heatherwood"&&o.kind==="oak"&&nearHeatherwoodTrack(o)){
    const variant=hash(Math.round(o.x),Math.round(o.y),2028),cell=Math.floor(variant*2);
    return paintRootedTree(ctx,o,heatherwoodTrackHabitat,HEATHERWOOD_TREE_EXTENTS[cell],cell,variant)
   }
   const winterArt=window.VeilwardHollowreachArt;
   if(winterArt?.ready&&o.kind==="pine"&&(region==="coldpine"||region==="frost_river")){
    winterArt.paintTreeContact(ctx,o);winterArt.paintWinterTree(ctx,o);return true
   }
   if(region==="thawline"){
    if(thawSaplings&&nearThawTrail(o)){paintThawSapling(ctx,o);return true}
    if(canPaintThawFieldTree(o)){
     if(o.kind==="oak")return paintThawFieldTree(ctx,o);
     paintThawSapling(ctx,o);return true
    }
   }
   if(region==="mossmere"&&o.kind==="oak"&&paintMossmereAlder(ctx,o))return true;
   if(westWorldscarTrees&&region==="worldscar"&&worldscarGrove(o)){
    const variant=hash(Math.round(o.x),Math.round(o.y),974);
    const cell=variant<.22?2:o.kind==="pine"?1:0;
    return paintRootedTree(ctx,o,westWorldscarTrees,WEST_WORLDSCAR_TREE_EXTENTS[cell],cell,variant)
   }
   if(worldscarTrees&&(region==="worldscar"||region==="old_crown")&&nearWorldscarApproach(o)){
    const variant=hash(Math.round(o.x),Math.round(o.y),971),cell=o.kind==="pine"?Math.floor(variant*2):2;
    return paintRootedTree(ctx,o,worldscarTrees,WORLDSCAR_TREE_EXTENTS[cell],cell,variant)
   }
   let kind=o.kind==="pine"?"spruce":"meadowOak";
   if(region==="worldscar")kind="uplandLarch";
   else if(region==="mossmere")kind="alder";
   else if(region==="smugglers"){
    if(stampGroundedPlant(ctx,o,ravineJunipers,clamp(radius*3.24,145,256),flip))return true;
    kind="juniper"
   }
   else if(lightSnow(o.x,o.y)>.41)
    kind=o.kind==="pine"?"windpine":"thawBirch";
   if(kind==="uplandLarch")return stampHabitat(ctx,kind,o.x,o.y,clamp(radius*4.65,148,335),flip);
   const width=clamp(kind==="spruce"?radius*2.65:radius*(kind==="juniper"?3.9:3.45),95,310);
   if(region==="old_crown"||region==="thawline"&&nearThawTrail(o)||region==="heatherwood"&&nearMossmereHeath(o))
    paintPlantContact(ctx,Math.round(o.x),Math.round(o.y),width*1.25);
   return stampHabitat(ctx,kind,o.x,o.y,width,flip)
  }
  if(northwatchBenchStones&&region==="northwatch"&&(o.kind==="cairn"||o.kind==="boulder"||o.kind==="snowstone"))
   return paintNorthwatchBenchStone(ctx,o);
  if(o.kind==="boulder"||o.kind==="snowstone"){

   if(westWorldscarStones&&region==="worldscar"&&(worldscarBench(o)||worldscarEastShelf(o)))return paintWorldscarStone(ctx,o);
   const kind=lightSnow(o.x,o.y)>.63?(flip?"snowbank":"micaScrub"):"scree";
   const width=clamp(radius*2.9,75,251);
   if(region==="thawline"&&nearThawTrail(o))paintPlantContact(ctx,Math.round(o.x),Math.round(o.y),width*1.36);
   return stampHabitat(ctx,kind,o.x,o.y,width,flip)
  }
  if(region==="mossmere"&&mossHeath&&(o.kind==="scrub"||o.kind==="flowerbed")&&nearMossmereBank(o))
   return stampGroundedPlant(ctx,o,mossHeath,clamp(radius*1.44,54,116),flip);
  if(heatherwoodTrackHabitat&&(region==="heatherwood"||region==="smugglers")&&
     (o.kind==="scrub"||o.kind==="flowerbed")&&nearHeatherwoodTrack(o))
   return stampGroundedPlant(ctx,o,heatherwoodTrackHabitat,clamp(radius*2.45,78,147),flip,ROOTED_TREE_HEIGHT);
  if(region==="heatherwood"&&mossHeath&&(o.kind==="scrub"||o.kind==="flowerbed")&&nearMossmereHeath(o))
   return stampGroundedPlant(ctx,o,mossHeath,clamp(radius*1.68,64,132),flip);
  if(region==="smugglers"&&(o.kind==="scrub"||o.kind==="flowerbed")){
   const width=clamp(radius*(o.kind==="scrub"?1.86:1.53),62,118);
   return stampGroundedPlant(ctx,o,ravineScrub,width,flip)||stampHabitat(ctx,"heather",o.x,o.y,width,flip,[.43,.951])
  }
  if(o.kind==="scrub"){
   if(lightSnow(o.x,o.y)>.48)return stampHabitat(ctx,"micaScrub",o.x,o.y,clamp(radius*2.1,62,140),flip);
   if(region==="heatherwood"||region==="worldscar"||region==="thawline")
    return stampHabitat(ctx,"heather",o.x,o.y,clamp(radius*2.5,76,172),flip)
  }
  return false
 }
 function paintRavineFieldRubble(ctx,o){
  const random=hash(Math.round(o.x),Math.round(o.y),3184);
  const cell=o.id?.match(/^field_(\d+)_(\d+)$/);
  const index=cell?(Number(cell[1])+2*Number(cell[2]))%4:Math.floor(random*4);
  const [sx,sy,sw,sh,footX,footY]=RAVINE_RUBBLE_FRAMES[index];
  const width=clamp(o.radius*(2.1+random*.29),97,227),height=width*sh/sw;
  paintPlantContact(ctx,o.x,o.y,width*1.14);
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(random<.5?-1:1,1);ctx.imageSmoothingEnabled=true;
  ctx.drawImage(ravineRubble,sx,sy,sw,sh,-width*footX,-height*footY,width,height);
  ctx.restore();return true
 }
 function paintEastShelfMarker(ctx,o){
  const cell=eastShelfFrame(o);
  const width=clamp(o.radius*2.7,120,229),scale=width/SHELF_CAIRN_SIZE;
  paintPlantContact(ctx,o.x,o.y,width*1.42);
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.translate(o.x,o.y);ctx.scale(o.variant<.5?-1:1,1);
  ctx.drawImage(worldscarShelfCairns,cell%2*SHELF_CAIRN_SIZE,Math.floor(cell/2)*SHELF_CAIRN_SIZE,
   SHELF_CAIRN_SIZE,SHELF_CAIRN_SIZE,-width*.5,-SHELF_CAIRN_FOOT*scale,width,width);
  ctx.restore();return true
 }
 function drawHighlandStone(ctx,o){
  if(ravineRubble&&o.kind==="ruin"&&o.biome==="smugglers")return paintRavineFieldRubble(ctx,o);
  if(eastShelfMarker(o))return paintEastShelfMarker(ctx,o);
  const marker=o.kind==="cairn"||o.kind==="ruin";
  const crystal=o.biome==="worldscar"&&o.kind==="crystal";
  const atRavine=o.biome==="smugglers"&&marker;
  const atUpland=(o.biome==="worldscar"||o.biome==="old_crown")&&marker;
  if(!crystal&&!atRavine&&!atUpland)return false;
  const rim=crystal||atRavine;
  const atlas=rim?ravineAtlas:waystoneAtlas;
  if(!atlas)return false;
  const cellW=rim?RIM_WIDTH:WAYSTONE_WIDTH,cellH=rim?RIM_HEIGHT:WAYSTONE_HEIGHT;
  const foot=rim?RIM_FOOT:WAYSTONE_FOOT;
  const cell=crystal?0:o.kind==="ruin"?1:!rim&&o.variant<.64?0:2;
  const width=clamp(o.radius*2.16,105,202),scale=width/cellW;
  // The painted front foot lands on the same source point as collision.
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.drawImage(atlas,cell*cellW,0,cellW,cellH,
   o.x-width*.5,o.y-foot*scale,width,cellH*scale);
  ctx.restore();return true
 }
 function drawFeature(ctx,o){
  if(raster?.paintPassFeature?.(ctx,o)||drawHighlandStone(ctx,o))return;
  if(raster?.paintWetlandReeds?.(ctx,o)||drawHabitatFeature(ctx,o)||raster?.drawFeature(ctx,o))return;
  // R17: detailed, native-pixel art only on EXISTING Greenwood root objects.
  if(greenwood?.paintFeature(ctx,o))return;
  switch(o.kind){
   case "pine":pine(ctx,o);break;
   case "oak":oak(ctx,o);break;
   case "flowerbed":case "scrub":case "reeds":shrubs(ctx,o);break;
   case "fallenlog":log(ctx,o);break;
   default:rock(ctx,o);
  }
 }
 function drawGround(ctx,b,painted=false){
  if(!painted)drawGroundBrush(ctx,b);
  greenwood?.paintForestFloor(ctx,b);
  for(const {x,y,width,cell,flip,atlas,sourceWidth} of routeVerges){
   if(!inView(x,y,b,width*1.25))continue;
   const scale=width/sourceWidth,drawWidth=VERGE_WIDTH*scale;
   paintPlantContact(ctx,x,y,width*1.26);
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(x,y);ctx.scale(flip?-1:1,1);
   ctx.drawImage(atlas,cell*VERGE_WIDTH,0,VERGE_WIDTH,VERGE_HEIGHT,
    -drawWidth*.5,-VERGE_FOOT*scale,drawWidth,VERGE_HEIGHT*scale);
   ctx.restore()
  }
 }
 function drawGroundBrush(ctx,b){
  // Locally-authored surface brush. Avoid the old evenly peppered 32px
  // confetti pattern: no per-tile random material changes and very few white
  // speckles. Fern, meadow and snowbank shapes have a consistent light source.
  const cell=112;
  for(let iy=Math.floor(b[1]/cell)-1;iy<=Math.ceil(b[3]/cell);iy++)
   for(let ix=Math.floor(b[0]/cell)-1;ix<=Math.ceil(b[2]/cell);ix++){
    const x=ix*cell+hash(ix,iy,1)*cell;
    const y=iy*cell+hash(ix,iy,2)*cell;
    if(!footprint.onLand(x,y)||geometry.waterAt(x,y,0)||raster?.coversGround?.(x,y))continue;
    // Greenwood's R20 source-linked artist replaces disconnected micrograss
    // and flowers. Preserve the original treatment in other biomes.
    if(greenwood&&["greenwood","greenwood_falls"].includes(
      footprint.regionAt(x,y)?.id))continue;
    const c=climate.sample(x,y),n=hash(ix,iy,52);
    const size=24+hash(ix,iy,26)*25;
    if(c.snow>.52){
     if(n>.62){
      // Blue undercut beneath a continuous creamy overhanging snow bank.
      poly(ctx,[[x-size,y+2],[x-size*.72,y-11],[x-size*.19,y-16],[x+size*.43,y-11],
       [x+size,y+3],[x+size*.71,y+12],[x-size*.67,y+11]],"rgba(73,106,139,.20)");
      poly(ctx,[[x-size,y-3],[x-size*.73,y-16],[x-size*.2,y-22],[x+size*.39,y-15],
       [x+size*.83,y-2],[x+size*.35,y+4],[x-size*.63,y+2]],"rgba(230,237,235,.45)");
      rect(ctx,x-size*.46,y-16,size*.78,4,"rgba(250,246,230,.39)")
     }else if(n>.43){
      // Wind-bent grass silhouettes emerging through the snow.
      for(let k=0;k<3;k++){
       const px=x+(k-1)*12;
       line(ctx,[px,y],[px-4,y-14-k*2],"rgba(91,117,123,.25)",2)
      }
     }
    }else if(c.wet>.70){
     if(n>.16){
      oval(ctx,x,y,size*.58,size*.20,"rgba(37,81,84,.20)");
      for(let k=0;k<5;k++){
       const px=x+(k-2)*9;
       line(ctx,[px,y+3],[px+3,y-22-k%2*5],"rgba(120,153,128,.45)",3);
       if(k%2===0)rect(ctx,px+3,y-21,4,8,"rgba(179,174,113,.42)")
      }
     }
    }else{
     if(n>.12){
      const meadow=c.meadow>.55;
      const tall=meadow?18:28;
      for(let k=0;k<7;k++){
       const xx=x+(hash(ix+k,iy,33)-.5)*size*1.9;
       const yy=y+(hash(ix,iy+k,49)-.5)*size*.95;
       const h=tall*(.55+hash(k,ix,28)*.64);
       line(ctx,[xx,yy+2],[xx-6,yy-h*.8],meadow?"rgba(83,111,76,.45)":"rgba(42,92,71,.43)",2.4);
       line(ctx,[xx,yy],[xx+5,yy-h],meadow?"rgba(191,187,118,.52)":"rgba(119,159,107,.44)",2.2)
      }
     }
     if(n>.78){
      for(let k=0;k<5;k++){
       const px=x+(k-2)*13,py=y-(k%2)*10;
       rect(ctx,px,py-14,5,7,k%3===0?"#d8b6d0":k%3===1?"#f0deb0":"#c7d0e0");
       rect(ctx,px+1,py-10,3,3,"#f1edc7")
      }
     }
    }
   }

 }
 function cottage(ctx,h,solid){
  if(!solid?.polygon)return;
  const pts=solid.polygon,xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1]);
  const x=Math.min(...xx),y=Math.min(...yy),w=Math.max(...xx)-x,d=Math.max(...yy)-y;
  // Three-quarter architecture: pitched roof, eaves and front facade separate
  // planes from the same physical building footprint, never a flat rectangle.
  shadow(ctx,x+w*.56,y+d*.84,w*.6,d*.34);
  poly(ctx,[[x+2,y+d*.12],[x+w*.56,y-d*.20],[x+w+5,y+d*.14],[x+w+5,y+d*.87],[x+w*.5,y+d*1.03],[x+2,y+d*.78]],"#3d3e4e");
  poly(ctx,[[x+w*.5,y+d*.37],[x+w+5,y+d*.19],[x+w+4,y+d*.85],[x+w*.5,y+d]],"#655447");
  poly(ctx,[[x+7,y+d*.34],[x+w*.5,y+d*.44],[x+w*.5,y+d],[x+7,y+d*.80]],"#685448");
  for(let i=0;i<8;i++){
   const bx=x+12+i*(w*.45/8);
   line(ctx,[bx,y+d*.42+i*.12],[bx,y+d*.84+i*.12],"#443d43",4)
  }
  // The gable roof has a sloped tile plane and snowy broken silhouette.
  poly(ctx,[[x-44,y+d*.34],[x+w*.45,y-d*.54],[x+w+58,y+d*.14],[x+w*.56,y+d*.47]],"#283b52");
  poly(ctx,[[x-38,y+d*.29],[x+w*.45,y-d*.49],[x+w+39,y+d*.15],[x+w*.54,y+d*.42]],"#526079");
  for(let row=0;row<7;row++)for(let col=0;col<8;col++){
   const rx=x+w*.45+(col-4)*(w*.15),ry=y-d*.48+row*d*.13+Math.abs(col-4)*d*.07;
   rect(ctx,rx,ry,Math.max(12,w*.115),7,(col+row)%3?"#8a97a9":"#bac9d0")
  }
  poly(ctx,[[x-33,y+d*.21],[x+w*.45,y-d*.49],[x+w+32,y+d*.13],[x+w*.56,y+d*.28],
   [x+w*.40,y-d*.16],[x+w*.19,y+d*.04]],"rgba(224,235,234,.65)");
  poly(ctx,[[x+w*.48,y+d*.49],[x+w*.63,y+d*.43],[x+w*.63,y+d*.98],[x+w*.48,y+d*1.03]],"#2b3038");
  rect(ctx,x+w*.52,y+d*.69,8,11,"#c6a874");
  for(const part of [.18,.78]){
   rect(ctx,x+w*part-2,y+d*.58,w*.13,d*.16,"#332d35");
   rect(ctx,x+w*part,y+d*.60,w*.11,d*.13,"#dfac62");
   rect(ctx,x+w*part+5,y+d*.63,w*.07,d*.06,"#f8d48a")
  }
  rect(ctx,x+w*.71,y-d*.53,w*.11,d*.46,"#5f5460");
  rect(ctx,x+w*.695,y-d*.56,w*.14,12,"#d8e2e1");
  // Lit doorway steps and physical-foot entry.
  for(let i=0;i<4;i++){
   const sy=y+d*.93+i*15;
   poly(ctx,[[x+w*.46-i*8,sy],[x+w*.61+i*9,sy],[x+w*.64+i*11,sy+8],[x+w*.44-i*10,sy+8]],
    i%2?"#8993a0":"#c2c6c5")
  }
 }
 function marker(ctx,h){
  const {x,y}=h,kind=h.kind;
  if(raster?.paintLandmarkHub?.(ctx,h))return;
  const c=climate.sample(x,y),snow=c.snow>.4;
  if(kind==="settlement"){
   // Real packed-stone snowbound crossroads; leave the usable footpoint clear.
   for(let i=0;i<12;i++){
    const theta=i*PI/6,rad=h.r*.37;
    const px=x+Math.cos(theta)*rad,py=y+Math.sin(theta)*rad*.7;
    rect(ctx,px,py,23,6,snow?"#e9eee7":"#9ca78a")
   }
   for(const side of [-1,1]){
    const px=x+side*h.r*.48,py=y+h.r*.14;
    rect(ctx,px,py-125,12,128,"#514743");
    poly(ctx,[[px-16,py-124],[px+8,py-139],[px+30,py-124],[px+14,py-113]],"#333c4a");
    rect(ctx,px-8,py-116,35,21,"#d9a46a");
    rect(ctx,px+2,py-113,11,14,"#f9dea1");
    oval(ctx,px,py-96,80,55,"rgba(232,174,90,.10)");
   }
  }else if(kind==="monument"||kind==="sanctuary"||kind==="arcane"){
   // Elevated plinths and carved standing stones, beyond the clear central path.
   const tones=kind==="arcane"?["#51445f","#9e91b0","#ded3e6"]:["#414e63","#8a96a7","#dfe6e5"];
   for(let i=0;i<9;i++){
    const angle=PI*2*i/9,px=x+Math.cos(angle)*h.r*.39,py=y+Math.sin(angle)*h.r*.25;
    const base=18+(i%3)*8;
    poly(ctx,[[px-17,py],[px-18,py-base-32],[px,py-base-56],[px+20,py-base-32],[px+18,py]],tones[0]);
    poly(ctx,[[px-14,py-base-32],[px,py-base-52],[px+3,py-base-18],[px-14,py-7]],tones[1]);
    rect(ctx,px-6,py-base-23,11,7,tones[2])
   }
  }else if(kind==="clearing"){
   // Phase 9 R25b: a natural waypoint is NOT a circular row of 32
   // light-colored rectangular marker chips. The original painterly
   // forest floor and source-rooted canopy already ground this location.
   // No fake objects or new physical obstacles are added.
  }else if(kind==="camp"||kind==="market"){
   if(habitatAtlas){
    const fire=fires.get(h.id);
    if(fire)stampHabitat(ctx,"fire",fire.x,fire.y,146);
    return
   }
   // Intentionally placed shallow ground prop, warm centre.
   const yy=y+h.r*.18;
   oval(ctx,x,yy,76,31,"rgba(21,34,42,.37)");
   for(let i=0;i<9;i++){
    const a=i*PI*2/9,px=x+Math.cos(a)*56,py=yy+Math.sin(a)*27;
    rect(ctx,px,py,20,10,"#8a8b83")
   }
   poly(ctx,[[x-22,yy],[x-7,yy-49],[x+8,yy-20],[x+24,yy-40],[x+30,yy]],
    "#d68a4d");
   poly(ctx,[[x-9,yy],[x+1,yy-30],[x+9,yy-7],[x+18,yy]],"#f6d998");
  }else if(kind==="lookout"){
   // R36: original transparent R18 rock and fern terraces, with the
   // central physically climbable Falls stair left fully open.
   greenwood?.paintFallsOverlook(ctx,h);
  }else if(kind==="watchtower"){
   for(let i=0;i<5;i++){
    const xx=x-160+i*80,yy=y-160+(i%2)*15;
    poly(ctx,[[xx-28,yy],[xx-25,yy-74],[xx+22,yy-86],[xx+37,yy-11],[xx+21,yy]],"#4a5061");
    poly(ctx,[[xx-24,yy-72],[xx+20,yy-84],[xx+31,yy-62],[xx-17,yy-48]],"#a2a7af");
    rect(ctx,xx-21,yy-77,40,7,"#d0d6d4")
   }
  }else if(kind==="cave"){
   oval(ctx,x,y-89,200,130,"#41465b");
   oval(ctx,x,y-83,124,87,"#101f2f");
   for(let i=0;i<8;i++){
    const xx=x-172+i*48;
    poly(ctx,[[xx-24,y-132],[xx,y-176-(i%2)*15],[xx+29,y-122]],"#73798a")
   }
  }else if(kind==="hermit"&&window.VeilwardGreenwoodSanctuary?.stamp(
    ctx,x,y-88,424,424)){
   // R21: source-painted moss roof, stone chimney and timber refuge.
   // The actual marker is still rooted to the existing hermit waypoint.
  }else if(kind==="lodge"||kind==="hermit"){
   // Safe fallback while RGBA original is not available: no blank cottage.
   const yy=y-165;
   poly(ctx,[[x-116,yy-20],[x+111,yy-20],[x+103,yy+91],[x-119,yy+91]],"#54483f");
   poly(ctx,[[x-151,yy-15],[x,yy-154],[x+144,yy-16],[x,yy+8]],kind==="lodge"?"#53677a":"#516654");
   poly(ctx,[[x-143,yy-16],[x,yy-152],[x+130,yy-20],[x,yy-4]],snow?"#d0dbdd":"#78947a");
   rect(ctx,x-21,yy+34,41,55,"#28353b");rect(ctx,x+61,yy+15,24,22,"#f0bd77")
  }
 }
 function* drawForestLight(ctx,bounds){
  if(!forestLight?.near(bounds))return;
  yield* forestLight.paintFloor(ctx,bounds);
  yield;
  yield* forestLight.paintBanks(ctx,bounds);
  yield;
  greenwood?.paintCastShadows(ctx,bounds);
  for(const o of setpieces?.objects||[]){
   if(o.kind!=="forest_cottage"||o.anchor!=="greenwood_hearth"||!inView(o.x,o.y,bounds,480))continue;
   const {x,y}=o,{pool,herbs}=window.VeilwardForestLight;
   pool(ctx,x+77,y-40,255,118,"17,24,42",.69);
   pool(ctx,x,y-24,186,63,"14,15,26",.87);
   pool(ctx,x-19,y+14,116,73,"246,181,82",.37);
   herbs(ctx,x-117,y-3,158,.55);herbs(ctx,x+118,y-12,156,.3);
  }
  yield
 }
 function drawFeatures(ctx,bounds,skipWinter=false){
  // Both sparse mature props and the new collision-backed young woodland
  // share one painter's order and the same physical root coordinates.
  const features=[...footprint.cells(bounds,440),...footprint.groves(bounds,440)]
   .sort((a,b)=>a.y-b.y);
  // R33b: true Greenwood tree sprites are rendered in a world-space live
  // Y-sorted layer rather than baked into static ground tiles.
  if(!ctx.dynamicGreenwoodTrees){
   greenwood?.paintCanopyLinks(ctx,bounds,features);
   greenwood?.paintHearthEdgeBoughs(ctx,bounds,features);
   greenwood?.paintHearthUpperForest(ctx,bounds,features)
  }
  for(const f of features){
   if(skipWinter&&raster?.covers(f.x,f.y))continue;
   if(ctx.dynamicGreenwoodTrees&&(liveNativeTree(f)||eastShelfMarker(f)))continue;
   drawFeature(ctx,f)
  }
  for(const h of hubs)if(inView(h.x,h.y,bounds,h.r+460)){
   if(skipWinter&&raster?.covers(h.x,h.y))continue;
   if(raster?.drawHub(ctx,h))continue;
   // The new detailed Coldpine cottage supersedes the old schematic lodge;
   // never paint two mutually incompatible buildings on one footprint.
   if(h.kind==="lodge"&&setpieces?.objects.some(o=>o.anchor==="colp_lodge"&&o.kind==="snow_cottage"))continue;
   if(h.kind==="smithy")cottage(ctx,h,solidById.get(h.solidId));
   else marker(ctx,h)
  }
 }
 function drawStatic(ctx,s){
  if(s.material!=="pine-trunk"&&s.material!=="tree-trunk")return false;
  const x=s.cx,y=s.cy;
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(s.radius))return false;
  const tree={id:s.id,x,y,radius:s.radius,kind:s.material==="pine-trunk"?"pine":"oak",solid:true,
   variant:hash(Math.floor(x/100),Math.floor(y/100),3)};
  if(ctx.dynamicGreenwoodTrees&&liveNativeTree(tree))return true;
  if(raster?.drawStatic(ctx,s))return true;
  drawFeature(ctx,{...tree,snow:lightSnow(x,y)});
  return true
 }

 // R33b: render from the SAME real roots, but separately from the terrain
 // cache. Sort relative to the moving actor's feet so that an adult tree
 // can genuinely be behind or in front of the character.
 let liveForestCache={x:Infinity,y:Infinity,w:0,h:0,trees:[]};
 function livingForest(bounds){
  const x=(bounds[0]+bounds[2])*.5,y=(bounds[1]+bounds[3])*.5,
   w=bounds[2]-bounds[0],h=bounds[3]-bounds[1];
  if(Math.hypot(x-liveForestCache.x,y-liveForestCache.y)<85&&
   liveForestCache.w===w&&liveForestCache.h===h)return liveForestCache.trees;
  const b=[bounds[0]-650,bounds[1]-740,bounds[2]+650,bounds[3]+740];
  const features=[...footprint.cells(b,480),...footprint.groves(b,480)];
  for(const s of geometry.solids){
   if(!["pine-trunk","tree-trunk"].includes(s.material)||
    !Number.isFinite(s.cx)||!Number.isFinite(s.cy))continue;
   features.push({id:s.id,x:s.cx,y:s.cy,radius:s.radius,
    kind:s.material==="pine-trunk"?"pine":"oak",solid:true,
    variant:hash(Math.floor(s.cx/100),Math.floor(s.cy/100),3)})
  }
  const seen=new Set(),trees=features.filter(o=>{
   if(!o?.solid||!o.id||seen.has(o.id)||!(liveNativeTree(o)||eastShelfMarker(o)))return false;
   seen.add(o.id);return true
  }).sort((a,b)=>a.y-b.y);
  // Separate boughs belong only to the fallback art. Reuse this selection
  // until the visible root list changes instead of sorting it every frame.
  const woodland=trees.filter(tree=>["greenwood","greenwood_falls"].includes(
   footprint.regionAt(tree.x,tree.y)?.id)&&!greenwood.usesCloseNativeTree(tree));
  liveForestCache={x,y,w,h,trees,woodland};return trees
 }
 // Most roots are on the same plane. Only sample a grade when a root
 // can overlap the actor near the depth boundary. Higher ground recedes.
 function inFront(root,player){
  const gap=root.y-player.y;
  if(Math.abs(gap)>36||Math.abs(root.x-player.x)>330||!Number.isFinite(player.groundHeight))return gap>0;
  const rise=geometry.elevationAt(root.x,root.y)-player.groundHeight;
  return gap>Math.max(-36,Math.min(36,rise*24))
 }
 const hearthHome=setpieces?.objects?.find(o=>o.kind==="forest_cottage"&&o.anchor==="greenwood_hearth");
 const retreat=hubs.find(h=>h.kind==="hermit");
 function foregroundRoof(ctx,player){
  const {x,y}=player;
  const home=hearthHome&&Math.abs(hearthHome.x-x)<253&&hearthHome.y-y<344&&inFront(hearthHome,player);
  const hermit=retreat&&Math.abs(retreat.x-x)<288&&retreat.y-y<516&&inFront(retreat,player);
  if(!home&&!hermit)return;
  window.VeilwardContact?.foreground(ctx,player,c=>home?
   window.VeilwardGreenwoodHearth?.stamp(c,hearthHome):
   window.VeilwardGreenwoodSanctuary?.stamp(c,retreat.x,retreat.y-88,424,424))
 }
 function drawDynamicForest(ctx,bounds,player,pass="back"){
  if(!greenwood||!ctx?.drawImage||!player)return 0;
  const roots=livingForest(bounds);
  if(pass==="back"&&liveForestCache.woodland.length){
   const woodland=liveForestCache.woodland;
   greenwood.paintCanopyLinks(ctx,bounds,woodland);
   greenwood.paintHearthEdgeBoughs(ctx,bounds,woodland);
   greenwood.paintHearthUpperForest(ctx,bounds,woodland);
   greenwood.paintFallsCanopyBoughs(ctx,bounds,woodland)
  }
  let count=0;
  for(const tree of roots){
   const front=inFront(tree,player);
   if(front!==(pass==="front"))continue;
   if(eastShelfMarker(tree)){
    if(inView(tree.x,tree.y,bounds,250)){paintEastShelfMarker(ctx,tree);count++}
    continue
   }
   const profile=greenwood.woodlandProfile(tree);
   const elder=(tree.authoredGrove?(tree.kind==="oak"?1.20:1.08):1)*(profile?.growth||1);
   const w=tree.radius*(tree.kind==="oak"?5.4:4.6)*elder,
     h=tree.radius*(tree.kind==="oak"?7.0:7.6)*elder;
   if(tree.x+w*.5<bounds[0]-35||tree.x-w*.5>bounds[2]+35||
      tree.y<bounds[1]-35||tree.y-h>bounds[3]+35)continue;
   const closeNativeTree=greenwood.usesCloseNativeTree(tree);
   const inLeaves=front&&(closeNativeTree?
    Math.abs(tree.x-player.x)<w*.50+44&&player.y-100<tree.y-32&&player.y>tree.y-h-15:
    Math.abs(tree.x-player.x)<w*.48+23&&player.y-95<tree.y-h*.30&&player.y>tree.y-h-5);
   ctx.save();
   // The woodland pilot cuts a feathered window only over the traveller.
   // Other regions retain their original whole-tree transparency.
   if(inLeaves&&profile?.amount>.1){
    greenwood.paintFeature(ctx,tree,player);
    ctx.restore();count++;continue
   }
   if(inLeaves){
    const region=footprint.regionAt(tree.x,tree.y)?.id;
    const opacity=closeNativeTree ? .44 : ((region==="greenwood"||region==="greenwood_falls") ? .24 : .56);
    ctx.globalAlpha=(typeof ctx.globalAlpha==="number"?ctx.globalAlpha:1)*opacity
   }
   drawFeature(ctx,tree);
   ctx.restore();count++
  }
  return count
 }

 function foreground(ctx,player){
  if(raster?.drawForeground(ctx,player))return;
  // R33b foreground trees have already been drawn, with authentic
  // per-tree fade. Never add a second leaf layer over the hero.
  if(ctx.dynamicGreenwoodLive&&
    ["greenwood","greenwood_falls"].includes(
      footprint.regionAt(player.x,player.y)?.id))return;
  if(greenwood&&["greenwood","greenwood_falls"].includes(
   footprint.regionAt(player.x,player.y)?.id)){
   greenwood.paintForegroundCanopy(ctx,player);return
  }
  for(const o of [...footprint.cells([player.x-320,player.y-320,player.x+320,player.y+240],175),
  ...footprint.groves([player.x-320,player.y-320,player.x+320,player.y+240],175)]){
   if(!["pine","oak"].includes(o.kind)||o.y<=player.y||Math.abs(o.x-player.x)>o.radius*1.4||o.y-player.y>o.radius*2)continue;
   if(ctx.dynamicGreenwoodLive&&liveNativeTree(o))continue;
   ctx.save();ctx.globalAlpha=.25;
   oval(ctx,o.x,o.y-o.radius*1.8,o.radius*.95,o.radius*.45,o.kind==="pine"?"#416171":"#5b8a68");
   ctx.restore()
  }
 }
 function stats(){return{version:V,sourceAnchors:hubs.length,collisionSource:"existing footprint & geometry",visualTrees:"tiered pixel boughs",reference:"approved in-repository snowy-village/woodland artwork",changesPhysics:false,worldCompositions:!!setpieces,authoredRasterPilot:!!raster,greenwoodAtlasSprites:greenwood?.stats().totalSprites||0,greenwoodOriginalAnchors:!!greenwood,greenwoodSanctuaryIllustration:!!window.VeilwardGreenwoodSanctuary?.ready,greenwoodActorCanopyDepthR33:true,greenwoodLiveSortedDepthR33b:true,fallsNativeForestR34b:true,fallsOriginalLookoutR36:true,
  composedLookout:!!greenwood&&options.composedLookout===true,mossmereEastVergeCount,northernWinterVergeCount,eastHearthVergeCount,woodlandBankCount}}
 return{version:V,forestLight,treeProfile:greenwood?.woodlandProfile,
  drawGround,drawForestLight,drawFeatures,drawStatic,drawForeground:foreground,drawDynamicForest,foregroundRoof,
  marketFire:fires.get("heatherwood_market"),stats}
}
window.VeilwardIllustration={version:V,create,loadHabitat,stampHabitat,frostbridgeFirFrame,paintFrostbridgeFir,get mossmereAlderReady(){return !!mossAlders},get worldscarTreesReady(){return !!worldscarTrees},get westWorldscarTreesReady(){return !!westWorldscarTrees},get coldpineLodgeSprucesReady(){return !!coldpineLodgeSpruces},get frostbridgeFirsReady(){return !!frostbridgeFirs},get heatherwoodTrackHabitatReady(){return !!heatherwoodTrackHabitat},get westWorldscarStonesReady(){return !!westWorldscarStones},get northwatchBenchStonesReady(){return !!northwatchBenchStones},get mossmereHeathReady(){return !!mossHeath},get thawSaplingsReady(){return !!thawSaplings},get thawlineFieldTreesReady(){return !!thawFieldTrees},get habitatReady(){return !!habitatAtlas},
 get waystonesReady(){return !!waystoneAtlas},get ravineFeaturesReady(){return !!ravineAtlas},get ravineRubbleReady(){return !!ravineRubble}};
})();
