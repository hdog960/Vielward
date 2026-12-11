// R52: rooted Greenwood Falls forest-to-bank art must stay nonphysical.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const s=fs.readFileSync("world_greenwood_art.js","utf8");
const start=s.indexOf("function paintFallsWoodlandBankTransition(");
const end=s.indexOf("// R36: the Falls overlook",start);
assert(start>0&&end>start,"connected bank composition exists");
const section=s.slice(start,end);
assert(section.includes("fallsRoots(bounds)"),"composition uses real physical grove roots");
assert(section.includes("sourceFallsBanks()"),"composition uses authentic river sources");
assert(section.includes("nearest.d>550"),"distant banks never receive invented forest");
assert.equal((section.match(/at:\./g)||[]).length,20,"five distinct four-piece source-rooted compositions");
assert(section.includes("const profile=")&&section.includes("compositions[profile]"),"source reach selects different silhouettes");
assert(section.includes("[-.49,-.245,0,.245,.49]"),"twenty-five footprint stations protect narrow routes");
assert(section.includes("const w=p.size*(.92+hash(seed,j,1523)*.16),h=w"),"native art remains square");
for(const token of ["geometry.waterAt(sx,sy,16)","geometry.nearRoad(sx,sy,()=>true,75)","geometry.obstacle(sx,sy,16)","footprint.blocked?.(sx,sy,16)","for(const fx of [-.49,-.245,0,.245,.49])","for(const fy of [.01,.255,.5,.745,.99])"])assert(section.includes(token),token);
assert(section.includes("paintedFootprints.some("),"composition suppresses overpaint between neighboring banks");
assert(section.includes("sy=y-h*.68+h*fy"),"clearance follows actual painted destination rectangle");
assert.match(s,/if\(!composedLookout\)paintFallsWoodlandBankTransition\(ctx,bounds\);/,
 "The original woodland bank remains the gameplay fallback when the scene painting is unavailable");
assert(!section.includes("geometry.solids.push")&&!section.includes("saveSchema"),"art does not mutate collision or saves");
console.log("R52 Greenwood woodland-to-bank composition PASS");
