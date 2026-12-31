"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const host={};host.window=host;
for(const name of ["navigation","world_geometry","world_climate","world_routes","world_footprint",
 "world_setpieces","world_review","world_stream"]){
 const file=name+".js";vm.runInNewContext(fs.readFileSync(file,"utf8"),host,{filename:file})
}
const data=id=>JSON.parse(fs.readFileSync("docs/overworld/"+id+".json","utf8"));
const model=data("world_blueprint");
const ctx={scale(){},translate(){},drawImage(){},fillRect(){},save(){},restore(){}};
const s=host.VeilwardWorldStream.create(model,{geometry:data("terrain_geometry"),footprint:data("outdoor_footprint"),
 terrainArt:{paintChunk(){}},canvasFactory:()=>({getContext:()=>ctx})});
const {geometry:g,player:p}=s,nav=host.VeilwardNav;
const corridor=host.VeilwardReview.create(model,s).mainSlice;
const near=(a,b,error=.0001)=>assert.ok(Math.abs(a-b)<=error,a+" vs "+b);
function reset(x,y){
 assert.ok(!s.blocked(x,y),"spawn "+[x,y]);
 Object.assign(p,{x,y,moving:false,step:0,groundHeight:g.elevationAt(x,y)})
}
function walk(dx,dy,seconds,hz){
 for(let i=0;i<Math.round(seconds*hz);i++){
  const {x,y,groundHeight}=p;
  const d=s.move(dx,dy,1/hz);
  assert.ok(d<=165/hz+1e-6);
  assert.ok(!s.blocked(p.x,p.y)&&g.step(x,y,p.x,p.y));
  assert.ok(Math.abs(p.groundHeight-groundHeight)<=.22);
  near(p.groundHeight,g.elevationAt(p.x,p.y))
 }
}
// One axis must not drift when held slightly off centre. Full diagonals
// and slow drags are normalized radially. Never widen solid footprints.
for(const [a,b] of [[0,0],[1,2],[-2,-1]])near(Math.hypot(...Object.values(nav.stick(a,b,40))),0);
near(nav.stick(-41,1,40).x,-1);near(nav.stick(-41,1,40).y,0);
near(nav.stick(0,21.5,40).y,.5);
near(Math.hypot(...Object.values(nav.stick(40,40,40))),1);
for(const [x,y,d] of [[708,924,-1],[948,768,1]])for(let i=0;i<=48;i++)
 assert.ok(nav.canWalk("village",x+d*i/4,y-d*i/4,8),"plank to snow seam");
assert.ok(!nav.canWalk("village",469*1850/900,470*1200/584,8));
const roads=corridor.slice(1).map((to,i)=>g.roads.find(e=>e.from===corridor[i]&&e.to===to));
assert.equal(roads.length,9);
let samples=0;
for(const e of roads)for(const [[ax,ay],[bx,by],,len] of e.parts){
 const ux=(bx-ax)/len,uy=(by-ay)/len;
 for(let t=110;t<len-110;t+=74)for(const sign of [-1,1]){
  const x=ax+t*ux+sign*uy*e.halfWidth,y=ay+t*uy-sign*ux*e.halfWidth;
  if(s.blocked(x-4,y)||s.blocked(x+4,y))continue;
  assert.ok(g.step(x-4,y,x+4,y)&&g.step(x+4,y,x-4,y),e.id+" height seam "+[x,y]);samples++
 }
}
assert.ok(samples>=1200);
const sites=[[20946,20723],[28928,21940],[47175,26684],[49513,26183],[58769,26269],[60235,27121]];
for(const hz of [20,60,120]){
 for(const [x,y] of sites)for(const speed of [-1,-.25,.25,1]){
  const from=x-70*Math.sign(speed);
  reset(from,y);walk(speed,0,1/Math.abs(speed),hz);
  near(p.x,from+165*Math.sign(speed));near(p.y,y);near(p.facing.x,Math.sign(speed));
  const step=p.step;s.move(0,0,1/hz);assert.equal(p.moving,false);near(step,p.step)
 }
 reset(24510,21180);walk(1,1,.2,hz);
 near(p.x-24510,33/Math.SQRT2);near(p.y-21180,33/Math.SQRT2);
 const tree=s.footprint.groves([40200,29400,41340,30000],0).find(o=>o.id==="grove_183_135");
 reset(tree.x+105,tree.y);walk(-1,0,1,hz);
 near(p.y,tree.y);near(p.x-tree.x,tree.radius+10,4);assert.ok(!p.moving);
 reset(tree.x+105,tree.y+32);walk(-1,0,1.3,hz);
 near(p.x-tree.x,-88,4);near(p.y-tree.y,tree.radius+10,4);
 for(const e of g.roads.filter(r=>r.kind==="bridge")){
  const [[ax,ay],[bx,by],,len]=e.parts[0],x=(ax+bx)/2,y=(ay+by)/2;
  const ux=(bx-ax)/len,uy=(by-ay)/len;
  for(const side of [-1,1]){
   const vx=-uy*side,vy=ux*side;
   reset(x,y);walk(vx,vy,1,hz);
   const distance=()=>(p.x-x)*vx+(p.y-y)*vy;
   near(distance(),e.halfWidth*.87-17,4);assert.ok(!p.moving);
   walk(ux+vx,uy+vy,1,hz);
   near((p.x-x)*ux+(p.y-y)*uy,165/Math.SQRT2,4);
   near(distance(),e.halfWidth*.87-17,4)
  }
 }
 for(const e of g.roads.filter(r=>r.kind==="stairs")){
  const [[ax,ay],[bx,by],,len]=e.parts[0];
  const ux=(bx-ax)/len,uy=(by-ay)/len,x=(ax+bx)/2,y=(ay+by)/2;
  reset(x,y);walk(ux,uy,1,hz);near(p.x,x+ux*165);near(p.y,y+uy*165);
  walk(-ux,-uy,1,hz);near(p.x,x);near(p.y,y)
 }
}
reset(24510,21180);
function draw(w,h){
 const z=s.framing(w,h).zoom;
 const frame=s.render(ctx,w,h,z,1/60);
 return [(p.x-frame.camera.x)*z,(p.y-frame.camera.y)*z]
}
const start=draw(844,390);near(start[0],422);
for(let i=0;i<45;i++){s.move(-1,0,1/60);draw(844,390)}
const [lead]=draw(844,390);assert.ok(lead>422&&lead<452);
s.move(0,0,1/60);for(let i=0;i<75;i++)draw(844,390);
near(draw(844,390)[0],422,.01);near(draw(390,844)[0],195,.01);
console.log("Phase 10 PASS",samples,"dry corridor samples, six left/right regressions, trunk contact, bridge rails and stairs at 20/60/120 Hz, stick and camera checks");
