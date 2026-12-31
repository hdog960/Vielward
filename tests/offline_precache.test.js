"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const read = path => fs.readFileSync(path, "utf8");
const scope = new URL("https://example.test/Vielward/");

function installWorker(add, beforeInventory = () => {}) {
 const listeners = new Map();
 const cached = new Set();
 let activated = false;
 let install;
 let installedName;
 const deleted = [];
 let claimed = false;
 let cacheNames, windows;
 vm.runInNewContext(read("sw.js"), {
  self: {
   addEventListener: (event, handler) => listeners.set(event, handler),
   skipWaiting() { activated = true; },
   registration: {scope: scope.href},
   clients: {
    async claim() { claimed = true; },
    async matchAll() { return windows; }
   }
  },
  URL,
  location: {origin: scope.origin},
  Request,
  Response,
  fetch: async () => { throw Error("Offline"); },
  caches: {
   async keys() { return cacheNames; },
   async delete(name) { deleted.push(name); },
   async open(name) {
    assert.match(name, /^veilward-r\d+-[a-z0-9-]+$/);
    installedName = name;
    return {
     async keys() {
      beforeInventory(cached);
      return Array.from(cached, url => ({url}));
     },
     async add(request) {
      assert.equal(request.cache, "reload", "installation must bypass the shared HTTP cache");
      const url = new URL(request.url);
      assert.ok(url.pathname.startsWith(scope.pathname));
      await add("./" + url.pathname.slice(scope.pathname.length) + url.search);
      cached.add(url.href);
     }
    };
   },
   async match(request, options) {
    if (options?.cacheName !== installedName) return "stale cache response";
    const url = request.url ?? request;
    return cached.has(url) ? url : undefined;
   }
  }
 }, {filename: "sw.js"});
 listeners.get("install")({waitUntil: promise => { install = promise; }});
 function offline(path, mode = "cors") {
  let response;
  listeners.get("fetch")({
   request: {url: new URL(path, scope).href, method: "GET", mode},
   respondWith: promise => { response = promise; }
  });
  return response;
 }
 async function activate(previous, clients) {
  cacheNames = [installedName, "another-app", ...previous];
  windows = clients;
  let activation;
  listeners.get("activate")({waitUntil: promise => { activation = promise; }});
  await activation;
  assert.ok(claimed);
  assert.deepEqual(deleted, previous);
  return installedName;
 }
 return {install, cached, offline, activate, get activated() { return activated; }};
}

