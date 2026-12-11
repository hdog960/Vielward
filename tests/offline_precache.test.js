"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

async function verifyPrecache() {
 const read = path => fs.readFileSync(path, "utf8");
 const listeners = new Map();
 const cached = new Set();
 let install;
 const scope = new URL("https://example.test/Vielward/");
 vm.runInNewContext(read("sw.js"), {
  self: {
   addEventListener: (event, handler) => listeners.set(event, handler),
   skipWaiting() {}
  },
  caches: {
   async open(name) {
    assert.match(name, /^veilward-r\d+-[a-z0-9-]+$/);
    return {
     async add(path) {
      cached.add(new URL(path, scope).href);
     }
    };
   }
  }
 }, {filename: "sw.js"});
 listeners.get("install")({waitUntil: promise => { install = promise; }});
 await install;

 const shell = read("index.html");
 const required = new Set(["./", "./index.html"]);
 for (const [, path] of shell.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="(\.\/[^"#]+)"/gi)) {
  required.add(path.replace(/&amp;/g, "&"));
 }
 assert.ok([...required].some(path => path.startsWith("./world_greenwood_art.js?")),
  "the launch page must load the versioned Greenwood renderer");
 const scenerySources = [
  ["world_routes.js", "ROUTE_MATERIAL"],
  ["terrain_art.js", "REGION_MATERIAL"],
  ["world_illustration.js", "HABITAT_SCENERY"],
  ["world_raster_pilot.js", "WINTER_SCENERY"],
  ["world_raster_pilot.js", "LANDMARK_SCENERY"],
  ["world_greenwood_art.js", "WOODLAND_SCENERY"]
 ];
 for (const [script, declaration] of scenerySources) {
  const asset = read(script).match(new RegExp(declaration + '="([^"]+)"'))?.[1];
  assert.ok(asset, `missing scenery source declaration in ${script}`);
  required.add(asset);
 }
 for (const path of required) {
  const url = new URL(path, scope);
  assert.ok(cached.has(url.href), `install must cache the exact launch URL ${path}`);
  if (path !== "./") assert.ok(fs.existsSync(decodeURIComponent(url.pathname.slice(scope.pathname.length))), `missing source for ${path}`);
 }
 console.log(`Offline precache PASS: ${required.size} exact launch URLs under the Pages subpath`);
}

verifyPrecache().catch(error => {
 console.error(error);
 process.exitCode = 1;
});
