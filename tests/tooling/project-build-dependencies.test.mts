import assert from "node:assert/strict";
import {mkdtemp, mkdir, rm, writeFile} from "node:fs/promises";
import path from "node:path";
import {tmpdir} from "node:os";
import {test} from "node:test";
import {resolveProjectBackendAliases} from "../../tooling/project-build-dependencies.mts";

test("backend aliases use only the plugin's direct locked dependencies and their ESM exports", async () => {
  const parent = await mkdtemp(path.join(tmpdir(), "ra-project-dependencies-"));
  const project = path.join(parent, "plugin");
  const packagePath = (root: string, name: string) => path.join(root, "node_modules", name);
  const writePackage = async (root: string, name: string, manifest: object) => {
    const directory = packagePath(root, name);
    await mkdir(directory, {recursive: true});
    await writeFile(path.join(directory, "package.json"), JSON.stringify(manifest));
    return directory;
  };
  try {
    await mkdir(project);
    const dependencies = {cborg: "7.0.0", "@noble/hashes": "2.4.0"};
    await writeFile(path.join(project, "package.json"), JSON.stringify({dependencies}));
    const exports = {".": {import: "./cborg.js"}, "./json": {import: "./lib/json/json.js"}};
    // An ancestor copy must not mask a missing installation in this plugin.
    await writePackage(parent, "cborg", {name: "cborg", version: "7.0.0", exports});
    await writePackage(parent, "@noble/hashes", {name: "@noble/hashes", version: "2.4.0"});
    await assert.rejects(resolveProjectBackendAliases(project), /plugin_build_dependency_missing: install cborg@7\.0\.0/u);

    const cborg = await writePackage(project, "cborg", {name: "cborg", version: "7.0.0", exports});
    await mkdir(path.join(cborg, "lib/json"), {recursive: true});
    await writeFile(path.join(cborg, "cborg.js"), "export {};\n");
    await writeFile(path.join(cborg, "lib/json/json.js"), "export {};\n");
    await assert.rejects(resolveProjectBackendAliases(project), /plugin_build_dependency_missing: install @noble\/hashes@2\.4\.0/u);
    const noble = await writePackage(project, "@noble/hashes", {name: "@noble/hashes", version: "2.4.0"});
    assert.deepEqual(await resolveProjectBackendAliases(project), [
      {find: "cborg/json", replacement: path.join(cborg, "lib/json/json.js")},
      {find: "cborg", replacement: path.join(cborg, "cborg.js")},
      {find: "@noble/hashes", replacement: noble},
    ]);
    await writeFile(path.join(noble, "package.json"), JSON.stringify({name: "@noble/hashes", version: "2.3.0"}));
    await assert.rejects(resolveProjectBackendAliases(project), /plugin_build_dependency_version_mismatch/u);
    await writeFile(path.join(project, "package.json"), JSON.stringify({dependencies: {cborg: "7.0.0"}}));
    await assert.rejects(resolveProjectBackendAliases(project), /plugin_build_dependency_missing: declare @noble\/hashes@2\.4\.0/u);
  } finally {await rm(parent, {recursive: true, force: true});}
});
