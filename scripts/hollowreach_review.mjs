import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const key="veilward-hollowreach-v01";
const read=page=>page.evaluate(k=>localStorage.getItem(k),key);
const waitText=(page,id,part)=>page.waitForFunction(([id,part])=>
 document.getElementById(id).textContent.includes(part),[id,part],{timeout:10000});
const quiet=page=>page.locator("#toast").waitFor({state:"hidden"});
async function capture(page,folder,name){
 await mkdir(folder,{recursive:true});
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 await page.screenshot({path:join(folder,name+".jpg"),type:"jpeg",quality:96,scale:"css"});
}
async function walk(page,code,until){
 await page.keyboard.down(code);
 try{await until()}finally{await page.keyboard.up(code)}
}

// Measure a normal game frame. The approved atlas has up to 151
// visible rows per 180-pixel cell. The smith occupies 131 of 584 rows.
async function workshopFrame(page){
 const frame=await page.evaluate(async()=>{
  const ctx=document.getElementById("game").getContext("2d");
  const draw=ctx.drawImage,result={};
  ctx.drawImage=function(img,...args){
   const unit=ctx.getTransform().d;
   if(args.length===8&&img.naturalWidth===640&&img.naturalHeight===1440)
    result.hero=unit*args[7]*151/180;
   // The room is a pre-scaled terrain canvas drawn at (0,0) at its
   // intrinsic size. An explicit destination rectangle can also scale it.
   if(img._sceneImage&&img._sceneImage===window.VeilwardArt.background("forge")){
    const drawnHeight=args.length===2?img.height:args.at(-1);
    result.smith=unit*drawnHeight*131/584
   }
   return draw.call(this,img,...args)
  };
  try{await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))}
  finally{delete ctx.drawImage}
  return result
 });
 const ratio=frame.hero/frame.smith;
 assert.ok(ratio>.86&&ratio<1,"Workshop crown-to-sole proportion "+JSON.stringify(frame));
 console.log("Workshop frame · projected hero / painted smith",ratio.toFixed(3));
 return frame
}

// Run on the existing offline phone survey. Sample the real painted post,
// then walk the full paving with production movement before using the door.
export async function reviewVillagePreview(page,folder){
 const before=await read(page);
 const use=()=>page.locator("#interactBtn").tap();
 await page.evaluate(async()=>{
  const w=window.surveyStream;
  const post=w.geometry.solids.find(p=>p.id==="village_notice_post");
  const x=post.cx,y=post.cy+post.radius+45;
  if(w.blocked(x,y))throw Error("Blocked sign approach");
  await w.prepareGround(x,y);
  Object.assign(w.player,{x,y,groundHeight:w.geometry.elevationAt(x,y),moving:false});
  w.warm(x,y,1800,1100);
 });
 await waitText(page,"hint","Read Hollowreach");await use();
 await waitText(page,"dialogTitle","Frostbridge trail notice");
 await capture(page,folder,"preview-post");
 await page.locator("#choices button").first().tap();
 const stand=await page.evaluate(async()=>{
  const w=window.surveyStream;
  await w.prepareNodeGround("joren");w.jumpToNode("joren");
  for(let i=1;i<=243;i++){
   const [x,y]=w.raster.workshopApproach(i/243),dx=x-w.player.x,dy=y-w.player.y;
   const length=Math.hypot(dx,dy);w.move(dx/length,dy/length,length/165);
   if(Math.hypot(x-w.player.x,y-w.player.y)>.01)throw Error("Paving blocked at "+i);
  }
  const {x,y}=w.player;
  await w.prepareGround(x,y);w.warm(x,y,1800,1100);
  return [x,y];
 });
 await waitText(page,"hint","Enter Joren");await page.waitForTimeout(650);
 await capture(page,folder,"preview-doors");await use();
 await waitText(page,"location","JOREN’S WORKSHOP");await waitText(page,"hint","Exit to Hollowreach");
 await page.waitForTimeout(800);
 const projected=await workshopFrame(page);await capture(page,folder,"preview-room");await use();
 await waitText(page,"hint","Enter Joren");
 assert.deepEqual(await page.evaluate(()=>[window.surveyStream.player.x,window.surveyStream.player.y]),stand);
 assert.equal(await read(page),before,"Preview visit must not write a campaign save");
 console.log("Phase 12 preview PASS · painted notice, 243 paving steps, touch Enter/Exit, unchanged save and outdoor position");
 return projected
}

