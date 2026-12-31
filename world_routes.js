/* VEILWARD Phase 9 R29 — illustrated Greenwood trails on the original full-road/crossing production.
 * Uses the authoritative world_geometry.js roads for drawing, rail collision,
 * landings and junctions. No duplicate guessed path points or scene teleports.
 */
(function(){
"use strict";
const VERSION="1.3.32",TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ROUTE_MATERIAL="./assets/veilward_route_materials.webp?v=1";
const ASCENT_STONES="./assets/veilward_ascent_stones.webp?v=1";
const NORTHWATCH_LOOP_STONES="./assets/veilward_northwatch_loop_steps.webp?v=1";
const NORTHWATCH_FLIGHTS="./assets/veilward_northwatch_native_flights.webp?v=1";
const MEMORIAL_STONES="./assets/veilward_northwatch_memorial_treads.webp?v=1";
const MEMORIAL_STONE_WIDTH=768,MEMORIAL_STONE_HEIGHT=240;
const WORLDSCAR_STONES="./assets/veilward_worldscar_stair_treads.webp?v=1";
const WORLDSCAR_STONE_WIDTH=1296,WORLDSCAR_STONE_HEIGHT=352;
const CROWN_EAST_FLIGHTS="./assets/veilward_crown_east_native_flights.webp?v=1";
const CROWN_WEST_FLIGHTS="./assets/veilward_crown_west_native_flights.webp?v=1";
const NATIVE_FLIGHT_WIDTH=720,NATIVE_FLIGHT_HEIGHT=236;
const CROWN_EAST_STONES="./assets/veilward_crown_east_steps.webp?v=1";
const RAVINE_DECK="./assets/veilward_ravine_rope_deck.webp?v=1";
const STONEFORD_STONES="./assets/veilward_stoneford_steps.webp?v=1";
const FORD_STONE_WIDTH=1672,FORD_STONE_HEIGHT=280;
const MATERIAL_PIXELS=128;
const STONE_WIDTH=448,STONE_HEIGHT=144,RAVINE_DECK_WIDTH=1400,RAVINE_DECK_HEIGHT=331;
let materialTiles=null,ascentStones=null,northwatchLoopStones=null,memorialStones=null,northwatchFlights=null,worldscarStones=null,crownEastStones=null,crownEastFlights=null,crownWestFlights=null,ravineDeck=null,fordStones=null,materialLoad=null;
function loadRouteSheet(source,width,height){
 return new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>resolve(image.naturalWidth===width&&image.naturalHeight===height?image:null);
  image.onerror=()=>resolve(null);
  image.src=source
 }).catch(()=>null)
}
function loadMaterials(){
 if(materialLoad)return materialLoad;
 const materials=new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>{
   const size=MATERIAL_PIXELS;
   if(image.naturalWidth!==size*2||image.naturalHeight!==size*2){resolve(false);return}
   const tiles={};
   for(const [i,name] of ["timber","slate","limestone","earth"].entries()){
    const tile=document.createElement("canvas");
    tile.width=size;tile.height=size;
    const ctx=tile.getContext("2d");
    if(!ctx){resolve(false);return}
    ctx.drawImage(image,(i%2)*size,Math.floor(i/2)*size,size,size,0,0,size,size);
    tiles[name]=tile
   }
   materialTiles=tiles;resolve(true)
  };
  image.onerror=()=>resolve(false);
  image.src=ROUTE_MATERIAL
 }).catch(()=>false);
 materialLoad=Promise.all([materials,loadRouteSheet(ASCENT_STONES,STONE_WIDTH*2,STONE_HEIGHT*2),
  loadRouteSheet(NORTHWATCH_LOOP_STONES,STONE_WIDTH*2,STONE_HEIGHT*2),
  loadRouteSheet(MEMORIAL_STONES,MEMORIAL_STONE_WIDTH*2,MEMORIAL_STONE_HEIGHT*2),
  loadRouteSheet(NORTHWATCH_FLIGHTS,NATIVE_FLIGHT_WIDTH,NATIVE_FLIGHT_HEIGHT*6),
  loadRouteSheet(WORLDSCAR_STONES,WORLDSCAR_STONE_WIDTH*2,WORLDSCAR_STONE_HEIGHT*2),
  loadRouteSheet(CROWN_EAST_STONES,STONE_WIDTH*2,STONE_HEIGHT*2),
  loadRouteSheet(CROWN_EAST_FLIGHTS,NATIVE_FLIGHT_WIDTH,NATIVE_FLIGHT_HEIGHT*5),
  loadRouteSheet(CROWN_WEST_FLIGHTS,NATIVE_FLIGHT_WIDTH,NATIVE_FLIGHT_HEIGHT*6),
  loadRouteSheet(RAVINE_DECK,RAVINE_DECK_WIDTH,RAVINE_DECK_HEIGHT),
  loadRouteSheet(STONEFORD_STONES,FORD_STONE_WIDTH,FORD_STONE_HEIGHT)])
  .then(([ready,stones,loopStones,memorial,northwatch,worldscar,eastStones,eastFlights,westFlights,ropeDeck,ford])=>{
   ascentStones=stones;northwatchLoopStones=loopStones;memorialStones=memorial;northwatchFlights=northwatch;worldscarStones=worldscar;crownEastStones=eastStones;crownEastFlights=eastFlights;crownWestFlights=westFlights;ravineDeck=ropeDeck;fordStones=ford;
   return ready
  });
 return materialLoad
}
const palettes={
 alpine:{rim:"#687c8a",bed:"#adafa8",center:"#d7d6c7",shade:"#62758a",detail:"#f0e8d4"},
 melt:{rim:"#59665d",bed:"#9c9b85",center:"#b5aea0",shade:"#65655a",detail:"#cbd2b8"},
 woodland:{rim:"#4c6252",bed:"#8b8169",center:"#ae9a76",shade:"#576c58",detail:"#e0ce9e"},
 wetland:{rim:"#3e5b5b",bed:"#849483",center:"#b1ada0",shade:"#536e68",detail:"#c9d4b9"},
 upland:{rim:"#55566b",bed:"#8e8b98",center:"#b3aabb",shade:"#4a5262",detail:"#d6cad3"}
};
const deckTypes={
 wooden:{bed:"#b38f70",dark:"#483f43",trim:"#d0ad88",rail:"#af927c",joint:"#514344",spacing:37,kind:"planks"},
 "stone-and-timber":{bed:"#adb0a9",dark:"#454954",trim:"#d5d3c3",rail:"#887968",joint:"#6d6765",spacing:45,kind:"flagstone"},
 "stone-footbridge":{bed:"#b0b4ad",dark:"#515964",trim:"#d5dbce",rail:"#b3b3a9",joint:"#717775",spacing:48,kind:"flagstone"},
 "wood-and-rope":{bed:"#987c64",dark:"#453c3f",trim:"#c6a788",rail:"#bfaa83",joint:"#494047",spacing:34,kind:"planks"},
 "timber-rope":{bed:"#846753",dark:"#3d3741",trim:"#bb9979",rail:"#c2ad8b",joint:"#453f45",spacing:35,kind:"planks"},
 "raised stepped stones":{bed:"#9fa49d",dark:"#4e6665",trim:"#d1d0bd",rail:null,joint:"#62756f",spacing:54,kind:"ford"},
 stone:{bed:"#a1a9a0",dark:"#58625d",trim:"#c2cec4",rail:null,joint:"#748178",spacing:54,kind:"causeway"}
};
const crownAscent={material:"limestone",grit:"rgba(103,81,53,.23)",face:"rgba(71,57,41,.69)",rim:"rgba(190,165,115,.40)",
 slabs:["#91846b","#89775c","#a29274","#9a8c71"],sprite:2,pitch:82,flight:330};
const crownWestAscent={...crownAscent,embedded:true,grit:"rgba(103,81,53,.17)",pitch:82,
 flights:[[.026,.144],[.195,.315],[.385,.452],[.545,.680],[.742,.870],[.912,.980]]};
const crownEastAscent={...crownAscent,embedded:true,grit:"rgba(91,68,52,.14)",pitch:91,
 flights:[[.060,.190],[.252,.381],[.475,.558],[.636,.745],[.820,.950]]};
const scarAscent={material:"slate",grit:"rgba(86,74,87,.27)",face:"rgba(57,48,69,.68)",rim:"rgba(184,169,190,.38)",
 footings:"rgba(69,51,57,.34)",slabs:["#858194","#706a81","#918899","#7a738b"],sprite:3,pitch:81,embedded:true,
 flights:[[.040,.159],[.205,.312],[.365,.443],[.493,.600],[.654,.784],[.835,.954]]};
const scarDescent={...scarAscent,grit:"rgba(87,64,64,.26)",footings:"rgba(62,40,43,.32)",pitch:89,
 flights:[[.035,.141],[.179,.278],[.326,.427],[.475,.548],[.591,.701],[.754,.849],[.903,.963]]};
const northwatchAscent={material:"limestone",grit:"rgba(99,119,133,.24)",face:"rgba(57,67,81,.64)",rim:"rgba(201,222,235,.42)",
 slabs:["#a1acb0","#8e9da7","#b1bdc2","#9aa1a6"],footings:"rgba(54,62,73,.29)",
 embedded:true,sprite:0,pitch:71,flight:485};
const northwatchLoopSteps={...northwatchAscent,grit:"rgba(106,104,98,.19)",
 footings:"rgba(62,59,56,.18)",pitch:72,
 flights:[[.029,.145],[.190,.301],[.351,.45],[.518,.629],[.678,.792],[.838,.971]]};
const fallsAscent={material:"limestone",grit:"rgba(77,84,58,.25)",face:"rgba(57,56,42,.71)",rim:"rgba(189,188,145,.38)",
 slabs:["#969071","#887f67","#a49b7f","#817c61"],sprite:1,pitch:82,flight:495};
const erodedAscents=new Map([["oldroad_w--oldroad_tower",crownWestAscent],["oldroad_tower--oldroad_e",crownEastAscent],
 ["worldscar_stairs--worldscar_ring",scarAscent],["worldscar_ring--worldscar_return",scarDescent],
 ["northwatch_stairs--northwatch_plaza",northwatchAscent],["northwatch_loop--northwatch_stairs",northwatchLoopSteps]]);
