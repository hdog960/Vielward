# Recovery acceptance

## Baseline evidence

- Legacy CI run 43488641507 failed in `hollowreach_contours_r14.test.js:81`. The expected cache prefix predated R82. The upstream job also recorded the R4 and R8 image stubs rejecting the valid optional R15 atlas. [Failed job](https://github.com/hdog960/Vielward/actions/runs/43488641507/job/132103643096)
- The R82 launch page and precache differed on the `r78=overlookcomposition` part of the Greenwood script URL. Asset queries are exact cache keys. The install regression now exercises the worker and checks 26 launch and scenery URLs, including the three original recovery atlases, under the Pages subpath.
- The route, geometry and review suites exercise all 65 source roads and seven crossings with positive and negative clearance checks. The browser survey checks the normal entry point, then enters the real review from the Journey Menu and captures two passable camera positions in each of the 12 regions, plus day and night views in Hollowreach and Greenwood Falls. It checks a total of 48 source anchor positions. Camera visits are labelled separately from movement replay. The normal adventure smoke uses actual keyboard, touch and offline reload.
- The original 12-page `Vielward.pdf` is unavailable in this checkout and its reachable history. The source [issue register](../overworld/ISSUE_REGISTER.md), [machine-readable issue ledger](../overworld/issue_register.json) and [screenshot matrix](../overworld/SCREENSHOT_ACCEPTANCE_MATRIX.md) retain all 34 original records. No PDF comparison receives credit.

## Survey views and unresolved appearance

| Region | Runtime views | What remains |
|---|---|---|
| Hollowreach | Village and Joren’s workshop approach | Complete the settlement composition and verify doorway and monument affordances in the creator review. |
| Northwatch | Monument plaza and stone stairs | Align terrace and stair details visually and revisit the physical circuit. |
| Coldpine | Trail lodge and high pass | Improve ridge depth and landscape transitions. |
| Frostbridge | West landing and Northwatch span | The river now follows its physical width throughout. Decks and their approaches need a production material pass. |
| Thawline | Upper road and wayside camp | Shared native ground replaces the hard terrain seam. Tent and camp props remain visually incomplete. |
| Greenwood | Hearth clearing and Hermit refuge | Rooted artwork and softened boughs improve canopy depth. Road shoulders, exposed floor and lighting still require a scene-level pass. |
| Greenwood Falls | East bank and stone lookout, plus phone-sized lookout | Finalize height, banks and stair affordances at the same playable camera scale. |
| Mossmere | Island and west shore | Lake and island edges follow the authored polygons. Qualify both island crossings visually and by walking them. |
| Heatherwood | Commons and trading camp | The two existing market stalls have authored artwork. The meadow and camp floor need a coherent environmental composition. |
| Old Crown | Tower and western fork | The watchtower uses its actual foundation. The surrounding ruins and depth are unfinished. |
| Smuggler’s Ravine | West span and cave mouth | The cave approach now uses an authored entrance on the existing inspection waypoint. Actual cave access is still in the legacy campaign. Ravine deck and surrounding gorge need more depth. |
| Worldscar | Rune ring and switchback stair | The real standing stones use new raster art. Complete the regional material composition and check traversal cues. |

## Open visual defects

| Severity | Reproduction and disposition |
|---|---|
| P2 | Greenwood Falls `falls_overlook` shows abrupt material boundaries and a stair that reads too flat at normal scale. Review the 1136 × 640 and 844 × 390 pairs against VW-019, VW-021 and VW-031. |
| P2 | Frostbridge and Northwatch crossing surfaces retain strong repeating deck or tread bands. The physical route checks pass. The view of the approach needs production art before the broader visual review. |
| P2 | Thawline, Heatherwood, Old Crown and Worldscar still contain provisional scenery and inconsistent ground density. The region captures identify the affected compositions. |
| P2 | The Hollowreach workshop approach needs a clearer visual connection between door, roadside structures and ground. The overworld doorway remains an inspection point while the campaign workshop is outside this preview. |

The original issue counts and IDs remain in the [issue register](../overworld/ISSUE_REGISTER.md). This working list describes defects observed in the review revision and does not close the historical entries.

The remaining phase exit requires a cohesive all-region build without severe visual contradictions, the exact-build review package and explicit creator approval. The automated captures are desktop Chromium with a touch-capable viewport. They do not qualify Home Screen behavior or frame rate on physical iPhone.

## Asset provenance

The new sprites were generated specifically for Veilward in this session with OpenAI ImageGen from original text descriptions. No reference image, game screenshot, third-party pack or downloaded asset was used as input. The delivery files contain alpha cutouts resized to the documented native atlas resolutions and encoded as lossless WebP. They are project artwork, with no separate third-party asset licensor or stock license. Existing asset provenance stays in the protected manifest and source art records.

| Asset | Native layout and source anchors | SHA-256 |
|---|---|---|
| `assets/veilward_winter_setpieces.webp` | 592 × 144. Workshop stall, rock ledge, brazier, sign and scrub. Existing setpieces, snowbank and genuine foliage roots supply the art positions. | `130cd1342b3f0788c68fd2edcbe3b1d9021dae97787a16a2b9965e5b2b9a6011` |
| `assets/veilward_greenwood_setpieces.webp` | 661 × 192. Oak, fir, shale/fern floor and root/fern floor. Existing rooted trees and dry source-ground clearances govern placement. | `2974ff4740a83bd8f3072321836fbd6324ad4dce97dcfa8562f06e37978589e7` |
| `assets/veilward_landmark_setpieces.webp` | 950 × 144. Cave mouth, ruined watchtower, rune stone, market stall, reed clump and memorial. The setpiece records, source solids and inspection waypoint provide placement. | `0de60808aba2572acd3bb6016befd1882a4d3b69c157351e882d9aab40e4cb9b` |

Tree pivots are the bottom-center ground contact. Support sprites use their existing object or ground-placement anchor. The new sources decode before terrain chunks warm, with the previous artwork retained as the fallback.
