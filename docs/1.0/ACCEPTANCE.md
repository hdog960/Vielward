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
| Hollowreach | Village, Joren’s approach, workshop frontage, night and phone-sized views | One painted forecourt grounds the original cottages. Inspect the village square against the golden reference. |
| Northwatch | Monument plaza, stairs and memorial frontage | A weathered, snow-edged terrace replaces the sharp platform stamp. The original plinth and its passable frontage have an additional view. |
| Coldpine | Trail lodge and high pass | Blue slate and wind-scoured snow anchor the lodge. Alpine vegetation and the original painted cliff precede the ridge. The pass still has long exposed stretches. |
| Frostbridge | West landing, second crossing approach and over-water deck views | Snow and worn grit ground the west landing. The gray deck meets the physical bank, with dry approaches and bank cutouts outside the wet span. |
| Thawline | Upper road and wayside camp | Shared climate at junctions carries a gradual snow-to-earth transition. The original camp shelter and clearing remain part of the route. |
| Greenwood | Hearth clearing, Hermit refuge and approach from Thawline | A distinct painted clearing and rooted trees set the woodland palette. A moving view follows the existing route into the forest. |
| Greenwood Falls | East bank, lookout, stone stairs, bridge over water, night and phone-sized views | A painted overlook replaces the square overlays. A whitewater painting sits inside the source river, downstream of the footbridge. |
| Mossmere | Island, west shore and two actual over-water crossings | Moss and sedges distinguish the island floor. The original shoreline clips the lake, and the mover replays both island approaches. |
| Heatherwood | Commons and trading camp | Open heather and worn turf anchor the commons. Existing camp and stalls remain visible on approach. |
| Old Crown | Tower approach, actual watchtower frontage and west fork | The forecourt uses cracked paving and worn earth. Painted low stonework replaces the bright repetitive block at the original wall setpiece. |
| Smuggler’s Ravine | West span, rock face and cave mouth | The approach uses worn ground around the authored inspection point. The chasm crossing and all original cliff geometry remain accessible. Cave entry is in the legacy campaign. |
| Worldscar | Rune ring, switchback and cliff | Weathered slate and upland vegetation ground the ring. Some areas between standing stones remain sparse. |

## Revisions after the R94 feedback

The creator cited repeated ground textures and conspicuously straight roads. R95 and R96 increased the ground texture period from 768 to 2,304 world units, painted the Hollowreach and Greenwood Hearth ground individually, and applied irregular road wear inside the approved corridors. R98 corrected the offline shell update. R99 through R106 add ten distinct ground compositions, seasonal tread gradients, source-aligned bridge decks, a Falls rapid, local vegetation families and painted low masonry. At the Thawline junction, snow and earth now use one grade at the shared endpoint. R107 also fixes double activation when opening the atlas on WebKit touch. The north and upland terraces use their scene paintings over the underlying region, with physical platform grade supplied by the original source geometry.

## Open visual defects and coverage limits

| Severity | Reproduction and disposition |
|---|---|
| P2 appearance | Coldpine high pass and Worldscar still have sparse stretches between landmarks. Worldscar’s stairs and some long source-backed routes remain visually straight at the gameplay camera scale. |
| P2 appearance | Frostbridge’s main deck and the Falls stone bridge remain fairly regular on their narrow spans. Dry approaches and exact over-water decks are separately visible in the gallery. |
| P2 appearance | The Hollowreach pilot now uses a single visual progression from the square through the east lane to Frostbridge. In the moving phone-sized view, exposed parts of the east lane still read as straight and some transitions remain sparse. Compare the full walk and the original golden village painting for depth and composition. |
| P2 performance | One desktop Chromium run on R106 took roughly three seconds to warm a cold atlas jump to Greenwood Hearth or the Falls. Warmed frames in that sample were around 17 ms. This measures the local preview runtime at 844 × 390. |
| Unverified on device | Desktop Chromium covers touch and offline at a phone-sized viewport. Desktop WebKit independently opened the offline game, decoded the Falls painting and opened the atlas in an iPhone-sized landscape viewport. Physical iPhone Home Screen behavior and frame rate require hardware. |

The [issue register](../overworld/ISSUE_REGISTER.md) retains the original IDs and counts. These observations track the current review revision. Creator art acceptance remains pending.

## Asset provenance