async function verifyPrecache() {
 const fallback = "./assets/village_golden_v05.jpg?art=23";
 let attempts = 0;
 const retry = installWorker(path => {
  if (path === fallback && ++attempts === 1) throw Error("Transient asset failure");
 });
 await retry.install;
 assert.equal(attempts, 2);
 assert.ok(retry.activated, "a completed retry must let the new worker activate");
 assert.equal(await retry.offline("./?vwbuild=1.3.36", "navigate"), new URL("./index.html", scope).href);
 assert.equal(await retry.offline(fallback), new URL(fallback, scope).href);

 // Simulate dropped entries even though every individual add succeeded.
 const shellURL = new URL("./index.html", scope).href;
 let inventoryCount = 0;
 const repairs = [];
 const partial = installWorker(path => {
  if (inventoryCount) repairs.push(path);
 }, entries => {
  if (++inventoryCount === 1) {
   entries.delete(shellURL);
   entries.delete(new URL(fallback, scope).href);
  }
 });
 await partial.install;
 assert.equal(inventoryCount, 2);
 assert.deepEqual(repairs.sort(), [fallback, "./index.html"]);
 assert.equal(await partial.offline("./", "navigate"), shellURL);
 assert.ok(partial.activated);
 const evicted = installWorker(() => {}, entries => entries.delete(shellURL));
 await assert.rejects(evicted.install, /Incomplete Veilward offline cache/);
 assert.ok(!evicted.activated, "a partial cache must never displace the prior release");

 // A first claim must not replace the document under the player's fingers.
 const events = [];
 const client = {
  url: scope.href,
  postMessage: ({type, build}) => events.push([type, build]),
  navigate: url => events.push(url)
 };
 const cache = await retry.activate([], [client]);
 assert.deepEqual(events, []);
 const release = JSON.parse(read("package.json")).version + "-" + cache.split("-")[1];
 const upgrade = installWorker(() => {});
 await upgrade.install;
 await upgrade.activate(["veilward-previous"], [
  {...client, url: scope.href + "?vwbuild=1.3.36"},
  {...client, url: scope.href + "?vwbuild=" + release},
  {...client, url: scope.origin + "/another-app/"}
 ]);
 assert.deepEqual(events, [["VEILWARD_BUILD_UPDATED", release]],
  "notify only the older in-scope campaign, even on a same-version upgrade");

 const game = read("game.js");
 const listeners = new Map(), replacements = [];
 const document = {addEventListener() {}};
 const serviceWorker = {addEventListener: (name, callback) => listeners.set(name, callback)};
 const saved = [];
 const start = game.indexOf('if("serviceWorker" in navigator)');
 assert.ok(start >= 0);
 vm.runInNewContext(game.slice(start, game.lastIndexOf("})();")), {
  APP_VERSION: JSON.parse(read("package.json")).version, navigator: {serviceWorker},
  window: document, document, URL, clearJoystick() {}, save: silent => saved.push(silent),
  location: {href: scope.href, replace: url => replacements.push(url)}
 });
 listeners.get("controllerchange")?.();
 assert.deepEqual(replacements, [], "first control of the plain Home Screen URL must not reload");
 for (let i = 0; i < 2; ++i)
  listeners.get("message")({data: {type: events[0][0], build: events[0][1]}});
 assert.deepEqual(saved, [true]);
 assert.deepEqual(replacements, [scope.href + "?vwbuild=" + release]);

 const incomplete = installWorker(path => {
  if (path === fallback) throw Error("Asset unavailable");
 });
 await assert.rejects(incomplete.install, /Asset unavailable/);
 assert.ok(!incomplete.activated, "a failed install must leave the previous worker active");

 const shell = read("index.html");
 const required = new Set(["./", "./index.html"]);
 const visual = read("visual.js");
 const artVersion = visual.match(/\bART="(\d+)"/)?.[1];
 assert.ok(artVersion);
 for (const [, file] of visual.matchAll(/"([\w.-]+\.(?:jpg|png|webp))"/g))
  required.add(`./assets/${file}?art=${artVersion}`);
 for (const [, path] of shell.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="(\.\/[^"#]+)"/gi)) {
  required.add(path.replace(/&amp;/g, "&"));
 }
 for (const css of [shell, read("visual.css")]) {
  for (const [, path] of css.matchAll(/url\(\s*["']?(\.\/[^\s)'"]+)/gi)) required.add(path);
 }
 assert.ok([...required].some(path => path.startsWith("./world_greenwood_art.js?")),
  "the launch page must load the versioned Greenwood renderer");
 const scenerySources = [
  ["world_routes.js", "ROUTE_MATERIAL"],
  ["terrain_art.js", "REGION_MATERIAL"],
  ["terrain_art.js", "SCENE_GROUND"],
  ["terrain_art.js", "DETAIL_GROUND"],
  ["terrain_art.js", "DETAIL_MIDLAND"],
  ["terrain_art.js", "DETAIL_SETTLEMENT"],
  ["terrain_art.js", "DETAIL_LANDMARK"],
  ["terrain_art.js", "DETAIL_ALPINE"],
  ["terrain_art.js", "DETAIL_SNOWLINE"],
  ["terrain_art.js", "DETAIL_CROWN"],
  ["world_hollowreach_art.js", "ATLAS"],
  ["world_woodland_art.js", "ATLAS"],
  ["terrain_art.js", "SHORE_SCENERY"],
  ["terrain_art.js", "WATER_MATERIAL"],
  ["terrain_art.js", "FALLS_RAPIDS"],
  ["terrain_art.js", "CLIFF_SCENERY"],
  ["world_illustration.js", "HABITAT_SCENERY"],
  ["world_raster_pilot.js", "WINTER_SCENERY"],
  ["world_raster_pilot.js", "LANDMARK_SCENERY"],
  ["world_raster_pilot.js", "WORKSHOP_SCENERY"],
  ["world_greenwood_art.js", "WOODLAND_SCENERY"]
 ];
 for (const [script, declaration] of scenerySources) {
  const asset = read(script).match(new RegExp(declaration + '="([^"]+)"'))?.[1];
  assert.ok(asset, `missing scenery source declaration in ${script}`);
  required.add(asset);
 }
 for (const path of required) {
  const url = new URL(path, scope);
  assert.ok(retry.cached.has(url.href), `install must cache the exact launch URL ${path}`);
  if (path !== "./") assert.ok(fs.existsSync(decodeURIComponent(url.pathname.slice(scope.pathname.length))), `missing source for ${path}`);
 }
 console.log(`Offline precache PASS: ${required.size} exact launch URLs under the Pages subpath`);
}

verifyPrecache().catch(error => {
 console.error(error);
 process.exitCode = 1;
});
