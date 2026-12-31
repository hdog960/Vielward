/* VEILWARD Phase 9 R25 — grounded woodland floor; originally visual recovery R1: low-noise clustered ground and collision-anchored illustrated scene artwork.
 * 16 source materials × 4 variants, 32×32 native source pixels per cell.
 * No network fetch, image generation at runtime or giant full-world bitmap.
 * Base, shore, road, stairs, props, contact shadow and foliage all use
 * THE SAME terrain_geometry.json coordinates as collision.
 * Phase 5 is a polished MATERIAL PRODUCTION SYSTEM, not approved full world art.
 */
(function(){
"use strict";
const VERSION="1.3.32",TILE=32,VARIANTS=4,COLUMNS=8,WORLD_CELL=96,TAU=Math.PI*2;
const PALETTES={
 snow:{base:"#acbcd0",dark:"#788da9",light:"#e4eced",mid:"#bfcdd9",spark:"#f6f5e8",motif:"drift"},
 frost:{base:"#8fa3b8",dark:"#627590",light:"#cedadd",mid:"#adbbc9",spark:"#e9ece8",motif:"shale"},
 thaw:{base:"#92a69c",dark:"#5e8178",light:"#c7d1c1",mid:"#a9b9ad",spark:"#dde7df",motif:"snowgrass"},
 forest:{base:"#5f826e",dark:"#345b55",light:"#95aa7d",mid:"#749677",spark:"#f0e7ad",motif:"leaf"},
 grass:{base:"#829d70",dark:"#516e58",light:"#b5bf8c",mid:"#94ae79",spark:"#f0e1bb",motif:"flower"},
 moss:{base:"#7f967e",dark:"#485f61",light:"#b4b99a",mid:"#9aa997",spark:"#d8dcc4",motif:"moss"},
 road:{base:"#9b9888",dark:"#5f6f6b",light:"#c7bea0",mid:"#adac9d",spark:"#d9d5ba",motif:"pebble"},
 dirt:{base:"#a48e76",dark:"#6c6960",light:"#c9b69a",mid:"#b9a48c",spark:"#e2d1b0",motif:"pebble"},
 stone:{base:"#898e9b",dark:"#53586d",light:"#bec3c4",mid:"#a2a5ad",spark:"#dbd7d0",motif:"slab"},
 ruin:{base:"#867d93",dark:"#4e536b",light:"#b3adbc",mid:"#9e97a6",spark:"#d7cbe0",motif:"slab"},
 wetland:{base:"#667d71",dark:"#445c63",light:"#a1ad8c",mid:"#869b85",spark:"#c3bc91",motif:"reeds"},
 river:{base:"#426d90",dark:"#264b78",light:"#80afca",mid:"#568aa7",spark:"#c3e8dd",motif:"water"},
 lake:{base:"#345d7c",dark:"#25445f",light:"#79a0b4",mid:"#46748d",spark:"#c0d6cb",motif:"water"},
 cliff:{base:"#5e627e",dark:"#363e58",light:"#9493a7",mid:"#797e93",spark:"#bdbbcd",motif:"shale"},
 arcane:{base:"#796b97",dark:"#494666",light:"#b4a2c2",mid:"#9386aa",spark:"#dcd0e4",motif:"rune"},
 timber:{base:"#856e62",dark:"#473e47",light:"#c5a783",mid:"#a28b70",spark:"#e5c8a1",motif:"plank"}
};
const MATERIALS=Object.freeze(Object.keys(PALETTES));
const REGION_MATERIAL="./assets/veilward_terrain_materials.webp?v=2";
const SCENE_GROUND="./assets/veilward_ground_compositions.webp?v=9";
const SCENE_WIDTH=704,SCENE_HEIGHT=544,SCENE_COLUMNS=3,SCENE_ROWS=6;
const DETAIL_GROUND="./assets/veilward_gameplay_ground.webp?v=1";
const DETAIL_MIDLAND="./assets/veilward_mossmere_heatherwood_ground.webp?v=1";
const DETAIL_SETTLEMENT="./assets/veilward_hollowreach_greenwood_ground.webp?v=1";
const DETAIL_LANDMARK="./assets/veilward_ravine_worldscar_ground.webp?v=1";
const DETAIL_ALPINE="./assets/veilward_northwatch_coldpine_ground.webp?v=1";
const DETAIL_SNOWLINE="./assets/veilward_frostbridge_thawline_ground.webp?v=1";
const DETAIL_CROWN="./assets/veilward_old_crown_ground.webp?v=1";
const DETAIL_WORLDSCAR_RIDGE="./assets/veilward_worldscar_ridge_ground.webp?v=2";
const DETAIL_WIDTH=1672,DETAIL_HEIGHT=941;
const DETAIL_ATLASES=[[DETAIL_GROUND,2],[DETAIL_MIDLAND,2],[DETAIL_SETTLEMENT,2],[DETAIL_LANDMARK,2],
 [DETAIL_ALPINE,2],[DETAIL_SNOWLINE,2],[DETAIL_CROWN,1],[DETAIL_WORLDSCAR_RIDGE,2,4]];
const REGIONAL_TRAIL_GROUND=[
 ["mossmere_e--commons","./assets/veilward_mossmere_meadow_ground.webp?v=1",[.16,.49,.82]],
 ["commons--heather_path","./assets/veilward_heatherwood_commons_track.webp?v=1",[.145,.47,.797],[2040,1170,0]],
 ["heather_path--ravine_w","./assets/veilward_heatherwood_ravine_track.webp?v=1",[.09,.43,.785],[2010,1190,0]],
 ["commons--market","./assets/veilward_heatherwood_market_road_ground.webp?v=1",[.13,.37,.61,.85]],
 ["market--cave_mouth","./assets/veilward_market_cave_shelf_ground.webp?v=1",[.15,.48,.81]],
 ["commons--market","./assets/veilward_heatherwood_market_apron.webp?v=1",[.825,.964],[1860,1160,0,0]],
 ["market--cave_mouth","./assets/veilward_heatherwood_market_clay_exit.webp?v=1",[.109],[1900,1150]],
 // These single, native-scale paintings join the last road bend to the
 // two stall footings and the original ramp at the other side of the yard.
 ["market","./assets/veilward_heatherwood_trade_arrival.webp?v=1",[0],[1672,941,-120,0,-1000],"trail",[1672,941]],
 ["market","./assets/veilward_heatherwood_trade_yard.webp?v=1",[0],[1672,941,-20,0,-100],"trail",[1672,941]],
 ["market","./assets/veilward_heatherwood_trade_dyer.webp?v=1",[0],[1672,941,-130,0,-75],"trail",[1672,941]],
 ["market","./assets/veilward_heatherwood_trade_herbs.webp?v=1",[0],[1672,941,225,0,370],"trail",[1672,941]],
 ["market","./assets/veilward_heatherwood_trade_exit.webp?v=1",[0],[1672,941,-420,0,750],"trail",[1672,941]],
 ["heather_path--greenwood_east","./assets/veilward_heath_old_road_ground.webp?v=1",[.08,.22,.36]],
 ["heather_path--greenwood_east","./assets/veilward_old_crown_east_ground.webp?v=1",[.50,.64]],
 ["heather_path--greenwood_east","./assets/veilward_greenwood_east_road_ground.webp?v=1",[.78,.92]],
 ["bridge_w--bridge_e","./assets/veilward_frostbridge_landings_ground.webp?v=1",[.155,.405,.652,.90]],
 ["bridge_w--bridge_e","./assets/veilward_frostbridge_bank_footing.webp?v=2",[.014,.163,.36,.658],[1930,1120,0,.04]],
 ["frostbridge_main_channel","./assets/veilward_frostbridge_bridge_current.webp?v=2",[.239,.318],[1620,424],"frostbridge-current"],
 ["bridge_e--thaw_upper","./assets/veilward_frostbridge_thaw_route_ground.webp?v=1",[.155,.49,.825]],
 ["thaw_upper--greenwood_gate","./assets/veilward_thawline_woodland_road_ground.webp?v=1",[.12,.31,.50,.69]],
 ["worldscar_ring--worldscar_return","./assets/veilward_worldscar_return_ground.webp?v=1",[.13,.38,.63,.88]],
 ["worldscar_stairs--worldscar_ring","./assets/veilward_worldscar_stair_landings.webp?v=1",[.15,.49,.833],[2080,1190,0,-.19]],
 ["worldscar_ring--worldscar_return","./assets/veilward_worldscar_descent_landings.webp?v=1",[.13,.39],[2130,1190,0,1.18]],
 ["worldscar_ring","./assets/veilward_worldscar_ceremonial_court.webp?v=1",[0],[2110,1190,0,-.10]],
 ["worldscar_pillar_e","./assets/veilward_worldscar_eastern_stone_ground.webp?v=1",[0],[2080,1175,18,.20]],
 ["worldscar_pillar_s","./assets/veilward_worldscar_southern_court_ground.webp?v=1",[0],[2110,1180,-26,-.19]],
 ["worldscar_ring","./assets/veilward_worldscar_east_shelf_ring.webp?v=1",[0],[1672,941,-600,0,70],"worldscar-apron"],
 ["worldscar_ring","./assets/veilward_worldscar_east_shelf_lower.webp?v=1",[0],[1672,941,-685,0,1580],"worldscar-apron"],
 ["worldscar_ring","./assets/veilward_worldscar_east_shelf_saddle.webp?v=1",[0],[1672,941,-1060,0,640],"worldscar-apron"],
 ["worldscar_ring","./assets/veilward_worldscar_east_shelf_mica.webp?v=1",[0],[1672,941,-1190,0,1390],"worldscar-apron"],
 ["worldscar_ring","./assets/veilward_worldscar_east_shelf_iron.webp?v=1",[0],[1672,941,-1445,0,2150],"worldscar-apron"],
 ["worldscar_ring","./assets/veilward_worldscar_east_shelf_rim.webp?v=1",[0],[1672,941,-1670,0,2820],"worldscar-apron"],
 ["worldscar_cliff_face","./assets/veilward_worldscar_cliff_apron_west.webp?v=1",[0],[1672,941,1585,0,-800],"worldscar-apron"],
 ["worldscar_cliff_face","./assets/veilward_worldscar_cliff_apron_foreground.webp?v=1",[0],[1672,941,2260,0,-50],"worldscar-apron"],
 ["worldscar_cliff_face","./assets/veilward_worldscar_cliff_apron_toe.webp?v=1",[0],[1672,941,1725,0,320],"worldscar-apron"],
 ["worldscar_cliff_face","./assets/veilward_worldscar_cliff_apron_east.webp?v=1",[0],[1672,941,2005,0,1320],"worldscar-apron"],
 ["worldscar_cliff_face","./assets/veilward_worldscar_rim_drop.webp?v=1",[0],[1672,941,2105,0,2450],"worldscar-rim"],
 ["worldscar_pillar_n","./assets/veilward_worldscar_northern_stone_ground.webp?v=1",[0],[2110,1190,0,.19]],
 ["worldscar_pillar_w","./assets/veilward_worldscar_western_stone_ground.webp?v=1",[0],[2110,1190,0,-.24]],
 ["falls_w--falls_e","./assets/veilward_falls_landings_ground.webp?v=1",[.08,.45,.81]],
 ["falls_e--falls_overlook","./assets/veilward_falls_native_climb_ground.webp?v=1",[.153,.465,.748],[1910,1110,0,.26],"falls-ascent"],
 ["ford_w--falls_w","./assets/veilward_stoneford_falls_river_loam.webp?v=1",[.075,.225,.375],[1910,1120]],
 ["ford_w--falls_w","./assets/veilward_stoneford_falls_river_slate.webp?v=1",[.525,.675,.808],[1925,1130]],
 ["ford_w--falls_w","./assets/veilward_falls_north_bank_ground.webp?v=1",[.89]],
 ["greenwood_hearth--hermit","./assets/veilward_greenwood_hearth_hermit_ground.webp?v=1",[.12,.37,.62,.88],[1960,1140]],
 ["greenwood_hearth--greenwood_east","./assets/veilward_greenwood_east_hearth_loam.webp?v=1",[.087,.255,.424],[1890,1110]],
 ["greenwood_hearth--greenwood_east","./assets/veilward_greenwood_east_hearth_clay.webp?v=1",[.602,.804],[1940,1140]],
 ["north_woods--hermit","./assets/veilward_greenwood_northwoods_hermit_ground.webp?v=1",[.105,.356,.607,.858],[1980,1150]],
 ["thaw_camp--thaw_lower","./assets/veilward_thawline_lower_camp_ground.webp?v=1",[.08,.23,.38,.54,.70,.86],[1900,1120,0,0]],
 ["thaw_lower--ford_w","./assets/veilward_thawline_stoneford_ground.webp?v=1",[.145,.39,.65,.90],[1900,1060]],
 ["ford_w--ford_e","./assets/veilward_stoneford_banks_ground.webp?v=1",[.11,.40,.75,.956],[1850,1040]],
 ["ford_w--ford_e","./assets/veilward_stoneford_current.webp?v=1",[.6197],[1780,1000],"ford-current"],
 ["greenwood_south--greenwood_gate","./assets/veilward_greenwood_south_gate_loam.webp?v=1",[.063,.205,.348,.491],[2000,1190,0,0]],
 ["greenwood_south--greenwood_gate","./assets/veilward_greenwood_south_gate_shelf.webp?v=1",[.634,.777,.920],[2000,1190,0,0]],
 ["greenwood_gate--greenwood_hearth","./assets/veilward_greenwood_gate_hearth_moss.webp?v=1",[.087,.270,.454],[1945,1170]],
 ["greenwood_gate--greenwood_hearth","./assets/veilward_greenwood_gate_hearth_landing.webp?v=1",[.639,.825],[1920,1150]],
 ["ford_e--greenwood_south","./assets/veilward_greenwood_south_ford_ground.webp?v=1",[.105,.287,.477,.672,.867],[1890,1080]],
 ["greenwood_south--greenwood_hearth","./assets/veilward_greenwood_south_hearth_ground.webp?v=1",[.069,.230,.389,.551,.713,.874],[1950,1150,0,0]],
 ["falls_w--mossmere_w","./assets/veilward_falls_south_bank_ground.webp?v=1",[.125]],
 ["falls_w--mossmere_w","./assets/veilward_falls_south_loam.webp?v=1",[.255],[1820,1030]],
 ["falls_w--mossmere_w","./assets/veilward_falls_mossmere_west_ground.webp?v=1",[.36,.50,.64,.78,.924],[1840,1035]],
 ["falls_e--mossmere_e","./assets/veilward_falls_mossmere_e_woods.webp?v=1",[.073,.131,.19,.249],[1940,1090]],
 ["falls_e--mossmere_e","./assets/veilward_falls_mossmere_e_high.webp?v=1",[.306,.365,.424,.481],[1970,1120]],
 ["falls_e--mossmere_e","./assets/veilward_falls_mossmere_e_heath.webp?v=1",[.542,.601,.658,.713],[1960,1120]],
 // Native strips contain the blended ground already, with one pixel per world unit.
 ["mossmere_e","./assets/veilward_mossmere_east_upland_windbank.webp?v=1",[0],[2186,1442,-5211,0,180],"trail",[2186,1442]],
 ["mossmere_e","./assets/veilward_mossmere_east_upland_runoff.webp?v=1",[0],[2591,965,-4007.5,0,655.5],"trail",[2591,965]],
 ["mossmere_e","./assets/veilward_mossmere_east_upland_tawny.webp?v=1",[0],[2267,1040,-3005,0,1171.5],"trail",[2267,1040]],
 ["mossmere_e","./assets/veilward_mossmere_east_upland_sedge.webp?v=1",[0],[2457,1115,-1927.5,0,1076.5],"trail",[2457,1115]],
 ["mossmere_e","./assets/veilward_mossmere_east_upland_junction.webp?v=1",[0],[2359,1516,-612,0,581.5],"trail",[2359,1516]],
 ["mossmere_w--mossmere_s","./assets/veilward_mossmere_southwest_ground.webp?v=1",[.095,.253,.408,.568,.724,.879],[1980,1190,0,0]],
 ["mossmere_s--mossmere_e","./assets/veilward_mossmere_east_loop_peat.webp?v=1",[.038,.115,.192,.269],[2035,1190]],
 ["mossmere_s--mossmere_e","./assets/veilward_mossmere_east_loop_sedge.webp?v=1",[.346,.423,.500,.577],[2035,1190]],
 ["mossmere_s--mossmere_e","./assets/veilward_mossmere_east_loop_meadow.webp?v=1",[.654,.731,.808],[2055,1185]],
 ["mossmere_s--mossmere_e","./assets/veilward_mossmere_east_loop_landing.webp?v=1",[.885,.962],[2050,1195]],
 ["mossmere_w--island","./assets/veilward_mossmere_west_bridge_ground.webp?v=1",[.077,.828,.955],[1840,1040]],
 ["mossmere_w--island","./assets/veilward_mossmere_west_bridge_water.webp?v=1",[.30,.63],[1980,1180],"mossmere-water"],
 ["island--mossmere_e","./assets/veilward_mossmere_causeway_ground.webp?v=1",[.076,.185,.869,.955],[1900,1070]],
 ["island--mossmere_e","./assets/veilward_mossmere_causeway_native_banks.webp?v=1",[.192,.835],[1810,1040,0,.10]],
 ["island--mossmere_e","./assets/veilward_mossmere_causeway_water.webp?v=1",[.301,.514,.714],[2040,1190],"mossmere-water"],
 ["mossmere_south_water","./assets/veilward_mossmere_south_east_water.webp?v=1",[.097,.265,.435],[2135,665,175],"mossmere-water"],
 ["mossmere_south_water","./assets/veilward_mossmere_south_west_water.webp?v=1",[.605,.765,.916],[2135,665,175],"mossmere-water"],
 ["worldscar_return--oldroad_e","./assets/veilward_crown_upper_grade_ground.webp?v=1",[.095,.29,.49]],
 ["worldscar_return--oldroad_e","./assets/veilward_crown_lower_grade_ground.webp?v=1",[.69,.89]],
 ["oldroad_tower--worldscar_foothill","./assets/veilward_crown_foothill_ground.webp?v=2",[.165,.50,.835],[1915,1080]],
 ["oldroad_tower--worldscar_foothill","./assets/veilward_old_crown_tower_apron.webp?v=1",[.015],[1920,1160,1060,0]],
 ["oldroad_e--ravine_w","./assets/veilward_crown_ravine_crossroad_ground.webp?v=2",[.125,.374,.623,.872],[1915,1080]],
 ["greenwood_east--oldroad_w","./assets/veilward_crown_woodland_exit_ground.webp?v=1",[.157,.49,.825],[1840,1040]],
 ["oldroad_w--oldroad_tower","./assets/veilward_crown_watch_stairs_ground.webp?v=2",[.164,.491,.825],[2050,1160]],
 ["oldroad_w--oldroad_e","./assets/veilward_crown_bypass_ground.webp?v=1",[.103,.298,.49,.683,.897],[2050,1160]],
 ["oldroad_tower--oldroad_e","./assets/veilward_crown_east_switchback_ground.webp?v=2",[.156,.49,.825],[1950,1100]],
 ["frostbridge_river","./assets/veilward_falls_current.webp?v=1",[.331,.437,.544],[1900,510],"falls-current"],
 ["frostbridge_river","./assets/veilward_falls_west_grove_ground.webp?v=2",[.34,.548],[1860,1090,475],"falls-bank"],
 ["frostbridge_river","./assets/veilward_falls_east_grove_ground.webp?v=2",[.34,.552],[1860,1090,-475],"falls-bank"],
 ["worldscar_return--ravine_high","./assets/veilward_ravine_upper_rim_ground.webp?v=2",[.082,.251,.418],[2140,1200]],
 ["worldscar_return--ravine_high","./assets/veilward_ravine_lower_rim_ground.webp?v=2",[.585,.752,.919],[2140,1200]],
 ["ravine_high--ravine_w","./assets/veilward_ravine_west_grade_ground.webp?v=1",[.12,.37,.62,.87],[1940,1090]],
 ["ravine_w--ravine_bridge_w","./assets/veilward_ravine_west_approach_ground.webp?v=2",[.24,.74],[1940,1090]],
 ["ravine_bridge_w--ravine_bridge_e","./assets/veilward_ravine_crossing_landings.webp?v=1",[.11,.32,.68,.89],[1840,1040]],
 ["ravine_bridge_e--cave_mouth","./assets/veilward_smugglers_dry_shelves.webp?v=1",[.14,.49],[2065,1180,0,1.04]],
 ["ravine_bridge_e--cave_mouth","./assets/veilward_smugglers_approach_ground.webp?v=1",[.78],[2080,1180,0,.12]],
 ["cave_mouth","./assets/veilward_smugglers_threshold_ground.webp?v=1",[0],[2110,1200,-75,-.11]],
 ["cave_mouth","./assets/veilward_smugglers_south_footing.webp?v=1",[0],[2070,1190,660,-.07]],
 ["ravine_bridge_e--ravine_high","./assets/veilward_ravine_east_grade_ground.webp?v=2",[.15,.49,.83],[1840,1040]],
 ["smugglers_chasm","./assets/veilward_ravine_chasm_floor.webp?v=1",[.36,.54],[1820,425],"chasm"],
 ["village","./assets/veilward_hollowreach_square_yard.webp?v=1",[0],[2080,1170,15,-.22],"village-court"],
 ["village","./assets/veilward_hollowreach_square_flagstones.webp?v=1",[0],[895,505,-66,.14],"village-court"],
 ["village--bridge_w","./assets/veilward_hollowreach_east_lane_ground.webp?v=1",[.16,.36,.545]],
 ["village--village_south","./assets/veilward_hollowreach_south_snow.webp?v=1",[.072,.225,.379,.531],[2000,1190,0,0]],
 ["village--village_south","./assets/veilward_hollowreach_south_frost.webp?v=1",[.687,.840,.955],[2000,1190,0,0]],
 ["village_south--thaw_camp","./assets/veilward_hollowreach_south_thawline.webp?v=1",[.070,.210,.350,.490],[2010,1170]],
 ["village_south--thaw_camp","./assets/veilward_thawline_camp_upper_ground.webp?v=1",[.630,.772,.911],[2020,1170]],
 ["thaw_camp","./assets/veilward_thawline_camp_court.webp?v=1",[0],[2110,1200,0,.14]],
 ["thaw_camp--thaw_lower","./assets/veilward_thawline_camp_snowmelt.webp?v=1",[.14],[2070,1200,18,.11]],
 ["thaw_camp-canvas_tent-81","./assets/veilward_thawline_shelter_apron.webp?v=1",[0],[2040,1180,0,-.17]],
 ["village--village_north","./assets/veilward_hollowreach_northern_road.webp?v=1",[.115,.355,.595,.835],[1995,1190,0,0]],
 ["village_north--north_bridge_w","./assets/veilward_hollowreach_northwatch_verge.webp?v=1",[.10,.335,.575,.815],[2040,1190]],
 ["village_north--colp_lodge","./assets/veilward_coldpine_lodge_route_frost.webp?v=1",[.09,.28,.47],[1970,1190,0,0]],
 ["village_north--colp_lodge","./assets/veilward_coldpine_lodge_route_apron.webp?v=1",[.66,.85],[1980,1190,0,0]],
 ["colp_lodge--colp_ridge","./assets/veilward_coldpine_lodge_court.webp?v=1",[0],[2070,1180,24,-.18]],
 ["colp_lodge-snow_cottage-51","./assets/veilward_coldpine_lodge_footing.webp?v=1",[0],[2080,1190,20,-.1]],
 ["colp_lodge--colp_ridge","./assets/veilward_coldpine_ridge_wind_shelves.webp?v=1",[.145,.43,.71],[2060,1190,0,-.25]],
 ["colp_lodge-sign-53","./assets/veilward_coldpine_lodge_snow_verge.webp?v=1",[0],[2090,1180,112,-.22]],
 ["colp_lodge--colp_ridge","./assets/veilward_coldpine_saddle_crest.webp?v=1",[1],[2050,1180,0,.15]],
 ["colp_ridge--north_bridge_w","./assets/veilward_coldpine_pass_saddle.webp?v=1",[.109,.36],[2110,1190,0,.49]],
 ["colp_ridge--north_bridge_w","./assets/veilward_coldpine_pass_lower_shelf.webp?v=1",[.61,.86],[2110,1190,0,.49]],
 ["north_bridge_w--north_bridge_e","./assets/veilward_northwatch_landings_ground.webp?v=1",[.17,.49,.81]],
 ["north_bridge_e--northwatch_stairs","./assets/veilward_northwatch_stair_approach_ground.webp?v=1",[.51]],
 ["northwatch_stairs--northwatch_plaza","./assets/veilward_northwatch_ascent_ground.webp?v=2",[.18,.49,.80],[1820,1030]],
 ["northwatch_stairs--northwatch_plaza","./assets/veilward_northwatch_memorial_landing.webp?v=1",[.978],[1530,1150,-60,0]],
 ["northwatch_plaza--northwatch_loop","./assets/veilward_northwatch_ridge_loop_ground.webp?v=1",[.16,.49,.83],[1820,1030]],
 ["northwatch_loop--northwatch_stairs","./assets/veilward_northwatch_loop_upper_ground.webp?v=1",[.075,.285,.50],[1820,1030]],
 ["northwatch_loop--northwatch_stairs","./assets/veilward_northwatch_loop_lower_ground.webp?v=1",[.71,.92],[1820,1030]],
 ["northwatch_loop--east_ridge","./assets/veilward_east_ridge_snowline_ground.webp?v=1",[.114,.373,.631,.891],[1880,1060]],
 ["east_ridge--north_woods","./assets/veilward_north_woods_thaw_ground.webp?v=1",[.157,.49,.826],[1820,1030]],
 ["north_woods--greenwood_gate","./assets/veilward_north_woods_greenwood_ground.webp?v=1",[.126,.376,.627,.875],[1880,1060]],
 ["north_woods--worldscar_foothill","./assets/veilward_worldscar_approach_woodland.webp?v=1",[.038,.115,.192,.269],[2020,1185]],
 ["north_woods--worldscar_foothill","./assets/veilward_worldscar_approach_shoulder.webp?v=1",[.346,.423,.500],[2060,1190]],
 ["north_woods--worldscar_foothill","./assets/veilward_worldscar_approach_scree.webp?v=1",[.577,.654,.731],[2060,1190]],
 ["north_woods--worldscar_foothill","./assets/veilward_worldscar_approach_foothill.webp?v=1",[.808,.885,.962],[2060,1190]],
 ["worldscar_foothill--worldscar_stairs","./assets/veilward_worldscar_west_ash_ground.webp?v=1",[.102,.304,.510],[1640,1180,-1660]],
 ["worldscar_foothill--worldscar_stairs","./assets/veilward_worldscar_west_mica_ground.webp?v=1",[.713,.908],[1670,1200,-1820]],
 ["northwatch_plaza--worldscar_outlook","./assets/veilward_northwatch_high_pass_ground.webp?v=1",[.031,.082,.133,.184],[2010,1130]],
 ["northwatch_plaza--worldscar_outlook","./assets/veilward_northwatch_white_bench_ground.webp?v=1",[.235,.286,.337],[2010,1130]],
 ["northwatch_plaza--worldscar_outlook","./assets/veilward_northwatch_upper_snow_ground.webp?v=1",[.386,.437,.488],[2010,1130]],
 ["northwatch_plaza--worldscar_outlook","./assets/veilward_northwatch_iron_shelf_ground.webp?v=1",[.539,.590,.641],[2010,1130]],
 ["northwatch_plaza--worldscar_outlook","./assets/veilward_worldscar_western_scree_ground.webp?v=1",[.691,.741,.792,.842],[2010,1130]],
 ["northwatch_plaza--worldscar_outlook","./assets/veilward_worldscar_outlook_sill_ground.webp?v=1",[.892,.942,.982],[2010,1130]],
 ["heather_path","./assets/veilward_heatherwood_north_track_junction.webp?v=1",[0],[1880,1160,0,-.16]],
 // The native bands share one world-aligned painting across the three dry approaches.
 ["heather_path","./assets/veilward_heatherwood_north_fork_upper.webp?v=1",[0],[1810,704,-732,0,71],"trail",[1810,704]],
 ["heather_path","./assets/veilward_heatherwood_north_fork_fork.webp?v=1",[0],[1978,740,-10,0,130],"trail",[1978,740]],
 ["heather_path","./assets/veilward_heatherwood_north_fork_lower.webp?v=1",[0],[1955,730,725,0,134.5],"trail",[1955,730]],
 ["ravine_w","./assets/veilward_heatherwood_ravine_track_junction.webp?v=1",[0],[2000,1200,38,-.17]],
 ["northwatch_plinth","./assets/veilward_northwatch_memorial_court.webp?v=1",[0],[1600,1600,340,0],"trail",[1254,1254]],
 ["northwatch_plaza","./assets/veilward_northwatch_memorial_fork.webp?v=1",[0],[1600,1600,8,0],"trail",[1254,1254]],
 ["northwatch_plaza","./assets/veilward_northwatch_native_court_frontage.webp?v=1",[0],[1672,941,-361,0,-750],"trail",[1672,941]],
 ["northwatch_plaza","./assets/veilward_northwatch_native_court_fork.webp?v=1",[0],[1672,941,-29,0,-41],"trail",[1672,941]],
 ["northwatch_plaza","./assets/veilward_northwatch_native_court_shoulder.webp?v=1",[0],[1672,941,-284,0,756],"trail",[1672,941]],
 // Native woodland soil on the original lookout-to-Greenwood grade.
 ["falls_overlook","./assets/veilward_falls_south_trail_duff.webp?v=1",[0],[1828,988,-3694,0,-997],"trail",[1828,988]],
 ["falls_overlook","./assets/veilward_falls_south_trail_loam.webp?v=1",[0],[1968,746,-2827,0,-748],"trail",[1968,746]],
 ["falls_overlook","./assets/veilward_falls_south_trail_slate.webp?v=1",[0],[2072,714,-2097,0,-629],"trail",[2072,714]],
 ["falls_overlook","./assets/veilward_falls_south_trail_litter.webp?v=1",[0],[1696,913,-1283.5,0,-385],"trail",[1696,913]],
];
const PAINTED_TERRACES=new Set(["northwatch_terrace","worldscar_ring_floor","old_crown_watch"]);
let sceneGround=null,sceneGroundLoad=null;
function loadSceneGround(){
 if(!sceneGroundLoad)sceneGroundLoad=new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>{
   if(image.naturalWidth===SCENE_WIDTH*SCENE_COLUMNS&&image.naturalHeight===SCENE_HEIGHT*SCENE_ROWS)sceneGround=image;
   resolve(!!sceneGround)
  };
  image.onerror=()=>resolve(false);
  image.src=SCENE_GROUND
 }).catch(()=>false);
 return sceneGroundLoad
}
let detailGround=[],detailGroundLoad=null;
const MAX_GROUND_BITMAPS=5,groundBitmaps=new Map(),groundBitmapFailures=new WeakSet();
let groundBitmapPending=false;
function loadGroundSheet(url,columns,rows=1,width=DETAIL_WIDTH,height=DETAIL_HEIGHT){
 return new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>{
   if(image.naturalWidth!==columns*width||image.naturalHeight!==rows*height){resolve(null);return}
   resolve(Array.from({length:columns*rows},(_,cell)=>({image,
    source:[(cell%columns)*width,Math.floor(cell/columns)*height,width,height],
    sheet:{url,columns,rows,cell}})))
  };
  image.onerror=()=>resolve(null);
  image.src=url
 }).catch(()=>null)
}
const GROUND_WORKER="./terrain-image-worker.js?v=3";
let groundWorker,groundWorkerUnavailable=false,nextGroundRequest=0;
const groundRequests=new Map();
function loadRegionalSheet(url,rows,cells,width=DETAIL_WIDTH,height=DETAIL_HEIGHT,columns=1){
 const loadWhole=()=>loadGroundSheet(url,columns,rows,width,height).then(panels=>panels&&{panels,whole:true});
 if(groundWorkerUnavailable||typeof Worker!=="function")return loadWhole();
 if(!groundWorker){
  try{groundWorker=new Worker(GROUND_WORKER)}catch{
   groundWorkerUnavailable=true;return loadWhole()
  }
  const worker=groundWorker;
  worker.onmessage=({data:{id,bitmaps}})=>{
   const complete=groundRequests.get(id);
   if(complete){groundRequests.delete(id);complete(bitmaps)}
   else bitmaps?.forEach(bitmap=>bitmap.close())
  };
  const failed=()=>{
   groundWorkerUnavailable=true;
   for(const complete of groundRequests.values())complete(null);
   groundRequests.clear();worker.terminate();groundWorker=null
  };
  worker.onerror=failed;
  worker.onmessageerror=failed;
 }
 return new Promise(resolve=>{
  const id=++nextGroundRequest;
  const timeout=setTimeout(()=>{groundRequests.delete(id);resolve(null)},7000);
  groundRequests.set(id,bitmaps=>{clearTimeout(timeout);resolve(bitmaps)});
  groundWorker.postMessage({id,url:new URL(url,document.baseURI).href,width,height,columns,rows,cells})
 }).then(bitmaps=>{
  if(!bitmaps)return loadWhole();
  const panels=Array(columns*rows);
  for(const [i,image] of bitmaps.entries())panels[cells[i]]={image,source:[0,0,width,height]};
  return {panels,whole:false}
 })
}
function loadDetailGround(){
 if(!detailGroundLoad)detailGroundLoad=Promise.all(DETAIL_ATLASES.map(sheet=>loadGroundSheet(...sheet))).then(atlases=>{
  detailGround=DETAIL_ATLASES.flatMap(([,columns,rows=1],i)=>atlases[i]??Array(columns*rows).fill(null));
  return atlases.every(Boolean)
 });
 return detailGroundLoad
}
function roadPainting(road,cell,at,width,height){
 if(!road)return null;
 const distance=road.total*at;
 const part=road.parts.find(([, ,prior,length])=>length&&prior+length>=distance);
 if(!part)return null;
 const [a,b,prior,length]=part,t=(distance-prior)/length;
 const dx=b[0]-a[0],dy=b[1]-a[1];
 return {cell,x:a[0]+dx*t,y:a[1]+dy*t,width,height,angle:Math.atan2(dy,dx)}
}
function waterPaintingReach(waterway,line=waterway?.line){
 if(!line?.length)return null;
 const reach={total:0,parts:[],clip:typeof Path2D==="function"?new Path2D():null};
 const {halfWidth}=waterway,{clip}=reach;
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  if(!length)continue;
  reach.parts.push([a,b,reach.total,length]);
  reach.total+=length;
  if(clip){
   const nx=-dy*halfWidth/length,ny=dx*halfWidth/length;
   clip.moveTo(a[0]-nx,a[1]-ny);clip.lineTo(b[0]-nx,b[1]-ny);
   clip.lineTo(b[0]+nx,b[1]+ny);clip.lineTo(a[0]+nx,a[1]+ny);clip.closePath()
  }
 }
 if(clip)for(const [x,y] of line){clip.moveTo(x+halfWidth,y);clip.arc(x,y,halfWidth,0,TAU)}
 return reach
}
function paintingBounds({x,y,width,height,angle=0}){
 const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
 const halfX=(width*c+height*s)*.5,halfY=(width*s+height*c)*.5;
 return [x-halfX,y-halfY,x+halfX,y+halfY]
}
function groundIntersects(a,b){
 return a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]
}
function drawGroundPainting(ctx,panel,left,top,width,height,cache=true){
 const bitmap=cache&&groundBitmaps.get(panel);
 if(bitmap){
  groundBitmaps.delete(panel);groundBitmaps.set(panel,bitmap);
  ctx.drawImage(bitmap,left,top,width,height);
  return
 }
 ctx.drawImage(panel.image,...panel.source,left,top,width,height);
 if(!cache||groundBitmapPending||typeof createImageBitmap!=="function"||groundBitmapFailures.has(panel))return;
 // Composite directly from the source on first use. Prepare at most one
 // cropped painting in the background and retain only the recent set.
 groundBitmapPending=true;
 const fallback=()=>createImageBitmap(panel.image,...panel.source);
 const sheet=panel.sheet;
 const prepare=sheet&&!groundWorkerUnavailable&&typeof Worker==="function"?loadRegionalSheet(sheet.url,sheet.rows,
  [sheet.cell],panel.source[2],panel.source[3],sheet.columns).then(result=>
  result&&!result.whole?result.panels[sheet.cell].image:fallback()):Promise.resolve().then(fallback);
 prepare.then(prepared=>{
  groundBitmaps.set(panel,prepared);
  if(groundBitmaps.size>MAX_GROUND_BITMAPS){
   const oldest=groundBitmaps.keys().next().value;
   groundBitmaps.get(oldest).close();groundBitmaps.delete(oldest)
  }
 }).catch(()=>groundBitmapFailures.add(panel)).finally(()=>{groundBitmapPending=false})
}
const SHORE_SCENERY="./assets/veilward_shore_setpieces.webp?v=1";
const SHORE_WIDTH=208, SHORE_HEIGHT=85;
const FALLS_BANKS="./assets/veilward_falls_banks.webp?v=1",FALLS_BANK_WIDTH=1024,FALLS_BANK_HEIGHT=320;
const CLIFF_SCENERY="./assets/veilward_cliff_setpieces.webp?v=1";
const CLIFF_TILE=192;
const NATIVE_CLIFFS={
 northwatch_cliff_face:["./assets/veilward_northwatch_escarpment.webp?v=1",1840,1264,-337,-32,2289,1566],
 worldscar_cliff_face:["./assets/veilward_worldscar_escarpment.webp?v=1",1984,3008,-32,-332,2461,3753],
 ravine_cliff_face:["./assets/veilward_ravine_escarpment.webp?v=1",1632,2448,-32,-392,2024,3049],
 colpine_cliff_face:["./assets/veilward_coldpine_escarpment.webp?v=2",2440,1956,-32,-452,3057,2568]
};
const cliffTypes={northwatch_cliff_face:0,worldscar_cliff_face:1,ravine_cliff_face:2,colpine_cliff_face:3};
let cliffAtlas=null,cliffLoad=null;
function loadCliffScenery(){
 if(!cliffLoad)cliffLoad=new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>{
   if(image.naturalWidth===CLIFF_TILE*2&&image.naturalHeight===CLIFF_TILE*2)cliffAtlas=image;
   resolve(!!cliffAtlas)
  };
  image.onerror=()=>resolve(false);
  image.src=CLIFF_SCENERY
 }).catch(()=>false);
 return cliffLoad
}
const WATER_MATERIAL="./assets/veilward_water_materials.webp?v=1";
const FALLS_RAPIDS="./assets/veilward_falls_rapids.webp?v=2";
const RAPIDS_WIDTH=216,RAPIDS_HEIGHT=320;
let rapids=null,rapidsLoad=null;
function loadFallsRapids(){
 if(!rapidsLoad)rapidsLoad=new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>{
   if(image.naturalWidth===RAPIDS_WIDTH&&image.naturalHeight===RAPIDS_HEIGHT)rapids=image;
   resolve(!!rapids)
  };
  image.onerror=()=>resolve(false);
  image.src=FALLS_RAPIDS
 }).catch(()=>false);
 return rapidsLoad
}
const WATER_TILE=128;
let waterPlates=null,waterLoad=null;
function loadWaterMaterials(){
 if(!waterLoad)waterLoad=new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>{
   if(image.naturalWidth!==WATER_TILE*3||image.naturalHeight!==WATER_TILE){resolve(false);return}
   const tiles={};
   for(const [i,key] of ["river","falls","lake"].entries()){
    const canvas=document.createElement("canvas");canvas.width=WATER_TILE;canvas.height=WATER_TILE;
    const ctx=canvas.getContext("2d");
    if(!ctx){resolve(false);return}
    ctx.drawImage(image,i*WATER_TILE,0,WATER_TILE,WATER_TILE,0,0,WATER_TILE,WATER_TILE);
    tiles[key]=canvas
   }
   waterPlates=tiles;resolve(true)
  };
  image.onerror=()=>resolve(false);
  image.src=WATER_MATERIAL
 }).catch(()=>false);
 return waterLoad
}
const FORD_SILT="./assets/veilward_stoneford_silt.webp?v=1";
const FORD_SILT_WIDTH=1490,FORD_SILT_HEIGHT=215;
let shoreAtlas=null,fallsBankAtlas=null,stonefordSilt=null,shoreLoad=null;
function loadShoreSheet(url,width,height){
 return new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>resolve(image.naturalWidth===width&&image.naturalHeight===height?image:null);
  image.onerror=()=>resolve(null);
  image.src=url
 }).catch(()=>null)
}
function loadShoreScenery(){
 if(!shoreLoad)shoreLoad=Promise.all([
  loadShoreSheet(SHORE_SCENERY,SHORE_WIDTH*2,SHORE_HEIGHT*2),
  loadShoreSheet(FALLS_BANKS,FALLS_BANK_WIDTH,FALLS_BANK_HEIGHT*2),
  loadShoreSheet(FORD_SILT,FORD_SILT_WIDTH,FORD_SILT_HEIGHT*3)
 ]).then(([shore,falls,ford])=>{shoreAtlas=shore;fallsBankAtlas=falls;stonefordSilt=ford;return !!shoreAtlas});
 return shoreLoad
}
const REGION_TILE=384, REGION_CELL=16, REGION_COLUMNS=4, REGION_PERIOD=REGION_TILE/REGION_CELL;
const CLOSE_BASE_GROUND="./assets/veilward_close_base_floor.webp?v=1";
const NATIVE_FLOOR_SIZE=1152,NATIVE_FLOOR_PERIOD=NATIVE_FLOOR_SIZE/WORLD_CELL;
const NATIVE_FLOORS={
 heatherwood:{url:"./assets/veilward_heatherwood_meadow_floor.webp?v=1",image:null,loading:null},
 coldpine:{url:"./assets/veilward_coldpine_open_ground.webp?v=1",image:null,loading:null},
 mossmere:{url:"./assets/veilward_mossmere_outer_bank.webp?v=1",width:NATIVE_FLOOR_SIZE*3,image:null,loading:null},
 hollowreach:{url:"./assets/veilward_hollowreach_open_snow.webp?v=1",image:null,loading:null},
 thawline:{url:"./assets/veilward_thawline_open_ground.webp?v=1",image:null,loading:null},
 northwatch:{url:"./assets/veilward_northwatch_open_bench.webp?v=1",image:null,loading:null},
 smugglers:{url:"./assets/veilward_ravine_open_ground.webp?v=1",image:null,loading:null},
 old_crown:{url:"./assets/veilward_crown_native_open_ground.webp?v=1",size:1024,image:null,loading:null}
};
const CLOSE_WETLAND_GROUND="./assets/veilward_close_wetland_floor.webp?v=1";
const CLOSE_SCREE_GROUND="./assets/veilward_close_scree_floor.webp?v=1";
const CLOSE_WINTER_GROUND="./assets/veilward_close_winter_floor.webp?v=1";
const CLOSE_HIGHLAND_GROUND="./assets/veilward_close_highland_floor.webp?v=1";
const CLOSE_BASE_TILE=768,CLOSE_BASE_CELL=32;
const closeMaterialColumns={meadow:1,stonework:1,snow:1,frost:2};
const regionMaterials=["forest","meadow","wetland","scree","highland","thaw","snow","frost"];
const surfaceMaterials={forest:"forest",moss:"forest",grass:"meadow",wetland:"wetland",cliff:"scree",
 arcane:"highland",ruin:"stonework",frost:"frost",thaw:"thaw",snow:"snow",stone:"stonework",road:"scree",dirt:"scree"};
