/* VEILWARD: Hollowreach scene navigation v0.7 — photographed-floor collision authoring.
 * The illustration is scenery, NOT traversable geometry. Authored playable
 * ground polygons at native scene reference resolution 900x584; internally
 * converted to world coordinates (1850x1200).
 *
 * All movement, teleports, enemy pursuit and interaction positions use the
 * SAME navigation test. No "walk over furniture" or through cliff faces.
 */
(function(){
"use strict";
const W=1850/900,H=1200/584;
// Source-image polygons are drawn in exact 900×584 pixel coordinates.
const zones={
 village:{
  // v1.2.4: traced directly against current 900×584 village_v06_clear.jpg.
  // NO legacy 707×530 rescale. Regions represent actual snow / bridge wood,
  // never the painted river, raised fence, or cliff face.
  ground:[
   // Broad snow clearing surrounding Joren, Warden Hal and Ash
   [[381,280],[396,248],[439,217],[481,199],[524,199],
    [571,213],[614,240],[653,264],[664,292],[653,317],
    [611,343],[557,370],[482,378],[429,360],[390,326]],
   // Cabin entrance and the smith's walk-up
   [[383,275],[393,241],[411,230],[444,229],[471,243],[471,284]],
   // Descend the painted steps onto the clearing. Leave the timber,
   // balustrades and the fence on the west side of the porch solid.
   [[370,170],[398,158],[430,202],[454,228],[423,258],[392,222]],
   // Snow lane between the blue banner and the shrine fence.
   [[493,235],[502,170],[501,117],[483,94],[471,62],[486,37],
    [529,39],[552,85],[557,157],[574,217],[551,247]],
   // Stairs stop at the top of the risers. The narrow return path
   // across the rear of the monument stays inside the upper terrace.
   [[572,250],[626,184],[662,161],[695,173],[670,210],[632,251],[612,271]],
   [[608,140],[650,99],[677,71],[693,45],[720,29],[781,33],
    [808,73],[808,124],[791,156],[752,180],[706,199],[650,188],[625,172]],
   // The snow-covered north abutment of the wooden river bridge
   [[387,332],[419,335],[452,354],[472,370],[472,380],[451,398],[418,391]],
   // Sloping bridge DECK only (rails and lantern posts are not floor)
   [[278,404],[385,350],[430,359],[461,380],[447,408],
    [350,457],[286,432]],
   // Southwest bank, snow path after the bridge; river is to the northeast
   // Overlap the last plank at (350,457). The old snow line left a
   // narrow crack in the middle of this dry landing at walking speed.
   [[160,463],[237,425],[284,419],[342,449],[352,456],[380,479],
    [421,508],[453,552],[444,584],[128,584],[127,536]],
   // Entrance to the last section of the snow trail
   [[311,464],[357,463],[396,494],[427,531],[419,566],[335,552]]
  ],
  solids:[
   // Walls end at the recessed workshop threshold.
   [[0,0],[440,0],[425,141],[392,156],[371,166],[348,204],[246,223],[0,244]],
   [[343,174],[361,159],[396,211],[366,227],[343,198]],
   [[404,141],[419,139],[435,182],[422,188]],
   // Deep icy river and steep western waterfall wall
   [[0,214],[172,217],[290,260],[369,289],[379,334],[339,366],
    [237,383],[126,385],[0,376]],
   // Upper fenced ledge in screenshot: the Wanderer must NOT stand on posts
   [[554,97],[600,90],[642,98],[611,139],[629,187],[597,185],[564,161]],
   // Stone marker and its plinth
   [[669,112],[691,93],[727,81],[772,98],[786,132],[751,156],[711,143]],
   // Timber foot of the trail notice at the edge of the snow.
   [[367,278],[382,278],[382,292],[367,292]],
   // Snow ridge to the right, cliff / river edge
   [[720,185],[900,170],[900,402],[854,405],[797,359],
    [710,345],[661,318],[673,274]],
   // Main water channel SOUTH of clearing (screenshot river-foot failure)
   [[472,382],[558,358],[679,363],[792,395],[900,396],
    [900,504],[799,533],[684,525],[561,487],[500,461],[469,442]]
  ],
  starts:[[925,620],[885,520],[780,1070]],
  worldExit:[444,1104]
 },
 forge:{
  ground:[
   // Walkable workshop floor. Everything else is a wall, loft, bench or table.
   [[199,395],[272,359],[367,339],[435,290],[497,282],[541,303],
    [530,361],[556,390],[634,405],[689,406],[652,465],[605,477],
    [557,500],[540,579],[405,579],[395,520],[289,458],[216,435]]
  ],
  solids:[
   // Foreground crafting desk: never allow standing on its surface.
   [[0,452],[202,424],[245,428],[249,461],[394,519],[399,584],[0,584]],
   // Active forge, standing blacksmith and anvil.
   [[546,285],[672,274],[714,396],[556,413]],
   // Tools and ore bins near the southern right wall.
   [[686,431],[899,419],[899,584],[699,584],[682,527]],
   // Staircase to nonplayable loft.
   [[0,176],[197,113],[242,317],[214,447],[0,447]]
  ],
  starts:[[900,794],[896,1036]]
 },
 wilds:{
  // Trail zones use the source painting's native 900×584 coordinates.
  ground:[
   // West bank: the flowers and dirt paths, NOT the waterfall
   [[0,341],[95,329],[159,351],[216,380],[273,410],
    [337,431],[397,470],[417,510],[394,584],[0,584]],
   // Actual wooden bridge planks; tight enough to exclude the raised rail
   // at native x≈524,y≈409 shown in the failed player screenshot.
   [[371,468],[438,445],[521,419],[593,398],[662,377],
    [684,375],[712,399],[699,423],[658,440],[592,463],
    [519,480],[441,501],[389,521]],
   // East bank, clearing with signpost and cave entry
   [[646,366],[688,328],[744,284],[814,285],[900,301],
    [900,427],[847,439],[756,436],[690,432],[661,409]],
   // Middle forest trail / flower meadow to the shrine
   [[374,308],[439,274],[520,250],[591,233],[668,228],
    [728,241],[761,276],[733,310],[675,331],
    [614,354],[551,378],[468,396],[411,374]],
   // Stone steps up to the illuminated ancient door
   [[491,273],[522,217],[559,169],[615,156],[663,185],
    [683,231],[620,265],[560,279]],
   // Upper ruin forecourt (door / walls remain solid)
   [[612,157],[658,141],[728,127],[836,125],[894,157],
    [900,226],[855,256],[768,251],[691,234],[650,207]]
  ],
  solids:[
   // Actual waterfall and wet rock edge
   [[168,253],[318,261],[379,341],[361,395],[228,376],[170,350]],
   // The ancient door, vertical stone arch and impassable upright wall
   [[697,7],[866,0],[898,133],[695,143]],
   // Carved left railing / lamp stands crossing bridge footprint are solid
   [[380,421],[414,407],[435,420],[421,444],[391,461]],
   // High fence/torch assembly near eastern bridge landing
   [[650,362],[663,353],[675,381],[662,397],[650,392]]
  ],
  starts:[[735,991],[1644,737],[1190,714]]
 },
 cave:{
  // Source art is native 900×584. Two real painted bridges connect the
  // outer mouth to the stone landing and up to the Worldscar sanctuary.
  ground:[
   // Lower rope bridge: plank deck, no post tops / ropes
   [[0,352],[102,341],[184,365],[268,394],[323,413],
    [312,444],[241,436],[149,409],[57,391],[0,395]],
   // Connector between bridge end and central cavern stone floor.
   // Former 232..402 polygon wrongly allowed standing on the lantern.
   [[285,414],[327,386],[360,350],[397,326],[431,324],
    [450,348],[407,388],[365,415],[325,437],[296,435]],
   // Full central stone plateau, tightly following the void boundary
   [[333,293],[383,272],[455,260],[523,255],[596,266],
    [651,269],[705,298],[719,334],[684,367],[633,390],
    [567,369],[495,355],[431,375],[378,365],[346,338]],
   // Real stone stair treads climbing the right-hand ridge
   [[554,280],[580,236],[618,202],[654,202],[703,226],
    [738,251],[719,274],[674,244],[643,226],
    [608,255],[583,297]],
   // Upper ritual court, excluding upright pylon and abyss
   [[610,171],[649,144],[699,128],[766,124],[857,129],
    [900,159],[900,230],[831,262],[751,245],[678,226]]
  ],
  solids:[
   // Left cliff / black chasm under the ledge
   [[0,203],[215,208],[298,321],[251,365],[0,317]],
   // Raised upper stone pillar; bottom face does NOT slice stairway
   [[730,102],[790,91],[795,211],[740,224]],
   // The far upright and the actual foot of the near lantern. Its upper
   // housing overlaps the playable deck and is a foreground mask only.
   [[294,301],[319,301],[329,355],[309,376],[285,358]],
   [[314,428],[326,425],[337,429],[340,469],[311,469]],
   // Central brink on the lower-right side — sharp drop into void
   [[533,380],[599,387],[650,411],[674,449],[608,467],[551,442]]
  ],
  starts:[[775,741],[170,795],[888,689]]
 }

};
function inside(px,py,polygon){
 let hit=false;
 for(let a=0,b=polygon.length-1;a<polygon.length;b=a++){
  const p=polygon[a],q=polygon[b];
  if(((p[1]>py)!==(q[1]>py))&&(px<(q[0]-p[0])*(py-p[1])/(q[1]-p[1])+p[0]))hit=!hit;
 }
 return hit;
}
function ground(zone,x,y){
 const z=zones[zone];if(!z)return false;
 const px=x/W,py=y/H;
 if(px<0||py<0||px>900||py>584)return false;
 let pass=false;
 for(const poly of z.ground){if(inside(px,py,poly)){pass=true;break}}
 if(!pass)return false;
 for(const poly of z.solids){if(inside(px,py,poly))return false}
 return true;
}
function canWalk(zone,x,y,radius=8){
 if(!ground(zone,x,y))return false;
 const r=radius||0;
 if(r<=1)return true;
 // Center + feet-focused safety. Restricts walking off edges.
 for(const [dx,dy] of [[-r,0],[r,0],[0,-r],[0,r]]){
  if(!ground(zone,x+dx,y+dy))return false;
 }
 return true;
}
function safePoint(zone,x,y){
 if(canWalk(zone,x,y,8))return{x,y};
 const z=zones[zone];if(!z)return{x:900,y:625};
 let best=null,d=Infinity;
 // Always relocate from an old save or obstruction to the closest safe
 // playable floor. Searches in expanding radius before defaulting.
 for(let r=15;r<=500;r+=15){
  for(let k=0;k<32;k++){
   const a=2*Math.PI*k/32,nx=x+Math.cos(a)*r,ny=y+Math.sin(a)*r;
   if(canWalk(zone,nx,ny,8)){const dd=(nx-x)**2+(ny-y)**2;if(dd<d){best={x:nx,y:ny};d=dd}}
  }
  if(best)return best;
 }
 for(const [sx,sy]of z.starts){if(canWalk(zone,sx,sy,8))return{x:sx,y:sy}}
 // Last-resort search the center of valid ground in the whole map.
 for(let yy=150;yy<1150;yy+=15)for(let xx=150;xx<1800;xx+=15)
  if(canWalk(zone,xx,yy,8))return{x:xx,y:yy};
 return {x:900,y:625};
}
// A small radial rest zone prevents drift. Ease out of the cardinal lanes
// continuously so fine steering and full diagonals share one speed limit.
function stick(dx,dy,rad){
 const length=Math.hypot(dx,dy);
 if(!(rad>0)||length<=rad*.075)return {x:0,y:0};
 const strength=Math.min(1,(length/rad-.075)/.925);
 function component(value){
  const a=Math.abs(value/length);
  if(a<=.045)return 0;
  const t=Math.min(1,(a-.045)/.085);
  return value*t*t*(3-2*t)
 }
 const x=component(dx),y=component(dy),scale=strength/Math.hypot(x,y);
 return {x:x*scale,y:y*scale}
}
function projectMotion(zone,x,y,dx,dy,radius=8){
 // Substeps prevent dashing through narrow obstacles and shallow walls.
 // Adjacent foot samples must overlap, including on a diagonal dodge.
 const span=Math.max(1,Math.min(radius,8));
 const count=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/span));
 const sx=dx/count,sy=dy/count;
 for(let i=0;i<count;i++){
  if(canWalk(zone,x+sx,y+sy,radius)){x+=sx;y+=sy;continue}
  // Prefer the dominant axis. Retest the exact destination for the feet
  // instead of applying two independent displacements at a corner.
  const horizontal=sx&&canWalk(zone,x+sx,y,radius);
  const vertical=sy&&canWalk(zone,x,y+sy,radius);
  if(horizontal&&(!vertical||Math.abs(sx)>=Math.abs(sy)))x+=sx;
  else if(vertical)y+=sy;
  else break;
 }
 return {x,y};
}
function drawDebug(ctx,zone){const z=zones[zone];if(!z)return;ctx.save();ctx.scale(W,H);
 for(const [list,col] of [[z.ground,'#37ed5a44'],[z.solids,'#fb244a99']]){
  for(const a of list){ctx.beginPath();ctx.moveTo(...a[0]);for(const pt of a.slice(1))ctx.lineTo(...pt);ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#ffeeaa';ctx.lineWidth=.9;ctx.stroke()}
 }ctx.restore()}
window.VeilwardNav={canWalk,safePoint,projectMotion,stick,drawDebug,zones,version:'0.7.0'};
})();
