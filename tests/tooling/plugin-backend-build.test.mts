import assert from "node:assert/strict";
import {mkdtemp, mkdir, readFile, rm, writeFile} from "node:fs/promises";
import path from "node:path";
import {tmpdir} from "node:os";
import {test} from "node:test";
import {withCachedBuild} from "../../tooling/build-artifacts.mts";
import {buildFrontendPlugin, frontendPluginCacheArguments} from "../../tooling/frontend-plugin-build.mts";
import {buildPluginBackend, pluginBackendProtocolVersion} from "../../tooling/plugin-backend-build.mts";

test("backend builder declares v1 by default, v2 when selected, and rejects invalid versions", async () => {
  const project = await mkdtemp(path.join(tmpdir(), "ra-backend-build-"));
  try {
    const vite = path.join(project, "node_modules/vite");
    await mkdir(vite, {recursive: true});
    await writeFile(path.join(project, "package.json"), "{}");
    await writeFile(path.join(vite, "package.json"), JSON.stringify({type: "module", exports: "./index.js"}));
    await writeFile(path.join(vite, "index.js"), `import {writeFile} from 'node:fs/promises';
export async function build(options) { await writeFile(options.build.outDir + '/main.mjs', 'export const ready = true;'); }`);
    const build = (version?: 1 | 2) => buildPluginBackend(project, path.join(project, "out"),
      path.join(project, "stage"), "backend/main.mts", version);
    const v1 = await build();
    assert.deepEqual(v1.declaration, {protocolVersion: 1, entry: "backend/main.mjs"});
    const v2 = await build(2);
    assert.deepEqual(v2.declaration, {protocolVersion: 2, entry: "backend/main.mjs"});
    assert.match(await readFile(path.join(project, "out/backend/main.mjs"), "utf8"), /^#!\/usr\/bin\/env node\n/u);
    for (const invalid of [0, 3, null, "2", false]) {
      await assert.rejects(build(invalid as 1), /plugin_backend_protocol_version_invalid/u);
    }
  } finally {await rm(project, {recursive: true, force: true});}
});

test("frontend validates backend version before building and reuses the old v1 cache", async () => {
  const profile = {role: "source", manifestExport: "manifest", nativeCapabilities: [],
    backendEntry: "backend/main.mts", pluginData: {}};
  for (const invalid of [0, 3, null, "2", false]) {
    await assert.rejects(buildFrontendPlugin({...profile, backendProtocolVersion: invalid}, []), /plugin_backend_protocol_version_invalid/u);
  }
  await assert.rejects(buildFrontendPlugin({...profile, backendEntry: undefined, backendProtocolVersion: 2}, []),
    /frontend_plugin_backend_protocol_without_entry/u);
  const root = await mkdtemp(path.join(tmpdir(), "ra-backend-fingerprint-"));
  try {
    const options = {root, kind: "plugin", toolchains: false};
    let builds = 0;
    const build = async ({output}: {output: string}) => {
      builds++;
      await mkdir(output, {recursive: true});
      await writeFile(path.join(output, "entry.js"), "backend fixture");
      return {status: "passed", output};
    };
    // The first entry uses the actual argument shape from the old builder.
    const old = await withCachedBuild({...options, args: ["source"]}, build);
    const v1Default = await withCachedBuild({...options, args: frontendPluginCacheArguments("source", true,
      pluginBackendProtocolVersion(undefined), [])}, build);
    const v1Explicit = await withCachedBuild({...options, args: frontendPluginCacheArguments("source", true,
      pluginBackendProtocolVersion(1), [])}, build);
    const v2 = await withCachedBuild({...options, args: frontendPluginCacheArguments("source", true,
      pluginBackendProtocolVersion(2), [])}, build);
    assert.equal(old.cacheHit, false);
    assert.equal(v1Default.cacheHit, true);
    assert.equal(v1Explicit.cacheHit, true);
    assert.equal(v1Default.buildKey, old.buildKey);
    assert.equal(v1Explicit.buildKey, old.buildKey);
    assert.equal(v2.cacheHit, false);
    assert.notEqual(v2.buildKey, old.buildKey);
    assert.equal(builds, 2);
  } finally {await rm(root, {recursive: true, force: true});}
});
