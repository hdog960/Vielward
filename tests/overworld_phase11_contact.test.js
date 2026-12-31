"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const host={CustomEvent:class{},dispatchEvent(){},Image:class{
 set src(path){
  if(!path.includes("hero_approved_8way_v12"))return;
  this.complete=true;this.naturalWidth=640;this.naturalHeight=1440;this.onload()
 }
}};
host.window=host;
function context(){
 const calls=[],gradient=()=>({addColorStop(){}});
 return new Proxy({calls,globalAlpha:1,createLinearGradient:gradient,createRadialGradient:gradient},
  {get:(o,k)=>o[k]??((...args)=>calls.push([k,...args]))})
}
const layers=[];
host.document={createElement(){
 const c=context();layers.push(c);return {getContext:()=>c}
}};
for(const name of ["navigation","world_geometry","world_routes","world_contact","visual"]){
 const file=name+".js";vm.runInNewContext(fs.readFileSync(file,"utf8"),host,{filename:file})
}
const nav=host.VeilwardNav,art=host.VeilwardArt,contact=host.VeilwardContact;
const read=id=>JSON.parse(fs.readFileSync("docs/overworld/"+id+".json","utf8"));
const model=read("world_blueprint"),geometry=host.VeilwardGeometry.create(model,read("terrain_geometry"));
const rails=[];
const woodland={treatsStair:()=>false,treatsTrail:()=>false,mossmereRailReady:true,paintMossmereRail(c,e,a,b,side){rails.push([e.id,a,b,side])}};
const routeArt=host.VeilwardRoutes.create(model,geometry,{woodland});
const stream={geometry,routeArt};
const player={x:39482,y:31770,groundHeight:2};
const bottoms=["6666","7766","7777","7777","7777","6666","7766","6667"];
for(let row=0;row<8;row++)for(let col=0;col<4;col++){
 const a=(2-row)*Math.PI/4;
 const state={facing:{x:Math.cos(a),y:Math.sin(a)},moving:!!col,step:(col-1)*Math.PI/2+.01};
 const pose=art.heroContact(state),c=context(),before=JSON.stringify(player);
 assert.equal(pose.row,row);assert.equal(pose.col,col);
 const edge=160+Number(bottoms[row][col]);
 assert.equal(pose.top,-154*edge/180);
 assert.ok(art.actor(c,player.x,player.y,"human",state.step,0,state,{player,stream,time:1}));
 const draw=c.calls.filter(q=>q[0]==="drawImage");
 assert.equal(draw.length,2); // projected silhouette, then untouched atlas cell
 const [,img,sx,sy,sw,sh,x,y,w,h]=draw[1];
 assert.deepEqual([img.naturalWidth,sx,sy,sw,sh,w,h],[640,col*160,row*180,160,180,150,154]);
 assert.ok(Math.abs(y+h*edge/sh-player.y)<=.5);
 for(const boot of pose.boots)assert(c.calls.some(([fn,bx,by])=>fn==="translate"&&
   bx===player.x+boot&&by===player.y));
 assert.equal(JSON.stringify(player),before)
}
assert.equal(layers.length,32);
function paint(x,y){
 const c=context(),p={x,y,groundHeight:geometry.elevationAt(x,y)};
 art.actor(c,x,y,"human",0,0,p,{player:p,stream,time:1});return c.calls
}
for(const crossing of routeArt.crossings){
 const e=geometry.roads.find(q=>q.id===crossing.id);
 assert.equal(e.parts.length,1);
 const [[a,b,,length]]=e.parts,k=crossing.wetSpan.center/length;
 const trace=paint(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k);
 assert.ok(trace.some(q=>q[0]==="rect"&&Math.abs(q[4]-1.72*e.halfWidth)<1e-6),e.id);
 const clip=trace.findIndex(q=>q[0]==="clip");
 assert.ok(clip>=0&&clip<trace.findIndex(q=>q[0]==="drawImage"))
}
assert.ok(paint(28200,16643).some(q=>q[0]==="clip"&&q[1]==="evenodd"));
assert.equal(layers.length,32,"no frame allocation after all atlas poses");
const p={x:0,y:0,step:0,moving:true},pose=art.heroContact({moving:true});
const mark=t=>contact.advance(p,pose,t,"snow",stream);
assert.equal(mark(0).length,0);
for(let i=1;i<=7;i++){
 p.x+=34;p.step=i*Math.PI+.01;
 assert.equal(mark(i*.1).length,Math.min(i,5));
 assert.equal(mark(i*.1+.01).length,Math.min(i,5))
}
p.moving=false;p.step+=Math.PI;assert.equal(mark(.8).at(-1).time,7*.1);
p.x+=900;assert.equal(mark(.9).length,0);
p.moving=true;p.x+=34;p.step+=Math.PI;assert.equal(mark(1).length,1);
p.zone="cave";assert.equal(mark(1.1).length,0);
assert.ok(routeArt.drawMossmereForeground(context(),{x:43010,y:40780.7}));
assert.ok(routeArt.drawMossmereForeground(context(),{x:42921,y:40755}));
assert.deepEqual(rails[0],rails[1],"fixed rope stations across the walk");
assert.equal(routeArt.drawMossmereForeground(context(),{x:43010,y:40820}),false);
const W=1850/900,H=1200/584;
assert.ok(nav.canWalk("cave",322*W,405*H,8));
assert.ok(!nav.canWalk("cave",325*W,430*H,8));
const safe=nav.safePoint("cave",325*W,430*H);
assert.ok(nav.canWalk("cave",safe.x,safe.y,8)&&Math.hypot(safe.x-325*W,safe.y-430*H)<36);
const scene={_sceneImage:true},c=context();
contact.caveForeground(c,{x:322*W,y:405*H},scene);
assert.ok(c.calls.some(q=>q[0]==="drawImage"));
const mask=layers.at(-1).calls;
assert.ok(mask.some(q=>q[0]==="moveTo"&&q[1]===324&&q[2]===342));
assert.ok(mask.some(q=>q[0]==="drawImage"&&q[1]===scene));
console.log("Phase 11 PASS · 32 sole anchors, bounded stride marks, 7 deck clips, cliff, rail and lantern");
