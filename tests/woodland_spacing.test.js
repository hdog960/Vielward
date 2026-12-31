"use strict";
const assert=require("node:assert/strict");
const {host,run,model,fp,climate,geometry,trees,table}=require("../scripts/woodland_layout.cjs");
// Stub the browser surface only. Use the real assignment, profile, tree
// enumeration, depth passes, canopy cutout and footprint collision.
const dimensions={
 greenwood_setpieces:[661,192],hermit_rooted_trees:[1920,2176],
 greenwood_east_hearth_trees:[2048,2240],greenwood_south_rooted_trees:[1536,1664],
 mossmere_south_alder:[2304,832],heatherwood_track_habitat:[1920,1312],
 ravine_junipers:[1920,480],worldscar_approach_trees:[2304,832],
 thawline_field_trees:[960,1080],thawline_rooted_saplings:[1408,1536],
 habitat_setpieces:[608,724]
};
host.Image=class {
 set src(path){
  this.name=path.split("veilward_").pop().split(".")[0];
  [this.naturalWidth,this.naturalHeight]=dimensions[this.name]||[1,1];this.onload?.()
 }
};
const gradient=()=>({addColorStop(){}});
function surface(){
 return new Proxy({globalAlpha:1,createLinearGradient:gradient,createRadialGradient:gradient,
  translate(x,y){this.centerY=y},scale(x,y){this.verticalRadius=y},
  fillRect(){if(this.globalCompositeOperation==="destination-out")
   this.windowBottom=this.centerY+this.verticalRadius}},
  {get:(o,k)=>o[k]??(()=>{})})
}
host.document={createElement(){
 const context=surface();return {width:0,height:0,getContext:()=>context}
}};
for(const path of ["world_tree_forms.js","world_greenwood_art.js","world_illustration.js"])run(path);
(async()=>{
 assert.ok(await host.VeilwardGreenwoodArt.loadWoodlandScenery());
 assert.ok(await host.VeilwardIllustration.loadHabitat());
 const forestLight=host.VeilwardForestLight.create(geometry);
 const art=host.VeilwardIllustration.create(model,geometry,{footprint:fp,climate,forestLight,composedLookout:true});
 const frames=new Map();
 for(const tree of trees){
  const p=art.treeProfile({...tree,solid:true});
  assert.equal(p.key,table[tree.id],tree.id);
  assert.ok(p.foot>0&&p.pivot>0&&p.sw*p.sh>0&&p.scale>0);
  assert.ok(p.sx+p.sw<=(p.image.naturalWidth||p.image.width));
  assert.ok(p.sy+p.sh<=(p.image.naturalHeight||p.image.height));
  frames.set(p.key,p)
 }
 assert.equal(frames.size,56);
 // Exclude colour, orientation and size from native identity.
 const native=new Set();
 for(const [k,p] of frames)if(k<24)native.add([p.image.name,p.sx,p.sy].join("/"));
 assert.equal(native.size,24);
 const bounds=[40200,29400,41340,30000];
 const pair=fp.groves(bounds,0).filter(o=>["grove_183_135","grove_186_136"].includes(o.id));
 assert.equal(pair.length,2);
 const [a,b]=pair.sort((a,b)=>a.x-b.x);
 assert.ok(a.x<40500&&b.x>40500);
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<650);
 assert.notEqual(art.treeProfile(a).image,art.treeProfile(b).image);
 const original=JSON.stringify(pair);
 for(const root of pair){
  assert.ok(fp.blocked(root.x,root.y,10));
  const render=(dy,pass)=>{
   const ctx=surface(),stack=[];let local=false,source=null;
   ctx.save=()=>stack.push(local);ctx.restore=()=>{local=stack.pop()};
   ctx.translate=(x,y)=>{local=x===root.x&&y===root.y};
   // Snapshot at draw time. Several trunks may reuse the scratch canvas.
   ctx.drawImage=(img,...args)=>{
    if(local&&args.length===8)source={img,bottom:img.getContext("2d").windowBottom}
   };
   art.drawDynamicForest(ctx,bounds,{x:root.x,y:root.y+dy},pass);
   return source
  };
  assert.equal(render(-95,"back"),null);
  const above=render(-95,"front");
  assert.ok(above);
  const p=art.treeProfile(root);
  const foot=p.foot*Math.round(448*p.sh/p.sw)/p.sh-95*448/(p.sw*p.scale);
  const bottom=above.bottom;
  assert.ok(bottom<foot&&bottom>foot-20*448/(p.sw*p.scale),"low branches cover the boots");
  assert.equal(render(95,"front"),null);
  const below=render(95,"back");
  assert.ok(below);assert.notEqual(above.img,below.img);
 }
 assert.equal(JSON.stringify(pair),original);
 console.log("PASS real seam roots, physical trunks, front/back passes and local canopy cutout");
})().catch(e=>{console.error(e);process.exitCode=1});
