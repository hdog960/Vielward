/* Veilward Phase 3 streaming/real-game integration regression.
   Run: node tests/overworld_phase3_streaming.test.js
   Canvas pixels are mocked, so automated passage never claims art approval. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const blueprint=JSON.parse(fs.readFileSync("docs/overworld/world_blueprint.json","utf8"));
const paths=["world_raster_pilot.js","world_setpieces.js","world_illustration.js","world_review.js","world_routes.js","world_climate.js","world_stream.js","game.js","navigation.js","combat.js","quest.js","visual.js","index.html","sw.js","world_geometry.js","world_footprint.js","terrain_art.js","docs/overworld/terrain_geometry.json","docs/overworld/outdoor_footprint.json"];
const source=Object.fromEntries(paths.map(p=>[p,fs.readFileSync(p,"utf8")]));
let checks=0;const ok=(b,m)=>{assert.ok(b,m);checks++},eq=(a,b,m)=>{assert.equal(a,b,m);checks++};
const drawing={fills:0,images:0};
function ctx2d(){return{clip(){},fillStyle:"",strokeStyle:"",lineWidth:1,imageSmoothingEnabled:false,
 setTransform(){},scale(){},translate(){},fillRect(){drawing.fills++},clearRect(){},
 drawImage(){drawing.images++},beginPath(){},moveTo(){},lineTo(){},closePath(){},
 stroke(){},fill(){},save(){},restore(){},setLineDash(){},arc(){},rect(){},
 strokeText(){},fillText(){}}}
const makeCanvas=()=>({width:0,height:0,getContext:()=>ctx2d()});
const host={console:{log(){},warn(){},error(){}}};host.window=host;
vm.runInNewContext(source["world_stream.js"],host);
const World=host.VeilwardWorldStream;
ok(!!World&&World.version==="1.3.32","streaming module loaded");
ok(World.validate(blueprint)===blueprint,"real Phase 2 geography validated");
eq(blueprint.worldDesign.chunkPlan.totalPlannedCells,1536,"logical grid not allocated eagerly");
const stream=World.create(blueprint,{canvasFactory:makeCanvas,maxTiles:18});
eq(stream.stats().tilesBuilt,0,"zero full-world tile allocation at start");
eq(stream.width,72000,"global world width");
eq(stream.height,48000,"global world height");
eq(stream.size,1500,"chunk width");
eq(stream.regionName(),"Hollowreach · Frostbridge","Hollowreach anchor is the spawn");
stream.warm(stream.player.x,stream.player.y,2100,1300);
ok(stream.stats().cachedTiles>0&&stream.stats().cachedTiles<=18,"only nearby tiles warm");
const frame=stream.render(ctx2d(),1536,708,.78,.016);
eq(frame.missing,0,"first painted camera view has no missing terrain");
ok(stream.player.x>=frame.camera.x&&stream.player.x<frame.camera.x+frame.viewWidth,"initial camera includes player X");
ok(stream.player.y>=frame.camera.y&&stream.player.y<frame.camera.y+frame.viewHeight,"initial camera includes player Y");
ok(drawing.images>0,"actual generated tile canvases used");
const detailed=World.create(blueprint,{canvasFactory:makeCanvas,tileResolution:750,maxTiles:6});
for(let i=0;i<12;i++)detailed.render(ctx2d(),844,390,.78,.016);
const warmed=detailed.stats();
for(let i=0;i<6;i++)detailed.render(ctx2d(),844,390,.78,.016);
eq(detailed.stats().tilesBuilt,warmed.tilesBuilt,"a smaller cache does not rebuild offscreen tiles at a stationary camera");
eq(detailed.stats().tilePixels,750,"terrain density is retained across cached frames");
const staged=World.create(blueprint,{canvasFactory:makeCanvas,maxTiles:6});
const nextView={x:25340,y:18510};
staged.warm(nextView.x,nextView.y,6000,6000);
eq(staged.stats().tilesBuilt,6,"warming a large area paints only the tiles it can retain");
Object.assign(staged.player,nextView);
eq(staged.render(ctx2d(),844,390,.78,.016).missing,0,"a remote warm request prioritizes its own camera");
const prevX=stream.player.x;stream.move(1,0,.055);
ok(stream.player.x>prevX&&stream.player.moving&&stream.player.facing.x>0,"move + facing uses global coords");
stream.move(0,0,.016);ok(!stream.player.moving,"idle movement frame stable");
const crossing=blueprint.edges.find(e=>e.crossing==="frostbridge_main");
const endpoints=[crossing.from,crossing.to].map(id=>blueprint.nodes.find(n=>n.id===id).point);
const middle=[(endpoints[0][0]+endpoints[1][0])*30,(endpoints[0][1]+endpoints[1][1])*30];
ok(!stream.blocked(...middle),"authored bridge path passes provisional river mask");
const island=blueprint.nodes.find(n=>n.id==="island").point;
ok(!stream.blocked(island[0]*60,island[1]*60),"island land mass is passable");
ok(stream.blocked(742*60,649*60),"unbridged lake water blocks movement");
const bridge=blueprint.edges.find(e=>e.crossing==="mossmere_west_footbridge");
const shores=[bridge.from,bridge.to].map(id=>blueprint.nodes.find(n=>n.id===id).point);
ok(!stream.blocked((shores[0][0]+shores[1][0])*30,(shores[0][1]+shores[1][1])*30),"lake footbridge permits crossing");
for(let col=3;col<=37;col++){
 stream.player.x=(col+.5)*1500;stream.player.y=9000;
 stream.render(ctx2d(),1536,708,.78,.055);
 ok(stream.stats().cachedTiles<=18,"bounded cache while moving across grid column "+col);
}
ok(stream.stats().tilesBuilt>35,"distant chunks are built lazily");
ok(stream.stats().peakCachedTiles<=18,"peak tile count respects cache limit");
// Real sequential walking across four adjoining chunks (not teleporting).
const walking=World.create(blueprint,{canvasFactory:makeCanvas,maxTiles:18});
walking.player.x=4300;walking.player.y=9000;
let seamCrossings=0,lastCol=Math.floor(walking.player.x/1500);
for(let step=0;step<850;step++){
 const old=walking.player.x;
 walking.move(1,0,.055);
 ok(walking.player.x>=old,"walking never snaps backward on chunk boundaries");
 if(Math.floor(walking.player.x/1500)!==lastCol){seamCrossings++;lastCol=Math.floor(walking.player.x/1500)}
 if(step%25===0){
  walking.render(ctx2d(),1536,708,.78,.055);
  ok(walking.stats().cachedTiles<=18,"walk test memory remains bounded");
 }
}
ok(seamCrossings>=3,"walking actually crosses three or more chunk boundaries");
ok(walking.player.moving,"Wanderer keeps moving after seamless crossings");
ok(walking.stats().frame>10,"camera renders seamlessly during multi-chunk walking");

ok(stream.stats().estimatedCachedRGBABytes<=18*375*375*4,"cached tile byte estimate bounded");
const built=stream.stats().tilesBuilt;stream.clearCache();
eq(stream.stats().cachedTiles,0,"chunk cache can be purged");
stream.render(ctx2d(),1536,708,.78,.016);
ok(stream.stats().tilesBuilt>built,"view reloads after tile eviction");
const sample=World.colorAt(blueprint,16500,18000).join(",");
eq(World.colorAt(blueprint,16500,18000).join(","),sample,"tile coloring deterministic");
const html=source["index.html"],sw=source["sw.js"],game=source["game.js"];
for(const asset of ["world_review.js?v=4","world_routes.js?v=27","world_climate.js?v=4","world_geometry.js?v=1","world_footprint.js?v=5","terrain_art.js?v=32","world_stream.js?v=32","game.js?v=57","visual.css?v=15","docs/overworld/world_blueprint.json?v=1","manifest.webmanifest?v=1336"]){
 ok((asset.includes("world_blueprint.json")?game.includes(asset):html.includes(asset))&&sw.includes(asset),
  "Runtime/worker asset version parity "+asset);
}
ok(html.indexOf("world_stream.js?v=32")<html.indexOf("game.js?v=57"),"world module before game.js");
ok(html.includes('id="worldPreviewBtn"')&&html.includes('id="streamStatus"'),"preview menu and status exist");
ok(/const CACHE="veilward-r\d+-[^"]*hollowreach-v1336-greenwood-escarpment-r35/.test(sw)&&sw.includes("hollowreach-v1336-greenwood-escarpment-r35"),"PWA cache rotated with current artwork revision and preserved build identity");
ok(game.includes('const APP_VERSION="1.3.36";'),"runtime app version bumped");
ok(game.includes('const SAVE="veilward-hollowreach-v01";'),"original save key retained");
ok(game.includes("if(worldPreview.enabled&&!worldPreview.room){renderWorldPreview();return}")&&
   game.includes("renderScene(dt,room?.player||p,room?.camera||cam,!!room)"),"preview uses isolated world and room actors");
ok(game.includes("if(worldPreview.enabled){tickWorldPreview(dt);return}"),"preview tick is isolated");
ok(source["visual.js"].includes('load("hero","hero_approved_8way_v12.webp"'),"approved hero preserved");
ok(source["visual.js"].includes('load("warden","warden_hal_v13.png"'),"Warden Hal preserved");
function gameSession(){
 const memory=new Map(),nodes=new Map();
 function el(id){
  if(nodes.has(id))return nodes.get(id);
  let value="",children=[];
  const e={id,style:{},dataset:{},textContent:"",handlers:{},classList:{toggle(){},add(){},remove(){}},
   get innerHTML(){return value},set innerHTML(v){value=v;children=[]},
   get children(){return children},appendChild(child){children.push(child)},
   addEventListener(t,cb){(this.handlers[t]??=[]).push(cb)},
   fire(t){for(const cb of this.handlers[t]||[])cb({preventDefault(){},pointerId:1,pointerType:"mouse",clientX:0,clientY:0})},
   getContext(){return ctx2d()},getBoundingClientRect(){return{left:0,top:0,width:160,height:160}},setPointerCapture(){}
  };nodes.set(id,e);return e;
 }
 const document={getElementById:el,createElement:tag=>el("created-"+tag+"-"+Math.random()),querySelectorAll(){return[]},addEventListener(){},visibilityState:"visible"};
 const localStorage={getItem:k=>memory.has(k)?memory.get(k):null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
 const ctx={document,localStorage,navigator:{},location:{search:""},innerWidth:1536,innerHeight:708,
  Image:class RasterImageMock{
   constructor(){this.naturalWidth=0;this.naturalHeight=0;this.onload=null}
   set src(path){
    const dims=path.includes("hollowreach_pilot_sprites_v1.png")?[288,96]:
      path.includes("hollowreach_bridge_stairs_lamp_v2.png")?[216,72]:
      path.includes("hollowreach_ground_painted_v2.webp")?[128,128]:
      path.includes("hollowreach_neighborhood_r6.png")?[288,144]:
      path.includes("hollowreach_environment_r15.webp")?[576,144]:
      path.includes("veilward_winter_setpieces.webp")?[592,144]:
      path.includes("veilward_landmark_setpieces.webp")?[950,584]:
      path.includes("veilward_route_materials.webp")?[256,256]:
      path.includes("veilward_terrain_materials.webp")?[1536,768]:
      path.includes("veilward_ground_compositions.webp")?[2112,3264]:
      path.includes("veilward_gameplay_ground.webp")?[3344,941]:
      path.includes("veilward_mossmere_heatherwood_ground.webp")?[3344,941]:
      path.includes("veilward_hollowreach_greenwood_ground.webp")?[3344,941]:
      path.includes("veilward_ravine_worldscar_ground.webp")?[3344,941]:
      path.includes("veilward_northwatch_coldpine_ground.webp")?[3344,941]:
      path.includes("veilward_frostbridge_thawline_ground.webp")?[3344,941]:
      path.includes("veilward_old_crown_ground.webp")?[1672,941]:
      path.includes("veilward_coldpine_pass_ground.webp")?[3344,2823]:
      path.includes("veilward_worldscar_ridge_ground.webp")?[3344,3764]:
      path.includes("veilward_falls_rapids.webp")?[216,320]:
      path.includes("veilward_shore_setpieces.webp")?[416,170]:
      path.includes("veilward_water_materials.webp")?[384,128]:
      path.includes("veilward_workshop_setpieces.webp")?[484,296]:
      path.includes("veilward_cliff_setpieces.webp")?[384,384]:
      path.includes("veilward_habitat_setpieces.webp")?[608,724]:null;
    assert.ok(dims,"Unexpected artist sprite "+path);
    [this.naturalWidth,this.naturalHeight]=dims;this.onload?.()}
  },
  console:{warn(){},log(){},error(){}},performance:{now(){return 500}},
  addEventListener(){},requestAnimationFrame(fn){if(fn.name!=="frame")Promise.resolve().then(()=>fn(16))},
  confirm(){return true},setTimeout(){},clearTimeout(){}
 };
 ctx.window=ctx;
 ctx.fetch=async url=>({ok:true,status:200,json:async()=>url.includes("outdoor_footprint.json")?JSON.parse(source["docs/overworld/outdoor_footprint.json"]):url.includes("terrain_geometry.json")?JSON.parse(source["docs/overworld/terrain_geometry.json"]):blueprint});
 ctx.VeilwardArt={background(){return null},sceneReady(){return true},sceneError(){return false},
  glows(){},routeGlows(){},actor(){return true}};
 const sandbox=vm.createContext(ctx);
 for(const path of ["navigation.js","combat.js","quest.js","world_geometry.js","world_climate.js","world_footprint.js","world_routes.js","world_setpieces.js","world_raster_pilot.js","world_illustration.js","terrain_art.js","world_stream.js","world_review.js"])vm.runInContext(source[path],sandbox);
 const injection='\nwindow.__qa={get player(){return p},get preview(){return worldPreview},toggleWorldPreview,tickWorldPreview,renderWorldPreview,save};\n';
 const realGame=game.replace(/\n\}\)\(\);\s*$/,injection+"})();");
 ok(realGame!==game,"actual game function integration instrumented");
 vm.runInContext(realGame,sandbox,{filename:"game.js"});
 el("beginBtn").fire("click");
 ok(!!ctx.__qa,"real game loaded inside mocked iPhone DOM");
 return {ctx,el,memory};
}
async function integration(){
 const {ctx,el,memory}=gameSession(),qa=ctx.__qa,p=qa.player;
 const before=JSON.stringify(p);
 ok((el("worldPreviewBtn").handlers.click||[]).length>0,"live UI binds streaming preview button");
 await qa.toggleWorldPreview();
 ok(qa.preview.enabled&&!!qa.preview.stream,"preview opens with source geography");
 ok(!!qa.preview.stream.geometry,"real preview receives Phase 4 co-authored collision data");
 ok(!!qa.preview.stream.art&&!!qa.preview.stream.raster,"game uses transparent authored Hollowreach painting atlas");
 ok(!!qa.preview.stream.footprint,"game preview now uses full outdoor landmass, not an isolated scene");
 ok(!!qa.preview.stream.routeArt,"game preview includes Phase 8 full road-network artwork and physical rail collision");
 ok(ctx.VeilwardRoutes.materialsReady&&ctx.VeilwardTerrainArt.regionalGroundReady&&
  ctx.VeilwardTerrainArt.sceneGroundReady&&
  ctx.VeilwardTerrainArt.shoreSceneryReady&&ctx.VeilwardTerrainArt.waterMaterialsReady&&ctx.VeilwardIllustration.habitatReady,
  "optional original art is ready before first stream");
 ok(ctx.VeilwardRasterPilot.workshopSceneryReady&&ctx.VeilwardTerrainArt.cliffSceneryReady,
  "workshop and cliff artwork decode before the scene is rendered");
 ok(!!qa.preview.stream.climate,"Phase 7 world uses shared climate model");
 eq(el("streamStatus").style.display,"none","scenic preview hides diagnostic overlay unless debugging");
 eq(el("quest").style.display,"none","quest HUD hidden only while in preview");
 const x=qa.preview.stream.player.x;qa.preview.stream.move(1,0,.055);
 ok(qa.preview.stream.player.x>x,"preview moves independently of quest player");
 qa.renderWorldPreview();
 ok(qa.preview.stream.stats().visibleTiles>0,"real game uses streamed tiles in preview rendering");
 // Replay the same curve used to paint the stone walk between the roots.
 const stream=qa.preview.stream,door=stream.raster.workshopDoor;
 const walk=stream.raster.workshopApproach;
 const approach=stream.jumpToNode("joren");
 assert.deepEqual(Array.from(walk(0)),[approach.x,approach.y]);
 for(let i=1;i<=243;i++){
  const [tx,ty]=walk(i/243),dx=tx-stream.player.x,dy=ty-stream.player.y;
  const length=Math.hypot(dx,dy);
  stream.move(dx/length,dy/length,length/165);
  ok(Math.hypot(tx-stream.player.x,ty-stream.player.y)<.01,"clear workshop paving "+i);
 }
 ok(stream.blocked(door.x,door.y-110)&&!stream.blocked(door.x,door.y+81),"only the apron is walkable");
 el("geometryDebugBtn").fire("click");
 eq(el("streamStatus").style.display,"block","outdoor diagnostics opt-in works");
 el("interactBtn").fire("click");
 eq(qa.preview.room?.player.zone,"forge","touch control opens the real workshop");
 eq(el("streamStatus").style.display,"none","indoor visitor sees no world diagnostics");
 eq(el("geometryDebugBtn").style.display,"none","outdoor overlay control hidden indoors");
 eq(el("reviewAtlasBtn").style.display,"none","outdoor atlas hidden indoors");
 for(let i=0;i<11;i++)qa.tickWorldPreview(.05);
 el("interactBtn").fire("click");
 eq(qa.preview.room,null,"workshop exit reaches the original streamed world");
 eq(el("streamStatus").style.display,"block","visitor keeps their outdoor preference");
 el("geometryDebugBtn").fire("click");
 eq(el("streamStatus").style.display,"none","diagnostics can still be disabled");
 eq(JSON.stringify(p),before,"preview does not mutate character inventory / quest / position");
 await qa.toggleWorldPreview();
 ok(!qa.preview.enabled,"preview closes back into saved adventure");
 eq(el("location").textContent,"Hollowreach · Frostbridge Outpost","original zone label restored");
 eq(el("streamStatus").style.display,"none","temporary preview label removed");
 eq(el("quest").style.display,"","old quest HUD restored");
 eq(JSON.stringify(p),before,"returning has not modified adventure state");
 qa.save(true);
 const saved=JSON.parse(memory.get("veilward-hollowreach-v01"));
 eq(saved.quest,0,"current quest intact after saving");
 eq(saved.zone,"village","legacy zone preserved");
 ok(!("worldPreview" in saved)&&!("stream" in saved),"no preview internals leak into save");
}
integration().then(()=>{
 console.log("Veilward Phase 3 PASS:",checks,"streaming and real-game integration assertions.");
}).catch(err=>{console.error(err);process.exitCode=1});
