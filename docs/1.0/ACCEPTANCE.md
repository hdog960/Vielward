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
| Hollowreach | Village and Joren’s workshop approach | The workshop uses the real wall polygon. Compare its approach and the village square with the golden reference. |
| Northwatch | Monument plaza and stone stairs | Stairs and switchbacks now use painted stone at the source grade. Review the terrace at the lookout. |
| Coldpine | Trail lodge and high pass | The high ridge has a painted face on its original cliff. Review adjacent thinning snow and trail margins. |
| Frostbridge | West landing and Northwatch span | Painted decks, river currents and snowbanks use source spans and shores. The main bridge still has regularly spaced uprights. |
| Thawline | Upper road and wayside camp | The existing camp has a painted shelter, hearth and thaw ground. Review campsite and upper-road density together. |
| Greenwood | Hearth clearing and Hermit refuge | Native trail earth and rooted trees set the main clearing palette. Review remaining straight-looking verges. |
| Greenwood Falls | East bank and stone lookout, plus phone-sized lookout | The painted stair and current follow source geometry. The overlook floor still has visible bands at gameplay scale. |
| Mossmere | Island and west shore | Lake and island edges follow the authored polygons. The runtime mover replayed both island crossings in both directions. |
| Heatherwood | Commons and trading camp | Both market stalls and the camp have native artwork on their existing anchors. The open grass still needs creator review. |
| Old Crown | Tower and western fork | The tower and standing masonry use their existing footprints. Review height and depth in the surrounding ruins. |
| Smuggler’s Ravine | West span and cave mouth | The cave approach now uses an authored entrance on the existing inspection waypoint. Actual cave access is still in the legacy campaign. The chasm mouth and deck use painted material. A painted rock face follows the authored cliff polygon. Compare the cliff approach with the ravine crossing. |
| Worldscar | Rune ring and switchback stair | Ring, waystones, switchbacks and the main rock face use painted material. The surrounding terrain remains visually sparse. |

## Open visual defects

| Severity | Reproduction and disposition |
|---|---|
| P2 | Greenwood Falls `falls_overlook` shows abrupt material boundaries where the stair crosses the hillside. Compare its desktop and phone-sized captures against VW-019, VW-021 and VW-031. |
| P2 | Frostbridge's primary deck still reads as a long uniform run under the fixed camera. The route replay confirms gameplay clearance in both directions. |
| P2 | The Hollowreach square lacks the reference's depth and dense transitions between the built area and snow. The workshop frontage now makes the actual wall visible. The inspect point remains on the authored approach, and the interior opens in the legacy adventure only. |
| P2 | Worldscar, Old Crown and the Coldpine ridge still have sparse areas between authored landmarks. Compare the landscape and cliff approach captures with the original issue register. |

The original issue counts and IDs remain in the [issue register](../overworld/ISSUE_REGISTER.md). This working list describes defects observed in the review revision and does not close the historical entries.

R94 has a verified exact-build browser review package. Its observed visual gaps are listed above. The phase exit requires explicit creator approval of the appearance. The automated captures are desktop Chromium with a touch-capable viewport. They do not qualify Home Screen behavior or frame rate on physical iPhone.

## Asset provenance

The new sprites were generated specifically for Veilward in this session with OpenAI ImageGen from original text descriptions. No reference image, game screenshot, third-party pack or downloaded asset was used as input. The delivery files are lossless WebP cutouts or edge-blended surface tiles at the documented native resolutions. They are project artwork, with no separate third-party asset licensor or stock license. Existing asset provenance stays in the protected manifest and source art records.

| Asset | Native layout and source anchors | SHA-256 |
|---|---|---|
| `assets/veilward_winter_setpieces.webp` | 592 × 144. Workshop stall, rock ledge, brazier, sign and scrub. Existing setpieces, snowbank and genuine foliage roots supply the art positions. | `130cd1342b3f0788c68fd2edcbe3b1d9021dae97787a16a2b9965e5b2b9a6011` |
| `assets/veilward_greenwood_setpieces.webp` | 661 × 192. Oak, fir, shale/fern floor and root/fern floor. Existing rooted trees and dry source-ground clearances govern placement. | `2974ff4740a83bd8f3072321836fbd6324ad4dce97dcfa8562f06e37978589e7` |
| `assets/veilward_landmark_setpieces.webp` | 950 × 144. Cave mouth, ruined watchtower, rune stone, market stall, reed clump and memorial. The setpiece records, source solids and inspection waypoint provide placement. | `0de60808aba2572acd3bb6016befd1882a4d3b69c157351e882d9aab40e4cb9b` |
| `assets/veilward_route_materials.webp` | 256 × 256. Timber, slate, limestone and earth are clipped to original crossing decks, stairs, switchbacks and paths. | `189a17c362765b65866b11f0dbc5dbddb31dc3b460aefc734c6d9229be00b40d` |
| `assets/veilward_terrain_materials.webp` | 384 × 256. Six native tiles blend by climate and use the world-aligned chunk grid. | `6bec0eb001e0727b6a716004f617d417c5bda8faee93d43acfc94824630a7a3d` |
| `assets/veilward_habitat_setpieces.webp` | 608 × 340. Trees, rocks, scrub, shelter and fire are anchored to source vegetation, existing props and dry camp ground. | `62464be754cb24adaa5d07ebbe8680a3e96a4588e008abf54b3ff307d8bf979b` |
| `assets/veilward_shore_setpieces.webp` | 416 × 170. Four bank cutouts follow the river, lake and island edges. Crossings retain their existing clear approaches. | `c508e848bac4e544ebe637c885b977f153fdd9da5107ca24bc6493ee2edfdfcd` |
| `assets/veilward_water_materials.webp` | 384 × 128. Flowing winter and woodland water and calm lake ripples follow the source river centerline and lake rings. | `0a7f5015d92a7bb1385cc4302087fa7b196396185f1d27c7be1f357467f08b97` |
| `assets/veilward_workshop_setpieces.webp` | 484 × 296. The new workshop is anchored at the south edge of its existing wall polygon. | `9f547009b4e5b8a294e01c2925d5a37f06fa75b667a5599579d73751740f897f` |
| `assets/veilward_cliff_setpieces.webp` | 384 × 384. Four distinct cliff faces project from the authored upper and lower edges of their wall polygons. | `c0935c240fd5c739d106b80c3fbb5a1a34d0f0ffc87c2eaf0e993eff847d4559` |

Tree pivots are the bottom-center ground contact. Support sprites use their existing object or ground-placement anchor. The new sources decode before terrain chunks warm, with the previous artwork retained as the fallback.
