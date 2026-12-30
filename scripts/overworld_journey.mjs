import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";

const { values: options } = parseArgs({options:{
 atlas:{type:"string"}, edge:{type:"string",multiple:true}, output:{type:"string",default:"artifacts/journey"},
 port:{type:"string",default:"8793"}, record:{type:"boolean",default:false}
}});
assert.ok(options.atlas && options.edge?.length, "Use --atlas and at least one --edge. Prefix a reversed edge with reverse:.");
const edges = options.edge.map(edge => ({
 id: edge.replace(/^reverse:/, ""), reverse: edge.startsWith("reverse:")
}));
const port = Number(options.port);
assert.ok(Number.isInteger(port) && port > 0 && port < 65536, "The port must be between 1 and 65535");
const viewport = {width:844,height:390};
const origin = `http://127.0.0.1:${port}/Vielward/`;
const output = resolve(options.output);
const root = await mkdtemp(join(tmpdir(), "veilward-journey-"));
let server, browser;

try {
 await mkdir(output, {recursive:true});
 await symlink(process.cwd(), join(root,"Vielward"), "dir");
 server = spawn("python3", ["-m","http.server",String(port),"--bind","127.0.0.1","--directory",root], {stdio:"ignore"});
 let launch = "";
 for(let attempt=0;attempt<60;attempt++){
  launch = await fetch(origin).then(response => response.ok ? response.text() : "").catch(() => "");
  if(launch.includes("THE WANDERER"))break;
  if(server.exitCode!==null)break;
  await new Promise(done => setTimeout(done,100));
 }
 const version=launch.match(/<title>[^<]*\bv(\d+\.\d+\.\d+)/)?.[1];
 assert.ok(version,"Expected the normal Veilward launch page");
 browser=await chromium.launch({executablePath:process.env.VEILWARD_CHROMIUM_PATH||undefined,
  args:["--no-sandbox","--disable-dev-shm-usage"]});
 const context=await browser.newContext({viewport,hasTouch:true,deviceScaleFactor:2,
  ...(options.record?{recordVideo:{dir:output,size:viewport}}:{})});
 const page=await context.newPage();
 page.setDefaultTimeout(60000);
 const errors=[];
 page.on("pageerror",error=>errors.push(error.message));
 await page.goto(origin);
 await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==="activated");
 assert.equal(page.url(),origin);
 await context.setOffline(true);
 await page.reload();
 await page.getByRole("button",{name:"ENTER HOLLOWREACH"}).tap();
 await page.evaluate(()=>{
  const create=window.VeilwardWorldStream.create;
  window.VeilwardWorldStream.create=function(...args){return window.journeyWorld=create.apply(this,args)};
 });
 await page.locator("#pauseBtn").tap();
 await page.locator("#worldPreviewBtn").tap();
 await page.waitForFunction(()=>window.journeyWorld&&document.querySelector("#pause").style.display==="none");
 await page.locator("#pauseBtn").tap();
 await page.locator("#reviewAtlasBtn").tap();
 await page.getByRole("button",{name:`Explore ${options.atlas}`,exact:true}).tap();
 await page.locator("#worldReview").waitFor({state:"hidden"});
 const start=Date.now();
 const route=await page.evaluate(async edges=>{
  const world=window.journeyWorld,ways=world.geometry.roads;
  const paths=edges.map(({id,reverse})=>{
   const road=ways.find(road=>road.id===id);
   if(!road)throw Error(`Unknown source route ${id}`);
   return {points:reverse?road.path.toReversed():road.path,total:road.total};
  });
  const first={x:world.player.x,y:world.player.y};
  if(Math.hypot(first.x-paths[0].points[0][0],first.y-paths[0].points[0][1])>1)
   throw Error("The first edge must start at the Atlas arrival");
  for(let i=1;i<paths.length;i++){
   const [x,y]=paths[i-1].points.at(-1),[nextX,nextY]=paths[i].points[0];
   if(x!==nextX||y!==nextY)throw Error(`The route breaks before ${edges[i].id}`);
  }
  const targets=paths.flatMap(({points})=>points.slice(1));
  const destination=targets.at(-1),distance=paths.reduce((total,path)=>total+path.total,0);
  await world.prepareGround(first.x,first.y);
  world.warm(first.x,first.y,2400,1500);
  await new Promise(done=>setTimeout(done,900));
  const move=world.move,render=world.render,started=performance.now();
  const times=[],hitches=[];
  let index=0,stalled=0,previousFrame=0,missingFrames=0,lastRenderMs=0,lastTileBuild=0;
  let peakGroundSheets=0,lastSample=0;
  world.render=(...args)=>{
   const before=world.stats().tilesBuilt,begin=performance.now();
   const result=render(...args);
   lastRenderMs=performance.now()-begin;
   lastTileBuild=world.stats().tilesBuilt-before;
   if(result.missing)missingFrames++;
   if(begin-lastSample>700){
    lastSample=begin;
    peakGroundSheets=Math.max(peakGroundSheets,world.art.diagnostics().residentGroundSheets);
   }
   return result;
  };
  return new Promise((resolve,reject)=>{
   const restore=()=>{world.move=move;world.render=render};
   const timeout=setTimeout(()=>{restore();reject(Error("Journey timed out"))}, Math.max(90000,distance/110*1000+30000));
   world.move=(dx,dy,dt)=>{
    const now=performance.now();
    if(previousFrame){
     const interval=now-previousFrame;
     times.push(interval);
     if(interval>100)hitches.push({interval,x:world.player.x,y:world.player.y,lastRenderMs,lastTileBuild});
    }
    previousFrame=now;
    while(index<targets.length){
     const [x,y]=targets[index],dx=x-world.player.x,dy=y-world.player.y;
     const remaining=Math.hypot(dx,dy);
     if(remaining<=1){index++;continue}
     // Drive the normal mover with its actual per-frame delta and walking speed.
     const moved=move(dx/remaining,dy/remaining,Math.min(dt,remaining/165));
     stalled=moved<.01?stalled+1:0;
     if(stalled>70){
      clearTimeout(timeout);restore();
      reject(Error(`Physical traversal stalled near ${x}, ${y}`))
     }
     return moved;
    }
    clearTimeout(timeout);restore();
    const sorted=times.toSorted((a,b)=>a-b);
    const finish={x:world.player.x,y:world.player.y};
    resolve({first,finish,destination,distance,edges,elapsed:now-started,missingFrames,peakGroundSheets,hitches,
     frameTimes:{median:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],
      worst:sorted.at(-1),over100ms:hitches.length,peakCachedTiles:world.stats().peakCachedTiles}});
    return move(dx,dy,dt);
   };
  });
 },edges);
 const runMs=Date.now()-start;
 await new Promise(done=>setTimeout(done,1200));
 const video=page.video();
 await context.close();
 assert.deepEqual(errors,[],"No uncaught browser errors during the journey");
 assert.equal(route.missingFrames,0,"No visible terrain tile may be missing during the journey");
 assert.ok(Math.hypot(route.finish.x-route.destination[0],route.finish.y-route.destination[1])<=1);
 const result={file:video?await video.path():null,viewport,atlas:options.atlas,route,runMs};
 await writeFile(join(output,"journey.json"),JSON.stringify(result,null,2)+"\n");
 console.log(JSON.stringify(result));
}finally{
 await browser?.close();
 server?.kill();
 await rm(root,{recursive:true,force:true});
}
