# Development handoff

| Item | Reference |
|---|---|
| Repository | [hdog960/Vielward](https://github.com/hdog960/Vielward) |
| Branch | [phase9-road-to-1.0](https://github.com/hdog960/Vielward/tree/phase9-road-to-1.0) |
| Rollback source | [e9fb2f03c6f34c4202e555e7ed0346f84113dd20](https://github.com/hdog960/Vielward/commit/e9fb2f03c6f34c4202e555e7ed0346f84113dd20) |
| Regression repair | [1ac84f9b1fac67967673f6d1a814d3f087d7679a](https://github.com/hdog960/Vielward/commit/1ac84f9b1fac67967673f6d1a814d3f087d7679a) |
| Winter and Greenwood composition | [85b95ab8bf2740d522d76208bf308c0546ec0bc7](https://github.com/hdog960/Vielward/commit/85b95ab8bf2740d522d76208bf308c0546ec0bc7) |
| Landmark artwork | [fbf6c0497bf5ae9d533411dba5f7a342da6f1757](https://github.com/hdog960/Vielward/commit/fbf6c0497bf5ae9d533411dba5f7a342da6f1757) |
| Review build | [7b435278edc51043889a4fb44201c8b3e52323f8](https://github.com/hdog960/Vielward/commit/7b435278edc51043889a4fb44201c8b3e52323f8) |
| Live | [GitHub Pages](https://hdog960.github.io/Vielward/) tracks `main`. Verified source was the rollback commit at intake. |

At intake there were no open PRs or visible concurrent modifications to these files. The older R18 branch remains in the repository. Use `git fetch origin` and check current main and branch heads before updating either. See [status and design ownership](STATUS.md) and the [coverage record](ACCEPTANCE.md).

## Verification and reproduction

- `npm run check` checks the configured JavaScript entry points. `npm test` includes the individual `audit:*` scripts, the legacy quest/geometry/combat regressions and the offline cache contract. No installed packages are needed for these suites. The legacy fixtures are in `tests/phase3_scene_geometry.test.js` and `tests/phase5_quest.test.js`.
- For the browser procedures, install Playwright as in the [visual workflow](../../.github/workflows/visual-qa.yml), then run `node scripts/overworld_survey.mjs` and `node scripts/visual_capture.mjs`. The survey uses an ephemeral service-worker scope beneath `/Vielward/`. It writes labelled actual runtime images and `survey.json` in `artifacts/survey/`. The historical capture suite writes the scene-specific visual evidence in `artifacts/`.
- To play the legacy smoke route, enter Hollowreach, speak to Joren, leave through the currently scripted Greenwood trail, find Smuggler’s Hollow, defeat a cave bandit, recover the crate, return it to Joren and attune the Worldscar. Reload before and after the hand-in and check that the chest, rewards and attunement remain repeat-safe. The VM suites cover this route and early attunement. The separate overworld atlas never writes campaign progress.
- This change does not introduce a save migration. The rollback commit reads the same `veilward-hollowreach-v01` key and data. Until publication, recover by running the rollback SHA in a separate worktree. If a later authorized publication is reverted, preserve history and requalify the service worker on that reverted release. Preserve any real saved browser profile when comparing builds. [Coordinates and migration](../overworld/COORDINATES_AND_MIGRATION.md)

## Verified runtime evidence

The final local full syntax and regression run exited 0 on Node 22.24.0, including all configured audits. The runtime source was the review revision. The final test-only change, `39eb7468d9d4db1b1eebdb231f205cf0b9047c5e`, was in place before the material audit ran. Focused late renderer tests also passed independently. The golden reference and locked Wanderer/Warden Git blobs match the protected asset manifest.

The local Chromium 156.0.8078.79 survey passed for review revision `7b435278edc51043889a4fb44201c8b3e52323f8`. It generated 30 captures from the running game, including two per region, day and night, phone-sized views, the atlas and the normal adventure. In an offline context it entered Hollowreach, started Joren's quest using keyboard and touch input, saved after movement, restored the quest and position after a reload, and entered the overworld with its palettes and all three new art atlases loaded. No browser page errors or request failures were reported. All 48 anchor positions resolved to passable ground. The older scene-specific browser QA also passed after the landmark atlas was integrated.

Private runtime evidence is available while the Cloud environment is running. Both the gallery and game serve the review revision. [Playable build](https://711ca28e89408191a3d182d4a8d74d6f--3000--preview.chatgpt.site/Vielward/) · [Region captures and comparisons](https://711ca28e89408191a3d182d4a8d74d6f--3000--preview.chatgpt.site/review/)

Hosted Actions runs were queued at the review revision. [Regression workflow](https://github.com/hdog960/Vielward/actions/runs/48841186612) · [Browser visual workflow](https://github.com/hdog960/Vielward/actions/runs/48841186669)

## Resume checkpoint

Phase 1 visual recovery continues inside original Phase 9. Review the all-region evidence against the two existing golden reference paintings. Prioritize cohesive Hollowreach and Greenwood/Falls compositions, the route and entrance readability issues in the original register, and the areas outside the two pilots where scenery remains provisional. Complete the appearance checkpoint before recording any progress for original Phase 10 or starting campaign integration. Physical iPhone review and explicit creator appearance approval are outstanding.