let regionAtlas=null,regionAtlasLoad=null,ravinePlate=null,closeGround={};
function loadRegionalGround(){
 if(regionAtlasLoad)return regionAtlasLoad;
 const regional=new Promise(resolve=>{
  const image=new Image();image.decoding="async";
  image.onload=()=>{
   if(image.naturalWidth===REGION_TILE*REGION_COLUMNS&&image.naturalHeight===REGION_TILE*2){
    regionAtlas=image;
    const tile=document.createElement("canvas");tile.width=REGION_TILE;tile.height=REGION_TILE;
    const c=tile.getContext("2d");
    if(c){
     c.drawImage(image,regionMaterials.indexOf("scree")*REGION_TILE,0,REGION_TILE,REGION_TILE,0,0,REGION_TILE,REGION_TILE);
     c.fillStyle="rgba(40,28,32,.44)";c.fillRect(0,0,REGION_TILE,REGION_TILE);
     ravinePlate=tile
    }
   }
   resolve(!!regionAtlas)
  };
  image.onerror=()=>resolve(false);
  image.src=REGION_MATERIAL
 }).catch(()=>false);
 const close=loadShoreSheet(CLOSE_BASE_GROUND,CLOSE_BASE_TILE*2,CLOSE_BASE_TILE);
 const wetland=loadShoreSheet(CLOSE_WETLAND_GROUND,CLOSE_BASE_TILE,CLOSE_BASE_TILE);
 const scree=loadShoreSheet(CLOSE_SCREE_GROUND,CLOSE_BASE_TILE,CLOSE_BASE_TILE);
 const winter=loadShoreSheet(CLOSE_WINTER_GROUND,CLOSE_BASE_TILE*3,CLOSE_BASE_TILE);
 const highland=loadShoreSheet(CLOSE_HIGHLAND_GROUND,CLOSE_BASE_TILE*2,CLOSE_BASE_TILE);
 regionAtlasLoad=Promise.all([regional,close,wetland,scree,winter,highland]).then(([ready,woodland,wetGround,stoneGround,frozenGround,highGround])=>{
  closeGround={forest:woodland,meadow:woodland,wetland:wetGround,scree:stoneGround,
   thaw:frozenGround,snow:frozenGround,frost:frozenGround,highland:highGround,stonework:highGround};return ready
 });
 return regionAtlasLoad
}
function drawRegionalCell(ctx,kind,gx,gy,x,y,size){
 const column=(gx%REGION_PERIOD+REGION_PERIOD)%REGION_PERIOD;
 const row=(gy%REGION_PERIOD+REGION_PERIOD)%REGION_PERIOD;
 const close=closeGround[kind];
 if(close){
  const offset=(closeMaterialColumns[kind]??0)*CLOSE_BASE_TILE;
  ctx.drawImage(close,offset+column*CLOSE_BASE_CELL,row*CLOSE_BASE_CELL,
   CLOSE_BASE_CELL,CLOSE_BASE_CELL,x,y,size,size);
  return
 }
 const source=regionMaterials.indexOf(kind==="stonework"?"highland":kind);
 ctx.drawImage(regionAtlas,(source%REGION_COLUMNS)*REGION_TILE+column*REGION_CELL,
  Math.floor(source/REGION_COLUMNS)*REGION_TILE+row*REGION_CELL,REGION_CELL,REGION_CELL,x,y,size,size)
}
function drawNativeFloor(ctx,c,material,image,coverage,variant){
 const sourceX=((c.gx%NATIVE_FLOOR_PERIOD+NATIVE_FLOOR_PERIOD)%NATIVE_FLOOR_PERIOD)*WORLD_CELL;
 const sourceY=((c.gy%NATIVE_FLOOR_PERIOD+NATIVE_FLOOR_PERIOD)%NATIVE_FLOOR_PERIOD)*WORLD_CELL;
 const alpha=ctx.globalAlpha,closeAlpha=alpha*coverage,secondary=closeAlpha*variant;
 // Preserve the original material weight across the source-over passes.
 if(coverage<1){
  ctx.globalAlpha=(alpha-closeAlpha)/(1-closeAlpha);
  drawRegionalCell(ctx,material,c.gx,c.gy,c.x,c.y,WORLD_CELL)
 }
 if(variant<1){
  ctx.globalAlpha=(closeAlpha-secondary)/(1-secondary);
  ctx.drawImage(image,sourceX,sourceY,WORLD_CELL,WORLD_CELL,c.x,c.y,WORLD_CELL,WORLD_CELL);
 }
 if(variant>0){
  ctx.globalAlpha=secondary;
  ctx.drawImage(image,NATIVE_FLOOR_SIZE+sourceX,sourceY,WORLD_CELL,WORLD_CELL,c.x,c.y,WORLD_CELL,WORLD_CELL);
 }
 ctx.globalAlpha=alpha
}
function smoothstep(a,b,value){
 const t=Math.max(0,Math.min(1,(value-a)/(b-a)));
 return t*t*(3-2*t)
}
function hash(x,y,k=0){let n=Math.imul((x|0)^0x4a58,374761393)+Math.imul(y|0,668265263)+Math.imul(k|0,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
function terrainNoise(x,y,scale,seed){
 const sx=x/scale,sy=y/scale,gx=Math.floor(sx),gy=Math.floor(sy);
 const u=smoothstep(0,1,sx-gx),v=smoothstep(0,1,sy-gy);
 const a=hash(gx,gy,seed),b=hash(gx+1,gy,seed),c=hash(gx,gy+1,seed),d=hash(gx+1,gy+1,seed);
 return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v
}
function rgbaPixel(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.max(1,Math.ceil(w)),Math.max(1,Math.ceil(h)))}
function drawMotif(ctx,ox,oy,material,variant){
 const p=PALETTES[material],step=VARIANTS*3+variant;
 rgbaPixel(ctx,ox,oy,TILE,TILE,p.base);
 // Source motifs are deliberately hand composed at pixel scale, not
 // rasterized vector circles or stretched reference scenes.
 for(let i=0;i<2;i++){
  const px=ox+Math.floor(hash(i,step,11)*30),py=oy+Math.floor(hash(i,step,37)*30);
  const w=2+Math.floor(hash(i,step,19)*6),h=1+Math.floor(hash(i,step,49)*3);
  rgbaPixel(ctx,px,py,w,h,i%4===0?p.light:i%3===0?p.dark:p.mid)
 }
 const motif=p.motif;
 for(let j=0;j<2;j++){
  const x=ox+2+Math.floor(hash(j,variant+MATERIALS.indexOf(material)*9,17)*26);
  const y=oy+2+Math.floor(hash(j,variant+MATERIALS.indexOf(material)*9,33)*26);
  if(motif==="drift"){
   rgbaPixel(ctx,x,y,5,1,p.spark);rgbaPixel(ctx,x+2,y+1,5,1,p.light);
   if(j%2===0)rgbaPixel(ctx,x-2,y+3,3,1,p.dark)
  }else if(motif==="snowgrass"){
   rgbaPixel(ctx,x,y,5,3,j%2?p.dark:p.light);
   rgbaPixel(ctx,x+1,y-3,2,4,j%2?p.mid:p.spark)
  }else if(motif==="leaf"||motif==="moss"||motif==="flower"){
   rgbaPixel(ctx,x-1,y,6,2,p.dark);rgbaPixel(ctx,x+1,y-2,3,4,p.mid);
   rgbaPixel(ctx,x,y-1,2,1,p.light);
   if(motif==="flower"||motif==="leaf"&&j%3===0){
    rgbaPixel(ctx,x+2,y-4,2,2,p.spark);
    rgbaPixel(ctx,x+1,y-3,4,1,p.light)
   }
  }else if(motif==="water"){
   rgbaPixel(ctx,x,y,8,1,j%3?p.mid:p.spark);
   rgbaPixel(ctx,x+3,y+1,4,1,p.light);
   if(j%2===0)rgbaPixel(ctx,x-1,y+4,5,1,p.dark)
  }else if(motif==="pebble"||motif==="shale"||motif==="slab"){
   rgbaPixel(ctx,x,y,5,4,p.dark);rgbaPixel(ctx,x+1,y,5,2,p.mid);
   rgbaPixel(ctx,x+1,y-1,3,1,p.spark);
   if(j%2===0)rgbaPixel(ctx,x+4,y+2,2,2,p.light)
  }else if(motif==="reeds"){
   rgbaPixel(ctx,x,y-5,1,6,p.light);rgbaPixel(ctx,x+2,y-4,1,5,p.mid);
   rgbaPixel(ctx,x+4,y-3,1,4,p.dark)
  }else if(motif==="rune"){
   rgbaPixel(ctx,x,y,4,1,p.light);rgbaPixel(ctx,x+1,y-2,1,5,p.mid);
   if(j%2===0)rgbaPixel(ctx,x+4,y-1,2,2,p.spark)
  }else if(motif==="plank"){
   rgbaPixel(ctx,ox+2,oy+Math.floor(j*4),28,1,p.dark);
   rgbaPixel(ctx,ox+5,oy+Math.floor(j*4)+1,17,1,p.mid)
  }
 }
}
function makeAtlas(factory){
 const atlas=factory();atlas.width=8*TILE;atlas.height=8*TILE;
 const ctx=atlas.getContext("2d",{alpha:true});
 if(!ctx)throw Error("Pixel terrain atlas context unavailable");
 ctx.save();ctx.imageSmoothingEnabled=false;
 for(let m=0;m<MATERIALS.length;m++)for(let v=0;v<VARIANTS;v++){
  const i=m*VARIANTS+v,ox=(i%COLUMNS)*TILE,oy=Math.floor(i/COLUMNS)*TILE;
  drawMotif(ctx,ox,oy,MATERIALS[m],v)
 }
 ctx.restore();return atlas
}

/* R25: low-chroma, macro-scale Greenwood material, made ONCE per session.
 * The former 32px "leaf" swatch repeated gold/white squares every 96 world
 * units. This continuous 16-cell plate contains no glyphs, flecks, flowers,
 * or clone-stamped props. Natural root/road painters supply those details.
 * Periodic multi-octave color ramps meet exactly across tile/chunk seams. */
const GREENWOOD_BASE={
 forest:[81,119,96],moss:[112,139,111],grass:[131,157,116],
 river:[55,104,130],lake:[43,88,111],
 // The nearby thaw/wetland/rock/soil materials must share the SAME native
 // continuous palette. Otherwise bright legacy squares reappear on land.
 thaw:[117,143,119],wetland:[91,122,108],stone:[99,111,104],
 road:[132,117,99],dirt:[139,120,97]
};
function makeGreenwoodFloorPlates(factory){
 const SIZE=256,steps=16,plates={};
 const wrap=(n,m)=>((n%m)+m)%m;
 const interpolate=t=>t*t*(3-2*t);
 function noise(x,y,span,salt){
  const n=SIZE/span,gx=Math.floor(x/span),gy=Math.floor(y/span),
   fx=interpolate(x/span-gx),fy=interpolate(y/span-gy);
  const at=(dx,dy)=>hash(wrap(gx+dx,n),wrap(gy+dy,n),salt);
  const top=at(0,0)*(1-fx)+at(1,0)*fx,
   bottom=at(0,1)*(1-fx)+at(1,1)*fx;
  return top*(1-fy)+bottom*fy
 }
 for(const [kind,base] of Object.entries(GREENWOOD_BASE)){
  const canvas=factory();canvas.width=SIZE;canvas.height=SIZE;
  const painter=canvas.getContext("2d",{willReadFrequently:true});
  if(!painter?.createImageData||!painter?.putImageData)return null;
  const buffer=painter.createImageData(SIZE,SIZE),d=buffer.data;
  const salt=kind==="forest"?73:kind==="moss"?127:179;
  for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
   const large=noise(x,y,64,salt),
    middle=noise(x,y,16,salt+17),
    grain=noise(x,y,4,salt+29),
    // Periodic natural flow instead of rows of square water glyphs.
    current=(kind==="river"||kind==="lake")?
     (Math.sin((x*6+y*2)*Math.PI*2/SIZE)*1.9+
      Math.cos((x*2-y*5)*Math.PI*2/SIZE)*1.2):0,
    variation=(large-.5)*(kind==="river"?16:22)+
     (middle-.5)*(kind==="river"?7:11)+(grain-.5)*3+current,
    soil=kind==="river"?0:Math.max(0,.48-large)*10,
    i=(y*SIZE+x)*4;
   d[i]=Math.round(base[0]+variation+soil*.56);
   d[i+1]=Math.round(base[1]+variation*.9-soil*.42);
   d[i+2]=Math.round(base[2]+variation*.72-soil*.55);
   d[i+3]=255
  }
  painter.putImageData(buffer,0,0);plates[kind]=canvas
 }
 return plates
}