// Inspect the actual modal after layout. Content must fit without a
// scroll, hit targets must stay above the HUD, and gloved taps need room.
async function dialogLayout(page,id,count){
 const details=await page.locator("#dialog").evaluate(element=>{
  const area=element.getBoundingClientRect();
  const place=document.getElementById("location").getBoundingClientRect();
  const portraitClear=innerWidth>=innerHeight||(
   ["status","quest","actions","move"].every(id=>getComputedStyle(document.getElementById(id)).visibility==="hidden")&&
   place.left>=0&&place.right<=innerWidth&&place.bottom<area.top
  );
  const buttons=[...element.querySelectorAll("button")];
  const fits=buttons.every(b=>{
   const r=b.getBoundingClientRect();
   const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
   return b.contains(hit)&&r.width>=44&&r.height>=44&&r.top>=0&&r.bottom<=innerHeight&&
    b.scrollWidth<=b.clientWidth+1
  });
  return {width:innerWidth,height:innerHeight,seal:element.dataset.seal,
   controls:buttons.length,minHeight:Math.min(...buttons.map(b=>b.getBoundingClientRect().height)),
   visible:element.open&&portraitClear&&area.x>=0&&area.right<=innerWidth&&area.y>=0&&area.bottom<=innerHeight&&
    element.scrollHeight<=element.clientHeight+1&&element.scrollWidth<=element.clientWidth+1&&fits&&
    getComputedStyle(document.getElementById("rotate")).display==="none",
   panelHeight:Math.round(area.height),contentHeight:element.scrollHeight};
 });
 assert.equal(details.controls,count+1,id+" includes a close button");
 assert.ok(details.visible,id+" reachable without clipping "+JSON.stringify(details));
 return {id,...details}
}

