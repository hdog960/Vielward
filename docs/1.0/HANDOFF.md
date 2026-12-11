# Development handoff

| Item | Reference |
|---|---|
| Repository | [hdog960/Vielward](https://github.com/hdog960/Vielward) |
| Branch | [phase9-road-to-1.0](https://github.com/hdog960/Vielward/tree/phase9-road-to-1.0) |
| Rollback source | [e9fb2f03c6f34c4202e555e7ed0346f84113dd20](https://github.com/hdog960/Vielward/commit/e9fb2f03c6f34c4202e555e7ed0346f84113dd20) |
| Regression repair | [1ac84f9b1fac67967673f6d1a814d3f087d7679a](https://github.com/hdog960/Vielward/commit/1ac84f9b1fac67967673f6d1a814d3f087d7679a) |
| Winter and Greenwood composition | [85b95ab8bf2740d522d76208bf308c0546ec0bc7](https://github.com/hdog960/Vielward/commit/85b95ab8bf2740d522d76208bf308c0546ec0bc7) |
| Landmark artwork | [fbf6c0497bf5ae9d533411dba5f7a342da6f1757](https://github.com/hdog960/Vielward/commit/fbf6c0497bf5ae9d533411dba5f7a342da6f1757) |
| Route materials | [R86 8818c56](https://github.com/hdog960/Vielward/commit/8818c563d3bca627ceb7033736836aa0ef0abf1b) |
| Native ground and habitat | [R87 060bcfe](https://github.com/hdog960/Vielward/commit/060bcfebc1bd86798e5f946a3224adb8b5e89449) · [R88 838bd80](https://github.com/hdog960/Vielward/commit/838bd804a395ea7e63590df7d086136d1259a42b) |
| Shores and offline install | [R89 82a872e](https://github.com/hdog960/Vielward/commit/82a872e9c0977984e0160f91c8e0cdb5be166c3d) |
| Water, switchbacks and waystones | [R90 bb39f3e](https://github.com/hdog960/Vielward/commit/bb39f3e94752a3c7f00ea6c49369982e172ff0cf) |
| Workshop frontage | [R91 e8c5697](https://github.com/hdog960/Vielward/commit/e8c56971cec19749e8af61d0b717a52b706a343f) |
| Four cliff faces | [R92 60a0cdc](https://github.com/hdog960/Vielward/commit/60a0cdc9fbb0852a9fb94fdf348e695fba4b630b) |
| Continuous cliff projection | [R93 61d05b6](https://github.com/hdog960/Vielward/commit/61d05b6f032b0c857bd6aff5b82c9cfb9a6d5a87) |
| Rejected review runtime | [R94 f04e122](https://github.com/hdog960/Vielward/commit/f04e122ebe055ee689f77a3b549e9f1cd9e278e1) |
| Road and ground artwork | [R96 1488d2a](https://github.com/hdog960/Vielward/commit/1488d2a96881dc2d28f20d0dddfeeb9e214b83e8) |
| Current development runtime | [R98 66f661c](https://github.com/hdog960/Vielward/commit/66f661cf71aaef033506955cadc800e8a606e28e) |
| Live | [GitHub Pages](https://hdog960.github.io/Vielward/) tracks `main`. Verified source was the rollback commit at intake. |

At intake there were no open PRs or visible concurrent modifications to these files. The older R18 branch remains in the repository. Use `git fetch origin` and check current main and branch heads before updating either. See [status and design ownership](STATUS.md) and the [coverage record](ACCEPTANCE.md).

## Verification and reproduction

- `npm run check` checks the configured JavaScript entry points. `npm test` includes the individual `audit:*` scripts, the legacy quest/geometry/combat regressions and the offline cache contract. No installed packages are needed for these suites. The legacy fixtures are in `tests/phase3_scene_geometry.test.js` and `tests/phase5_quest.test.js`.
- For the browser procedures, install Playwright as in the [visual workflow](../../.github/workflows/visual-qa.yml), then run `node scripts/overworld_survey.mjs` and `node scripts/visual_capture.mjs`. The survey uses an ephemeral service-worker scope beneath `/Vielward/`. It writes labelled actual runtime images and `survey.json` in `artifacts/survey/`. The historical capture suite writes the scene-specific visual evidence in `artifacts/`.
- To play the legacy smoke route, enter Hollowreach, speak to Joren, leave through the currently scripted Greenwood trail, find Smuggler’s Hollow, defeat a cave bandit, recover the crate, return it to Joren and attune the Worldscar. Reload before and after the hand-in and check that the chest, rewards and attunement remain repeat-safe. The VM suites cover this route and early attunement. The separate overworld atlas never writes campaign progress.
- This change does not introduce a save migration. The rollback commit reads the same `veilward-hollowreach-v01` key and data. Until publication, recover by running the rollback SHA in a separate worktree. If a later authorized publication is reverted, preserve history and requalify the service worker on that reverted release. Preserve any real saved browser profile when comparing builds. [Coordinates and migration](../overworld/COORDINATES_AND_MIGRATION.md)

## Runtime verification

The R94 survey passed on local Chromium 160.0.8195.19 with Playwright 1.66.0, the browser release used by GitHub's visual workflow. It generated 45 captures covering all 12 regions, the workshop frontage, four cliff approaches, all seven crossings, three stair routes, the atlas, day and night lighting, and the phone-sized views. All 48 source anchors resolved to passable positions. The production mover completed all 65 routes in both directions. The normal adventure started Joren’s quest offline, saved after movement and restored the quest and player position on reload. Preview activity left that save intact.

The R94 package also passed the full Node 22.24.0 syntax and regression suite and the scene-specific Chromium visual suite. A separate Chromium update smoke installed R88, saved, switched to R94 and reloaded offline. It restored the original save, loaded the start background from the cache and decoded the cliff and workshop artwork. The four protected character assets and three golden reference assets match their locked Git blob hashes. The world blueprint, terrain geometry and footprint are byte-identical to main.

The R94 workflow links below follow the exact review runtime. The regression suite includes the protected adventure, art and route contracts. The browser workflow uses a desktop Chromium engine with touch and a phone-sized viewport. Both GitHub Actions workflows passed on R94. The browser workflow uploaded the exact-build review artifact.

[Regression workflow](https://github.com/hdog960/Vielward/actions/runs/48871361572) · [Browser visual workflow](https://github.com/hdog960/Vielward/actions/runs/48871361541) · [Hosted review artifact](https://github.com/hdog960/Vielward/actions/runs/48871361541/artifacts/16568488010)

## R98 development comparison

R96 is the response to the R94 rejection. It changes ordinary trail and road wear along the existing physical routes and replaces the short terrain repeat throughout the overworld. R98 carries the R96 artwork. The capture gallery pairs R94 and R98 from matching camera positions. The recreated ground at Hollowreach and Greenwood Hearth uses individually painted scenes. The comparison uses the original physical routes and normal campaign coordinates.

The local Chromium 160 survey and scene-specific visual suite passed on R98. The survey recorded 45 views and completed all 65 source routes in both directions.

Updating an installed copy exposed two stale-cache paths. R98 revalidates the unversioned launch page during installation and uses the active build’s installed shell and asset cache on offline requests. The upgrade test replaced R94 with R98, inserted an obsolete launch cache entry and restored the existing save offline with both new ground art sources loaded.

[Regression workflow](https://github.com/hdog960/Vielward/actions/runs/48885207639) · [Browser visual workflow](https://github.com/hdog960/Vielward/actions/runs/48885207684)

## Play the overworld review

From the game, choose **Enter Hollowreach**, then choose **Overworld Preview** from the Journey Menu. Open the atlas from the Journey Menu and choose a region to visit. Move with WASD, arrows or the touch stick. Press E or tap Inspect when the prompt appears. Use the lighting toggle in the Journey Menu to compare day and night. Start with the Hollowreach square, Joren’s workshop approach, Greenwood’s clearing and the Falls overlook. The gallery also has all seven crossings, the landmark stairs and the four painted cliff faces.

The Cloud environment serves the private game and gallery for the current session. The source-controlled runtime and hosted workflows provide a way to reproduce them after that environment ends. [Playable review](https://711ca28e89408191a3d182d4a8d74d6f--3000--preview.chatgpt.site/Vielward/) · [Capture gallery](https://711ca28e89408191a3d182d4a8d74d6f--3000--preview.chatgpt.site/review/)

## Resume checkpoint

The creator rejected the R94 appearance on 2026-12-11, citing repetitive surfaces and conspicuously straight roads. Original Phase 9 remains active. Phase 2 in the release roadmap and Phase 10 in the original roadmap require the creator’s explicit appearance approval for the identified build. Record that decision with the date, exact runtime revision and evidence. The visual gaps and test evidence are in [Acceptance](ACCEPTANCE.md). The original reference PDF and a physical iPhone were unavailable for this pass. Keep the development branch as the review source and preserve the existing Pages publication until the creator separately authorizes a change.