The new sprites were generated specifically for Veilward in this session with OpenAI ImageGen from original text descriptions. No reference image, game screenshot, third-party pack or downloaded asset was used as input. The delivery files are WebP sprites and edge-blended surface or scene paintings at the documented native resolutions. They are project artwork, with no separate third-party asset licensor or stock license. Existing asset provenance stays in the protected manifest and source art records.

| Asset | Native layout and source anchors | SHA-256 |
|---|---|---|
| `assets/veilward_winter_setpieces.webp` | 592 × 144. Workshop stall, rock ledge, brazier, sign and scrub. Existing setpieces, snowbank and genuine foliage roots supply the art positions. | `130cd1342b3f0788c68fd2edcbe3b1d9021dae97787a16a2b9965e5b2b9a6011` |
| `assets/veilward_greenwood_setpieces.webp` | 661 × 192. Oak, fir, shale/fern floor and root/fern floor. Existing rooted trees and dry source-ground clearances govern placement. | `2974ff4740a83bd8f3072321836fbd6324ad4dce97dcfa8562f06e37978589e7` |
| `assets/veilward_landmark_setpieces.webp` | 950 × 212. Cave mouth, ruined watchtower, rune stone, market stall, reed clump, memorial and low dry-stacked wall. The setpiece records, source solids and inspection waypoint provide placement. | `ca7286301f001a1cc6b3f0774e9449268c5ff46ff4e467252d332ad9c2ad6d48` |
| `assets/veilward_route_materials.webp` | 256 × 256. Timber, slate, limestone and earth are clipped to original crossing decks, stairs, switchbacks and paths. | `189a17c362765b65866b11f0dbc5dbddb31dc3b460aefc734c6d9229be00b40d` |
| `assets/veilward_terrain_materials.webp` | 1536 × 768. Eight seamless paintings cover woodland, meadow, wetland, scree, highland, thaw, snow and frost. | `587b6ab8f17921a778cfacf879d01a8c0c3bc8ad60cc8e25a9e31fc675751097` |
| `assets/veilward_ground_compositions.webp` | 2112 × 2176. Twelve uniquely painted ground panels, each with feathered margins. Each composition is placed once at its existing region or landmark anchor. | `d5c005dba3d6b6a19ca0084a3b169da2e24f6d7c49efd64b57b668162a217c6b` |
| `assets/veilward_habitat_setpieces.webp` | 608 × 724. Trees, rocks, scrub, shelter and fire use source vegetation, existing props and dry camp ground. Six panels add region-specific forms for alpine pine, birch, oak, larch, heather and icy scrub. | `6b4233c4edbf42427e95839507d687b5ee65d17f5d01376b446cd70161e5e077` |
| `assets/veilward_hollowreach_landscape.webp` | 2112 × 1632. Five original ground paintings, five trunk-anchored spruces, four low terrain shelves, four worn treads, two bridge posts, slate edging and abutment cobbles. Physical route and river data supply every placement. | `a227b00ec8aa8768de7bd6d03a616436846b3ab1340a395a040f967ed3399710` |
| `assets/veilward_falls_rapids.webp` | 216 × 320. A painted cascade and foam narrow toward the source river direction, offset clear of the crossing. | `d806bb0c94c6f3ea1b1eaa7becfe76daa2e81aa438710ca3ce943731a8b9e618` |
| `assets/veilward_shore_setpieces.webp` | 416 × 170. Four bank cutouts follow the river, lake and island edges. Crossings retain their existing clear approaches. | `c508e848bac4e544ebe637c885b977f153fdd9da5107ca24bc6493ee2edfdfcd` |
| `assets/veilward_water_materials.webp` | 384 × 128. Flowing winter and woodland water and calm lake ripples follow the source river centerline and lake rings. | `0a7f5015d92a7bb1385cc4302087fa7b196396185f1d27c7be1f357467f08b97` |
| `assets/veilward_workshop_setpieces.webp` | 484 × 296. The new workshop is anchored at the south edge of its existing wall polygon. | `9f547009b4e5b8a294e01c2925d5a37f06fa75b667a5599579d73751740f897f` |
| `assets/veilward_cliff_setpieces.webp` | 384 × 384. Four distinct cliff faces project from the authored upper and lower edges of their wall polygons. | `c0935c240fd5c739d106b80c3fbb5a1a34d0f0ffc87c2eaf0e993eff847d4559` |

Tree pivots align the visible trunk base to the ground contact, including the off-center trunks of bent trees. Support sprites use their existing object or ground-placement anchor. The new sources decode before terrain chunks warm, with the previous artwork retained as the fallback.
