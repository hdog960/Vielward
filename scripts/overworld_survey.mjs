import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { reviewVillagePreview, reviewVillageAdventure } from "./hollowreach_review.mjs";

// Use a Pages-style subpath so the test exercises the deployed worker scope.
const port = Number(process.env.VEILWARD_SURVEY_PORT || 8789);
const base = `http://127.0.0.1:${port}/Vielward/`;
const output = resolve(process.env.VEILWARD_SURVEY_OUTPUT || "artifacts/survey");
const documentRoot = await mkdtemp(join(tmpdir(), "veilward-survey-"));
const viewport = {width: 1136, height: 640};
const screenshots = [];
const pageErrors = [];
const failedRequests = [];
const anchors = {
 hollowreach: ["village", "joren"],
 northwatch: ["northwatch_plaza", "northwatch_stairs"],
 coldpine: ["colp_lodge", "colp_ridge"],
 frost_river: ["bridge_w", "north_bridge_w"],
 thawline: ["thaw_upper", "thaw_camp"],
 greenwood: ["greenwood_hearth", "hermit"],
 greenwood_falls: ["falls_e", "falls_overlook"],
 mossmere: ["island", "mossmere_w"],
 heatherwood: ["commons", "market", "heather_path"],
 old_crown: ["oldroad_tower", "oldroad_w"],
 smugglers: ["ravine_bridge_w", "cave_mouth"],
 worldscar: ["worldscar_ring", "worldscar_stairs"]
};
let server, browser, page;
const candidate = base;

async function firstInstall(tab) {
 // Open the manifest start_url. A preselected build can mask an extra
 // navigation between clients.claim() and our first offline cache read.
 let navigations = 0;
 const count = frame => { if (frame === tab.mainFrame()) navigations++; };
 tab.on("framenavigated", count);
 try {
  await tab.goto(candidate, {waitUntil: "load"});
  await tab.waitForFunction(() => navigator.serviceWorker.controller?.state === "activated");
  assert.equal(navigations, 1, "First installation must keep the launch document");
  assert.equal(tab.url(), candidate);
 } finally {
  tab.off("framenavigated", count);
 }
}

async function capture(id, point) {
 await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
 await page.screenshot({path: join(output, `${id}.jpg`), type: "jpeg", quality: 88,
  style: "#toast { visibility:hidden }", timeout: 45000});
 screenshots.push({id, ...(point || {}), viewport: page.viewportSize()});
 console.log(`Rendered ${id}`);
}

async function waitForServer() {
 for (let attempt = 0; attempt < 60; attempt++) {
  const response = await fetch(base).catch(() => null);
  if (response?.ok && (await response.text()).includes("THE WANDERER")) return;
  if (server.exitCode !== null) break;
  await new Promise(done => setTimeout(done, 100));
 }
 throw Error(`Could not serve Veilward at ${base}`);
}

const begin = () => page.getByRole("button", {name: "ENTER HOLLOWREACH"}).tap({timeout: 60000});
const tap = selector => page.locator(selector).tap();
const readSaveText = tab => tab.evaluate(() => localStorage.getItem("veilward-hollowreach-v01"));
const readSave = async () => JSON.parse(await readSaveText(page));
const compareSave = ({lastSave, ...save}) => save;
const jump = id => page.evaluate(async node => {
 await window.surveyStream.prepareNodeGround(node);
 const point = window.surveyStream.jumpToNode(node);
 if (window.surveyStream.blocked(point.x, point.y)) throw Error(`Blocked camera anchor ${node}`);
 return point;
}, id);

const visitWorkshop = () => page.evaluate(() => {
 const world = window.surveyStream;
 const entry = world.jumpToNode("joren");
 if (world.geometry.nearbyInteraction(entry.x, entry.y)?.id !== "joren_door")
  throw Error("The workshop inspection point must stay at the original doorstep");
 const solid = world.geometry.solids.find(solid => solid.id === "joren_building");
 const xs = solid.polygon.map(point => point[0]), ys = solid.polygon.map(point => point[1]);
 const left = Math.min(...xs), right = Math.max(...xs), bottom = Math.max(...ys);
 const x = left + (right - left) * .14, y = bottom + 98;
 if (world.blocked(x, y) || !world.blocked(x, bottom - 110))
  throw Error("The painted workshop frontage must preserve passable ground and the physical wall");
 Object.assign(world.player, {x, y, moving: false});
 world.warm(x, y, 2400, 1500);
 return {node: "joren", x, y};
});

const visitCliff = id => page.evaluate(async cliffId => {
 const world = window.surveyStream;
 const cliff = world.geometry.solids.find(solid => solid.id === cliffId);
 const pts = cliff.polygon;
 const midpoint = axis => pts.reduce((sum, point) => sum + point[axis], 0) / pts.length;
 if (!world.blocked(midpoint(0), midpoint(1))) throw Error(`Passable cliff interior ${cliffId}`);
 const foot = [(pts[2][0] + pts[3][0]) * .5, (pts[2][1] + pts[3][1]) * .5];
 const point = [160, 225, 320].map(offset => world.footprint.safePoint(foot[0], foot[1] + offset))
  .find(({x, y}) => !world.blocked(x, y));
 if (!point) throw Error(`No passable cliff view for ${cliffId}`);
 const unit = world.model.worldDesign.worldUnitScale;
 const distance = ({point: [x, y]}) => Math.hypot(point.x - x * unit, point.y - y * unit);
 const nearest = world.model.nodes.reduce((best, node) => distance(node) < distance(best) ? node : best);
 world.jumpToNode(nearest.id);
 await world.prepareGround(point.x, point.y);
 Object.assign(world.player, {...point, moving: false});
 const {zoom, anchorY, centerX = point.x} = world.framing(innerWidth, innerHeight);
 Object.assign(world.camera, {x: centerX - innerWidth / (2 * zoom), y: point.y - innerHeight * anchorY / zoom});
 world.warm(point.x, point.y, 2400, 1500);
 return {cliff: cliffId, ...point};
}, id);

const visitStoneFrontage = (id, node) => page.evaluate(async ({id, node}) => {
 const world = window.surveyStream;
 const plinth = world.geometry.solids.find(solid => solid.id === id);
 const xs = plinth.polygon?.map(point => point[0]), ys = plinth.polygon?.map(point => point[1]);
 const centerX = xs ? (Math.min(...xs) + Math.max(...xs)) / 2 : plinth.cx;
 const bottom = ys ? Math.max(...ys) : plinth.cy + plinth.radius;
 const centerY = ys ? (Math.min(...ys) + bottom) / 2 : plinth.cy;
 world.jumpToNode(node);
 const point = id === "mossmere_shrine"
  ? world.footprint.safePoint(centerX - plinth.radius - 94, centerY + 24)
  : world.footprint.safePoint(centerX, bottom + 92);
 if (!world.blocked(centerX, centerY) || world.blocked(point.x, point.y))
  throw Error(`The ${id} frontage must preserve the original plinth and passable approach`);
 Object.assign(world.player, {...point, moving: false});
 const {zoom,anchorY,centerX:cameraCenterX=point.x}=world.framing(innerWidth,innerHeight);
 const width=innerWidth/zoom,height=innerHeight/zoom;
 const cameraCenterY=point.y+height*(.5-anchorY);
 await world.prepareGround(cameraCenterX,cameraCenterY,width+400,height+400);
 Object.assign(world.camera,{x:cameraCenterX-width*.5,y:cameraCenterY-height*.5});
 world.warm(cameraCenterX,cameraCenterY,width+200,height+200);
 return {node, solid: id, ...point};
}, {id, node});

// Replay source centerlines through the production mover at a fixed
// frame interval. The disposable review player has no campaign save.
async function replayRoads() {
 return page.evaluate(() => {
  const world = window.surveyStream;
  return world.geometry.roads.map(road => {
   for (const [direction, points] of [["forward", road.path], ["reverse", road.path.slice().reverse()]]) {
    const [x, y] = points[0];
    if (world.blocked(x, y)) throw Error(`Blocked start of ${road.id} (${direction})`);
    Object.assign(world.player, {x, y, moving: false});
    for (const [targetX, targetY] of points.slice(1)) {
     let distance = Math.hypot(targetX - world.player.x, targetY - world.player.y);
     let budget = Math.ceil(distance / 8) + 36;
     while (distance > 1 && budget-- > 0) {
      world.move((targetX - world.player.x) / distance, (targetY - world.player.y) / distance,
       Math.min(.055, distance / 165));
      distance = Math.hypot(targetX - world.player.x, targetY - world.player.y);
     }
     if (distance > 1) throw Error(`Road replay stalled on ${road.id} (${direction}) at ${targetX},${targetY}`);
    }
   }
   return {route: road.id, crossing: road.crossing, directions: 2, length: road.total};
  });
 });
}

const routeVisit = (id, replayedDirections = 0, wet = false, fraction = .5) => page.evaluate(async ({id, replayedDirections, wet, position}) => {
 const world = window.surveyStream;
 const road = world.geometry.roads.find(edge => edge.crossing === id || edge.id === id);
 if (!road) throw Error(`Unknown material survey route ${id}`);
 world.jumpToNode(road.from);
 const span = wet && world.routeArt.crossings.find(item => item.id === road.id)?.wetSpan;
 if (wet && !span) throw Error(`Missing source-water span for ${id}`);
 const distance = span ? span.center : road.total * position;
 const [start, end, prior, length] = road.parts.find(([, , prior, length]) => prior + length >= distance);
 const fraction = (distance - prior) / length;
 const x = start[0] + (end[0] - start[0]) * fraction;
 const y = start[1] + (end[1] - start[1]) * fraction;
 if (world.blocked(x, y)) throw Error(`Blocked route camera for ${id}`);
 if (wet && world.geometry.waterFootprintAt(x, y)?.id !== road.waterway)
  throw Error(`Deck frame ${id} missed the source water footprint`);
 await world.prepareGround(x, y);
 Object.assign(world.player, {x, y, moving: false});
 const {zoom,anchorY,centerX=x}=world.framing(innerWidth,innerHeight);
 Object.assign(world.camera,{x:centerX-innerWidth/(zoom*2),y:y-innerHeight*anchorY/zoom});
 world.warm(x, y, 2400, 1500);
 return {route: road.id, deck: road.deck, x, y, replayedDirections, overSourceWater: wet};
}, {id, replayedDirections, wet, position: fraction});

