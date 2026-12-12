# Recovery acceptance

## Baseline evidence

- Legacy CI run 43488641507 failed in `hollowreach_contours_r14.test.js:81`. The expected cache prefix predated R82. The upstream job also recorded the R4 and R8 image stubs rejecting the valid optional R15 atlas. [Failed job](https://github.com/hdog960/Vielward/actions/runs/43488641507/job/132103643096)
- The R82 launch page and precache differed on the `r78=overlookcomposition` part of the Greenwood script URL. Asset queries are exact cache keys. The install regression checks the exact versioned scripts and optional art URLs under the Pages subpath, including a one-time retry and a persistent install failure.
- Hosted R86 through R89 Chromium captured the world before failing the offline request audit on the golden village image. R89 precached the JavaScript asset URL and made activation depend on a complete install. R94 also aligned the older stylesheet URL with the precache and extended the regression to every local launch stylesheet image reference. The R94 local survey passed on the hosted browser release. [Hosted R89 failure](https://github.com/hdog960/Vielward/actions/runs/48868493575)
- The route, geometry and review suites exercise all 65 source roads and seven crossings with positive and negative clearance checks. The browser survey checks the normal entry point, then enters the real review from the Journey Menu and captures two passable camera positions in each of the 12 regions, plus day and night views in Hollowreach and Greenwood Falls. It checks a total of 48 source anchor positions. The runtime movement solver replays all 65 centerlines in both directions, including all seven crossings. Camera visits and movement replays are recorded separately in `survey.json`. The normal adventure smoke uses actual keyboard, touch and offline reload.
- The original 12-page `Vielward.pdf` is unavailable in this checkout and its reachable history. The source [issue register](../overworld/ISSUE_REGISTER.md), [machine-readable issue ledger](../overworld/issue_register.json) and [screenshot matrix](../overworld/SCREENSHOT_ACCEPTANCE_MATRIX.md) retain all 34 original records. No PDF comparison receives credit.

## Survey views and unresolved appearance

| Region | Runtime views | What remains |
|---|---|---|
| Hollowreach | Village, Joren’s approach, workshop frontage, night and phone-sized views | The original cottages sit over a painted forecourt. Three east-lane paintings introduce shelter and exposed ridge ground on the existing route. |
| Northwatch | Monument plaza, stairs and memorial frontage | A weathered, snow-edged terrace replaces the sharp platform stamp. The original plinth and its passable frontage have an additional view. |
| Coldpine | Trail lodge and high pass | Blue slate and wind-scoured snow anchor the lodge. Alpine vegetation and the original painted cliff precede the ridge. The pass still has long exposed stretches. |
| Frostbridge | West landing, second crossing approach and over-water deck views | Snow and worn grit ground the west landing. The gray deck meets the physical bank, with dry approaches and bank cutouts outside the wet span. |
| Thawline | Upper road and wayside camp | A painted thaw and stone verge introduce the timberline. The original camp shelter and clearing remain part of the route. |
| Greenwood | Hearth clearing, Hermit refuge and approach from Thawline | Three distinct paintings mark the gate, Hearth and south grove. The Woodland tree atlas places the opaque trunk base at the source root. |
| Greenwood Falls | East bank, lookout, stone stairs, bridge over water, night and phone-sized views | A weathered stone span and earthen approaches meet the river. Source-aligned whitewater shows from the bridge. The overlook climb uses shorter stair flights separated by landings. |
| Mossmere | Island, west shore and two actual over-water crossings | The west landing, island and east landing have separate paintings. Reeds sit on dry banks and floating pads stay inside the physical lake. A slate clearing and sculpted votive basin use the original sanctuary plinth and lore approach. |
| Heatherwood | Commons and trading camp | Open heather and worn turf anchor the commons. Existing camp and stalls remain visible on approach. |
| Old Crown | Tower approach, actual watchtower frontage and west fork | Ocher ground, cracked paving and scrub surround the original watchtower. Irregular sandstone treads and ground-level landings follow its two original ascents. |
| Smuggler’s Ravine | West span, rock face and cave mouth | Layered rust-colored rock gives the original cave approach its own palette. The chasm span and cliff geometry remain accessible. Cave entry is in the legacy campaign. |
| Worldscar | Rune ring, switchback and cliff | Fractured purple slate anchors the ring. Four different standing-stone silhouettes sit at the original bases. Slate treads on the stair and return trail follow the actual slopes, with gaps between flights. Approaches beyond those flights remain sparse. |

## Original issue crosswalk

The original register retains the creator’s report and closure criteria for each item. The current evidence comes from the R122 browser build and the source-controlled regression suites. [Original issue register](../overworld/ISSUE_REGISTER.md)

| Original issues | Evidence in this build | Still open |
|---|---|---|
| VW-001, VW-002, VW-003, VW-015 | Continuous overworld movement connects the Frostbridge bank, Thawline and Greenwood. The full atlas, all 48 source points and the 65 bidirectional routes are exercised in Chromium. | The normal adventure still uses its existing scenes. Campaign integration requires the later roadmap phase. |
| VW-004, VW-005, VW-011, VW-012, VW-016, VW-019, VW-020, VW-031 | The production mover travels the accepted routes in both directions. The recorded deck views sit over their actual seven water or chasm spans. The Northwatch plinth, Mossmere sanctuary, and source-based lookout approaches have passable test views. | This covers the tested routes and approach points. Air gaps, misleading painted edges and physical phone joystick feel still require visual playtesting. |
| VW-010, VW-017, VW-018, VW-021, VW-026, VW-029 | Region-specific ground and landmark paintings are sampled at their actual coordinates. The Hollowreach spruce contact test finds an opaque root over the collidable dry-ground contact. The new Greenwood tree placement uses each sprite’s lower trunk. | Review foliage occlusion and cliff contact from both directions, at daytime and night, and during movement on actual hardware. Palette, path rhythm and scene depth remain subject to creator review. |
| VW-023, VW-024, VW-033 | Separate runtime views show the established ruined watchtower and Worldscar standing stones, the cave mouth, Mossmere’s actual plinth and both gameplay menus. The inspect positions use their source locations. | Overworld props, legacy quest affordances and future interiors need dedicated playtests and their later mechanics work. |
| VW-006, VW-007, VW-008, VW-009, VW-013, VW-014, VW-022, VW-027, VW-028, VW-030 | The legacy quest and save continue to pass browser and Node checks. | These items cover later adventure, enemy, sign, interior, loot or economy work. |
| VW-025, VW-032, VW-034 | The development branch and private live preview provide an exact playable outdoor review. Creator art acceptance is still open. | Later production phases require the explicit overworld approval recorded in the roadmap. |

## Revisions after the R94 feedback

The creator cited repeated ground textures and conspicuously straight roads. R95 and R96 increased the ground texture period from 768 to 2,304 world units, painted the Hollowreach and Greenwood Hearth ground individually, and applied irregular road wear inside the approved corridors. R98 corrected the offline shell update. R99 through R106 add ten distinct ground compositions, seasonal tread gradients, source-aligned bridge decks, a Falls rapid, local vegetation families and painted low masonry. At the Thawline junction, snow and earth now use one grade at the shared endpoint. R107 also fixes double activation when opening the atlas on WebKit touch. The north and upland terraces use their scene paintings over the underlying region, with physical platform grade supplied by the original source geometry.

R111 adds three different east-lane ground plates and varies the worn route within the source corridor. R112 introduces six woodland scenes, a physical Falls bridge treatment, dry verge and shoreline detail, re-anchored trees and a new downstream rapid. R113 gives Mossmere two separate landings and an island painting, uses the source water to place shallows and plants, and breaks the Falls ascent into visible flights and landings. R114 develops distinct settings for Old Crown, the cave mouth and Worldscar and replaces four repeated landmark sprites with separate original silhouettes at their source collision points. The previously shared rune remains present at ordinary waystones. R115 replaces the continuous gray stair strokes at Old Crown and Worldscar with broken stone flights, worn landings and bedding colors drawn from each hillside. R116 gives Mossmere a slate sanctuary clearing and a carved basin at the original plinth. The Falls and Mossmere bridge approaches now show low stones along the original dry guard edges where a moving camera exposed long painted lines. R117 gives the north pass and Heatherwood six distinct scene paintings, adds original burgundy and ocher market stalls at the two source anchors and reduces the contrast of worn routes near the new scene ground.

R118 gives the Worldscar stair foot and the ravine approach their own painted rock and earth, with a more weathered Falls ascent. R119 adds native-resolution ground details at Hollowreach’s east ridge and the Falls bank, raises the terrain chunk resolution, and bounds prefetch to the available cache. R120 reuses dry-land masks so the more detailed world can keep the same appearance with fewer repeated geometry checks. R121 increases the display backing resolution for high-density screens while retaining the same camera and movement. R122 adds two more native ground paintings at the Mossmere sanctuary and Heatherwood market.

## Gameplay camera quality checks

Review terrain paintings, paths and contact points in the running game at the closest supported camera zoom. Capture the equivalent source position in the baseline and the new build at the same viewport and zoom. Use wide ground paintings for substantial land features and tighter native artwork where small detail falls within the camera. The renderer survey checks both dimensions of new close artwork against the actual screen-space placement. It also captures actual gameplay in a high-density phone viewport.

At the normal 0.78 zoom, a 1,500-world-unit chunk occupies 1,170 CSS pixels. R118 rendered the chunk at 375 × 375. R122 renders it at 750 × 750, reducing the stretch from 3.12 to 1.56 CSS pixels per cached texel. The four east ridge, Falls, Mossmere and Heatherwood panels use 1,672 × 941 original source pixels each and remain at or below native density for those placements at the same camera. At a device scale factor of 2, the 844 × 390 landscape view uses a 1,688 × 780 game canvas. The ordinary adventure uses its existing canvas size.

The woodland clip cache keeps up to 24 small, world-aligned masks. It shares the same samples for water, route, solid and foliage clearance. Three matched 844 × 390 captures before and after the mask change were pixel-identical. Desktop profiling showed the Falls was recomputing the same clip across overlapping layers. The initial scene can still take time to warm, and device frame pacing remains unverified on a physical iPhone.

## Open visual defects and coverage limits

| Severity | Reproduction and disposition |
|---|---|
| P2 appearance | Coldpine high pass and Worldscar still have sparse stretches between landmarks. Worldscar’s stairs and some long source-backed routes remain visually straight at the gameplay camera scale. |
| P2 appearance | Frostbridge’s main deck and the Falls span still have relatively straight deck edges. The matched gallery shows the worn stone and the banks on approach. |
| P2 appearance | The moving phone-sized view still exposes straight portions of the east lane. Long stretches between the painted Coldpine and Heatherwood landmarks remain sparse. The original paintings and matched gameplay frames remain available for comparison. |
| P2 performance | One desktop Chromium run on R106 took roughly three seconds to warm a cold atlas jump to Greenwood Hearth or the Falls. Warmed frames in that sample were around 17 ms. This measures the local preview runtime at 844 × 390. |
| Unverified on device | Desktop Chromium covers touch and offline at a phone-sized viewport. Desktop WebKit independently opened the offline game, decoded the Falls painting and opened the atlas in an iPhone-sized landscape viewport. Physical iPhone Home Screen behavior and frame rate require hardware. |

The [issue register](../overworld/ISSUE_REGISTER.md) retains the original IDs and counts. These observations track the current review revision. Creator art acceptance remains pending.

## Asset provenance

The new sprites were generated specifically for Veilward in this session with OpenAI ImageGen from original text descriptions. No reference image, game screenshot, third-party pack or downloaded asset was used as input. The delivery files are WebP sprites and edge-blended surface or scene paintings at the documented native resolutions. They are project artwork, with no separate third-party asset licensor or stock license. Existing asset provenance stays in the protected manifest and source art records.

| Asset | Native layout and source anchors | SHA-256 |
|---|---|---|
| `assets/veilward_winter_setpieces.webp` | 592 × 144. Workshop stall, rock ledge, brazier, sign and scrub. Existing setpieces, snowbank and genuine foliage roots supply the art positions. | `130cd1342b3f0788c68fd2edcbe3b1d9021dae97787a16a2b9965e5b2b9a6011` |
| `assets/veilward_greenwood_setpieces.webp` | 661 × 192. Oak, fir, shale/fern floor and root/fern floor. Existing rooted trees and dry source-ground clearances govern placement. | `2974ff4740a83bd8f3072321836fbd6324ad4dce97dcfa8562f06e37978589e7` |
| `assets/veilward_landmark_setpieces.webp` | 950 × 584. Four original standing stones and the Mossmere basin with dedicated contact shadows beside two new Heatherwood stalls and the established cave, watchtower, waystone, reeds, memorial and wall. | `2201a231cc8c560813f73408c46bdcf2f7488c86fd3f78a5b1ed3d89a7147a4d` |
| `assets/veilward_route_materials.webp` | 256 × 256. Timber, slate, limestone and earth are clipped to original crossing decks, stairs, switchbacks and paths. | `189a17c362765b65866b11f0dbc5dbddb31dc3b460aefc734c6d9229be00b40d` |
| `assets/veilward_terrain_materials.webp` | 1536 × 768. Eight seamless paintings cover woodland, meadow, wetland, scree, highland, thaw, snow and frost. | `587b6ab8f17921a778cfacf879d01a8c0c3bc8ad60cc8e25a9e31fc675751097` |
| `assets/veilward_ground_compositions.webp` | 2112 × 2176. Twelve uniquely painted ground panels, each with feathered margins. Each composition is placed once at its existing region or landmark anchor. | `a3a75b243062626b2f3c52c20fb45be4700734b96ff9c9693e00d83121696376` |
| `assets/veilward_habitat_setpieces.webp` | 608 × 724. Trees, rocks, scrub, shelter and fire use source vegetation, existing props and dry camp ground. Six panels add region-specific forms for alpine pine, birch, oak, larch, heather and icy scrub. | `6b4233c4edbf42427e95839507d687b5ee65d17f5d01376b446cd70161e5e077` |
| `assets/veilward_hollowreach_landscape.webp` | 2112 × 2176. Eight original ground paintings, five trunk-anchored spruces, four low terrain shelves, four worn treads, two bridge posts, slate edging and abutment cobbles. Physical route and river data supply every placement. | `227833290a262dc28cf0cc974384c6124166553dd7120a0d5b6900ffe2fc4b0c` |
| `assets/veilward_woodland_journey.webp` | 2112 × 1978. Nine ground paintings, shelves, stone bridge and tread, four wetland cutouts, stair and weathered landing. Placements follow the real routes, water footprint and trailside clearances. | `24b7499507bef47f2d7ada5e8ddea9221562868f8603a362cb7b2d69d85d17e0` |
| `assets/veilward_falls_rapids.webp` | 216 × 320. A painted cascade and foam narrow toward the source river direction, offset clear of the crossing. | `b2855dc2d8ba485c9129a4c6d8429f2d3ac6a37483a2e174b26420a08f8bb9e3` |
| `assets/veilward_gameplay_ground.webp` | 3344 × 941. Two original 1672 × 941 close paintings use the physical ridge route and the Falls east landing. Each panel keeps its native source resolution. | `e7afac06cfc153bd365cea99a2cf62dd2005473ac548b6a4350fd72dd6ed6e66` |
| `assets/veilward_mossmere_heatherwood_ground.webp` | 3344 × 941. Two original 1672 × 941 close paintings use the Mossmere sanctuary and trading camp source anchors. | `a32c57b239029564b3209ff12cc05610e2e72f5bc7059d7d693026cec3ea8f65` |
| `assets/veilward_shore_setpieces.webp` | 416 × 170. Four bank cutouts follow the river, lake and island edges. Crossings retain their existing clear approaches. | `c508e848bac4e544ebe637c885b977f153fdd9da5107ca24bc6493ee2edfdfcd` |
| `assets/veilward_water_materials.webp` | 384 × 128. Flowing winter and woodland water and calm lake ripples follow the source river centerline and lake rings. | `0a7f5015d92a7bb1385cc4302087fa7b196396185f1d27c7be1f357467f08b97` |
| `assets/veilward_workshop_setpieces.webp` | 484 × 296. The new workshop is anchored at the south edge of its existing wall polygon. | `9f547009b4e5b8a294e01c2925d5a37f06fa75b667a5599579d73751740f897f` |
| `assets/veilward_cliff_setpieces.webp` | 384 × 384. Four distinct cliff faces project from the authored upper and lower edges of their wall polygons. | `c0935c240fd5c739d106b80c3fbb5a1a34d0f0ffc87c2eaf0e993eff847d4559` |

Tree pivots align the visible trunk base to the ground contact, including the off-center trunks of bent trees. Support sprites use their existing object or ground-placement anchor. The new sources decode before terrain chunks warm, with the previous artwork retained as the fallback.