// Seed only matched exterior poses in the disposable test profile. From
// the porch to the book, smith and back, all motion uses player controls.
export async function reviewVillageAdventure(page,folder){
 const original=JSON.parse(await read(page)),poses=[],dialogs=[];
 const begin=()=>page.getByRole("button",{name:"ENTER HOLLOWREACH"}).tap();
 const use=()=>page.locator("#interactBtn").tap();
 const snap=name=>capture(page,folder,name);
 const inspect=async(name,count)=>{
  await snap(name);dialogs.push(await dialogLayout(page,name,count))
 };
 const position=async(id,x,y)=>{
  const actor={...original,zone:"village",x:x*1850/900,y:y*1200/584,step:0,moving:false,facing:{x:0,y:-1}};
  await page.evaluate(([k,p])=>localStorage.setItem(k,JSON.stringify(p)),[key,actor]);
  await page.reload();await begin();await quiet(page);
  const current=JSON.parse(await read(page));
  assert.ok(Math.hypot(current.x-actor.x,current.y-actor.y)<.1,id+" moved");
  const hint=await page.locator("#hint").textContent();
  poses.push({id,x,y,hint});await snap(id);
 };
 for(const [id,x,y,title] of [["notice",397,304,"Frostbridge trail notice"],
  ["memorial",717,168,"The watchstone"],["north",531,215,"Coldpine trail"]]){
  await position(id,x,y);
  if(id==="north"){
   await walk(page,"KeyW",async()=>{await waitText(page,"hint","Coldpine");await page.waitForTimeout(760)});
   await page.waitForTimeout(450);await snap("north-trail");
  }
  await use();await waitText(page,"dialogTitle",title);await inspect(id+"-use",1);
  if(id==="notice"){
   await page.setViewportSize({width:390,height:844});await inspect("notice-portrait",1);
   await page.setViewportSize({width:844,height:390});
  }
  await page.locator("#choices button").first().tap();
 }
 await position("road",216,539);
 await walk(page,"KeyS",()=>waitText(page,"location","Greenwood"));
 const landing=JSON.parse(await read(page));
 assert.deepEqual([landing.zone,landing.x,landing.y],["wilds",772,1040],"Step onto the Greenwood track");
 await quiet(page);await snap("arrival");
 await position("door",410,240);await waitText(page,"hint","Enter Joren");
 await use();await waitText(page,"hint","Exit to Hollowreach");await quiet(page);
 const inside=JSON.parse(await read(page));assert.equal(inside.zone,"forge");
 const projected=await workshopFrame(page);await snap("door-use");
 await page.reload();await begin();await quiet(page);
 const restored=JSON.parse(await read(page));
 for(const field of ["zone","x","y","quest","gold","hp"])assert.equal(restored[field],inside[field],field);
 await walk(page,"KeyA",()=>page.waitForTimeout(1150));
 await walk(page,"KeyW",()=>waitText(page,"hint","Order book"));
 await page.waitForTimeout(350);await snap("bench");await use();await waitText(page,"dialogTitle","order book");
 await inspect("book",1);await page.locator("#choices button").first().tap();
 await walk(page,"KeyD",()=>waitText(page,"hint","Joren the Blacksmith"));
 await page.waitForTimeout(350);await snap("anvil");await use();
 await waitText(page,"dialogTitle","Joren the Blacksmith");await inspect("smith",2);
 await page.setViewportSize({width:390,height:844});await inspect("smith-portrait",2);
 await page.setViewportSize({width:844,height:390});
 await page.keyboard.press("ArrowDown");await page.keyboard.press("ArrowDown");
 assert.equal(await page.evaluate(()=>document.activeElement.textContent),"I'll investigate");
 await inspect("smith-focus",2);
 await page.getByRole("button",{name:"I'll investigate"}).tap();
 assert.equal(await page.locator("#actions").isVisible(),true,"landscape controls restored after rotation");
 await page.locator("#pauseBtn").tap();await page.locator("#saveBtn").tap();
 const quest=JSON.parse(await read(page));assert.equal(quest.zone,"forge");assert.equal(quest.quest,1);
 await page.locator("#resumeBtn").tap();
 await walk(page,"KeyS",()=>waitText(page,"hint","Exit to Hollowreach"));await use();
 await waitText(page,"location","Frostbridge Outpost");await quiet(page);await snap("return");
 await page.reload();await begin();
 const outside=JSON.parse(await read(page));
 assert.deepEqual([outside.zone,outside.x,outside.y,outside.quest],["village",849,448,1]);
 // Separate funded QA save. Exercise actual choices, including the guard
 // against buying an already equipped sword, then verify offline reload.
 const loadAt=async actor=>{
  await page.evaluate(([k,p])=>localStorage.setItem(k,JSON.stringify(p)),[key,actor]);
  await page.reload();await begin();await quiet(page);await use()
 };
 await loadAt({...quest,gold:91});
 await page.getByRole("button",{name:"Show me your wares"}).tap();
 await inspect("trade",2);
 await page.getByRole("button",{name:"Buy Tempered Sword"}).tap();
 const bought=JSON.parse(await read(page));
 assert.deepEqual([bought.weapon,bought.gold,bought.quest],["Tempered Steel Sword",26,1]);
 await page.reload();await begin();await quiet(page);await use();
 await page.keyboard.press("ArrowDown");await page.keyboard.press("Enter");
 await page.getByRole("button",{name:"Tempered Sword equipped"}).tap();
 assert.equal(JSON.parse(await read(page)).gold,26,"Sword is charged once");
 await loadAt({...outside,x:1210,y:665});
 await waitText(page,"dialogTitle","Mira the Innkeeper");
 await page.setViewportSize({width:568,height:320});await inspect("inn-compact",3);
 await page.locator("#closeDialog").tap();
 assert.equal(await page.locator("#dialog").isVisible(),false);
 await use();await page.keyboard.press("Escape");
 assert.equal(await page.locator("#dialog").isVisible(),false);
 await page.setViewportSize({width:844,height:390});
 assert.equal(await page.evaluate(()=>navigator.onLine),false);
 await writeFile(join(folder,"town.json"),JSON.stringify({poses,projected,dialogs,interior:[inside.x,inside.y],
  savedAtSmith:[quest.x,quest.y],return:[outside.x,outside.y],quest:outside.quest,offline:true},null,2));
 console.log("Phase 12 adventure PASS · five matched views, northern trail, watchstone, notice, Greenwood, workshop, indoor offline resume, orders, quest, manual save, exit and reload");
 console.log("Dialogue PASS ·",dialogs.length,"layouts, touch and keyboard, close and escape, sword purchase and repeat after offline reload");
 return projected
}
