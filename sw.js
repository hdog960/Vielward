/* VEILWARD 1.3.36 R34 — Greenwood seamless grounded material and canopy; original art protected.
   Use network-first for HTML/scripts, and preserve offline assets. */
const BUILD="1.3.36";
const CACHE="veilward-r171-mossmere-southwest-hollowreach-v1336-greenwood-escarpment-r35-r35b-r35c-r35d-r36-overlook-r36b-r37-gorge-r38-frame-r39-native-bedrock-r39c-r40-physical-shore-wash-r41-r42-bend-r40c-r40e-brush-footprint-r40f-bank-crossing-r40i-bank-normal-r40k-visibility-r40l-riparian-r40m-r40n-r40o-r40p-r40r-r40s-r40w-r40x-r40y-r40z-r40aa-r40ab-r40ad-r40ah-r40ai-r40aj-r40ak-r40am-r40ao-r40ap-r41-native-bank-r58-grove-r59-stair-r60-overlook-r61-floorclip-r62-ground-layers-r63-gorge-bank-r70-woodland-skyline-r69-layered-riverbank-r67-pixel-canopies-r66-original-bedrock-r65-gallery-drycell-r64-gallery";
const FILES=[
 "./","./index.html","./terrain-image-worker.js?v=1","./combat.js?v=2","./quest.js?v=1","./world_geometry.js?v=1&r84=river-bank&r101=water-span&r123=local-bounds","./world_climate.js?v=4&r169=water-bank-bounds","./world_footprint.js?v=5&rev=31c&overlook=36&forest=38","./world_setpieces.js?v=3&r84=winter-scenes&r85=landmarks&r88=habitat","./world_architecture_atlas.js?v=1","./world_raster_pilot.js?v=28&r84=winter-scenes&r85=landmarks&cave=clear-trail&r88=habitat&r90=obelisks&r91=workshop&r92=cliffs&r100=court&r102=waterfall&r105=forecourts&r108=winter-journey&r109=river-banks&r110=bridge-landings&r111=east-lane&r114=landmark-sprites&r116=mossmere-sanctuary&r117=trading-camp&r150=east-ridge-cairn&r151=east-ridge-cairns&r152=high-pass-rocks&r154=ravine-bridge-lamps&r160=falls-reeds","./assets/hollowreach_pilot_sprites_v1.png?v=1","./assets/hollowreach_bridge_stairs_lamp_v2.png?v=1","./assets/hollowreach_ground_painted_v2.webp?v=1","./assets/hollowreach_neighborhood_r6.png?v=1","./assets/hollowreach_environment_r15.webp?v=1","./world_greenwood_art.js?v=12&rev=34&falls=34b&landform=35&soft=35b&blend=35c&overlook=36&shape=36b&gorge=37&frame=38&rock=39c&bank=40&light=40aa&bough=40ad&link=40al&r40am=1&verge=40ao&root=40ap&bankart=41&grove=58&stair=59&overlookfix=60&floorclip=61&r62=1&r63=1&r68=bankstudies&r69=layeredbank&r72=paintedescapement&r71=forestseam&r70=woodlandskyline&r67=canopy&r66=1&r65=1&r64=gallery&r73=1&r74=originalcrowns&r75=connectedgorge&r76=sourceclearedgallery&r77=connectedbankmural&r78=overlookcomposition&r79=forest-escarpment&r80=rooted-gorge&r82=lowerbank&r83=forest-mask&r84=woodland-scenes&r99=overlook&r103=ecology&r112=woodland-journey&r120=dry-mask&r160=falls-rooted-rock&r167=south-greenwood-trees","./assets/greenwood_oak_r18.avif?v=1","./assets/greenwood_pine_r18.avif?v=1","./assets/greenwood_ferns_r18.avif?v=1","./assets/greenwood_rock_r18.avif?v=1","./world_greenwood_sanctuary.js?v=3","./assets/greenwood_hermit_sanctuary_r21.webp?v=1","./world_greenwood_hearth.js?v=1","./assets/greenwood_hearth_cottage_r23.webp?v=1","./world_woodland_art.js?v=10&r143=falls-masonry&r161=mossmere-timber&r163=causeway-stone&r171=mossmere-south-banks","./world_hollowreach_art.js?v=5&r140=painted-timber&r147=northwatch-masonry","./world_illustration.js?v=28&rev=33b&falls=34b&overlook=36&forest=37&r84=winter-scenes&r85=landmarks&r87=ground-brush&r88=habitat&r99=overlook&r103=ecology&r104=terraces&r108=winter-journey&r142=worldscar-stones&r144=crown-waystones&r145=ravine-minerals&r152=shared-ridge-rocks&r156=ravine-plants&r159=crown-root-contact&r166=lower-thaw-grounding&r168=east-mossmere-heath&r171=mossmere-alder","./terrain_art.js?v=32&rev=25&falls=34b&palette=34c&channel=35d&shore=40&bend=40c&wash=41&bend=42&brush=40e&bankcross=40f&bankfade=40h&normals=40i&visibility=40k&grad=40l&riparian=40m&leaves=40n&contour=40o&ferns=40p&rosettes=40r&cliff=40x&r84=winter-scenes&r85=landmarks&r87=terrain&r88=habitat&r89=banks&r90=water&r92=cliffs&r93=mesh2&r95=composition&r96=materials&r99=overlook&r100=court&r102=waterfall&r104=terraces&r105=forecourts&r106=landings&r108=winter-journey&r109=river-banks&r112=woodland-journey&r113=mossmere-shallows&r114=landmark-ground&r117=heath-and-pass&r118=worldscar-and-ravine&r119=gameplay-ground&r122=midland-ground&r124=settlement-ground&r125=landmark-ground&r126=regional-close-ground&r127=woodland-floor&r130=woodland-ground-coverage&r132=decoded-ground&r133=bounded-paintings&r134=coldpine-pass&r135=worldscar-ground&r136=worldscar-transitions&r137=heatherwood-ground&r138=market-approach&r139=branch-ground&r140=frostbridge-landings&r141=thawline-ground&r142=worldscar-descent&r143=falls-landings&r144=crown-grade-ground&r145=ravine-rim-ground&r146=east-lane-ground&r147=northwatch-landings&r148=memorial-ascent-ground&r149=northwatch-loop-ground&r150=east-ridge-ground&r151=northwatch-high-pass&r152=worldscar-ridge-ground&r153=north-woods-ground&r154=ravine-west-ground&r155=ravine-crossing-art&r156=ravine-east-ground&r157=crown-connectors-ground&r158=crown-west-ground&r159=crown-east-ground&r160=falls-current&r161=mossmere-west-ground&r162=regional-worker&r163=mossmere-east-ground&r164=falls-south-journey&r165=stoneford-banks&r166=lower-thaw-ground&r167=south-greenwood-floor&r168=falls-to-mossmere-east&r169=shared-climate-sample&r170=close-base-terrain&r170Water=1&r171=mossmere-southwest-floor","./world_routes.js?v=27&rev=29&falls=35b&r86=surfaces&r88=habitat&r89=earth&r90=ascent&r95=composition&r99=overlook&r100=court&r101=water-span&r102=waterfall&r104=terraces&r105=forecourts&r108=winter-journey&r109=river-banks&r110=bridge-landings&r111=east-lane&r112=woodland-journey&r113=mossmere-shallows&r115=weathered-stone&r116=shore-coping&r117=seasonal-treads&r118=ravine-landings&r129=ascent-stones&r130=earthen-landings&r134=coldpine-tread&r135=worldscar-flights&r137=heatherwood-wear&r138=market-tread&r139=branch-wear&r140=frostbridge-deck&r141=thawline-wear&r142=worldscar-tread&r143=falls-coping&r144=crown-grade-wear&r145=ravine-rim-wear&r146=east-lane-wear&r147=northwatch-coping&r148=memorial-flights&r149=northwatch-buried-flights&r150=east-ridge-tread&r151=high-pass-tread&r152=drifted-ridge-tread&r153=north-woods-wear&r154=ravine-west-tread&r155=ravine-rope-deck&r156=ravine-east-tread&r157=crown-connectors-wear&r158=crown-west-tread&r159=crown-bypass-wear&r160=falls-bank-wear&r161=mossmere-rope-deck&r163=causeway-surface&r164=falls-south-wear&r165=stoneford-stones&r166=lower-thaw-tread&r167=south-greenwood-tread&r168=east-falls-lake-wear&r171=mossmere-southwest-wear","./world_stream.js?v=32&rev=33b&r84=winter-scenes&r85=landmarks&r99=overlook&r100=court&r108=winter-journey&r112=woodland-journey&r119=terrain-density&r127=bounded-warm&r132=local-prefetch&r137=regional-art","./world_review.js?v=4","./docs/overworld/world_blueprint.json?v=1","./docs/overworld/terrain_geometry.json?v=4","./docs/overworld/outdoor_footprint.json?v=1","./game.js?v=57&r84=winter-scenes&r85=landmarks&lighting=1&r86=surfaces&r87=terrain&r88=habitat&r89=banks&r90=water&r91=workshop&r92=cliffs&r95=composition&r102=waterfall&r107=atlas-touch&r108=winter-journey&r112=woodland-journey&r119=terrain-density&r121=high-density-view&r127=close-terrain&r137=prepared-atlas-hop&r146=prepared-preview-entry","./navigation.js?v=11",
 "./visual.js?v=33","./visual.css?v=15&r94=offline-art","./manifest.webmanifest?v=1336","./icon.svg",
 "./assets/veilward_woodland_journey.webp?v=3","./assets/veilward_greenwood_route_floor.webp?v=3","./assets/veilward_hollowreach_landscape.webp?v=4","./assets/veilward_ground_compositions.webp?v=9","./assets/veilward_gameplay_ground.webp?v=1","./assets/veilward_hollowreach_greenwood_ground.webp?v=1","./assets/veilward_ravine_worldscar_ground.webp?v=1","./assets/veilward_northwatch_coldpine_ground.webp?v=1","./assets/veilward_frostbridge_thawline_ground.webp?v=1","./assets/veilward_old_crown_ground.webp?v=1","./assets/veilward_coldpine_pass_ground.webp?v=1","./assets/veilward_worldscar_ridge_ground.webp?v=2","./assets/veilward_mossmere_meadow_ground.webp?v=1","./assets/veilward_heatherwood_commons_ground.webp?v=1","./assets/veilward_heatherwood_ravine_ground.webp?v=1","./assets/veilward_heatherwood_market_road_ground.webp?v=1","./assets/veilward_market_cave_shelf_ground.webp?v=1","./assets/veilward_heath_old_road_ground.webp?v=1","./assets/veilward_old_crown_east_ground.webp?v=1","./assets/veilward_greenwood_east_road_ground.webp?v=1","./assets/veilward_frostbridge_landings_ground.webp?v=1","./assets/veilward_frostbridge_timber.webp?v=1","./assets/veilward_frostbridge_thaw_route_ground.webp?v=1","./assets/veilward_thawline_woodland_road_ground.webp?v=1","./assets/veilward_worldscar_return_ground.webp?v=1","./assets/veilward_worldscar_waystones.webp?v=1","./assets/veilward_falls_landings_ground.webp?v=1","./assets/veilward_falls_north_bank_ground.webp?v=1","./assets/veilward_falls_south_bank_ground.webp?v=1","./assets/veilward_falls_masonry.webp?v=1","./assets/veilward_mossmere_west_bridge_ground.webp?v=1","./assets/veilward_mossmere_southwest_ground.webp?v=1","./assets/veilward_mossmere_south_shore.webp?v=1","./assets/veilward_mossmere_south_east_water.webp?v=1","./assets/veilward_mossmere_south_west_water.webp?v=1","./assets/veilward_mossmere_south_alder.webp?v=1","./assets/veilward_mossmere_west_bridge_water.webp?v=1","./assets/veilward_mossmere_west_timber.webp?v=1","./assets/veilward_mossmere_west_rail.webp?v=1","./assets/veilward_mossmere_west_shore.webp?v=1","./assets/veilward_mossmere_causeway_ground.webp?v=1","./assets/veilward_mossmere_causeway_water.webp?v=1","./assets/veilward_mossmere_causeway_stone.webp?v=1","./assets/veilward_mossmere_causeway_shore.webp?v=1","./assets/veilward_crown_upper_grade_ground.webp?v=1","./assets/veilward_crown_lower_grade_ground.webp?v=1","./assets/veilward_crown_foothill_ground.webp?v=1","./assets/veilward_crown_ravine_crossroad_ground.webp?v=1","./assets/veilward_crown_woodland_exit_ground.webp?v=1","./assets/veilward_crown_watch_stairs_ground.webp?v=1","./assets/veilward_crown_bypass_ground.webp?v=1","./assets/veilward_crown_east_switchback_ground.webp?v=1","./assets/veilward_ravine_rim_features.webp?v=1","./assets/veilward_ravine_scrub.webp?v=1","./assets/veilward_ravine_junipers.webp?v=1","./assets/veilward_ravine_lower_rim_ground.webp?v=1","./assets/veilward_ravine_west_grade_ground.webp?v=1","./assets/veilward_ravine_west_approach_ground.webp?v=1","./assets/veilward_ravine_bridge_lamps.webp?v=1","./assets/veilward_ravine_crossing_landings.webp?v=1","./assets/veilward_ravine_chasm_floor.webp?v=1","./assets/veilward_ravine_east_cave_ground.webp?v=1","./assets/veilward_ravine_east_grade_ground.webp?v=1","./assets/veilward_ravine_rope_deck.webp?v=1","./assets/veilward_hollowreach_east_lane_ground.webp?v=1","./assets/veilward_northwatch_landings_ground.webp?v=1","./assets/veilward_northwatch_stair_approach_ground.webp?v=1","./assets/veilward_northwatch_span_masonry.webp?v=1","./assets/veilward_northwatch_ascent_ground.webp?v=1","./assets/veilward_northwatch_ridge_loop_ground.webp?v=1","./assets/veilward_northwatch_loop_upper_ground.webp?v=1","./assets/veilward_northwatch_loop_lower_ground.webp?v=1","./assets/veilward_northwatch_loop_steps.webp?v=1","./assets/veilward_crown_east_steps.webp?v=1","./assets/veilward_east_ridge_snowline_ground.webp?v=1","./assets/veilward_north_woods_thaw_ground.webp?v=1","./assets/veilward_north_woods_greenwood_ground.webp?v=1","./assets/veilward_east_ridge_cairns.webp?v=1","./assets/veilward_northwatch_high_pass_ground.webp?v=1","./assets/veilward_northwatch_white_bench_ground.webp?v=1","./assets/veilward_northwatch_upper_snow_ground.webp?v=1","./assets/veilward_northwatch_iron_shelf_ground.webp?v=1","./assets/veilward_worldscar_western_scree_ground.webp?v=1","./assets/veilward_worldscar_outlook_sill_ground.webp?v=1","./assets/veilward_northwatch_worldscar_rocks.webp?v=1","./assets/veilward_ravine_upper_rim_ground.webp?v=1","./assets/veilward_mossmere_heatherwood_ground.webp?v=1","./assets/veilward_cliff_setpieces.webp?v=1","./assets/veilward_workshop_setpieces.webp?v=1","./assets/veilward_water_materials.webp?v=1","./assets/veilward_falls_rapids.webp?v=2","./assets/veilward_falls_current.webp?v=1","./assets/veilward_falls_banks.webp?v=1","./assets/veilward_falls_west_grove_ground.webp?v=1","./assets/veilward_falls_east_grove_ground.webp?v=1","./assets/veilward_falls_south_loam.webp?v=1","./assets/veilward_falls_mossmere_west_ground.webp?v=1","./assets/veilward_falls_mossmere_e_woods.webp?v=1","./assets/veilward_falls_mossmere_e_high.webp?v=1","./assets/veilward_falls_mossmere_e_heath.webp?v=1","./assets/veilward_falls_mossmere_e_bank.webp?v=1","./assets/veilward_thawline_lower_camp_ground.webp?v=1","./assets/veilward_thawline_stoneford_ground.webp?v=1","./assets/veilward_stoneford_banks_ground.webp?v=1","./assets/veilward_greenwood_south_ford_ground.webp?v=1","./assets/veilward_greenwood_south_hearth_ground.webp?v=1","./assets/veilward_stoneford_steps.webp?v=1","./assets/veilward_stoneford_current.webp?v=1","./assets/veilward_stoneford_silt.webp?v=1","./assets/veilward_shore_setpieces.webp?v=1","./assets/veilward_habitat_setpieces.webp?v=2","./assets/veilward_thawline_rooted_saplings.webp?v=1","./assets/veilward_mossmere_east_heath.webp?v=1","./assets/veilward_greenwood_south_rooted_trees.webp?v=1","./assets/veilward_terrain_materials.webp?v=2","./assets/veilward_close_base_floor.webp?v=1","./assets/veilward_close_wetland_floor.webp?v=1","./assets/veilward_route_materials.webp?v=1","./assets/veilward_ascent_stones.webp?v=1","./assets/veilward_landmark_setpieces.webp?v=5","./assets/veilward_winter_setpieces.webp?v=1","./assets/veilward_greenwood_setpieces.webp?v=1",
 "./assets/village_v06_clear.jpg?art=23","./assets/village_clean.jpg?art=23","./assets/village_golden_v05.jpg?art=23",
 "./assets/wilds_clean.jpg?art=23","./assets/wilds.jpg?art=23","./assets/cave.jpg?art=23",
 "./assets/cave_clean.jpg?art=23","./assets/forge.jpg?art=23",
 "./assets/actors_v07.png?art=23",
 "./assets/warden_hal_v13.png?art=23",
 "./assets/hero_full_8way_v10.png?art=23",
 "./assets/hero_approved_8way_v12.webp?art=23",
 "./assets/hero_front_adult_v11.png?art=23"
];
async function precacheBuild(){
 const cache=await caches.open(CACHE);
 const retry=[];
 const batchSize=4;
 for(let start=0;start<FILES.length;start+=batchSize){
  const urls=FILES.slice(start,start+batchSize);
  const results=await Promise.allSettled(urls.map(url=>addFresh(url)));
  results.forEach((result,i)=>{if(result.status==="rejected")retry.push(urls[i])});
 }
 // Keep the installed worker active if a complete new cache cannot be
 // prepared. A transient connection failure gets one isolated retry.
 for(const url of retry)await addFresh(url);
 function addFresh(url){
  // Cache Storage is versioned, but the browser HTTP cache is shared.
  // Revalidate even the unversioned launch shell before activating.
  return cache.add(new Request(new URL(url,self.registration.scope),{cache:"reload"}));
 }
}
self.addEventListener("install",event=>{
 event.waitUntil(precacheBuild().then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(name=>name.startsWith("veilward-")&&name!==CACHE)
   .map(name=>caches.delete(name)));
  await self.clients.claim();
  // Crucial: an already-open old iPhone PWA does not listen for controller
  // changes. Navigate its window once on activation, even if old JS is running.
  const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  await Promise.allSettled(windows.map(async client=>{
   try{
    const url=new URL(client.url);
    if(!url.href.startsWith(self.registration.scope))return;
    if(url.searchParams.get("vwbuild")===BUILD)return;
    url.searchParams.set("vwbuild",BUILD);
    let navigated=null;
    if(typeof client.navigate==="function")navigated=await client.navigate(url.toString());
    if(!navigated)client.postMessage({type:"VEILWARD_BUILD_UPDATED",build:BUILD});
   }catch(error){console.warn("Client refresh failed",error)}
  }));
 })());
});
self.addEventListener("message",event=>{
 if(event.data?.type==="SKIP_WAITING")self.skipWaiting();
});
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET"||new URL(request.url).origin!==location.origin)return;
 const url=new URL(request.url);
 const core=request.mode==="navigate"||/[.](?:html|js|json|webmanifest)$/.test(url.pathname);
 event.respondWith(
  fetch(request,core?{cache:"no-store"}:undefined).then(response=>{
   if(response.ok&&request.mode!=="navigate"){
    const copy=response.clone();
    event.waitUntil(caches.open(CACHE).then(cache=>cache.put(request,copy)).catch(()=>{}));
   }
   return response;
  }).catch(async()=>{
   const version={cacheName:CACHE};
   if(request.mode==="navigate"){
    // A navigation may have raced a worker update. Use the same installed
    // shell and asset cache even if an old worker recreated its cache.
    const fallback=new URL("./index.html",self.registration.scope).toString();
    return await caches.match(fallback,version)||Response.error();
   }
   return await caches.match(request,version)||Response.error();
  })
 );
});