try {
 await symlink(process.cwd(), join(documentRoot, "Vielward"), "dir");
 await mkdir(output, {recursive: true});
 server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", documentRoot], {stdio: "ignore"});
 await waitForServer();
 browser = await chromium.launch({executablePath: process.env.VEILWARD_CHROMIUM_PATH || undefined,
  args: ["--no-sandbox", "--disable-dev-shm-usage"]});
 const context = await browser.newContext({viewport, deviceScaleFactor: 1, hasTouch: true});
 await context.addInitScript(()=>{
  if(typeof Worker!=="function")return;
  const send=Worker.prototype.postMessage;
  const crops=window.legacyTerrainWorkerCrops=[];
  Worker.prototype.postMessage=function(message,...rest){
   if(message?.columns>1){
    const worker=this;
    const capture=({data})=>{
     if(data?.id!==message.id)return;
     worker.removeEventListener("message",capture);
     for(const bitmap of data.bitmaps??[])crops.push([message.columns,bitmap.width,bitmap.height])
    };
    worker.addEventListener("message",capture)
   }
   return send.call(this,message,...rest)
  };
 });
 page = await context.newPage();
 page.setDefaultTimeout(60000);
 page.on("pageerror", error => pageErrors.push(error.message));
 page.on("requestfailed", request => {
  const url = new URL(request.url());
  failedRequests.push({path: url.pathname + url.search, error: request.failure()?.errorText});
 });
 const launch = await fetch(base).then(response => response.text());
 const build = launch.match(/<title>[^<]*\bv(\d+\.\d+\.\d+)/)?.[1];
 assert.ok(build, "Launch page must identify its build");
 await firstInstall(page);
 const requiredNotCached = await page.evaluate(async () => {
  const urls = [...document.scripts].map(script => script.src).filter(Boolean);
  const assets = await Promise.all(urls.map(async url => (await caches.match(url)) ? null : url));
  return assets.filter(Boolean);
 });
 assert.deepEqual(requiredNotCached, [], "Every versioned script must be available offline");

 await context.setOffline(true);
 await page.reload({waitUntil: "load"});
 await begin();
 await capture("legacy-hollowreach");
 await page.keyboard.down("KeyW");
 await page.waitForTimeout(290);
 await page.keyboard.up("KeyW");
 await page.keyboard.press("KeyE");
 await page.getByRole("heading", {name: "Joren the Blacksmith"}).waitFor();
 await page.getByRole("button", {name: "I'll investigate"}).tap();
 assert.equal((await readSave()).quest, 1, "Joren starts the supplies quest offline");
 assert.equal(await page.locator("#questText").textContent(),"Cross the bridge south of the square to reach Greenwood.",
  "The first objective directs the player to the original Greenwood exit");
 await page.keyboard.down("KeyD");
 await page.waitForTimeout(500);
 await page.keyboard.up("KeyD");
 await tap("#pauseBtn");
 await tap("#saveBtn");
 const save = await readSave();
 assert.equal(save.zone, "village");
 assert.ok(save.x > 925, "Keyboard movement must persist after save");
 await tap("#resumeBtn");
 await page.reload({waitUntil: "load"});
 await begin();
 assert.deepEqual(compareSave(await readSave()), compareSave(save), "Adventure save must survive offline reload");

 // Record the runtime instance through its existing factory before entering
 // through the UI. Camera visits below start at actual passable source nodes.
 await page.evaluate(() => {
  const create = window.VeilwardWorldStream.create;
  window.VeilwardWorldStream.create = function (...args) {
   return window.surveyStream = create.apply(this, args);
  };
 });
 await tap("#pauseBtn");
 await tap("#worldPreviewBtn");
 await page.locator("#pause").waitFor({state: "hidden"});
 const previewEntrySave = await readSaveText(page);
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.winterSceneryReady), true);
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.landmarkSceneryReady), true);
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.watchtowerNativeReady), true, "Both native Old Crown masonry paintings must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.northwatchMemorialReady), true, "The original Northwatch tree memorial must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.worldscarStonesReady), true, "All original Worldscar standing stone profiles must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.thawCampSceneryReady), true, "The Thawline shelter and provision stack must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.coldpineLodgeSceneryReady&&window.VeilwardIllustration.coldpineLodgeSprucesReady), true, "The native Coldpine lodge, firewood and spruce must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.hollowreachCottagesReady&&window.VeilwardRasterPilot.hollowreachShelterbeltReady), true, "The native Hollowreach cottages, terrace walls and shelterbelt must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.smugglersThresholdReady&&window.VeilwardRasterPilot.smugglersSceneryReady), true, "The native cave threshold, brazier and fuel must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.marketStallsReady), true, "Both market tent paintings must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRasterPilot.workshopSceneryReady), true, "Workshop artwork must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRoutes.materialsReady), true, "Authored route materials must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRoutes.ascentStonesReady), true, "The original painted ascent stones must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardWoodlandArt.fallsFlightsReady),true,"All five native Falls flights must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardRoutes.crownEastFlightsReady),true,"The five Old Crown limestone flights must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRoutes.memorialStonesReady), true, "The four memorial tread profiles must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRoutes.northwatchFlightsReady), true, "The six original Northwatch stair flights must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardRoutes.worldscarStonesReady), true, "The original Worldscar tread profiles must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardTerrainArt.regionalGroundReady), true, "Authored terrain must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.closeBaseGroundReady),true,"Native woodland and meadow base terrain must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.heatherwoodMeadowFloorReady),false,"Hollowreach entry does not decode the distant Heatherwood floor");
 assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.coldpineOpenGroundReady),false,"Hollowreach entry does not decode the distant Coldpine floor");
 assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.closeWetlandGroundReady),true,"Native wetland soil must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.closeScreeGroundReady),true,"Native shale and scree base terrain must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.closeWinterGroundReady),true,"Native snow, frost and thaw soil must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardTerrainArt.sceneGroundReady), true, "Scene ground must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardHollowreachArt.bridgeDeckReady),true,"Frostbridge timber must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardHollowreachArt.frostbridgeCrossingReady&&window.VeilwardIllustration.frostbridgeFirsReady),true,"The native Frostbridge timber, stone, ice shelves and rooted firs must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardIllustration.heatherwoodTrackHabitatReady),true,"The native north-track trees and heather must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardHollowreachArt.northwatchDeckReady),true,"Northwatch timber and masonry must decode offline");
 const winter = await page.evaluate(() => window.surveyStream.art.diagnostics());
 assert.equal(winter.gameplayGround.length, 15, "The retained full-density ground paintings must decode offline");
 assert.equal(winter.regionalGround.length,385,"Native ground covers the original shores, landings, and regional routes");
 const hollowreachEntrySources=[
  "./assets/veilward_hollowreach_square_yard.webp?v=1",
  "./assets/veilward_hollowreach_square_flagstones.webp?v=1",
  "./assets/veilward_hollowreach_east_lane_ground.webp?v=1",
  "./assets/veilward_hollowreach_south_snow.webp?v=1",
  "./assets/veilward_hollowreach_northern_road.webp?v=1"
 ];
 assert.deepEqual(winter.residentGroundSources,hollowreachEntrySources,
  "Hollowreach must open with the cottage yard and its exit paintings prepared");
 const cameraScale = await page.evaluate(() => {
  const stream = window.surveyStream;
  return {zoom: stream.framing(innerWidth,innerHeight).zoom, pixelsPerChunk: stream.stats().tilePixels, chunkWidth:stream.size};
 });
 assert.ok(cameraScale.zoom*cameraScale.chunkWidth/cameraScale.pixelsPerChunk<=1.05, "The terrain cache must cover the normal camera at close to one texel per CSS pixel");
 for(const {width,height,sourceWidth,sourceHeight} of [...winter.gameplayGround,...winter.regionalGround])
  assert.ok(Math.max(width/sourceWidth,height/sourceHeight)*cameraScale.zoom<=1, "Detail artwork must stay within its native pixel density at game zoom");
 assert.equal(winter.hollowreachLandscape, true, "The Hollowreach journey must load offline and use the source bridge");
 const spruceContacts = await page.evaluate(() => {
  const canvas=document.createElement("canvas");
  canvas.width=320;canvas.height=320;
  const context=canvas.getContext("2d");
  const art=window.VeilwardHollowreachArt;
  const alphas=[];
  for(let variant=0;variant<5;variant++)for(const flipped of [false,true]){
   context.setTransform(1,0,0,1,0,0);
   context.clearRect(0,0,320,320);
   const tree={x:variant*29,y:0,radius:59,variant:flipped?1:0};
   context.translate(160-tree.x,290);
   art.paintWinterTree(context,tree);
   alphas.push(context.getImageData(160,290,1,1).data[3]);
  }
  return alphas;
 });
 assert.ok(spruceContacts.every(alpha=>alpha>=128), `Every winter spruce must reach its footpoint: ${spruceContacts}`);
 const nativeCanopies=await page.evaluate(()=>{
  const world=window.surveyStream;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=320;
  const ctx=canvas.getContext("2d");
  return [
   ["grove_193_205",42562,45184],
   ["grove_116_123",25680,27228],
   ["grove_244_85",53772,18765]
  ].map(([id,x,y])=>{
   const root=world.footprint.groves([x-25,y-25,x+25,y+25]).find(tree=>tree.id===id);
   if(!root||!world.blocked(root.x,root.y))throw Error("The painted trunk must sit at its original solid root");
   const bounds=[root.x-101,root.y-218,root.x+101,root.y+83];
   const poses=[-1,1].map(side=>{
    const player={x:root.x,y:root.y+side*(root.radius+36)};
    if(world.blocked(player.x,player.y,21))throw Error("The tree-depth camera must stand on passable ground");
    return ["back","front"].map(pass=>{
     ctx.resetTransform();
     ctx.clearRect(0,0,320,320);
     ctx.translate(160-root.x,268-root.y);
     world.illustration.drawDynamicForest(ctx,bounds,player,pass);
     return ctx.getImageData(160,268,1,1).data[3]
    })
   });
   return {id,behind:poses[0],ahead:poses[1]}
  })
 });
 assert.ok(nativeCanopies.every(({behind,ahead})=>behind[0]===0&&behind[1]>=120&&ahead[0]>=225&&ahead[1]===0),
  `Native alders, pines and saplings must use the correct live depth at their roots: ${JSON.stringify(nativeCanopies)}`);
 const ravinePlantContacts=await page.evaluate(async()=>{
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=1;
  const ctx=canvas.getContext("2d");
  const contacts=[];
  for(const name of ["scrub","junipers"]){
   const atlas=new Image();atlas.src=`./assets/veilward_ravine_${name}.webp?v=1`;
   await atlas.decode();
   for(let cell=0;cell<3;cell++){
    ctx.clearRect(0,0,1,1);
    ctx.drawImage(atlas,cell*640+320,414,1,1,0,0,1,1);
    contacts.push(ctx.getImageData(0,0,1,1).data[3])
   }
  }
  return contacts
 });
 assert.ok(ravinePlantContacts.every(alpha=>alpha>=200),`The Ravine plant feet must stay opaque at their field contacts: ${ravinePlantContacts}`);
 assert.ok(winter.hollowreachVergeCount >= 8, "The east lane and banks must have distinct dry-ground verges");
 assert.ok(winter.hollowreachShoreCount >= 3, "The weathered shelves must meet the original river banks");
 assert.equal(winter.woodlandJourney, true, "The woodland journey must decode offline and resolve the source Falls bridge");
 assert.equal(winter.woodlandFallsDeck, true, "The new Falls masonry must decode offline");
 assert.equal(winter.woodlandRouteFloor, true, "The woodland approach paintings must decode offline");
 assert.equal(winter.woodlandRouteGround.length, 7, "Six native paintings cover seven placements including the southern fork");
 assert.ok(await page.evaluate(()=>window.surveyStream.illustration.stats().woodlandBankCount>=30),
  "The four woodland approaches must retain dry, unobstructed planting sites");
 for(const {width,height,sourceWidth,sourceHeight} of winter.woodlandRouteGround)
  assert.ok(Math.max(width/sourceWidth,height/sourceHeight)*cameraScale.zoom<=1.08,
   "The woodland and Falls ground must stay near its native pixel density at game zoom");
 assert.ok(winter.woodlandVerges >= 10, "The woodland verges must sit on scenery ground outside the walking lines");
 assert.ok(winter.woodlandShelves >= 2, "The Falls shelves must tie into their dry banks");
 assert.ok(winter.mossmereReeds >= 30, "Mossmere must have real dry shore planting without blocking the crossings");
 assert.ok(winter.mossmerePads >= 20, "Mossmere must carry rooted shore detail and floating pads on its actual water");
 assert.equal(await page.evaluate(() => window.surveyStream.illustration.stats().composedLookout), true, "The painted lookout must replace the legacy patch layers");
 assert.equal(await page.evaluate(() => window.surveyStream.art.diagnostics().sourceFallsRapids), true, "The artwork must decode offline and sit inside the source water channel");
 assert.equal(await page.evaluate(() => window.surveyStream.raster.stats().composedCourt), true, "The painted forecourt must replace the rows of repeated flagstones");
 assert.equal(await page.evaluate(() => window.surveyStream.routeArt.naturalTreads), true, "Variable road surfaces must render");
 assert.equal(await page.evaluate(() => window.VeilwardTerrainArt.shoreSceneryReady), true, "Shore artwork must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardTerrainArt.waterMaterialsReady), true, "Water artwork must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardTerrainArt.cliffSceneryReady), true, "Cliff artwork must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardIllustration.habitatReady), true, "Habitat artwork must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardIllustration.waystonesReady), true, "Worldscar cairns must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardIllustration.ravineFeaturesReady), true, "Ravine markers and mineral outcrops must decode offline");
 assert.equal(await page.evaluate(() => window.VeilwardGreenwoodArt.paintedReady), true);
 assert.equal(await page.evaluate(() => window.VeilwardGreenwoodArt.woodlandSceneryReady), true);
 await tap("#pauseBtn");
 await tap("#reviewAtlasBtn");
 assert.equal(await page.locator(".reviewRegion").count(), 12);
 await capture("atlas");
 assert.equal(await page.locator("#worldReview").isVisible(), true, "Opening the atlas must not activate a region under the same touch");
 await tap('.reviewRegion[aria-label="Explore Greenwood"]');
 await page.locator("#worldReview").waitFor({state: "hidden"});
 const arrival = await page.evaluate(() => ({x: window.surveyStream.player.x, y: window.surveyStream.player.y}));
 assert.deepEqual(arrival, {x: 43620, y: 25800}, "The atlas card must visit the original Greenwood clearing");
 await tap("#pauseBtn");
 await tap("#reviewAtlasBtn");
 await tap('.reviewRegion[aria-label="Explore Heatherwood Commons"]');
 await page.locator("#worldReview").waitFor({state:"hidden"});
 const market = await page.evaluate(() => {
  const world=window.surveyStream;
  const {x,y}=world.player;
  const prepared=world.art.diagnostics().residentGroundSources.includes("./assets/veilward_heatherwood_market_road_ground.webp?v=1");
  return {x,y,prepared};
 });
 assert.deepEqual(market,{x:63900,y:41520,prepared:true},"The atlas must prepare the ground before visiting the original market");
 assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.heatherwoodMeadowFloorReady),true,"The Heatherwood meadow must prepare on actual offline atlas travel");
 const marketDepth=await page.evaluate(()=>{
  const world=window.surveyStream;
  return world.setpieces.objects.filter(stall=>stall.anchor==="market"&&stall.kind==="market_stall").map(stall=>{
   const canvas=document.createElement("canvas");canvas.width=96;canvas.height=134;
   const ctx=canvas.getContext("2d",{willReadFrequently:true});
   const measure=(x,y)=>{
    ctx.resetTransform();ctx.clearRect(0,0,96,134);ctx.translate(48-x,117-y);
    const drawn=world.raster.drawArchitectureForeground(ctx,{x,y},world.setpieces.objects);
    const visible=ctx.getImageData(0,0,96,134).data.some((alpha,i)=>i%4===3&&alpha>150);
    return [!world.blocked(x,y),drawn,visible]
   };
   return {x:stall.x,y:stall.y,collision:world.blocked(stall.x,stall.y),
    behind:measure(stall.x-30,stall.y-79),front:measure(stall.x,stall.y+122)}
  })
 });
 assert.deepEqual(marketDepth,[
  {x:63820,y:41280,collision:true,behind:[true,1,true],front:[true,0,false]},
  {x:64220,y:41600,collision:true,behind:[true,1,true],front:[true,0,false]}
 ],"The two native market roofs must share their original collision and the actor's live depth");
 await tap("#pauseBtn");
 await tap("#reviewAtlasBtn");
 await tap(`.reviewRegion[aria-label="Explore Smuggler's Ravine"]`);
 await page.locator("#worldReview").waitFor({state:"hidden"});
 const cave = await page.evaluate(() => {
  const world=window.surveyStream;
  const {x,y}=world.player;
  const prepared=world.art.diagnostics().residentGroundSources.includes("./assets/veilward_market_cave_shelf_ground.webp?v=1");
  return {x,y,prepared};
 });
 assert.deepEqual(cave,{x:66600,y:37320,prepared:true},"The atlas must prepare the approach before visiting the original cave threshold");

 for (const [region, nodes] of Object.entries(anchors)) {
  for (const node of nodes) await capture(`${region}-${node}`, await jump(node));
 }
 await capture("hollowreach-workshop-frontage", await visitWorkshop());
 await capture("northwatch-memorial-frontage", await visitStoneFrontage("northwatch_plinth", "northwatch_plaza"));
 await capture("old_crown-watchtower-frontage", await visitStoneFrontage("old_crown_tower", "oldroad_tower"));
 await capture("worldscar-standing-stone", await visitStoneFrontage("worldscar_pillar_w", "worldscar_ring"));
 await capture("mossmere-sanctuary-frontage", await visitStoneFrontage("mossmere_shrine", "island"));
 for (const id of ["northwatch_cliff_face", "worldscar_cliff_face", "ravine_cliff_face", "colpine_cliff_face"])
  await capture(`cliff-${id}`, await visitCliff(id));
 const routeReplays = await replayRoads();
 await page.waitForFunction(()=>typeof createImageBitmap!=="function"||
  window.surveyStream.art.diagnostics().groundBitmapCount>0);
 const {groundBitmapCount,groundBitmapLimit}=await page.evaluate(()=>window.surveyStream.art.diagnostics());
 assert.ok(groundBitmapLimit<=5&&groundBitmapCount<=groundBitmapLimit,"Detailed artwork must stay within the shared bitmap cache");
 await page.waitForFunction(()=>window.legacyTerrainWorkerCrops?.some(([columns,width,height])=>
  columns===2&&width===1672&&height===941));
 assert.equal(routeReplays.length, 65);
 const crossings = routeReplays.filter(road => road.crossing);
 assert.equal(crossings.length, 7);
 for (const road of crossings)
  await capture(`crossing-${road.crossing}`, await routeVisit(road.crossing, road.directions));
 for (const road of crossings)
  await capture(`span-${road.crossing}`, await routeVisit(road.crossing, road.directions, true));
 for (const [name, id, position] of [
  ["winter-square-outlet", "village--bridge_w", .09],
  ["winter-east-lane", "village--bridge_w", .45],
  ["winter-east-ridge", "village--bridge_w", .77],
  ["winter-frostbridge-approach", "frostbridge_main", .26]
 ]) await capture(name, await routeVisit(id, 2, false, position));
 for (const [name,id,position] of [
  ["woodland-thawline-exit", "thaw_upper--greenwood_gate", .20],
  ["woodland-gate-approach", "thaw_upper--greenwood_gate", .82],
  ["woodland-hearth-trail", "greenwood_gate--greenwood_hearth", .59],
  ["woodland-south-grove", "greenwood_south--greenwood_hearth", .51],
  ["woodland-overlook-trail", "falls_overlook--greenwood_south", .22]
 ]) await capture(name, await routeVisit(id, 2, false, position));
 for (const [name,id,position] of [
  ["mossmere-west-shallows", "mossmere_west_footbridge", .19],
  ["mossmere-island-causeway", "mossmere_east_causeway", .14]
 ]) await capture(name, await routeVisit(id, 2, false, position));
 for (const id of ["falls_e--falls_overlook", "northwatch_stairs--northwatch_plaza", "worldscar_stairs--worldscar_ring"])
  await capture(`stair-${id}`, await routeVisit(id, 2));
 const counts = await page.evaluate(() => {
  const stream = window.surveyStream;
  const reachable = stream.model.nodes.filter(node => {
   const unit = stream.model.worldDesign.worldUnitScale;
   const {x, y} = stream.footprint.safePoint(...node.point.map(coordinate => coordinate * unit));
   return !stream.blocked(x, y);
  });
  return {regions: stream.model.regions.length, nodes: reachable.length,
   routes: stream.geometry.roads.length, crossings: stream.geometry.roads.filter(edge => edge.crossing).length};
 });
 assert.deepEqual(counts, {regions: 12, nodes: 48, routes: 65, crossings: 7});
 await tap("#pauseBtn");
 await tap("#lightPreviewBtn");
 await capture("night-hollowreach", await jump("joren"));
 await capture("night-greenwood-falls", await jump("falls_overlook"));
 await tap("#pauseBtn");
 await tap("#lightPreviewBtn");
 await page.setViewportSize({width: 844, height: 390});
 await capture("phone-greenwood-falls", await jump("falls_overlook"));
 await capture("phone-hollowreach", await jump("joren"));
 assert.equal(await readSaveText(page), previewEntrySave, "The survey must leave the adventure save byte-identical");

 const adventure = await context.newPage();
 adventure.on("pageerror", error => pageErrors.push(error.message));
 await adventure.goto(candidate, {waitUntil: "load"});
 await adventure.getByRole("button", {name: "ENTER HOLLOWREACH"}).tap();
 await adventure.keyboard.down("KeyS");
 await adventure.waitForTimeout(450);
 await adventure.keyboard.up("KeyS");
 await adventure.locator("#pauseBtn").tap();
 await adventure.locator("#saveBtn").tap();
 const advancedSave = await readSaveText(adventure);
 assert.ok(JSON.parse(advancedSave).y > JSON.parse(previewEntrySave).y,
  "The second tab must save a new position offline");
 await page.goto("about:blank", {waitUntil: "load"});
 assert.equal(await readSaveText(adventure), advancedSave,
  "Leaving an older preview tab must preserve the second tab's newer campaign bytes");
 await context.close();

 // The same CSS-sized camera must stay crisp on a higher-density screen.
 const highDensity = await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true});
 page = await highDensity.newPage();
 page.setDefaultTimeout(60000);
 page.on("pageerror", error => pageErrors.push(error.message));
 await firstInstall(page);
 await highDensity.setOffline(true);
 await page.reload({waitUntil:"load"});
 await begin();
 const canvasPixels = () => page.locator("#game").evaluate(canvas => [canvas.width,canvas.height]);
 assert.deepEqual(await canvasPixels(),[844,390],"The legacy adventure keeps its original canvas size");
 await page.evaluate(() => {
  const create = window.VeilwardWorldStream.create;
  window.VeilwardWorldStream.create = function (...args) {
   return window.surveyStream = create.apply(this,args);
  };
 });
 await tap("#pauseBtn");
 await tap("#worldPreviewBtn");
 await page.waitForFunction(() => document.querySelector("#game").width===1688);
 const backingPixels = await canvasPixels();
 assert.deepEqual(backingPixels,[1688,780]);
 await capture("phone-high-density-greenwood-falls",{...await jump("falls_e"),backingPixels,deviceScaleFactor:2});
 assert.ok(await page.evaluate(()=>window.surveyStream.art.diagnostics().workerGroundSheets>0),
  "Chromium must prepare regional terrain through the cached worker while offline");
 await capture("phone-high-density-winter-ridge",{
  ...await routeVisit("village--bridge_w",2,false,.77),backingPixels,deviceScaleFactor:2
 });
 await capture("phone-high-density-mossmere",{
  ...await visitStoneFrontage("mossmere_shrine","island"),backingPixels,deviceScaleFactor:2
 });
 await capture("phone-high-density-heatherwood",{...await jump("market"),backingPixels,deviceScaleFactor:2});
 await capture("phone-high-density-hollowreach-square",{...await jump("village"),backingPixels,deviceScaleFactor:2});
 await capture("phone-high-density-greenwood-hearth",{...await jump("greenwood_hearth"),backingPixels,deviceScaleFactor:2});
 await capture("phone-high-density-smugglers-ravine",{...await jump("cave_mouth"),backingPixels,deviceScaleFactor:2});
 await capture("phone-high-density-worldscar",{...await jump("worldscar_ring"),backingPixels,deviceScaleFactor:2});
 await capture("phone-high-density-northwatch",{...await jump("northwatch_plaza"),backingPixels,deviceScaleFactor:2});
 await capture("phone-high-density-coldpine",{...await jump("colp_ridge"),backingPixels,deviceScaleFactor:2});
 await capture("phone-high-density-frostbridge",{...await jump("bridge_w"),backingPixels,deviceScaleFactor:2});
 await capture("phone-high-density-thawline",{...await jump("thaw_upper"),backingPixels,deviceScaleFactor:2});
 await capture("phone-high-density-old-crown",{
  ...await visitStoneFrontage("old_crown_tower","oldroad_tower"),backingPixels,deviceScaleFactor:2
 });
 const preparedSources=new Set();
 for (const [name, id, position, ground] of [
  ["coldpine-native-lodge-court", "colp_lodge--colp_ridge", .014, "coldpine_lodge_court"],
  ["coldpine-lodge-rise", "colp_lodge--colp_ridge", .26, "coldpine_ridge_wind_shelves"],
  ["coldpine-middle-pass", "colp_lodge--colp_ridge", .48, "coldpine_ridge_wind_shelves"],
  ["coldpine-upper-pass", "colp_lodge--colp_ridge", .73, "coldpine_ridge_wind_shelves"],
  ["coldpine-native-saddle-crest", "colp_lodge--colp_ridge", .987, "coldpine_saddle_crest"],
  ["coldpine-east-saddle", "colp_ridge--north_bridge_w", .14, "coldpine_pass_saddle"],
  ["coldpine-wind-gap", "colp_ridge--north_bridge_w", .38, "coldpine_pass_saddle"],
  ["coldpine-gorge-descent", "colp_ridge--north_bridge_w", .62, "coldpine_pass_lower_shelf"],
  ["coldpine-span-approach", "colp_ridge--north_bridge_w", .86, "coldpine_pass_lower_shelf"],
  ["worldscar-lower-foothill", "worldscar_foothill--worldscar_stairs", .22],
  ["worldscar-upper-foothill", "worldscar_foothill--worldscar_stairs", .69],
  ["worldscar-lower-flight", "worldscar_stairs--worldscar_ring", .24, "worldscar_stair_landings"],
  ["worldscar-stair-landing", "worldscar_stairs--worldscar_ring", .46, "worldscar_stair_landings"],
  ["worldscar-upper-flight", "worldscar_stairs--worldscar_ring", .69, "worldscar_stair_landings"],
  ["worldscar-outlook-approach", "worldscar_ring--worldscar_outlook", .34],
  ["worldscar-outlook-transition", "worldscar_ring--worldscar_outlook", .52],
  ["worldscar-outlook-shelf", "worldscar_ring--worldscar_outlook", .70]
 ]) {
  const visit=await routeVisit(id,2,false,position);
  if(ground){
   const source=`./assets/veilward_${ground}.webp?v=1`;
   const resident=await page.evaluate(()=>window.surveyStream.art.diagnostics().residentGroundSources);
   assert.ok(resident.includes(source),`The native ground must be resident at ${name}`);
   preparedSources.add(source);
  }
  await capture(name,{...visit,backingPixels,deviceScaleFactor:2});
 }
 for(const [name,x,y] of [
  ["coldpine-wind-shelf-softer-snow",15250,8630],
  ["coldpine-wind-shelf-granite-bench",15463,8183],
  ["coldpine-wind-shelf-ridge-turn",15891,7287],
  ["coldpine-wind-shelf-western-return",15517,7855]
 ]){
  const point=await page.evaluate(async ([x,y])=>{
   const world=window.surveyStream;
   const point=world.footprint.safePoint(x,y);
   if(world.blocked(point.x,point.y))throw Error("The existing Coldpine rise must stay passable");
   Object.assign(world.player,point,{moving:false});
   const {zoom,anchorY,centerX=point.x}=world.framing(innerWidth,innerHeight);
   Object.assign(world.camera,{x:centerX-innerWidth/(zoom*2),y:point.y-innerHeight*anchorY/zoom});
   await world.prepareGround(point.x,point.y,innerWidth/zoom+700,innerHeight/zoom+800);
   world.warm(point.x,point.y,1900,1050);
   return {...point,zoom,sources:world.art.diagnostics().residentGroundSources};
  },[x,y]);
  assert.ok(point.sources.includes("./assets/veilward_coldpine_ridge_wind_shelves.webp?v=1"),
   `The native Coldpine shelf must be ready at ${name}`);
  assert.equal(point.zoom,.78,"The exposed ridge retains the standard walking camera");
  await capture(name,{...point,backingPixels,deviceScaleFactor:2});
 }
 for(const [name,id,position] of [
  ["heatherwood-mossmere-exit","mossmere_e--commons",.16],
  ["heatherwood-wet-meadow","mossmere_e--commons",.49],
  ["heatherwood-commons-approach","mossmere_e--commons",.82],
  ["heatherwood-commons-verge","commons--heather_path",.16],
  ["heatherwood-heath-rise","commons--heather_path",.49],
  ["heatherwood-heath-shelf","commons--heather_path",.82],
  ["heatherwood-ravine-heath","heather_path--ravine_w",.16],
  ["heatherwood-ravine-shelf","heather_path--ravine_w",.49],
  ["heatherwood-ravine-edge","heather_path--ravine_w",.82],
  ["heatherwood-market-commons-edge","commons--market",.13],
  ["heatherwood-market-dry-grit","commons--market",.37],
  ["heatherwood-market-traveled-ground","commons--market",.61],
  ["heatherwood-market-yard-verge","commons--market",.85],
  ["heatherwood-market-native-apron","commons--market",.964],
  ["heatherwood-market-native-clay-exit","market--cave_mouth",.109],
  ["market-cave-east-exit","market--cave_mouth",.15],
  ["market-cave-shelf","market--cave_mouth",.48],
  ["market-cave-threshold","market--cave_mouth",.81],
  ["heath-greenwood-heather-edge","heather_path--greenwood_east",.08],
  ["heath-greenwood-old-turf","heather_path--greenwood_east",.22],
  ["heath-greenwood-upland-stone","heather_path--greenwood_east",.36],
  ["heath-greenwood-old-crown","heather_path--greenwood_east",.50],
  ["heath-greenwood-copper-litter","heather_path--greenwood_east",.64],
  ["heath-greenwood-fern-loam","heather_path--greenwood_east",.78],
  ["heath-greenwood-woodland-floor","heather_path--greenwood_east",.92],
  ["frostbridge-west-drift","bridge_w--bridge_e",.155],
  ["frostbridge-west-landing","bridge_w--bridge_e",.405],
  ["frostbridge-east-landing","bridge_w--bridge_e",.652],
  ["frostbridge-east-thaw","bridge_w--bridge_e",.90],
  ["thawline-east-drift","bridge_e--thaw_upper",.155],
  ["thawline-drift-slate","bridge_e--thaw_upper",.49],
  ["thawline-melt-pockets","bridge_e--thaw_upper",.825],
  ["thawline-snow-rims","thaw_upper--greenwood_gate",.12],
  ["thawline-camp-gravel","thaw_upper--greenwood_gate",.31],
  ["thawline-woodland-loam","thaw_upper--greenwood_gate",.50],
  ["thawline-woodland-verge","thaw_upper--greenwood_gate",.69],
  ["worldscar-descent-upper-flight","worldscar_ring--worldscar_return",.13],
  ["worldscar-descent-slate-shoulder","worldscar_ring--worldscar_return",.38],
  ["worldscar-descent-weathered-landing","worldscar_ring--worldscar_return",.63],
  ["worldscar-descent-scree-rim","worldscar_ring--worldscar_return",.88],
  ["falls-west-glade","falls_w--falls_e",.08],
  ["falls-stone-terrace","falls_w--falls_e",.45],
  ["falls-east-fork","falls_w--falls_e",.81],
  ["falls-bank-north-trail","ford_w--falls_w",.89],
  ["falls-bank-south-trail","falls_w--mossmere_w",.125],
  ["crown-grade-shale","worldscar_return--oldroad_e",.095],
  ["crown-grade-dry-ridge","worldscar_return--oldroad_e",.29],
  ["crown-grade-fractured-shoulder","worldscar_return--oldroad_e",.49],
  ["crown-grade-old-track","worldscar_return--oldroad_e",.69],
  ["crown-grade-limestone-verge","worldscar_return--oldroad_e",.89],
  ["ravine-rim-upper-lip","worldscar_return--ravine_high",.082],
  ["ravine-rim-exposed-bed","worldscar_return--ravine_high",.251],
  ["ravine-rim-split-stone","worldscar_return--ravine_high",.418],
  ["ravine-rim-ochre-bench","worldscar_return--ravine_high",.585],
  ["ravine-rim-inner-rim","worldscar_return--ravine_high",.752],
  ["ravine-rim-lower-slate","worldscar_return--ravine_high",.919],
  ["hollowreach-east-yard","village--bridge_w",.16],
  ["hollowreach-east-drift","village--bridge_w",.36],
  ["hollowreach-east-slate","village--bridge_w",.545],
  ["northwatch-west-approach","north_bridge_w--north_bridge_e",.17],
  ["northwatch-channel-banks","north_bridge_w--north_bridge_e",.49],
  ["northwatch-east-approach","north_bridge_w--north_bridge_e",.81],
  ["northwatch-stair-approach","north_bridge_e--northwatch_stairs",.51],
  ...[.087,.239,.390,.543,.704,.869].map((at,index)=>
   [`northwatch-native-memorial-flight-${index+1}`,"northwatch_stairs--northwatch_plaza",at]),
  ["northwatch-lower-memorial-steps","northwatch_stairs--northwatch_plaza",.18],
  ["northwatch-memorial-wind-cut","northwatch_stairs--northwatch_plaza",.49],
  ["northwatch-upper-memorial-steps","northwatch_stairs--northwatch_plaza",.80],
  ["northwatch-memorial-limestone-landing","northwatch_stairs--northwatch_plaza",.978],
  ["northwatch-ridge-loop-exit","northwatch_plaza--northwatch_loop",.16],
  ["northwatch-ridge-loop-shoulder","northwatch_plaza--northwatch_loop",.49],
  ["northwatch-ridge-loop-saddle","northwatch_plaza--northwatch_loop",.83],
  ["northwatch-loop-stair-head","northwatch_loop--northwatch_stairs",.075],
  ["northwatch-loop-upper-flight","northwatch_loop--northwatch_stairs",.285],
  ["northwatch-loop-drifted-landing","northwatch_loop--northwatch_stairs",.50],
  ["northwatch-loop-lower-flight","northwatch_loop--northwatch_stairs",.71],
  ["northwatch-loop-stair-foot","northwatch_loop--northwatch_stairs",.92],
  ["east-ridge-snow-saddle","northwatch_loop--east_ridge",.114],
  ["east-ridge-slate-turn","northwatch_loop--east_ridge",.373],
  ["east-ridge-wind-shelf","northwatch_loop--east_ridge",.631],
  ["east-ridge-snowline","northwatch_loop--east_ridge",.891],
  ["east-ridge-thaw-bank","east_ridge--north_woods",.157],
  ["east-ridge-fir-threshold","east_ridge--north_woods",.49],
  ["east-ridge-north-woods","east_ridge--north_woods",.826],
  ["northwatch-pass-memorial-exit","northwatch_plaza--worldscar_outlook",.031],
  ["northwatch-pass-limestone-shelf","northwatch_plaza--worldscar_outlook",.082],
  ["northwatch-pass-glacial-cut","northwatch_plaza--worldscar_outlook",.133],
  ["northwatch-pass-wind-cut","northwatch_plaza--worldscar_outlook",.184],
  ["northwatch-pass-white-benches","northwatch_plaza--worldscar_outlook",.235],
  ["northwatch-pass-iron-seam","northwatch_plaza--worldscar_outlook",.286],
  ["northwatch-pass-first-turn","northwatch_plaza--worldscar_outlook",.337],
  ["northwatch-upper-snow-turn","northwatch_plaza--worldscar_outlook",.386],
  ["northwatch-upper-snow-window","northwatch_plaza--worldscar_outlook",.437],
  ["northwatch-upper-blue-slate","northwatch_plaza--worldscar_outlook",.488],
  ["northwatch-upper-lichen-bench","northwatch_plaza--worldscar_outlook",.539],
  ["northwatch-upper-iron-shelf","northwatch_plaza--worldscar_outlook",.590],
  ["northwatch-upper-saddle","northwatch_plaza--worldscar_outlook",.641],
  ["worldscar-western-break","northwatch_plaza--worldscar_outlook",.691],
  ["worldscar-silver-scree","northwatch_plaza--worldscar_outlook",.741],
  ["worldscar-iron-pockets","northwatch_plaza--worldscar_outlook",.792],
  ["worldscar-sheltered-bench","northwatch_plaza--worldscar_outlook",.842],
  ["worldscar-scar-lead","northwatch_plaza--worldscar_outlook",.892],
  ["worldscar-outlook-sill","northwatch_plaza--worldscar_outlook",.942],
  ["worldscar-outlook-western-arrival","northwatch_plaza--worldscar_outlook",.982],
  ["north-woods-needles","north_woods--greenwood_gate",.126],
  ["north-woods-moss","north_woods--greenwood_gate",.376],
  ["north-woods-tannin","north_woods--greenwood_gate",.627],
  ["north-woods-greenwood-gate","north_woods--greenwood_gate",.875],
  ["ravine-west-upper-rim","ravine_high--ravine_w",.12],
  ["ravine-west-ochre-bench","ravine_high--ravine_w",.37],
  ["ravine-west-descent","ravine_high--ravine_w",.62],
  ["ravine-west-junction","ravine_high--ravine_w",.87],
  ["ravine-west-dry-verge","ravine_w--ravine_bridge_w",.24],
  ["ravine-west-lamp-approach","ravine_w--ravine_bridge_w",.74],
  ["ravine-crossing-west-dry-bank","ravine_bridge_w--ravine_bridge_e",.11],
  ["ravine-crossing-west-lip","ravine_bridge_w--ravine_bridge_e",.32],
  ["ravine-crossing-rope-span","ravine_bridge_w--ravine_bridge_e",.488],
  ["ravine-crossing-east-lip","ravine_bridge_w--ravine_bridge_e",.68],
  ["ravine-crossing-east-cave-trail","ravine_bridge_w--ravine_bridge_e",.89],
  ["ravine-east-clay","ravine_bridge_e--cave_mouth",.22],
  ["ravine-cave-footslope","ravine_bridge_e--cave_mouth",.71],
  ["ravine-east-rim-base","ravine_bridge_e--ravine_high",.15],
  ["ravine-east-rim-slate","ravine_bridge_e--ravine_high",.49],
  ["ravine-east-rim-head","ravine_bridge_e--ravine_high",.83],
  ["crown-foothill-exit","oldroad_tower--worldscar_foothill",.165],
  ["crown-foothill-bench","oldroad_tower--worldscar_foothill",.50],
  ["crown-worldscar-foot","oldroad_tower--worldscar_foothill",.835],
  ["crown-ravine-high-exit","oldroad_e--ravine_w",.125],
  ["crown-ravine-grit-blend","oldroad_e--ravine_w",.248],
  ["crown-ravine-limestone-bench","oldroad_e--ravine_w",.374],
  ["crown-ravine-bench-exit","oldroad_e--ravine_w",.50],
  ["crown-ravine-shale-shelf","oldroad_e--ravine_w",.623],
  ["crown-ravine-clay-transition","oldroad_e--ravine_w",.75],
  ["crown-ravine-junction","oldroad_e--ravine_w",.872],
  ["crown-woodland-edge","greenwood_east--oldroad_w",.157],
  ["crown-woodland-slope","greenwood_east--oldroad_w",.49],
  ["crown-dry-entrance","greenwood_east--oldroad_w",.825],
  ["crown-watch-stair-bed","oldroad_w--oldroad_tower",.164],
  ["crown-watch-landing","oldroad_w--oldroad_tower",.491],
  ["crown-watch-ledge","oldroad_w--oldroad_tower",.825],
  ["crown-bypass-limestone","oldroad_w--oldroad_e",.103],
  ["crown-bypass-west-gully","oldroad_w--oldroad_e",.298],
  ["crown-bypass-ironbank","oldroad_w--oldroad_e",.49],
  ["crown-bypass-slate-fan","oldroad_w--oldroad_e",.683],
  ["crown-bypass-east-junction","oldroad_w--oldroad_e",.897],
  ["crown-east-native-upper-flight","oldroad_tower--oldroad_e",.126],
  ["crown-east-stair-top","oldroad_tower--oldroad_e",.156],
  ["crown-east-native-middle-flight","oldroad_tower--oldroad_e",.528],
  ["crown-east-open-landing","oldroad_tower--oldroad_e",.49],
  ["crown-east-native-final-flight","oldroad_tower--oldroad_e",.879],
  ["crown-east-stair-foot","oldroad_tower--oldroad_e",.825],
  ["falls-south-loam","falls_w--mossmere_w",.255],
  ["mossmere-west-stony-landing","mossmere_w--island",.077],
  ["mossmere-west-footbridge-water","mossmere_w--island",.30],
  ["mossmere-island-footbridge-water","mossmere_w--island",.63],
  ["mossmere-island-loam-landing","mossmere_w--island",.828],
  ["mossmere-island-west-approach","mossmere_w--island",.955],
  ["mossmere-causeway-island-rise","island--mossmere_e",.076],
  ["mossmere-causeway-island-lip","island--mossmere_e",.185],
  ["mossmere-causeway-inner-water","island--mossmere_e",.301],
  ["mossmere-causeway-basin-water","island--mossmere_e",.514],
  ["mossmere-causeway-east-water","island--mossmere_e",.714],
  ["mossmere-causeway-east-landing","island--mossmere_e",.869],
  ["mossmere-causeway-meadow","island--mossmere_e",.955],
  ["lower-thaw-camp-edge","thaw_camp--thaw_lower",.08],
  ["lower-thaw-seeping-frost","thaw_camp--thaw_lower",.23],
  ["lower-thaw-melt-gravel","thaw_camp--thaw_lower",.38],
  ["lower-thaw-slate-bench","thaw_camp--thaw_lower",.54],
  ["lower-thaw-loose-iron","thaw_camp--thaw_lower",.70],
  ["lower-thaw-muddy-fork","thaw_camp--thaw_lower",.86],
  ["lower-thaw-ochre-rise","thaw_lower--ford_w",.145],
  ["lower-thaw-chipped-bank","thaw_lower--ford_w",.39],
  ["lower-thaw-worn-clay","thaw_lower--ford_w",.65],
  ["lower-thaw-stoneford-rise","thaw_lower--ford_w",.90],
  ["greenwood-ford-gravel-break","ford_e--greenwood_south",.105],
  ["greenwood-ford-sedge-lowland","ford_e--greenwood_south",.287],
  ["greenwood-ford-exposed-duff","ford_e--greenwood_south",.477],
  ["greenwood-ford-bracken-loam","ford_e--greenwood_south",.672],
  ["greenwood-south-trail-fork","ford_e--greenwood_south",.867],
  ["greenwood-hearth-south-shale","greenwood_south--greenwood_hearth",.069],
  ["greenwood-hearth-south-litter","greenwood_south--greenwood_hearth",.230],
  ["greenwood-hearth-south-root-bed","greenwood_south--greenwood_hearth",.389],
  ["greenwood-hearth-south-fern-bed","greenwood_south--greenwood_hearth",.551],
  ["greenwood-hearth-south-ochre","greenwood_south--greenwood_hearth",.713],
  ["greenwood-hearth-south-grass","greenwood_south--greenwood_hearth",.874],
  ["stoneford-west-thaw","ford_w--ford_e",.11],
  ["stoneford-west-dry-loam","ford_w--ford_e",.40],
  ["stoneford-east-pebbled-bank","ford_w--ford_e",.75],
  ["stoneford-east-woodland-verge","ford_w--ford_e",.956],
  ["falls-east-woodland-start","falls_e--mossmere_e",.073],
  ["falls-east-wet-duff","falls_e--mossmere_e",.131],
  ["falls-east-brittle-gravel","falls_e--mossmere_e",.19],
  ["falls-east-clay-verge","falls_e--mossmere_e",.249],
  ["falls-east-lichen-shelf","falls_e--mossmere_e",.306],
  ["falls-east-exposed-shale","falls_e--mossmere_e",.365],
  ["falls-east-gravel-shoulder","falls_e--mossmere_e",.424],
  ["falls-east-heather-edge","falls_e--mossmere_e",.481],
  ["falls-east-first-heath","falls_e--mossmere_e",.542],
  ["falls-east-worn-silt","falls_e--mossmere_e",.601],
  ["falls-east-dark-heather","falls_e--mossmere_e",.658],
  ["falls-east-low-windbank","falls_e--mossmere_e",.713],
  ["falls-east-distant-runoff","falls_e--mossmere_e",.766],
  ["falls-east-tawny-approach","falls_e--mossmere_e",.821],
  ["falls-east-sedge-threshold","falls_e--mossmere_e",.876],
  ["falls-east-dry-bank","falls_e--mossmere_e",.926],
  ["falls-east-mossmere-junction","falls_e--mossmere_e",.967],
  ["mossmere-southwest-wood-gravel","mossmere_w--mossmere_s",.095],
  ["mossmere-southwest-reed-loam","mossmere_w--mossmere_s",.253],
  ["mossmere-southwest-quartz-mud","mossmere_w--mossmere_s",.408],
  ["mossmere-southwest-peat","mossmere_w--mossmere_s",.568],
  ["mossmere-southwest-silt","mossmere_w--mossmere_s",.724],
  ["mossmere-southwest-sedge-bend","mossmere_w--mossmere_s",.879],
  ["mossmere-east-willow-loam","mossmere_s--mossmere_e",.038],
  ["mossmere-east-low-reed-clay","mossmere_s--mossmere_e",.115],
  ["mossmere-east-gley-shelf","mossmere_s--mossmere_e",.192],
  ["mossmere-east-silt-bend","mossmere_s--mossmere_e",.269],
  ["mossmere-east-peat-bed","mossmere_s--mossmere_e",.346],
  ["mossmere-east-dry-drainage","mossmere_s--mossmere_e",.423],
  ["mossmere-east-golden-sedge","mossmere_s--mossmere_e",.500],
  ["mossmere-east-green-drainage","mossmere_s--mossmere_e",.577],
  ["mossmere-east-soft-meadow","mossmere_s--mossmere_e",.654],
  ["mossmere-east-tannin-rise","mossmere_s--mossmere_e",.731],
  ["mossmere-east-gravel-turn","mossmere_s--mossmere_e",.808],
  ["mossmere-east-ochre-turn","mossmere_s--mossmere_e",.885],
  ["mossmere-east-causeway-approach","mossmere_s--mossmere_e",.962],
  ["worldscar-approach-woodland-edge","north_woods--worldscar_foothill",.038],
  ["worldscar-approach-woodland-loam","north_woods--worldscar_foothill",.115],
  ["worldscar-approach-iron-soil","north_woods--worldscar_foothill",.192],
  ["worldscar-approach-warm-scree","north_woods--worldscar_foothill",.269],
  ["worldscar-approach-woodland-slate","north_woods--worldscar_foothill",.346],
  ["worldscar-approach-old-crown-rock","north_woods--worldscar_foothill",.423],
  ["worldscar-approach-shale-shelves","north_woods--worldscar_foothill",.500],
  ["worldscar-approach-mica-slope","north_woods--worldscar_foothill",.577],
  ["worldscar-approach-maroon-shale","north_woods--worldscar_foothill",.654],
  ["worldscar-approach-frost-pocket","north_woods--worldscar_foothill",.731],
  ["worldscar-approach-lower-skarn","north_woods--worldscar_foothill",.808],
  ["worldscar-approach-cool-bench","north_woods--worldscar_foothill",.885],
  ["worldscar-approach-foothill","north_woods--worldscar_foothill",.962],
  ["hollowreach-south-village-outlet","village--village_south",.072],
  ["hollowreach-south-fir-glade","village--village_south",.225],
  ["hollowreach-south-windswept-snow","village--village_south",.379],
  ["hollowreach-south-drift-bench","village--village_south",.531],
  ["hollowreach-south-frost-shelf","village--village_south",.687],
  ["hollowreach-south-winter-stubble","village--village_south",.840],
  ["hollowreach-south-thaw-fork","village--village_south",.955],
  ["upper-thaw-drift-bend","village_south--thaw_camp",.070],
  ["upper-thaw-frostbridge-shade","village_south--thaw_camp",.210],
  ["upper-thaw-larch-frost","village_south--thaw_camp",.350],
  ["upper-thaw-iron-silt","village_south--thaw_camp",.490],
  ["upper-thaw-wet-shale","village_south--thaw_camp",.630],
  ["upper-thaw-camp-clay","village_south--thaw_camp",.772],
  ["upper-thaw-camp-outskirts","village_south--thaw_camp",.911],
  ["hollowreach-north-stone-outlet","village--village_north",.115],
  ["hollowreach-north-fir-litter","village--village_north",.355],
  ["hollowreach-north-blue-drift","village--village_north",.595],
  ["hollowreach-north-fork","village--village_north",.835],
  ["northwatch-approach-shale-bench","village_north--north_bridge_w",.10],
  ["northwatch-approach-frost","village_north--north_bridge_w",.335],
  ["northwatch-approach-wind-drift","village_north--north_bridge_w",.575],
  ["northwatch-approach-bridge-grit","village_north--north_bridge_w",.815],
  ["coldpine-lodge-trail-white-frost","village_north--colp_lodge",.09],
  ["coldpine-lodge-trail-needle-bed","village_north--colp_lodge",.28],
  ["coldpine-lodge-trail-schist","village_north--colp_lodge",.47],
  ["coldpine-lodge-trail-apron","village_north--colp_lodge",.66],
  ["coldpine-lodge-trail-landing","village_north--colp_lodge",.85],
  ["stoneford-falls-woodland-bank","ford_w--falls_w",.075],
  ["stoneford-falls-river-loam","ford_w--falls_w",.225],
  ["stoneford-falls-river-grit","ford_w--falls_w",.375],
  ["stoneford-falls-oak-lichen","ford_w--falls_w",.525],
  ["stoneford-falls-river-shoulder","ford_w--falls_w",.675],
  ["stoneford-falls-north-silt","ford_w--falls_w",.808],
  ["hermit-hearth-lichen-floor","greenwood_hearth--hermit",.12],
  ["hermit-hearth-ash-loam","greenwood_hearth--hermit",.37],
  ["hermit-hearth-worn-grit","greenwood_hearth--hermit",.62],
  ["hermit-hearth-root-bed","greenwood_hearth--hermit",.88],
  ["hermit-north-woods-fern-loam","north_woods--hermit",.105],
  ["hermit-north-woods-fine-scree","north_woods--hermit",.356],
  ["hermit-north-woods-moss-glade","north_woods--hermit",.607],
  ["hermit-north-woods-landing","north_woods--hermit",.858],
  ["greenwood-hearth-east-leaf-mould","greenwood_hearth--greenwood_east",.087],
  ["greenwood-hearth-east-wood-grit","greenwood_hearth--greenwood_east",.255],
  ["greenwood-hearth-east-fir-needles","greenwood_hearth--greenwood_east",.424],
  ["greenwood-hearth-east-woodland-clay","greenwood_hearth--greenwood_east",.602],
  ["greenwood-hearth-east-old-crown-silt","greenwood_hearth--greenwood_east",.804],
  ["greenwood-south-gate-fordwood","greenwood_south--greenwood_gate",.063],
  ["greenwood-south-gate-root-loam","greenwood_south--greenwood_gate",.205],
  ["greenwood-south-gate-fern-margin","greenwood_south--greenwood_gate",.348],
  ["greenwood-south-gate-limestone-grit","greenwood_south--greenwood_gate",.491],
  ["greenwood-south-gate-cool-floor","greenwood_south--greenwood_gate",.634],
  ["greenwood-south-gate-clearing","greenwood_south--greenwood_gate",.777],
  ["greenwood-south-gate-verge","greenwood_south--greenwood_gate",.920],
  ["greenwood-gate-hearth-gravel","greenwood_gate--greenwood_hearth",.087],
  ["greenwood-gate-hearth-oak-earth","greenwood_gate--greenwood_hearth",.270],
  ["greenwood-gate-hearth-lichen","greenwood_gate--greenwood_hearth",.454],
  ["greenwood-gate-hearth-clay","greenwood_gate--greenwood_hearth",.639],
  ["greenwood-gate-hearth-landing","greenwood_gate--greenwood_hearth",.825],
  ["falls-mossmere-deep-loam","falls_w--mossmere_w",.36],
  ["falls-mossmere-slate-bend","falls_w--mossmere_w",.50],
  ["falls-mossmere-fern-glade","falls_w--mossmere_w",.64],
  ["falls-mossmere-silt-threshold","falls_w--mossmere_w",.78],
  ["falls-mossmere-west-landing","falls_w--mossmere_w",.924]
 ]){
  const point=await routeVisit(id,2,false,position);
  const sources=await page.evaluate(()=>window.surveyStream.art.diagnostics().residentGroundSources);
  assert.ok(sources.length>0, `The regional ground must decode offline at ${name}`);
  if(id==="oldroad_e--ravine_w"){
   assert.ok(sources.includes("./assets/veilward_crown_ravine_crossroad_ground.webp?v=2"),`Native dry ground must decode at ${name}`);
   const elevation=await page.evaluate(({x,y})=>window.surveyStream.geometry.elevationAt(x,y),point);
   assert.equal(elevation,3,`The original level Old Crown corridor must remain level at ${name}`)
  }
  const ravineSurface=id==="ravine_w--ravine_bridge_w"?"west_approach":id==="ravine_bridge_e--ravine_high"?"east_grade":
   id==="worldscar_return--ravine_high"?(position<.5?"upper_rim":"lower_rim"):null;
  if(ravineSurface){
   assert.ok(sources.includes(`./assets/veilward_ravine_${ravineSurface}_ground.webp?v=2`),`Native Ravine footing must decode at ${name}`);
   const elevation=await page.evaluate(({x,y})=>window.surveyStream.geometry.elevationAt(x,y),point);
   const expected=ravineSurface==="west_approach"?3:ravineSurface==="east_grade"?3+position:4;
   assert.ok(Math.abs(elevation-expected)<.01,`The original Ravine grade must stay continuous at ${name}`);
  }
  if(name==="worldscar-descent-upper-flight"||name==="worldscar-descent-slate-shoulder")
   assert.ok(sources.includes("./assets/veilward_worldscar_descent_landings.webp?v=1"),`The original crushed-slate landing must be resident at ${name}`);
  if(id==="northwatch_stairs--northwatch_plaza"){
   assert.ok(sources.includes("./assets/veilward_northwatch_ascent_ground.webp?v=2"),`Native gravel must decode at ${name}`);
   const elevation=await page.evaluate(({x,y})=>window.surveyStream.geometry.elevationAt(x,y),point);
   assert.ok(Math.abs(elevation-(5+position))<.01,`The Northwatch approach must keep its original grade at ${name}`)
  }
  if(id==="oldroad_tower--oldroad_e"){
   assert.ok(sources.includes("./assets/veilward_crown_east_switchback_ground.webp?v=2"),`Native east descent ground must decode at ${name}`);
   const elevation=await page.evaluate(({x,y})=>window.surveyStream.geometry.elevationAt(x,y),point);
   assert.ok(Math.abs(elevation-(4-position))<.01,`The Old Crown east descent must keep its source grade at ${name}`)
  }
  for(const url of sources)preparedSources.add(url);
  await capture(name,{...point,residentSheets:sources.length,backingPixels,deviceScaleFactor:2})
 }
 for(const [name,x,y] of [
  ["falls-northwest-river-shelf",34395,33935], ["falls-northeast-river-shelf",35015,33322],
  ["falls-downstream-west-bank",36625,35948], ["falls-downstream-east-bank",37127,35478]
 ]){
  const result=await page.evaluate(async([x,y])=>{
   const world=window.surveyStream,point=world.geometry.safePoint(x,y);
   if(!point||world.blocked(point.x,point.y)||world.geometry.waterFootprintAt(point.x,point.y))
    throw Error("Expected a passable dry bank at Greenwood Falls");
   Object.assign(world.player,{...point,moving:false});
   const {zoom,anchorY}=world.framing(innerWidth,innerHeight);
   Object.assign(world.camera,{x:point.x-innerWidth/(2*zoom),y:point.y-innerHeight*anchorY/zoom});
   await world.prepareGround(point.x,point.y);
   world.warm(point.x,point.y,2400,1500);
   const {residentGroundSources,paintedFallsBanks}=world.art.diagnostics();
   return {point,residentGroundSources,paintedFallsBanks};
  },[x,y]);
  assert.ok(result.paintedFallsBanks>=4,"The native bank sprites must sit at source-cleared positions");
  const side=name.includes("west")?"west":"east";
  assert.ok(result.residentGroundSources.includes(`./assets/veilward_falls_${side}_grove_ground.webp?v=2`),
   `The correctly scaled river shelf ground must decode offline at ${name}`);
  assert.ok(result.residentGroundSources.includes("./assets/veilward_falls_current.webp?v=1"),"The distinct stream paintings must decode offline");
  for(const url of result.residentGroundSources)preparedSources.add(url);
  await capture(name,{...result.point,backingPixels,deviceScaleFactor:2});
  if(name==="falls-northeast-river-shelf"){
   assert.equal(await page.evaluate(()=>{
    const {model,footprint,geometry}=window.surveyStream;
    const stone=footprint.cells([35000,33500,35100,33600]).find(o=>o.id==="field_92_88");
    if(!stone||!footprint.blocked(stone.x,stone.y,10))return false;
    const painter=window.VeilwardGreenwoodArt.create({model,footprint,geometry});
    const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
    let paints=0;
    const drawImage=ctx.drawImage.bind(ctx);
    ctx.drawImage=(...args)=>{paints++;drawImage(...args)};
    return painter.paintFeature(ctx,stone)&&paints>0;
   }),true,"The original northeast boulder contact must use painted rock offline");
  }
  if(name==="falls-downstream-west-bank"){
   await tap("#pauseBtn");await tap("#lightPreviewBtn");
   await capture("night-falls-downstream-west-bank",{...result.point,backingPixels,deviceScaleFactor:2});
   await tap("#pauseBtn");await tap("#lightPreviewBtn");
  }
 }
 const stoneford=await routeVisit("stoneford_shallows",2,true);
 assert.equal(await page.evaluate(()=>{
  const world=window.surveyStream;
  const {residentGroundSources,paintedStonefordBanks}=world.art.diagnostics();
  return window.VeilwardRoutes.stonefordReady&&paintedStonefordBanks>=12&&
   residentGroundSources.includes("./assets/veilward_stoneford_current.webp?v=1");
 }),true,"The cropped stepping stones, source-bank contacts and shallow current must decode offline");
 await capture("phone-stoneford-shallows",{...stoneford,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("night-stoneford-shallows",{...stoneford,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 assert.equal(await page.evaluate(()=>window.VeilwardIllustration.thawSaplingsReady),true,"The local four rooted saplings must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardGreenwoodArt.southernTreesReady),true,"The four rooted southern Greenwood trees must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardGreenwoodArt.hermitTreesReady),true,"The four rooted Hermit approach trees must decode offline");
 assert.ok(await page.evaluate(()=>{
  const world=window.surveyStream;
  const nearHearth=world.footprint.groves([43500,25600,44800,26800],0);
  const oak=nearHearth.find(root=>root.id==="hearth_root_20");
  return window.VeilwardGreenwoodArt.eastHearthTreesReady&&oak&&oak.solid&&
   world.footprint.blocked(oak.x,oak.y,4)&&world.illustration.stats().eastHearthVergeCount>=13&&
   window.VeilwardGreenwoodHearth.woodpileReady;
 }),"Eastern Greenwood trees must decode at the original solid roots and keep native verges off the trail");
 for(const [name,id,offset] of [
  ["falls-original-west-lantern","falls_lantern_w",-200],
  ["falls-original-east-lantern","falls_lantern_e",200]
 ]){
  const point=await page.evaluate(async ([id,offset])=>{
   const world=window.surveyStream;
   const lamp=world.geometry.solids.find(solid=>solid.id===id);
   if(!world.blocked(lamp.cx,lamp.cy))throw Error("The original lantern must remain solid");
   const probe=document.createElement("canvas");
   probe.width=390;probe.height=390;
   const ctx=probe.getContext("2d");
   ctx.translate(195-lamp.cx,310-lamp.cy);
   if(!world.raster.paintLandmarkSolid(ctx,lamp)||ctx.getImageData(195,310,1,1).data[3]<160)
    throw Error("The artwork foot must cover the original lantern root");
   const point=world.footprint.safePoint(lamp.cx+offset,lamp.cy-35);
   if(world.blocked(point.x,point.y))throw Error("The original lantern approach must remain passable");
   Object.assign(world.player,point,{moving:false});
   const {zoom,anchorY}=world.framing(innerWidth,innerHeight);
   Object.assign(world.camera,{x:point.x-innerWidth/(2*zoom),y:point.y-innerHeight*anchorY/zoom});
   await world.prepareGround(point.x,point.y);
   world.warm(point.x,point.y,1900,1040);
   return {...point,lantern:[lamp.cx,lamp.cy]};
  },[id,offset]);
  await capture(name,{...point,backingPixels,deviceScaleFactor:2});
 }

 assert.equal(await page.evaluate(()=>window.VeilwardIllustration.mossmereHeathReady),true,"Native Mossmere heath must decode offline");

 for(const [name,x,y] of [
  ["phone-off-trail-greenwood",42180,31120],["phone-off-trail-falls",43100,36260],
  ["phone-off-trail-mossmere",50500,38600],["phone-off-trail-heatherwood",57420,45950],
  ["phone-off-trail-hollowreach-snow",15170,20940],
  ["hollowreach-field-spruce-pocket",15590,21350],["hollowreach-field-wind-comb",16320,21920],
  ["hollowreach-field-stony-shoulder",18600,22200],["hollowreach-field-lower-drift",14520,23010],
  ["hollowreach-field-crossing-tread",17270,22004],["hollowreach-field-northern-tread",17172,21050],
  ["hollowreach-field-upper-snowline",17040,19835],["phone-off-trail-northwatch-frost",32521,11031],
  ["northwatch-open-west-rime",31030,9580],["northwatch-open-north-cairn",32485,8220],
  ["northwatch-open-inner-ledge",34300,11650],["northwatch-open-lower-scree",36470,12720],
  ["ravine-open-field-rubble",62400,35760],["ravine-open-west-rim",60020,33020],
  ["ravine-open-east-rim",65350,34330],["ravine-open-scrub",65400,32650],
  ["phone-off-trail-thaw-soil",23700,28040],
  ["thawline-open-west-edge",23180,27900],["thawline-open-field-saplings",24540,28500],
  ["thawline-open-grit-bench",26340,29360],["thawline-open-clay-swale",27850,30480],
  ["thawline-open-wet-loam",28400,28640],["thawline-open-leeward-verge",33020,27580],
  ["thawline-open-frosted-shoulder",24240,26880]
 ]){
  const point=await page.evaluate(async ([x,y])=>{
   const world=window.surveyStream,point=world.footprint.safePoint(x,y);
   if(world.blocked(point.x,point.y)||world.geometry.waterFootprintAt(point.x,point.y))throw Error("Expected a dry off-trail footpoint");
   Object.assign(world.player,point,{moving:false});
   const {zoom,anchorY}=world.framing(innerWidth,innerHeight);
   Object.assign(world.camera,{x:point.x-innerWidth/(2*zoom),y:point.y-innerHeight*anchorY/zoom});
   await world.prepareGround(point.x,point.y);
   world.warm(point.x,point.y,1900,1040);
   return point
  },[x,y]);
  await capture(name,{...point,backingPixels,deviceScaleFactor:2});
 }
 assert.ok(await page.evaluate(()=>window.VeilwardTerrainArt.hollowreachOpenSnowReady&&
  window.VeilwardRasterPilot.hollowreachFieldSprucesReady&&window.VeilwardRasterPilot.hollowreachFieldStonesReady),
  "The native Hollowreach snow, spruces and rock groups must load offline at the original field");
 assert.ok(await page.evaluate(()=>window.VeilwardTerrainArt.thawlineOpenGroundReady&&window.VeilwardIllustration.thawlineFieldTreesReady),
  "The Thawline frost, clay and native field trees must load offline at their source placements");
 assert.ok(await page.evaluate(()=>window.VeilwardTerrainArt.ravineOpenGroundReady&&
  window.VeilwardIllustration.ravineRubbleReady),
  "The native Ravine floor and original source-rooted rubble must load offline");
 assert.ok(await page.evaluate(()=>window.VeilwardTerrainArt.northwatchOpenGroundReady&&
  window.VeilwardIllustration.northwatchBenchStonesReady&&window.VeilwardRasterPilot.landmarkRailsReady),
  "The native Northwatch rime, stones and timber railings must load offline");
 for(const [name,id,x,y] of [
  ["northwatch-native-lookout-railing","northwatch_rail_n",32130,9240],
  ["northwatch-native-eastern-railing","northwatch_rail_e",36488.8885953,11316.6293922],
  ["ravine-native-upper-railing","ravine_rail_n",62220,33486],
  ["ravine-native-lower-railing","ravine_rail_s",62400,35610]
 ]){
  const point=await page.evaluate(async([id,x,y])=>{
   const world=window.surveyStream,rail=world.geometry.solids.find(solid=>solid.id===id);
   const midpoint=rail.a.map((value,index)=>(value+rail.b[index])/2);
   const bounds=[x-800,y-450,x+800,y+450];
   if(!world.geometry.blocked(...midpoint)||world.blocked(x,y)||world.geometry.waterFootprintAt(x,y))
    throw Error("The original railing must remain solid with a walkable dry approach: "+id);
   const canvas=document.createElement("canvas");
   canvas.width=320;canvas.height=320;
   const ctx=canvas.getContext("2d");
   ctx.translate(160-midpoint[0],160-midpoint[1]);
   if(!world.raster.paintLandmarkSolid(ctx,rail,bounds)||!ctx.getImageData(0,0,320,320).data.some((value,index)=>index%4===3&&value>200))
    throw Error("A native timber span must be visible at the original railing: "+id);
   Object.assign(world.player,{x,y,moving:false});
   const {zoom,anchorY,centerX=x}=world.framing(innerWidth,innerHeight);
   const width=innerWidth/zoom,height=innerHeight/zoom;
   const centerY=y+height*(.5-anchorY);
   await world.prepareGround(centerX,centerY,width+460,height+460);
   Object.assign(world.camera,{x:centerX-width*.5,y:centerY-height*.5});
   world.warm(centerX,centerY,width+240,height+240);
   return {x,y,rail:id,zoom}
  },[id,x,y]);
  await capture(name,{...point,backingPixels,deviceScaleFactor:2});
 }
 assert.ok(await page.evaluate(()=>window.VeilwardIllustration.mossmereAlderReady&&
  window.surveyStream.art.diagnostics().mossmereSouthShore>=12),
  "The rooted alders and native south shore profiles must decode offline");
 assert.ok(await page.evaluate(()=>window.surveyStream.illustration.stats().mossmereEastVergeCount>=18),
  "The eastern wetland verges must fit on clear dry ground away from the foot trail");
 assert.ok(await page.evaluate(()=>window.surveyStream.illustration.stats().northernWinterVergeCount>=16),
  "Northern snow verge paintings must fit away from the walkable road and original obstacles");
 assert.ok(await page.evaluate(()=>window.VeilwardIllustration.worldscarTreesReady),
  "The original wooded foothill contacts must load their native replacement trees offline");
 for(const [name,x,y,wetX,wetY] of [
  ["phone-mossmere-west-wooded-bank",41097,39743,41395,39771],
  ["phone-mossmere-northwest-bank",42482,36578,42579,36862],
  ["phone-mossmere-northern-bay",46826,36667,46743,36955],
  ["phone-mossmere-northeast-bank",51006,39118,50788,39323],
  ["phone-mossmere-eastern-bank",51838,43302,51540,43265],
  ["phone-mossmere-southwest-bank",42620,45117,42800,45117],
  ["phone-mossmere-southern-bank",44156,46020,44156,45840],
  ["phone-mossmere-southeast-bank",48355,46188,48355,46008]
 ]){
  const point=await page.evaluate(async ([x,y,wetX,wetY])=>{
   const world=window.surveyStream,point=world.footprint.safePoint(x,y);
   if(world.blocked(point.x,point.y)||world.geometry.waterFootprintAt(point.x,point.y))throw Error("Expected dry source shore");
   if(!world.blocked(wetX,wetY)||!world.geometry.waterFootprintAt(wetX,wetY))throw Error("Expected the painted shallows to retain water collision");
   Object.assign(world.player,point,{moving:false});
   const {zoom,anchorY}=world.framing(innerWidth,innerHeight);
   Object.assign(world.camera,{x:point.x-innerWidth/(2*zoom),y:point.y-innerHeight*anchorY/zoom});
   await world.prepareGround(point.x,point.y);
   world.warm(point.x,point.y,1900,1040);
   return point
  },[x,y,wetX,wetY]);
  const sources=await page.evaluate(()=>window.surveyStream.art.diagnostics().residentGroundSources);
  for(const url of sources)preparedSources.add(url);
  assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.mossmereOuterBankReady),true,
   `The native dry and shallow water sheet must decode at ${name}`);
  await capture(name,{...point,backingPixels,deviceScaleFactor:2});
 }
 assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.closeHighlandGroundReady),true,
  "The close slate and weathered stonework source must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardIllustration.westWorldscarTreesReady),true,
  "Distinct source-rooted western Worldscar silhouettes must decode offline");
 assert.equal(await page.evaluate(()=>window.VeilwardIllustration.westWorldscarStonesReady),true,
  "Distinct western Worldscar rock profiles must decode offline");
 for(const [name,x,y,asset] of [
  ["worldscar-west-lower-ash",56827.47,17251.87,"ash"],
  ["worldscar-west-mica-wash",57615.27,16997.35,"ash"],
  ["worldscar-west-sheltered-shale",58418.67,16737.79,"ash"],
  ["worldscar-west-gravel-bench",59161.18,16329.76,"mica"],
  ["worldscar-west-silver-scree",59921.68,16084.06,"mica"]
 ]){
  const result=await page.evaluate(async ([x,y,asset])=>{
   const world=window.surveyStream;
   const point=world.footprint.safePoint(x,y);
   if(world.blocked(point.x,point.y)||world.geometry.waterFootprintAt(point.x,point.y))
    throw Error("Expected an original dry upland footpoint");
   Object.assign(world.player,point,{moving:false});
   const {zoom,anchorY}=world.framing(innerWidth,innerHeight);
   Object.assign(world.camera,{x:point.x-innerWidth/(2*zoom),y:point.y-innerHeight*anchorY/zoom});
   await world.prepareGround(point.x,point.y);
   world.warm(point.x,point.y,1900,1040);
   const resident=world.art.diagnostics().residentGroundSources;
   if(!resident.includes("./assets/veilward_worldscar_west_"+asset+"_ground.webp?v=1"))
    throw Error("Expected the native shoulder paint at the actual camera");
   return {...point,resident};
  },[x,y,asset]);
  for(const source of result.resident)preparedSources.add(source);
  await capture(name,{x:result.x,y:result.y,backingPixels,deviceScaleFactor:2});
 }
 const visitOldCrown=([x,y],front=false)=>page.evaluate(async ([x,y,front])=>{
  const world=window.surveyStream;
  const point=world.footprint.safePoint(x,y);
  if(world.blocked(point.x,point.y)||!world.blocked(58080,22730))
   throw Error("Expected the unchanged Old Crown foundation and dry approaches");
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY,centerX=point.x,landmark}=world.framing(innerWidth,innerHeight);
  const cameraX=centerX-innerWidth/(2*zoom),cameraY=point.y-innerHeight*anchorY/zoom;
  Object.assign(world.camera,{x:cameraX,y:cameraY});
  await world.prepareGround(point.x,point.y,innerWidth/zoom+400,innerHeight/zoom+400);
  world.warm(point.x,point.y,innerWidth/zoom+200,innerHeight/zoom+200);
  const tower=world.raster.watchtowerFrame;
  const top=(tower.footY-tower.foot-cameraY)*zoom;
  const bottom=(tower.footY-tower.foot+tower.height-cameraY)*zoom;
  const left=(tower.x-tower.width*.5-cameraX)*zoom,right=(tower.x+tower.width*.5-cameraX)*zoom;
  if(front&&(landmark!=="oldroad_tower"||top<26||bottom>innerHeight||left<0||right>innerWidth))
   throw Error("The ordinary landscape camera should frame the ruin and its original footing");
  const sources=world.art.diagnostics().residentGroundSources;
  if(front&&!sources.includes("./assets/veilward_old_crown_tower_apron.webp?v=1"))
   throw Error("The native Old Crown apron must decode at the original approach");
  return {...point,zoom,anchorY,landmark,art:{top,bottom,left,right},sources};
 },[x,y,front]);
 for(const [name,x,y,front] of [
  ["old-crown-native-frontage",58050,23372,true],
  ["old-crown-native-west-apron",57680,23640,false],
  ["old-crown-native-east-apron",58500,23490,false],
  ["old-crown-native-rear-wall",57800,21920,false]
 ]){
  const view=await visitOldCrown([x,y],front);
  for(const url of view.sources)preparedSources.add(url);
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 assert.ok(await page.evaluate(()=>window.VeilwardTerrainArt.crownOpenGroundReady),
  "The native Old Crown open ground must load offline");
 for(const [name,x,y] of [
  ["old-crown-open-rear-east",58390,21970],["old-crown-open-rear-west",57375,21890],
  ["old-crown-open-western-limestone",55020,23780],["old-crown-open-lower-loam",58000,26830]
 ]){
  const view=await visitOldCrown([x,y]);
  assert.deepEqual([view.x,view.y,view.zoom],[x,y,.78],`Expected the original walkable phone-scale shoulder at ${name}`);
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 const toe=await page.evaluate(()=>{
  const world=window.surveyStream;
  const a=[53039.75,24568.25],b=[53038.25,24569.75];
  if(world.blocked(...a)||world.blocked(...b)||!world.geometry.step(...a,...b)||!world.geometry.step(...b,...a))
   throw Error("The dry Old Crown stair shoulder must permit the measured step in both directions");
  return b;
 });
 await capture("old-crown-stair-shoulder-contact",{
  ...await visitOldCrown(toe),backingPixels,deviceScaleFactor:2
 });
 assert.ok(await page.evaluate(()=>window.VeilwardRoutes.crownWestFlightsReady),
  "The six native flights on the original western staircase must load offline");
 for(const [name,fraction] of [
  ["crown-west-first-native-flight",.085],["crown-west-second-native-flight",.255],
  ["crown-west-short-native-flight",.419],["crown-west-open-native-flight",.612],
  ["crown-west-lichen-native-flight",.806],["crown-west-upper-native-flight",.946]
 ]){
  const position=await page.evaluate(fraction=>{
   const world=window.surveyStream,road=world.geometry.roads.find(road=>road.id==="oldroad_w--oldroad_tower");
   const distance=road.total*fraction;
   const [a,b,prior,length]=road.parts.find(([,,start,size])=>start+size>=distance);
   const t=(distance-prior)/length,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
   if(world.blocked(x,y)||Math.abs(world.geometry.elevationAt(x,y)-(3+fraction))>.001)
    throw Error("The original western stair flight must keep its walkable centerline and grade");
   return [x,y];
  },fraction);
  await capture(name,{...await visitOldCrown(position),backingPixels,deviceScaleFactor:2});
 }
 const oldCrownNight=await visitOldCrown([58050,23372],true);
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("old-crown-native-night",{...oldCrownNight,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 const stoneCameraSteps=await page.evaluate(()=>{
  const world=window.surveyStream;
  const {x,y}=world.player;
  const zooms=[];
  for(let sideY=15325;sideY<15795;sideY+=18){
   Object.assign(world.player,{x:63072,y:sideY});
   zooms.push(world.framing(innerWidth,innerHeight).zoom);
  }
  Object.assign(world.player,{x,y});
  return zooms.slice(1).map((zoom,i)=>Math.abs(zoom-zooms[i]));
 });
 assert.ok(Math.max(...stoneCameraSteps)<.055,"Walking beside the west stone should ease the camera into its front framing");
 const visitWorldscarStone=([x,y,direction,behind])=>page.evaluate(async ([x,y,direction,behind])=>{
  const world=window.surveyStream;
  const point=world.footprint.safePoint(x,y);
  const id=direction?"worldscar_pillar_"+direction:"";
  const stone=world.geometry.solids.find(solid=>solid.id===id);
  if(world.blocked(point.x,point.y)||id&&(!stone||!world.blocked(stone.cx,stone.cy)))
   throw Error("The native Worldscar stone must use the original solid and a walkable view");
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY,centerX=point.x,landmark}=world.framing(innerWidth,innerHeight);
  Object.assign(world.camera,{x:centerX-innerWidth/(zoom*2),y:point.y-innerHeight*anchorY/zoom});
  await world.prepareGround(point.x,point.y);
  world.warm(point.x,point.y,1900,1040);
  const frame=new Map(world.raster.worldscarStoneFrames).get(id);
  const source=world.art.diagnostics().residentGroundSources;
  if(!id){
   if(zoom!==.78)throw Error("The Worldscar arrival should keep the usual route camera");
   return {...point,zoom,source};
  }
  if(!frame)throw Error("Missing native painting frame for "+id);
  const {x:camX,y:camY}=world.camera;
  const left=(frame.x-frame.width*.5-camX)*zoom,right=left+frame.width*zoom;
  const top=(frame.footY-frame.foot-camY)*zoom,bottom=top+frame.height*zoom;
  const layer=document.createElement("canvas").getContext("2d");
  const foreground=world.raster.drawArchitectureForeground(layer,world.player);
  if(behind?foreground!==1:foreground!==0||landmark!==id||top<25||bottom>=innerHeight||left<0||right>innerWidth)
   throw Error("The original Worldscar stone should occlude from behind and fit fully from the front");
  return {...point,zoom,landmark,source,foreground,art:{left,top,right,bottom}};
 },[x,y,direction,behind]);
 for(const [name,x,y,direction,source,behind=false] of [
  ["worldscar-native-ring-arrival",64140,14820,"","ceremonial_court"],
  ["worldscar-native-north-front",63300,13654,"n","northern_stone_ground"],
  ["worldscar-native-east-front",66060,15401,"e","eastern_stone_ground"],
  ["worldscar-native-west-front",62880,15794,"w","western_stone_ground"],
  ["worldscar-native-south-front",63540,17334,"s","southern_court_ground"],
  ["worldscar-native-west-depth",62880,15325,"w","western_stone_ground",true]
 ]){
  const view=await visitWorldscarStone([x,y,direction,behind]);
  const url=`./assets/veilward_worldscar_${source}.webp?v=1`;
  assert.ok(view.source.includes(url),`The original Worldscar ground must be available at ${name}`);
  preparedSources.add(url);
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 const worldscarNight=await visitWorldscarStone([62880,15794,"w",false]);
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("worldscar-native-west-night",{...worldscarNight,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 const visitThawCamp=([x,y,kind,behind])=>page.evaluate(async ([x,y,kind,behind])=>{
  const world=window.surveyStream;
  const point=world.footprint.safePoint(x,y);
  const tent=world.setpieces.objects.find(object=>object.anchor==="thaw_camp"&&object.kind==="canvas_tent");
  if(!tent||!world.blocked(tent.x,tent.y)||world.blocked(point.x,point.y))
   throw Error("Expected walkable Thawline ground and the original solid tent footprint");
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY,centerX=point.x,landmark}=world.framing(innerWidth,innerHeight);
  Object.assign(world.camera,{x:centerX-innerWidth/(zoom*2),y:point.y-innerHeight*anchorY/zoom});
  await world.prepareGround(point.x,point.y);
  world.warm(point.x,point.y,1900,1040);
  const sources=world.art.diagnostics().residentGroundSources;
  const object=world.setpieces.objects.find(object=>object.anchor==="thaw_camp"&&object.kind===kind);
  const frame=object&&world.raster.thawCampFrame(object);
  if(!frame)return {...point,zoom,sources};
  const {x:camX,y:camY}=world.camera;
  const left=(frame.left-camX)*zoom,right=left+frame.width*zoom;
  const top=(frame.top-camY)*zoom,bottom=top+frame.height*zoom;
  const layer=document.createElement("canvas").getContext("2d");
  const foreground=world.raster.drawArchitectureForeground(layer,world.player,world.setpieces.objects);
  if(kind==="canvas_tent"&&(behind?foreground!==1:foreground!==0||landmark!=="thaw_camp_shelter"||top<24||bottom>=innerHeight||left<0||right>innerWidth))
   throw Error("The shelter should fit the near approach and hide the player passing behind the canvas");
  return {...point,zoom,landmark,sources,foreground,art:{left,top,right,bottom}};
 },[x,y,kind,behind]);
 for(const [name,x,y,kind,source,behind=false] of [
  ["thawline-native-camp-court",25860,27660,"","camp_court"],
  ["thawline-native-shelter-front",25340,27516,"canvas_tent","shelter_apron"],
  ["thawline-native-shelter-depth",25340,27257,"canvas_tent","shelter_apron",true],
  ["thawline-native-split-firewood",26239,28043,"woodpile","camp_court"]
 ]){
  const view=await visitThawCamp([x,y,kind,behind]);
  const url=`./assets/veilward_thawline_${source}.webp?v=1`;
  assert.ok(view.sources.includes(url),`The native Thawline painting must be available at ${name}`);
  preparedSources.add(url);
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 const campVerge=await routeVisit("thaw_camp--thaw_lower",2,false,.14);
 const campSnowmelt="./assets/veilward_thawline_camp_snowmelt.webp?v=1";
 assert.ok(await page.evaluate(url=>window.surveyStream.art.diagnostics().residentGroundSources.includes(url),campSnowmelt));
 preparedSources.add(campSnowmelt);
 await capture("thawline-native-camp-snowmelt",{...campVerge,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("thawline-native-shelter-night",{...await visitThawCamp([25340,27516,"canvas_tent",false]),backingPixels,deviceScaleFactor:2});
 await capture("thawline-native-camp-night",{...await visitThawCamp([25860,27660,"",false]),backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 for(const [name,at] of [["rope-east-dry-ravel",.14],["ravine-walkable-scree-shelf",.43],["ravine-walkable-threshold-grade",.64]]){
  const point=await routeVisit("ravine_bridge_e--cave_mouth",2,false,at);
  const sources=await page.evaluate(()=>window.surveyStream.art.diagnostics().residentGroundSources);
  const nativeShelf="./assets/veilward_smugglers_dry_shelves.webp?v=1";
  assert.ok(sources.includes(nativeShelf),`Expected the original ravine shelf painting at ${name}`);
  preparedSources.add(nativeShelf);
  await capture(name,{...point,backingPixels,deviceScaleFactor:2});
 }
 const visitSmugglersThreshold=([x,y,front])=>page.evaluate(async ([x,y,front])=>{
  const world=window.surveyStream;
  const point=world.footprint.safePoint(x,y);
  const hub=world.footprint.source.hubs.find(hub=>hub.id==="smuggler_cave");
  const props=world.setpieces.objects.filter(item=>item.anchor==="cave_mouth").map(item=>item.kind).sort();
  if(hub?.anchor!=="cave_mouth"||props.join(",")!=="brazier,woodpile"||world.blocked(point.x,point.y))
   throw Error("The native entrance should use the original real threshold and the existing dry ravine path");
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY,centerX=point.x,landmark}=world.framing(innerWidth,innerHeight);
  Object.assign(world.camera,{x:centerX-innerWidth/(zoom*2),y:point.y-innerHeight*anchorY/zoom});
  await world.prepareGround(point.x,point.y);
  world.warm(point.x,point.y,1900,1040);
  const frame=world.raster.caveFrame;
  if(!frame)throw Error("The native cave threshold should be available at its original hub");
  const {x:camX,y:camY}=world.camera;
  const left=(frame.x-frame.width*.5-camX)*zoom,right=left+frame.width*zoom;
  const top=(frame.footY-frame.foot-camY)*zoom,bottom=top+frame.height*zoom;
  if(front&&(landmark!=="smuggler_cave"||top<24||bottom>=innerHeight||left<0||right>innerWidth))
   throw Error("The original cave threshold and Wanderer should fit in landscape from the front");
  return {...point,zoom,landmark,art:{left,top,right,bottom},sources:world.art.diagnostics().residentGroundSources};
 },[x,y,front]);
 for(const [name,x,y,front,source] of [
  ["smugglers-native-cave-arrival",66600,37320,false,"threshold_ground"],
  ["smugglers-native-west-approach",66120,37450,false,"approach_ground"],
  ["smugglers-native-cave-front",66843,37461,true,"threshold_ground"],
  ["smugglers-native-south-brazier",66488,37725,false,"threshold_ground"],
  ["smugglers-native-south-footing",66456,37992,false,"south_footing"],
  ["smugglers-native-east-verge",67154,37471,false,"threshold_ground"]
 ]){
  const view=await visitSmugglersThreshold([x,y,front]);
  const url=`./assets/veilward_smugglers_${source}.webp?v=1`;
  assert.ok(view.sources.includes(url),`The native cave painting must be available at ${name}`);
  preparedSources.add(url);
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("smugglers-native-cave-night",{...await visitSmugglersThreshold([66843,37461,true]),backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 const visitColdpineLodge=([x,y,kind,depth])=>page.evaluate(async ([x,y,kind,depth])=>{
  const world=window.surveyStream;
  const point=world.footprint.safePoint(x,y);
  const lodge=world.setpieces.objects.find(object=>object.anchor==="colp_lodge"&&object.kind==="snow_cottage");
  if(!lodge||!world.blocked(lodge.x,lodge.y)||world.blocked(point.x,point.y))
   throw Error("The original Coldpine lodge footprint and its passable court must remain intact");
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY,centerX=point.x,landmark}=world.framing(innerWidth,innerHeight);
  const cameraX=centerX-innerWidth/(zoom*2),cameraY=point.y-innerHeight*anchorY/zoom;
  Object.assign(world.camera,{x:cameraX,y:cameraY});
  await world.prepareGround(point.x,point.y,innerWidth/zoom+1400,innerHeight/zoom+1200);
  world.warm(point.x,point.y,1900,1040);
  const sources=world.art.diagnostics().residentGroundSources;
  if(!kind)return {...point,zoom,sources};
  const object=kind==="snow_cottage"?lodge:world.setpieces.objects.find(object=>object.anchor==="colp_lodge"&&object.kind===kind);
  const frame=object&&world.raster.coldpineLodgeFrame(object);
  if(!frame)throw Error("Expected native lodge or firewood at its original position");
  const left=(frame.left-cameraX)*zoom,right=left+frame.width*zoom;
  const top=(frame.top-cameraY)*zoom,bottom=top+frame.height*zoom;
  const layer=document.createElement("canvas").getContext("2d");
  const foreground=world.raster.drawArchitectureForeground(layer,world.player,world.setpieces.objects);
  if(kind==="snow_cottage"&&(depth?foreground!==1:
     foreground!==0||landmark!=="coldpine_lodge_shelter"||top<24||bottom>=innerHeight||left<0||right>innerWidth))
   throw Error("The Coldpine lodge roof must cover the player behind it and stay fully in frame from the front");
  return {...point,zoom,landmark,sources,foreground,art:{left,top,right,bottom}};
 },[x,y,kind,depth]);
 for(const [name,x,y,kind,source,depth=false] of [
  ["coldpine-native-lodge-arrival",14760,9480,"","footing"],
  ["coldpine-native-lodge-front",14600,9820,"snow_cottage","footing"],
  ["coldpine-native-lodge-depth",14649,9522,"snow_cottage","footing",true],
  ["coldpine-native-lodge-firewood",15145,9865,"woodpile","footing"],
  ["coldpine-native-lodge-snow-verge",14930,9300,"","snow_verge"]
 ]){
  const view=await visitColdpineLodge([x,y,kind,depth]);
  const url=`./assets/veilward_coldpine_lodge_${source}.webp?v=1`;
  assert.ok(view.sources.includes(url),`The native Coldpine lodge surface must be available at ${name}`);
  if(name==="coldpine-native-lodge-arrival")assert.ok(view.zoom>=.775,"The Coldpine Atlas arrival keeps its usual travel scale");
  preparedSources.add(url);
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("coldpine-native-lodge-front-night",{...await visitColdpineLodge([14600,9820,"snow_cottage",false]),backingPixels,deviceScaleFactor:2});
 await capture("coldpine-native-lodge-court-night",{...await visitColdpineLodge([14760,9480,"",false]),backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 const visitVillageSquare=([x,y,seed,view])=>page.evaluate(async ([x,y,seed,view])=>{
  const world=window.surveyStream;
  const point=world.footprint.safePoint(x,y);
  const house=world.setpieces.objects.find(o=>o.kind==="snow_cottage"&&o.seed===seed);
  if(!house||!world.blocked(house.x,house.y)||world.blocked(point.x,point.y))
   throw Error("The original Hollowreach cottage footprint and the walkable court must remain intact");
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY,centerX=point.x,landmark}=world.framing(innerWidth,innerHeight);
  const cameraX=centerX-innerWidth/(zoom*2),cameraY=point.y-innerHeight*anchorY/zoom;
  Object.assign(world.camera,{x:cameraX,y:cameraY});
  await world.prepareGround(point.x,point.y,innerWidth/zoom+1200,innerHeight/zoom+1000);
  world.warm(point.x,point.y,1920,1100);
  const frame=world.raster.hollowreachCottageFrame(house), lights=world.raster.hollowreachCottageLights(house);
  if(!frame||!lights.length||lights.some(light=>light.x<frame.left||light.x>frame.left+frame.width||light.y<=frame.top+frame.height*.5||light.y>=frame.footY))
   throw Error("The native cottage and its original position must have lights on the painted walls");
  const left=(frame.left-cameraX)*zoom,right=left+frame.width*zoom;
  const top=(frame.top-cameraY)*zoom,bottom=top+frame.height*zoom;
  const layer=document.createElement("canvas").getContext("2d");
  const foreground=world.raster.drawArchitectureForeground(layer,world.player,world.setpieces.objects);
  if(view==="front"&&(foreground!==0||landmark!=="hollowreach_cottage_"+seed||top<52||bottom>=innerHeight||left<0||right>innerWidth))
   throw Error("The complete roof and Wanderer must fit together in front of the original cottage");
  if(view==="behind"&&foreground!==1)throw Error("The native south cottage must cover the Wanderer across its original rear");
  if(view==="arrival"&&(top<52||bottom>=innerHeight||anchorY*innerHeight-129*zoom<61))
   throw Error("The first landscape view should keep the southern cottage and the Wanderer below the HUD");
  return {...point,zoom,landmark,foreground,lights,art:{left,top,right,bottom},sources:world.art.diagnostics().residentGroundSources};
 },[x,y,seed,view]);
 const villageArrival=await visitVillageSquare([16920,18300,13,"arrival"]);
 for(const url of hollowreachEntrySources.slice(0,2)){
  assert.ok(villageArrival.sources.includes(url),`Expected the native village square painting ${url}`);
  preparedSources.add(url);
 }
 await capture("hollowreach-native-square-arrival",{...villageArrival,backingPixels,deviceScaleFactor:2});
 for(const [name,x,y,seed,view] of [
  ["hollowreach-native-north-cottage",16710,18298,11,"front"],
  ["hollowreach-native-south-cottage",16660,18736,13,"front"],
  ["hollowreach-native-cottage-roof-depth",16635,18465,13,"behind"],
  ["hollowreach-native-shelterbelt",16820,17910,11,"pass"],
  ["hollowreach-native-square-outlet",17115,18422,11,"pass"],
  ["hollowreach-native-smith-annex",18202,18912,39,"front"]
 ])await capture(name,{...await visitVillageSquare([x,y,seed,view]),backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("hollowreach-native-square-night",{...await visitVillageSquare([16920,18300,13,"arrival"]),backingPixels,deviceScaleFactor:2});
 await capture("hollowreach-native-south-cottage-night",{...await visitVillageSquare([16660,18736,13,"front"]),backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 const visitFrostbridge=([x,y,wet,front])=>page.evaluate(async ([x,y,wet,front])=>{
  const world=window.surveyStream;
  const route=world.geometry.roads.find(edge=>edge.crossing==="frostbridge_main");
  const point=world.footprint.safePoint(x,y??21180+route.halfWidth*.63);
  if(world.blocked(point.x,point.y)||!world.blocked(24950,21620)||
     (wet&&world.geometry.waterFootprintAt(point.x,point.y,0)?.id!==route.waterway))
   throw Error("Frostbridge must keep its original passable deck and the physical water around it");
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY,centerX=point.x}=world.framing(innerWidth,innerHeight);
  const cameraX=centerX-innerWidth/(zoom*2),cameraY=point.y-innerHeight*anchorY/zoom;
  Object.assign(world.camera,{x:cameraX,y:cameraY});
  await world.prepareGround(point.x,point.y,innerWidth/zoom+960,innerHeight/zoom+820);
  world.warm(point.x,point.y,1920,1080);
  const canvas=document.createElement("canvas").getContext("2d");
  const foreground=world.routeArt.drawFrostbridgeForeground(canvas,world.player);
  const winter=window.VeilwardHollowreachArt.create(world.geometry,world.footprint);
  const ice=wet?winter.paintFrostbridgeShore(canvas,[x-680,point.y-520,x+680,point.y+520]):0;
  if(front&&!foreground||wet&&ice<2)throw Error("The original bridge rail and terrain-backed river ice must render at their physical contacts");
  return {...point,zoom,wet,foreground,ice,sources:world.art.diagnostics().residentGroundSources};
 },[x,y,wet,front]);
 const bridgeFooting="./assets/veilward_frostbridge_bank_footing.webp?v=2";
 const bridgeCurrent="./assets/veilward_frostbridge_bridge_current.webp?v=2";
 for(const [name,x,y,source,wet=false,front=false] of [
  ["frostbridge-native-west-arrival",21900,21180,bridgeFooting],
  ["frostbridge-native-west-drift",22709,21180,bridgeFooting],
  ["frostbridge-native-west-abutment",24370,21180,bridgeFooting],
  ["frostbridge-native-deck",24643,21180,bridgeCurrent,true],
  ["frostbridge-native-south-rail",24643,null,bridgeCurrent,true,true],
  ["frostbridge-native-east-abutment",24965,21180,bridgeFooting],
  ["frostbridge-native-east-landing",25303,21180,bridgeFooting]
 ]){
  const view=await visitFrostbridge([x,y,wet,front]);
  assert.ok(view.sources.includes(source),`The native Frostbridge painting should decode at ${name}`);
  preparedSources.add(source);
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("frostbridge-native-timber-night",{...await visitFrostbridge([24643,21180,true,false]),backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 const heatherwoodTrackPoint=([x,y,treeSide])=>page.evaluate(async ([x,y,treeSide])=>{
  const world=window.surveyStream;
  const position=world.footprint.safePoint(x,y);
  let root=null,point=position;
  if(treeSide){
   const box=[x-950,y-800,x+950,y+700];
   const distance=oak=>Math.hypot(x-oak.x,y-oak.y);
   const candidates=[...world.footprint.cells(box,0),...world.footprint.groves(box,0)].filter(oak=>
    oak.solid&&oak.kind==="oak"&&world.footprint.regionAt(oak.x,oak.y)?.id==="heatherwood"&&
    world.geometry.nearRoad(oak.x,oak.y,edge=>edge.id==="commons--heather_path",490));
   candidates.sort((left,right)=>distance(left)-distance(right));
   for(const oak of candidates){
    const [dx,dy]=treeSide==="front"?[65,150]:[40,-105];
    const p=world.footprint.safePoint(oak.x+dx,oak.y+dy);
    if(world.blocked(p.x,p.y)||!world.blocked(oak.x,oak.y)||(p.y>oak.y)!==(treeSide==="front"))continue;
    root={id:oak.id,x:oak.x,y:oak.y};point=p;break;
   }
   if(!root)throw Error("The north-track tree must use an original physical root and a walkable camera");
  }
  if(world.blocked(point.x,point.y))throw Error("The original Heatherwood track must remain passable");
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY,centerX=point.x}=world.framing(innerWidth,innerHeight);
  Object.assign(world.camera,{x:centerX-innerWidth/(zoom*2),y:point.y-innerHeight*anchorY/zoom});
  await world.prepareGround(point.x,point.y,innerWidth/zoom+960,innerHeight/zoom+820);
  world.warm(point.x,point.y,1930,1080);
  const sources=world.art.diagnostics().residentGroundSources;
  return {...point,zoom,sources,root};
 },[x,y,treeSide]);
 const heatherTrackPrefix="./assets/veilward_heatherwood_";
 for(const [name,x,y,asset] of [
  ["heatherwood-native-commons-edge",57300,39900,"commons_track"],
  ["heatherwood-native-meadow-verge",56974,39142,"commons_track"],
  ["heatherwood-native-golden-rise",56300,37577,"commons_track"],
  ["heatherwood-native-heather-shelf",55627,36013,"commons_track"],
  ["heatherwood-native-north-track-junction",55260,35160,"north_track_junction"],
  ["heatherwood-native-upper-heath",55750,34728,"ravine_track"],
  ["heatherwood-native-copper-verge",56759,33837,"ravine_track"],
  ["heatherwood-native-ravine-junction",58320,32460,"ravine_track_junction"]
 ]){
  const view=await heatherwoodTrackPoint([x,y,null]);
  const url=heatherTrackPrefix+asset+".webp?v=1";
  assert.ok(view.sources.includes(url),`The native Heatherwood footing must decode at ${name}`);
  preparedSources.add(url);
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 for(const [name,x,y,band] of [
  ["commons-arrival",55460,35625,"lower"],
  ["fork-center",55260,35160,"fork"],
  ["western-verge",54965,35198,"fork"],
  ["greenwood-exit",54863,34679,"upper"],
  ["ravine-exit",55750,34728,"upper"]
 ]){
  const view=await heatherwoodTrackPoint([x,y,null]);
  const url=heatherTrackPrefix+"north_fork_"+band+".webp?v=1";
  assert.deepEqual([view.x,view.y,view.zoom],[x,y,.78],"The original fork must stay walkable at the normal camera");
  assert.ok(view.sources.includes(url),`The native fork painting should decode at ${name}`);
  preparedSources.add(url);
  await capture(`heatherwood-fork-${name}`,{...view,backingPixels,deviceScaleFactor:2});
 }
 await capture("heatherwood-native-rooted-tree",{...await heatherwoodTrackPoint([56300,37577,"front"]),backingPixels,deviceScaleFactor:2});
 await capture("heatherwood-native-tree-depth",{...await heatherwoodTrackPoint([56300,37577,"behind"]),backingPixels,deviceScaleFactor:2});
 for(const [name,x,y] of [
  ["heatherwood-meadow-interior",53622,34088],
  ["heatherwood-meadow-upland-blend",54366,33402],
  ["heatherwood-meadow-old-crown-edge",52897,32974]
 ]){
  const view=await heatherwoodTrackPoint([x,y,null]);
  assert.deepEqual([view.x,view.y,view.zoom],[x,y,.78],"The meadow transition must remain walkable at the normal camera");
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 const fallsClimbSource="./assets/veilward_falls_native_climb_ground.webp?v=1";
 for(const [name,at] of [
  ["falls-native-climb-approach",.06],["falls-native-climb-starter",.152],
  ["falls-native-climb-lower-flight",.311],["falls-native-climb-middle-flight",.479],
  ["falls-native-climb-fern-landing",.56],["falls-native-climb-upper-flight",.638],
  ["falls-native-climb-final-flight",.811],["falls-native-climb-lookout-approach",.93]
 ]){
  const view=await routeVisit("falls_e--falls_overlook",2,false,at);
  const sources=await page.evaluate(()=>window.surveyStream.art.diagnostics().residentGroundSources);
  assert.ok(sources.includes(fallsClimbSource),`The native Falls stair ground must be resident at ${name}`);
  preparedSources.add(fallsClimbSource);
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("falls-native-climb-night",{...await routeVisit("falls_e--falls_overlook",2,false,.638),backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 for(const [name,at,part] of [
  ["litter-approach",.287,"litter"],["slate-footing",.448,"slate"],
  ["loam-descent",.572,"loam"],["rooted-verge",.668,"loam"],
  ["woodland-duff",.809,"duff"],["southern-release",.868,"duff"]
 ]){
  const view=await routeVisit("falls_overlook--greenwood_south",2,false,at);
  const scene=await page.evaluate(()=>{
   const world=window.surveyStream;
   return {zoom:world.framing(innerWidth,innerHeight).zoom,sources:world.art.diagnostics().residentGroundSources};
  });
  const url=`./assets/veilward_falls_south_trail_${part}.webp?v=1`;
  assert.ok(scene.sources.includes(url),`The southern Falls painting should be resident at ${name}`);
  assert.equal(scene.zoom,.78,"The south trail must remain at the normal landscape zoom");
  preparedSources.add(url);
  await capture(`falls-south-trail-${name}`,{...view,...scene,backingPixels,deviceScaleFactor:2});
 }
 for(const [name,road,at] of [
  ["southern-fork","falls_overlook--greenwood_south",.954],
  ["oak-litter","greenwood_south--greenwood_hearth",.43],
  ["root-contact","greenwood_south--greenwood_hearth",.72],
  ["cottage-eaves","greenwood_south--greenwood_hearth",.96],
  ["hermit-bracken","greenwood_hearth--hermit",.62]
 ])await capture("woodland-walk-"+name,{...await routeVisit(road,2,false,at),backingPixels,deviceScaleFactor:2});
 const causewayEdge="island--mossmere_e";
 const causewayBankSource="./assets/veilward_mossmere_causeway_native_banks.webp?v=1";
 for(const [name,at,bank] of [
  ["mossmere-native-causeway-island",.15,true],["mossmere-native-causeway-island-toe",.201,true],
  ["mossmere-native-causeway-first-join",.301,false],["mossmere-native-causeway-second-join",.429,false],
  ["mossmere-native-causeway-third-join",.584,false],["mossmere-native-causeway-fourth-join",.716,false],
  ["mossmere-native-causeway-east-toe",.824,true],["mossmere-native-causeway-east",.872,true]
 ]){
  const view=await routeVisit(causewayEdge,2,false,at);
  const contacts=await page.evaluate(({x,y})=>{
   const world=window.surveyStream;
   const wet=!!world.geometry.waterFootprintAt(x,y,0,water=>water.id==="mossmere_lake");
   const {path,halfWidth}=world.geometry.roads.find(road=>road.id==="island--mossmere_e");
   const [[x0,y0],[x1,y1]]=path;
   const reach=(halfWidth+45)/Math.hypot(x1-x0,y1-y0);
   const normal=[(y0-y1)*reach,(x1-x0)*reach];
   return {wet,guarded:[-1,1].every(sign=>world.blocked(x+sign*normal[0],y+sign*normal[1])),
    sources:world.art.diagnostics().residentGroundSources};
  },view);
  if(bank){
   assert.ok(contacts.sources.includes(causewayBankSource),`Native bank ground must decode at ${name}`);
   preparedSources.add(causewayBankSource)
  }else assert.ok(contacts.wet&&contacts.guarded,`The original wet span must retain its off-deck water hazard at ${name}`);
  await capture(name,{...view,wet:contacts.wet,backingPixels,deviceScaleFactor:2});
 }
 const visitMemorial=([x,y],front=false)=>page.evaluate(async ([x,y,front])=>{
  const world=window.surveyStream;
  const point=world.footprint.safePoint(x,y);
  if(world.blocked(point.x,point.y)||!world.blocked(30000,10200))
   throw Error("Expected the original Northwatch plinth and walkable snowfields");
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY,centerX=point.x,landmark}=world.framing(innerWidth,innerHeight);
  const cameraX=centerX-innerWidth/(2*zoom),cameraY=point.y-innerHeight*anchorY/zoom;
  Object.assign(world.camera,{x:cameraX,y:cameraY});
  await world.prepareGround(point.x,point.y,innerWidth/zoom+400,innerHeight/zoom+400);
  world.warm(point.x,point.y,innerWidth/zoom+200,innerHeight/zoom+200);
  const memorial=world.raster.memorialFrame;
  const top=(memorial.footY-memorial.foot-cameraY)*zoom;
  const bottom=(memorial.footY-memorial.foot+memorial.height-cameraY)*zoom;
  const left=(memorial.x-memorial.width*.5-cameraX)*zoom,right=(memorial.x+memorial.width*.5-cameraX)*zoom;
  if(front&&(landmark!=="northwatch_plaza"||top<26||bottom>innerHeight||left<0||right>innerWidth))
   throw Error("The normal landscape camera should fit the carved memorial and the player at its footing");
  const sources=world.art.diagnostics().residentGroundSources;
  return {...point,zoom,landmark,art:{top,bottom,left,right},sources,elevation:world.geometry.elevationAt(point.x,point.y)};
 },[x,y,front]);
 for(const [name,x,y,front] of [
  ["northwatch-memorial-native-arrival",30780,11040,false],
  ["northwatch-memorial-native-west",29620,10770,false],
  ["northwatch-memorial-native-east",30440,10965,false],
  ["northwatch-memorial-native-frontage",30000,10652,true]
 ]){
  const point=await visitMemorial([x,y],front);
  assert.equal(point.elevation,6,`The original memorial terrace stays level at ${name}`);
  for(const source of ["./assets/veilward_northwatch_memorial_court.webp?v=1","./assets/veilward_northwatch_memorial_fork.webp?v=1"])
   assert.ok(point.sources.includes(source),`The original terrace needs both native paintings at ${name}`);
  for(const source of point.sources)preparedSources.add(source);
  await capture(name,{...point,backingPixels,deviceScaleFactor:2});
 }
 const memorialNight=await visitMemorial([30000,10652],true);
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("northwatch-memorial-native-night",{...memorialNight,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 const nativeCliffVisit=(id,x,y)=>page.evaluate(async([id,x,y])=>{
  const world=window.surveyStream;
  const point=world.footprint.safePoint(x,y);
  if(world.blocked(point.x,point.y))throw Error("Expected a walkable foothold at "+[x,y].join(","));
  if(id){
   const wall=world.geometry.solids.find(solid=>solid.id===id);
   const center=wall.polygon.reduce(([x,y],[px,py])=>[x+px*.25,y+py*.25],[0,0]);
   if(!world.blocked(...center))throw Error("Expected the original wall at "+id);
  }
  Object.assign(world.player,point,{moving:false});
  const {zoom,anchorY}=world.framing(innerWidth,innerHeight);
  Object.assign(world.camera,{x:point.x-innerWidth/(2*zoom),y:point.y-innerHeight*anchorY/zoom});
  await world.prepareGround(point.x,point.y);
  world.warm(point.x,point.y,1900,1040);
  if(!id)return {...point,zoom};
  const cliff=world.art.diagnostics().nativeCliffs.find(cliff=>cliff.id===id);
  if(!cliff)throw Error("The local native wall must decode offline at "+id);
  if(id==="worldscar_cliff_face"&&x===68730){
   const apron=world.art.diagnostics().residentGroundSources.filter(url=>url.includes("worldscar_cliff_apron_"));
   if(apron.length!==4)throw Error("All four original cliff apron paintings must decode offline at the Worldscar toe");
  }
  if(id==="worldscar_cliff_face"&&x===70030){
   const {residentGroundSources}=world.art.diagnostics();
   if(!residentGroundSources.includes("./assets/veilward_worldscar_rim_drop.webp?v=1"))
    throw Error("The native Worldscar rim must decode offline at the original east boundary");
   if(!world.footprint.onLand(point.x,point.y)||world.footprint.onLand(point.x+700,point.y)||
      !world.blocked(point.x+700,point.y))
    throw Error("The original east boundary must separate dry footing from the drop");
  }
  return {...point,zoom,cliff};
 },[id,x,y]);
 for(const [name,id,x,y] of [
  ["coldpine-wall-west-toe","colpine_cliff_face",8980,7270],
  ["coldpine-wall-wind-cut","colpine_cliff_face",10020,7060],
  ["coldpine-wall-eastern-snow","colpine_cliff_face",10837,6820],
  ["coldpine-wall-upper-rim","colpine_cliff_face",10020,4840],
  ["northwatch-escarpment-west","northwatch_cliff_face",27230,17715],
  ["northwatch-escarpment-foot","northwatch_cliff_face",28080,17740],
  ["northwatch-escarpment-rim","northwatch_cliff_face",27950,16460],
  ["worldscar-escarpment-west","worldscar_cliff_face",68210,12555],
  ["worldscar-escarpment-foot","worldscar_cliff_face",68730,12640],
  ["worldscar-escarpment-east","worldscar_cliff_face",69420,12980],
  ["worldscar-escarpment-rim-drop","worldscar_cliff_face",70030,13290],
  ["ravine-escarpment-east","ravine_cliff_face",60230,39240],
  ["ravine-escarpment-foot","ravine_cliff_face",59700,39400],
  ["ravine-escarpment-west","ravine_cliff_face",58920,39715]
 ]) await capture(name,{...await nativeCliffVisit(id,x,y),backingPixels,deviceScaleFactor:2});
 for(const [name,x,y] of [
  ["worldscar-east-shelf-ring-fade",64330,14363],
  ["worldscar-east-shelf-cairn-saddle",65081,13722],
  ["worldscar-east-shelf-mica",65423,13691],
  ["worldscar-east-shelf-ruins",66350,13474],
  ["worldscar-east-shelf-cliff-approach",67284,13182]
 ]){
  const view=await nativeCliffVisit(null,x,y);
  assert.equal(view.zoom,.78,"The original east shelf must keep the normal walking camera");
  if(name==="worldscar-east-shelf-mica"){
   const {shelfSources,paintedFrames,originalContact,frontContact,backContact}=await page.evaluate(()=>{
    const world=window.surveyStream;
    const bounds=[64890,12980,67350,14280];
    const shelfSources=world.art.diagnostics().residentGroundSources.filter(url=>url.includes("worldscar_east_shelf_"));
    const features=world.footprint.cells(bounds);
    const cairn=features.find(feature=>feature.id==="field_171_36");
    const ruin=features.find(feature=>feature.id==="field_174_35");
    if(!ruin)throw Error("The original east shelf ruin is required for the depth check");
    const ctx=document.createElement("canvas").getContext("2d");
    const draw=ctx.drawImage,frames=new Set();
    let atRuin=false;
    ctx.drawImage=function(image,x,y,...argumentsForDraw){
     if(image.src?.includes("veilward_worldscar_east_cairns.webp")){
      frames.add(`${x},${y}`);
      const transform=ctx.getTransform();
      if(Math.abs(transform.e-ruin.x)<.03&&Math.abs(transform.f-ruin.y)<.03)atRuin=true;
     }
     return draw.call(this,image,x,y,...argumentsForDraw);
    };
    world.illustration.drawFeatures(ctx,bounds);
    const paintedFrames=frames.size;
    atRuin=false;
    world.illustration.drawDynamicForest(ctx,bounds,{x:ruin.x-60,y:ruin.y-90},"front");
    const frontContact=atRuin;
    atRuin=false;
    world.illustration.drawDynamicForest(ctx,bounds,{x:ruin.x-60,y:ruin.y+90},"back");
    return {shelfSources,paintedFrames,originalContact:cairn?.solid&&world.blocked(cairn.x,cairn.y),
     frontContact,backContact:atRuin};
   });
   const expectedSources=["iron","lower","mica","rim","ring","saddle"]
    .map(panel=>`./assets/veilward_worldscar_east_shelf_${panel}.webp?v=1`);
   assert.deepEqual(shelfSources.toSorted(),expectedSources,"All six named east shelf paintings must decode offline");
   for(const source of shelfSources)preparedSources.add(source);
   assert.equal(paintedFrames,4,"The source cairn and ruins must use distinct native silhouettes");
   assert.equal(originalContact,true,"The original cairn footprint must remain solid");
   assert.ok(frontContact&&backContact,"The ruin must sort around the Wanderer's feet in both directions");
  }
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 const marketFire=await page.evaluate(()=>window.surveyStream.illustration.marketFire);
 assert.deepEqual(marketFire,{x:63705,y:41691.6},"The market light must use the original source-checked fire");
 for(const [name,panel,x,y] of [
  ["arrival","arrival",62940,41284],
  ["yard","yard",63900,41520],
  ["dyer-footing","dyer",63820,41402],
  ["herbalist-footing","herbs",64220,41722],
  ["clay-exit","exit",65120,40700]
 ]){
  const view=await nativeCliffVisit(null,x,y);
  assert.deepEqual(view,{x,y,zoom:.78},"Trade ground must preserve the walkable contact and camera");
  const source=`./assets/veilward_heatherwood_trade_${panel}.webp?v=1`;
  const resident=await page.evaluate(()=>window.surveyStream.art.diagnostics().residentGroundSources);
  assert.ok(resident.includes(source),`The named market painting must decode offline at ${name}`);
  preparedSources.add(source);
  await capture(`heatherwood-trade-${name}`,{...view,backingPixels,deviceScaleFactor:2});
 }
 const fireside=await nativeCliffVisit(null,63660,41640);
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("heatherwood-trade-fire-at-night",{...fireside,marketFire,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 for(const [panel,x,y,maxZoom] of [
  ["frontage",30000,10652,.46],
  ["fork",30780,11040,.78],
  ["shoulder",31300,10810,.78]
 ]){
  const view=await nativeCliffVisit(null,x,y);
  assert.equal(view.x,x,"The memorial approach must keep its original footpoint");
  assert.equal(view.y,y,"The memorial approach must keep its original footpoint");
  assert.ok(view.zoom<=maxZoom,"The memorial and ordinary route retain their gameplay framing");
  const source=`./assets/veilward_northwatch_native_court_${panel}.webp?v=1`;
  const ready=await page.evaluate(({source,x,y})=>{
   const world=window.surveyStream;
   return world.art.diagnostics().residentGroundSources.includes(source)&&
    world.blocked(30000,10200)&&!world.geometry.waterFootprintAt(x,y);
  },{source,x,y});
  assert.ok(ready,`Native Northwatch ${panel} must decode on dry ground around the original solid plinth`);
  preparedSources.add(source);
  await capture(`northwatch-native-court-${panel}`,{...view,backingPixels,deviceScaleFactor:2});
 }
 const mossmereEastRoad="falls_e--mossmere_e";
 for(const [panel,station] of [["windbank",.727],["runoff",.782],["tawny",.836],["sedge",.897],["junction",.957]]){
  const point=await routeVisit(mossmereEastRoad,2,false,station);
  const source=`./assets/veilward_mossmere_east_upland_${panel}.webp?v=1`;
  const ground=await page.evaluate(source=>{
   const world=window.surveyStream,{x,y}=world.player;
   return {loaded:world.art.diagnostics().residentGroundSources.includes(source),
    safe:!world.blocked(x,y)&&!world.geometry.waterFootprintAt(x,y),
    road:world.geometry.nearRoad(x,y)?.edge.id,elevation:world.geometry.elevationAt(x,y),
    zoom:world.framing(innerWidth,innerHeight).zoom};
  },source);
  assert.ok(ground.loaded&&ground.safe,"Each new east upland painting must prepare at the original dry footpoint");
  assert.equal(ground.road,mossmereEastRoad);
  assert.ok(Math.abs(ground.elevation-(2-station))<.005,"The original Mossmere approach grade follows the source path");
  assert.equal(ground.zoom,.78);
  preparedSources.add(source);
  await capture(`mossmere-east-upland-${panel}`,{...point,backingPixels,deviceScaleFactor:2});
 }
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("mossmere-east-upland-junction-at-night",{...await routeVisit(mossmereEastRoad,2,false,.957),backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 assert.equal(preparedSources.size,156,"All regional ground sheets must decode at the gameplay camera");
 for(const [name,x,y] of [
  ["coldpine-open-western-snowfield",8980,7270],
  ["coldpine-open-upper-rim",10001,4886],
  ["coldpine-open-northern-fade",10300,4235],
  ["coldpine-open-northern-exit",11200,3540]
 ]){
  const view=await nativeCliffVisit(null,x,y);
  assert.equal(view.zoom,.78,"The open Coldpine field must stay at the usual walking camera");
  assert.equal(await page.evaluate(()=>window.VeilwardTerrainArt.coldpineOpenGroundReady),true,"The native Coldpine floor must be ready offline");
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 for(const [name,x,y] of [
  ["coldpine-cliff-native-west-contact",8980,7270],
  ["coldpine-cliff-native-physical-toe",10075,6955],
  ["coldpine-cliff-native-dry-footing",10020,7060]
 ]){
  const view=await nativeCliffVisit("colpine_cliff_face",x,y);
  assert.equal(view.zoom,.78,"The original cliff foothold must use the walking camera");
  await capture(name,{...view,backingPixels,deviceScaleFactor:2});
 }
 const coldpineNight=await nativeCliffVisit("colpine_cliff_face",10020,7060);
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("coldpine-wall-night",{...coldpineNight,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 const westFootbridge=await routeVisit("mossmere_west_footbridge",2,true);
 assert.equal(await page.evaluate(()=>{
  const {mossmereWestDeck,mossmereWestRail,mossmereWestShore}=window.surveyStream.art.diagnostics();
  return mossmereWestDeck&&mossmereWestRail&&mossmereWestShore>=3;
 }),true,"The Mossmere west deck, rails and source-placed shore must decode offline");
 await capture("phone-mossmere-west-timber",{...westFootbridge,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("night-mossmere-west-timber",{...westFootbridge,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 const eastCauseway=await routeVisit("mossmere_east_causeway",2,true);
 assert.equal(await page.evaluate(()=>{
  const {mossmereEastDeck,mossmereEastShore}=window.surveyStream.art.diagnostics();
  return mossmereEastDeck&&mossmereEastShore>=3;
 }),true,"The east causeway and its source-placed shore must decode offline");
 await capture("phone-mossmere-east-causeway",{...eastCauseway,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("night-mossmere-east-causeway",{...eastCauseway,backingPixels,deviceScaleFactor:2});
 await tap("#pauseBtn");await tap("#lightPreviewBtn");
 await capture("phone-frostbridge-timber",{...await routeVisit("frostbridge_main",2,true),backingPixels,deviceScaleFactor:2});
 await capture("phone-falls-masonry",{...await routeVisit("falls_bridge",2,true),backingPixels,deviceScaleFactor:2});
 await capture("phone-northwatch-masonry",{...await routeVisit("northwatch_span",2,true),backingPixels,deviceScaleFactor:2});
 await jump("village");
 await page.waitForFunction(expected=>{
  const {residentGroundSources}=window.surveyStream.art.diagnostics();
  return residentGroundSources.length===expected.length&&
   residentGroundSources.every((url,i)=>url===expected[i]);
 },hollowreachEntrySources);
 const town=join(output,"hollowreach");
 const visitorFrame=await reviewVillagePreview(page,town);
 await tap("#pauseBtn");
 await tap("#worldPreviewBtn");
 await page.waitForFunction(() => document.querySelector("#game").width===844);
 const campaignFrame=await reviewVillageAdventure(page,town);
 assert.deepEqual(visitorFrame,campaignFrame,"Both workshop visits must use the same scale");
 await highDensity.close();
 assert.deepEqual(pageErrors, []);
 assert.deepEqual(failedRequests, []);
 await writeFile(join(output, "survey.json"), JSON.stringify({candidate, chromium: browser.version(), counts, routeReplays, screenshots}, null, 2));
 console.log("Overworld survey PASS: offline adventure, movement, save/reload, two-tab save isolation, in-game atlas, 65 bidirectional routes, and all 48 passable camera anchors");
} finally {
 await browser?.close();
 server?.kill();
 await rm(documentRoot, {recursive: true, force: true});
}
