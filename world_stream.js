/* VEILWARD — Phase 6 real 12-region landmass, source scenery, unified blockers and routes.
 * Data-authored macro terrain preview. NOT approved final terrain art or collision.
 * The stable v1.2.6 adventure stays intact; this module owns only its optional
 * streaming preview and is never allowed to mutate the legacy local save.
 */
(function(){
"use strict";
const VERSION="1.3.32",TAU=Math.PI*2;
const TERRAIN_PREFETCH_DISTANCE=420;
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function hash(x,y,s=0){let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function rgb(hex){return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]}
function tint(color,n){return "rgb("+color.map(v=>Math.round(clamp(v+n,0,255))).join(",")+")"}
const BIOMES={
 "alpine-village":"#a4afbd","alpine-stone":"#b4bbcb","alpine-evergreen":"#839c9c",
 "glacial-water":"#80a7b5","snowmelt":"#a6afa0","temperate-forest":"#688d6d",
 "waterfall-forest":"#79a6a0","lake-wetland":"#7e9990","meadow":"#a0a473",
 "historic-road":"#9f977c","canyon":"#8f7c83","arcane-highland":"#a69eb3"
};
const BIOMECOLORS=Object.fromEntries(Object.entries(BIOMES).map(([k,v])=>[k,rgb(v)]));
function pointInside(p,poly){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if(((a[1]>p[1])!==(b[1]>p[1]))&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }return inside;
}
function segDist(x,y,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy;
 const t=d?clamp(((x-a[0])*dx+(y-a[1])*dy)/d,0,1):0;
 return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)
}
function lineDistance(point,points){let min=Infinity;for(let i=1;i<points.length;i++)min=Math.min(min,segDist(point[0],point[1],points[i-1],points[i]));return min}
function nearestRegion(model,x,y){
 let best=null,d=Infinity;
 for(const r of model.regions){
  const q=Math.hypot(x-r.center[0],y-r.center[1]);
  if(q<d){d=q;best=r}
 }
 return best;
}
function colorAt(model,wx,wy){
 const unit=model.worldDesign.worldUnitScale,x=wx/unit,y=wy/unit;
 const entries=model.regions.map(r=>({r,d:Math.hypot(x-r.center[0],y-r.center[1])})).sort((a,b)=>a.d-b.d).slice(0,3);
 let sum=0,out=[0,0,0];
 for(const e of entries){const w=1/Math.pow(28+e.d,1.6),col=BIOMECOLORS[e.r.biome]||[126,145,139];sum+=w;for(let i=0;i<3;i++)out[i]+=col[i]*w}
 return out.map(v=>Math.round(v/sum))
}
function validate(model){
 if(!model||model.schema!=="veilward.world-blueprint.v1")throw Error("Unsupported outdoor geography");
 const {worldBounds,worldUnitScale,chunkPlan}=model.worldDesign;
 if(!worldBounds||!worldUnitScale||!chunkPlan||worldBounds.length!==2||model.nodes.length<40||model.edges.length<60)throw Error("Overworld blueprint incomplete");
 if(chunkPlan.totalPlannedCells!==chunkPlan.columns*chunkPlan.rows)throw Error("Outdoor chunk grid invalid");
 return model
}
function create(model,options={}){
 validate(model);
 const unit=model.worldDesign.worldUnitScale,size=model.worldDesign.chunkPlan.worldUnits;
 const columns=model.worldDesign.chunkPlan.columns,rows=model.worldDesign.chunkPlan.rows;
 const width=size*columns,height=size*rows;
 const resolution=options.tileResolution||375,maxTiles=options.maxTiles||18;
 const factory=options.canvasFactory||(()=>document.createElement("canvas"));
 const geometry=options.geometry&&window.VeilwardGeometry?
   window.VeilwardGeometry.create(model,options.geometry):null;
 const climate=window.VeilwardClimate?window.VeilwardClimate.create(model):null;
 const footprint=options.footprint&&geometry&&window.VeilwardFootprint?
   window.VeilwardFootprint.create(model,geometry,options.footprint,{climate}):null;
 const composedGround=!options.terrainArt&&window.VeilwardTerrainArt?.sceneGroundReady===true;
 const hollowreach=!options.terrainArt?window.VeilwardHollowreachArt?.create(geometry,footprint):null;
 const woodland=!options.terrainArt?window.VeilwardWoodlandArt?.create(geometry,footprint):null;
 const raster=geometry&&footprint&&climate&&window.VeilwardRasterPilot?.ready?
   window.VeilwardRasterPilot.create(model,geometry,{
    footprint,climate,hollowreach,composedCourt:composedGround,experimentalArchitecture:options.experimentalArchitecture===true
   }):null;
 const routeArt=geometry&&window.VeilwardRoutes?
   window.VeilwardRoutes.create(model,geometry,{climate,raster,hollowreach,woodland,composedCourt:composedGround}):null;
 const setpieces=geometry&&footprint&&climate&&window.VeilwardSetpieces?
   window.VeilwardSetpieces.create(model,geometry,{footprint,climate,raster}):null;
 const forestLight=composedGround&&geometry&&woodland?.routeFloorReady?
   window.VeilwardForestLight?.create(geometry,routeArt):null;
 const illustration=geometry&&footprint&&climate&&window.VeilwardIllustration?
   window.VeilwardIllustration.create(model,geometry,{footprint,climate,setpieces,raster,forestLight,
    composedLookout:composedGround}):null;
 const art=options.terrainArt||(geometry&&window.VeilwardTerrainArt?
   window.VeilwardTerrainArt.create(model,geometry,{canvasFactory:factory,footprint,climate,routeArt,illustration,setpieces,raster,hollowreach,woodland,
    onGroundReady:markGroundChanged}):null);
 const points=Object.fromEntries(model.nodes.map(n=>[n.id,n]));
 const thawShelter=setpieces?.objects?.find(o=>o.anchor==="thaw_camp"&&o.kind==="canvas_tent");
 const coldpineLodge=setpieces?.objects?.find(o=>o.anchor==="colp_lodge"&&o.kind==="snow_cottage");
 const cottages=setpieces?.objects?.filter(o=>o.kind==="snow_cottage"&&(o.anchor==="village"||o.anchor==="joren"))??[];
 const villageFrames=cottages.map(o=>["hollowreach_cottage_"+o.seed,raster?.hollowreachCottageFrame?.(o),405,285]);
 const southHome=villageFrames.find(([id])=>id==="hollowreach_cottage_13")?.[1];
 const landmarkFrames=[
  ["oldroad_tower",raster?.watchtowerFrame,820,550],
  ["northwatch_plaza",raster?.memorialFrame,780,560],
  ["thaw_camp_shelter",thawShelter&&raster?.thawCampFrame?.(thawShelter),450,295],
  ["coldpine_lodge_shelter",coldpineLodge&&raster?.coldpineLodgeFrame?.(coldpineLodge),495,335],
  ["smuggler_cave",raster?.caveFrame,575,325],
  ...(raster?.worldscarStoneFrames??[]).map(([id,frame])=>[id,frame,frame.height>420?640:420,frame.height>420?460:265]),
  ...villageFrames
 ].filter(([,frame])=>frame);
 const edges=model.edges.map(e=>({
  ...e,polyline:[points[e.from].point,...(e.via||[]),points[e.to].point]
   .map(([x,y])=>[x*unit,y*unit])
 }));
 const water=model.waterways.map(w=>({...w,
  line:(w.centerline||[]).map(([x,y])=>[x*unit,y*unit]),
  polygon:(w.closedPolygon||[]).map(([x,y])=>[x*unit,y*unit]),
  island:(w.islandPolygon||[]).map(([x,y])=>[x*unit,y*unit])
 }));
 const start=points.village.point;
 const player={x:start[0]*unit,y:start[1]*unit,facing:{x:0,y:1},step:0,moving:false};
 const camera={x:0,y:0};let cameraReady=false;
 // R22: physically grounded landscape framing near the tall hermit's
 // painted refuge. Only *small landscape* viewports need more vertical room:
 // keep player and roof in one image without zooming the entire world out.
 function framing(screenW,screenH,baseZoom=.78){
  const view=terrainFraming(screenW,screenH,baseZoom);
  if(!southHome||screenW<screenH*1.25||screenH<220)return view;
  const distance=Math.hypot(player.x-points.village.point[0]*unit,player.y-points.village.point[1]*unit);
  const t=clamp((182-distance)/140,0,1),courtFocus=t*t*(3-2*t);
  if(!courtFocus)return view;
  const arrivalZoom=Math.min(baseZoom,Math.max(.56,screenH*.66/390));
  const zoom=view.zoom+(arrivalZoom-view.zoom)*courtFocus;
  const lowerFoot=(southHome.footY-player.y)*zoom;
  const arrivalAnchor=clamp((screenH-36-lowerFoot)/screenH,.412,.49);
  const centerX=view.centerX??player.x;
  const arrivalCenter=player.x+(southHome.x-player.x)*.42;
  return {...view,zoom,anchorY:view.anchorY+(arrivalAnchor-view.anchorY)*courtFocus,
   centerX:centerX+(arrivalCenter-centerX)*courtFocus}
 }
 function terrainFraming(screenW,screenH,baseZoom){
  const hub=points.hermit;
  // Landscape-only framing: actor and painted roofs share the same camera.
  if(!hub||screenW<screenH*1.25||screenH<220)return{zoom:baseZoom,anchorY:.52,focus:0};
  // R23 source-anchored *second* cottage is an existing physical setpiece.
  // Do not alter the camera at the Greenwich crossroads: it is over 400
  // world units away from the house, so regular travel scale remains intact.
  const hearth=setpieces?.objects?.find(o=>
   o.anchor==="greenwood_hearth"&&o.kind==="forest_cottage");
  if(hearth){
   const distance=Math.hypot(player.x-hearth.x,player.y-hearth.y);
   const t=clamp((420-distance)/240,0,1);
   const focus=t*t*(3-2*t);
   if(focus>0){
    const safeZoom=Math.min(baseZoom,Math.max(.43,screenH*.72/445));
    return{zoom:baseZoom+(safeZoom-baseZoom)*focus,
      anchorY:.52+.27*focus,focus,landmark:"greenwood_hearth"}
   }
  }
  // R31: the compact Hearth landscape was cropping the REAL southern
  // source-rooted forest, making the junction look like an empty field.
  // Reframe, not repaint or create imaginary trunks. Preserve the R23
  // cottage close-up above, and the Hermit framing below.
  const glade=points.greenwood_hearth;
  if(glade&&screenW<=960&&screenH<=560){
   const cx=glade.point[0]*unit,cy=glade.point[1]*unit;
   const dist=Math.hypot(player.x-cx,player.y-cy);
   const t=clamp((840-dist)/620,0,1),focus=t*t*(3-2*t);
   if(focus>.001){
    return {zoom:Math.max(.68,baseZoom-.08*focus),
     anchorY:.52-.10*focus,focus,forestFraming:true,
     landmark:"greenwood_forest_edge"}
   }
  }
  for(const [landmark,frame,radius,range] of landmarkFrames){
   const frontage=player.y-frame.footY;
   if(!frame.fitFromPlayer&&frontage<-70)continue;
   const distance=Math.hypot(player.x-frame.x,player.y-(frame.footY+92));
   const t=clamp((radius-distance)/range,0,1);
   const front=frame.fitFromPlayer?clamp((frontage+215)/315,0,1):1;
   const focus=t*t*(3-2*t)*front*front*(3-2*front);
   if(focus>0){
    const clearance=frame.fitFromPlayer?Math.max(112,player.y-frame.footY):112;
    const maximumAnchor=frame.anchorMax??.91;
    const artHeightFraction=frame.fitFromPlayer&&frame.anchorMax!==undefined?maximumAnchor-(frame.topClearance??.07):.84;
    const safeZoom=Math.min(baseZoom,Math.max(frame.fitFromPlayer?.34:.39,screenH*artHeightFraction/(frame.foot+clearance)));
    const centerX=player.x+(frame.x-player.x)*focus*.65;
    return {zoom:baseZoom+(safeZoom-baseZoom)*focus,anchorY:.52+(frame.anchorMax===undefined?.39:maximumAnchor-.52)*focus,focus,centerX,landmark}
   }
  }
  const hx=hub.point[0]*unit,hy=hub.point[1]*unit;
  const distance=Math.hypot(player.x-hx,player.y-hy);
  const t=clamp((850-distance)/650,0,1);
  const focus=t*t*(3-2*t);
  const safeZoom=Math.min(baseZoom,Math.max(.43,screenH*.70/(88+424)));
  return {zoom:baseZoom+(safeZoom-baseZoom)*focus,
    anchorY:.52+.25*focus,focus}
 }
 if(geometry){
  const spawn=footprint?footprint.safePoint(player.x,player.y):geometry.safePoint(player.x,player.y);
  player.x=spawn.x;player.y=spawn.y;
  player.groundHeight=geometry.elevationAt(player.x,player.y);
 }
 const cache=new Map(),dirtyGround=new Set();let renderSerial=0,tilesBuilt=0,peakCache=0,visibleTiles=0,previewTime=0,partialTile=null;
 const chunkId=(col,row)=>col+":"+row;
 const bounds=(col,row)=>[col*size,row*size,(col+1)*size,(row+1)*size];
 function segmentTouchesBox(points,x0,y0,x1,y1,pad=0){
  return points.some(p=>p[0]>=x0-pad&&p[0]<=x1+pad&&p[1]>=y0-pad&&p[1]<=y1+pad)||
    points.some((p,i)=>i&&Math.max(Math.min(p[0],points[i-1][0]),x0-pad)<=Math.min(Math.max(p[0],points[i-1][0]),x1+pad)&&
     Math.max(Math.min(p[1],points[i-1][1]),y0-pad)<=Math.min(Math.max(p[1],points[i-1][1]),y1+pad));
 }
 function drawPolyline(ctx,points,outer,inner,strokeWidth){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.lineWidth=strokeWidth+outer;ctx.lineJoin="round";ctx.lineCap="round";ctx.strokeStyle=inner;ctx.stroke()
 }
 function buildTile(col,row){
  const c=factory();c.width=resolution;c.height=resolution;
  const ctx=c.getContext("2d",{alpha:false});
  if(!ctx)throw Error("Canvas unavailable for streamed outdoor chunk");
  const x0=col*size,y0=row*size;
  if(art){
   ctx.dynamicGreenwoodTrees=!!illustration?.drawDynamicForest;
   art.paintChunk(ctx,[x0,y0,x0+size,y0+size],resolution);
   delete ctx.dynamicGreenwoodTrees;
   tilesBuilt++;return c
  }
  // Sampling on the GLOBAL world grid makes textures meet at chunk edges.
  // This is intentionally data-driven preview terrain, not approved final art.
  const step=30,px=resolution*step/size;
  for(let j=0;j<resolution/px;j++)for(let i=0;i<resolution/px;i++){
   const x=x0+i*step,y=y0+j*step,c0=colorAt(model,x+step*.5,y+step*.5);
   const grain=hash(Math.floor(x/step),Math.floor(y/step),13);
   const n=Math.round((grain-.5)*24);
   ctx.fillStyle=tint(c0,n);
   ctx.fillRect(Math.floor(i*px),Math.floor(j*px),Math.ceil(px)+1,Math.ceil(px)+1);
  }
  ctx.save();ctx.scale(resolution/size,resolution/size);ctx.translate(-x0,-y0);
  const x1=x0+size,y1=y0+size;
  if(geometry)geometry.drawFloor(ctx,[x0,y0,x1,y1]);
  for(const w of water){
   if(w.polygon.length){
    const nearby=w.polygon.some(p=>p[0]>=x0-150&&p[0]<=x1+150&&p[1]>=y0-150&&p[1]<=y1+150);
    if(nearby||pointInside([x0+size/2,y0+size/2],w.polygon)){
     ctx.beginPath();w.polygon.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));
     ctx.closePath();ctx.fillStyle="#365f83";ctx.fill();ctx.lineWidth=55;ctx.strokeStyle="#7897a9";ctx.stroke();
     ctx.beginPath();w.island.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();
     ctx.fillStyle="#8ba483";ctx.fill();ctx.lineWidth=25;ctx.strokeStyle="#c0bd9b";ctx.stroke()
    }
   }else if(w.line.length&&segmentTouchesBox(w.line,x0,y0,x1,y1,1050)){
    drawPolyline(ctx,w.line,170,w.id==="smugglers_chasm"?"#34303b":"#355d76",w.id==="smugglers_chasm"?600:560);
    drawPolyline(ctx,w.line,0,w.id==="smugglers_chasm"?"#171e29":"#5c8ea5",w.id==="smugglers_chasm"?320:360)
   }
  }
  for(const e of edges){
   if(!segmentTouchesBox(e.polyline,x0,y0,x1,y1,210))continue;
   const bridge=!!e.crossing,road=e.kind.includes("road");
   const width=bridge?170:road?156:112;
   drawPolyline(ctx,e.polyline,45,bridge?"#362e30":"#4c534a",width);
   drawPolyline(ctx,e.polyline,0,bridge?"#bca780":road?"#a5a08c":"#8d9881",width-25);
   if(bridge){
    ctx.setLineDash([18,25]);drawPolyline(ctx,e.polyline,0,"rgba(41,46,45,.45)",5);ctx.setLineDash([])
   }
  }
  if(geometry)geometry.drawSolids(ctx,[x0,y0,x1,y1]);
  // Small deterministic ground clusters; no human NPC/collectible art is faked.
  for(let i=0;i<30;i++){
   const gx=x0+hash(col,row,i+31)*size,gy=y0+hash(col+8,row+19,i+50)*size;
   ctx.fillStyle=hash(col,row,i)>.5?"rgba(25,48,35,.13)":"rgba(233,230,208,.19)";
   ctx.fillRect(Math.floor(gx),Math.floor(gy),17+hash(i,col,2)*28,5+hash(i,row,3)*12)
  }
  ctx.restore();tilesBuilt++;
  return c
 }
 function trim(visible,limit=maxTiles){
  if(cache.size<=limit)return;
  const keep=new Set(visible.map(t=>chunkId(t.col,t.row)));
  for(const [key] of cache){if(cache.size<=limit)break;if(!keep.has(key))discard(key)}
  while(cache.size>limit)discard(cache.keys().next().value)
 }
 function discard(key){cache.delete(key);dirtyGround.delete(key)}
 function cancelPartialTile(){
  if(!partialTile)return;
  partialTile.passes.return();
  partialTile=null
 }
 function clearCache(){
  cancelPartialTile();
  cache.clear();
  dirtyGround.clear()
 }
 function markGroundChanged([x,y,right,bottom]){
  for(const {key} of cells(x,y,right-x,bottom-y)){
   if(cache.has(key))dirtyGround.add(key);
   if(partialTile?.key===key)cancelPartialTile()
  }
 }
 function cells(x,y,w,h,padding=0,focusX=player.x,focusY=player.y){
  const col0=clamp(Math.floor((x-padding)/size),0,columns-1),col1=clamp(Math.floor((x+w+padding)/size),0,columns-1);
  const row0=clamp(Math.floor((y-padding)/size),0,rows-1),row1=clamp(Math.floor((y+h+padding)/size),0,rows-1);
  const out=[];
  for(let row=row0;row<=row1;row++)for(let col=col0;col<=col1;col++)out.push({col,row,key:chunkId(col,row)});
  return out.sort((a,b)=>Math.hypot((a.col+.5)*size-focusX,(a.row+.5)*size-focusY)-Math.hypot((b.col+.5)*size-focusX,(b.row+.5)*size-focusY))
 }
 function ensure(tile){
  if(cache.has(tile.key)&&!dirtyGround.has(tile.key)){const value=cache.get(tile.key);cache.delete(tile.key);cache.set(tile.key,value);return value}
  if(partialTile?.key===tile.key){
   while(!advancePartialTile(tile)){}
   return cache.get(tile.key)
  }
  const canvas=buildTile(tile.col,tile.row);
  discard(tile.key);
  cache.set(tile.key,canvas);
  return canvas
 }
 function advancePartialTile(tile){
  if(partialTile?.key!==tile.key){
   cancelPartialTile();
   const canvas=factory();canvas.width=resolution;canvas.height=resolution;
   const ctx=canvas.getContext("2d",{alpha:false});
   if(!ctx)throw Error("Canvas unavailable for streamed outdoor chunk");
   ctx.dynamicGreenwoodTrees=!!illustration?.drawDynamicForest;
   partialTile={key:tile.key,canvas,ctx,passes:art.paintChunkSteps(ctx,bounds(tile.col,tile.row),resolution)}
  }
  if(!partialTile.passes.next().done)return false;
  const {canvas,ctx}=partialTile;
  delete ctx.dynamicGreenwoodTrees;
  partialTile=null;
  tilesBuilt++;
  discard(tile.key);
  cache.set(tile.key,canvas);
  return true
 }
 function prepareGround(x,y,w=2400,h=1500){
  return art?.prepareGround?.([x-w*.5,y-h*.5,x+w*.5,y+h*.5])
 }
 function prepareNodeGround(id){
  const node=points[id];
  if(node)return prepareGround(node.point[0]*unit,node.point[1]*unit)
 }
 function warm(x,y,w=2100,h=1300){
  prepareGround(x,y,w+400,h+400);
  // Reserve room before drawing and keep the closest tiles when the warm
  // area exceeds the cache, including warm requests ahead of the player.
  const list=cells(x-w/2,y-h/2,w,h,200,x,y).slice(0,maxTiles);
  trim(list,maxTiles-list.filter(tile=>!cache.has(tile.key)).length);
  for(const tile of list)ensure(tile);
  peakCache=Math.max(peakCache,cache.size);
 }
 function sceneryBlocked(x,y){
  if(routeArt?.edgeGuard(x,y,10))return true;
  if(setpieces?.blocked(x,y,10,o=>raster?.handlesSetpiece(o)&&o.kind!=="snow_cottage"))return true;
  return !!footprint?.blocked(x,y,10)
 }
 function blocked(x,y){
  if(sceneryBlocked(x,y))return true;
  if(geometry)return geometry.blocked(x,y,10);
  if(x<60||x>width-60||y<60||y>height-60)return true;
  const pt=[x,y];
  for(const w of water){
   let inWater=false;
   if(w.polygon.length)inWater=pointInside(pt,w.polygon)&&!pointInside(pt,w.island);
   else if(w.line.length)inWater=lineDistance(pt,w.line)<(w.id==="smugglers_chasm"?160:180);
   if(!inWater)continue;
   const crossing=edges.some(e=>e.crossing&&e.waterway===w.id&&lineDistance(pt,e.polyline)<95);
   if(!crossing)return true;
  }
  return false
 }
 function tryStep(dx,dy){
  const x=player.x+dx,y=player.y+dy;
  if(geometry?sceneryBlocked(x,y)||!geometry.step(player.x,player.y,x,y,10):blocked(x,y))return false;
  player.x=x;player.y=y;return true
 }
 // Project only the requested motion along a real surface. A straight
 // push into a trunk stops. Neither rail nor root grants a speed boost.
 function advance(dx,dy){
  if(tryStep(dx,dy))return;
  const x=player.x+dx,y=player.y+dy,rail=routeArt?.railAt(x,y,10);
  let tx=0,ty=0;
  if(rail){
   tx=(rail.b[0]-rail.a[0])/rail.len;ty=(rail.b[1]-rail.a[1])/rail.len
  }else{
   const root=footprint?.solidAt(x,y,10)||geometry?.obstacle(x,y,10);
   if(root?.shape==="segment"){
    tx=root.b[0]-root.a[0];ty=root.b[1]-root.a[1]
   }else if(root&&(!root.shape||root.shape==="circle")){
    tx=(root.cy??root.y)-player.y;ty=player.x-(root.cx??root.x)
   }
  }
  const length=Math.hypot(tx,ty);
  if(length){
   tx/=length;ty/=length;
   const along=dx*tx+dy*ty;
   if(Math.abs(along)>.08*Math.hypot(dx,dy))tryStep(tx*along,ty*along);
   return
  }
  // Polygon corners and dry landings have no circular contact normal.
  if(dx&&dy){
   if(Math.abs(dx)>=Math.abs(dy))tryStep(dx,0)||tryStep(0,dy);
   else tryStep(0,dy)||tryStep(dx,0)
  }
 }
 let velocityX=0,velocityY=0;
 function move(dx,dy,dt){
  const m=Math.hypot(dx,dy),seconds=Math.max(0,dt);
  velocityX=velocityY=0;player.moving=false;previewTime+=seconds;
  if(!m||!seconds)return 0;
  const oldX=player.x,oldY=player.y,distance=165*seconds*Math.min(m,1);
  const segments=Math.ceil(distance/4),stride=distance/segments;
  const sx=dx/m*stride,sy=dy/m*stride;
  for(let i=0;i<segments;i++){
   const x=player.x,y=player.y;
   advance(sx,sy);
   if(player.x===x&&player.y===y)break
  }
  const dist=Math.hypot(player.x-oldX,player.y-oldY);
  if(dist>1e-6){
   velocityX=(player.x-oldX)/seconds;velocityY=(player.y-oldY)/seconds;
   player.moving=true;
   player.facing={x:(player.x-oldX)/dist,y:(player.y-oldY)/dist};
   player.step=(player.step+dist*TAU/68)%(TAU*100);
   if(geometry)player.groundHeight=geometry.elevationAt(player.x,player.y)
  }
  return dist
 }
 let lastViewW=1200,lastViewH=740;
 function render(ctx,screenW,screenH,zoom=.78,dt=.016){
  const viewW=screenW/zoom,viewH=screenH/zoom;
  // Keep the subject in place as the lens opens at a cottage or the
  // display rotates. Smooth the centre in world coordinates, not the corner.
  if(cameraReady){
   camera.x+=(lastViewW-viewW)*.5;
   camera.y+=(lastViewH-viewH)*.5
  }
  lastViewW=viewW;lastViewH=viewH;
  const scene=framing(screenW,screenH);
  const lead=player.moving ? .18*(1-(scene.focus||0)) : 0;
  const targetX=clamp((scene.centerX??player.x)+velocityX*lead-viewW*.5,0,Math.max(0,width-viewW));
  const targetY=clamp(player.y+velocityY*lead-viewH*scene.anchorY,
   0,Math.max(0,height-viewH));
  if(!cameraReady){camera.x=targetX;camera.y=targetY;cameraReady=true}
  const smooth=1-Math.exp(-Math.max(0,dt)*9);
  camera.x=clamp(camera.x+(targetX-camera.x)*smooth,0,Math.max(0,width-viewW));
  camera.y=clamp(camera.y+(targetY-camera.y)*smooth,0,Math.max(0,height-viewH));
  const groundMargin=size+TERRAIN_PREFETCH_DISTANCE;
  prepareGround(camera.x+viewW*.5,camera.y+viewH*.5,viewW+2*groundMargin,viewH+2*groundMargin);
  const visible=cells(camera.x,camera.y,viewW,viewH,0);
  const visibleKeys=new Set(visible.map(t=>t.key));
  const cacheLimit=Math.max(maxTiles,visible.length);
  const prefetchSlots=cacheLimit-visible.length;
  // Warm upcoming edges about 2.5 seconds before they enter the camera
  // at walking speed, without painting a whole ring outside the view.
  const nearby=prefetchSlots?cells(camera.x,camera.y,viewW,viewH,TERRAIN_PREFETCH_DISTANCE)
   .filter(t=>!visibleKeys.has(t.key)).slice(0,prefetchSlots):[];
  // Paint every visible square immediately. Missing tiles get a *colored*
  // fallback rather than black; nearby tiles stream within a bounded budget.
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.scale(zoom,zoom);ctx.translate(-Math.floor(camera.x),-Math.floor(camera.y));
  const missing=[],stale=[];
  for(const t of visible){
   const key=chunkId(t.col,t.row);
   const px=t.col*size,py=t.row*size;
   const tile=cache.get(key);
   if(tile){
    ctx.drawImage(tile,px,py,size,size);
    if(dirtyGround.has(key))stale.push(t)
   }
   else{ctx.fillStyle=tint(colorAt(model,px+size*.5,py+size*.5),0);ctx.fillRect(px,py,size,size);missing.push(t)}
  }
  if(illustration?.drawDynamicForest)
   illustration.drawDynamicForest(ctx,
    [camera.x,camera.y,camera.x+viewW,camera.y+viewH],player,"back");
  ctx.restore();
  // Fill gaps first. Spread offscreen prefetch over successive frames.
  // Keep the previous tiles on screen as newly decoded ground is painted.
  const queue=[...missing,...stale,...nearby.filter(t=>dirtyGround.has(t.key)||!cache.has(t.key))];
  if(missing.length||!art?.paintChunkSteps){
   for(const tile of queue.slice(0,missing.length>1?2:1))ensure(tile)
  }else if(queue.length){
   // Keep the old tile visible while foreground-safe work yields between layers.
   const ongoing=partialTile&&queue.find(tile=>tile.key===partialTile.key);
   advancePartialTile(ongoing||queue[0])
  }else cancelPartialTile();
  trim(visible.concat(nearby),cacheLimit);peakCache=Math.max(peakCache,cache.size);
  visibleTiles=visible.length;renderSerial++;
  return {camera,viewWidth:viewW,viewHeight:viewH,zoom,missing:missing.length}
 }
 function jumpToNode(id){
  cancelPartialTile();
  const node=points[id];if(!node)throw Error("Unknown terrain showcase landmark "+id);
  const x=node.point[0]*unit,y=node.point[1]*unit;
  const ground=footprint?footprint.safePoint(x,y):geometry?geometry.safePoint(x,y):{x,y};
  player.x=ground.x;player.y=ground.y;player.moving=false;player.step=0;
  if(geometry)player.groundHeight=geometry.elevationAt(player.x,player.y);
  cameraReady=false;
  warm(player.x,player.y,2400,1500);
  return{node:id,x:player.x,y:player.y}
 }
 function renderForeground(ctx,playerPosition=player){
  illustration?.foregroundRoof?.(ctx,playerPosition);
  if(illustration?.drawDynamicForest){
   ctx.dynamicGreenwoodLive=true;
   illustration.drawDynamicForest(ctx,
    [camera.x,camera.y,camera.x+lastViewW,camera.y+lastViewH],
    playerPosition,"front")
  }
  if(art)art.paintForeground(ctx,playerPosition);
  delete ctx.dynamicGreenwoodLive
 }
 function renderDebug(ctx,screenW,screenH,zoom=.78){
  if(!geometry)return;
  const view=[camera.x,camera.y,camera.x+screenW/zoom,camera.y+screenH/zoom];
  ctx.save();ctx.scale(zoom,zoom);ctx.translate(-Math.floor(camera.x),-Math.floor(camera.y));
  geometry.drawDebug(ctx,view,player);if(footprint)footprint.debug(ctx,view);if(routeArt)routeArt.drawDebug(ctx,view);ctx.restore()
 }
 function nearbyInteraction(){return geometry?.nearbyInteraction(player.x,player.y)||null}
 function regionName(){
  const r=nearestRegion(model,player.x/unit,player.y/unit);
  return r?r.name:"Unmapped wilderness"
 }
 function stats(){return{tilesBuilt,tilePixels:resolution,cachedTiles:cache.size,peakCachedTiles:peakCache,
  estimatedCachedRGBABytes:cache.size*resolution*resolution*4,
  visibleTiles,frame:renderSerial,region:regionName(),x:player.x,y:player.y,
  elevation:geometry?.elevationAt(player.x,player.y)??null,
  material:geometry?.materialAt(player.x,player.y)??null,
  worldWidth:width,worldHeight:height,
  geometry:geometry?.stats()??null,
  footprint:footprint?.stats()??null,
  routeNetwork:routeArt?.stats()??null,
  illustration:illustration?.stats()??null,
  setpieces:setpieces?.stats()??null,
  hollowreachRaster:raster?.stats()??null,
  climate:climate?.sample(player.x,player.y)??null,
  terrainArt:art?.diagnostics?.()??null}}
 return{version:VERSION,model,geometry,footprint,climate,routeArt,setpieces,raster,illustration,art,forestLight,player,camera,size,width,height,move,framing,render,renderDebug,renderForeground,jumpToNode,
  warm,prepareGround,prepareNodeGround,cells,blocked,nearbyInteraction,regionName,stats,
  clearCache,
  tile:(col,row)=>cache.get(chunkId(col,row))||null}
}
window.VeilwardWorldStream={version:VERSION,validate,create,pointInside,colorAt,nearestRegion,segDist};
})();
