# Veilward road to 1.0

**December 31, 2026 · R237 approved.** Hunter’s [visual approval](ACCEPTANCE.md#r237-overworld-appearance--approved) closes the original Phase 9 checkpoint. [R239](HANDOFF.md#r239-foot-contact-and-foreground-depth) adds foot contact and foreground depth to the [R238 movement build](HANDOFF.md#r238-movement-and-controls). The Phase 11 lantern and cliff comparisons await visual review. The approved art, outdoor topology, campaign save and public R230 remain protected. Physical iPhone verification is pending.

The client is v1.3.36. The recovery work is on `phase9-road-to-1.0`, starting from [main e9fb2f0](https://github.com/hdog960/Vielward/commit/e9fb2f03c6f34c4202e555e7ed0346f84113dd20). The original Home Screen shortcut uses GitHub Pages, which serves R230 from the root of `main`. [Public game](https://hdog960.github.io/Vielward/) · [Pages deployment](https://github.com/hdog960/Vielward/actions/runs/49025859642)

The completed baseline and approved art have a combined roadmap weight of 23%. No phase 2 weight is counted yet. This weighting does not measure release readiness.

| Road to 1.0 phase | Weight | Evidence status |
|---|---:|---|
| 0. Recovery and technical baseline | 5% | Baseline repair qualified locally and in GitHub Actions. |
| 1. Overworld art recovery | 18% | Hunter approved the R237 art direction. See the [review history](ACCEPTANCE.md). |
| 2. Unified world, controls and perspective | 12% | In progress. Movement and camera checks pass. Original Phase 11 covers contact, shadows and perspective. |
| 3. Settlements, traversal and interiors | 12% | Planned |
| 4. Combat, bestiary and ecology | 13% | Planned |
| 5. Progression, equipment and economy | 10% | Planned |
| 6. Campaign, quests and exploration | 15% | Planned |
| 7. Presentation and accessibility | 5% | Planned |
| 8. Persistence, performance and release candidate | 5% | Planned |
| 9. Final debugging and qualification | 5% | Planned |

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
