# Veilward road to 1.0

The existing client is v1.3.36. The recovery work is on `phase9-road-to-1.0`, starting from [main e9fb2f0](https://github.com/hdog960/Vielward/commit/e9fb2f03c6f34c4202e555e7ed0346f84113dd20). The live Pages source is the root of `main`. Pages publication is limited to the original main build.

**Technical progress verified locally** · 5% of the weighted 1.0 roadmap. Phase 0 is qualified locally. Phase 1 has evidence and working art changes, with its exit still pending.

| Road to 1.0 phase | Weight | Evidence status |
|---|---:|---|
| 0. Recovery and technical baseline | 5% | Baseline repair qualified locally and in GitHub Actions. |
| 1. Overworld art recovery | 18% | The creator rejected R94 and R107 on 2026-12-11. Repeated surfaces, straight-looking roads and floating trees remain the priorities. R134 repainted Coldpine. R136 and R142 cover the Worldscar ascent, outlook and southern descent. R144 and R145 connect both branches beyond the fork through eleven close paintings. R137 through R139 connect the Heatherwood through-route, market, cave shelf and eastern Greenwood branch with twenty-three close paintings. R140 rebuilds Frostbridge’s span and landings, R141 continues through the Thawline, and R143 rebuilds the Falls crossing and banks. R146 repaints Hollowreach’s east outlet and prepares its ground before the preview opens. R147 through R149 connect the repainted Northwatch span, memorial flights, ridge loop and return stairs. R150 carries East Ridge into Greenwood. R151 and R152 paint the full Northwatch ridge into Worldscar and ground nearby scenery. R153 connects North Woods to Greenwood Gate. R154 repaints the Ravine west descent and both lamps. R155 paints the rope span, both approaches and the dry chasm. R156 repaints the east rim and cave trail and grounds their plants. R157 repaints the Old Crown foothill and Ravine links. R158 paints the western Greenwood approach and sets the watchtower flights into the slope. R159 paints the eastern switchback and Old Crown bypass. R160 repaints the Falls currents, dry banks, rooted foliage and original snowstones. R161 rebuilds the Mossmere west footbridge, both landings and the sanctuary approach. R162 prepares nearby native terrain off the rendering thread and verifies the offline fallback. R163 rebuilds the Mossmere east causeway, its landings and shallow water. R164 gives the whole west-bank trail from the Falls to Mossmere distinct native ground at the normal camera. R165 rebuilds Stoneford as a shallow raised slate crossing, with distinct bank materials and gravel beneath the water. R166 continues through the lower Thawline with ten native paintings covering the mobile view and four rooted saplings. R167 connects Stoneford to Greenwood Hearth with eleven close ground paintings and four distinct rooted trees. R168 covers the eastern Falls route to Mossmere with seventeen close paintings and three native heaths at source contacts. R170 sharpens woodland and meadow ground beyond the painted roads while keeping its original scale. R171 rebuilds the southwest Mossmere trail, southern shallows and dry shoreline with native wetland soil and rooted alders. R172 completes the southern Mossmere circuit with thirteen additional native paintings and twenty-four clear verge contacts. R173 gives the North Woods–Worldscar approach thirteen close paintings, finer scree and three rooted tree profiles. R174 gives the south Hollowreach and upper Thawline road fourteen distinct paintings and sharpens snow, frost and thaw soil beyond the trails. R175 connects Greenwood Gate with the Hearth and southern trail and grounds the new alder, sapling and foothill tree silhouettes at their live depths. R176 decodes nearby source paintings with identical terrain pixels at the existing camera scale. R177 carries thirteen native winter paintings and grounded verge art from Hollowreach to Coldpine and the Northwatch span. R178 paints both Hermit approaches and the west Falls river road with fourteen native surfaces, grounds the forest canopies and replaces both blocky lantern markers at their source contacts. R179 paints the eastern Greenwood road through the Old Crown approach, grounds four new tree profiles, removes the detached eastern Hearth crowns and replaces the old firewood stamp. R180 removes hidden diagnostic updates during ordinary play. R181 sharpens the native highland ground, gives the western Worldscar benches distinct surfaces and grounds three wind-shaped tree profiles. R182 spreads terrain preparation across frames without changing the painted result. R183 gives existing western Worldscar boulders four distinct slate and schist forms. R184 repaints the Heatherwood market ground, grounds both native stalls and gives their awnings actor depth. R185 gives the original main Northwatch climb distinct limestone treads and a native memorial landing. R186 replaces the stretched Coldpine wall with two native limestone faces and a snowy apron along the original solid cliff. R187 gives the original Frostbridge, Worldscar and Ravine walls distinct native stone, softer contacts and nearby decoding. R188 gives the Old Crown watchtower native masonry, a grounded front yard and rear wall, and a landscape camera that fits the ruin from the front. R191 moves full-resolution legacy terrain crops into the worker and verifies the Coldpine frame-pacing repair in paired desktop runs. R192 gives the Northwatch tree memorial a native relief and candle at the original landing, with landscape framing verified from the original climb. R193 gives the original Coldpine lodge-to-span walk nine distinct native paintings and a broken snow tread at normal landscape zoom. R194 replaces the repeated Worldscar treads with four carved slate forms and five native landings, verified along the full western stair and southern descent. R195 gives the original Worldscar standing stones four native silhouettes and five court paintings. The measured camera transition eases between the normal view and the front of each stone. R196 gives the original Thawline wayside a native canvas shelter and firewood with three terrain paintings and verifies the full camp walk at normal landscape scale. R197 gives the original Smuggler’s Hollow exterior a native copper-slate arch, grounded brazier and fuel, and distinct walkable shale along the existing approach. R198 gives the Coldpine refuge a native timber-and-stone lodge, stacked hardwood, seated spruce roots, and locally painted snow and gravel. The complete loop exposed similar-looking snow farther along the ridge. R199 rebuilds the opening Hollowreach square with independent snowy cottages, rooted trees, lower stone terraces and an actual phone-scale opening view. The creator’s full art checkpoint remains open. |
| 2. Unified world, controls and perspective | 12% | Locked by creator art checkpoint |
| 3. Settlements, traversal and interiors | 12% | Locked by creator art checkpoint |
| 4. Combat, bestiary and ecology | 13% | Locked by creator art checkpoint |
| 5. Progression, equipment and economy | 10% | Locked by creator art checkpoint |
| 6. Campaign, quests and exploration | 15% | Locked by creator art checkpoint |
| 7. Presentation and accessibility | 5% | Locked by creator art checkpoint |
| 8. Persistence, performance and release candidate | 5% | Locked by creator art checkpoint |
| 9. Final debugging and qualification | 5% | Locked by creator art checkpoint |

The creator’s last recorded overworld art acceptance is 0%. The original Phase 9 remains active and Phase 10 remains locked. The creator separately approved the topology and existing Wanderer and Warden work. Physical iPhone remains pending.

## Runtime ownership

```mermaid
flowchart LR
  HTML[index.html] --> Game[game.js]
  Game --> Adventure[Legacy adventure]
  Adventure --> Nav[navigation.js]
  Adventure --> Combat[combat.js]
  Adventure --> Quest[quest.js]
  Adventure --> Art[visual.js and scene art]
  Adventure --> Save[Local save]
  Game --> Preview[World review menu]
  Preview --> Stream[world_stream.js]
  Stream --> Blueprint[World blueprint and footprints]
  Stream --> Geometry[world_geometry.js]
  Geometry --> Routes[world_routes.js]
  Stream --> Terrain[terrain_art.js]
  Terrain --> Winter[Hollowreach route artwork]
  Terrain --> Woodland[Greenwood, Falls and Mossmere artwork]
  Terrain --> Layers[Raster assets and illustration]
  Stream --> Atlas[world_review.js]
  Worker[sw.js] --> HTML
```

The normal adventure starts in the scene-based version of Hollowreach. Its collision, enemies, quest state and local save run through `game.js`, `navigation.js`, `combat.js` and `quest.js`. `forge` has artwork and navigation data, but the current startup logic redirects saved forge positions to the village and the shipped object list has no forge entrance. The optional streamed overworld uses the established world blueprint, terrain geometry and footprint. Its UI exposes terrain travel, the atlas and landmark inspection. It uses a disposable preview player and leaves the saved adventure state intact.

The old README opens at R46. The [legacy roadmap](../../OVERWORLD_REBUILD_ROADMAP.md) records R82 and the original 22-phase obligations. The creator's attached development directive authorizes a continuous development branch workflow through later phases once the visual checkpoint is approved. The older direction to push to main yields to the directive to keep main and Pages stable during development. The design, save key and creator gate remain governed by the [design lock](../overworld/WORLD_DESIGN_LOCK.md), [migration contract](../overworld/COORDINATES_AND_MIGRATION.md) and [protected assets](../overworld/protected_assets.json).

[Acceptance and issues](ACCEPTANCE.md) · [Content ledger](CONTENT_LEDGER.json) · [Handoff](HANDOFF.md)