function create(model,geometry,options={}){
 if(!model||!geometry||!geometry.roads)throw Error("Terrain art requires the authoritative world geometry");
 const factory=options.canvasFactory||(()=>document.createElement("canvas"));
 const atlas=makeAtlas(factory),greenwoodFloor=makeGreenwoodFloorPlates(factory),unit=model.worldDesign.worldUnitScale;
 const footprint=options.footprint||null;
  const climate=options.climate||null;
 const routeArt=options.routeArt||null;
 const illustration=options.illustration||null;
 const raster=options.raster||null;
 const hollowreach=options.hollowreach||null;
 const woodland=options.woodland||null;
  const setpieces=options.setpieces||null;
 const surfaces=geometry.surfaces,roads=geometry.roads,solids=geometry.solids;
 function createNativeFloor(id,minimumY=-Infinity,restrictRegion=false){
  const source=NATIVE_FLOORS[id],sourceSize=source.size??NATIVE_FLOOR_SIZE;
  const polygon=model.regions.find(region=>region.id===id)?.influencePolygon.map(([x,y])=>[x*unit,y*unit])??[];
  const xs=polygon.map(([x])=>x),ys=polygon.map(([,y])=>y);
  const bounds=[Math.min(...xs),Math.max(minimumY,Math.min(...ys)),Math.max(...xs),Math.max(...ys)];
  let ready=false,request=null;
  return {source,bounds,
   coverage(x,y){
    if(!source.image||x<bounds[0]||x>bounds[2]||y<bounds[1]||y>bounds[3]||
     !window.VeilwardGeometry.pointInside([x,y],polygon)||(restrictRegion&&footprint?.regionAt(x,y)?.id!==id))return 0;
    let edgeDistance=Infinity;
    for(let i=0;i<polygon.length;i++){
     const from=polygon[i],to=polygon[(i+1)%polygon.length];
     edgeDistance=Math.min(edgeDistance,window.VeilwardGeometry.closest(x,y,from,to).d)
    }
    const innerFade=Number.isFinite(minimumY)?smoothstep(minimumY,minimumY+1280,y):1;
    return smoothstep(0,640,edgeDistance)*innerFade
   },
   prepare(area){
    if(ready||!groundIntersects(area,bounds))return null;
    source.loading??=loadRegionalSheet(source.url,1,[0],source.width??sourceSize*2,sourceSize)
     .then(async result=>{
      const image=result?.panels[0]?.image;
      // Older browsers load the whole sheet as an image. Decode it before the first terrain draw.
      if(result?.whole&&typeof image?.decode==="function")await image.decode().catch(()=>{});
      return source.image=image??null
     });
    request??=source.loading.then(image=>{
     ready=true;
     if(image)options.onGroundReady?.(bounds)
    });
    return request
   }
  }
 }
 const heatherwoodFloor=createNativeFloor("heatherwood"),coldpineFloor=createNativeFloor("coldpine");
 const villageY=(model.nodes.find(node=>node.id==="village")?.point[1]??Infinity)*unit;
 const hollowreachFloor=createNativeFloor("hollowreach",villageY+780);
 const thawCampY=(model.nodes.find(node=>node.id==="thaw_camp")?.point[1]??Infinity)*unit;
 const thawlineFloor=createNativeFloor("thawline",thawCampY-1800,true);
 const northwatchFloor=createNativeFloor("northwatch",-Infinity,true);
 const ravineFloor=createNativeFloor("smugglers",-Infinity,true);
 const crownFloor=createNativeFloor("old_crown",-Infinity,true);
 const nativeFloors=[heatherwoodFloor,coldpineFloor,hollowreachFloor,thawlineFloor,northwatchFloor,ravineFloor,crownFloor];
 let mixedGroundComposer=null;
 function* paintMixedGround(ctx,bounds,resolution,floor){
  const image=floor.source.image;
  if(!image||!groundIntersects(bounds,floor.bounds))return;
  const villageSnow=floor===hollowreachFloor,thawMeadow=floor===thawlineFloor,highBench=floor===northwatchFloor;
  const dryRavine=floor===ravineFloor;
  const limestoneYard=floor===crownFloor,dryHighland=dryRavine||limestoneYard;
  if(dryHighland)yield;
  const samples=18,side=bounds[2]-bounds[0],step=side/(samples-2);
  if(!mixedGroundComposer){
   const surface=factory(),mask=factory();
   mask.width=mask.height=samples;
   const painter=mask.getContext("2d");
   mixedGroundComposer={surface,mask,painter}
  }
  const {surface,mask,painter}=mixedGroundComposer;
  // A tile can be interrupted by a foreground rebuild for another tile.
  const fields=[painter.createImageData(samples,samples),painter.createImageData(samples,samples)];
  const [left,top,right,bottom]=bounds;
  let snowHere=false,gravelHere=false,solidSnow=true;
  for(let row=0;row<samples;row++)for(let col=0;col<samples;col++){
   // Neighboring chunks share sample positions along their padded mask edges.
   const x=left+(col-.5)*step,y=top+(row-.5)*step;
   const pixel=(row*samples+col)*4+3;
   const edge=floor.coverage(x,y);
   const weather=edge&&(!dryHighland||!geometry.waterFootprintAt(x,y,48))?climate?.sample(x,y):null;
   let coverage=0;
   if(weather){
    if(dryHighland)coverage=dryRavine?.94:.90;
    else if(thawMeadow)coverage=.94-.24*smoothstep(.44,.65,weather.forest);
    else coverage=smoothstep(.43,.67,weather.snow)
   }
   const amount=edge*coverage;
   const wind=weather?terrainNoise(x,y,1710,1487)*.49+weather.exposure*.25+weather.rock*.26:0;
   let gravel;
   if(dryRavine)gravel=amount*smoothstep(.11,.73,wind);
   else if(limestoneYard)gravel=amount*(.22+.50*smoothstep(.19,.73,wind));
   else if(thawMeadow){
    const melt=weather?1-smoothstep(.39,.62,weather.snow):0;
    gravel=amount*(.13+.68*melt+.17*wind);
   }else if(highBench)gravel=amount*.69*smoothstep(.25,.66,wind);
   else gravel=villageSnow?amount*.73*smoothstep(.255,.555,wind):amount*.65*smoothstep(.39,.72,wind);
   fields[0].data[pixel]=Math.round((amount-gravel)/(1-gravel)*255);
   fields[1].data[pixel]=Math.round(gravel*255);
   snowHere||=fields[0].data[pixel]>0;
   solidSnow&&=fields[0].data[pixel]===255;
   gravelHere||=fields[1].data[pixel]>0
  }
  if(!snowHere&&!gravelHere)return;
  const scale=resolution/side,period=floor.source.size??NATIVE_FLOOR_SIZE;
  const tileX=Math.floor(left/period)*period,tileY=Math.floor(top/period)*period;
  function drawMaterial(layer,cell){
   for(let y=tileY;y<bottom;y+=period)for(let x=tileX;x<right;x+=period)
    layer.drawImage(image,cell*period,0,period,period,x,y,period,period)
  }
  for(const [cell,field] of fields.entries()){
   if(cell===0&&!snowHere||cell===1&&!gravelHere)continue;
   yield;
   if(cell===0&&solidSnow){
    ctx.save();ctx.imageSmoothingEnabled=true;
    drawMaterial(ctx,0);
    ctx.restore();
    continue
   }
   if(surface.width!==resolution||surface.height!==resolution)surface.width=surface.height=resolution;
   const layer=surface.getContext("2d");
   painter.putImageData(field,0,0);
   layer.setTransform(1,0,0,1,0,0);
   layer.globalCompositeOperation="source-over";
   layer.clearRect(0,0,resolution,resolution);
   layer.setTransform(scale,0,0,scale,-left*scale,-top*scale);
   layer.imageSmoothingEnabled=true;
   drawMaterial(layer,cell);
   layer.globalCompositeOperation="destination-in";
   layer.drawImage(mask,left-step,top-step,side+2*step,side+2*step);
   ctx.drawImage(surface,left,top,side,side)
  }
  yield;
 }
 const nativeCliffs=new Map();
 for(const solid of solids){
  const art=NATIVE_CLIFFS[solid.id];
  if(!art||solid.polygon?.length!==4)continue;
  const [url,width,height,dx,dy,worldWidth,worldHeight]=art;
  const [x,y]=solid.polygon[0],left=x+dx,top=y+dy;
  nativeCliffs.set(solid.id,{url,width,height,worldWidth,worldHeight,
   bounds:[left,top,left+worldWidth,top+worldHeight],lastUsed:0,image:null,request:null,failed:false})
 }
 const chasm=geometry.waterways?.find(w=>w.id==="smugglers_chasm");
 const frostbridge=geometry.waterways?.find(w=>w.id==="frostbridge_river");
 const lake=geometry.waterways?.find(w=>w.id==="mossmere_lake");
 const mossmereFloor=createNativeFloor("mossmere");
 nativeFloors.push(mossmereFloor);
 const shore=lake?.polygon??[];
 const lakeCollars=roads.filter(road=>road.crossing&&road.waterway===lake?.id).flatMap(road=>road.parts);
 const outerBankBounds=shore.length?[
  Math.min(...shore.map(([x])=>x))-1180,Math.min(...shore.map(([,y])=>y))-1180,
  Math.max(...shore.map(([x])=>x))+1180,Math.max(...shore.map(([,y])=>y))+1180
 ]:null;
 let bankPainter;
 function* paintMossmereOuterBank(ctx,bounds,resolution,shallows=false){
  const image=mossmereFloor.source.image;
  if(!image||!outerBankBounds||!groundIntersects(bounds,outerBankBounds)||!inBounds(shore,bounds,1180))return;
  const [left,top,right,bottom]=bounds,side=right-left;
  const samples=26,step=side/(samples-2);
  if(!bankPainter){
   const layer=factory(),mask=factory();
   mask.width=mask.height=samples;
   bankPainter={layer,mask,painter:mask.getContext("2d")}
  }
  const {layer,mask,painter}=bankPainter;
  const coats=shallows?[2]:[0,1];
  const fields=coats.map(()=>painter.createImageData(samples,samples));
  const visible=coats.map(()=>false);
  const closest=window.VeilwardGeometry.closest;
  for(let row=0;row<samples;row++)for(let col=0;col<samples;col++){
   const x=left+(col-.5)*step,y=top+(row-.5)*step;
   let distance=Infinity;
   for(let i=0;i<shore.length;i++)distance=Math.min(distance,closest(x,y,shore[i],shore[(i+1)%shore.length]).d);
   if(distance>(shallows?565:1180))continue;
   const wet=window.VeilwardGeometry.pointInside([x,y],shore);
   // The actual shore provides the contact. Modulation varies the visible peat and submerged sediment.
   const ripple=terrainNoise(x,y,231,2251),wash=terrainNoise(x,y,548,2263);
   let routeDistance=Infinity;
   for(const [a,b] of lakeCollars)routeDistance=Math.min(routeDistance,closest(x,y,a,b).d);
   const room=shallows?smoothstep(105,286,routeDistance):smoothstep(135,475,routeDistance);
   const pixel=(row*samples+col)*4+3;
   if(shallows){
    const depth=wet?distance:-distance;
    const irregular=(ripple-.5)*56;
    const fade=smoothstep(-133+irregular*.63,-50,depth)*(1-smoothstep(122+wash*61,323+wash*100,depth+irregular));
    const alpha=Math.round(fade*room*255);
    visible[0]||=alpha>0;
    fields[0].data[pixel]=alpha;
    continue
   }
   const coverage=(1-smoothstep(680+wash*142,1010+wash*143,distance))*room;
   const woodlandShare=1-smoothstep(43300,51100,x+(y-39600)*.23+(wash-.5)*1700);
   const silt=smoothstep(.06,.93,(1-woodlandShare)*.75+ripple*.25);
   const second=coverage*silt;
   const first=second<1?(coverage-second)/(1-second):0;
   fields[0].data[pixel]=Math.round(first*255);
   fields[1].data[pixel]=Math.round(second*255);
   visible[0]||=fields[0].data[pixel]>0;
   visible[1]||=fields[1].data[pixel]>0
  }
  for(const [i,cell] of coats.entries()){
   if(!visible[i])continue;
   yield;
   if(layer.width!==resolution||layer.height!==resolution)layer.width=layer.height=resolution;
   const paint=layer.getContext("2d");
   painter.putImageData(fields[i],0,0);
   paint.setTransform(1,0,0,1,0,0);
   paint.globalCompositeOperation="source-over";
   paint.clearRect(0,0,resolution,resolution);
   const scale=resolution/side,period=NATIVE_FLOOR_SIZE;
   paint.setTransform(scale,0,0,scale,-left*scale,-top*scale);
   paint.imageSmoothingEnabled=true;
   for(let y=Math.floor(top/period)*period;y<bottom;y+=period)
    for(let x=Math.floor(left/period)*period;x<right;x+=period)
     paint.drawImage(image,cell*period,0,period,period,x,y,period,period);
   paint.globalCompositeOperation="destination-in";
   paint.drawImage(mask,left-step,top-step,side+2*step,side+2*step);
   ctx.drawImage(layer,left,top,side,side)
  }
  if(visible.some(Boolean))yield;
 }
 const fallsChannel=frostbridge?.line.slice(6)||[];
 const chasmReach=waterPaintingReach(chasm),fallsReach=waterPaintingReach(frostbridge,fallsChannel);
 const frostbridgeCrossingReach=waterPaintingReach(frostbridge,frostbridge?.line.slice(3,7));
 const fordWaterClip=waterPaintingReach(frostbridge)?.clip;
 const southernLakeReach=waterPaintingReach(lake,lake?.polygon.slice(4));
 const waterPaintingReaches=new Map([["smugglers_chasm",chasmReach],["frostbridge_river",fallsReach],
  ["mossmere_south_water",southernLakeReach],["frostbridge_main_channel",frostbridgeCrossingReach]]);
 const lane=roads.find(road=>road.id==="village--bridge_w");
 const ridgeDistance=(lane?.total??0)*.77;
 const ridgePart=lane?.parts.find(([, , prior,length])=>prior+length>=ridgeDistance);
 const fallsLanding=model.nodes.find(node=>node.id==="falls_e");
 const detailAreas=[];
 if(ridgePart){
  const [a,b,prior,length]=ridgePart,t=(ridgeDistance-prior)/length;
  detailAreas.push({cell:0,x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,width:1650,height:1030})
 }
 if(fallsLanding){
  const [x,y]=fallsLanding.point;
  detailAreas.push({cell:1,x:x*unit-116,y:y*unit+72,width:1710,height:1100})
 }
 for(const [id,cell,dx,dy,width,height,opacity] of [["island",2,311,230,1680,1040,1],["market",3,16,60,1720,1070,1],
  ["village",4,0,62,1720,1070,.73],["greenwood_hearth",5,56,-11,1730,1070,.90],
  ["northwatch_plaza",8,-145,-105,1740,1100,.73],
  ["bridge_w",10,48,31,1740,1090,.61],["thaw_upper",11,20,46,1730,1055,.85],
  ["oldroad_tower",12,135,-78,1720,1080,.72]]){
  const point=model.nodes.find(node=>node.id===id)?.point;
  if(point)detailAreas.push({cell,x:point[0]*unit+dx,y:point[1]*unit+dy,width,height,opacity})
 }
 // Align these original ground paintings to the physical trails, so the
 // near-camera detail continues through the reaches between landmarks.
 for(const [id,placements] of [
  ["worldscar_foothill--worldscar_stairs",[[13,.24,2140,1200],[14,.65,2140,1200]]],
  ["worldscar_ring--worldscar_outlook",[[17,.23,2140,1200],[20,.52,2140,1200],[18,.80,2140,1200]]]
 ]){
  const reach=roads.find(road=>road.id===id);
  for(const placement of placements){
   const painting=roadPainting(reach,...placement);
   if(painting)detailAreas.push(painting)
  }
 }
 for(const painting of detailAreas)painting.bounds=paintingBounds(painting);
 // At walking scale a single leaf in these close-ups spanned the hero's
 // torso. Bed the smaller studies in full-size moss, shale and loam. Keep
 // all detail inside the original streaming bounds of its source painting.
 const forestStudies=new Map([
  ["./assets/veilward_greenwood_south_hearth_ground.webp?v=1",[[5,-110,110,.54],[2,180,80,.44],[4,-120,-65,.37]]],
  ["./assets/veilward_falls_mossmere_west_ground.webp?v=1",[[2,50,140,.49],[0,-160,-65,.60],[4,90,-80,.51]]],
  ["./assets/veilward_falls_mossmere_e_woods.webp?v=1",[[4,-75,80,.55],[5,110,-120,.54],[0,-90,50,.5]]]
 ]);
 const regionalGround=REGIONAL_TRAIL_GROUND.flatMap(([id,url,stations,extent,layer="trail",sourceSize])=>{
  const reach=waterPaintingReaches.get(id)??roads.find(road=>road.id===id);
  const [width,height,shoulder=0,orientation,offsetX=0]=extent??[2140,1200];
  const areas=reach?stations.map((at,cell)=>roadPainting(reach,cell,at,width,height)).filter(Boolean):[];
  if(!reach&&stations.length===1){
   const node=model.nodes.find(node=>node.id===id);
   const solid=solids.find(solid=>solid.id===id);
   const scenery=!node&&!solid&&setpieces?.objects.find(object=>object.id===id);
   const solidCenter=solid?.polygon?.length?solid.polygon.reduce(([x,y],[px,py])=>
    [x+px/solid.polygon.length,y+py/solid.polygon.length],[0,0]):solid&&[solid.cx,solid.cy];
   const anchor=node?.point.map(coordinate=>coordinate*unit)??solidCenter??(scenery&&[scenery.x,scenery.y]);
   if(anchor)areas.push({cell:0,x:anchor[0],y:anchor[1],width,height,angle:0})
  }
  if(!areas.length)return [];
  for(const area of areas){
   area.study=forestStudies.get(url)?.[area.cell];
   area.x+=offsetX-Math.sin(area.angle)*shoulder;
   area.y+=Math.cos(area.angle)*shoulder;
   area.angle=orientation??area.angle;
   area.bounds=paintingBounds(area)
  }
  const bounds=[Math.min(...areas.map(area=>area.bounds[0])),Math.min(...areas.map(area=>area.bounds[1])),
   Math.max(...areas.map(area=>area.bounds[2])),Math.max(...areas.map(area=>area.bounds[3]))];
  const rows=stations.length;
  return [{url,layer,rows,areas,bounds,sourceSize,panels:Array(rows),requests:Array(rows),failed:false,whole:false,usedAt:Array(rows).fill(0)}]
 });
 const fordCurrent=regionalGround.find(sheet=>sheet.layer==="ford-current");
 const fallsAscent=regionalGround.find(sheet=>sheet.layer==="falls-ascent");
 function prepareGround(bounds){
  const now=Date.now();
  const legacy=groundWorkerUnavailable||typeof Worker!=="function";
  let pending;
  for(const floor of nativeFloors){
   const load=floor.prepare(bounds);
   if(load)(pending??=new Set()).add(load)
  }
  for(const cliff of nativeCliffs.values()){
   if(!groundIntersects(bounds,cliff.bounds)){
    if(cliff.image&&now-cliff.lastUsed>6000){cliff.image.close?.();cliff.image=null}
    continue
   }
   cliff.lastUsed=now;
   if(cliff.image||cliff.failed)continue;
   cliff.request??=loadRegionalSheet(cliff.url,1,[0],cliff.width,cliff.height).then(result=>{
    cliff.request=null;
    cliff.image=result?.panels[0]?.image??null;
    cliff.failed=!cliff.image;
    if(cliff.image)options.onGroundReady?.(cliff.bounds)
   });
   (pending??=new Set()).add(cliff.request)
  }
  for(const sheet of regionalGround){
   const nearby=groundIntersects(bounds,sheet.bounds);
   if(!nearby&&!sheet.panels.some(Boolean))continue;
   let missing;
   for(const {cell,bounds:paintingBounds} of sheet.areas){
    const panel=sheet.panels[cell];
    if(nearby&&(legacy||sheet.whole||groundIntersects(bounds,paintingBounds))){
     sheet.usedAt[cell]=now;
     if(sheet.requests[cell])(pending??=new Set()).add(sheet.requests[cell]);
     else if(!panel&&!sheet.failed)(missing??=[]).push(cell)
    }else if(panel&&now-sheet.usedAt[cell]>6000){
     panel.image.close?.();
     sheet.panels[cell]=undefined
    }
   }
   if(!missing)continue;
   const request=loadRegionalSheet(sheet.url,sheet.rows,missing,...(sheet.sourceSize??[])).then(result=>{
    for(const cell of missing)sheet.requests[cell]=undefined;
    if(!result){sheet.failed=true;return}
    const {panels,whole}=result;
    if(whole){
     for(const panel of sheet.panels)panel?.image.close?.();
     sheet.panels=panels;
     sheet.whole=true;
     for(const area of sheet.areas)sheet.usedAt[area.cell]=Math.max(now,sheet.usedAt[area.cell]);
     options.onGroundReady?.(sheet.bounds);
     return
    }
    for(const {cell,bounds:paintingBounds} of sheet.areas){
     const panel=panels[cell];
     if(!panel)continue;
     if(sheet.panels[cell]||sheet.whole){panel.image.close?.();continue}
     sheet.panels[cell]=panel;
     options.onGroundReady?.(paintingBounds)
    }
   });
   for(const cell of missing)sheet.requests[cell]=request;
   (pending??=new Set()).add(request)
  }
  if(pending)return Promise.all(pending)
 }
 const groundCompositions=[
  ["village",600,70,4920,3500],
  ["greenwood_hearth",55,70,3330,2870],
  ["falls_overlook",36,-84,2250,1760],
  ["village",80,24,1510,920],
  ["northwatch_plaza",-285,-240,2660,2110],
  null, // The Worldscar court now uses a native painting at the original landmark.
  ["commons",8,36,3400,2380],
  ["oldroad_tower",220,-135,2480,1960],
  null, // The Coldpine court now uses a native painting. Keep the atlas cell indices.
  ["bridge_w",-105,25,2190,1660],
  ["island",85,55,2190,1920],
  null, // The real cave threshold has its own native apron.
  ["heather_path",84,65,3360,2370],
  ["market",98,80,3020,2040],
  null, // The Coldpine crest now uses a native painting.
  ["worldscar_stairs",62,82,3090,2350],
  ["ravine_bridge_w",-175,40,3070,2160]
 ].flatMap((placement,cell)=>{
  if(!placement)return [];
  const [id,dx,dy,width,height]=placement;
  const node=model.nodes.find(n=>n.id===id);
  if(!node)return [];
  const [x,y]=node.point;
  const left=x*unit+dx-width*.5,top=y*unit+dy-height*.5;
  return [{cell,left,top,width,height}]
 });
 const regions=model.regions;
 const biomeMaterial={
  "alpine-village":"snow","alpine-stone":"frost","alpine-evergreen":"snow",
  "glacial-water":"snow","snowmelt":"thaw","temperate-forest":"forest",
  "waterfall-forest":"moss","lake-wetland":"wetland","meadow":"grass",
  "historic-road":"road","canyon":"cliff","arcane-highland":"arcane"
 };
 function mixMaterial(x,y){
  const px=x/unit,py=y/unit;
  const near=regions.map(r=>({r,d:Math.hypot(px-r.center[0],py-r.center[1])})).sort((a,b)=>a.d-b.d);
  const a=near[0],b=near[1],delta=b.d-a.d;
  const noise=hash(Math.floor(x/WORLD_CELL),Math.floor(y/WORLD_CELL),11);
  if(delta<39&&noise<(39-delta)/75)return biomeMaterial[b.r.biome]||"snow";
  return biomeMaterial[a.r.biome]||"snow"
 }
 function waterAt(x,y){
  // Exact physical shore: no walkable strip on painted river/water.
  const hazard=geometry.waterAt(x,y,0);
  if(hazard)return hazard.id==="mossmere_lake"?"lake":hazard.id==="smugglers_chasm"?"cliff":"river";
  return null
 }
 function materialAt(x,y){
  const w=waterAt(x,y);
  return w||(climate?climate.groundMaterial(x,y):mixMaterial(x,y))
 }
 function tileVariant(gx,gy){return Math.floor(hash(gx,gy,45)*VARIANTS)}
 function atlasRect(name,variant){
  const m=Math.max(0,MATERIALS.indexOf(name)),i=m*VARIANTS+((variant%VARIANTS+VARIANTS)%VARIANTS);
  return [(i%COLUMNS)*TILE,Math.floor(i/COLUMNS)*TILE,TILE,TILE]
 }
 function paintClimateGround(ctx,c,material,weather){
  if(!regionAtlas||!weather||!surfaceMaterials[material])return false;
  const cx=c.x+WORLD_CELL*.5,cy=c.y+WORLD_CELL*.5;
  // A logical tile's snow/rock label is hashed for gameplay descriptions.
  // Use a continuous exposure field for paint so that label never leaves
  // a square swatch of frost across a continuous physical hillside.
  const ridge=terrainNoise(cx,cy,910,211),shelter=terrainNoise(cx,cy,1530,307);
  const cold=smoothstep(.35,.79,weather.snow+(shelter-.5)*.11);
  if(cold){
   drawRegionalCell(ctx,"snow",c.gx,c.gy,c.x,c.y,WORLD_CELL);
   const exposed=smoothstep(.43,.73,weather.rock+(ridge-.5)*.37+(weather.exposure-.5)*.10);
   if(exposed){
    ctx.save();ctx.globalAlpha=exposed;
    drawRegionalCell(ctx,"frost",c.gx,c.gy,c.x,c.y,WORLD_CELL);ctx.restore()
   }
  }
  const warm=1-cold;
  if(!warm)return true;
  // Blend the geography-driven weights on the shared source grid. At
  // most three textures contribute to each streamed ground cell.
  const layers=[
   ["forest",weather.forest**2*(1.34+shelter*.47)],
   ["meadow",weather.meadow**2*(1.43+ridge*.64)+.045],
   ["wetland",(weather.wetland+weather.waterInfluence*.22)**2*(1.38+shelter*.62)],
   ["scree",(weather.canyon*.76+weather.road*.65+weather.rock*.5)**2*(1.42+ridge*.88)],
   ["highland",weather.arcane**2*2.2],
   ["thaw",weather.snow**2*.9]
  ].sort((a,b)=>b[1]-a[1]).slice(0,3).reverse();
  const total=layers.reduce((sum,[,weight])=>sum+weight,0);
  const nearMeadow=weather.meadow>.16?heatherwoodFloor.coverage(cx,cy)*smoothstep(.16,.36,weather.meadow):0;
  const meadowBlend=nearMeadow?smoothstep(.28,.74,terrainNoise(cx,cy,1390,2021)):0;
  let beneath=1-warm;
  ctx.save();
  for(const [kind,weight] of layers){
   const contribution=weight/total*warm;
   if(!contribution)continue;
   beneath+=contribution;
   ctx.globalAlpha=contribution/beneath;
   if(kind==="meadow"&&nearMeadow)drawNativeFloor(ctx,c,kind,heatherwoodFloor.source.image,nearMeadow,meadowBlend);
   else drawRegionalCell(ctx,kind,c.gx,c.gy,c.x,c.y,WORLD_CELL);
  }
  ctx.restore();
  return true
 }
 function stamp(ctx,material,gx,gy,x,y,size=WORLD_CELL){
  if(regionAtlas&&surfaceMaterials[material]){
   drawRegionalCell(ctx,surfaceMaterials[material],gx,gy,x,y,size);
   return
  }
  // Keep all external climates and rivers untouched. Greenwood no longer
  // tiles the tiny bright leaf/flower glyphs visible in R24 screenshots.
  const sourceRegion=footprint?.regionAt(x+size*.5,y+size*.5)?.id;
  // Preserve the already accepted native Greenwood mix, while covering
  // every common original Falls ground-material class with a matching
  // low-noise plate. No weather/climate or road physics changes.
  const originalWoods=sourceRegion==="greenwood"&&
   ["forest","moss","grass"].includes(material);
  const fallsNative=sourceRegion==="greenwood_falls"&&
   ["forest","moss","grass","river","thaw","wetland",
    "stone","road","dirt"].includes(material);
  if(GREENWOOD_BASE[material]&&(originalWoods||fallsNative)){
   const plate=greenwoodFloor?.[material];
   if(plate){
    const sx=((gx%16+16)%16)*16,sy=((gy%16+16)%16)*16;
    ctx.drawImage(plate,sx,sy,16,16,x,y,size,size)
   }else{
    ctx.fillStyle="rgb("+GREENWOOD_BASE[material].join(",")+")";
    ctx.fillRect(x,y,size,size)
   }
   return
  }
  if(raster?.paintGroundCell(ctx,material,gx,gy,x,y,size))return;
  const src=atlasRect(material,tileVariant(gx,gy));
  ctx.drawImage(atlas,...src,x,y,size,size)
 }
 function boundsCells(bounds){
  const [x0,y0,x1,y1]=bounds,arr=[];
  for(let gy=Math.floor(y0/WORLD_CELL);gy<=Math.floor((y1-0.001)/WORLD_CELL);gy++)
   for(let gx=Math.floor(x0/WORLD_CELL);gx<=Math.floor((x1-0.001)/WORLD_CELL);gx++)
    arr.push({gx,gy,x:gx*WORLD_CELL,y:gy*WORLD_CELL});
  return arr
 }
 function sameSourceCell(worldX,worldY){
  return {gx:Math.floor(worldX/WORLD_CELL),gy:Math.floor(worldY/WORLD_CELL),
   material:materialAt(worldX,worldY),variant:tileVariant(Math.floor(worldX/WORLD_CELL),Math.floor(worldY/WORLD_CELL))}
 }
 function climateDetails(ctx,c,material){
  if(!climate||raster?.coversGround?.(c.x+WORLD_CELL*.5,c.y+WORLD_CELL*.5)||["river","lake","cliff","arcane","stone","road","timber"].includes(material))return;
  // The R20 Greenwood forest-floor source replaces the old 96px checker
  // speckles; keep weather details in every OTHER region as before.
  if(["greenwood","greenwood_falls"].includes(
   footprint?.regionAt(c.x+WORLD_CELL*.5,c.y+WORLD_CELL*.5)?.id))return;
  const sample=climate.sample(c.x+WORLD_CELL*.5,c.y+WORLD_CELL*.5);
  // Snowflecks, wet moss and plants repeat consistently across chunk edges.
  // Small pixel clusters break the large 96-unit material checkerboard.
  for(let i=0;i<2;i++){
   const n=hash(c.gx*17+i,c.gy*13-i,129);
   const px=c.x+7+Math.floor(hash(c.gx,c.gy+i,101)*76);
   const py=c.y+8+Math.floor(hash(c.gx+i,c.gy,97)*75);
   if(sample.snow>.08&&n<sample.snow*.83){
    ctx.fillStyle=sample.snow>.62?"rgba(226,233,230,.75)":"rgba(211,224,224,.52)";
    ctx.fillRect(px,py,12+(i%3)*5,3+(i%2)*3);
    ctx.fillStyle="rgba(121,147,157,.35)";
    ctx.fillRect(px+4,py+4,7+(i%2)*4,2)
   }else if(sample.wet>.48&&n<sample.wet*.88){
    ctx.fillStyle=sample.wet>.73?"rgba(49,90,96,.30)":"rgba(75,102,84,.24)";
    ctx.fillRect(px,py,17+(i%3)*3,4);
    ctx.fillStyle="rgba(165,183,152,.36)";
    ctx.fillRect(px+6,py-3,3,6)
   }else if(sample.snow<.55){
    ctx.fillStyle=sample.meadow>.5?"rgba(202,193,144,.42)":"rgba(102,143,104,.29)";
    ctx.fillRect(px,py,4+(i%4)*2,8)
   }
  }
 }

 // A round stroke represents the same union of segment radii as waterAt.
 // Repeat the native terrain plate in world coordinates under the decks.
 function crossingBankMarks(crossingId,{reach,spacing,width,depth,pigment,submerged}){
  const marks=[],crossing=roads.find(road=>road.crossing===crossingId);
  const crossingSpan=routeArt?.crossings?.find(item=>item.id===crossing?.id)?.wetSpan;
  if(!frostbridge||!crossingSpan)return marks;
  const center=roadPainting(crossing,0,crossingSpan.center/crossing.total,0,0);
  const limit=reach+70;
  const water=submerged?geometry.waterFootprintAt:geometry.waterAt;
  for(let i=1;i<frostbridge.line.length;i++){
   const a=frostbridge.line[i-1],b=frostbridge.line[i],dx=b[0]-a[0],dy=b[1]-a[1];
   const length=Math.hypot(dx,dy);
   if(!length||!inBounds([a,b],[center.x-limit,center.y-limit,center.x+limit,center.y+limit]))continue;
   const nx=-dy/length,ny=dx/length,angle=Math.atan2(dy,dx),steps=Math.ceil(length/spacing);
   for(let j=0;j<steps;j++){
    const fraction=(j+.5)/steps,x=a[0]+dx*fraction,y=a[1]+dy*fraction;
    const fade=Math.max(0,Math.min(1,(reach-Math.hypot(x-center.x,y-center.y))/210));
    if(!fade)continue;
    for(const side of [-1,1]){
     const along=side*frostbridge.halfWidth,bankX=x+nx*along,bankY=y+ny*along;
     if(water(x+nx*(along-side*26),y+ny*(along-side*26),0)?.id!==frostbridge.id||
        water(x+nx*(along+side*27),y+ny*(along+side*27),0))continue;
     const variation=hash(i*121+j,j+side*413,91);
     marks.push({x:bankX,y:bankY,angle,side,width:width[0]+variation*width[1],height:depth[0]+variation*depth[1],
      opacity:fade*(pigment[0]+variation*pigment[1])})
    }
   }
  }
  return marks
 }
 const frostMarks=crossingBankMarks("frostbridge_main",{reach:810,spacing:45,width:[28,29],depth:[25,22],pigment:[.19,.27]});
 const northwatchMarks=hollowreach?.northwatchDeckReady?crossingBankMarks("northwatch_span",{
  reach:840,spacing:44,width:[35,36],depth:[32,33],pigment:[.25,.29],submerged:true
 }):[];
 const stonefordMarks=stonefordSilt?crossingBankMarks("stoneford_shallows",{
  reach:1060,spacing:51,width:[52,64],depth:[56,57],pigment:[.24,.37],submerged:true
 }):[];
 const fallsMarks=woodland?.fallsDeckReady?crossingBankMarks("falls_bridge",{
  reach:980,spacing:42,width:[48,49],depth:[48,53],pigment:[.32,.39],submerged:true
 }):[];
 function paintCrossingMargins(ctx,bounds,marks,colors){
  if(typeof ctx.createRadialGradient!=="function")return;
  for(const o of marks){
   if(o.x+o.width<bounds[0]||o.x-o.width>bounds[2]||o.y+o.width<bounds[1]||o.y-o.width>bounds[3])continue;
   ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.angle);ctx.scale(o.width,o.height);
   const wash=ctx.createRadialGradient(0,0,0,0,0,1);
   wash.addColorStop(0,`rgba(${colors[0]},${o.opacity})`);
   wash.addColorStop(.55,`rgba(${colors[1]},${o.opacity*.56})`);
   wash.addColorStop(1,`rgba(${colors[2]},0)`);
   ctx.fillStyle=wash;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
 }
 const frozenBanks=[],woodedBanks=[],lakeBanks=[];
 if(shoreAtlas){
  const close=ring=>ring?.length?[...ring,ring[0]]:[];
  if(frostbridge){
   registerShore(frozenBanks,frostbridge.line.slice(0,7),frostbridge.id,frostbridge.halfWidth,0);
   registerShore(woodedBanks,frostbridge.line.slice(6),frostbridge.id,frostbridge.halfWidth,2);
  }
  if(lake&&!woodland?.mossmere){
   registerShore(lakeBanks,close(lake.polygon),lake.id,0,3);
   registerShore(lakeBanks,close(lake.island),lake.id,0,3);
  }
 }
 function registerShore(output,pathPoints,waterway,halfWidth,firstCell){
  for(let i=1;i<pathPoints.length;i++){
   const a=pathPoints[i-1],b=pathPoints[i],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
   if(length<100)continue;
   const tx=dx/length,ty=dy/length,nx=-ty,ny=tx;
   const frames=Math.max(1,Math.round(length/252));
   for(let j=0;j<frames;j++)for(const side of [-1,1]){
    const salt=hash(i*171+j,j*353+i,side+291);
    const along=(j+.5)*length/frames;
    const bankX=a[0]+tx*along+nx*side*halfWidth,bankY=a[1]+ty*along+ny*side*halfWidth;
    const width=Math.min(330,length/frames*(1.05+salt*.24));
    const dry=(x,y)=>!geometry.waterAt(x,y,3)&&!geometry.obstacle(x,y,6)&&(!footprint||footprint.onLand(x,y));
    const wet=geometry.waterAt(bankX-nx*side*27,bankY-ny*side*27,0)?.id===waterway;
    if(!wet||![-.38,0,.38].every(offset=>{
     const x=bankX+tx*width*offset,y=bankY+ty*width*offset;
     return dry(x+nx*side*38,y+ny*side*38)&&!geometry.nearRoad(x,y,undefined,71)
    }))continue;
    const cell=firstCell===0&&salt>.42?1:firstCell;
    output.push({x:bankX-nx*side*22,y:bankY-ny*side*22,angle:Math.atan2(dy,dx),
     side,width,cell,height:width*(cell===3?.30:.37),opacity:cell===2?.60:.82})
   }
  }
 }
 const shoreArtwork=frozenBanks.concat(woodedBanks,lakeBanks);
 const paintedFallsBanks=[];
 if(fallsBankAtlas)for(const [at,side,cell,span] of [
  [.344,-1,0,690],[.371,1,1,780],[.406,-1,1,750],[.431,1,0,640],
  [.469,-1,1,650],[.495,1,1,780],[.524,-1,0,820],[.556,1,0,730],[.586,-1,1,740]
 ]){
  const depth=span*FALLS_BANK_HEIGHT/FALLS_BANK_WIDTH;
  const station=roadPainting(fallsReach,cell,at,span,depth);
  if(!station)continue;
  const {angle}=station,dx=Math.cos(angle),dy=Math.sin(angle),nx=-dy*side,ny=dx*side;
  const rim=frostbridge.halfWidth+10,x=station.x+nx*rim,y=station.y+ny*rim;
  const bankClear=[-.43,0,.43].every(part=>{
   const bx=x+dx*part*span,by=y+dy*part*span;
   return !geometry.nearRoad(bx,by,undefined,depth*.47)&&
    geometry.waterFootprintAt(bx-nx*depth*.40,by-ny*depth*.40)?.id===frostbridge.id&&
    !geometry.waterAt(bx+nx*depth*.45,by+ny*depth*.45,10)&&
    !geometry.obstacle(bx+nx*depth*.34,by+ny*depth*.34,20)
  });
  if(bankClear)paintedFallsBanks.push({...station,x,y,side,bounds:paintingBounds({...station,x,y})})
 }
 const paintedStonefordBanks=stonefordSilt?crossingBankMarks("stoneford_shallows",{
  reach:1210,spacing:201,width:[238,116],depth:[64,23],pigment:[.83,.17],submerged:true
 }).filter(o=>{
  const tx=Math.cos(o.angle),ty=Math.sin(o.angle),nx=-ty*o.side,ny=tx*o.side;
  return [-.42,0,.42].every(part=>{
   const x=o.x+tx*o.width*part,y=o.y+ty*o.width*part;
   const dryX=x+nx*29,dryY=y+ny*29;
   return !geometry.nearRoad(x,y,undefined,23)&&!geometry.obstacle(dryX,dryY,10)&&
    !geometry.waterFootprintAt(dryX,dryY,3)&&geometry.waterFootprintAt(x-nx*27,y-ny*27,0)?.id===frostbridge.id&&
    (!footprint||footprint.onLand(dryX,dryY))
  })
 }):[];
 function paintShoreArtwork(ctx,bounds){
  if(typeof ctx.rotate!=="function")return;
  if(shoreAtlas)for(const o of shoreArtwork){
   if(o.x+o.width<bounds[0]||o.x-o.width>bounds[2]||
      o.y+o.width<bounds[1]||o.y-o.width>bounds[3])continue;
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=o.opacity;
   ctx.translate(o.x,o.y);ctx.rotate(o.angle);ctx.scale(1,-o.side);
   ctx.drawImage(shoreAtlas,(o.cell%2)*SHORE_WIDTH,Math.floor(o.cell/2)*SHORE_HEIGHT,
    SHORE_WIDTH,SHORE_HEIGHT,-o.width*.5,-o.height,o.width,o.height);
   ctx.restore()
  }
  for(const [i,o] of paintedStonefordBanks.entries()){
   if(!inBounds([[o.x,o.y]],bounds,o.width*.55))continue;
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=o.opacity;
   ctx.translate(o.x,o.y);ctx.rotate(o.angle);ctx.scale(1,-o.side);
   const cell=o.side===1?i%2:1+i%2;
   ctx.drawImage(stonefordSilt,0,cell*FORD_SILT_HEIGHT,FORD_SILT_WIDTH,FORD_SILT_HEIGHT,
    -o.width*.5,-o.height*.57,o.width,o.height);
   ctx.restore()
  }
  for(const o of paintedFallsBanks){
   if(!groundIntersects(o.bounds,bounds))continue;
   ctx.save();ctx.imageSmoothingEnabled=true;
   ctx.translate(o.x,o.y);ctx.rotate(o.angle);ctx.scale(1,-o.side);
   ctx.drawImage(fallsBankAtlas,0,o.cell*FALLS_BANK_HEIGHT,FALLS_BANK_WIDTH,FALLS_BANK_HEIGHT,
    -o.width*.5,-o.height*.5,o.width,o.height);
   ctx.restore()
  }
 }
 function paintRavine(ctx,bounds){
  if(!chasm||!inBounds(chasm.line,bounds,chasm.halfWidth))return;
  const pattern=ravinePlate&&ctx.createPattern?.(ravinePlate,"repeat");
  const scale=pattern?WORLD_CELL/REGION_CELL:1;
  ctx.save();ctx.scale(scale,scale);
  path(ctx,chasm.line.map(([x,y])=>[x/scale,y/scale]));
  ctx.lineCap="round";ctx.lineJoin="round";
  for(const [width,color] of [
   [2.37,"rgba(38,27,26,.16)"],
   [2,pattern||"#52443c"],
   [1.81,"rgba(44,31,40,.36)"],
   [1.42,"rgba(32,27,35,.45)"],
   [1.05,"rgba(19,18,28,.64)"]
  ]){
   ctx.lineWidth=chasm.halfWidth*width/scale;
   ctx.strokeStyle=color;ctx.stroke()
  }
  ctx.restore()
  if(chasmReach?.clip){
   ctx.save();ctx.clip(chasmReach.clip);
   drawGameplayGround(ctx,bounds,"chasm");
   ctx.restore()
  }
 }
 function paintMossmere(ctx,bounds){
  if(!lake||!inBounds(lake.polygon,bounds))return;
  const plate=waterPlates?.lake||greenwoodFloor?.lake;
  const pattern=plate&&ctx.createPattern?.(plate,"repeat");
  const scale=pattern?(waterPlates?4:WORLD_CELL/16):1;
  ctx.save();ctx.scale(scale,scale);traceMossmere(ctx,scale);
  ctx.fillStyle=pattern||"#2b586f";ctx.fill("evenodd");
  ctx.clip("evenodd");
  ctx.save();ctx.scale(1/scale,1/scale);
  drawGameplayGround(ctx,bounds,"mossmere-water");
  ctx.restore();
  if(woodland?.mossmere){
   ctx.scale(1/scale,1/scale);
   woodland.mossmere.paintShallows(ctx,bounds);
  }else{
   ctx.lineJoin="round";
   ctx.strokeStyle="rgba(117,149,128,.13)";ctx.lineWidth=121/scale;ctx.stroke();
   ctx.strokeStyle="rgba(132,173,156,.31)";ctx.lineWidth=57/scale;ctx.stroke();
   ctx.strokeStyle="rgba(185,200,167,.46)";ctx.lineWidth=18/scale;ctx.stroke();
  }
  ctx.restore()
 }
 function paintMossmerePads(ctx,bounds){
  if(!woodland?.mossmere||!lake||!inBounds(lake.polygon,bounds))return;
  ctx.save();traceMossmere(ctx,1);
  ctx.clip("evenodd");
  woodland.mossmere.paintPads(ctx,bounds);
  ctx.restore()
 }
 function traceMossmere(ctx,scale){
  ctx.beginPath();
  for(const ring of [lake.polygon,lake.island]){
   ring.forEach(([x,y],i)=>i?ctx.lineTo(x/scale,y/scale):ctx.moveTo(x/scale,y/scale));
   if(ring.length)ctx.closePath()
  }
 }
 const fallsChannelBounds=fallsChannel.length>1?[
  Math.min(...fallsChannel.map(p=>p[0]))-300,
  Math.min(...fallsChannel.map(p=>p[1]))-300,
  Math.max(...fallsChannel.map(p=>p[0]))+300,
  Math.max(...fallsChannel.map(p=>p[1]))+300]:null;
 function placeFallsRapids(){
  const bridge=roads.find(e=>e.crossing==="falls_bridge");
  if(!bridge||!rapids||!frostbridge)return null;
  const span=routeArt?.crossings.find(c=>c.id===bridge.id)?.wetSpan;
  if(!span)return null;
  const crossing=bridge.parts.find(([, , prior,length])=>prior+length>=span.center);
  if(!crossing)return null;
  const [from,to,prior,length]=crossing,t=(span.center-prior)/length;
  const x=from[0]+(to[0]-from[0])*t,y=from[1]+(to[1]-from[1])*t;
  const sections=frostbridge.line.slice(1).map((b,i)=>{
   const a=frostbridge.line[i];
   return {a,b,...window.VeilwardGeometry.closest(x,y,a,b)}
  });
  const segment=sections.reduce((best,section)=>section.d<best.d?section:best);
  const {a,b}=segment,spanLength=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(!spanLength)return null;
  const dx=(b[0]-a[0])/spanLength,dy=(b[1]-a[1])/spanLength;
  const width=frostbridge.halfWidth*1.84,height=496;
  for(const shift of [304,360,405,-390,520]){
   const along=spanLength*segment.t+shift;
   if(along-height*.5<0||along+height*.5>spanLength)continue;
   const px=a[0]+dx*along,py=a[1]+dy*along;
   if(geometry.nearRoad(px,py,e=>e.crossing===bridge.crossing,96))continue;
   // A rotated rectangle inside this straight source-water section keeps
   // the translucent foam even at the corners within the wet corridor.
   return {x:px,y:py,width,height,angle:Math.atan2(dy,dx)-Math.PI*.5}
  }
  return null
 }
 const fallsRapids=placeFallsRapids();
 function paintFallsRapids(ctx,bounds){
  if(!fallsRapids||typeof ctx.rotate!=="function")return;
  const {x,y,width,height,angle}=fallsRapids;
  if(x+height<bounds[0]||x-height>bounds[2]||y+height<bounds[1]||y-height>bounds[3])return;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=.83;
  ctx.drawImage(rapids,-width*.5,-height*.5,width,height);
  ctx.restore()
 }
 function paintFallsWaterChannel(ctx,bounds){
  if(!frostbridge||!inBounds(frostbridge.line,bounds,frostbridge.halfWidth))return 0;
  const plate=waterPlates?.river||greenwoodFloor?.river;
  const pattern=plate&&ctx.createPattern?.(plate,"repeat");
  const scale=pattern?(waterPlates?4:WORLD_CELL/16):1;
  ctx.save();ctx.scale(scale,scale);ctx.beginPath();
  frostbridge.line.forEach(([x,y],i)=>i?ctx.lineTo(x/scale,y/scale):ctx.moveTo(x/scale,y/scale));
  ctx.lineCap="round";ctx.lineJoin="round";
  const waterWidth=frostbridge.halfWidth*2/scale;
  // A slight bank contact tint under the cutout shelves. Wide even-colored
  // bands made the frosted river read like a concrete drainage channel.
  ctx.lineWidth=waterWidth+18/scale;ctx.strokeStyle="rgba(60,89,97,.13)";ctx.stroke();
  ctx.lineWidth=waterWidth;ctx.strokeStyle=pattern||"#386882";ctx.stroke();
  for(const [width,alpha] of [[.91,.12],[.77,.09],[.61,.07]]){
   ctx.lineWidth=waterWidth*width;ctx.strokeStyle="rgba(17,39,65,"+alpha+")";ctx.stroke()
  }
  const falls=waterPlates&&ctx.createPattern?.(waterPlates.falls,"repeat");
  if(falls&&fallsChannelBounds&&inBounds(fallsChannel,bounds,frostbridge.halfWidth)){
   // The downstream eddies follow the wet centerline. Their feathered
   // margins stay inside the source river and below the bridge decks.
   path(ctx,fallsChannel.map(([x,y])=>[x/scale,y/scale]));
   for(const [width,alpha] of [[.91,.22],[.78,.20],[.63,.16]]){
    ctx.lineWidth=waterWidth*width;ctx.strokeStyle=falls;ctx.globalAlpha=alpha;ctx.stroke()
   }
  }
  ctx.restore();
  if(frostbridgeCrossingReach?.clip){
   ctx.save();ctx.clip(frostbridgeCrossingReach.clip);
   drawGameplayGround(ctx,bounds,"frostbridge-current");
   ctx.restore()
  }
  if(fordWaterClip&&fordCurrent?.panels[0]&&groundIntersects(fordCurrent.bounds,bounds)){
   ctx.save();ctx.clip(fordWaterClip);
   drawGameplayGround(ctx,bounds,"ford-current");
   ctx.restore()
  }
  if(fallsReach?.clip){
   ctx.save();ctx.clip(fallsReach.clip);
   drawGameplayGround(ctx,bounds,"falls-current");
   ctx.restore()
  }
  return 1
 }


 // R40: the R35d water polygon must have a watercolor shoreline, not
 // an unfeathered cyan-to-grass diagonal. ALL station coordinates come
 // from the original Frostbridge centerline and the exact, unchanged
 // 180-unit physical water radius. This is visual pigment only, with
 // smooth fade INTO the river and OUT onto the original dry bank.
 // No noise shifts the actual physical shore, collision or crossing.
 const fallsShoreHalfWidth=frostbridge?.halfWidth??180,fallsShoreWaterInset=66,
  fallsShoreDryReach=106;
 function fallsShoreBands(bounds){
  if(!fallsChannelBounds||fallsChannel.length<2||
    bounds[2]<fallsChannelBounds[0]-(fallsShoreHalfWidth+fallsShoreDryReach)||
    bounds[0]>fallsChannelBounds[2]+fallsShoreHalfWidth+fallsShoreDryReach||
    bounds[3]<fallsChannelBounds[1]-(fallsShoreHalfWidth+fallsShoreDryReach)||
    bounds[1]>fallsChannelBounds[3]+fallsShoreHalfWidth+fallsShoreDryReach)return[];
  // Smooth source-tangent normals at each station, with a miter cap at
  // sharp bends: prevents shoreline wash from forming protruding spikes.
  const normals=fallsChannel.map((p,i)=>{
   const before=fallsChannel[Math.max(0,i-1)],
    at=fallsChannel[i],after=fallsChannel[Math.min(fallsChannel.length-1,i+1)];
   const dx=after[0]-before[0],dy=after[1]-before[1],
    len=Math.hypot(dx,dy)||1;
   const tangent={x:-dy/len,y:dx/len};
   if(i===0||i===fallsChannel.length-1)return tangent;
   const ux=at[0]-before[0],uy=at[1]-before[1],
    vx=after[0]-at[0],vy=after[1]-at[1],
    ul=Math.hypot(ux,uy)||1,vl=Math.hypot(vx,vy)||1,
    bend=(ux*vx+uy*vy)/(ul*vl);
   // Match R35d's exact physical-water polygon normal at every vertex.
   // Switching to a previous-segment normal at a bend makes R40's wash
   // detach from the visible channel and leaves a sharp triangular seam.
   // The source tangent is already unit-length; no miter extrusion occurs.
   return tangent
  });
  const groups=[];
  for(let i=1;i<fallsChannel.length;i++){
   const a=fallsChannel[i-1],b=fallsChannel[i],
    ax=a[0],ay=a[1],bx=b[0],by=b[1],
    n0=normals[i-1],n1=normals[i],
    tx=bx-ax,ty=by-ay,len=Math.hypot(tx,ty)||1;
   // Never invent shore art on a large source road crossing.
   const midx=(ax+bx)*.5,midy=(ay+by)*.5;
   for(const side of [-1,1]){
    const off=fallsShoreHalfWidth,outer=off+fallsShoreDryReach,
     inner=off-fallsShoreWaterInset,
     dryX=midx+(n0.x+n1.x)*side*outer*.5,
     dryY=midy+(n0.y+n1.y)*side*outer*.5;
    if(footprint&&
       !["greenwood","greenwood_falls"].includes(
        footprint.regionAt(dryX,dryY)?.id))continue;
    const minx=Math.min(ax+side*n0.x*outer,bx+side*n1.x*outer,
      ax+side*n0.x*inner,bx+side*n1.x*inner),
     maxx=Math.max(ax+side*n0.x*outer,bx+side*n1.x*outer,
      ax+side*n0.x*inner,bx+side*n1.x*inner),
     miny=Math.min(ay+side*n0.y*outer,by+side*n1.y*outer,
      ay+side*n0.y*inner,by+side*n1.y*inner),
     maxy=Math.max(ay+side*n0.y*outer,by+side*n1.y*outer,
      ay+side*n0.y*inner,by+side*n1.y*inner);
    if(minx>bounds[2]+25||maxx<bounds[0]-25||
       miny>bounds[3]+25||maxy<bounds[1]-25)continue;
    groups.push({
     index:i,side,length:len,
     a:[ax,ay],b:[bx,by],n0,n1,
     dry:[dryX,dryY],
     inner,outer,waterRadius:off,
     nearPhysicalCrossing:!!geometry.nearRoad(
      dryX,dryY,e=>!!e.crossing,65)
    })
   }
  }
  return groups
 }
 function paintFallsShorelineTransition(ctx,bounds){
  if(!ctx?.createLinearGradient||!ctx?.beginPath)return 0;
  let painted=0;
  for(const q of fallsShoreBands(bounds)){
   const{a,b,n0,n1,side,inner,outer}=q;
   // The *true* physical decks and bridge approaches always remain
   // legible: never shade across a constructed crossing.
   // A long bank panel can cross a bridge even when its dry-bank
   // midpoint is clear. Check the complete source-aligned wash corridor
   // at five stations, on both edges and at the physical waterline.
   // Roads/decks remain painted afterward; never tint their approaches.
   // R40h: bridge clearance is local to each shoreline section. Skipping
   // an entire long source segment created a hard bare-bank rectangle at
   // crossings. Paint only safe sections and feather their ends.
   const crossing=e=>!!e.crossing;
   const sections=Math.max(8,Math.ceil(q.length/42));
   const station=t=>{
    const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,
     nx=n0.x+(n1.x-n0.x)*t,ny=n0.y+(n1.y-n0.y)*t;
    return {x,y,nx,ny}
   };
   const clear=Array.from({length:sections},(_,j)=>{
    // Sample section endpoints and center at all three wash depths.
    return [j/sections,(j+.5)/sections,(j+1)/sections].every(t=>{
     const s=station(t);
     return [inner,180,outer].every(d=>
      !geometry.nearRoad(s.x+s.nx*side*d,s.y+s.ny*side*d,crossing,65))
    })
   });
   // Follow the same interpolated bank normal as the actual painted
   // vertices. A segment-only perpendicular makes the pigment gradient
   // detach from the feathered bank at curved source joints.
   // Keep the pigment gradient in the exact interpolated normal frame
   // used by the bank polygon. Re-normalizing at bends shifts its color
   // stops outward even though the physical source-bank vertices do not.
   const normalAt=s=>({x:s.nx*side,y:s.ny*side});
   for(let j=0;j<sections;j++){
    if(!clear[j])continue;
    const s0=station(j/sections),s1=station((j+1)/sections),
     mid=station((j+.5)/sections),
     // World-anchored, low-amplitude outer watercolor contour; adjacent
     // sections share the exact same edge at their common station.
     // Never perturb the inner/physical water boundary or collisions.
     point=(s,d)=>{
      const ripple=d===outer?
       10*Math.sin(s.x*.0061+s.y*.0027)+
       5*Math.sin(s.y*.0113-s.x*.0049):0;
      return [s.x+s.nx*side*(d+ripple),
       s.y+s.ny*side*(d+ripple)]
     },
     ai=point(s0,inner),bi=point(s1,inner),
     bo=point(s1,outer),ao=point(s0,outer),
     m=.94+.06*Math.sin((mid.x+mid.y)*.00037),
     midNormal=normalAt(mid),
     p0=[mid.x+midNormal.x*inner,mid.y+midNormal.y*inner],
     p1=[mid.x+midNormal.x*outer,mid.y+midNormal.y*outer];
    const wash=ctx.createLinearGradient(...p0,...p1);
    wash.addColorStop(0,"rgba(37,96,111,0)");
    wash.addColorStop(.19,"rgba(59,122,124,"+(.23*m)+")");
    wash.addColorStop(.39,"rgba(82,133,121,"+(.44*m)+")");
    wash.addColorStop(.53,"rgba(105,146,119,"+(.49*m)+")");
    wash.addColorStop(.70,"rgba(72,114,91,"+(.25*m)+")");
    wash.addColorStop(1,"rgba(53,94,76,0)");
    ctx.save();ctx.beginPath();
    ctx.moveTo(...ai);ctx.lineTo(...bi);ctx.lineTo(...bo);
    ctx.lineTo(...ao);ctx.closePath();
    // Feather the *longitudinal* ends of sections adjacent to bridge
    // clearance gaps. A single 0.48 alpha per section left a visible
    // rectangular step against its fully painted neighbor. Slice only
    // the transition section into four tapered source-aligned ribbons;
    // the existing transverse watercolor gradient remains unchanged.
    const fadeIn=j>0&&!clear[j-1],fadeOut=j<sections-1&&!clear[j+1];
    if(fadeIn||fadeOut){
     ctx.restore();
     for(let h=0;h<4;h++){
      const t0=(j+h/4)/sections,t1=(j+(h+1)/4)/sections,
       u0=station(t0),u1=station(t1),
       pAi=point(u0,inner),pBi=point(u1,inner),
       pBo=point(u1,outer),pAo=point(u0,outer),
       along=(h+.5)/4,
       // Smoothstep gives a continuous pigment ramp at the gap edge.
       ease=v=>v*v*(3-2*v),
       opacity=Math.min(fadeIn?ease(along):1,fadeOut?ease(1-along):1);
      ctx.save();ctx.beginPath();ctx.moveTo(...pAi);
      ctx.lineTo(...pBi);ctx.lineTo(...pBo);ctx.lineTo(...pAo);
      ctx.closePath();ctx.globalAlpha=opacity;ctx.fillStyle=wash;
      ctx.fill();ctx.restore()
     }
    }else{
     ctx.fillStyle=wash;ctx.fill();ctx.restore()
    }
    painted++
   }
   // R40m: fine source-aligned riparian inkwork on safe dry banks.
   // Each mark is a short organic tuft, never a solid barrier or repeated
   // tile. Use the SAME crossing clearance and source normals as the wash.
   // Keep all strokes outside the 180-unit physical water radius.
   if(ctx.quadraticCurveTo&&q.length>75){
    const tufts=Math.min(7,Math.floor(q.length/85));
    for(let k=0;k<tufts;k++){
     const seed=hash(q.index*71+k*17,side*29,619),
      t=(k+.24+seed*.5)/tufts,
      st=station(t),norm=normalAt(st),
      depth=204+seed*58,
      px=st.x+norm.x*depth,py=st.y+norm.y*depth;
     // Keep foliage off the unpainted source-bank crossing gaps, even
     // when its root alone happens to be outside the bridge clearance.
     // A leaf spray has a wider footprint than its anchor point.
     const sectionIndex=Math.min(sections-1,Math.floor(t*sections));
     if(!clear[sectionIndex]||
        (sectionIndex>0&&!clear[sectionIndex-1])||
        (sectionIndex<sections-1&&!clear[sectionIndex+1]))continue;
     if(px<bounds[0]-18||px>bounds[2]+18||
        py<bounds[1]-18||py>bounds[3]+18||
        geometry.nearRoad(px,py,e=>!!e.crossing,92)||
        geometry.nearRoad(px,py,e=>!e.crossing,35))continue;
     if(footprint&&!['greenwood','greenwood_falls'].includes(
        footprint.regionAt(px,py)?.id))continue;
     // A single identical three-stem stamp read as mechanical grass.
     // Each native bank plant now has an asymmetric silhouette, with
     // staggered blades and a restrained translucent leaf on two stems.
     // These are tiny ground details, never foreground occluders.
     const tangent={x:-norm.y,y:norm.x},size=4+seed*7;
     ctx.save();ctx.lineCap='round';ctx.lineWidth=1.1;
     // R40r: root each frond in a translucent, irregular forest-floor
     // rosette. Five individually shaped leaf silhouettes provide depth
     // and a soft contact shadow without a square stamp or new obstacle.
     // All marks remain small, decorative, and in the verified dry-bank
     // corridor; their maximum radius is under 17 world units.
     ctx.beginPath();
     ctx.ellipse(px,py+2,size*1.05,size*.43,
      Math.atan2(tangent.y,tangent.x),0,TAU);
     ctx.fillStyle='rgba(31,61,49,.12)';ctx.fill();
     for(let groundLeaf=0;groundLeaf<5;groundLeaf++){
      const v=hash(q.index*131+k*47,groundLeaf+19,1049),
       angle=groundLeaf*TAU/5+(seed-.5)*.6,
       along=size*(.48+v*.50),
       lateral=size*(.17+v*.15),
       dx=Math.cos(angle),dy=Math.sin(angle),
       tipX=px+dx*along,tipY=py+dy*along,
       perpX=-dy*lateral,perpY=dx*lateral;
      ctx.beginPath();ctx.moveTo(px,py);
      ctx.quadraticCurveTo(px+perpX,py+perpY,tipX,tipY);
      ctx.quadraticCurveTo(px-perpX*.7,py-perpY*.7,px,py);
      ctx.fillStyle=groundLeaf%2?
       'rgba(120,146,94,.19)':'rgba(52,93,70,.22)';
      ctx.fill();
     }
     ctx.strokeStyle=seed>.55?'rgba(39,78,59,.28)':'rgba(175,184,126,.25)';
     for(let leaf=-1;leaf<=1;leaf++){
      const variation=hash(q.index*97+k*31,leaf+3,827),
       height=size*(.65+variation*.58),
       spread=leaf*size*(.27+variation*.20),
       ox=tangent.x*spread,oy=tangent.y*spread,
       tipX=px+ox+norm.x*height+tangent.x*leaf*height*.45,
       tipY=py+oy+norm.y*height+tangent.y*leaf*height*.45,
       bendX=px+ox+norm.x*height*.45+tangent.x*leaf*height*.22,
       bendY=py+oy+norm.y*height*.45+tangent.y*leaf*height*.22;
      ctx.beginPath();ctx.moveTo(px+ox,py+oy);
      ctx.quadraticCurveTo(bendX,bendY,tipX,tipY);ctx.stroke();
      if(leaf!==0){
       const width=height*(.13+variation*.06);
       ctx.beginPath();ctx.moveTo(tipX,tipY);
       ctx.quadraticCurveTo(tipX+tangent.x*width,tipY+tangent.y*width,
        bendX,bendY);
       ctx.quadraticCurveTo(tipX-tangent.x*width*.55,
        tipY-tangent.y*width*.55,tipX,tipY);
       ctx.fillStyle=seed>.55?'rgba(70,113,75,.18)':'rgba(149,170,109,.16)';
       ctx.fill();
      }
     }
     // Distinct low, lateral fern fronds add a layered woodland-bank
     // silhouette rather than more identical vertical grass stamps.
     // Each frond is painted with narrow tapered curved leaflets.
     if(seed>.36){
      const frondCount=seed>.72?3:2;
      for(let fr=0;fr<frondCount;fr++){
       const turn=hash(q.index*113+k*41,fr+11,937),
        angle=(fr-(frondCount-1)/2)*.67+(turn-.5)*.3,
        length=size*(1.25+turn*.85),
        ax=tangent.x*Math.cos(angle)+norm.x*Math.sin(angle),
        ay=tangent.y*Math.cos(angle)+norm.y*Math.sin(angle),
        ex=px+ax*length,ey=py+ay*length;
       ctx.beginPath();ctx.moveTo(px,py);
       ctx.quadraticCurveTo(px+ax*length*.56+norm.x*2,
        py+ay*length*.56+norm.y*2,ex,ey);
       ctx.strokeStyle='rgba(49,91,67,.24)';
       ctx.lineWidth=.85;ctx.stroke();
       for(let leaflet=1;leaflet<=3;leaflet++){
        const u=leaflet/4,baseX=px+ax*length*u,
         baseY=py+ay*length*u,
         breadth=length*(.20-u*.12);
        for(const direction of [-1,1]){
         const lx=baseX+(-ay)*direction*breadth+ax*breadth*.22,
          ly=baseY+ax*direction*breadth+ay*breadth*.22;
         ctx.beginPath();ctx.moveTo(baseX,baseY);
         ctx.quadraticCurveTo(lx+ax*breadth*.12,
          ly+ay*breadth*.12,lx,ly);
         ctx.strokeStyle=direction>0?
          'rgba(139,164,105,.26)':'rgba(55,111,74,.25)';
         ctx.lineWidth=1.7;ctx.stroke();
        }
       }
      }
     }
     ctx.restore();
    }
   }
   // Subtle broken current brush strokes remain on the WATER side
   // only, aligned to this same physical channel segment. They are
   // not stepping stones, fixed parallel rails or a fake shore.
   if(q.length>160&&ctx.quadraticCurveTo){
    const dx=b[0]-a[0],dy=b[1]-a[1],
     len=Math.hypot(dx,dy)||1,tx=dx/len,ty=dy/len;
    for(let k=0;k<Math.min(4,Math.floor(q.length/240));k++){
     const seed=hash(q.index*53+k,side*13,405),
      t=.19+(k+.32)*.69/Math.max(1,Math.min(4,Math.floor(q.length/240))),
      localNormal=normalAt(station(t)),
      x=a[0]+dx*t+localNormal.x*(112+seed*18),
      y=a[1]+dy*t+localNormal.y*(112+seed*18),
      streak=17+seed*25;
     if(x<bounds[0]-65||x>bounds[2]+65||
        y<bounds[1]-65||y>bounds[3]+65)continue;
     // A dry-bank midpoint can be clear while a long water segment
     // passes directly beneath a bridge. Keep the physical crossing
     // free of decorative current strokes, even on curved approaches.
     // The entire curved brush footprint, not only its midpoint, must
     // stay clear of the original bridge deck and its approaches.
     // Sampling both endpoints and the control point prevents the ends
     // of a long current stroke from bleeding underneath a crossing.
     const startX=x-tx*streak*.55,startY=y-ty*streak*.55,
      endX=x+tx*streak*.48,endY=y+ty*streak*.48,
      controlX=x+localNormal.x*6,controlY=y+localNormal.y*6;
     // A quadratic brush can bow between its endpoints and control
     // point. Check points ON the painted curve, not just its handles,
     // so a narrow bridge approach cannot slip between the samples.
     const curveTouchesCrossing=[0,.25,.5,.75,1].some(t=>{
      const u=1-t;
      const sx=u*u*startX+2*u*t*controlX+t*t*endX,
       sy=u*u*startY+2*u*t*controlY+t*t*endY;
      return geometry.nearRoad(sx,sy,e=>!!e.crossing,65);
     });
     if(curveTouchesCrossing)continue;
     ctx.save();ctx.beginPath();
     ctx.moveTo(x-tx*streak*.55,y-ty*streak*.55);
     ctx.quadraticCurveTo(x+localNormal.x*6,y+localNormal.y*6,
      x+tx*streak*.48,y+ty*streak*.48);
     ctx.strokeStyle="rgba(158,197,182,.14)";
     ctx.lineWidth=1.9;ctx.stroke();ctx.restore()
    }
   }
  }
  return painted
 }

 function drawBase(ctx,bounds){
  const cells=boundsCells(bounds);
  for(const c of cells){
   const cx=c.x+WORLD_CELL*.5,cy=c.y+WORLD_CELL*.5,material=waterAt(cx,cy);
   // The dry base passes under the authored river and lake silhouettes.
   const redrawShore=material==="river"&&frostbridge||material==="lake"&&lake;
   const fixedWater=redrawShore?null:material;
   const weather=fixedWater?null:climate?.sample(cx,cy);
   const renderMaterial=fixedWater||(climate?.groundMaterial(cx,cy,weather)??mixMaterial(cx,cy));
   if(!paintClimateGround(ctx,c,renderMaterial,weather)){
    stamp(ctx,renderMaterial,c.gx,c.gy,c.x,c.y);
    climateDetails(ctx,c,renderMaterial)
   }
  }
  // Native shore painters replace both legacy cell-edge washes in the full world.
  if(lake&&frostbridge)return;
  // Rock/ice/river/grass transition edges use the SAME world grid on either
  // side of streaming chunk boundaries; no per-chunk seed or white mattes.
  for(const c of cells){
   const m=materialAt(c.x+WORLD_CELL*.5,c.y+WORLD_CELL*.5);
   if(!(m==="lake"&&!lake||m==="river"&&!frostbridge))continue;
   // R34b: real physically sampled bankwork replaces square shore rims.
   if(footprint?.regionAt(c.x+WORLD_CELL*.5,c.y+WORLD_CELL*.5)?.id===
      "greenwood_falls")continue;
   ctx.fillStyle=m==="river"?"rgba(205,224,216,.65)":"rgba(160,201,206,.55)";
   const t=7;
   if(!["river","lake"].includes(materialAt(c.x-WORLD_CELL*.45,c.y+WORLD_CELL*.5)))
    ctx.fillRect(c.x,c.y+20,t,WORLD_CELL-35);
   if(!["river","lake"].includes(materialAt(c.x+WORLD_CELL*1.45,c.y+WORLD_CELL*.5)))
    ctx.fillRect(c.x+WORLD_CELL-t,c.y+6,t,WORLD_CELL-25);
   if(!["river","lake"].includes(materialAt(c.x+WORLD_CELL*.5,c.y-WORLD_CELL*.45)))
    ctx.fillRect(c.x+15,c.y,WORLD_CELL-27,t);
   if(!["river","lake"].includes(materialAt(c.x+WORLD_CELL*.5,c.y+WORLD_CELL*1.45)))
    ctx.fillRect(c.x+7,c.y+WORLD_CELL-t,WORLD_CELL-30,t)
  }
 }
 function drawSceneGround(ctx,bounds){
  if(!sceneGround)return;
  for(const {cell,left,top,width,height} of groundCompositions){
   if(hollowreach&&(cell===0||cell===3||cell===9))continue;
   if(woodland&&(cell===1||cell===2))continue;
   if(woodland?.mossmere&&cell===10)continue;
   if(left+width<bounds[0]||left>bounds[2]||top+height<bounds[1]||top>bounds[3])continue;
   // One painted arrangement per place. Its irregular alpha margin
   // blends into local ground and both chunks sample the same coordinates.
   ctx.save();ctx.globalAlpha=.88;
   const sourceX=(cell%SCENE_COLUMNS)*SCENE_WIDTH,sourceY=Math.floor(cell/SCENE_COLUMNS)*SCENE_HEIGHT;
   ctx.drawImage(sceneGround,sourceX,sourceY,SCENE_WIDTH,SCENE_HEIGHT,left,top,width,height);
   ctx.restore()
  }
 }
 function drawGameplayGround(ctx,bounds,layer="trail"){
  ctx.save();ctx.imageSmoothingEnabled=true;
  function draw(area,panel,cache){
   if(!panel||!groundIntersects(area.bounds,bounds))return;
   const {x,y,width,height,opacity=1,angle=0}=area;
   ctx.globalAlpha=opacity;
   const bed=area.study&&woodland?.floorPainting?.(area.study[0]);
   if(angle||bed){
    ctx.save();ctx.translate(x,y);if(angle)ctx.rotate(angle);
    if(bed){
     const [,dx,dy,scale]=area.study;
     drawGroundPainting(ctx,bed,-width*.5,-height*.5,width,height);
     ctx.globalAlpha=.19;
     drawGroundPainting(ctx,panel,-width*.5,-height*.5,width,height,cache);
     ctx.globalAlpha=.90;
     drawGroundPainting(ctx,panel,dx-width*scale*.5,dy-height*scale*.5,width*scale,height*scale,cache)
    }else drawGroundPainting(ctx,panel,-width*.5,-height*.5,width,height,cache);
    ctx.restore()
   }else drawGroundPainting(ctx,panel,x-width*.5,y-height*.5,width,height,cache)
  }
  if(layer==="trail")for(const area of detailAreas)draw(area,detailGround[area.cell],true);
  for(const sheet of regionalGround){
   if(sheet.layer!==layer||!groundIntersects(sheet.bounds,bounds))continue;
   for(const area of sheet.areas)draw(area,sheet.panels[area.cell],false)
  }
  ctx.restore()
 }
 function polygon(ctx,p){
  ctx.beginPath();for(let i=0;i<p.length;i++)i?ctx.lineTo(...p[i]):ctx.moveTo(...p[i]);ctx.closePath()
 }
 function inBounds(points,b,pad=0){
  return points.some(p=>p[0]>=b[0]-pad&&p[0]<=b[2]+pad&&p[1]>=b[1]-pad&&p[1]<=b[3]+pad)
  ||(Math.min(...points.map(p=>p[0]))<b[2]+pad&&Math.max(...points.map(p=>p[0]))>b[0]-pad&&
     Math.min(...points.map(p=>p[1]))<b[3]+pad&&Math.max(...points.map(p=>p[1]))>b[1]-pad)
 }
 function drawSurfaces(ctx,bounds){
  const remap={"packed-snow":"snow","stone-snow":"frost","pale-stone":"stone",
   "stone-road":"road","violet-stone":"arcane","moss-stone":"moss","island-grass":"grass"};
  for(const s of surfaces){
   // The dedicated paintings replace the old hard polygon stamp on these
   // terraces. Elevation, collision and the stair art still use the source.
   if(sceneGround&&PAINTED_TERRACES.has(s.id)||hollowreach&&s.id==="hollowreach_square"||
      woodland&&s.id==="falls_overlook_terrace"||woodland?.mossmere&&s.id==="island_dry_ground")continue;
   if(!inBounds(s.polygon,bounds))continue;
   ctx.save();polygon(ctx,s.polygon);ctx.clip();
   const cells=boundsCells([
    Math.max(bounds[0],Math.min(...s.polygon.map(p=>p[0]))),
    Math.max(bounds[1],Math.min(...s.polygon.map(p=>p[1]))),
    Math.min(bounds[2],Math.max(...s.polygon.map(p=>p[0]))),
    Math.min(bounds[3],Math.max(...s.polygon.map(p=>p[1])))
   ]);
   for(const c of cells){
    let surface=remap[s.material]||"stone";
    if(climate&&(s.material==="packed-snow"||s.material==="stone-snow")){
     const snow=climate.sample(c.x+WORLD_CELL*.5,c.y+WORLD_CELL*.5).snow;
     if(s.material==="packed-snow"&&snow<.46)surface=snow>.20?"thaw":"moss";
     if(s.material==="stone-snow"&&snow<.35)surface="stone";
    }
    stamp(ctx,surface,c.gx,c.gy,c.x,c.y);
    climateDetails(ctx,c,surface)
   }
   ctx.restore();
  }
 }
 function path(ctx,path){
  ctx.beginPath();path.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p))
 }
 function stripe(ctx,x,y,dx,dy,size,color){
  const nx=-dy,ny=dx;
  ctx.beginPath();ctx.moveTo(x-nx*size,y-ny*size);ctx.lineTo(x+nx*size,y+ny*size);
  ctx.strokeStyle=color;ctx.lineWidth=10;ctx.stroke()
 }
 function drawRoads(ctx,bounds){
  for(const e of roads){
   if(!inBounds(e.path,bounds,300))continue;
   const timber=!!e.crossing&&e.kind!=="ford"&&e.kind!=="causeway",
    stairs=e.kind==="stairs"||e.slope==="stairs",stone=e.kind==="causeway"||e.kind==="ford";
   const mid=timber?"#967d65":stone?"#aba99d":stairs?"#a5a8a2":
     e.kind.includes("road")?"#a7a08b":"#959886";
   path(ctx,e.path);ctx.lineCap="round";ctx.lineJoin="round";
   ctx.strokeStyle=timber?"#3c3a42":"#545967";ctx.lineWidth=e.halfWidth*2+22;ctx.stroke();
   ctx.strokeStyle=mid;ctx.lineWidth=e.halfWidth*2-12;ctx.stroke();
   // Overlay individually authored plank/tread/stone motifs aligned to
   // the physical travel direction; identical deck width to the collider.
   for(const [a,b,,len] of e.parts){
    const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len;
    if(!Number.isFinite(dx))continue;
    const spacing=timber?32:stairs?45:stone?54:105;
    for(let k=spacing*.5;k<len;k+=spacing){
     const x=a[0]+dx*k,y=a[1]+dy*k;
     if(x<bounds[0]-150||x>bounds[2]+150||y<bounds[1]-150||y>bounds[3]+150)continue;
     if(timber||stairs||stone){
      stripe(ctx,x,y,dx,dy,e.halfWidth*.82,
       timber?"#594b47":stairs?"#6e7380":k%2?"#8a8e89":"#b4b4a7");
      const h=hash(Math.floor(x/12),Math.floor(y/12),4);
      ctx.fillStyle=timber?"#d3b18b":stairs?"#ced3ce":"#ded3b3";
      ctx.fillRect(Math.round(x-4-h*8),Math.round(y-2),9,4)
     }else{
      const seed=hash(Math.floor(x/35),Math.floor(y/35),13);
      ctx.fillStyle=seed>.5?"rgba(235,231,207,.65)":"rgba(55,62,65,.32)";
      ctx.fillRect(Math.round(x-7+seed*7),Math.round(y-5),12,4)
     }
    }
   }
   if(timber){
    // Two raised wood edges read as rail deck, NOT a path over water.
    for(let sign of [-1,1]){
     const rail=e.path.map((p,i)=>{
      const other=e.path[Math.min(e.path.length-1,i+1)],prev=e.path[Math.max(0,i-1)];
      const dx=other[0]-prev[0],dy=other[1]-prev[1],d=Math.hypot(dx,dy)||1;
      return[p[0]-dy/d*sign*e.halfWidth*.92,p[1]+dx/d*sign*e.halfWidth*.92]
     });
     path(ctx,rail);ctx.strokeStyle="#3c3940";ctx.lineWidth=15;ctx.stroke();
     path(ctx,rail);ctx.strokeStyle="#d0af8a";ctx.lineWidth=6;ctx.stroke()
    }
   }
  }
 }
 function oval(ctx,x,y,w,h,color){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);ctx.beginPath();ctx.arc(0,0,1,0,TAU);
  ctx.fillStyle=color;ctx.fill();ctx.restore()
 }
 function tree(ctx,s){
  const x=s.cx,y=s.cy,r=s.radius,pine=s.material==="pine-trunk";
  oval(ctx,x+24,y+18,r*1.16,r*.4,"rgba(22,38,52,.36)");
  // Explicit ground root halo lines up with the actor's physical blocker.
  oval(ctx,x,y,r,r*.44,pine?"#475f65":"#4a6658");
  ctx.fillStyle="#584b48";ctx.fillRect(Math.round(x-r*.18),Math.round(y-r*.9),r*.36,r*.85);
  const levels=pine?5:4;
  for(let j=0;j<levels;j++){
   const width=r*(pine?1.25-j*.11:1.1-j*.06),
    cy=y-r*(pine?1.25:1.0)+j*r*(pine?.15:.18);
   oval(ctx,x-9+j*3,cy,width,r*(pine?.46:.47),pine?j%2?"#314d57":"#3b5960":j%2?"#47674e":"#527357");
   oval(ctx,x-18+j*2,cy-r*.1,width*.69,r*.31,pine?"#638084":"#779365");
   if(pine)for(let k=0;k<4;k++){
    const lx=x-width*.56+k*width*.35,ly=cy-r*.16+(k%2)*r*.17;
    ctx.fillStyle=j<2?"#c1d1d5":"#8ca1a1";
    ctx.fillRect(Math.round(lx),Math.round(ly),Math.ceil(r*.21),Math.ceil(r*.06))
   }else for(let k=0;k<4;k++){
    const lx=x-width*.6+k*width*.34;
    ctx.fillStyle=k%2?"#8fa77b":"#a0b087";
    ctx.fillRect(Math.round(lx),Math.round(cy-r*.22+(k%2)*r*.15),Math.ceil(r*.16),Math.ceil(r*.08))
   }
  }
 }
 function paintNativeCliffs(ctx,bounds){
  // The weathered toes join the ground beneath the original roots and roads.
  for(const cliff of nativeCliffs.values()){
   if(!cliff.image||!groundIntersects(bounds,cliff.bounds))continue;
   const [left,top]=cliff.bounds;
   ctx.save();ctx.imageSmoothingEnabled=true;
   ctx.drawImage(cliff.image,left,top,cliff.worldWidth,cliff.worldHeight);
   ctx.restore()
  }
 }
 function paintCliffFace(ctx,solid){
  if(nativeCliffs.get(solid.id)?.image)return true;
  const cell=cliffTypes[solid.id];
  if(!cliffAtlas||cell===undefined||solid.polygon?.length!==4||typeof ctx.transform!=="function")return false;
  const pts=solid.polygon;
  const along=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const sx=cell%2*CLIFF_TILE,sy=Math.floor(cell/2)*CLIFF_TILE;
  const bandSize=16;
  function paintTriangle(points,origin,across,down,sourceY){
   // Extend the two mesh triangles just enough to cover the diagonal's
   // antialiased edge. The enclosing wall clip still owns the silhouette.
   const center=[(points[0][0]+points[1][0]+points[2][0])/3,(points[0][1]+points[1][1]+points[2][1])/3];
   ctx.save();
   polygon(ctx,points.map(([x,y])=>[x+(x-center[0])*.018,y+(y-center[1])*.018]));
   ctx.clip();
   ctx.transform(...across,...down,...origin);
   ctx.drawImage(cliffAtlas,sx,sourceY,CLIFF_TILE,bandSize,-.012,-.012,1.024,1.024);
   ctx.restore()
  }
  // Map the lip and face of each texture from the original top edge to
  // the actual foot of the cliff. The final clip is the physical wall.
  ctx.save();
  polygon(ctx,pts);ctx.fillStyle=cell===2?"#433740":"#444956";ctx.fill();ctx.clip();
  ctx.imageSmoothingEnabled=false;
  for(let start=0;start<CLIFF_TILE;start+=bandSize){
   const top=start/CLIFF_TILE,bottom=(start+bandSize)/CLIFF_TILE;
   const a=along(pts[0],pts[3],top),b=along(pts[1],pts[2],top);
   const c=along(pts[0],pts[3],bottom),d=along(pts[1],pts[2],bottom);
   paintTriangle([a,b,c],a,[b[0]-a[0],b[1]-a[1]],[c[0]-a[0],c[1]-a[1]],sy+start);
   paintTriangle([b,c,d],[b[0]+c[0]-d[0],b[1]+c[1]-d[1]],
    [d[0]-c[0],d[1]-c[1]],[d[0]-b[0],d[1]-b[1]],sy+start)
  }
  ctx.restore();
  if(window.VeilwardIllustration?.habitatReady){
   const count=Math.max(2,Math.ceil(Math.hypot(pts[2][0]-pts[3][0],pts[2][1]-pts[3][1])/172));
   const kind=cell===0||cell===3?"snowbank":"scree";
   for(let i=0;i<count;i++){
    const salt=hash(cell*321,i,457);
    if(salt<.18)continue;
    const [x,baseY]=along(pts[3],pts[2],(i+.5)/count),y=baseY+40+salt*26;
    const width=57+salt*79;
    if(geometry.waterAt(x,y,width*.36)||geometry.obstacle(x,y,width*.16)||
       geometry.nearRoad(x,y,undefined,width*.55)||!footprint?.onLand(x,y))continue;
    window.VeilwardIllustration.stampHabitat(ctx,kind,x,y,width,i%2===0)
   }
  }
  return true
 }
 function drawProps(ctx,bounds){
  const byY=solids.slice().sort((a,b)=>(a.cy??a.a?.[1]??a.polygon?.[0]?.[1]??0)-(b.cy??b.a?.[1]??b.polygon?.[0]?.[1]??0));
  for(const s of byY){
   if(footprint&&s.id==="joren_building")continue; // painted by dedicated full-size cottage architecture from same collision polygon
   if(raster?.handlesWinterSolid?.(s))continue; // drawn in feet-Y winter scene pass
   const pts=s.polygon||(s.shape==="segment"?[s.a,s.b]:[[s.cx,s.cy]]);
   if(!inBounds(pts,bounds,600))continue;
   const x=s.cx,y=s.cy,r=s.radius;
   if(raster?.drawStatic(ctx,s)||raster?.paintLandmarkSolid?.(ctx,s,bounds))continue;
   if(s.material==="cliff-face"&&paintCliffFace(ctx,s))continue;
   if(s.material==="cliff-face"&&raster?.drawCliff(ctx,s))continue;
   if(s.material==="cliff-face"&&setpieces?.drawCliff(ctx,s))continue;
   if(s.material==="tree-trunk"||s.material==="pine-trunk"){
    if(illustration?.drawStatic(ctx,s))continue;
    tree(ctx,s);continue
   }
   if(s.shape==="circle"){
    oval(ctx,x+12,y+12,r*1.1,r*.43,"rgba(29,39,54,.36)");
    const c=s.material==="lantern-post"?"#655346":s.material==="ruin-column"?"#6f6879":"#73757d";
    ctx.fillStyle=c;ctx.fillRect(x-r*.8,y-r*.7,r*1.6,r*1.25);
    ctx.fillStyle="#c2bfc6";ctx.fillRect(x-r*.75,y-r*.7,r*1.4,Math.max(5,r*.24));
    if(s.material==="lantern-post"){
     ctx.fillStyle="#e6bd75";ctx.fillRect(x-r*.58,y-r*1.45,r*1.18,r*.66);
     ctx.fillStyle="#fae7b0";ctx.fillRect(x-r*.18,y-r*1.37,r*.36,r*.4);
     oval(ctx,x,y-r*1.2,r*1.25,r*.9,"rgba(247,190,113,.14)")
    }
    continue
   }
   if(s.shape==="segment"){
    ctx.beginPath();ctx.moveTo(...s.a);ctx.lineTo(...s.b);
    ctx.lineWidth=s.radius*2+6;ctx.strokeStyle="#3b4049";ctx.stroke();
    ctx.lineWidth=s.radius*1.45;ctx.strokeStyle=s.material==="railing"?"#967f6a":"#75695c";ctx.stroke();
    const dist=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]),count=Math.ceil(dist/130);
    for(let i=0;i<=count;i++){
     const t=i/count,x=s.a[0]+(s.b[0]-s.a[0])*t,y=s.a[1]+(s.b[1]-s.a[1])*t;
     ctx.fillStyle="#3e3c43";ctx.fillRect(x-13,y-35,26,45);
     ctx.fillStyle="#bca68b";ctx.fillRect(x-10,y-37,20,9)
    }
    continue
   }
   const p=s.polygon;
   polygon(ctx,p);
   ctx.fillStyle=s.material==="cliff-face"?"#45485a":s.material==="timber-wall"?"#675747":"#777487";ctx.fill();
   ctx.strokeStyle=s.material==="cliff-face"?"#34384b":"#49495a";ctx.lineWidth=18;ctx.stroke();
   const xs=p.map(pt=>pt[0]),ys=p.map(pt=>pt[1]),left=Math.min(...xs),top=Math.min(...ys);
   const ww=Math.max(...xs)-left,hh=Math.max(...ys)-top;
   if(s.material==="cliff-face"){
    // R40u: non-repeating, source-polygon-clipped mineral folds.
    // Their deterministic widths, lean and highlights vary by cliff, while
    // the physical cliff outline and all collision geometry stay unchanged.
    ctx.save();polygon(ctx,p);ctx.clip();
    const salt=Math.floor(left*.13+top*.07);
    const bend=(cx,cy,x,y)=>{
     if(typeof ctx.quadraticCurveTo==="function")ctx.quadraticCurveTo(cx,cy,x,y);
     else ctx.lineTo(x,y); // synthetic Canvas QA contexts only
    };
    // R40w: different cliff silhouettes must not all resolve to five
    // evenly spaced stone columns. Vary the fold count and distribute
    // centers within the existing source polygon, with asymmetric gaps.
    const foldCount=3+Math.floor(hash(salt,Math.floor(hh),843)*5);
    for(let j=0;j<foldCount;j++){
     const shift=(hash(j,salt,831)-.5)*ww*.11;
     const px=left+ww*((j+.5)/foldCount)+shift;
     const spread=ww*(.055+hash(salt,j,833)*.057);
     const crest=top+hh*(.075+hash(j,salt,835)*.12);
     const foot=top+hh*(.64+hash(salt,j,837)*.27);
     const lean=(hash(j,salt,839)-.5)*ww*.095;
     ctx.beginPath();
     ctx.moveTo(px-spread,crest+hh*.04);
     bend(px+lean*.5,crest-hh*.08,px+spread*.84,crest+hh*.015);
     ctx.lineTo(px+lean+spread*.52,foot-hh*.065);
     bend(px+lean,foot+hh*.045,px+lean-spread*.53,foot);
     ctx.closePath();
     const tone=hash(j,salt,845);
     ctx.fillStyle=tone<.34?"rgba(169,171,164,.40)":tone<.67?
      "rgba(86,104,105,.46)":"rgba(121,132,125,.38)";
     ctx.fill();
     ctx.beginPath();ctx.moveTo(px-spread*.51,crest+hh*.09);
     bend(px+lean*.3-spread*.6,top+hh*.42,px+lean-spread*.22,foot-hh*.12);
     ctx.strokeStyle="rgba(36,54,58,.28)";
     ctx.lineWidth=Math.max(2,ww*.005+hash(salt,j,841)*ww*.005);
     ctx.stroke();
    }
    // R40x: source-clipped, broken shale shelves and moss-lit ledges.
    // Unlike repeated columns, these follow the original polygon's upper
    // silhouette; their staggered short arcs never become new geometry.
    if(footprint?.regionAt?.(left+ww*.5,top+hh*.5)?.id==="greenwood_falls"){
     const ledges=8+Math.floor(hash(salt,47,851)*5);
     for(let k=0;k<ledges;k++){
      const t=(k+.35+hash(salt,k,853)*.3)/ledges;
      const sx=left+ww*t, sy=top+hh*(.14+hash(k,salt,855)*.66);
      const reach=ww*(.035+hash(salt,k,857)*.065);
      const drop=hh*(.012+hash(k,salt,859)*.028);
      ctx.beginPath();ctx.moveTo(sx-reach*.7,sy+drop);
      bend(sx-reach*.16,sy-drop*1.4,sx+reach*.28,sy-drop*.5);
      bend(sx+reach*.65,sy+drop*.15,sx+reach,sy+drop*.7);
      ctx.strokeStyle=k%3===0?"rgba(159,173,137,.42)":"rgba(29,48,52,.32)";
      ctx.lineWidth=Math.max(2,Math.min(10,hh*.012));
      ctx.lineCap="round";ctx.stroke();
      // Moss is a sparse broken edge, not a flat stripe.
      if(k%3===0){
       ctx.beginPath();ctx.moveTo(sx-reach*.36,sy-drop*.2);
       bend(sx,sy-drop*2.2,sx+reach*.26,sy-drop*.55);
       ctx.strokeStyle="rgba(114,148,109,.44)";
       ctx.lineWidth=Math.max(2,Math.min(7,hh*.009));ctx.stroke();
      }
     }
    }
    ctx.restore();
   }else{
    ctx.fillStyle="#c1bbb4";
    ctx.fillRect(left+9,top+4,Math.max(15,ww*.78),Math.max(6,hh*.1));
   }
  }
 }
 function* paintChunkSteps(ctx,bounds,resolution){
  const worldSize=bounds[2]-bounds[0];
  ctx.save();
  try{
   ctx.imageSmoothingEnabled=false;
   ctx.scale(resolution/worldSize,resolution/worldSize);
   ctx.translate(-bounds[0],-bounds[1]);
   drawBase(ctx,bounds);
   yield* paintMixedGround(ctx,bounds,resolution,hollowreachFloor);
   yield* paintMixedGround(ctx,bounds,resolution,coldpineFloor);
   yield* paintMixedGround(ctx,bounds,resolution,thawlineFloor);
   yield* paintMixedGround(ctx,bounds,resolution,northwatchFloor);
   yield* paintMixedGround(ctx,bounds,resolution,ravineFloor);
   yield* paintMixedGround(ctx,bounds,resolution,crownFloor);
   drawGameplayGround(ctx,bounds,"worldscar-apron");
   footprint?.draws(ctx,bounds,()=>drawGameplayGround(ctx,bounds,"worldscar-rim"));
   drawSurfaces(ctx,bounds);
   yield;
   drawSceneGround(ctx,bounds);
   hollowreach?.paintGround(ctx,bounds);
   woodland?.paintGround(ctx,bounds,drawGroundPainting);
   drawGameplayGround(ctx,bounds,"falls-bank");
   drawGameplayGround(ctx,bounds);
   yield* paintMossmereOuterBank(ctx,bounds,resolution);
   if(fallsAscent&&groundIntersects(fallsAscent.bounds,bounds))drawGameplayGround(ctx,bounds,"falls-ascent");
   woodland?.paintOverlook?.(ctx,bounds);
   paintNativeCliffs(ctx,bounds);
   // R35d: exact-world continuous native river beneath physical paths.
   paintFallsWaterChannel(ctx,bounds);
   paintFallsRapids(ctx,bounds);
   paintMossmere(ctx,bounds);
   yield* paintMossmereOuterBank(ctx,bounds,resolution,true);
   paintMossmerePads(ctx,bounds);
   paintRavine(ctx,bounds);
   yield;
   if(illustration)illustration.drawGround(ctx,bounds,!!regionAtlas);
   // R40: overlay the native water/dry-bank contact AFTER forest floor,
   // BEFORE source road/deck drawing. No physical geometry is touched.
   paintFallsShorelineTransition(ctx,bounds);
   paintCrossingMargins(ctx,bounds,frostMarks,["173,200,213","151,181,199","130,166,185"]);
   paintCrossingMargins(ctx,bounds,northwatchMarks,["160,189,205","135,174,194","133,167,190"]);
   paintCrossingMargins(ctx,bounds,fallsMarks,["55,75,66","68,91,74","65,93,85"]);
   paintCrossingMargins(ctx,bounds,stonefordMarks,["77,86,66","91,102,80","69,81,67"]);
   paintShoreArtwork(ctx,bounds);
   hollowreach?.paintFrostbridgeShore?.(ctx,bounds);
   hollowreach?.paintVerges(ctx,bounds);
   woodland?.paintVerges(ctx,bounds,!!mossmereFloor.source.image,illustration?.forestLight);
   drawGameplayGround(ctx,bounds,"village-court");
   if(raster)raster.drawVillageGround(ctx,bounds,setpieces?.objects||[]);
   if(routeArt)routeArt.draw(ctx,bounds);else drawRoads(ctx,bounds);
   // Actual boots have walked the original snowy roads; never stamp false paths.
   if(!routeArt?.naturalTreads&&raster?.drawWinterFootpaths)raster.drawWinterFootpaths(ctx,bounds);
   yield;
   if(illustration?.drawForestLight)yield* illustration.drawForestLight(ctx,bounds);
   if(illustration)illustration.drawFeatures(ctx,bounds,!!raster?.drawWinterScene);
   else if(footprint)footprint.drawScenery(ctx,bounds);
   if(setpieces)setpieces.draw(ctx,bounds,o=>!!raster?.handlesSetpiece(o));
   drawProps(ctx,bounds);
   // Original illustrated elements share physical Y order, no longer a pile
   // of "all trees / all cottages / all lanterns" painted over each other.
   if(raster?.drawWinterScene)raster.drawWinterScene(ctx,bounds,setpieces?.objects||[]);
   else if(raster)raster.drawSetpieces(ctx,bounds,setpieces?.objects||[]);
   if(raster)raster.drawVillageAtmosphere(ctx,bounds,setpieces?.objects||[]);
  }finally{ctx.restore()}
 }
 function paintChunk(ctx,bounds,resolution){
  const passes=paintChunkSteps(ctx,bounds,resolution);
  while(!passes.next().done){}
 }
 function paintForeground(ctx,player,masked=false){
  if(illustration)illustration.drawForeground(ctx,player);
  else if(footprint)footprint.drawForeground(ctx,player);
  // House roofs with physically nearer footpoints must cover actors BEHIND
  // them; cached chunks are otherwise always underneath the actor sprite.
  if(raster?.drawArchitectureForeground)
   raster.drawArchitectureForeground(ctx,player,setpieces?.objects||[],masked);
  // Low, genuine stone retaining walls only occlude the Wanderer when a
  // source wall panel is physically in front of the character's boots.
  if(raster?.drawRetainingWallForeground)
   raster.drawRetainingWallForeground(ctx,player);
  routeArt?.drawFrostbridgeForeground?.(ctx,player);
  routeArt?.drawMossmereForeground?.(ctx,player);
  raster?.drawLandmarkRailForeground?.(ctx,player);
  if(ctx.dynamicGreenwoodLive&&["greenwood","greenwood_falls"].includes(
   footprint?.regionAt(player.x,player.y)?.id))return;
  // Painter's order: only trees physically *in front* of the player's boots
  // gain a translucent crown overlap. Roots and shadows remain on terrain.
  for(const s of solids){
   if(!["tree-trunk","pine-trunk"].includes(s.material)||s.cy<=player.y||raster?.covers(s.cx,s.cy))continue;
   if(Math.abs(s.cx-player.x)>s.radius*1.15||s.cy-player.y>s.radius*1.45)continue;
   ctx.save();ctx.globalAlpha=.37;
   oval(ctx,s.cx,s.cy-s.radius*.85,s.radius*.88,s.radius*.54,
    s.material==="pine-trunk"?"#3d5961":"#496e56");
   ctx.restore()
  }
 }
 function diagnostics(){
  const resident=regionalGround.filter(sheet=>sheet.panels.some(Boolean));
  const cliffs=[...nativeCliffs].filter(([,cliff])=>cliff.image);
  const residentPanels=resident.flatMap(sheet=>sheet.panels.filter(Boolean));
  const residentImages=new Set(residentPanels.map(panel=>panel.image));
  const regionalDecodedBytes=[...residentImages].reduce((sum,image)=>
   sum+(image.naturalWidth??image.width)*(image.naturalHeight??image.height)*4,0);
  return{version:VERSION,atlasWidth:atlas.width,atlasHeight:atlas.height,
  materials:MATERIALS.length,variants:VARIANTS,sourceTilePixels:TILE,worldCellSize:WORLD_CELL,
  gameplayGround:detailAreas.filter(({cell})=>detailGround[cell])
   .map(({width,height})=>({width,height,sourceWidth:DETAIL_WIDTH,sourceHeight:DETAIL_HEIGHT})),
  regionalGround:regionalGround.flatMap(({areas,sourceSize:[sourceWidth,sourceHeight]=[DETAIL_WIDTH,DETAIL_HEIGHT]})=>
   areas.map(({width,height})=>({width,height,sourceWidth,sourceHeight}))),
  nativeCliffs:cliffs.map(([id,cliff])=>({id,worker:typeof ImageBitmap==="function"&&cliff.image instanceof ImageBitmap})),
  residentGroundSheets:resident.length,residentGroundSources:resident.map(sheet=>sheet.url),
  workerGroundSheets:typeof ImageBitmap==="function"?resident.filter(sheet=>sheet.panels.some(panel=>panel?.image instanceof ImageBitmap)).length:0,
  regionalPanelCount:residentPanels.length,regionalDecodedBytes,
  groundBitmapCount:groundBitmaps.size,groundBitmapLimit:MAX_GROUND_BITMAPS,
  biomeCount:Object.keys(biomeMaterial).length,
  continuousFallsWaterR35d:true,fallsPhysicalShoreFeatherR40:true,sourceFallsRapids:!!fallsRapids,paintedFallsBanks:paintedFallsBanks.length,paintedStonefordBanks:paintedStonefordBanks.length,
  hollowreachLandscape:!!hollowreach,hollowreachVergeCount:hollowreach?.vergeCount||0,
  hollowreachShoreCount:hollowreach?.shoreCount||0,
  woodlandJourney:!!woodland,woodlandRouteFloor:!!woodland?.routeFloorReady,woodlandFallsDeck:!!woodland?.fallsDeckReady,
  mossmereWestDeck:!!woodland?.mossmereWestDeckReady,mossmereWestRail:!!woodland?.mossmereRailReady,
  mossmereWestShore:woodland?.mossmere?.westShorePieces||0,mossmereSouthShore:woodland?.mossmere?.southShorePieces||0,
  mossmereEastDeck:!!woodland?.mossmereEastDeckReady,mossmereEastShore:woodland?.mossmere?.eastShorePieces||0,
  woodlandRouteGround:woodland?.routeFloorPlacements??[],
  woodlandVerges:woodland?.vergeCount||0,woodlandShelves:woodland?.shelfCount||0,
  mossmereReeds:woodland?.mossmere?.reedCount||0,mossmerePads:woodland?.mossmere?.padCount||0,
  fallsShoreCollisionUntouchedR40:true,landmass:footprint?.stats()??null,climateEnabled:!!climate,routeNetworkEnabled:!!routeArt,illustrationEnabled:!!illustration,setpiecesEnabled:!!setpieces,rasterPilot:!!raster,usesAuthoritativeSolids:true}}
 return{version:VERSION,atlas,materials:MATERIALS,climate,routeArt,illustration,setpieces,raster,paintChunk,paintChunkSteps,paintForeground,prepareGround,
  materialAt,waterAt,sameSourceCell,atlasRect,boundsCells,paintFallsWaterChannel,
  paintFallsShorelineTransition,fallsShoreBands,diagnostics}
}
window.VeilwardTerrainArt={version:VERSION,create,loadRegionalGround,loadSceneGround,loadDetailGround,loadShoreScenery,loadWaterMaterials,loadCliffScenery,loadFallsRapids,
 get sceneGroundReady(){return !!sceneGround},
 get cliffSceneryReady(){return !!cliffAtlas},
 get waterMaterialsReady(){return !!waterPlates},get shoreSceneryReady(){return !!shoreAtlas},
 get regionalGroundReady(){return !!regionAtlas},get closeBaseGroundReady(){return !!closeGround.forest},get heatherwoodMeadowFloorReady(){return !!NATIVE_FLOORS.heatherwood.image},get coldpineOpenGroundReady(){return !!NATIVE_FLOORS.coldpine.image},
 get closeWetlandGroundReady(){return !!closeGround.wetland},get mossmereOuterBankReady(){return !!NATIVE_FLOORS.mossmere.image},get hollowreachOpenSnowReady(){return !!NATIVE_FLOORS.hollowreach.image},get thawlineOpenGroundReady(){return !!NATIVE_FLOORS.thawline.image},get northwatchOpenGroundReady(){return !!NATIVE_FLOORS.northwatch.image},get ravineOpenGroundReady(){return !!NATIVE_FLOORS.smugglers.image},get crownOpenGroundReady(){return !!NATIVE_FLOORS.old_crown.image},get closeScreeGroundReady(){return !!closeGround.scree},
 get closeWinterGroundReady(){return !!closeGround.snow},get closeHighlandGroundReady(){return !!closeGround.highland},
 makeGreenwoodFloorPlates,palettes:PALETTES,materials:MATERIALS,
 sourceTileSize:TILE,variants:VARIANTS,worldTileSpan:WORLD_CELL};
})();