function hash(x,y,k=0){let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(k|0,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
function line(ctx,points){ctx.beginPath();for(let i=0;i<points.length;i++)i?ctx.lineTo(points[i][0],points[i][1]):ctx.moveTo(points[i][0],points[i][1])}
function segment(ctx,a,b,color,width){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function closeTo(bounds,a,b,pad){
 return Math.max(a[0],b[0])+pad>=bounds[0]&&Math.min(a[0],b[0])-pad<=bounds[2]&&
 Math.max(a[1],b[1])+pad>=bounds[1]&&Math.min(a[1],b[1])-pad<=bounds[3]
}
function create(model,geometry,options={}){
 if(!geometry||geometry.roads.length!==65||geometry.roads.filter(e=>e.crossing).length!==7)
  throw Error("Phase 8 requires the existing full physical 65-road / 7-crossing map");
 const roads=geometry.roads,climate=options.climate||null,raster=options.raster||null;
 const hollowreach=options.hollowreach,woodland=options.woodland;
 const nodes=Object.fromEntries(model.nodes.map(n=>[n.id,n]));
 const degree=new Map(model.nodes.map(n=>[n.id,0]));
 for(const e of roads){degree.set(e.from,degree.get(e.from)+1);degree.set(e.to,degree.get(e.to)+1)}
 const crossings=roads.filter(e=>e.crossing).map(e=>({
  id:e.id,name:e.crossing.replace(/_/g," "),kind:e.kind,deck:e.deck,
  start:e.from,end:e.to,waterway:e.waterway,halfWidth:e.halfWidth,
  wetSpan:waterSpan(e)
 }));
 const bridgeSpans=new Map(crossings.filter(c=>c.wetSpan&&
  (c.kind==="bridge"||woodland?.mossmere&&c.id==="island--mossmere_e")).map(c=>[c.id,c.wetSpan]));
 const fordSpan=crossings.find(c=>c.kind==="ford")?.wetSpan;
 const categorized={bridges:crossings.filter(c=>c.kind==="bridge").length,
  fords:crossings.filter(c=>c.kind==="ford").length,
  causeways:crossings.filter(c=>c.kind==="causeway").length,
  stairs:roads.filter(e=>e.kind==="stairs"||e.slope==="stairs").length,
  switchbacks:roads.filter(e=>e.kind==="switchback"||e.slope==="switchback").length,
  roads:roads.length,crossings:crossings.length,terminals:[...degree].filter(([,d])=>d===1).map(([id])=>id)
 };
 function nearestRoad(x,y){return geometry.nearRoad(x,y,()=>true,0)}
 function waterSpan(road){
  if(typeof geometry.waterFootprintAt!=="function")return null;
  let first=Infinity,last=-Infinity,firstBank=Infinity,lastBank=-Infinity;
  for(const [a,b,prior,length] of road.parts){
   if(!length)continue;
   const steps=Math.ceil(length/14);
   for(let i=0;i<=steps;i++){
    const t=i/steps,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
    const distance=prior+length*t;
    if(geometry.waterFootprintAt(x,y,0)?.id===road.waterway){
     first=Math.min(first,distance);last=Math.max(last,distance)
    }
    if(geometry.waterFootprintAt(x,y,road.halfWidth+38)?.id===road.waterway){
     firstBank=Math.min(firstBank,distance);lastBank=Math.max(lastBank,distance)
    }
   }
  }
  return first<last?{center:(first+last)*.5,first,last,start:firstBank,end:lastBank}:null
 }
 function routeSection(road,start,end,offset=0){
  const points=[];
  for(const [a,b,prior,length] of road.parts){
   const left=Math.max(0,start-prior),right=Math.min(length,end-prior);
   if(right<=left||!length)continue;
   const dx=(b[0]-a[0])/length,dy=(b[1]-a[1])/length;
   for(const move of [left,right])points.push([a[0]+dx*move-dy*offset,a[1]+dy*move+dx*offset])
  }
  return points
 }
 function railAt(x,y,r=10){
  // The same rail offsets that are actually painted are unwalkable.
  // Open 7% of either approach before the rail begins to avoid blocked landings.
  for(const e of roads){
   if(!e.crossing||e.kind!=="bridge")continue;
   const rail=e.halfWidth*.87;
   for(const [a,b,prior,len] of e.parts){
    const hit=window.VeilwardGeometry.closest(x,y,a,b);
    const t=e.total?(prior+hit.t*len)/e.total:.5;
    if(t<=.07||t>=.93)continue;
    if(Math.abs(hit.d-rail)<=r+7)return {a,b,len}
   }
  }
  return false
 }
 function edgeGuard(x,y,r=10){return !!railAt(x,y,r)}
 function palette(x,y){
  if(!climate)return palettes.woodland;
  const c=climate.sample(x,y);
  if(c.arcane>.48||c.rock>.68&&c.snow>.25)return palettes.upland;
  if(c.snow>.63)return palettes.alpine;
  if(c.wet>.72)return palettes.wetland;
  if(c.snow>.26)return palettes.melt;
  return palettes.woodland
 }
 function strokePath(ctx,path,color,width,cap="round"){
  line(ctx,path);ctx.strokeStyle=color;ctx.lineWidth=width;
  ctx.lineCap=cap;ctx.lineJoin="round";ctx.stroke()
 }
 function materialPattern(ctx,kind,origin=[0,0],angle=0,scale=2,across=scale){
  if(!materialTiles||typeof DOMMatrix==="undefined")return null;
  const pattern=ctx.createPattern(materialTiles[kind],"repeat");
  if(!pattern?.setTransform)return null;
  pattern.setTransform(new DOMMatrix().translate(...origin).rotate(angle).scale(scale,across));
  return pattern
 }
 function roadSeed(id){
  let seed=0;
  for(const char of id)seed=(Math.imul(seed,31)+char.charCodeAt(0))|0;
  return seed
 }
 function roadNoise(distance,span,seed,salt){
  const index=Math.floor(distance/span),t=distance/span-index;
  const a=hash(index,seed,salt),b=hash(index+1,seed,salt);
  return a+(b-a)*t*t*(3-2*t)
 }
 const paintedCourts=new Map([["village",[155,215]],["northwatch_plaza",[195,265]],["worldscar_ring",[120,230]],
  ["commons",[78,290]],["market",[135,240]],["colp_ridge",[115,245]]]);
 // Drift and wear describe the line inside each physical route. Snow,
 // fractured slate and grass each expose different stretches of the tread.
 const snowWear={material:"limestone",shade:"87,98,108",dust:"203,195,177",contrast:.41,snowCover:true};
 const eastLaneWear={material:"slate",shade:"62,71,82",dust:"155,149,139",contrast:.27};
 const slateWear={shade:"91,69,86",dust:"151,128,113",contrast:.34};
 const highPassWear={material:"slate",shade:"79,75,84",dust:"151,140,127",contrast:.24};
 const meadowWear={material:"earth",shade:"79,68,45",dust:"161,138,91",contrast:.29};
 const ravineWear={material:"earth",shade:"83,57,46",dust:"151,112,87",contrast:.33};
 const ravineRimWear={material:"slate",shade:"87,61,51",dust:"151,122,95",contrast:.35};
 const marketWear={material:"earth",shade:"86,72,50",dust:"164,149,121",contrast:.28};
 const oldRoadWear={material:"earth",shade:"70,60,43",dust:"150,131,101",contrast:.32};
 const crownGradeWear={material:"limestone",shade:"75,60,45",dust:"171,139,99",contrast:.36};
 const crownBypassWear={material:"slate",shade:"72,58,45",dust:"173,149,120",contrast:.29};
 const frozenWear={material:"slate",shade:"68,72,76",dust:"140,137,124",contrast:.26};
 const thawWear={material:"earth",shade:"68,60,51",dust:"149,124,94",contrast:.27};
 const woodlandLoam={material:"earth",shade:"55,56,39",dust:"135,113,76",contrast:.24};
 const hermitHearthWear={material:"earth",shade:"59,52,43",dust:"171,151,116",contrast:.36};
 const hermitWoodsWear={material:"earth",shade:"47,52,37",dust:"173,151,113",contrast:.33};
 const eastHearthWear={material:"earth",shade:"63,55,40",dust:"185,164,127",contrast:.42};
 const fallsBankWear={material:"earth",shade:"70,57,42",dust:"170,144,105",contrast:.34};
 const fallsSouthWear={material:"earth",shade:"62,53,43",dust:"151,128,91",contrast:.31};
 const eastLakeWear={material:"earth",shade:"64,54,44",dust:"121,103,76",contrast:.24};
 const mossmereWetWear={material:"earth",shade:"54,51,38",dust:"139,117,83",contrast:.27};
 const mossmereEastWear={material:"earth",shade:"51,48,37",dust:"153,128,93",contrast:.31};
 const worldscarApproachWear={material:"slate",shade:"52,48,46",dust:"157,139,114",contrast:.29};
 const southHollowreachWear={material:"slate",shade:"83,100,116",dust:"176,179,176",contrast:.22,wearStampsOnly:true};
 const upperThawWear={material:"earth",shade:"69,72,73",dust:"152,146,127",contrast:.25};
 const northVillageWear={material:"slate",shade:"81,96,110",dust:"175,173,165",contrast:.22};
 const northwatchTrailWear={material:"slate",shade:"75,86,101",dust:"155,164,173",contrast:.26};
 const coldLodgeWear={material:"earth",shade:"73,78,81",dust:"166,151,134",contrast:.25};
 const greenwoodGateWear={material:"earth",shade:"58,53,40",dust:"150,128,94",contrast:.30};
 const hearthWoodWear={material:"earth",shade:"62,55,40",dust:"156,131,91",contrast:.31};
 const lowerThawWear={material:"earth",shade:"71,60,53",dust:"168,147,123",contrast:.28};
 const thawFordWear={material:"slate",shade:"65,56,52",dust:"161,142,112",contrast:.32};
 const fordWear={material:"slate",shade:"61,57,52",dust:"162,143,115",contrast:.31};
 const southGreenwoodWear={material:"earth",shade:"57,52,43",dust:"153,129,91",contrast:.29};
 const hearthWoodlandWear={material:"earth",shade:"54,56,43",dust:"169,137,99",contrast:.30};
 const weatheredTrails=new Map([
  ["greenwood_hearth--greenwood_east",[eastHearthWear,[[0,0,.56],[.045,.75,.63],[.096,.66,.68],
   [.156,-.73,.70],[.207,-.46,.52],[.257,.71,.67],[.309,.32,.22],[.362,-.74,.62],
   [.413,-.69,.71],[.461,.23,.28],[.514,.77,.69],[.567,-.43,.55],[.62,-.74,.67],
   [.668,-.22,.20],[.721,.76,.65],[.777,.68,.70],[.835,-.74,.64],[.89,-.22,.25],
   [.942,.76,.67],[1,0,.73]]]],
  ["village--village_north",[northVillageWear,[[0,0,.61],[.071,.66,.63],[.146,-.71,.59],
   [.225,-.25,.20],[.303,.73,.69],[.379,-.64,.57],[.454,.22,.22],[.533,.72,.64],
   [.608,-.73,.66],[.690,-.29,.23],[.774,.70,.63],[.852,-.65,.60],[.928,.20,.34],[1,0,.67]]]],
  ["village_north--north_bridge_w",[northwatchTrailWear,[[0,0,.64],[.066,-.69,.66],[.131,.69,.71],
   [.196,.25,.24],[.263,-.71,.62],[.330,.73,.68],[.395,-.22,.25],[.460,-.74,.64],
   [.526,.68,.65],[.592,.20,.21],[.658,-.71,.69],[.724,.73,.72],[.790,-.27,.25],
   [.854,-.70,.66],[.917,.71,.73],[.965,.28,.50],[1,0,.69]]]],
  ["village_north--colp_lodge",[coldLodgeWear,[[0,0,.67],[.066,.72,.72],[.129,-.73,.61],
   [.192,.23,.24],[.260,.75,.69],[.327,-.67,.62],[.386,-.22,.23],[.451,.70,.67],
   [.518,-.76,.64],[.583,.28,.25],[.645,.71,.73],[.707,-.67,.67],[.770,-.21,.22],
   [.837,.72,.69],[.898,-.71,.65],[.956,.24,.43],[1,0,.67]]]],
  ["village--village_south",[southHollowreachWear,[[0,0,.76],[.050,.61,.67],[.109,-.68,.62],
   [.154,-.37,.10],[.197,.38,.31],[.229,.76,.72],[.290,-.69,.66],[.347,-.18,.08],
   [.410,.74,.69],[.465,-.71,.66],[.504,-.53,.22],[.546,.09,.03],[.578,.73,.13],
   [.610,.60,.66],[.651,-.68,.58],[.702,-.20,.12],[.753,.72,.71],[.815,-.73,.61],
   [.871,.68,.64],[.928,-.25,.21],[.969,-.59,.53],[1,0,.75]]]],
  ["village_south--thaw_camp",[upperThawWear,[[0,0,.67],[.034,-.69,.61],[.078,.62,.65],
   [.116,.19,.20],[.155,-.72,.64],[.201,.72,.62],[.239,.27,.23],[.284,-.70,.70],
   [.328,.64,.68],[.372,-.69,.56],[.417,-.22,.23],[.461,.74,.64],[.502,.69,.71],
   [.546,-.66,.55],[.589,.17,.19],[.636,.65,.71],[.678,-.70,.64],[.719,-.24,.30],
   [.763,.70,.63],[.806,-.70,.61],[.849,-.13,.25],[.890,.74,.69],[.938,-.65,.68],[1,0,.69]]]],
  ["greenwood_south--greenwood_gate",[greenwoodGateWear,[[0,0,.67],[.044,.69,.68],[.088,-.65,.60],
   [.131,-.21,.18],[.184,.75,.70],[.234,-.68,.63],[.281,.15,.24],[.326,.72,.69],
   [.376,-.63,.55],[.425,-.30,.20],[.472,.76,.70],[.518,-.73,.63],[.566,.21,.26],
   [.613,.70,.72],[.663,-.62,.63],[.708,.69,.68],[.757,.26,.22],[.807,-.68,.66],
   [.856,.74,.71],[.903,-.58,.54],[.947,-.19,.27],[1,0,.65]]]],
  ["greenwood_gate--greenwood_hearth",[hearthWoodWear,[[0,0,.69],[.056,-.74,.64],[.117,.70,.72],
   [.184,.23,.23],[.251,-.72,.70],[.320,.75,.68],[.390,-.60,.52],[.460,-.21,.19],
   [.533,.71,.67],[.606,-.75,.68],[.676,.23,.19],[.743,.72,.71],[.810,-.66,.63],
   [.879,.71,.73],[.940,.22,.42],[1,0,.67]]]],
  ["thaw_camp--thaw_lower",[lowerThawWear,[[0,0,.70],[.092,-.70,.76],[.17,.62,.57],
   [.239,.16,.27],[.30,-.78,.72],[.391,.75,.65],[.46,.18,.19],[.547,-.67,.81],
   [.631,.77,.66],[.705,.35,.25],[.792,-.74,.66],[.87,-.30,.52],[.938,.64,.79],[1,0,.76]]]],
  ["thaw_lower--ford_w",[thawFordWear,[[0,0,.76],[.082,.64,.75],[.165,-.68,.60],
   [.237,-.22,.26],[.314,.75,.76],[.389,-.72,.65],[.46,-.15,.21],[.546,.71,.78],
   [.636,-.68,.57],[.708,-.26,.24],[.794,.77,.80],[.876,-.46,.51],[.944,.59,.75],[1,0,.70]]]],
  ["falls_overlook--greenwood_south",[woodlandLoam,[[0,0,.61],[.087,.34,.53],[.157,-.72,.69],
   [.221,-.38,.19],[.273,.75,.66],[.336,-.66,.54],[.391,-.23,.17],[.452,.73,.56],
   [.512,.41,.26],[.574,-.76,.69],[.628,.63,.53],[.686,.23,.16],[.745,-.74,.73],
   [.807,.72,.64],[.861,.19,.21],[.928,-.63,.61],[1,0,.66]]]],
  ["ford_e--greenwood_south",[southGreenwoodWear,[[0,0,.75],[.074,-.65,.73],[.152,.66,.65],
   [.218,.22,.30],[.298,-.71,.80],[.378,.70,.63],[.447,.40,.23],[.529,-.70,.71],
   [.608,.68,.60],[.690,.24,.28],[.767,-.73,.81],[.836,-.21,.54],[.92,.69,.73],[1,0,.75]]]],
  ["greenwood_south--greenwood_hearth",[hearthWoodlandWear,[[0,0,.71],[.062,-.60,.75],[.13,.69,.59],
   [.193,.16,.28],[.257,-.75,.76],[.324,.74,.65],[.39,.46,.24],[.463,-.72,.76],
   [.54,.70,.69],[.608,.31,.27],[.675,-.77,.72],[.74,.67,.64],[.8,-.23,.27],[.872,.76,.72],
   [.937,-.52,.60],[1,0,.72]]]],
  ["ford_w--ford_e",[fordWear,[[0,0,.68],[.09,-.60,.73],[.21,.71,.50],[.30,.18,.39],
   [.40,-.73,.74],[.51,.48,.56],[.55,.04,.13],[.61,0,0],[.69,0,0],[.73,-.24,.20],
   [.82,.73,.81],[.91,-.58,.57],[1,0,.74]]]],
  ["village--bridge_w",[eastLaneWear,[[0,0,.48],[.10,-.62,.81],[.20,.76,.73],[.31,.38,.27],
   [.42,-.76,.62],[.49,-.24,.14],[.61,.79,.80],[.74,.35,.56],[.87,-.68,.59],[1,0,.84]]]],
  ["north_bridge_e--northwatch_stairs",[frozenWear,[[0,0,.65],[.19,-.72,.73],[.39,.68,.54],
   [.55,.39,.29],[.73,-.69,.84],[.90,.54,.63],[1,0,.80]]]],
  ["northwatch_plaza--northwatch_loop",[frozenWear,[[0,0,.64],[.09,-.63,.57],[.22,.79,.73],
   [.34,.28,.21],[.45,-.74,.67],[.59,-.15,.36],[.71,.71,.82],[.83,-.67,.34],[1,0,.64]]]],
  ["northwatch_loop--northwatch_stairs",[frozenWear,[[0,0,.66],[.12,.70,.75],[.23,-.61,.54],
   [.38,-.28,.36],[.51,.64,.64],[.63,-.69,.44],[.75,-.23,.78],[.85,.65,.58],[1,0,.79]]]],
  ["northwatch_loop--east_ridge",[frozenWear,[[0,0,.62],[.09,-.72,.70],[.22,.79,.75],
   [.32,.34,.34],[.43,-.76,.62],[.56,.74,.52],[.69,.22,.28],[.83,-.72,.81],[.92,.65,.69],[1,0,.75]]]],
  ["east_ridge--north_woods",[thawWear,[[0,0,.75],[.15,.72,.76],[.28,-.68,.61],
   [.42,-.33,.35],[.57,.77,.67],[.71,-.67,.81],[.89,.73,.70],[1,0,.82]]]],
  ["north_woods--greenwood_gate",[woodlandLoam,[[0,0,.70],[.11,-.64,.65],[.24,.77,.74],
   [.35,.38,.25],[.47,-.72,.71],[.59,.64,.79],[.72,-.55,.47],[.86,.74,.72],[1,0,.76]]]],
  ["ford_w--falls_w",[fallsBankWear,[[0,0,.64],[.062,.66,.73],[.127,-.72,.60],
   [.197,-.22,.21],[.266,.71,.62],[.332,-.73,.67],[.397,.17,.26],[.461,.71,.69],
   [.532,-.72,.63],[.605,-.21,.25],[.672,.72,.66],[.738,-.69,.61],[.805,-.21,.23],
   [.869,.75,.70],[.936,-.63,.65],[1,0,.74]]]],
  ["greenwood_hearth--hermit",[hermitHearthWear,[[0,0,.61],[.08,-.71,.65],[.156,.66,.55],
   [.231,.20,.24],[.315,-.74,.69],[.392,.72,.60],[.469,.29,.21],[.547,-.68,.61],
   [.628,.74,.70],[.704,.26,.28],[.784,-.71,.68],[.856,.67,.57],[.924,.25,.36],[1,0,.64]]]],
  ["north_woods--hermit",[hermitWoodsWear,[[0,0,.67],[.072,.68,.62],[.142,-.73,.66],
   [.214,-.29,.24],[.29,.70,.57],[.367,-.66,.65],[.440,.19,.23],[.512,.73,.63],
   [.587,-.75,.68],[.66,-.27,.25],[.732,.69,.66],[.803,-.71,.60],[.873,-.28,.27],
   [.945,.71,.68],[1,0,.63]]]],
  ["mossmere_w--mossmere_s",[mossmereWetWear,[[0,0,.69],[.057,.65,.75],[.119,-.68,.64],
   [.180,-.25,.23],[.249,.72,.75],[.32,-.77,.72],[.38,-.24,.19],[.444,.65,.72],
   [.504,-.59,.60],[.572,.30,.26],[.641,.72,.74],[.698,-.68,.58],[.761,-.19,.18],
   [.832,.75,.75],[.902,-.72,.68],[.952,.32,.29],[1,0,.66]]]],
  ["mossmere_s--mossmere_e",[mossmereEastWear,[[0,0,.67],[.031,-.67,.62],[.058,-.30,.22],
   [.093,.74,.63],[.126,.66,.77],[.153,-.58,.49],[.187,-.73,.69],[.217,.26,.23],
   [.253,.71,.72],[.282,-.69,.65],[.312,-.19,.31],[.344,.68,.73],[.376,.75,.64],
   [.409,-.58,.32],[.441,-.76,.72],[.474,.73,.61],[.503,.14,.20],[.535,-.61,.57],
   [.567,-.72,.71],[.595,.56,.55],[.629,.72,.68],[.662,-.24,.22],[.693,-.68,.62],
   [.722,.71,.76],[.752,.61,.59],[.783,-.23,.25],[.814,-.69,.67],[.843,.62,.78],
   [.873,.21,.30],[.901,-.73,.76],[.931,.61,.69],[.966,-.34,.39],[1,0,.65]]]],
  ["north_woods--worldscar_foothill",[worldscarApproachWear,[[0,0,.75],[.033,.69,.73],[.064,-.75,.56],
   [.092,-.11,.20],[.126,.77,.72],[.155,-.74,.69],[.182,-.21,.33],[.212,.75,.64],
   [.241,-.71,.69],[.273,.74,.76],[.303,.23,.32],[.335,-.78,.68],[.365,.69,.68],
   [.393,.15,.24],[.422,-.77,.64],[.454,.74,.67],[.482,-.24,.17],[.512,-.74,.55],
   [.543,.71,.70],[.575,-.66,.51],[.605,.23,.20],[.634,.76,.70],[.666,-.69,.60],
   [.698,.69,.64],[.726,.14,.21],[.755,-.76,.58],[.784,.74,.66],[.814,-.28,.22],
   [.842,-.78,.57],[.873,.75,.72],[.902,-.75,.64],[.931,.73,.72],[.961,.14,.29],[1,0,.58]]]],
  ["falls_e--mossmere_e",[eastLakeWear,[[0,0,.71],[.030,-.67,.68],[.061,.71,.77],[.093,.41,.29],
   [.123,-.75,.79],[.155,.66,.57],[.185,.38,.30],[.216,-.70,.76],[.247,.71,.68],[.279,.30,.27],
   [.311,-.68,.68],[.344,.75,.80],[.374,.22,.32],[.405,-.80,.71],[.436,.67,.58],[.469,-.37,.26],
   [.50,.75,.82],[.530,-.72,.65],[.560,-.36,.31],[.590,.74,.72],[.618,-.65,.55],[.651,.29,.20],
   [.681,.72,.80],[.713,-.69,.64],[.745,.28,.23],[.776,.64,.75],[.808,-.70,.69],[.84,-.19,.30],
   [.855,-.38,.08],[.875,.75,.65],[.900,-.68,.51],[.923,-.21,.14],[.943,.74,.59],[.968,.37,.23],[1,0,.66]]]],
  ["falls_w--mossmere_w",[fallsSouthWear,[[0,0,.78],[.08,.66,.75],[.17,-.78,.68],[.24,-.28,.32],
   [.305,.65,.72],[.355,.31,.34],[.401,-.70,.70],[.459,-.34,.19],[.510,.74,.83],
   [.571,-.68,.75],[.619,-.23,.10],[.659,.74,.32],[.708,-.75,.80],[.768,.69,.61],
   [.814,.32,.21],[.871,-.69,.76],[.931,.59,.81],[1,0,.77]]]],
  ["northwatch_plaza--worldscar_outlook",[highPassWear,[[0,0,.76],[.038,.64,.61],[.07,-.74,.85],
   [.108,-.33,.32],[.139,.80,.75],[.174,-.72,.87],[.210,.22,.43],[.242,.72,.82],[.274,-.71,.58],
   [.305,-.38,.33],[.334,.75,.81],[.388,-.69,.72],[.411,.57,.47],[.430,.08,.12],[.449,-.61,.14],
   [.472,-.31,.50],[.491,.68,.76],[.511,.21,.44],[.574,-.74,.72],
   [.626,.72,.83],[.687,-.64,.56],[.739,.66,.83],[.803,.26,.43],[.856,-.73,.80],
   [.906,.73,.69],[.959,-.65,.83],[1,0,.75]]]],
  ["colp_lodge--colp_ridge",[snowWear,[[0,0,.68],[.081,.67,.73],[.166,-.71,.69],[.245,-.24,.18],
   [.309,-.74,.78],[.395,.72,.80],[.478,.34,.28],[.552,-.75,.72],[.628,-.65,.83],[.721,.68,.64],
   [.790,.72,.77],[.855,-.27,.15],[.931,-.71,.62],[1,0,.61]]]],
  ["colp_ridge--north_bridge_w",[snowWear,[[0,0,.64],[.049,.74,.83],[.103,-.73,.72],[.162,-.25,.25],
   [.217,.70,.69],[.271,.68,.74],[.320,-.77,.75],[.365,-.42,.29],[.407,.71,.63],[.446,-.66,.67],
   [.490,-.24,.16],[.539,.72,.74],[.586,.63,.79],[.631,-.74,.71],[.678,-.31,.31],[.719,.76,.80],
   [.774,-.79,.76],[.831,-.58,.62],[.876,.20,.26],[.925,.71,.65],[.965,-.68,.74],[1,0,.72]]]],
  ["worldscar_foothill--worldscar_stairs",[slateWear,[[0,0,.72],[.13,-.68,.82],[.29,.72,.68],[.44,.32,.38],
   [.59,-.82,.74],[.74,.73,.86],[.90,-.41,.54],[1,0,.82]]]],
  ["worldscar_ring--worldscar_outlook",[slateWear,[[0,0,.67],[.13,.76,.82],[.28,-.80,.72],[.42,-.33,.34],
   [.57,.77,.78],[.66,-.65,.53],[.83,.78,.82],[.94,.47,.41],[1,0,.74]]]],
  ["worldscar_return--oldroad_e",[crownGradeWear,[[0,0,.63],[.09,.70,.78],[.17,-.73,.90],[.29,-.55,.44],
   [.39,.82,.84],[.53,.39,.27],[.64,-.77,.77],[.76,.72,.90],[.88,-.71,.68],[1,0,.82]]]],
  ["oldroad_tower--worldscar_foothill",[crownGradeWear,[[0,0,.68],[.14,-.73,.83],[.25,.77,.69],
   [.39,.33,.34],[.53,-.77,.74],[.65,.70,.84],[.81,-.65,.60],[1,0,.69]]]],
  ["greenwood_east--oldroad_w",[oldRoadWear,[[0,0,.74],[.14,-.70,.79],[.28,.79,.68],
   [.43,.34,.27],[.54,-.77,.75],[.68,.71,.82],[.85,-.70,.56],[1,0,.76]]]],
  ["oldroad_w--oldroad_e",[crownBypassWear,[[0,0,.68],[.075,.62,.78],[.17,-.75,.66],[.237,-.26,.30],
   [.334,.76,.62],[.423,-.71,.75],[.51,-.34,.32],[.587,.73,.79],[.692,.29,.23],
   [.756,-.74,.79],[.839,.76,.63],[.918,.33,.36],[1,0,.73]]]],
  ["oldroad_e--ravine_w",[ravineRimWear,[[0,0,.68],[.12,.71,.70],[.24,-.79,.82],
   [.36,-.22,.36],[.48,.73,.70],[.60,-.68,.79],[.72,-.29,.44],[.85,.78,.82],[1,0,.76]]]],
  ["worldscar_return--ravine_high",[ravineRimWear,[[0,0,.63],[.09,.71,.89],[.19,-.81,.70],[.28,-.28,.35],
   [.41,.80,.77],[.53,-.72,.81],[.62,-.38,.48],[.73,.79,.88],[.84,.48,.31],[.92,-.69,.74],[1,0,.78]]]],
  ["ravine_high--ravine_w",[ravineRimWear,[[0,0,.74],[.085,.72,.66],[.18,-.73,.78],[.29,-.29,.31],
   [.42,.80,.80],[.54,-.63,.68],[.66,-.31,.43],[.76,.79,.82],[.87,-.69,.61],[.95,.48,.73],[1,0,.79]]]],
  ["ravine_w--ravine_bridge_w",[ravineWear,[[0,0,.78],[.16,-.69,.84],[.29,.73,.59],[.43,.36,.27],
   [.55,-.71,.68],[.69,.75,.80],[.82,-.37,.49],[.92,.46,.72],[1,0,.89]]]],
  ["ravine_bridge_e--cave_mouth",[ravineWear,[[0,0,.75],[.15,.74,.80],[.29,-.70,.58],
   [.47,-.31,.34],[.62,.76,.82],[.79,-.66,.72],[1,0,.64]]]],
  ["ravine_bridge_e--ravine_high",[ravineRimWear,[[0,0,.78],[.11,-.71,.72],[.24,.76,.81],
   [.37,.32,.39],[.52,-.80,.71],[.64,.65,.84],[.78,.24,.43],[.90,-.72,.72],[1,0,.79]]]],
  ["mossmere_e--commons",[meadowWear,[[0,0,.68],[.12,-.75,.88],[.28,.61,.51],[.43,.70,.32],
   [.57,-.78,.73],[.72,.36,.42],[.87,.74,.79],[1,0,.78]]]],
  ["commons--heather_path",[meadowWear,[[0,0,.77],[.14,.72,.83],[.29,-.79,.64],[.40,-.31,.32],
   [.53,.72,.76],[.68,-.78,.54],[.84,.71,.72],[1,0,.64]]]],
  ["heather_path--ravine_w",[ravineWear,[[0,0,.64],[.15,-.83,.77],[.35,.79,.82],[.46,.34,.38],
   [.63,-.72,.74],[.77,.72,.90],[.91,-.47,.59],[1,0,.80]]]],
  ["commons--market",[marketWear,[[0,0,.77],[.15,-.76,.76],[.29,.74,.86],[.39,.45,.66],
   [.52,-.70,.48],[.66,.78,.77],[.79,-.69,.79],[.88,.48,.57],[.95,.72,.32],[1,0,.19]]]],
  ["market--cave_mouth",[ravineWear,[[0,0,.78],[.12,.73,.81],[.26,-.78,.65],[.40,.57,.84],
   [.55,-.72,.51],[.68,.74,.69],[.81,.40,.86],[.92,-.63,.77],[1,0,.75]]]],
  ["heather_path--greenwood_east",[oldRoadWear,[[0,0,.65],[.10,-.72,.74],[.22,.68,.52],[.33,.82,.84],
   [.47,-.73,.66],[.55,-.39,.41],[.67,.76,.70],[.78,-.78,.46],[.90,.56,.78],[1,0,.72]]]],
  ["bridge_e--thaw_upper",[frozenWear,[[0,0,.76],[.12,-.74,.82],[.24,.73,.53],[.37,-.54,.31],
   [.48,.76,.83],[.60,.35,.46],[.73,-.78,.69],[.87,.63,.88],[1,0,.74]]]],
  ["thaw_upper--greenwood_gate",[thawWear,[[0,0,.74],[.14,.72,.82],[.27,-.73,.58],[.39,.38,.39],
   [.54,.79,.75],[.66,-.81,.87],[.79,.53,.59],[.90,-.46,.42],[1,0,.70]]]]
 ]);
 function trailWear(profile,t){
  const upper=Math.max(1,profile.findIndex(([at])=>at>=t));
  const [a,driftA,wearA]=profile[upper-1],[b,driftB,wearB]=profile[upper];
  const linear=clamp((t-a)/(b-a),0,1),ease=linear*linear*(3-2*linear);
  return {drift:driftA+(driftB-driftA)*ease,wear:wearA+(wearB-wearA)*ease}
 }
 const usesWinterWear=road=>hollowreach&&(hollowreach.treatsRoad(road)||weatheredTrails.get(road.id)?.[0].wearStampsOnly);
 // Each dry approach has its own sequence of exposed soils, in route order.
 // The palette travels from the same junction dirt to slate, loam or duff.
 const forestSoils=new Map([
  ["greenwood_gate--greenwood_hearth",[1,5,1,3,5,1]],
  ["greenwood_hearth--hermit",[1,5,1,0,5]],
  ["north_woods--hermit",[0,3,0,1,5]],
  ["north_woods--greenwood_gate",[0,5,3,5,1]],
  ["greenwood_hearth--greenwood_east",[1,5,3,0,5]],
  ["greenwood_south--greenwood_gate",[5,1,0,3,5,1]],
  ["ford_e--greenwood_south",[0,3,1,0,5]],
  ["greenwood_south--greenwood_hearth",[5,1,5,0,3,1,5,1]],
  ["falls_overlook--greenwood_south",[3,5,1,0,3,1,5]],
  ["ford_w--falls_w",[0,1,5,3,0]],
  ["falls_w--mossmere_w",[0,5,1,0,3,5,1,5]],
  ["falls_e--mossmere_e",[0,1,5,0,3,1,5,3,5,1,0,1,5]]
 ]);
 function makeTread(road){
  const seed=roadSeed(road.id),samples=[];
  const packed=usesWinterWear(road);
  const forest=woodland?.treatsTrail(road);
  const weathered=weatheredTrails.get(road.id);
  const soils=woodland?.routeFloorReady&&weathered&&forestSoils.get(road.id);
  const snowCover=weathered?.[0].snowCover;
  const courtEntry=options.composedCourt&&paintedCourts.get(road.from);
  const courtExit=options.composedCourt&&paintedCourts.get(road.to);
  for(const [a,b,prior,len] of road.parts){
   if(!len)continue;
   const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len;
   const steps=Math.ceil(len/29),radius=road.halfWidth;
   for(let i=0;i<=steps;i++){
    if(samples.length&&i===0)continue;
    const along=(i/steps)*len,distance=prior+along;
    const atJoin=Math.min(1,along/138,(len-along)/138);
    const lane=weathered ? trailWear(weathered[1],clamp(distance/road.total,0,1)) : hollowreach?.laneProfile(road,distance);
    const drift=(lane?.drift??((roadNoise(distance,packed||forest?570:330,seed,47)*2-1)*.88))+
     (roadNoise(distance,packed?185:113,seed,71)*2-1)*.21;
    const limit=soils ? .57 : lane ? .88 : forest ? .82 : packed ? .74 : .66;
    const offset=radius*limit*Math.max(-1,Math.min(1,drift))*atJoin;
    const x=a[0]+dx*along-dy*offset,y=a[1]+dy*along+dx*offset;
    // The narrow streets run into one walkable plaza surface. Let their
    // worn treads dissolve into the broad paving as they reach its center.
    const entry=courtEntry?clamp((distance-courtEntry[0])/courtEntry[1],0,1):1;
    const exit=courtExit?clamp((road.total-distance-courtExit[0])/courtExit[1],0,1):1;
    const approach=Math.min(entry,exit);
    const exposed=snowCover ? lane.wear*(.66+.34*roadNoise(distance,87,seed,127)) : weathered ? .42+lane.wear*.58 : 1;
    const shoulder=radius*(.28+.33*roadNoise(distance,packed||forest||weathered?389:251,seed,63))*exposed*approach*approach*(3-2*approach);
    const free=radius-Math.abs(offset)-6;
    const left=Math.min(free,shoulder*(.8+.37*roadNoise(distance,108,seed,89)));
    const right=Math.min(free,shoulder*(.79+.48*roadNoise(distance,172,seed,97)));
    const wearWidth=2*free*approach;
    const sample={x,y,nx:-dy,ny:dx,left,right,wearWidth,wearStrength:lane?.wear};
    if(soils){
     // Keep both ends and the sides of every impression inside this
     // source segment's capsule. Nothing crosses a bend or clips a deck.
     const index=samples.length;
     const soil=clamp(Math.round(distance/road.total*(soils.length-1)+hash(index,seed,301)*.6-.3),0,soils.length-1);
     const reach=Math.min(along,len-along),width=Math.min(free,26+lane.wear*29+hash(index,seed,303)*13);
     const length=Math.min(62+hash(index,seed,302)*28,reach+width);
     const half=Math.min(width,Math.sqrt(Math.max(0,(radius-4)**2-Math.max(0,length-reach)**2))-Math.abs(offset));
     const fade=clamp(Math.min(distance,road.total-distance)/270,.22,1);
     sample.offset=offset;
     sample.imprint={cell:soils[soil],variant:Math.floor(hash(index,seed,304)*4),
      angle:Math.atan2(dy,dx),length,half,opacity:(.13+.59*lane.wear)*(.58+.42*hash(index,seed,305))*fade};
    }
    samples.push(sample)
   }
  }
  return samples
 }
 function unbuiltTread(e){
  // Keep the worn ground on the authored grades and switchbacks.
  if((e.slope==="ramp"||e.slope==="switchback")&&weatheredTrails.has(e.id))return true;
  return !e.crossing&&e.kind!=="stairs"&&e.slope!=="stairs"&&
   e.kind!=="switchback"&&e.slope!=="switchback"
 }
 const treads=new Map(roads.filter(road=>unbuiltTread(road)||road.kind==="ford").map(road=>[road.id,makeTread(road)]));
 const ascentBeds=new Map(roads.filter(road=>erodedAscents.has(road.id)||woodland?.treatsStair(road))
  .map(road=>[road.id,makeTread(road)]));
 function treadOutline(samples,factor){
  const outline=samples.map(({x,y,nx,ny,left})=>[x-nx*left*factor,y-ny*left*factor]);
  for(let i=samples.length-1;i>=0;i--){
   const {x,y,nx,ny,right}=samples[i];
   outline.push([x+nx*right*factor,y+ny*right*factor])
  }
  return outline
 }
 function wearStations(samples,seed){
  const stamps=[];
  for(let i=1;i<samples.length;i+=3+Math.floor(hash(i,seed,79)*5))stamps.push(samples[i]);
  return stamps
 }
 const winterWear=new Map();
 if(hollowreach)for(const road of roads.filter(unbuiltTread)){
  if(usesWinterWear(road))winterWear.set(road.id,wearStations(treads.get(road.id),roadSeed(road.id)))
 }
 const dryBridge=roads.find(e=>e.crossing==="frostbridge_main");
 const drySpan=dryBridge&&bridgeSpans.get(dryBridge.id);
 const frostApproaches=hollowreach&&drySpan&&wearStations(makeTread(dryBridge),roadSeed(dryBridge.id)).filter(({x,y})=>
  !geometry.waterFootprintAt(x,y,dryBridge.halfWidth+28));
 function frostbridgeRail(side){
  return routeSection(dryBridge,Math.max(dryBridge.total*.07,drySpan.start),
    Math.min(dryBridge.total*.93,drySpan.end),dryBridge.halfWidth*.87*side)
 }
 const mossBridge=roads.find(e=>e.crossing==="mossmere_west_footbridge");
 function drawMossmereForeground(ctx,player){
  if(!woodland?.mossmereRailReady||!mossBridge||!player)return false;
  const e=mossBridge,span=bridgeSpans.get(e.id);
  if(!span)return false;
  const start=Math.max(.07*e.total,span.start),end=Math.min(.93*e.total,span.end);
  const offset=e.halfWidth*.87;
  const [a,b]=routeSection(e,start,end,offset);
  if(!b)return false;
  const {x,y}=player,point=window.VeilwardGeometry.closest(x,y,a,b);
  if(point.d>68||y>=a[1]+(b[1]-a[1])*point.t)return false;
  // Keep the full post count and rope sag. Cropping the station range
  // would slide the nearest post sideways as the camera follows.
  ctx.save();ctx.beginPath();ctx.rect(x-74,y-150,148,170);ctx.clip();
  woodland.paintMossmereRail(ctx,e,start,end,offset,[x-74,y-150,x+74,y+20]);
  ctx.restore();return true
 }
 function drawFrostbridgeForeground(ctx,player){
  if(!hollowreach?.frostbridgeCrossingReady||!drySpan||!player)return false;
  for(const side of [-1,1]){
   const rail=frostbridgeRail(side);
   if(rail.length!==2)continue;
   const [a,b]=rail;
   if(player.x<a[0]+2||player.x>b[0]-2)continue;
   const point=window.VeilwardGeometry.closest(player.x,player.y,a,b);
   if(point.d>65||player.y>=a[1]+(b[1]-a[1])*point.t)continue;
   ctx.save();ctx.beginPath();ctx.rect(player.x-74,player.y-150,148,170);ctx.clip();
   hollowreach.paintFrostbridgeRail(ctx,rail,side>0);
   ctx.restore();return true
  }
  return false
 }

 function paintTread(ctx,e,bounds){
  const full=treads.get(e.id),packed=usesWinterWear(e),forest=woodland?.treatsTrail(e);
  const wearProfile=weatheredTrails.get(e.id);
  if(!full?.length||!materialTiles||typeof DOMMatrix==="undefined")return false;
  if(full[0].imprint&&window.VeilwardWoodlandArt?.floorBrush?.(1,0)){
   ctx.save();ctx.imageSmoothingEnabled=true;
   for(const {x,y,imprint} of full){
    if(x<bounds[0]-110||x>bounds[2]+110||y<bounds[1]-110||y>bounds[3]+110)continue;
    const {cell,variant,angle,length,half,opacity}=imprint;
    const brush=window.VeilwardWoodlandArt.floorBrush(cell,variant);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.globalAlpha=opacity;
    ctx.drawImage(brush,-length,-half,length*2,half*2);
    ctx.restore()
   }
   ctx.restore();return true
  }
  if(packed&&wearProfile?.[0].wearStampsOnly){
   hollowreach.paintWear(ctx,winterWear.get(e.id),bounds,Math.abs(roadSeed(e.id))%17);
   return true
  }
  // Keep adjacent samples outside the chunk so the polygon is clipped by
  // the same canvas edge on either side of a streaming seam.
  const visible=full.map(({x,y})=>x>=bounds[0]-180&&x<=bounds[2]+180&&
   y>=bounds[1]-180&&y<=bounds[3]+180);
  const ranges=[];
  for(let i=0;i<full.length;i++){
   if(!visible[i])continue;
   const start=i;
   while(visible[i+1])i++;
   ranges.push(full.slice(Math.max(0,start-1),i+2))
  }
  const seed=roadSeed(e.id),first=e.path[0],last=e.path[e.path.length-1];
  const material=wearProfile?(wearProfile[0].material??"slate"):"earth";
  const earth=materialPattern(ctx,material,first,seed%93,1.14,1.07);
  if(!earth)return false;
  if(wearProfile){
   const [{shade,dust,contrast,snowCover},stations]=wearProfile;
   const weathered=ctx.createLinearGradient(...first,...last);
   const mineral=ctx.createLinearGradient(...first,...last);
   for(const [at,,wear] of stations){
    weathered.addColorStop(at,`rgba(${shade},${.15+wear*.44})`);
    mineral.addColorStop(at,`rgba(${dust},${.04+wear*.20})`)
   }
   const bands=snowCover ? [[1.12,weathered,contrast*.27],[.89,weathered,contrast*.52],
    [.74,earth,contrast*.72],[.57,mineral,.69]] : [[1,weathered,contrast],[.74,earth,contrast*.4],[.56,mineral,.84]];
   ctx.save();
   for(const samples of ranges){
    if(samples.length<2)continue;
    for(const [width,material,alpha] of bands){
     line(ctx,treadOutline(samples,width));ctx.closePath();ctx.globalAlpha=alpha;
     ctx.fillStyle=material;ctx.fill()
    }
   }
   ctx.restore();
   if(packed)hollowreach.paintWear(ctx,winterWear.get(e.id),bounds,Math.abs(seed)%17);
   return true
  }
  // Use the same world climate at each shared road endpoint. A route
  // crossing the snow line changes tint along its length and both roads
  // meeting at a junction receive that junction's snow grade.
  const frost=ctx.createLinearGradient(...first,...last);
  const shoulder=ctx.createLinearGradient(...first,...last);
  const samplesAlong=12;
  for(let i=0;i<=samplesAlong;i++){
   const t=i/samplesAlong,x=first[0]+(last[0]-first[0])*t,y=first[1]+(last[1]-first[1])*t;
   const snow=clamp(((climate?.sample(x,y)?.snow??0)-.30)/.47,0,1);
   const winter=snow*snow*(3-2*snow);
   frost.addColorStop(t,"rgba(161,184,206,"+(winter*.41)+")");
   const rim=[98+17*winter,83+34*winter,64+68*winter].map(Math.round);
   shoulder.addColorStop(t,"rgba("+rim.join(",")+","+(1-winter*.68)+")")
  }
  ctx.save();
  for(const samples of ranges){
   if(samples.length<2)continue;
   function band(factor,style,alpha){
    line(ctx,treadOutline(samples,factor));ctx.closePath();ctx.fillStyle=style;ctx.globalAlpha=alpha;ctx.fill()
   }
   band(1,shoulder,packed?.09:forest?.10:.125);
   band(.81,shoulder,packed||forest?.12:.19);
   band(.69,earth,packed?.16:forest?.24:.31);
   band(.67,frost,packed||forest?.28:.68);
   if(!packed)band(.43,"#c0aa8a",forest?.04:.075)
  }
  ctx.restore();
  if(packed)hollowreach.paintWear(ctx,winterWear.get(e.id),bounds,Math.abs(seed)%17);
  return true
 }
 function stoneAscent(ctx,e,bounds,switchback){
  const first=e.path[0],last=e.path[e.path.length-1];
  const sample=climate?.sample((first[0]+last[0])*.5,(first[1]+last[1])*.5);
  const limestone=sample?.snow>=.59&&sample?.arcane<.4;
  const falls=woodland&&e.id==="falls_e--falls_overlook";
  const stone=materialPattern(ctx,limestone?"limestone":"slate");
  if(!stone)return false;
  const width=e.halfWidth;
  ctx.save();
  strokePath(ctx,e.path,"rgba(29,39,43,.21)",width*1.48);
  strokePath(ctx,e.path,"rgba(68,80,68,.43)",width*1.33);
  strokePath(ctx,e.path,stone,width*(switchback?1.02:1.14));
  if(falls)strokePath(ctx,e.path,"rgba(125,129,85,.26)",width*1.08);
  const earth=switchback&&materialPattern(ctx,"earth");
  if(earth){
   ctx.globalAlpha=.25;
   strokePath(ctx,e.path,earth,width*.78);
   ctx.globalAlpha=1
  }
  const uphill=e.toHeight>=e.fromHeight?1:-1;
  for(const [a,b,prior,len] of e.parts){
   if(!len||!closeTo(bounds,a,b,130))continue;
   const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,nx=-dy,ny=dx;
   const spacing=switchback?126:e.id==="falls_e--falls_overlook"?94:76;
   const steps=Math.max(1,Math.round(len/spacing));
   const stride=len/steps;
   for(let i=0;i<steps;i++){
    const position=(i+.5)*stride;
    const variation=hash(Math.round(prior+position),e.id.length,83);
    const x=a[0]+position*dx,y=a[1]+position*dy;
    if(x<bounds[0]-100||x>bounds[2]+100||y<bounds[1]-100||y>bounds[3]+100)continue;
    const half=width*(switchback?.29+.16*variation:.43+.12*variation),
     depth=(switchback?4:6)+variation*5;
    const inset=uphill*(4+variation*3);
    const left=[x-nx*half,y-ny*half],right=[x+nx*half,y+ny*half];
    segment(ctx,left,right,"rgba(25,33,39,.69)",depth);
    segment(ctx,[left[0]+dx*inset,left[1]+dy*inset],
     [right[0]+dx*inset,right[1]+dy*inset],
     limestone?"rgba(232,237,232,.34)":falls?"rgba(210,187,137,.36)":"rgba(174,186,161,.32)",3);
   }
  }
  ctx.restore();
  return true
 }
 function paintErodedAscent(ctx,e,bounds,stone){
  const routeSeed=roadSeed(e.id),uphill=e.toHeight>=e.fromHeight?1:-1;
  const radius=e.halfWidth;
  const loopStones=stone===northwatchLoopSteps&&northwatchLoopStones;
  const eastStones=stone===crownEastAscent&&crownEastStones;
  const variedStones=loopStones||eastStones;
  const nativeMemorial=stone===northwatchAscent&&memorialStones;
  const nativeWorldscar=(stone===scarAscent||stone===scarDescent)&&worldscarStones;
  const stoneSheet=nativeWorldscar||nativeMemorial||variedStones||ascentStones;
  const sourceWidth=nativeWorldscar?WORLDSCAR_STONE_WIDTH:nativeMemorial?MEMORIAL_STONE_WIDTH:STONE_WIDTH;
  const sourceHeight=nativeWorldscar?WORLDSCAR_STONE_HEIGHT:nativeMemorial?MEMORIAL_STONE_HEIGHT:STONE_HEIGHT;
  const stoneTexture=materialPattern(ctx,stone.material,e.path[0],routeSeed%37,.80,.71);
  const bedOpacity=nativeWorldscar?.61:loopStones?.40:1;
  ctx.save();
  // Open joints and low landings show the painted hillside through the walk.
  const bed=ascentBeds.get(e.id);
  if(stoneSheet&&bed?.length>1){
   for(const [width,opacity] of [[1.58,.31],[1.25,.49],[.97,.65]]){
    line(ctx,treadOutline(bed,width));ctx.closePath();
    ctx.globalAlpha=opacity*bedOpacity;ctx.fillStyle=stone.grit;ctx.fill()
   }
   if(stoneTexture){
    ctx.globalAlpha=.10*bedOpacity;ctx.fillStyle=stoneTexture;ctx.fill()
   }
   ctx.globalAlpha=1
  }else strokePath(ctx,e.path,stone.grit,radius*.77);
  for(const [a,b,prior,length] of e.parts){
   if(length<1||!closeTo(bounds,a,b,170))continue;
   const riseX=(b[0]-a[0])/length,riseY=(b[1]-a[1])/length;
   const count=Math.max(1,Math.round(length/(stone.pitch??64))),pitch=length/count;
   for(let i=0;i<count;i++){
    const position=(i+.5)*pitch,distance=prior+position;
    const wear=hash(Math.floor(distance/19),routeSeed,73);
    const drift=roadNoise(distance,303,routeSeed,81)-.5;
    const left=radius*(.41+.20*wear+drift*.28),right=radius*(.41+.16*wear-drift*.31);
    const treadPosition=position+(wear-.5)*pitch*(nativeWorldscar?.40:nativeMemorial?.29:0);
    const x=a[0]+riseX*treadPosition-riseY*radius*drift*.68;
    const y=a[1]+riseY*treadPosition+riseX*radius*drift*.68;
    if(!closeTo(bounds,[x,y],[x,y],radius+78))continue;
    const station=distance/e.total;
    const flight=stone.flights?.find(([start,end])=>station>=start&&station<=end);
    const exposed=flight?clamp(Math.min(station-flight[0],flight[1]-station)/.028,0,1):0;
    const landing=stone.flights ? !flight :
     roadNoise(distance,stone.flight??390,routeSeed,17)<(stone.embedded?.42:.35)||position<pitch||position>length-pitch;
    const depth=pitch*(landing?.39:.29+.11*wear),skew=(wear-.5)*depth*.7;
    if(stoneSheet){
     // Landings expose the continuous weathered ground between flights.
     if(landing)continue;
     const width=(left+right)*(1.07+wear*.22);
     const widthLimit=2*(radius-Math.abs(radius*drift*.68)-5);
     const treadWidth=nativeWorldscar ? Math.min(width*(.91+wear*.27+exposed*.11),widthLimit) :
      nativeMemorial ? Math.min(width*(.94+wear*.27),widthLimit) :
      variedStones ? Math.min(width*(.76+exposed*.39),widthLimit) :
      stone.footings ? Math.min(width*1.17,widthLimit) : width;
     const height=nativeWorldscar?Math.min(pitch*.87,treadWidth*sourceHeight/sourceWidth*(1.82+wear*.32)):
      nativeMemorial?treadWidth*sourceHeight/sourceWidth*(1.28+wear*.21):
      variedStones?treadWidth*sourceHeight/sourceWidth*(1.24+wear*.23):
      pitch*(stone.embedded ? .79+wear*.19 : stone.footings ? .93+wear*.13 : .66+wear*.20);
     ctx.save();ctx.imageSmoothingEnabled=true;
     ctx.translate(x,y);
     // The painted lip faces downhill along the same physical stair.
     ctx.rotate(Math.atan2(riseX*uphill,-riseY*uphill)+(wear-.5)*.24);
     if(stone.footings&&!variedStones){
      ctx.fillStyle=stone.footings;
      ctx.beginPath();ctx.ellipse(0,height*((nativeWorldscar||nativeMemorial)?.15:.08),
       treadWidth*(nativeWorldscar?.50:.53),height*(nativeWorldscar?.30:nativeMemorial?.34:.61),0,0,TAU);ctx.fill()
     }
     ctx.globalAlpha=nativeWorldscar ? .85+wear*.13 : nativeMemorial ? .74+wear*.22 :
      variedStones ? .36+exposed*.54 : stone.embedded ? .51+wear*.27 : .75+wear*.18;
     if(stone.flights&&!variedStones)ctx.globalAlpha*=nativeWorldscar?.79+exposed*.21:.58+exposed*.42;
     if(hash(i,routeSeed,49)>.5)ctx.scale(-1,1);
     const sprite=variedStones||nativeMemorial||nativeWorldscar?Math.floor(hash(Math.floor(distance/28),routeSeed,58)*4):stone.sprite;
     ctx.drawImage(stoneSheet,(sprite%2)*sourceWidth,Math.floor(sprite/2)*sourceHeight,
      sourceWidth,sourceHeight,-treadWidth*.5,-height*.5,treadWidth,height);
     ctx.restore();
     continue
    }
    const point=(across,along)=>[x-riseY*across+riseX*along*uphill,y+riseX*across+riseY*along*uphill];
    const top=[point(-left*.91,-depth+skew),point(right*.83,-depth-skew),point(right,depth*.23),
     point(right*(.53+.24*wear),depth+skew),point(-left*(.69+.26*wear),depth),point(-left,depth*.02)];
    if(!landing){
     const face=[top[0],top[1],point(right*.79,-depth-skew-8-wear*9),point(-left*.89,-depth+skew-8-wear*6)];
     line(ctx,face);ctx.closePath();ctx.fillStyle=stone.face;ctx.fill()
    }
    ctx.globalAlpha=landing?.24:.78;
    line(ctx,top);ctx.closePath();ctx.fillStyle=stone.slabs[Math.floor(wear*stone.slabs.length)];ctx.fill();
    if(stoneTexture){ctx.globalAlpha=landing?.18:.46;ctx.fillStyle=stoneTexture;ctx.fill()}
    segment(ctx,top[3],top[4],stone.rim,3+wear*2);
    ctx.globalAlpha=1;
   }
  }
  ctx.restore()
 }
 // Phase 9 R29: painted woodland travel tread, following the REAL road
 // centerlines with a few-unit natural wear (never a new shortcut).
 // Earlier bright straight ribbons consumed the Hearth camera; this
 // source-anchored, soft-edged trail keeps all physical geometry untouched.
 function paintWoodlandTrail(ctx,e,bounds){
  const center=[];
  for(const [a,b,prior,len] of e.parts){
   if(len<1)continue;
   const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,
    nx=-dy,ny=dx,n=Math.max(2,Math.ceil(len/56));
   for(let i=0;i<=n;i++){
    if(center.length&&i===0)continue;
    const t=i/n,dist=prior+len*t;
    // Endpoint and junction displacement = zero. The small organic
    // waviness stays deep inside the original route's half-width.
    const bend=Math.sin(Math.PI*t)*
     (Math.sin(dist*.015+e.id.length*.59)*3.6+
      Math.sin(dist*.041+e.id.length*.37)*1.5);
    center.push([a[0]+dx*len*t+nx*bend,
     a[1]+dy*len*t+ny*bend])
   }
  }
  if(center.length<2)return;
  const hw=e.halfWidth||76;
  // Soft moss banks and lower-chroma soil preserve the original native
  // woodland ground underneath; no pale gravel dashes or hard straight
  // shoulders. Widths are visual, not collision alterations.
  const strokes=[
   ["rgba(27,58,40,.13)",hw*1.13,1],
   ["rgba(65,91,60,.33)",hw*1.01,1],
   ["#5d6a52",hw*.91,.69],
   ["#73674f",hw*.72,.88],
   ["#928165",hw*.39,.58]
  ];
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  for(const [color,width,opacity] of strokes){
   ctx.globalAlpha=opacity;
   strokePath(ctx,center,color,width)
  }
  const tread=materialPattern(ctx,"earth",[0,0],0,1.75);
  if(tread){
   ctx.globalAlpha=.72;
   strokePath(ctx,center,tread,hw*.74)
  }
  ctx.restore();
  // Sparse, elongated soil/lichen glazes follow the actual road axis.
  // No sharp 9-pixel stamps, repetitive white chips or floating flowers.
  for(const [a,b,prior,len] of e.parts){
   if(len<1||!closeTo(bounds,a,b,140))continue;
   const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len;
   for(let k=78;k<len;k+=137){
    const wx=a[0]+dx*k,wy=a[1]+dy*k;
    if(wx<bounds[0]-120||wx>bounds[2]+120||
       wy<bounds[1]-120||wy>bounds[3]+120)continue;
    const seed=hash(Math.floor((prior+k)/27),e.id.length,71);
    if(seed<.24)continue;
    const shift=(seed-.5)*hw*.33,
     x=wx-dy*shift,y=wy+dx*shift;
    ctx.save();ctx.translate(x,y);
    if(ctx.rotate)ctx.rotate(Math.atan2(dy,dx));
    ctx.scale(19+seed*24,6+seed*5);
    ctx.beginPath();ctx.arc(0,0,1,0,TAU);
    ctx.fillStyle=seed>.68?"rgba(49,69,45,.19)":"rgba(46,52,39,.13)";
    ctx.fill();ctx.restore()
   }
  }
 }
 function woodlandEdge(e){
  return !e.crossing&&nodes[e.from]?.region==="greenwood"&&
   nodes[e.to]?.region==="greenwood"
 }

 // R35b: the SOURCE stair from Falls east bank to the existing overlook
 // is a broad, moss-inlaid stone ascent. The old generic staircase drew
 // dozens of ruler-straight bright crossbars, like a railway track.
 // Road centerline, exact collision floor width, step elevation and all
 // original endpoints remain from the original authoritative route.
 function fallsStoneAscent(ctx,e,bounds){
  const half=e.halfWidth||76;
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  strokePath(ctx,e.path,"rgba(28,58,47,.16)",half*1.21);
  strokePath(ctx,e.path,"rgba(82,104,82,.33)",half*.91);
  strokePath(ctx,e.path,"rgba(125,139,110,.28)",half*.68);
  for(const [a,b,prior,len] of e.parts){
   if(len<1||!closeTo(bounds,a,b,120))continue;
   const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,
    nx=-dy,ny=dx;
   // Larger, less repetitive irregular flagstone shoulders are
   // an integrated walking route, never freestanding blocks.
   for(let dist=57;dist<len;dist+=112){
    const seed=hash(Math.floor((prior+dist)/67),e.id.length,351),
     x=a[0]+dx*dist+nx*(seed-.5)*8,
     y=a[1]+dy*dist+ny*(seed-.5)*8;
    if(x<bounds[0]-130||x>bounds[2]+130||
       y<bounds[1]-130||y>bounds[3]+130)continue;
    const w=half*(.47+seed*.16),depth=21+seed*8;
    const pts=[
     [x-nx*w-dx*depth*.55,y-ny*w-dy*depth*.55],
     [x+nx*w*.88-dx*depth*.49,y+ny*w*.88-dy*depth*.49],
     [x+nx*w*.95+dx*depth*.43,y+ny*w*.95+dy*depth*.43],
     [x-nx*w*.89+dx*depth*.47,y-ny*w*.89+dy*depth*.47]
    ];
    ctx.beginPath();pts.forEach((p,i)=>i?
     ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
    ctx.closePath();
    ctx.fillStyle=seed>.5?"rgba(151,152,130,.42)":
     "rgba(111,132,110,.38)";
    ctx.fill();
    // A single subdued back-edge marks a worn step and the rising
    // level without a glaring full-width slab or geometric handrail.
    segment(ctx,pts[0],pts[1],"rgba(198,195,160,.17)",3);
   }
  }
  ctx.restore()
 }

 const oldCrownWestFlights=[
  [.085,604,198,5,.011],[.255,618,202,-5,-.009],[.419,350,115,6,.013],
  [.612,687,225,-4,-.013],[.806,658,215,7,.009],[.946,348,114,-4,-.011]
 ];
 const oldCrownFlights=[
  [.126,506,110,-9,.034],[.310,462,104,8,-.043],[.528,371,119,-8,.013],
  [.685,448,114,9,-.022],[.879,476,124,-4,.023]
 ];
 const northwatchMemorialFlights=[
  [.087,470,143,-4,.036],[.239,437,136,5,-.037],[.390,413,129,-7,.021],
  [.543,521,143,6,-.032],[.704,472,145,-4,.015],[.869,498,149,3,-.044]
 ];
 function paintNativeFlights(ctx,road,bounds,flights,image){
  for(const [cell,[at,width,depth,offset,yaw]] of flights.entries()){
   const distance=road.total*at;
   const [a,b,prior,length]=road.parts.find(([, ,from,size])=>from+size>=distance);
   const t=(distance-prior)/length,dx=(b[0]-a[0])/length,dy=(b[1]-a[1])/length;
   const x=a[0]+(b[0]-a[0])*t-dy*offset,y=a[1]+(b[1]-a[1])*t+dx*offset;
   if(!closeTo(bounds,[x,y],[x,y],width*.63))continue;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx)+yaw);
   ctx.imageSmoothingEnabled=true;
   ctx.globalAlpha=.91;
   ctx.drawImage(image,0,cell*NATIVE_FLIGHT_HEIGHT,NATIVE_FLIGHT_WIDTH,NATIVE_FLIGHT_HEIGHT,
    -width*.5,-depth*.5,width,depth);
   ctx.restore()
  }
 }
 function ribbon(ctx,e,bounds){
  if(paintTread(ctx,e,bounds))return;
  if(woodland?.treatsStair(e)){
   if(!woodland.paintAscentFlights?.(ctx,bounds))paintErodedAscent(ctx,e,bounds,fallsAscent);
   return
  }
  if(raster?.paintedRoad(ctx,e,bounds))return;
  const stair=e.kind==="stairs"||e.slope==="stairs",
   steep=e.kind==="switchback"||e.slope==="switchback";
  const localStone=erodedAscents.get(e.id);
  if(localStone===crownWestAscent&&crownWestFlights){paintNativeFlights(ctx,e,bounds,oldCrownWestFlights,crownWestFlights);return}
  if(localStone===crownEastAscent&&crownEastFlights){paintNativeFlights(ctx,e,bounds,oldCrownFlights,crownEastFlights);return}
  if(localStone===northwatchAscent&&northwatchFlights){paintNativeFlights(ctx,e,bounds,northwatchMemorialFlights,northwatchFlights);return}
  if(localStone){paintErodedAscent(ctx,e,bounds,localStone);return}
  if((stair||steep)&&stoneAscent(ctx,e,bounds,steep&&!stair))return;
  if(woodlandEdge(e)){paintWoodlandTrail(ctx,e,bounds);return}
  if(e.id==="falls_e--falls_overlook"){
   fallsStoneAscent(ctx,e,bounds);return
  }
  const first=e.path[0],last=e.path[e.path.length-1];
  const colors=palette((first[0]+last[0])/2,(first[1]+last[1])/2);
  const wide=e.kind==="street"||e.kind==="road"||e.kind==="old-road";
  const earth=!stair&&!steep&&materialPattern(ctx,"earth",[0,0],0,1.75);
  if(earth){
   ctx.save();
   for(const [opacity,width] of [[.12,1.42],[.27,1.21],[.44,1.01],[.84,.81]]){
    ctx.globalAlpha=opacity;
    strokePath(ctx,e.path,earth,e.halfWidth*width)
   }
   ctx.restore();
   return
  }
  // Road shoulders and the actual tread share geometry, so the road cannot
  // visually promise a shortcut that physical collision contradicts.
  // The earlier full-width round strokes looked like elevated concrete pipes.
  // Paint a slightly narrower worn earthen tread INSIDE the unchanged
  // traversable corridor, leaving softly broken shoulders and side greenery.
  strokePath(ctx,e.path,"rgba(39,47,57,.24)",e.halfWidth*1.14+15);
  strokePath(ctx,e.path,colors.rim,e.halfWidth*1.03+7);
  strokePath(ctx,e.path,colors.bed,e.halfWidth*.86);
  strokePath(ctx,e.path,colors.center,e.halfWidth*(wide?.44:.27));
  for(const [a,b,prior,len] of e.parts){
   if(!len||!closeTo(bounds,a,b,120))continue;
   const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,nx=-dy,ny=dx;
   const spacing=stair?45:steep?62:wide?64:82;
   for(let k=spacing*.5;k<len;k+=spacing){
    const x=a[0]+dx*k,y=a[1]+dy*k;
    if(x<bounds[0]-120||x>bounds[2]+120||y<bounds[1]-120||y>bounds[3]+120)continue;
    const h=hash(Math.floor((prior+k)/19),e.id.length,36);
    if(stair||steep){
     // A real cross-width stair tread or switchback retaining riser.
     const width=e.halfWidth*(stair?.84:.60),c=stair?"#6f7377":colors.shade;
     segment(ctx,[x-nx*width,y-ny*width],[x+nx*width,y+ny*width],c,stair?10:7);
     segment(ctx,[x-nx*width*.88-dx*4,y-ny*width*.88-dy*4],
      [x+nx*width*.88-dx*4,y+ny*width*.88-dy*4],colors.detail,stair?4:3)
    }else{
     // Phase 9 R25b: original Greenwood habitat now carries its own
     // physically rooted verges. The old pale 9px gravel rectangles
     // and duplicate mini-strokes read as litter, not environmental art.
     // This only skips decorative pixels, never any road/collider geometry.
     const sample=climate?.sample(x,y);
     if(sample?.forest>.72&&sample?.snow<.13)continue;
     const side=h>.5?1:-1,offset=e.halfWidth*(.25+h*.45),px=x+nx*offset*side,py=y+ny*offset*side;
     // Short irregular gravel pockets, tufts and rain-worn ruts, not
     // uniform dashed vector strokes.
     ctx.fillStyle=h>.65?colors.detail:colors.shade;
     ctx.fillRect(Math.round(px),Math.round(py),9+(h*11|0),3+(h*3|0));
     if(h>.24){
      ctx.fillStyle=h>.61?"rgba(216,208,175,.5)":"rgba(58,93,73,.37)";
      ctx.fillRect(Math.round(px+4-nx*13),Math.round(py-6-ny*13),21,5)
     }
     if(h>.67){
      ctx.fillStyle="rgba(44,78,65,.36)";
      for(let tt=0;tt<3;tt++)ctx.fillRect(Math.round(px+tt*8+nx*12),Math.round(py-8-tt*4+ny*12),3,14)
     }
     if(wide&&h>.40){
      ctx.fillStyle="rgba(54,62,61,.24)";
      ctx.fillRect(Math.round(x+nx*e.halfWidth*.22),Math.round(y+ny*e.halfWidth*.22),14,3)
     }
    }
   }
  }
 }
 function landing(ctx,p,axis,style,width){
  const nx=-axis[1],ny=axis[0];
  const s=width*.73;
  // Stone foot apron widens visibly on either bank, exactly centered on the
  // underlying crossing node (no additional invented collision polygon).
  const points=[
   [p[0]-nx*s-axis[0]*25,p[1]-ny*s-axis[1]*25],
   [p[0]+nx*s-axis[0]*25,p[1]+ny*s-axis[1]*25],
   [p[0]+nx*s+axis[0]*26,p[1]+ny*s+axis[1]*26],
   [p[0]-nx*s+axis[0]*26,p[1]-ny*s+axis[1]*26]
  ];
  line(ctx,points);ctx.closePath();ctx.fillStyle=style.dark;ctx.fill();
  segment(ctx,points[0],points[1],style.trim,5);
  segment(ctx,points[3],points[2],style.trim,5)
 }
 function paintStoneford(ctx,e,bounds){
  if(!fordSpan||!fordStones||e.parts.length!==1)return false;
  const [[a,b]]=e.parts,heading=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const start=fordSpan.first-120,end=fordSpan.last+120,width=e.halfWidth*2.15;
  // Wet stone caps extend into both dry shoulders of the original crossing.
  ctx.save();ctx.translate(...a);ctx.rotate(heading);ctx.beginPath();
  ctx.rect(-40,-width,fordSpan.first+45,width*2);
  ctx.rect(fordSpan.last-5,-width,e.total-fordSpan.last+45,width*2);
  ctx.clip();ctx.rotate(-heading);ctx.translate(-a[0],-a[1]);
  paintTread(ctx,e,bounds);ctx.restore();
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(...a);ctx.rotate(heading);
  ctx.shadowColor="rgba(24,32,28,.60)";ctx.shadowBlur=6;ctx.shadowOffsetY=3;
  ctx.drawImage(fordStones,start,-width*.5,end-start,width);
  ctx.restore();return true
 }
 function deck(ctx,e,bounds){
  if(e.kind==="ford"&&paintStoneford(ctx,e,bounds))return;
  const style=deckTypes[e.deck]||deckTypes.wooden;
  if(!style)throw Error("Unknown crossing deck "+e.id);
  // Layered structural underside and real worn deck; source centerline,
  // widths, 7% landings and edgeGuard rail positions are unchanged.
  const timber=style.kind==="planks";
  const first=e.path[0],last=e.path[e.path.length-1];
  const angle=Math.atan2(last[1]-first[1],last[0]-first[0])*180/Math.PI;
  const crossWidth=e.halfWidth*1.66;
  const heading=angle*Math.PI/180;
  const origin=timber?[first[0]+Math.sin(heading)*crossWidth*.5,
   first[1]-Math.cos(heading)*crossWidth*.5]:first;
  const surface=materialPattern(ctx,timber?"timber":e.deck==="stone-and-timber"?"limestone":"slate",
   origin,timber?angle+90:0,timber?crossWidth/MATERIAL_PIXELS:1.95,1.75);
  const span=surface?bridgeSpans.get(e.id):null;
  const deckPath=span?routeSection(e,span.start,span.end):e.path;
  const snowyApproach=span&&e===dryBridge&&frostApproaches;
  const paintedFrostbridge=snowyApproach&&hollowreach.frostbridgeCrossingReady&&deckPath.length===2;
  const northernApproach=span&&hollowreach?.northwatchDeckReady&&e.crossing==="northwatch_span";
  const winterApproach=snowyApproach||northernApproach;
  const woodedApproach=span&&woodland?.treatsBridge(e);
  const lakeApproach=span&&woodland?.treatsMossmere(e);
  const westMossmere=lakeApproach&&e.crossing==="mossmere_west_footbridge";
  const paintedLakeRail=westMossmere&&woodland.mossmereRailReady;
  const ravineApproach=span&&woodland&&e.crossing==="ravine_ropebridge";
  const paintedRavine=ravineApproach&&ravineDeck&&deckPath.length===2;
  if(span){
   const ramp=materialPattern(ctx,"slate",first,angle*.27,1.42);
   ctx.save();
   if(winterApproach){
    strokePath(ctx,e.path,"rgba(105,116,136,.085)",e.halfWidth*1.42);
    hollowreach.paintAbutment(ctx,e,span.start,-1,bounds);
    hollowreach.paintAbutment(ctx,e,span.end,1,bounds);
   }else if(woodedApproach||lakeApproach){
    strokePath(ctx,e.path,"rgba(92,77,54,.14)",e.halfWidth*1.19);
    woodland.bridgeApron(ctx,e,span.start,-1,bounds,lakeApproach);
    woodland.bridgeApron(ctx,e,span.end,1,bounds,lakeApproach);
   }else if(ravineApproach){
    const clay=materialPattern(ctx,"earth",first,angle,.90,1.22);
    strokePath(ctx,e.path,"rgba(122,85,58,.19)",e.halfWidth*1.12);
    ctx.globalAlpha=.27;
    strokePath(ctx,e.path,clay||style.dark,e.halfWidth*.89);
   }else{
    strokePath(ctx,e.path,"rgba(36,43,48,.20)",e.halfWidth*1.87);
    ctx.globalAlpha=.65;
    strokePath(ctx,e.path,ramp||style.dark,e.halfWidth*1.62);
   }
   ctx.restore();
   if(snowyApproach&&!paintedFrostbridge)hollowreach.paintWear(ctx,frostApproaches,bounds,7)
  }
  const cap=span?"butt":"round";
  let paintedDeck=false;
  if(woodedApproach)woodland.bridgeDeck(ctx,e,span,bounds);
  else if(lakeApproach&&woodland.mossmereDeck?.(ctx,e,span,bounds))paintedDeck=true;
  else if(paintedRavine){
   const [a,b]=deckPath,run=Math.hypot(b[0]-a[0],b[1]-a[1]),width=e.halfWidth*2.16;
   ctx.save();ctx.imageSmoothingEnabled=true;
   ctx.translate(a[0],a[1]);ctx.rotate(heading);
   ctx.drawImage(ravineDeck,-3,-width*.5,run+6,width);
   ctx.restore();paintedDeck=true
  }else{
   strokePath(ctx,deckPath,"rgba(23,35,47,.65)",e.halfWidth*1.78+19,cap);
   strokePath(ctx,deckPath,style.dark,e.halfWidth*1.73+7,cap);
   const width=e.halfWidth*(surface?1.66:1.53);
   const paintedWidth=northernApproach?e.halfWidth*1.91:width;
   paintedDeck=!!(winterApproach&&deckPath.length===2&&
    hollowreach.paintDeck?.(ctx,deckPath[0],deckPath[1],paintedWidth,northernApproach));
   if(!paintedDeck)strokePath(ctx,deckPath,surface||style.bed,width,cap);
  }
  const full=e.total;
  for(const [a,b,prior,len] of e.parts){
   if(!len||!closeTo(bounds,a,b,170))continue;
   const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,nx=-dy,ny=dx;
   for(let k=style.spacing*.5;k<len;k+=style.spacing){
    const x=a[0]+dx*k,y=a[1]+dy*k;
    if(x<bounds[0]-140||x>bounds[2]+140||y<bounds[1]-140||y>bounds[3]+140)continue;
    const t=(prior+k)/full,seed=hash(Math.floor((prior+k)/18),e.id.length,11);
    const width=e.halfWidth*(style.kind==="ford"?.72:.87);
    if(!surface){
     const col=style.kind==="planks"?(seed>.48?style.dark:style.joint):
       style.kind==="ford"?style.dark:style.kind==="causeway"?"#66796f":style.joint;
     segment(ctx,[x-nx*width,y-ny*width],[x+nx*width,y+ny*width],col,style.kind==="planks"?9:6);
     segment(ctx,[x-nx*width*.76+dx*6,y-ny*width*.76+dy*6],
       [x+nx*width*.76+dx*6,y+ny*width*.76+dy*6],style.trim,style.kind==="ford"?8:3);
     if(style.kind==="planks"){
      // Board-end grain, staggered nail heads and weathered fibres:
      // timber reads as wood rather than a striped vector road.
      for(const side of [-1,1]){
       const px=x+nx*side*width*.66,py=y+ny*side*width*.66;
       ctx.fillStyle="#51484a";ctx.fillRect(Math.round(px),Math.round(py),5,5);
       ctx.fillStyle=seed>.55?"#e1c49f":"#987c6a";
       ctx.fillRect(Math.round(px+dx*9),Math.round(py+dy*9),10,3)
      }
      if(seed>.26){
       segment(ctx,[x-nx*width*.42+dx*10,y-ny*width*.42+dy*10],
        [x+nx*width*.18+dx*10,y+ny*width*.18+dy*10],
        "rgba(62,49,48,.33)",2.5)
      }
     }else if(style.kind==="flagstone"||style.kind==="causeway"){
      // Broken offset stone joints plus shallow chipped stone highlights.
      const zz=width*(.40+.20*seed);
      segment(ctx,[x-nx*zz+dx*11,y-ny*zz+dy*11],
       [x-nx*width*.12+dx*11,y-ny*width*.12+dy*11],"rgba(54,64,73,.38)",4);
      segment(ctx,[x+nx*width*.1-dx*5,y+ny*width*.1-dy*5],
       [x+nx*width*.62-dx*5,y+ny*width*.62-dy*5],style.trim,2.5)
     }
     if(style.kind==="ford"){
      // Dry raised stepping-stone caps are continuous over the authored ford
      // centerline: never imply an unsupported swimming shortcut.
      ctx.fillStyle=style.trim;ctx.fillRect(Math.round(x-9),Math.round(y-5),18,7)
     }
    }
    if(surface&&style.kind==="ford"&&seed>.22){
     // The distinct, low raised tread reads continuously across the
     // shallow ford without dark gaps that look like broken footing.
     const left=[x-nx*width*.50,y-ny*width*.50],right=[x+nx*width*.56,y+ny*width*.56];
     segment(ctx,left,right,"rgba(169,183,161,.38)",5)
    }
    if(!woodedApproach&&!northernApproach&&!paintedRavine&&!paintedLakeRail&&!paintedFrostbridge&&style.rail&&t>.07&&t<.93&&(!span||prior+k>=span.start&&prior+k<=span.end)&&
       Math.floor((prior+k)/style.spacing)%3===0){
     for(const side of [-1,1]){
      const px=x+nx*side*e.halfWidth*.87,py=y+ny*side*e.halfWidth*.87;
      ctx.fillStyle=style.dark;ctx.fillRect(Math.round(px-5),Math.round(py-19),10,24);
      ctx.fillStyle=style.trim;ctx.fillRect(Math.round(px-6),Math.round(py-20),12,5)
     }
    }
   }
  }
  // Balustrades are present only over the middle 86% of crossing. This same
  // interval is used by edgeGuard(), leaving landings safe to enter and exit.
  if(style.rail){
   for(const side of [-1,1]){
    const offset=e.halfWidth*.87*side;
    const start=full*.07,end=full*.93;
    if(span){
     // Dry approaches keep their real guard as low masonry. The raised
     // balustrade and post silhouettes begin at the source water span.
     for(const [from,to,bankAt] of [[start,Math.min(end,span.start),span.start],[Math.max(start,span.end),end,span.end]]){
      if(winterApproach){hollowreach.paintCoping(ctx,e,from,to,offset,bounds,bankAt);continue}
      if(woodedApproach||lakeApproach||ravineApproach){woodland.bridgeCoping(ctx,e,from,to,offset,span,bounds);continue}
      const coping=routeSection(e,from,to,offset);
      if(coping.length<2)continue;
      strokePath(ctx,coping,"rgba(35,43,47,.53)",17);
      strokePath(ctx,coping,"#7b817f",8);
      strokePath(ctx,coping,"rgba(188,197,185,.57)",2.5)
     }
    }
    if(paintedLakeRail){
     woodland.paintMossmereRail(ctx,e,Math.max(start,span.start),Math.min(end,span.end),offset,bounds);
     continue
    }
    if(paintedFrostbridge&&hollowreach.paintFrostbridgeRail(ctx,frostbridgeRail(side),side>0))continue;
    if(northernApproach||paintedRavine||woodedApproach&&woodland.fallsDeckReady)continue;
    const rail=routeSection(e,span?Math.max(start,span.start):start,span?Math.min(end,span.end):end,offset);
    if(rail.length>=2){
     // Layered parapet matches the same collision-center rail in edgeGuard.
     const drop=rail.map(p=>[p[0]+4,p[1]+12]);
     strokePath(ctx,drop,"rgba(30,38,46,.56)",18);
     strokePath(ctx,rail,woodedApproach?"#514d3f":style.dark,15);
     strokePath(ctx,rail,woodedApproach?"#868169":style.rail,7);
     strokePath(ctx,rail,woodedApproach?"#a5a083":style.trim,2.5)
    }
   }
  }
  const a=e.parts[0],z=e.parts[e.parts.length-1];
  if(a&&z&&!winterApproach&&!woodedApproach&&!lakeApproach&&!ravineApproach){
   const d0=(a[3]||1),dz=(z[3]||1);
   landing(ctx,e.path[0],[(a[1][0]-a[0][0])/d0,(a[1][1]-a[0][1])/d0],style,e.halfWidth);
   landing(ctx,e.path[e.path.length-1],[(z[1][0]-z[0][0])/dz,(z[1][1]-z[0][1])/dz],style,e.halfWidth)
  }
  if(span&&deckPath.length>1&&!woodedApproach&&!lakeApproach&&!paintedDeck){
   for(const [end,neighbor] of [[deckPath[0],deckPath[1]],[deckPath.at(-1),deckPath.at(-2)]]){
    const dx=neighbor[0]-end[0],dy=neighbor[1]-end[1],length=Math.hypot(dx,dy)||1;
    landing(ctx,end,[dx/length,dy/length],style,e.halfWidth)
   }
  }
  if(snowyApproach&&!paintedFrostbridge){
   const art=window.VeilwardHollowreachArt;
   for(const side of [-1,1]){
    const ends=routeSection(e,span.start,span.end,e.halfWidth*.87*side);
    for(const point of [ends[0],ends.at(-1)]){
     if(!point||!closeTo(bounds,point,point,145))continue;
     art.paintBridgePost(ctx,...point,36,true,side<0)
    }
   }
  }
 }
 function junctions(ctx,bounds){
  // Only mapped junctions and meaningful authored endpoints receive a
  // stone/wood route marker. Small inlaid marks are nonblocking ground detail.
  for(const node of model.nodes){
   const degreeAt=degree.get(node.id);
   if(degreeAt<3&&degreeAt!==1)continue;
   const x=node.point[0]*model.worldDesign.worldUnitScale;
   const y=node.point[1]*model.worldDesign.worldUnitScale;
   if(x<bounds[0]-80||x>bounds[2]+80||y<bounds[1]-80||y>bounds[3]+80)continue;
   const p=palette(x,y);
   ctx.fillStyle=p.shade;ctx.fillRect(x-12,y-6,24,12);
   ctx.fillStyle=p.detail;ctx.fillRect(x-9,y-9,18,5);
   if(degreeAt===1){
    ctx.fillStyle=p.rim;ctx.fillRect(x-22,y+10,44,5)
   }else{
    ctx.fillStyle=p.detail;ctx.fillRect(x-23,y+13,46,4)
   }
  }
 }
 function draw(ctx,bounds){
  let painted=0;
  for(const e of roads){
   let visible=false;
   for(const [a,b] of e.parts)if(closeTo(bounds,a,b,160)){visible=true;break}
   if(!visible)continue;
   if(e.crossing)deck(ctx,e,bounds);else ribbon(ctx,e,bounds);
   raster?.decorateRoute(ctx,e,bounds);
   painted++
  }
  if(!materialTiles)junctions(ctx,bounds);
  return painted
 }
 function drawDebug(ctx,bounds){
  for(const e of roads.filter(e=>e.crossing&&e.kind==="bridge")){
   if(!e.parts.some(([a,b])=>closeTo(bounds,a,b,130)))continue;
   const old=ctx.strokeStyle;
   const railOffset=e.halfWidth*.87;
   for(const [a,b] of e.parts){
    const len=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len;
    for(const sign of [-1,1])segment(ctx,
     [a[0]+nx*sign*railOffset,a[1]+ny*sign*railOffset],
     [b[0]+nx*sign*railOffset,b[1]+ny*sign*railOffset],
     "rgba(252,115,103,.54)",6)
   }
   ctx.strokeStyle=old
  }
 }
 function stats(){return{version:VERSION,...categorized,railGuards:"source-coupled bridge rail clearance",
  climatePaths:!!climate,authoredWinterRoads:!!raster,waterCrossingOnly:true,
  sourceWoodlandTrails:roads.filter(woodlandEdge).length,greenwoodTrailR29:true,fallsMossStoneAscentR35b:true}}
 return{version:VERSION,roads,crossings,stats,nearestRoad,edgeGuard,railAt,draw,drawDebug,drawFrostbridgeForeground,drawMossmereForeground,
  woodlandTread:id=>treads.get(id)?.[0]?.imprint?treads.get(id):null,
  get naturalTreads(){return !!materialTiles&&typeof DOMMatrix!=="undefined"}}
}
window.VeilwardRoutes={version:VERSION,create,deckTypes,loadMaterials,
 get materialsReady(){return !!materialTiles},get memorialStonesReady(){return !!memorialStones},get worldscarStonesReady(){return !!worldscarStones},get stonefordReady(){return !!fordStones},get ascentStonesReady(){return !!ascentStones},get crownEastFlightsReady(){return !!crownEastFlights},get crownWestFlightsReady(){return !!crownWestFlights},get northwatchFlightsReady(){return !!northwatchFlights}};
})();
