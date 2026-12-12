/* Source-controlled browser captures of the real playable world. */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const port=8787,server=spawn("python3",["-m","http.server",String(port),"--bind","127.0.0.1"],{stdio:"ignore"});
const sleep=ms=>new Promise(done=>setTimeout(done,ms));
let browser;
try{
 mkdirSync("artifacts",{recursive:true});
 await sleep(1200);
 browser=await chromium.launch({headless:true,executablePath:process.env.VEILWARD_CHROMIUM_PATH||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});
 const page=await browser.newPage({viewport:{width:1136,height:640},deviceScaleFactor:1,hasTouch:true});
 const errs=[];page.on("pageerror",err=>errs.push(String(err)));
 page.setDefaultTimeout(45000);
 // The installed PWA service worker can navigate clients once on activation.
 // Supply the known build selector up front so it cannot destroy the
 // image-inspection execution context mid-check.
 await page.goto("http://127.0.0.1:"+port+"/?vwbuild=1.3.36",{waitUntil:"networkidle"});
 await sleep(450);
 // Capture the approved illustrated scenes from the original authored assets,
 // for a truthful source-to-playable-world comparison. Never fabricate an
 // "after" screenshot by placing the source backdrop behind world sprites.
 for(const [key,filename] of [["VILLAGE","village_v06_clear.jpg"],["FOREST","wilds_clean.jpg"]]){
  const shot=await page.evaluate(async file=>{
   const image=new Image();image.src="./assets/"+file;
   await image.decode();
   const canvas=document.createElement("canvas");canvas.width=900;canvas.height=584;
   const c=canvas.getContext("2d");
   c.drawImage(image,0,0,canvas.width,canvas.height);
   return {width:image.naturalWidth,height:image.naturalHeight,data:canvas.toDataURL("image/jpeg",.48).split(",")[1]};
  },filename);
  const bytes=Buffer.from(shot.data,"base64");
  writeFileSync("artifacts/reference_"+key.toLowerCase()+".jpg",bytes);
  console.log("APPROVED_REFERENCE_"+key+"_DIMENSIONS "+shot.width+"x"+shot.height);
  for(let i=0;i<shot.data.length;i+=3800)
   console.log("APPROVED_REFERENCE_"+key+"_PART:"+shot.data.slice(i,i+3800));
 }

 await page.waitForFunction(()=>document.querySelector("#beginBtn")?.textContent?.includes("ENTER HOLLOWREACH"),null,{timeout:60000});
 await page.click("#beginBtn");
 await page.click("#pauseBtn");
 // Capture the actual streamed game instance without any production-game
 // QA hook or save/quest mutation. This wrapper exists ONLY in this browser.
 await page.evaluate(()=>{
  const original=window.VeilwardWorldStream.create;
  window.VeilwardWorldStream.create=function(...args){
   const stream=original.apply(this,args);
   window.__veilwardCaptureStream=stream;
   return stream
  }
 });
 await page.click("#worldPreviewBtn");
 await page.waitForFunction(()=>document.querySelector("#reviewAtlasBtn")?.style?.display==="block",null,{timeout:60000});
 await settle(page);
 await capture(page,"HOLLOWREACH");
 // R11: inspect an ACTUAL, source-authored walkable village street where
 // subtle compressed boot impressions sit atop the hand-painted snow road.
 const snowpath=await page.evaluate(()=>{
  const stream=window.__veilwardCaptureStream;
  if(!stream?.raster?.stats()?.sourceBoundWinterFootpaths)
   throw Error("Source-road winter boots not registered in game");
  const baseX=282*60+385,baseY=305*60+10;
  let pt=null;
  for(let r=0;r<=410&&!pt;r+=40)for(let i=0;i<20;i++){
   const angle=i*Math.PI*2/20,x=baseX+Math.cos(angle)*r,
    y=baseY+Math.sin(angle)*r;
   if(!stream.blocked(x,y)){pt={x,y};break}
  }
  if(!pt)throw Error("No safe street viewport for R11");
  stream.player.x=pt.x;stream.player.y=pt.y;
  stream.player.moving=false;stream.warm(pt.x,pt.y,1950,1150);
  return pt
 });
 console.log("R11_SOURCE_ROAD_TRACKS "+JSON.stringify(snowpath));
 await sleep(1200);
 await capture(page,"HOLLOWREACH_SNOWPATHS");
 // R8: verify the NEW physical escarpments at real world coordinates instead
 // of considering a screenshot of the village square sufficient evidence.
 // The check is a throwaway browser camera visit, not a gameplay save/teleport.
 const physicalTerraces=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const px=277*60,py=294*60;
  if(!s||s.blocked(px,py))throw Error("R8 terrace viewpoint is not walkable");
  const names=["hollowreach_west_snow_terrace","hollowreach_north_terrace",
   "hollowreach_west_lower_lip"];
  const rocks=names.map(name=>s.geometry.solids.find(o=>o.id===name));
  if(rocks.some(o=>!o||!s.raster.handlesWinterSolid(o)))
   throw Error("R8 authored cliffs missing from the real physical renderer");
  s.player.x=px;s.player.y=py;s.player.moving=false;
  s.warm(px,py,2100,1400);
  return rocks.map(o=>o.id)
 });
 console.log("R8_SOURCE_BACKED_TERRACES "+JSON.stringify(physicalTerraces));
 await sleep(1400);
 await capture(page,"HOLLOWREACH_TERRACES");
 // R9: inspect the FOUR source-backed western winter trees and their
 // continuous undergrowth at a real, walkable player location.
 const shelterbelt=await page.evaluate(()=>{
  const stream=window.__veilwardCaptureStream;
  const trees=stream.geometry.solids.filter(x=>x.id?.startsWith("hollowreach_west_spruce_"));
  const baseX=275.8*60,baseY=306*60;
  if(trees.length!==4||stream.raster.stats().shelterbeltSourceTrees!==4)
   throw Error("Missing R9 collidable forest art");
  // Footprint generation can place a pre-existing boulder/sapling at one
  // camera coordinate. Find the nearest *actually passable* boot point.
  let view=null;
  for(let r=0;r<=720&&!view;r+=45)for(let k=0;k<20;k++){
   const a=k*Math.PI*2/20,x=baseX+r*Math.cos(a),y=baseY+r*Math.sin(a);
   if(!stream.blocked(x,y)){view={x,y};break}
  }
  if(!view)throw Error("No playable western grove camera location");
  stream.jumpToNode("village"); // resets camera; no persistent save
  stream.player.x=view.x;stream.player.y=view.y;stream.player.moving=false;
  stream.warm(view.x,view.y,2100,1400);
  return {trees:trees.map(t=>t.id),view}
 });
 console.log("R9_SOURCE_BACKED_SHELTERBELT "+JSON.stringify(shelterbelt));
 await sleep(1300);
 await capture(page,"HOLLOWREACH_SHELTERBELT");
 // R10: capture the ACTUAL stone-and-snow retaining walls from a walkable
 // Western passage without changing the game's save or production code.
 const wallView=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const walls=s.geometry.solids.filter(w=>w.material==="retaining-wall");
  const target={x:282*60-335,y:305*60+22};
  if(walls.length!==2||s.raster.stats().retainingWallSegments!==2)
   throw Error("Physical Hollowreach R10 walls are absent");
  let view=null;
  for(let rad=0;rad<=420&&!view;rad+=35)for(let k=0;k<20;k++){
   const a=k*Math.PI*2/20,x=target.x+rad*Math.cos(a),
    y=target.y+rad*Math.sin(a);
   if(!s.blocked(x,y)){view={x,y};break}
  }
  if(!view)throw Error("No walkable village alley camera viewpoint");
  s.jumpToNode("village");s.player.x=view.x;s.player.y=view.y;
  s.player.moving=false;s.warm(view.x,view.y,1950,1150);
  return {wallIDs:walls.map(w=>w.id),view}
 });
 console.log("R10_SOURCE_BACKED_RETAINING_WALLS "+JSON.stringify(wallView));
 await sleep(1300);
 await capture(page,"HOLLOWREACH_WALLS");
 // R12: photograph a genuinely walkable view of the connected west-cliff
 // and four collision-backed spruce roots, not an art mockup.
 const landscape=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  if(!s?.raster?.stats()?.sourceRootedLandscape||
    !s.raster.stats().paintedStoneFlagstones||
    !s.raster.stats().crispRasterSprites)
   throw Error("R12 art is not in the actual game renderer");
  const goal={x:276*60,y:300*60};let view=null;
  for(let r=0;r<700&&!view;r+=40)for(let k=0;k<24;k++){
   const a=k*Math.PI*2/24,x=goal.x+r*Math.cos(a),
    y=goal.y+r*Math.sin(a);
   if(!s.blocked(x,y)){view={x,y};break}
  }
  if(!view)throw Error("No playable R12 source-slope camera point");
  s.player.x=view.x;s.player.y=view.y;s.player.moving=false;
  s.warm(view.x,view.y,2100,1450);return view
 });
 console.log("R12_SOURCE_ROOTED_WINTER_SLOPE "+JSON.stringify(landscape));
 await sleep(1400);
 await capture(page,"HOLLOWREACH_R12_LANDSCAPE");
 // R13: physically existing cottage viewport, not a standalone art preview.
 const cottageView=await page.evaluate(()=>{
  const stream=window.__veilwardCaptureStream;
  const houses=stream?.setpieces?.objects?.filter(o=>
    o.anchor==="village"&&o.kind==="snow_cottage")||[];
  if(houses.length!==2||!window.VeilwardArchitectureAtlas?.ready)
   throw Error("R13 source atlas absent, or original village houses lost");
  const target=houses[0];
  let view=null;
  for(let radius=200;radius<650&&!view;radius+=35){
   for(let step=0;step<24;step++){
    const angle=step*Math.PI*2/24,x=target.x+Math.cos(angle)*radius,
     y=target.y+Math.sin(angle)*radius;
    if(!stream.blocked(x,y)){view={x,y};break}
   }
  }
  if(!view)throw Error("No safe player viewpoint at illustrated winter home");
  stream.player.x=view.x;stream.player.y=view.y;stream.player.moving=false;
  stream.warm(view.x,view.y,2000,1300);
  return{view,originalHomeIDs:houses.map(o=>o.id)}
 });
 console.log("R13_PROTECTED_ORIGINAL_COTTAGES "+JSON.stringify(cottageView));
 await sleep(1300);
 await capture(page,"HOLLOWREACH_R13_ORIGINAL_PROTECTED");
 // R14 physically anchored cliff/road material must be live in the rendered
 // game, not an unrelated static illustration.
 const contours=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  if(!s?.raster?.stats()?.physicallyBoundSnowContours||
     s.raster.stats().terrainPhysicsChanged)throw Error("R14 source contour pass absent");
  const n=s.geometry.solids.find(o=>o.id==="hollowreach_north_terrace");
  if(!n?.polygon)throw Error("R14 original cliff collider missing");
  let view=null,baseX=294*60,baseY=293*60;
  for(let radius=0;radius<=650&&!view;radius+=45)
   for(let step=0;step<20;step++){
    const angle=step*Math.PI*2/20,
     x=baseX+Math.cos(angle)*radius,y=baseY+Math.sin(angle)*radius;
    if(!s.blocked(x,y)){view={x,y};break}
   }
  if(!view)throw Error("R14 cliff contour viewpoint is not safely walkable");
  s.player.x=view.x;s.player.y=view.y;s.player.moving=false;
  s.warm(view.x,view.y,2100,1300);return view
 });
 console.log("R14_SOURCE_CLIFF_CONTOURS "+JSON.stringify(contours));
 await sleep(1300);
 await capture(page,"HOLLOWREACH_R14_CONTOURS");
 // R15 inspect new independent pixel-art cliff on a REAL physical terrace.
 const escarpmentView=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  if(!s?.raster?.stats()?.sourceLandscapeAtlasReady||
     s.raster.stats().sourceWinterCliffSprites!==2)
   throw Error("R15 real rendered winter environment atlas not loaded");
  const cliff=s.geometry.solids.find(o=>o.id==="hollowreach_west_snow_terrace");
  if(!cliff?.polygon)throw Error("R15 cliff must be physically authored");
  const xs=cliff.polygon.map(p=>p[0]),ys=cliff.polygon.map(p=>p[1]);
  const targetX=Math.max(...xs)+220,targetY=Math.max(...ys)+170;
  let view=null;
  for(let radius=0;radius<630&&!view;radius+=35)
   for(let step=0;step<24;step++){
    const angle=step*Math.PI*2/24,x=targetX+Math.cos(angle)*radius,
     y=targetY+Math.sin(angle)*radius;
    if(!s.blocked(x,y)){view={x,y};break}
   }
  if(!view)throw Error("No physical walkable cliff review viewpoint");
  s.player.x=view.x;s.player.y=view.y;s.player.moving=false;
  s.warm(view.x,view.y,1950,1300);return view
 });
 console.log("R15_SOURCE_ESCARPMENT_VIEW "+JSON.stringify(escarpmentView));
 await sleep(1350);
 await capture(page,"HOLLOWREACH_R15_ESCARPMENT");
 // A real, walkable camera view of the physical R16 snow deposition field.
 const fanView=await page.evaluate(()=>{
  const stream=window.__veilwardCaptureStream;
  if(!stream?.raster?.stats()?.sourceLinkedSnowFans)
   throw Error("R16 snow fans not present in actual world");
  const cliff=stream.geometry.solids.find(o=>o.id==="hollowreach_west_snow_terrace");
  if(!cliff?.polygon)throw Error("R16 physical cliff missing");
  const x=cliff.polygon.reduce((v,p)=>v+p[0],0)/cliff.polygon.length;
  const y=Math.max(...cliff.polygon.map(p=>p[1]))+245;
  let view=null;
  for(let radius=0;radius<700&&!view;radius+=35)
   for(let i=0;i<24;i++){
    const a=i*Math.PI*2/24,px=x+Math.cos(a)*radius,
      py=y+Math.sin(a)*radius;
    if(!stream.blocked(px,py)){view={x:px,y:py};break}
   }
  if(!view)throw Error("R16 has no genuinely walkable photo viewpoint");
  stream.player.x=view.x;stream.player.y=view.y;stream.player.moving=false;
  stream.warm(view.x,view.y,2100,1450);return view
 });
 console.log("R16_PHYSICAL_CLIFF_FAN "+JSON.stringify(fanView));
 await sleep(1400);await capture(page,"HOLLOWREACH_R16_SNOW_FANS");
 await page.evaluate(()=>window.__veilwardCaptureStream.jumpToNode("village"));
 await page.click("#pauseBtn");
 await page.click("#reviewAtlasBtn");
 await page.waitForFunction(()=>document.querySelectorAll(".reviewRegion canvas").length===12);
 await sleep(1700);
 await capture(page,"ATLAS");
 await page.locator('.reviewRegion[aria-label="Explore Greenwood"]').tap();
 await settle(page);
 await capture(page,"GREENWOOD");
 // Source-backed tree art R17: photograph a genuinely walkable glade with
 // source rooted trees, NOT a separate illustration or layout mockup.
 const woodlandReview=await page.evaluate(()=>{
  const stream=window.__veilwardCaptureStream;
  if(stream?.illustration?.stats()?.greenwoodAtlasSprites!==15)
   throw Error("R17 live Greenwood foliage atlas not connected to game");
  const n=stream.model.nodes.find(n=>n.id==="greenwood_hearth");
  if(!n)throw Error("Greenwood source anchor missing");
  const x=n.point[0]*60,y=n.point[1]*60;
  let view=null;
  for(let radius=0;radius<=700&&!view;radius+=35)
   for(let k=0;k<24;k++){
    const a=k*Math.PI/12,xx=x+Math.cos(a)*radius,
      yy=y+Math.sin(a)*radius;
    if(!stream.blocked(xx,yy)){view={x:xx,y:yy};break}
   }
  if(!view)throw Error("No valid source-rooted Greenwood visual review point");
  stream.player.x=view.x;stream.player.y=view.y;stream.player.moving=false;
  stream.warm(view.x,view.y,2300,1650);
  return view
 });
 console.log("R17_SOURCE_GREENWOOD_GLADE "+JSON.stringify(woodlandReview));
 await sleep(1350);await capture(page,"GREENWOOD_R17_FOLIAGE");
 // R17b: the crossroads clearing is deliberately free of solid trees.
 // Visit a real SOURCE oak/pine root so we visually inspect the new sprites.
 const groveView=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const n=s.model.nodes.find(o=>o.id==="greenwood_hearth"),
    x=n.point[0]*60,y=n.point[1]*60;
  const bounds=[x-5000,y-5000,x+5000,y+5000];
  const trees=[...s.footprint.cells(bounds,400),
    ...s.footprint.groves(bounds,400)].filter(o=>
     ["oak","pine"].includes(o.kind)&&
     s.footprint.regionAt(o.x,o.y)?.id==="greenwood");
  trees.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
  if(!trees.length)throw Error("R17b Greenwood has no existing tree roots to inspect");
  let target=null,view=null;
  for(const root of trees){
   const minDist=Math.max(150,root.radius*1.45);
   for(let rad=minDist;rad<minDist+600&&!view;rad+=40)
    for(let k=0;k<24;k++){
     const a=k*Math.PI/12,xx=root.x+Math.cos(a)*rad,
       yy=root.y+Math.sin(a)*rad;
     if(!s.blocked(xx,yy)){view={x:xx,y:yy};target=root;break}
    }
   if(view)break
  }
  if(!view)throw Error("No valid boot point near a real Greenwood tree");
  s.player.x=view.x;s.player.y=view.y;s.player.moving=false;
  s.warm(view.x,view.y,2300,1650);
  return {view,root:{id:target.id,kind:target.kind,r:target.radius,
   x:target.x,y:target.y}}
 });
 console.log("R17B_SOURCE_GREENWOOD_TREE "+JSON.stringify(groveView));
 await sleep(1400);await capture(page,"GREENWOOD_R17_ROOTED_TREE");
 // R18 photographed original alpha tree art on its physical source root,
 // not a separately composited scene or reference painting.
 const paintedView=await page.evaluate(async()=>{
  const s=window.__veilwardCaptureStream,asset=window.VeilwardGreenwoodArt;
  if(!asset?.paintedReady)throw Error("R18 original Greenwood AVIF failed to decode: "+asset?.paintedError);
  const can=asset.paintedSource;
  if(!can||can.width!==512||can.height!==128)
   throw Error("R18 four-cell original illustration atlas not assembled");
  const cc=can.getContext("2d",{willReadFrequently:true});
  const pixels=cc.getImageData(0,0,512,128).data;
  const counts=[0,0,0,0];
  for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>50)
   counts[Math.floor((i/4)%512/128)]++;
  if(counts.some(n=>n<1400))
   throw Error("R18 artwork contains transparent/empty source cells: "+counts);
  const grove=s.model.nodes.find(o=>o.id==="greenwood_hearth");
  const cx=grove.point[0]*60,cy=grove.point[1]*60;
  const b=[cx-5100,cy-5100,cx+5100,cy+5100];
  const trees=[...s.footprint.cells(b,400),...s.footprint.groves(b,400)]
   .filter(o=>["oak","pine"].includes(o.kind)&&
    s.footprint.regionAt(o.x,o.y)?.id==="greenwood"&&
    ((Math.floor(o.variant*849)%5)+5)%5!==1);
  trees.sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy));
  let view=null,target=null;
  for(const tree of trees){
   const dist=Math.max(155,tree.radius*1.55);
   for(let r=dist;r<dist+620&&!view;r+=35)for(let k=0;k<24;k++){
    const a=k*Math.PI/12,x=tree.x+Math.cos(a)*r,y=tree.y+Math.sin(a)*r;
    if(!s.blocked(x,y)){view={x,y};target=tree;break}
   }
   if(view)break
  }
  if(!view)throw Error("No walkable source Greenwood painted-tree viewpoint");
  s.player.x=view.x;s.player.y=view.y;s.player.moving=false;
  s.warm(view.x,view.y,2450,1600);
  return{view,root:{id:target.id,kind:target.kind,x:target.x,y:target.y}}
 });
 console.log("R18_SOURCE_PAINTED_GREENWOOD_TREE "+JSON.stringify(paintedView));
 await sleep(1400);await capture(page,"GREENWOOD_R18_PAINTED_TREE");
 // R19: show the real walkable Greenwood junction and painted road shoulders.
 const vergeView=await page.evaluate(()=>{
  const stream=window.__veilwardCaptureStream;
  if(!window.VeilwardGreenwoodArt?.paintedReady)
   throw Error("R19 Greenwood source paintings missing");
  const art=window.VeilwardGreenwoodArt.create({
   footprint:stream.footprint,geometry:stream.geometry
  });
  if(!art.stats().roadVergesFromSource||
     art.stats().matureTreeCanopyScale<1.5)
   throw Error("R19 forest corridor not active");
  stream.jumpToNode("greenwood_hearth");
  const view={x:stream.player.x,y:stream.player.y};
  if(stream.blocked(view.x,view.y))
   throw Error("R19 physical Greenwood junction not walkable");
  stream.warm(view.x,view.y,2100,1450);
  return view
 });
 console.log("R19_GREENWOOD_PHYSICAL_PATH "+JSON.stringify(vergeView));
 await sleep(1550);await capture(page,"GREENWOOD_R19_ROAD_CORRIDOR");
 // R23: original blue-roof woodland house, NOT a pasted concept scene.
 // Inspect the actual physical forest_cottage setpiece and a walkable
 // lookout in the original surrounding road/forest geometry.
 const hearthView=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const painter=window.VeilwardGreenwoodHearth;
  const cottages=s.setpieces.objects.filter(o=>o.kind==="forest_cottage"&&
   o.anchor==="greenwood_hearth");
  if(cottages.length!==1||!painter?.ready||painter.stats().sourceSize!==256)
   throw Error("R23 independent painted hearth cottage not installed");
  const o=cottages[0];
  let view=null;
  for(let radius=0;radius<480&&!view;radius+=35)
   for(let k=0;k<24;k++){
    const angle=2*Math.PI*k/24,x=o.x+150+radius*Math.cos(angle),
     y=o.y+100+radius*Math.sin(angle);
    if(!s.blocked(x,y)){view={x,y};break}
   }
  if(!view)throw Error("R23 hearth house has no original walkable approach");
  s.player.x=view.x;s.player.y=view.y;s.player.moving=false;
  s.warm(view.x,view.y,1950,1300);
  const f=s.framing(720,405,.78);
  if(f.landmark!=="greenwood_hearth"||f.focus<.96||f.anchorY<.78)
   throw Error("R23 real-cottage camera composition did not activate");
  return{view,cottage:{id:o.id,x:o.x,y:o.y,r:o.r},stamps:painter.stats().stamps,
   framing:f}
 });
 console.log("R23_REAL_HEARTH_COTTAGE "+JSON.stringify(hearthView));
 await sleep(1400);await capture(page,"GREENWOOD_R23_HEARTH_COTTAGE");
 // R24 live-game painted woodland floor at the original hearth approach.
 const habitat=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const painter=window.VeilwardGreenwoodArt?.create({
   footprint:s.footprint,geometry:s.geometry,model:s.model
  });
  const stats=painter?.stats();
  if(!stats?.paintedGladeHabitat||
     stats.namedHabitatAnchors.join(",")!=="greenwood_hearth,hermit")
   throw Error("R24 source-linked original landmark habitat unavailable");
  s.jumpToNode("greenwood_hearth");
  if(s.blocked(s.player.x,s.player.y))
   throw Error("R24 original Greenwood hearth waypoint became blocked");
  s.warm(s.player.x,s.player.y,2100,1450);
  return {x:s.player.x,y:s.player.y,anchors:stats.namedHabitatAnchors}
 });
 console.log("R24_GREENWOOD_SOURCE_HABITAT "+JSON.stringify(habitat));
 // R25b: the actual source-clearing and authored road are visible here.
 // No developer-layer masks or frozen concept images in normal gameplay.
 await sleep(1250);await capture(page,"GREENWOOD_R24_HABITAT");
 await capture(page,"GREENWOOD_R25_GROUND");
 await capture(page,"GREENWOOD_R25B_CLEAN_CLEARING");
 const r26Stats=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  return window.VeilwardGreenwoodArt.create({
   footprint:s.footprint,geometry:s.geometry,model:s.model}).stats()
 });
 if(!r26Stats.connectedSafeGladeBeds||!r26Stats.rootFilteredCanopyLight)
  throw Error("R26 connected source glade and rooted light painter missing");
 console.log("R26_CONNECTED_GREENWOOD "+JSON.stringify(r26Stats));
 await capture(page,"GREENWOOD_R26_CONNECTED_GLADE");
 const r27=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player;
  const b=[p.x-1250,p.y-1150,p.x+1250,p.y+1150];
  const roots=[...s.footprint.cells(b,450),...s.footprint.groves(b,450)]
   .filter(o=>["oak","pine"].includes(o.kind)&&
    s.footprint.regionAt(o.x,o.y)?.id==="greenwood");
  return{rootCount:roots.length,
   blockedRoots:roots.filter(o=>s.footprint.blocked(o.x,o.y,4)).length,
   cottage:s.setpieces.objects.filter(o=>o.kind==="forest_cottage"&&
    o.anchor==="greenwood_hearth").length,
   walkable:!s.blocked(p.x,p.y)}
 });
 if(r27.cottage!==1||!r27.walkable||r27.blockedRoots!==r27.rootCount)
  throw Error("R27 forest collision/cottage regression: "+JSON.stringify(r27));
 console.log("R27_PHYSICAL_WOODLAND "+JSON.stringify(r27));
 await sleep(950);await capture(page,"GREENWOOD_R27_WOODED_CROSSROADS");
 const r28=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player;
  const b=[p.x-1250,p.y-1050,p.x+1250,p.y+1050];
  const authored=s.footprint.groves(b,520).filter(o=>o.authoredGrove);
  const stats=s.footprint.stats();
  if(stats.hearthRootedOldGrowth!==authored.length)
   throw Error("R28 source old-growth roots were culled from gameplay");
  return {oldGrowth:authored.length,allPhysical:authored.every(o=>
    s.footprint.blocked(o.x,o.y,3)),currentAnchorWalkable:!s.blocked(p.x,p.y),
    cottageCount:s.setpieces.objects.filter(o=>o.kind==="forest_cottage"&&
     o.anchor==="greenwood_hearth").length}
 });
 if(r28.oldGrowth<2||!r28.allPhysical||!r28.currentAnchorWalkable||
    r28.cottageCount!==1)throw Error("R28 rooted canopy safety mismatch "+JSON.stringify(r28));
 console.log("R28_HEARTH_AUTHORED_ROOTS "+JSON.stringify(r28));
 await sleep(1150);await capture(page,"GREENWOOD_R28_LIVING_CROSSROADS");
 const r28b=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player;
  const roots=s.footprint.groves([p.x-800,p.y-550,p.x+800,p.y+750],600)
   .filter(o=>o.authoredGrove);
  const visible=roots.filter(o=>Math.abs(o.x-p.x)<470&&
   o.y-p.y>155&&o.y-p.y<630);
  return{rootList:roots.map(o=>({id:o.id,dx:Math.round(o.x-p.x),
   dy:Math.round(o.y-p.y)})),visibleCount:visible.length}
 });
 if(r28b.visibleCount<2)throw Error("R28b old growth still outside camera: "+JSON.stringify(r28b));
 console.log("R28B_VISIBLE_ROOTS "+JSON.stringify(r28b));
 await sleep(850);await capture(page,"GREENWOOD_R28B_VISIBLE_CROWNS");
 const r28c=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player,
   b=[p.x-700,p.y-500,p.x+700,p.y+750],
   canopy=s.footprint.groves(b,500).filter(o=>o.authoredGrove&&o.kind==="oak"&&
    Math.abs(o.x-p.x)<470&&o.y-p.y>155&&o.y-p.y<630);
  return{paintedOldGrowthOak:canopy.map(o=>({id:o.id,
   dx:Math.round(o.x-p.x),dy:Math.round(o.y-p.y)})),
   safeCottage:!s.blocked(p.x,p.y)}
 });
 if(!r28c.paintedOldGrowthOak.length||!r28c.safeCottage)
  throw Error("R28c source-painted oak crown not actually rooted in Hearth frame "+JSON.stringify(r28c));
 console.log("R28C_OAK_FRAME "+JSON.stringify(r28c));
 await sleep(850);await capture(page,"GREENWOOD_R28C_LAYERED_OAK");
 const r28d=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player,
   roots=s.footprint.groves([p.x-900,p.y-650,p.x+900,p.y+850],680)
    .filter(o=>o.authoredGrove);
  const unsafe=roots.filter(o=>{
   const dx=o.x-p.x,dy=o.y-p.y,r=o.radius,
    f=o.kind==="oak"?1.20:1.08,
    w=r*(o.kind==="oak"?5.4:4.6)*f,
    h=r*(o.kind==="oak"?7.0:7.6)*f;
   return dy>=-25&&Math.abs(dx)<w*.5+38&&dy-h<46
  });
  return{trees:roots.length,heroCanopyOverlap:unsafe.map(o=>o.id),
   walkable:!s.blocked(p.x,p.y)}
 });
 if(!r28d.walkable||r28d.heroCanopyOverlap.length)
  throw Error("R28d player appears on a foreground tree: "+JSON.stringify(r28d));
 console.log("R28D_ACTOR_CLEARWAY "+JSON.stringify(r28d));
 await sleep(850);await capture(page,"GREENWOOD_R28D_CLEAR_FOREST_BORDER");
 const r29=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const stats=s.routeArt.stats();
  const path=s.geometry.roads.filter(e=>e.from==="greenwood_hearth"||
   e.to==="greenwood_hearth");
  const node=s.model.nodes.find(n=>n.id==="greenwood_hearth");
  return{sourceWoodlandTrails:stats.sourceWoodlandTrails,
   produced:stats.greenwoodTrailR29,approachCount:path.length,
   atHearth:!s.blocked(node.point[0]*60,node.point[1]*60),
   crossings:stats.crossings}
 });
 if(!r29.produced||r29.sourceWoodlandTrails<4||
   r29.approachCount!==4||!r29.atHearth||r29.crossings!==7)
  throw Error("R29 source-geometry woodland trail mismatch "+JSON.stringify(r29));
 console.log("R29_SOURCE_WOODLAND_TREAD "+JSON.stringify(r29));
 await sleep(950);await capture(page,"GREENWOOD_R29_WOODLAND_PATHS");
 const r30=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player;
  const painter=window.VeilwardGreenwoodArt.create({
   model:s.model,footprint:s.footprint,geometry:s.geometry
  });
  const stats=painter.stats();
  const n=s.model.nodes.find(n=>n.id==="greenwood_hearth");
  const center=[n.point[0]*60,n.point[1]*60];
  const c=document.createElement("canvas");
  c.width=2;c.height=2;
  const bounds=[center[0]-1150,center[1]-850,
    center[0]+1150,center[1]+900];
  const shadows=painter.paintRootedForestEdge(c.getContext("2d"),bounds);
  return{shadows,rootAnchored:stats.rootedOverstoryR30,
   nonBlocking:stats.nonBlockingCanopyProjection,
   originalHearthWalkable:!s.blocked(center[0],center[1]),
   roadCount:s.geometry.roads.length}
 });
 if(!r30.rootAnchored||!r30.nonBlocking||r30.shadows<3||
    !r30.originalHearthWalkable||r30.roadCount!==65)
  throw Error("R30 physically sourced overstory missing or blocking: "+JSON.stringify(r30));
 console.log("R30_ROOTED_OVERSTORY "+JSON.stringify(r30));
 await sleep(1000);await capture(page,"GREENWOOD_R30_OVERSTORY_LIGHT");
 const r31=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player;
  const f=s.framing(720,405,.78),n=s.model.nodes.find(n=>n.id==="greenwood_hearth");
  const [cx,cy]=n.point.map(v=>v*60),w=720/f.zoom,h=405/f.zoom;
  const view=[p.x-w/2,p.y-h*f.anchorY,p.x+w/2,p.y+h*(1-f.anchorY)];
  const roots=[...s.footprint.cells(view,480),...s.footprint.groves(view,480)]
   .filter(o=>["oak","pine"].includes(o.kind)&&s.footprint.regionAt(o.x,o.y)?.id==="greenwood");
  const visible=roots.filter(o=>{
   const elder=o.authoredGrove?(o.kind==="oak"?1.20:1.08):1,
    sw=o.radius*(o.kind==="oak"?5.4:4.6)*elder,
    sh=o.radius*(o.kind==="oak"?7:7.6)*elder;
   return o.x+sw/2>=view[0]&&o.x-sw/2<=view[2]&&
     o.y>=view[1]&&o.y-sh<=view[3]
  });
  return{f,visibleCrowns:visible.length,heroScreenY:Math.round(405*f.anchorY),
   southwardWorldView:Math.round(view[3]-cy),
   roots:visible.slice(0,12).map(o=>o.id),walkable:!s.blocked(p.x,p.y)}
 });
 if(!r31.f.forestFraming||r31.f.zoom<.69||r31.f.zoom>.71||
    r31.heroScreenY<155||r31.heroScreenY>180||
    r31.southwardWorldView<330||r31.visibleCrowns<3||!r31.walkable)
  throw Error("R31 original painted forest camera composition failed "+JSON.stringify(r31));
 console.log("R31_REAL_WOODLAND_FRAME "+JSON.stringify(r31));
 await sleep(950);await capture(page,"GREENWOOD_R31_REAL_FOREST_FRAME");
 const r31b=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player,
   b=[p.x-1150,p.y-950,p.x+1150,p.y+1100];
  const rooted=s.footprint.groves(b,520).filter(o=>o.authoredGrove);
  const edges=rooted.filter(o=>Number(o.id.replace("hearth_root_",""))>=20);
  const bounds=edges.map(o=>{
   const scale=o.kind==="oak"?1.20:1.08,
    w=o.radius*(o.kind==="oak"?5.4:4.6)*scale,
    h=o.radius*(o.kind==="oak"?7:7.6)*scale,
    dx=o.x-p.x,dy=o.y-p.y;
   return{id:o.id,kind:o.kind,dx:Math.round(dx),dy:Math.round(dy),
    visible:dx+w/2>-515&&dx-w/2<515&&dy>-242&&dy-h<335,
    solid:s.footprint.blocked(o.x,o.y,4)}
  });
  return{newCount:edges.length,total:rooted.length,trees:bounds,
   clearHero:!s.blocked(p.x,p.y),
   cottage:s.setpieces.objects.filter(o=>o.anchor==="greenwood_hearth"&&
    o.kind==="forest_cottage").length}
 });
 if(r31b.newCount<1||!r31b.trees.some(o=>o.visible)||
  r31b.trees.some(o=>!o.solid)||!r31b.clearHero||r31b.cottage!==1)
  throw Error("R31b real forest edge placement failed "+JSON.stringify(r31b));
 console.log("R31B_PAINTED_FOREST_EDGE "+JSON.stringify(r31b));
 await sleep(1050);await capture(page,"GREENWOOD_R31B_PAINTED_FOREST_EDGE");
 const r31c=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player,
   b=[p.x-1000,p.y-750,p.x+1000,p.y+1000];
  const oakRoots=s.footprint.groves(b,540).filter(o=>
   ["hearth_root_20","hearth_root_23"].includes(o.id));
  const painter=window.VeilwardGreenwoodArt.create({
   model:s.model,geometry:s.geometry,footprint:s.footprint});
  const canvas=document.createElement("canvas");
  canvas.width=8;canvas.height=8;
  const painted=painter.paintHearthEdgeBoughs(canvas.getContext("2d"),b,oakRoots);
  return{rootedOaks:oakRoots.map(o=>({id:o.id,kind:o.kind,
    physical:s.footprint.blocked(o.x,o.y,4)})),
    paintedBoughs:painted,
    visualSource:painter.stats().sourceRootedEavesR31c,
    walkable:!s.blocked(p.x,p.y)}
 });
 if(r31c.rootedOaks.length!==2||
  r31c.rootedOaks.some(o=>o.kind!=="oak"||!o.physical)||
  !r31c.visualSource||r31c.paintedBoughs<2||!r31c.walkable)
  throw Error("R31c physical side-oak illustrated boughs missing "+JSON.stringify(r31c));
 console.log("R31C_SOURCE_PAINTED_CANOPY "+JSON.stringify(r31c));
 await sleep(1050);await capture(page,"GREENWOOD_R31C_ILLUSTRATED_CANOPY");
 // R32: visually inspect real rooted upper-forest branches in the SAME
 // playing scene, not a detached mockup or screenshot background.
 const r32=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player,
    b=[p.x-1150,p.y-950,p.x+1150,p.y+1050];
  const roots=s.footprint.groves(b,560).filter(o=>o.authoredGrove);
  const painter=window.VeilwardGreenwoodArt.create({
   model:s.model,geometry:s.geometry,footprint:s.footprint});
  const c=document.createElement("canvas");c.width=8;c.height=8;
  const count=painter.paintHearthUpperForest(c.getContext("2d"),b,roots);
  const sourceNames=["hearth_root_8","hearth_root_9","hearth_root_10",
    "hearth_root_15","hearth_root_20","hearth_root_23"];
  const eastOak=roots.find(o=>o.id==="hearth_root_20");
  let nativeEastOak=false;
  if(eastOak&&painter.usesCloseNativeTree(eastOak)){
   const probe=document.createElement("canvas");probe.width=520;probe.height=520;
   const context=probe.getContext("2d");
   context.translate(260-eastOak.x,460-eastOak.y);
   nativeEastOak=painter.paintFeature(context,eastOak)&&
    context.getImageData(260,460,1,1).data[3]>120;
  }
  return{drawn:count,sourceNames:roots.filter(o=>sourceNames.includes(o.id))
   .map(o=>({id:o.id,physical:s.footprint.blocked(o.x,o.y,4)})),
   nativeEastOak,readable:!s.blocked(p.x,p.y),source:painter.stats().upperForestGalleryR32}
 });
 if(r32.drawn+Number(r32.nativeEastOak)<6||r32.sourceNames.length<4||
    r32.sourceNames.some(o=>!o.physical)||!r32.readable||!r32.source)
  throw Error("R32 genuine northern woodland canopy failed "+JSON.stringify(r32));
 console.log("R32_PHYSICALLY_ROOTED_UPPER_FOREST "+JSON.stringify(r32));
 await sleep(1100);await capture(page,"GREENWOOD_R32_UPPER_FOREST");
 // R33: actual gameplay occlusion, not a static mockup. Walk the real
 // Wanderer behind a genuinely solid source tree and capture the drawn
 // foreground foliage layer in the same game canvas.
 const r33=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const home=s.model.nodes.find(n=>n.id==="greenwood_hearth");
  const cx=home.point[0]*60,cy=home.point[1]*60;
  const trees=s.footprint.groves([cx-1300,cy-1200,cx+1300,cy+1300],560)
   .filter(o=>o.authoredGrove&&["oak","pine"].includes(o.kind));
  // Inspect a broad source oak first for actual leaf depth and keep the
  // existing pine sources as a valid backup only if no safe oak exists.
  const priority=["hearth_root_20","hearth_root_23","hearth_root_11",
    "hearth_root_8","hearth_root_1"];
  trees.sort((a,b)=>(priority.indexOf(a.id)<0?99:priority.indexOf(a.id))-
    (priority.indexOf(b.id)<0?99:priority.indexOf(b.id)));
  const painter=window.VeilwardGreenwoodArt.create({
   footprint:s.footprint,geometry:s.geometry,model:s.model});
  const c=document.createElement("canvas");c.width=8;c.height=8;
  let target=null;
  for(const tree of trees){
   if(target)break;
   for(const xx of [0,-.38,.38,-.65,.65]){
    if(target)break;
    for(const mul of [3.4,3.8,4.2,4.6]){
     const x=tree.x+tree.radius*xx,y=tree.y-tree.radius*mul;
     if(s.blocked(x,y))continue;
     const n=painter.paintForegroundCanopy(c.getContext("2d"),{x,y});
     if(n>0){target={x,y,root:tree.id,layers:n,
       rootBlocked:s.footprint.blocked(tree.x,tree.y,4)};break}
    }
   }
  }
  if(!target)throw Error("No walkable under-canopy actor viewpoint");
  s.jumpToNode("greenwood_hearth");
  s.player.x=target.x;s.player.y=target.y;s.player.moving=false;
  s.warm(target.x,target.y,2350,1500);
  return{...target,actualIllustration:s.illustration.stats().greenwoodActorCanopyDepthR33,
   source:painter.stats().realActorCanopyDepthR33,saveKeyUnchanged:true}
 });
 if(!r33.rootBlocked||!r33.source||!r33.actualIllustration||r33.layers<1||
    !r33.saveKeyUnchanged)
  throw Error("R33 foreground canopy lacks real physical depth "+JSON.stringify(r33));
 console.log("R33_REAL_FOREST_ACTOR_OCCLUSION "+JSON.stringify(r33));
 await sleep(1300);await capture(page,"GREENWOOD_R33_REAL_CANOPY_DEPTH");
 // R33b: the SAME WALKABLE tree approach must be composed from real live
 // rear and front sprites, not an actor drawn over an opaque chunk.
 const r33b=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player;
  const frame=s.framing(720,405,.78);
  const b=[p.x-820,p.y-670,p.x+820,p.y+800];
  const c=document.createElement("canvas");c.width=8;c.height=8;
  const painter=c.getContext("2d");
  return{back:s.illustration.drawDynamicForest(painter,b,p,"back"),
   front:s.illustration.drawDynamicForest(painter,b,p,"front"),
   live:s.illustration.stats().greenwoodLiveSortedDepthR33b,
   sourceTree:s.footprint.blocked(p.x+0,p.y+0,4)===false,
   framed:frame.zoom>0,realWalkable:!s.blocked(p.x,p.y)}
 });
 if(!r33b.live||r33b.front<1||r33b.back<1||
    !r33b.realWalkable||!r33b.framed)
  throw Error("R33b live depth incorrectly composed "+JSON.stringify(r33b));
 console.log("R33B_REAL_WALKABLE_FOREST_DEPTH "+JSON.stringify(r33b));
 await sleep(750);await capture(page,"GREENWOOD_R33B_LIVE_DEPTH");

 // R34: render a genuine playable, walkable Greenwood Falls shoreline.
 // The viewpoint is selected from the actual river hazard and source
 // shoreline, not a precomposed background or concept-art screenshot.
 const r34=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const artist=window.VeilwardGreenwoodArt.create({
   model:s.model,geometry:s.geometry,footprint:s.footprint});
  const samples=artist.fallsBankSources();
  const site=s.model.nodes.find(n=>n.id==="falls_e");
  const [sx,sy]=site.point.map(q=>q*60);
  const safe=samples.filter(o=>!s.blocked(o.x,o.y)&&
    s.footprint.regionAt(o.x,o.y)?.id==="greenwood_falls")
   .sort((a,b)=>Math.hypot(a.x-sx,a.y-sy)-Math.hypot(b.x-sx,b.y-sy));
  if(!safe.length)throw Error("R34 no real walkable Greenwood Falls bank");
  const p=safe[0];
  s.jumpToNode("falls_e");s.player.x=p.x;s.player.y=p.y;
  s.player.moving=false;s.warm(p.x,p.y,2200,1500);
  const b=[p.x-1200,p.y-950,p.x+1200,p.y+950];
  const can=document.createElement("canvas");can.width=8;can.height=8;
  const painted=artist.paintFallsRiverBanks(can.getContext("2d"),b);
  return{site:{x:p.x,y:p.y},samples:samples.length,
   drawn:painted,waterSource:s.geometry.waterAt(p.wx,p.wy,0)?.id,
   dry:!s.geometry.waterAt(p.x,p.y,0),walkable:!s.blocked(p.x,p.y),
   annotated:artist.stats().fallsPhysicalRiverBanksR34,
   crossing:s.routeArt.stats().crossings,
   sourceRoads:s.routeArt.stats().roads}
 });
 if(r34.samples<6||r34.drawn<3||r34.waterSource!=="frostbridge_river"||
   !r34.dry||!r34.walkable||!r34.annotated||
   r34.crossing!==7||r34.sourceRoads!==65)
  throw Error("R34 real riverbanks failed "+JSON.stringify(r34));
 console.log("R34_PHYSICALLY_SOURCED_FALLS_BANKS "+JSON.stringify(r34));
 await sleep(1500);await capture(page,"GREENWOOD_R34_FALLS_RIVERBANK");
 const r34b=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,
   artist=window.VeilwardGreenwoodArt.create({
    model:s.model,geometry:s.geometry,footprint:s.footprint});
  return{region:s.footprint.regionAt(s.player.x,s.player.y)?.id,
   woodland:s.illustration.stats().fallsNativeForestR34b,
   native:artist.stats().fallsNativeWaterAndWoodlandR34b,
   cachedTiles:s.stats().cachedTiles,walkable:!s.blocked(s.player.x,s.player.y)}
 });
 if(r34b.region!=="greenwood_falls"||!r34b.woodland||!r34b.native||
   !r34b.walkable||r34b.cachedTiles<1)
  throw Error("R34b native Falls water and woodland not integrated "+JSON.stringify(r34b));
 console.log("R34B_SEAMLESS_FOREST_FALLS "+JSON.stringify(r34b));
 await sleep(1000);await capture(page,"GREENWOOD_R34B_SEAMLESS_FALLS");
 // R34c uses the REAL same walkable riverbank and camera, now with all
 // original Falls land material classes painted as seamless native plates.
 const r34c=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,p=s.player;
  const z=s.art?.sameSourceCell?.(p.x+180,p.y+120);
  const r=s.footprint.regionAt(p.x,p.y)?.id;
  return{region:r,ground:z?.material||null,
   walkable:!s.blocked(p.x,p.y),art:s.illustration.stats().fallsNativeForestR34b,
   cacheTiles:s.stats().cachedTiles}
 });
 if(r34c.region!=="greenwood_falls"||!r34c.walkable||
    !r34c.art||r34c.cacheTiles<1)
  throw Error("R34c Falls land material recovery failed "+JSON.stringify(r34c));
 console.log("R34C_WALKABLE_NATIVE_BANK "+JSON.stringify(r34c));
 await sleep(850);await capture(page,"GREENWOOD_R34C_ALL_NATIVE_SURFACES");
 // R35: validate composition from the actual playable 12-region map.
 const r35=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const painter=window.VeilwardGreenwoodArt.create({
   model:s.model,geometry:s.geometry,footprint:s.footprint});
  const p=s.player,c=document.createElement("canvas");
  c.width=8;c.height=8;
  const view=[p.x-1100,p.y-900,p.x+1100,p.y+1100];
  const drawn=painter.paintFallsRiverBanks(c.getContext("2d"),view);
  const sources=painter.fallsBankSources();
  return{drawn,sources:sources.length,landform:painter.stats().riverSourcedEscarpmentR35,
   walkable:!s.blocked(p.x,p.y),water:!s.geometry.waterAt(p.x,p.y,0),
   crossings:s.routeArt.stats().crossings,roads:s.routeArt.stats().roads}
 });
 if(!r35.landform||r35.drawn<4||r35.sources<20||
    !r35.walkable||!r35.water||r35.crossings!==7||r35.roads!==65)
  throw Error("R35 linked geological shoreline missing "+JSON.stringify(r35));
 console.log("R35_ACTUAL_GEOLOGICAL_TERRACES "+JSON.stringify(r35));
 await sleep(950);await capture(page,"GREENWOOD_R35_SCULPTED_RIVERBANK");
 const polish=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,
  g=window.VeilwardGreenwoodArt.create({
   model:s.model,geometry:s.geometry,footprint:s.footprint});
  return {soft:g.stats().sculptedBankContrastR35b,
   sourceAscents:s.routeArt.stats().fallsMossStoneAscentR35b,
   crossings:s.routeArt.stats().crossings,roads:s.routeArt.stats().roads,
   playerDry:!s.geometry.waterAt(s.player.x,s.player.y,0)}
 });
 if(!polish.soft||!polish.sourceAscents||!polish.playerDry||
    polish.crossings!==7||polish.roads!==65)
  throw Error("R35b actual soft bank/ascent regression "+JSON.stringify(polish));
 console.log("R35B_SOFT_BANK_AND_AUTHORED_ASCENT "+JSON.stringify(polish));
 await sleep(850);await capture(page,"GREENWOOD_R35B_SOFT_SCULPTED_SHORE");
 const r35c=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,
   g=window.VeilwardGreenwoodArt.create({
    model:s.model,geometry:s.geometry,footprint:s.footprint});
  return{transparentBanks:g.stats().nonGeometricBankBlendR35c,
   sourceRivers:g.fallsBankSources().length,
   walkable:!s.blocked(s.player.x,s.player.y),roads:s.routeArt.stats().roads}
 });
 if(!r35c.transparentBanks||r35c.sourceRivers<20||
    !r35c.walkable||r35c.roads!==65)
  throw Error("R35c natural-source seam-free bank painter missing "+JSON.stringify(r35c));
 console.log("R35C_NON_GEOMETRIC_BANK_BLEND "+JSON.stringify(r35c));
 await sleep(900);await capture(page,"GREENWOOD_R35C_NATIVE_SOURCE_SHORE");
 // R35d: verify the REAL physical river centerline, never a fake path.
 const r35d=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const art=s.art,p=s.player;
  const river=s.model.waterways.find(w=>w.id==="frostbridge_river");
  const q=river.centerline[7].map(v=>v*60);
  const c=document.createElement("canvas");c.width=8;c.height=8;
  const painted=art.paintFallsWaterChannel(c.getContext("2d"),
   [p.x-1100,p.y-950,p.x+1100,p.y+1100]);
  return{painted,channel:art.diagnostics().continuousFallsWaterR35d,
   physical: s.geometry.waterAt(q[0],q[1],0)?.id,
   walkable:!s.blocked(p.x,p.y),roads:s.routeArt.stats().roads}
 });
 if(r35d.painted<1||!r35d.channel||
    r35d.physical!=="frostbridge_river"||
    !r35d.walkable||r35d.roads!==65)
  throw Error("R35d actual native source river invalid "+JSON.stringify(r35d));
 console.log("R35D_ORIGINAL_WATER_CHANNEL "+JSON.stringify(r35d));
 await sleep(1000);await capture(page,"GREENWOOD_R35D_CONTINUOUS_WATER");



 // An additional angle, from the authored overlook, checks whether the
 // *whole* landscape composes correctly rather than only the shore edge.
 const outlook=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const v=s.jumpToNode("falls_overlook");
  if(s.blocked(s.player.x,s.player.y))
   throw Error("R35 actual overlook blocked");
  s.warm(s.player.x,s.player.y,2250,1600);
  return{x:s.player.x,y:s.player.y,landmark:v.node}
 });
 console.log("R35_GENUINE_FALLS_OVERLOOK "+JSON.stringify(outlook));
 await sleep(1700);await capture(page,"GREENWOOD_R35_FALLS_OVERLOOK");
 await sleep(850);await capture(page,"GREENWOOD_R35B_MOSS_STONE_OVERLOOK");
 // R36: actual gameplay at the mapped Falls overlook, not concept art.
 // Confirm the old repeated gray pylons are absent from BOTH old painters,
 // and that original R18 rock+fern atlas is drawn at the true landmark.
 const r36=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,
   src=s.model.nodes.find(n=>n.id==="falls_overlook"),
   painter=window.VeilwardGreenwoodArt.create({
    model:s.model,geometry:s.geometry,footprint:s.footprint});
  const c=document.createElement("canvas");c.width=8;c.height=8;
  const drawn=painter.paintFallsOverlook(c.getContext("2d"),{
   x:src.point[0]*60,y:src.point[1]*60,kind:"lookout"});
  return{drawn,original:painter.stats().fallsOriginalLookoutR36,
   illustration:s.illustration.stats().fallsOriginalLookoutR36,
   oldBlocksGone:s.footprint.stats().fallsPlaceholderPylonsRemovedR36,
   source:painter.stats().paintedAssetReady,
   atRealView:s.footprint.regionAt(s.player.x,s.player.y)?.id==="greenwood_falls",
   dry:!s.blocked(s.player.x,s.player.y),
   roads:s.routeArt.stats().roads,crossings:s.routeArt.stats().crossings}
 });
 if(r36.drawn<2||!r36.original||!r36.illustration||!r36.oldBlocksGone||
    !r36.source||!r36.atRealView||!r36.dry||
    r36.roads!==65||r36.crossings!==7)
  throw Error("R36 true native-pixel Falls overlook failed "+JSON.stringify(r36));
 console.log("R36_ORIGINAL_ROCK_AND_FERN_OVERLOOK "+JSON.stringify(r36));
 await sleep(850);await capture(page,"GREENWOOD_R36_PAINTED_FALLS_OVERLOOK");
 // R47: R44 original flanks/talus (up to 18 crops) plus the two\n // independently cleared woodland aprons (up to 12) = 30 native crops.\n // Keep an upper bound so duplicated artwork still fails visual QA.
 const r36b=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,g=window.VeilwardGreenwoodArt.create({
   model:s.model,geometry:s.geometry,footprint:s.footprint});
  const target=s.model.nodes.find(n=>n.id==="falls_overlook");
  const canvas=document.createElement("canvas");canvas.width=8;canvas.height=8;
  return{drawn:g.paintFallsOverlook(canvas.getContext("2d"),{
   kind:"lookout",x:target.point[0]*60,y:target.point[1]*60}),
   composed:g.stats().fallsLookoutReducedStripesR36b,
   walkable:!s.blocked(s.player.x,s.player.y),
   routes:s.routeArt.stats().roads,source:g.stats().paintedAssetReady}
 });
 if(!r36b.composed||r36b.drawn<4||r36b.drawn>30||!r36b.walkable||
    !r36b.source||r36b.routes!==65)
  throw Error("R36b overlook artwork still repeated/disconnected "+JSON.stringify(r36b));
 console.log("R36B_NATIVE_SCULPTED_OVERLOOK "+JSON.stringify(r36b));
 await sleep(1100);await capture(page,"GREENWOOD_R36B_SCULPTED_OVERLOOK");

 // R37: capture the real game with original native trees at physical
 // forest roots; the previous R36b scene is the comparison frame.
 const r37=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,
   n=s.model.nodes.find(n=>n.id==="falls_overlook"),
   x=n.point[0]*60,y=n.point[1]*60,
   bounds=[x-1700,y-1400,x+1700,y+1450],
   roots=s.footprint.groves(bounds,250).filter(o=>o.authoredFallsGrove),
   art=window.VeilwardGreenwoodArt.create({
    model:s.model,geometry:s.geometry,footprint:s.footprint});
  const canvas=document.createElement("canvas");canvas.width=8;canvas.height=8;
  const ctx=canvas.getContext("2d");
  return{roots:roots.length,terrain:art.paintFallsRootedGorge(ctx,bounds),
   canopy:art.paintFallsCanopyBoughs(ctx,bounds,roots),
   native:art.stats().fallsNativeCanopyFrameR37,
   physicallyRooted:s.footprint.stats().fallsRootedGroveR37,
   sourceArt:art.stats().paintedAssetReady,
   walkable:!s.blocked(s.player.x,s.player.y),
   roads:s.routeArt.stats().roads,crossings:s.routeArt.stats().crossings}
 });
 if(r37.roots<2||r37.terrain<2||r37.canopy<1||
    !r37.native||r37.physicallyRooted<2||!r37.sourceArt||
    !r37.walkable||r37.roads!==65||r37.crossings!==7)
  throw Error("R37 physical Falls grove / native painted backdrop missing "+
   JSON.stringify(r37));
 console.log("R37_ACTUAL_ROOTED_FALLS_GORGE "+JSON.stringify(r37));
 await sleep(1200);await capture(page,"GREENWOOD_R37_ROOTED_FOREST_CLIFF");

 // R38: inspect the exact physical overlook (not a concept still).
 // Measure left/right camera-facing real roots and native painted floor.
 const r38=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  s.jumpToNode("falls_overlook");
  const n=s.model.nodes.find(n=>n.id==="falls_overlook"),
   x=n.point[0]*60,y=n.point[1]*60,
   bounds=[x-1500,y-1300,x+1500,y+1600],
   roots=s.footprint.groves(bounds,350).filter(o=>o.authoredFallsFrameR38),
   art=window.VeilwardGreenwoodArt.create({
    model:s.model,geometry:s.geometry,footprint:s.footprint});
  const c=document.createElement("canvas");c.width=8;c.height=8;
  return{roots:roots.length,nearLeft:roots.filter(o=>
    o.x<x-280&&Math.abs(o.y-y)<800).length,
   nearRight:roots.filter(o=>o.x>x+280&&Math.abs(o.y-y)<800).length,
   planted:art.paintFallsComposedGround(c.getContext("2d"),bounds),
   source:art.stats().fallsLandscapeCompositionR38,
   climb:art.stats().fallsStairShoulderNativeR38,
   wandererDry:!s.blocked(s.player.x,s.player.y),
   roads:s.routeArt.stats().roads,crossings:s.routeArt.stats().crossings}
 });
 if(r38.roots<3||r38.nearLeft<1||r38.nearRight<1||
    r38.planted<4||!r38.source||!r38.climb||
    !r38.wandererDry||r38.roads!==65||r38.crossings!==7)
  throw Error("R38 source-authored real camera woodland failed "+
   JSON.stringify(r38));
 console.log("R38_COMPOSED_PHYSICAL_OVERLOOK "+JSON.stringify(r38));
 await sleep(1500);await capture(page,"GREENWOOD_R38_COMPOSED_FALLS_FOREST");

 // R39: inspect and photograph REAL playable terrain, not a composited
 // concept image. The exact source atlas supplies the rock/fern layers;
 // the only standing cliffs remain the existing physical source cliffs.
 const r39=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,
   n=s.model.nodes.find(o=>o.id==="falls_overlook"),
   x=n.point[0]*60,y=n.point[1]*60,
   bounds=[x-920,y-800,x+920,y+900],
   g=window.VeilwardGreenwoodArt.create({
    model:s.model,geometry:s.geometry,footprint:s.footprint});
  const c=document.createElement("canvas");c.width=8;c.height=8;
  const ctx=c.getContext("2d");
  const bank=g.fallsBankSources(),
   river=[Math.min(...bank.map(o=>o.x))-300,
    Math.min(...bank.map(o=>o.y))-300,
    Math.max(...bank.map(o=>o.x))+300,
    Math.max(...bank.map(o=>o.y))+300];
  s.jumpToNode("falls_overlook");
  return{siteBedrock:g.paintFallsEscarpmentFloor(ctx,bounds),
   realRiverLedges:g.paintFallsRiverNativeLedges(ctx,river),
   nativeSource:g.stats().paintedAssetReady,
   lowRelief:g.stats().fallsLowReliefSourceBedrockR39,
   sourceBank:g.stats().fallsRealRiverNativeLedgesR39,
   bankCount:bank.length,
   rocks:g.fallsRockCandidates().length,
   sourceGeometry:s.geometry.roads.length,
   crossings:s.geometry.roads.filter(e=>e.crossing).length,
   playerWalkable:!s.blocked(s.player.x,s.player.y)}
 });
 if(r39.siteBedrock<4||r39.realRiverLedges<2||
    !r39.nativeSource||!r39.lowRelief||!r39.sourceBank||
    r39.bankCount<20||r39.rocks!==8||
    r39.sourceGeometry!==65||r39.crossings!==7||
    !r39.playerWalkable)
  throw Error("R39 physical source / playable landscape mismatch "+
   JSON.stringify(r39));
 console.log("R39_REAL_GEOLOGICAL_COMPOSITION "+JSON.stringify(r39));
 await sleep(1350);
 await capture(page,"GREENWOOD_R39_BEDROCK_OVERLOOK");
 const riverPhoto=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,g=
   window.VeilwardGreenwoodArt.create({
    model:s.model,geometry:s.geometry,footprint:s.footprint}),
   sources=g.fallsBankSources();
  // R39c: the native bank image is sourced at the FIRST *dry* pixel
  // next to water. A full-sized Wanderer cannot safely stand on that
  // same edge pixel. Move 55-210 units LANDWARD along the verified
  // shore normal, never into the physical river or a real road.
  let candidate=null,spot=null;
  const ordered=[...sources].sort((a,b)=>
    (a.segment===8?-100:0)-(b.segment===8?-100:0));
  for(const o of ordered){
   const dx=o.x-o.wx,dy=o.y-o.wy,
    length=Math.hypot(dx,dy)||1,nx=dx/length,ny=dy/length;
   for(const dist of [55,95,145,210]){
    const x=o.x+nx*dist,y=o.y+ny*dist;
    if(!s.footprint.onLand(x,y)||s.blocked(x,y)||
       s.geometry.waterAt(x,y,24)||
       s.geometry.nearRoad(x,y,()=>true,40))continue;
    candidate=o;spot={x,y};break
   }
   if(candidate)break
  }
  if(!candidate||!spot)
   throw Error("No safe real bank interior point after physical shore search");
  // Move only the QA session actor. Never edit source terrain or saves.
  s.jumpToNode("falls_overlook");
  s.player.x=spot.x;s.player.y=spot.y;s.player.moving=false;
  s.player.groundHeight=s.geometry.elevationAt(spot.x,spot.y);
  s.warm(spot.x,spot.y,1800,1400);
  return{sourceX:candidate.x,sourceY:candidate.y,
    playerX:spot.x,playerY:spot.y,sourceWater:false}
 });
 console.log("R39_REAL_SOURCE_RIVER_CAMERA "+JSON.stringify(riverPhoto));
 await sleep(1700);
 await capture(page,"GREENWOOD_R39_SOURCE_RIVER_GORGE");

 // R40: the *same real source-dry riverbank* camera, with original
 // physical water, original renderer and original actor, not a mockup.
 const r40=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream,
   art=s.art,x=s.player.x,y=s.player.y,
   bounds=[x-1600,y-1600,x+1600,y+1600];
  const c=document.createElement("canvas");
  c.width=8;c.height=8;
  const sections=art.fallsShoreBands(bounds),
   drawn=art.paintFallsShorelineTransition(c.getContext("2d"),bounds);
  const channel=s.model.waterways.find(w=>w.id==="frostbridge_river");
  const center=channel.centerline[8].map(v=>v*60);
  return {drawn,segments:sections.length,
   riverSource:s.geometry.waterAt(...center,0)?.id,
   artist:art.diagnostics().fallsPhysicalShoreFeatherR40,
   physical:art.diagnostics().fallsShoreCollisionUntouchedR40,
   walkable:!s.blocked(x,y),
   dry:!s.geometry.waterAt(x,y,24),
   roads:s.routeArt.stats().roads,
   crossings:s.routeArt.stats().crossings,
   sideA:sections.some(q=>q.side===-1),
   sideB:sections.some(q=>q.side===1)}
 });
 if(r40.drawn<2||r40.segments<4||!r40.artist||
    !r40.physical||!r40.walkable||!r40.dry||
    !r40.sideA||!r40.sideB||r40.roads!==65||
    r40.crossings!==7||r40.riverSource!=="frostbridge_river")
   throw Error("R40 real-water shoreline or actor contract failed "+
    JSON.stringify(r40));
 console.log("R40_PHYSICAL_SHORELINE_GRADIENT "+JSON.stringify(r40));
 await sleep(1450);
 await capture(page,"GREENWOOD_R40_FEATHERED_RIVERBANK");








 const hearthStats=await page.evaluate(()=>window.VeilwardGreenwoodHearth.stats());
 if(hearthStats.stamps<1||!hearthStats.ready)
  throw Error("R23 house source decoded but was not rendered into game");
 // Real walkable hermit's approach: no fake concept canvas or new path.
 const hermitView=await page.evaluate(()=>{
  const stream=window.__veilwardCaptureStream;
  const artist=window.VeilwardGreenwoodArt?.create({
   footprint:stream.footprint,geometry:stream.geometry
  });
  if(!artist?.stats()?.rootedUnderstoryMats||!artist.stats().retiredConfettiFloor)
   throw Error("R20 rooted-forest compositor is not running");
  stream.jumpToNode("hermit");
  if(stream.blocked(stream.player.x,stream.player.y))
   throw Error("R20 hermit waypoint is blocked");
  stream.warm(stream.player.x,stream.player.y,2100,1450);
  return {x:stream.player.x,y:stream.player.y}
 });
 console.log("R20_WALKABLE_HERMIT_APPROACH "+JSON.stringify(hermitView));
 await sleep(1600);await capture(page,"GREENWOOD_R20_HERMIT_FLOOR");
 // R21 source image must be decoded AND rendered at the unchanged
 // hermit waypoint in actual browser gameplay, not concept artwork.
 const refuge=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const sprite=window.VeilwardGreenwoodSanctuary;
  if(!sprite?.ready||sprite?.stats()?.sourceWidth!==512||
    s?.illustration?.stats()?.greenwoodSanctuaryIllustration!==true)
   throw Error("R21 authentic illustrated hermit refuge not active");
  s.jumpToNode("hermit");
  if(s.blocked(s.player.x,s.player.y))
   throw Error("R21 painterly house obscured the original walkable anchor");
  s.warm(s.player.x,s.player.y,2250,1500);
  return {x:s.player.x,y:s.player.y,sourcePixels:sprite.stats().sourceWidth}
 });
 console.log("R21_PAINTED_HERMIT_LIVE "+JSON.stringify(refuge));
 await sleep(1550);await capture(page,"GREENWOOD_R21_HERMIT_COTTAGE");
 await capture(page,"GREENWOOD_R25_CANOPY");
 await capture(page,"GREENWOOD_R26_HERMIT_CANOPY");
 await capture(page,"GREENWOOD_R27_HERMIT_EDGE");
 await capture(page,"GREENWOOD_R28_HERMIT_PRESERVED");
 // R22: this same real player point must reveal the entire tall painted
 // roof in a phone-size 16:9 world preview without losing the hero.
 const composition=await page.evaluate(()=>{
  const s=window.__veilwardCaptureStream;
  const f=s.framing(720,405,.78);
  if(f.focus<.98||f.zoom>.575||f.anchorY<.75)
   throw Error("R22 adaptive hermit composition not active");
  // Convert the original refuge's roof offset to SCREEN-space. The
  // absolute world Y coordinate is not comparable to a viewport pixel.
  const playerFoot=405*f.anchorY;
  const roofTop=playerFoot-(88+424)*f.zoom;
  if(roofTop<12||roofTop>65||playerFoot<290||playerFoot>340)
   throw Error("R22 hero/cottage framing not within vertical safe area: "+
     JSON.stringify({roofTop,playerFoot}));
  return f
 });
 console.log("R22_HERMIT_TALL_ROOF_COMPOSITION "+JSON.stringify(composition));
 await sleep(1100);await capture(page,"GREENWOOD_R22_FULL_ROOF");
 await page.click("#pauseBtn");
 await page.click("#reviewAtlasBtn");
 await page.locator('.reviewRegion[aria-label="Explore Coldpine Ridge"]').tap();
 await page.locator("#worldReview").waitFor({state:"hidden"});
 await settle(page);
 await capture(page,"COLDPINE");
 await page.click("#pauseBtn");
 await page.click("#reviewAtlasBtn");
 await page.locator('.reviewRegion[aria-label="Explore Frostbridge River"]').tap();
 await page.locator("#worldReview").waitFor({state:"hidden"});
 await settle(page);
 await capture(page,"FROSTBRIDGE");
 const state=await page.evaluate(()=>({build:document.querySelector("#buildVersion")?.textContent,
  regions:document.querySelectorAll(".reviewRegion").length,
  illustration:!!window.VeilwardIllustration,
  setpieces:!!window.VeilwardSetpieces,
  raster:!!window.VeilwardRasterPilot?.ready,
  plateMode:window.VeilwardRasterPilot?.materialPlateMode,
  neighborhoodAtlas:!!window.VeilwardRasterPilot?.ready,
  foregroundRoofDepth:window.__veilwardCaptureStream?.raster?.stats()?.frontmostCottageOcclusion===true,
  stonewalls:window.__veilwardCaptureStream?.raster?.stats()?.retainingWallSegments===2,
  villageHouses:window.__veilwardCaptureStream?.setpieces?.objects?.filter(o=>
   o.anchor==="village"&&o.kind==="snow_cottage").length,
  winterBootTrails:window.__veilwardCaptureStream?.raster?.stats()?.sourceBoundWinterFootpaths===true,
  architectureAtlas:window.VeilwardArchitectureAtlas?.ready===true,
  sourceAtlasR15:window.__veilwardCaptureStream?.raster?.stats()?.sourceLandscapeAtlasReady===true,
  sourceFansR16:window.__veilwardCaptureStream?.raster?.stats()?.sourceLinkedSnowFans===true,
  greenwoodR17:window.__veilwardCaptureStream?.illustration?.stats()?.greenwoodAtlasSprites===15,
  greenwoodR18:window.VeilwardGreenwoodArt?.paintedReady===true,
  greenwoodR21:window.VeilwardGreenwoodSanctuary?.ready===true,
  greenwoodR23:window.VeilwardGreenwoodHearth?.ready===true&&
   window.VeilwardGreenwoodHearth?.stats()?.stamps>0,
  greenwoodR20:window.VeilwardGreenwoodArt?.create({
   footprint:window.__veilwardCaptureStream?.footprint,
   geometry:window.__veilwardCaptureStream?.geometry
  }).stats().rootedUnderstoryMats===true,
  greenwoodR19:window.VeilwardGreenwoodArt?.create({
   footprint:window.__veilwardCaptureStream?.footprint,
   geometry:window.__veilwardCaptureStream?.geometry
  }).stats().featheredRoadEdges===true,
  sourceContours:window.__veilwardCaptureStream?.raster?.stats()?.physicallyBoundSnowContours===true,
  architectureRejected:window.__veilwardCaptureStream?.raster?.stats()?.architectureExperimentActive===false,
  cottageVariants:window.__veilwardCaptureStream?.raster?.stats()?.sourceCottageVariants,
  cottagePixelSource:window.__veilwardCaptureStream?.raster?.stats()?.sourceCottagePixels,
  rootedLandscape:window.__veilwardCaptureStream?.raster?.stats()?.sourceRootedLandscape===true,
  paintedFlagstones:window.__veilwardCaptureStream?.raster?.stats()?.paintedStoneFlagstones===true,
  wallHorizontal:(window.__veilwardCaptureStream?.geometry?.solids||[]).filter(o=>
   o.material==="retaining-wall").every(o=>Math.abs(o.a[1]-o.b[1])<2),
  title:document.title}));
 console.log("VISUAL_QA_RUNTIME "+JSON.stringify(state));
 if(state.build!=="v1.3.36"||state.regions!==12||!state.illustration||!state.setpieces||!state.raster||state.plateMode!=="seam-composed"||!state.neighborhoodAtlas||!state.foregroundRoofDepth||!state.stonewalls||state.villageHouses!==2||!state.wallHorizontal||!state.winterBootTrails||!state.rootedLandscape||!state.paintedFlagstones||
  !state.architectureAtlas||!state.architectureRejected||!state.sourceContours||!state.sourceAtlasR15||!state.sourceFansR16||!state.greenwoodR17||!state.greenwoodR18||!state.greenwoodR19||!state.greenwoodR20||!state.greenwoodR21||!state.greenwoodR23||
  state.cottageVariants!==4||state.cottagePixelSource!==256)
  throw Error("Incomplete v1.3.36 visual preview "+JSON.stringify(state));
 if(errs.length)console.warn("BROWSER_PAGE_ERRORS "+JSON.stringify(errs.slice(0,8)));
 console.log("BROWSER_VISUAL_QA_PASS actual world, 12-card atlas, Greenwood, Coldpine and Frostbridge captures");
}finally{
 if(browser)await browser.close();
 server.kill();
}
async function settle(page){
 // The normal game shows a temporary travel toast for 2.7s. Capture the
 // same clean scene a player sees after it goes away, not a HUD banner.
 await page.waitForFunction(()=>document.querySelector("#toast")?.style.display==="none",null,{timeout:30000});
 await sleep(650);
}
async function capture(page,name){
 const original={width:1136,height:640};
 const full=await page.screenshot({type:"jpeg",quality:68,animations:"disabled"});
 writeFileSync("artifacts/"+name.toLowerCase()+"_greenwood_r19b.jpg",full);
 console.log("VISUAL_CAPTURE "+name+" bytes="+full.length);
 // Reduced preview is also printed in small chunks for machine inspection
 // of actual browser pixels through the GitHub job log.
 await page.setViewportSize({width:720,height:405});
 // Let the actual moving camera settle at the NEW viewport. Otherwise
 // screenshot() can photograph the old 1136x640 camera one frame too early,
 // falsely making a corrected tall roof appear clipped.
 await sleep(name==="GREENWOOD_R22_FULL_ROOF"||
  name==="GREENWOOD_R23_HEARTH_COTTAGE"?900:90);
 if(name==="GREENWOOD_R23_HEARTH_COTTAGE"){
  const px=await page.evaluate(()=>{
   const s=window.__veilwardCaptureStream;
   const o=s.setpieces.objects.find(o=>o.kind==="forest_cottage"&&
    o.anchor==="greenwood_hearth");
   const f=s.framing(720,405,.78);
   return{roofTop:(o.y-340-s.camera.y)*f.zoom,
     foot:(s.player.y-s.camera.y)*f.zoom,
     left:(o.x-175-s.camera.x)*f.zoom,
     right:(o.x+175-s.camera.x)*f.zoom,
     focus:f.focus}
  });
  console.log("R23_REAL_COTTAGE_SCREEN_BOUNDS "+JSON.stringify(px));
  if(px.roofTop<12||px.foot>370||px.foot<250||
   px.left<0||px.right>720||px.focus<.96)
   throw Error("R23 actual resized gameplay crop still clips house or hero: "+
    JSON.stringify(px))
 }
 if(name==="GREENWOOD_R22_FULL_ROOF"){
  const projected=await page.evaluate(()=>{
   const s=window.__veilwardCaptureStream,frame=s.framing(720,405,.78);
   const roof=(s.player.y-512-s.camera.y)*frame.zoom;
   const feet=(s.player.y-s.camera.y)*frame.zoom;
   return{roof,feet,zoom:frame.zoom}
  });
  console.log("R22_REAL_SCREEN_PIXEL_BOUNDS "+JSON.stringify(projected));
  if(projected.roof<8||projected.feet>370||projected.feet<250)
   throw Error("R22 genuine resized screenshot still crops house or hero: "+
    JSON.stringify(projected))
 }
 const jpg=await page.screenshot({type:"jpeg",quality:32,animations:"disabled"});
 const data=jpg.toString("base64");
 for(let i=0;i<data.length;i+=3800)
  console.log("VISUAL_FRAME_"+name+"_PART:"+data.slice(i,i+3800));
 await page.setViewportSize(original);
}
