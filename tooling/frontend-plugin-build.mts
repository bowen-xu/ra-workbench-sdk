import {withCachedBuild} from "./build-artifacts.mts";
import {runBuildCommand} from "./build-command.mts";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {spawnSync} from "node:child_process";
import {createRequire, stripTypeScriptTypes} from "node:module";
import {fileURLToPath, pathToFileURL} from "node:url";
import {assertNativeBuildManifest, buildNativePlugin} from "./native-plugin-build.mts";
import {verifyFirstPartyPublicArtifact} from "./writing-public-artifact.mts";
import {ensurePluginArchive} from "./plugin-archive.mts";
import {buildPluginBackend, pluginBackendProtocolVersion} from "./plugin-backend-build.mts";
import {buildStatementsBundle} from "./plugin-statements-bundle.mts";
import {resolveProjectBackendAliases} from "./project-build-dependencies.mts";

const root = process.cwd();
const digest = value => crypto.createHash("sha256").update(value).digest("hex");

export function frontendPluginCacheArguments(role: string, hasBackend: boolean, version: 1 | 2, arguments_: readonly string[]): string[] {
  return [role, ...(hasBackend && version === 2 ? ["backend-protocol-version=2"] : []),
    ...arguments_.filter(value => value !== "--project-files")];
}
async function buildSourceRuntimeHost(project: string, output: string, staging: string, version: string,
  pluginId: string, capabilities: readonly string[], operations: readonly string[]) {
  const require = createRequire(path.join(project, "package.json"));
  const vite = await import(pathToFileURL(require.resolve("vite")).href) as {
    build(options: Record<string, unknown>): Promise<unknown>;
  };
  const hostOutput = path.join(staging, "source-host");
  await fs.rm(hostOutput, {recursive: true, force: true});
  await fs.mkdir(hostOutput, {recursive: true});
  const previousNodeEnv = process.env.NODE_ENV;
  try {
    await vite.build({
      configFile: false,
      root: project,
      resolve: {preserveSymlinks: true},
      build: {
        emptyOutDir: true,
        outDir: hostOutput,
        target: "node20",
        lib: {entry: path.join(project, "host/src/main.mts"), formats: ["es"], fileName: "entry"},
        rollupOptions: {external: (id: string) => id.startsWith("node:")},
        minify: false,
      },
    });
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  }
  const generated = path.join(hostOutput, "entry.js");
  const raw = await fs.readFile(generated);
  const nativeOs = process.platform === "darwin" ? "macos" : process.platform;
  const nativeArch = process.arch === "arm64" ? "aarch64" : process.arch === "x64" ? "x86_64" : process.arch;
  if (!(["macos", "linux"] as readonly string[]).includes(nativeOs) || !(["aarch64", "x86_64"] as readonly string[]).includes(nativeArch)) {
    throw new Error("source_runtime_host_platform_unsupported");
  }
  const nativeEntry = `native/${nativeOs}-${nativeArch}/source-host`;
  const executable = path.join(output, nativeEntry);
  await fs.mkdir(path.dirname(executable), {recursive: true});
  await fs.writeFile(executable, Buffer.concat([Buffer.from("#!/usr/bin/env node\n"), raw]), {mode: 0o755});
  const dataSource = path.join(project, "backend/data");
  const dataOutput = path.join(output, "data");
  await fs.cp(dataSource, dataOutput, {recursive: true, force: true, errorOnExist: false, dereference: false});
  const nativeManifest = {
    formatVersion: 2, id: pluginId, nativeRole: "source", version, apiVersion: 1,
    provides: capabilities.map(id => ({id, version: 1})),
    dependencies: {required: [], optional: []}, consumes: {required: [], optional: []},
    native: {role: "source", protocolVersion: 2, os: nativeOs, arch: nativeArch, entry: nativeEntry,
      ...(operations.length === 0 ? {} : {operations})},
  };
  return {nativeManifest, nativeEntry, executable, bytes: (await fs.stat(executable)).size, dataOutput};
}

async function buildProjectRuntimeHost(project: string, output: string, staging: string, version: string,
  pluginId: string, capabilities: readonly string[], operations: readonly string[]) {
  const require = createRequire(path.join(project, "package.json"));
  const vite = await import(pathToFileURL(require.resolve("vite")).href) as {build(options: Record<string, unknown>): Promise<unknown>};
  const sdkWeb = path.join(project, ".dependencies/sdk/web");
  const sdkAliases = ["agent-api", "workbench-backend-sdk", "semantic-engine-api", "note-query", "workbench-sdk", "core", "data", "common-components"]
    .map(name => ({find: `@research-assistant/${name}`, replacement: path.join(sdkWeb, name, "lib")}));
  sdkAliases.push(...await resolveProjectBackendAliases(project));
   const hostOutput = path.join(staging, "project-host");
  await fs.rm(hostOutput, {recursive: true, force: true}); await fs.mkdir(hostOutput, {recursive: true});
  const previousNodeEnv = process.env.NODE_ENV;
  try {
    await vite.build({configFile: false, root: project, resolve: {preserveSymlinks: true, alias: sdkAliases}, build: {
      emptyOutDir: true, outDir: hostOutput, target: "node20",
      lib: {entry: path.join(project, "host/src/main.mts"), formats: ["es"], fileName: "entry"},
      rollupOptions: {external: (id: string) => id.startsWith("node:")}, minify: false,
    }});
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previousNodeEnv;
  }
  const nativeOs = process.platform === "darwin" ? "macos" : process.platform;
  const nativeArch = process.arch === "arm64" ? "aarch64" : process.arch === "x64" ? "x86_64" : process.arch;
  if (!( ["macos", "linux"] as readonly string[]).includes(nativeOs) || !( ["aarch64", "x86_64"] as readonly string[]).includes(nativeArch)) throw new Error("writing_runtime_host_platform_unsupported");
   const nativeEntry = `native/${nativeOs}-${nativeArch}/project-host`, executable = path.join(output, nativeEntry);
  await fs.mkdir(path.dirname(executable), {recursive: true});
  await fs.writeFile(executable, Buffer.concat([Buffer.from("#!/usr/bin/env node\n"), await fs.readFile(path.join(hostOutput, "entry.js"))]), {mode: 0o755});
  const dataOutput = path.join(output, "data"); await fs.cp(path.join(project, "backend/data"), dataOutput, {recursive: true, force: true, errorOnExist: false, dereference: false});
   const nativeManifest = {formatVersion: 2, id: pluginId, nativeRole: "project", version, apiVersion: 1,
     provides: capabilities.map(id => ({id, version: 1})),
    dependencies: {required: [], optional: []}, consumes: {required: [], optional: []},
      native: {role: "project", protocolVersion: 2, os: nativeOs, arch: nativeArch, entry: nativeEntry,
        ...(operations.length === 0 ? {} : {operations})}};
  return {nativeManifest, nativeEntry, bytes: (await fs.stat(executable)).size, dataOutput};
}

/** A plugin supplies its own identity and capabilities; this builder owns only
 * generic artifact, dependency, and native-role validation. */
export async function buildFrontendPlugin(configuration, arguments_ = process.argv.slice(2)) {
  const profile = configuration;
  if (!profile || typeof profile.role !== "string" || typeof profile.manifestExport !== "string"
    || !Array.isArray(profile.nativeCapabilities)
    || (profile.nativeOperations !== undefined && !Array.isArray(profile.nativeOperations))
    || (profile.backendEntry !== undefined && typeof profile.backendEntry !== "string")
    || (profile.agent !== undefined && (profile.agent === null || typeof profile.agent !== "object" || Array.isArray(profile.agent)))) {
    throw new Error("frontend_plugin_build_configuration_invalid");
  }
  if (profile.backendProtocolVersion !== undefined && (profile.backendEntry === undefined
    || profile.pluginData === undefined || !["source", "project"].includes(profile.role))) {
    throw new Error("frontend_plugin_backend_protocol_without_entry");
  }
  const backendProtocolVersion = pluginBackendProtocolVersion(profile.backendProtocolVersion);
  const role = profile.role;
  const receipt = await withCachedBuild({
    root, kind: "plugin", native: role === "project" && arguments_.includes("--project-files"),
    inputs: ["src", "backend", "host", "native", "scripts", "resources", "patches", "native-build.json", "package.json", "pnpm-lock.yaml",
      "pnpm-workspace.yaml", "sdk-dependency.json", "tsconfig.json", "vite.config.ts", "LICENSE", "NOTICE", ".cargo"],
    args: frontendPluginCacheArguments(role, profile.backendEntry !== undefined, backendProtocolVersion, arguments_),
  }, context => buildFrontendPackage(profile, arguments_, context));
  if (receipt.status === "passed") {
    if (receipt.backendBuild !== undefined) {
      receipt.backendBuild = {...receipt.backendBuild, protocolVersion: backendProtocolVersion};
    }
    const manifest = JSON.parse(await fs.readFile(path.join(receipt.output, "manifest.json"))) as {id: string; version: string};
    const archiveDirectory = process.env.RESEARCH_ASSISTANT_PLUGIN_MARKET_DIRECTORY === undefined
      ? path.join(root, 'dist/plugins') : path.resolve(process.env.RESEARCH_ASSISTANT_PLUGIN_MARKET_DIRECTORY);
    const archivePath = path.join(archiveDirectory, manifest.id, `${manifest.version}.rax`);
    const archive = await ensurePluginArchive(receipt.output, archivePath);
    receipt.archive = {file: path.basename(archivePath), ...archive};
    await fs.writeFile(receipt.receipt, JSON.stringify(receipt, null, 2) + "\n");
    const pointerPath = path.join(root, "artifacts", "plugin", "latest.json");
    const pointer = JSON.parse(await fs.readFile(pointerPath, "utf8")) as Record<string, unknown>;
    pointer.archive = path.relative(path.dirname(pointerPath), archivePath).split(path.sep).join('/');
    await fs.writeFile(pointerPath, JSON.stringify(pointer, null, 2) + "\n");
  }
  console.log(JSON.stringify({status: receipt.status, receipt: receipt.receipt, output: receipt.output, archive: receipt.archive, cacheHit: receipt.cacheHit}));
  return receipt;
}

async function buildFrontendPackage(profile, arguments_, context) {
  const role = profile.role;
  // A project artifact may also include its optional native build.
  // Keep the explicit flag accepted for callers of the earlier C05 entry.
  const projectFiles = role === "project" && arguments_.includes("--project-files");
  if (arguments_.some(value => value !== "--offline" && !(projectFiles && value === "--project-files")))
    throw new Error(`Usage: node scripts/${profile.wrapper} [--offline]${role === "project" ? " [--project-files]" : ""}`);
  if (projectFiles) profile = {...profile, task: "C05-project-files"};
  const offline = arguments_.includes("--offline");
  const project = root;
  const production = path.join(project, "src");
  const staging = context.workDirectory;
  const receiptRoot = context.logDirectory;
  const stagedProject = path.join(staging, "plugin");
  const artifacts = path.join(staging, "artifacts");
  const require = createRequire(path.join(root, "package.json"));
  const mappings = new Map([
    ["core/contracts/plugins", ""],
    ["core/contracts/workbench", "workbench"],
    ["core/public/agentContext/AgentContextProvider", "agent-context"],
    ["core/public/agentContext/sourceNavigation", "source-navigation"],
    ["core/public/agentContext/useSourceNavigationHost", "source-navigation"],
    ["core/public/configuration", "configuration-hooks"],
    ["core/public/domainCapabilities", "domain-capabilities"],
    ["core/public/feedback", "feedback"],
    ["core/public/layout", "layout"],
    ["core/public/noteDiagnostics", "note-diagnostics"],
    ["core/public/noteDocuments", "note-documents"],
    ["core/public/noteResources", "note-resources"],
    ["core/public/noteStorage", "note-storage"],
    ["core/public/noteTransfer", "note-transfer"],
    ["core/public/overlay", "overlay"],
    ["core/public/platform", "platform"],
    ["core/public/reorder", "reorder"],
    ["core/public/workbench", "workbench"],
    ["core/public/workspaceState", "workspace-state"],
  ]);
  const receipt = {task: profile.task, status: "running", staging, commands: [], sources: [],
    scope: "Build the sole selected frontend source against independently packed public artifacts. Domain, desktop and lifecycle acceptance remain separate.",
    builder: {file: profile.wrapper, sha256: digest(await fs.readFile(path.join(root, "scripts", profile.wrapper)))},
    helper: {file: "scripts/frontend-plugin-build.mjs", sha256: digest(await fs.readFile(fileURLToPath(import.meta.url)))}};
  const frozenSurface = JSON.parse(await fs.readFile(path.join(root, ".dependencies/sdk/tooling/runtime-note-sdk-surface.json"), "utf8"));
  if (role === "project") receipt.firstPartyVerifier = {file: "scripts/writing-public-artifact.mjs",
    sha256: digest(await fs.readFile(path.join(root, ".dependencies/sdk/tooling/writing-public-artifact.mjs")))};
  const runtimeImports = new Map();
  const publicArchives = new Map();
  await fs.mkdir(receiptRoot, {recursive: true});
  await fs.mkdir(artifacts, {recursive: true});

  async function run(label, command, args, cwd = root) {
    if (command === "pnpm" && !args.includes("--config.verify-deps-before-run=false")) args = ["--config.verify-deps-before-run=false", ...args];
    const log = path.join(receiptRoot, label + ".log");
    const result = await runBuildCommand(label, command, args, {cwd}, log);
    receipt.commands.push({label, command, args, cwd, exitCode: result.status, log});
    if (result.status !== 0) throw new Error(`${label} failed (${result.status ?? result.error?.code ?? "unknown"}); see ${log}`);
    return result.stdout;
  }

  async function json(file, value) {await fs.writeFile(file, JSON.stringify(value, null, 2) + "\n");}

  function sourceImports(source) {
    const imports = [];
    // Follow both imports and static re-exports so a public entry cannot hide
    // a production dependency behind an `export ... from` barrel.
    const fromPattern = /\b(?:import|export)\s+(?:(type)\s+)?(?!["'(])([\s\S]*?)\s+from\s+["']([^"']+)["']/gu;
    for (const match of source.matchAll(fromPattern)) imports.push({module: match[3], clause: match[2], typeOnly: match[1] === "type"});
    const sideEffectPattern = /\bimport\s*["']([^"']+)["']/gu;
    for (const match of source.matchAll(sideEffectPattern)) imports.push({module: match[1], clause: undefined, typeOnly: false});
    return imports;
  }
  function dynamicSourceImports(source) {
    return [...source.matchAll(/\bimport\s*\(\s*["']([^"']+)["']\s*\)/gu)].map(match => match[1]);
  }
  function importedNames(clause) {
    if (!clause) return [];
    const names = [];
    const defaultName = /^\s*([A-Za-z_$][\w$]*)\s*(?:,|$)/u.exec(clause)?.[1];
    if (defaultName) names.push("default");
    const named = /\{([\s\S]*?)\}/u.exec(clause)?.[1];
    if (named) for (const raw of named.split(",")) {
      const value = raw.trim();
      if (!value || /^type\b/u.test(value)) continue;
      const [imported] = value.split(/\s+as\s+/u);
      if (imported) names.push(imported.trim());
    }
    return names;
  }

  // A00 remains the historical consumer inventory. Match the same values after
  // their explicit migration to SDK imports, without rewriting source or adding
  // public exports to make an unexpected dependency pass.
  const canonicalModules = new Map([...mappings].filter(([module]) =>
    frozenSurface.modules.some(value => value.module === module && value.runtime.length)).map(([module, subpath]) =>
    ["@research-assistant/workbench-sdk" + (subpath ? "/" + subpath : ""), module]));
  for (const module of frozenSurface.modules) if (module.module.startsWith("@")) canonicalModules.set(module.module, module.module);
  const copied = new Set();
  async function copyPluginSource(original) {
    if (copied.has(original)) return;
    if (!original.startsWith(production + path.sep)) throw new Error("Private source escapes plugin: " + original);
    if (!(await fs.lstat(original)).isFile()) throw new Error("Plugin source must be a regular non-symlink file: " + original);
    copied.add(original);
    const bytes = await fs.readFile(original), source = bytes.toString("utf8");
    const destination = path.join(stagedProject, "src", path.relative(production, original));
    await fs.mkdir(path.dirname(destination), {recursive: true});
    await fs.writeFile(destination, bytes);
    const stagedBytes = await fs.readFile(destination);
    if (!bytes.equals(stagedBytes)) throw new Error("Frontend source changed during copy: " + original);
    receipt.sources.push({file: path.relative(root, original), sha256: digest(bytes), stagedSha256: digest(stagedBytes)});
    const imports = /\.(?:tsx?|mts)$/u.test(original) ? sourceImports(source) : [];
    for (const entry of imports) {
      const module = role === "note" ? canonicalModules.get(entry.module) : entry.module;
      if (!module || module.startsWith(".") || entry.typeOnly
        || (role === "note" && !frozenSurface.modules.some(value => value.module === module))) continue;
      const names = runtimeImports.get(module) ?? new Set();
      for (const name of importedNames(entry.clause)) names.add(name);
      runtimeImports.set(module, names);
    }
    const dynamicDependencies = dynamicSourceImports(source);
    const dependencies = imports.length
      ? [...imports.map(entry => entry.module), ...dynamicDependencies]
      : original.endsWith(".css")
        ? [...source.matchAll(/(?:@import\s+["']|url\(["']?)([^"')\s;]+)/gu)].map(value => value[1])
        : dynamicDependencies;
    if (/\bnew\s+Worker\s*\(/u.test(source)) {
      const workers = [...source.matchAll(/new\s+Worker\s*\(\s*new\s+URL\(\s*(["'])(\.[^"']+)\1\s*,\s*import\.meta\.url\s*\)\s*(?:,\s*[^)]*)?\)/gu)].map(match => match[2]);
      if (workers.length !== [...source.matchAll(/\bnew\s+Worker\s*\(/gu)].length)
        throw new Error("Unsupported frontend Worker source in " + original);
      dependencies.push(...workers);
    }
    if (/\.(?:tsx?|mts)$/u.test(original)) {
      for (const match of source.matchAll(/\/\/\/\s*<reference\s+path=(["'])(\.[^"']+)\1\s*\/>/gu)) dependencies.push(match[2]);
    }
    for (const dependency of dependencies) {
      if (!dependency.startsWith(".")) continue;
      const [resource, query] = dependency.split("?");
      if (query !== undefined && query !== "raw" && query !== "url") throw new Error("Unsupported frontend resource query: " + query);
      const target = path.resolve(path.dirname(original), resource);
      if (!target.startsWith(production + path.sep)) throw new Error("Private source escapes plugin: " + dependency);
      let resolved;
      for (const candidate of [target, target + ".ts", target + ".tsx", path.join(target, "index.ts"), path.join(target, "index.tsx")]) {
        if (await fs.stat(candidate).then(value => value.isFile(), () => false)) {resolved = candidate; break;}
      }
      if (!resolved) throw new Error("Missing plugin source dependency in " + original + ": " + dependency);
      await copyPluginSource(resolved);
    }
  }

  async function packagePublicDomain(name) {
    const distribution = JSON.parse(await fs.readFile(path.join(root, ".dependencies/sdk/sdk-artifacts.json"), "utf8"));
    const artifact = distribution.artifacts.find(value => value.name === "@research-assistant/" + name);
    if (!artifact) throw new Error("public_sdk_artifact_missing: " + name);
    const archive = path.join(root, ".dependencies/sdk/web", artifact.file);
    if (digest(await fs.readFile(archive)) !== artifact.sha256) throw new Error("public_sdk_artifact_changed: " + name);
    const directory = path.join(staging, "public", name);
    await fs.mkdir(directory, {recursive: true});
    await run("unpack-public-" + name, "tar", ["-xzf", archive, "--strip-components=1", "-C", directory]);
    publicArchives.set(name, {archive, sha256: artifact.sha256, compiled: directory});
    await fs.copyFile(archive, path.join(receiptRoot, name + ".tgz"));
    return archive;
  }

  try {
    // Let pnpm decode its own lock format. Pin the existing resolved dependency
    // edges, not newly chosen versions of transitive semver ranges in the stage.
    const lockBytes = await fs.readFile(path.join(root, "pnpm-lock.yaml"));
    const lockedTree = JSON.parse(await run("workspace-locked-tree", "pnpm", ["list", "--recursive", "--lockfile-only", "--depth", "Infinity", "--json"]));
    const pinnedEdges = new Map(), registry = new Set();
    const exactVersion = value => typeof value === "string" && /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/u.test(value);
    function visitLocked(node, name = node.name, collectEdges = true) {
      if (exactVersion(node.version) && typeof node.resolved === "string" && /^https?:\/\//u.test(node.resolved)) registry.add(`${name}@${node.version}`);
      for (const group of ["dependencies", "devDependencies", "optionalDependencies"]) {
        for (const [alias, dependency] of Object.entries(node[group] ?? {})) {
          if (collectEdges && exactVersion(node.version) && exactVersion(dependency.version)
            && typeof node.resolved === "string" && /^https?:\/\//u.test(node.resolved)) {
            const key = `${name}@${node.version}>${alias}`;
            const value = dependency.from !== alias ? `npm:${dependency.from}@${dependency.version}` : dependency.version;
            if (pinnedEdges.has(key) && pinnedEdges.get(key) !== value) throw new Error("frontend_lock_edge_ambiguous: " + key);
            pinnedEdges.set(key, value);
          }
          visitLocked(dependency, dependency.from ?? alias, collectEdges);
        }
      }
    }
    for (const project of lockedTree) visitLocked(project);
    if (!pinnedEdges.size || !registry.size) throw new Error("frontend_workspace_lock_empty");
    receipt.dependencyLock = {sha256: digest(lockBytes), pinnedEdges: Object.fromEntries([...pinnedEdges].sort()), registry: [...registry].sort()};
    await json(path.join(receiptRoot, "workspace-locked-tree.json"), lockedTree);

    await fs.mkdir(stagedProject, {recursive: true});
    for (const file of ["package.json", "tsconfig.json", "vite.config.ts"]) await fs.copyFile(path.join(project, file), path.join(stagedProject, file));
    if (role === "project") receipt.configuration = await Promise.all(["package.json", "tsconfig.json", "vite.config.ts"].map(async file => {
      const original = await fs.readFile(path.join(project, file)), staged = await fs.readFile(path.join(stagedProject, file));
      if (!original.equals(staged)) throw new Error("writing_build_configuration_copy_changed");
      return {file, sha256: digest(original), stagedSha256: digest(staged)};
    }));
    await copyPluginSource(path.join(production, "index.ts"));
    const codeCheck = "features/writing/editor/code-check";
    if (role === "project") {
      if (!copied.has(path.join(production, codeCheck, "overleafCodeCheck.worker.ts"))) throw new Error("writing_code_check_worker_missing");
      for (const file of ["COPYING", "OVERLEAF_CODE_CHECK_NOTICE.md"]) await copyPluginSource(path.join(production, codeCheck, file));
    }
    receipt.runtimeSurface = frozenSurface.modules.filter(value => value.runtime.length).map(value => ({
      module: value.module, expected: [...value.runtime,
        ...frozenSurface.runtimeExtensions.filter(extension => extension.module === value.module).flatMap(extension => extension.runtime)],
      actual: [...(runtimeImports.get(value.module) ?? [])].sort(),
    }));
    receipt.actualRuntimeImports = [...runtimeImports].map(([module, values]) => ({module, values: [...values].sort()}));
    for (const value of role === "note" ? receipt.runtimeSurface : []) {
      if (value.expected.length !== value.actual.length || value.expected.some(name => !value.actual.includes(name))) {
        throw new Error(`Frozen runtime surface changed for ${value.module}: expected ${value.expected.join(",")}; actual ${value.actual.join(",")}`);
      }
    }
    const core = await packagePublicDomain("core"), data = await packagePublicDomain("data");
    const sdk = await packagePublicDomain("workbench-sdk");
    const metadata = JSON.parse(await fs.readFile(path.join(stagedProject, "package.json"), "utf8"));
    const commonComponents = metadata.dependencies?.["@research-assistant/common-components"]
      ? await packagePublicDomain("common-components") : undefined;
    // A plugin may use the backend SDK in its backend or source host. Preserve
    // those declared dependencies in this isolated install and resolve their
    // SDK-owned transitive dependencies from the same verified distribution.
    const sections = ["dependencies", "devDependencies", "optionalDependencies"];
    const backendNames = ["workbench-backend-sdk", "agent-api", "semantic-engine-api"];
    const declares = name => sections.some(section => metadata[section]?.["@research-assistant/" + name] !== undefined);
    const neededBackendNames = backendNames.filter(name => declares(name) || declares("workbench-backend-sdk") && name !== "workbench-backend-sdk");
    const backendArchives = new Map();
    for (const name of neededBackendNames) backendArchives.set(name, await packagePublicDomain(name));
    for (const section of sections) for (const [name, archive] of backendArchives) {
      const key = "@research-assistant/" + name;
      if (metadata[section]?.[key] !== undefined) metadata[section][key] = "file:" + archive;
    }
    metadata.scripts = {typecheck: "tsc -p tsconfig.json", build: "vite build"};
    metadata.dependencies["@research-assistant/core"] = "file:" + core;
    metadata.dependencies["@research-assistant/data"] = "file:" + data;
    delete metadata.dependencies["@research-assistant/writing"];
    metadata.dependencies["@research-assistant/workbench-sdk"] = "file:" + sdk;
    if (commonComponents) metadata.dependencies["@research-assistant/common-components"] = "file:" + commonComponents;
    await json(path.join(stagedProject, "package.json"), metadata);
    // pnpm 11 reads overrides from workspace settings, including for a standalone
    // project. Keep this workspace outside the repository and resolve transitive
    // public package requests to the exact tarballs we just compiled and packed.
    const patch = role === "source" ? {id: "pdfjs-dist@6.1.200", file: "patches/pdfjs-dist@6.1.200.patch"}
      : role === "project" ? {id: "@codemirror/autocomplete@6.20.3", file: "patches/@codemirror__autocomplete@6.20.3.patch"} : undefined;
    await fs.writeFile(path.join(stagedProject, "pnpm-workspace.yaml"), [
      "packages:", "  - .", "overrides:",
    ...[...pinnedEdges].sort().map(([key, value]) => "  " + JSON.stringify(key) + ": " + JSON.stringify(value)),
      "  '@research-assistant/core': " + JSON.stringify("file:" + core),
      "  '@research-assistant/data': " + JSON.stringify("file:" + data),
      ...(commonComponents ? ["  '@research-assistant/common-components': " + JSON.stringify("file:" + commonComponents)] : []),
      ...[...backendArchives].map(([name, archive]) => "  " + JSON.stringify("@research-assistant/" + name) + ": " + JSON.stringify("file:" + archive)),
      ...(patch ? ["patchedDependencies:", "  " + JSON.stringify(patch.id) + ": " + JSON.stringify(patch.file)] : []), "",
    ].join("\n"));
    if (patch) {
      const original = await fs.readFile(path.join(root, patch.file));
      await fs.mkdir(path.join(stagedProject, "patches"));
      await fs.writeFile(path.join(stagedProject, patch.file), original);
      receipt.patch = {file: patch.file, sha256: digest(original), stagedSha256: digest(await fs.readFile(path.join(stagedProject, patch.file)))};
    }
    // Resolve the existing cache before changing cwd. pnpm 11's default store
    // can differ in the isolated project; only content-addressed dependencies,
    // never workspace source aliases, are shared with that project.
    const storeDir = (await run("store-path", "pnpm", ["store", "path"])).trim();
    if (!path.isAbsolute(storeDir) || /[\r\n]/u.test(storeDir)) throw new Error("frontend_package_store_invalid");
    receipt.storeDir = storeDir;
    await run("install", "pnpm", ["--store-dir", storeDir, "install", ...(offline ? ["--offline"] : []), "--ignore-scripts"], stagedProject);
    const installedTree = JSON.parse(await run("installed-locked-tree", "pnpm", ["list", "--lockfile-only", "--depth", "Infinity", "--json"], stagedProject));
    const workspaceRegistry = new Set(registry);
    registry.clear();
    for (const project of installedTree) visitLocked(project, project.name, false);
    const unexpected = [...registry].filter(value => !workspaceRegistry.has(value));
    if (unexpected.length) throw new Error("frontend_dependency_not_in_workspace_lock: " + unexpected.join(", "));
    if (!lockBytes.equals(await fs.readFile(path.join(root, "pnpm-lock.yaml")))) throw new Error("frontend_workspace_lock_changed");
    receipt.dependencyLock.installedRegistry = [...registry].sort();
    const installedSdk = await import(pathToFileURL(path.join(stagedProject, "node_modules/@research-assistant/workbench-sdk/lib/index.js")).href);
    const manifestSource = await fs.readFile(path.join(production, "public/manifest.ts"), "utf8");
    const emittedManifest = path.join(stagedProject, "production-manifest.mjs");
    await fs.writeFile(emittedManifest, stripTypeScriptTypes(manifestSource, {mode: "transform", sourceMap: false}));
    const module = await import(pathToFileURL(emittedManifest).href);
    let manifest = installedSdk.decodePluginManifest({...module[profile.manifestExport], formatVersion: role === "project" || role === "source" ? 2 : 1, version: metadata.version,
      entry: "entry.js", styles: ["style.css"], uiRuntime: installedSdk.WORKBENCH_UI_RUNTIME});
    installedSdk.assertPluginCompatibility(manifest);
    let incompatible;
    try {installedSdk.assertPluginCompatibility({...manifest, apiVersion: 2});}
    catch (error) {if (error instanceof installedSdk.PluginPackageError) incompatible = error.diagnostic; else throw error;}
    if (incompatible?.code !== "plugin_api_incompatible" || incompatible.pluginId !== manifest.id) throw new Error("Incompatible API was not rejected with its plugin identity");
    receipt.compatibility = {accepted: {pluginId: manifest.id, apiVersion: manifest.apiVersion}, rejected: incompatible, entryEvaluated: false};
    await run("typecheck", "pnpm", ["exec", "tsc", "-p", "tsconfig.json", "--listFiles"], stagedProject);
    const loaded = await fs.readFile(path.join(receiptRoot, "typecheck.log"), "utf8");
    const compilerFiles = loaded.split(/\r?\n/u).filter(file => path.isAbsolute(file));
    // pnpm may resolve a third-party peer through an ancestor workspace when
    // that peer is intentionally optional for this plugin. Those declaration
    // files are still valid external dependencies; the boundary we must reject
    // is application source or an unbuilt first-party public package.
    const outsideStaging = compilerFiles.filter(file => !file.startsWith(staging + path.sep));
    const unbuiltOutside = outsideStaging.filter(file => !file.includes(`${path.sep}node_modules${path.sep}`));
    if (unbuiltOutside.length
      || /\/node_modules\/@research-assistant\/(?:core|data|writing|common-components)\/src\//u.test(loaded)) {
      throw new Error("plugin_type_closure_violation: application or unbuilt public source entered the independent consumer");
    }
    receipt.typecheck = {outsideStaging: outsideStaging.filter(file => !unbuiltOutside.includes(file))};
    await run("build", "pnpm", ["exec", "vite", "build"], stagedProject);
    const output = context.output;
    await fs.rm(output, {recursive: true, force: true});
    await fs.cp(path.join(stagedProject, "build"), output, {recursive: true});
    await fs.rename(path.join(output, "source-closure.json"), path.join(receiptRoot, "source-closure.json"));
    await fs.copyFile(path.join(stagedProject, "pnpm-lock.yaml"), path.join(receiptRoot, "installed-pnpm-lock.yaml"));
    // Audit only libraries actually bundled by the production graph. Shared
    // Core libraries stay external and retain their existing Core distribution.
    const closure = JSON.parse(await fs.readFile(path.join(receiptRoot, "source-closure.json"), "utf8"));
    if (role === "project") {
      await fs.rename(path.join(output, "worker-source-closure.json"), path.join(receiptRoot, "worker-source-closure.json"));
      const worker = JSON.parse(await fs.readFile(path.join(receiptRoot, "worker-source-closure.json"), "utf8"));
      if (!worker.modules.includes(path.join(stagedProject, "src", codeCheck, "overleafCodeCheck.worker.ts"))) throw new Error("writing_worker_build_closure_missing");
      closure.modules = [...new Set([...closure.modules, ...worker.modules])];
    }
    const libraries = new Map();
    for (const source of closure.modules.filter(file => file.includes("/node_modules/"))) {
      let directory = path.dirname(source.split("?")[0]);
      let found = false;
      while (directory.startsWith(stagedProject + path.sep)) {
        const metadataFile = path.join(directory, "package.json");
        const library = await fs.readFile(metadataFile, "utf8").then(JSON.parse, () => undefined);
        if (library?.name && library.version) {libraries.set(directory, library); found = true; break;}
        directory = path.dirname(directory);
      }
      if (!found) throw new Error("frontend_bundled_package_metadata_missing: " + source);
    }
    receipt.licenses = [];
    const firstPartyArtifacts = [];
    if (commonComponents) {
      firstPartyArtifacts.push(await verifyFirstPartyPublicArtifact("@research-assistant/common-components", {
        ...publicArchives.get("common-components"),
        installed: path.join(stagedProject, "node_modules/@research-assistant/common-components"),
      }, "common_components_public"));
    }
    if (firstPartyArtifacts.length) receipt.firstPartyPublicArtifacts = firstPartyArtifacts;
    for (const [directory, library] of libraries) {
      const resolvedDirectory = await fs.realpath(directory);
      if (firstPartyArtifacts.some(item => item.name === library.name && item.directory === resolvedDirectory)) continue;
      const licenses = (await fs.readdir(directory)).filter(name => /^licen[cs]e(?:\.|$)/iu.test(name));
      if (!licenses.length) {
        if (typeof library.license === "string" && library.license.trim()) {
          const target = path.join(output, "licenses", library.name, "LICENSE.txt");
          const bytes = Buffer.from(`SPDX-License-Identifier: ${library.license.trim()}\nDeclared in ${library.name}@${library.version} package.json.\n`, "utf8");
          await fs.mkdir(path.dirname(target), {recursive: true});
          await fs.writeFile(target, bytes);
          receipt.licenses.push({name: library.name, version: library.version, file: path.relative(output, target), sha256: digest(bytes)});
          continue;
        }
        throw new Error("frontend_bundled_license_missing: " + library.name);
      }
      for (const name of licenses) {
        const bytes = await fs.readFile(path.join(directory, name));
        const file = path.posix.join("licenses", library.name.replaceAll("/", "_") + "-" + library.version, name);
        await fs.mkdir(path.dirname(path.join(output, file)), {recursive: true});
        await fs.writeFile(path.join(output, file), bytes);
        receipt.licenses.push({name: library.name, version: library.version, license: library.license, file, sha256: digest(bytes)});
      }
    }
    if (role === "project") {
      for (const name of ["COPYING", "OVERLEAF_CODE_CHECK_NOTICE.md", "overleafCodeCheck.worker.ts"]) {
        const source = path.join(production, codeCheck, name), bytes = await fs.readFile(source);
        const frozen = receipt.sources.find(value => value.file === path.relative(root, source));
        if (frozen?.sha256 !== digest(bytes)) throw new Error("writing_code_check_source_changed");
        const file = path.posix.join("licenses/overleaf-code-check", name);
        await fs.mkdir(path.dirname(path.join(output, file)), {recursive: true});
        await fs.writeFile(path.join(output, file), bytes);
        receipt.licenses.push({name: "overleaf-code-check", version: "28ad3b03b71cb4311decdcb55c36b33ec10d72db", license: "AGPL-3.0-only", file, sha256: digest(bytes)});
      }
    }
    if (role === "source" || role === "project") {
      const native = role === "source"
       ? await buildSourceRuntimeHost(project, output, staging, metadata.version, manifest.id, profile.nativeCapabilities, profile.nativeOperations ?? [])
       : await buildProjectRuntimeHost(project, output, staging, metadata.version, manifest.id, profile.nativeCapabilities, profile.nativeOperations ?? []);
      const nativeManifest = native.nativeManifest;
      const capabilities = [...manifest.provides, ...nativeManifest.provides];
      if (profile.pluginData !== undefined) {
        const pluginData = profile.pluginData;
        const hashFile = async (relative: string) => digest(await fs.readFile(path.join(output, relative)));
        const migrations = await Promise.all((pluginData.migrations ?? []).map(async (entry: {version: number; path: string}) => ({
          version: entry.version, path: entry.path, sha256: await hashFile(entry.path),
        })));
        const bundled = await buildStatementsBundle(
          output,
          (pluginData.statements ?? []) as readonly {id: string; path: string; access: string; parameters: readonly unknown[]; columns: readonly unknown[]}[],
          migrations.map(entry => entry.path),
        );
        const dataDeclaration = {
          ...(pluginData.adopts?.length ? {adopts: pluginData.adopts} : {}),
          ...(pluginData.foreignKeyTargets?.length ? {foreignKeyTargets: pluginData.foreignKeyTargets} : {}),
          ...(pluginData.triggers?.length ? {triggers: pluginData.triggers} : {}),
          ...(pluginData.views?.length ? {views: pluginData.views} : {}),
          ...(pluginData.reads?.length ? {reads: pluginData.reads} : {}),
          migrations,
          ...(bundled === undefined ? {} : {statementsBundle: bundled.statementsBundle}),
          statements: bundled === undefined ? [] : bundled.statements,
          operations: pluginData.operations ?? [],
          ...(pluginData.onDelete?.length ? {onDelete: pluginData.onDelete} : {}),
          ...(pluginData.participants?.length ? {participants: pluginData.participants} : {}),
          ...(pluginData.backgroundWork === undefined ? {} : {backgroundWork: pluginData.backgroundWork}),
          ...(pluginData.modelTransforms === undefined ? {} : {modelTransforms: pluginData.modelTransforms}),
          ...(pluginData.fileResults === undefined ? {} : {fileResults: pluginData.fileResults}),
        };
        const builtBackend = profile.backendEntry === undefined
          ? undefined
          : await buildPluginBackend(project, output, staging, profile.backendEntry, pluginBackendProtocolVersion(profile.backendProtocolVersion));
        const backendDeclaration = builtBackend?.declaration ?? profile.backend;
        if (builtBackend !== undefined) {
          receipt.backendBuild = {status: "passed", entry: builtBackend.entry, bytes: builtBackend.bytes,
            protocolVersion: builtBackend.declaration.protocolVersion};
        }
        const backendSdk = await import(pathToFileURL(path.join(root, ".dependencies/sdk/web/workbench-backend-sdk/lib/plugin-data.js")).href);
        backendSdk.decodePluginData(dataDeclaration, (field: string) => {throw new Error(`plugin_data_declaration_invalid: ${field}`);},
          (value: unknown) => String(value), capabilities.map(item => item.id), backendDeclaration !== undefined);
        manifest = installedSdk.decodePluginManifest({...manifest, formatVersion: 3, native: nativeManifest.native,
          ...(backendDeclaration === undefined ? {} : {backend: backendDeclaration}), data: dataDeclaration, provides: capabilities,
          // What the package offers Agent sessions, as the package declares it; Core checks it with the data.
          ...(profile.agent === undefined ? {} : {agent: profile.agent})});
      } else {
        manifest = installedSdk.decodePluginManifest({...manifest, formatVersion: 2, native: nativeManifest.native,
          provides: capabilities});
      }
      installedSdk.assertPluginCompatibility(manifest);
      receipt.nativeBuild = {status: "passed", kind: "typescript-node-host", manifest: nativeManifest,
        entry: native.nativeEntry, bytes: native.bytes, resources: path.relative(output, native.dataOutput).split(path.sep).join("/")};
    } else if (projectFiles) {
      const native = await buildNativePlugin(role, ["--offline", ...(projectFiles ? ["--project-files"] : [])]);
      if (native.status !== "passed") throw new Error(profile.label + "_native_build_failed");
      const nativeManifest = JSON.parse(await fs.readFile(path.join(native.packageRoot, "manifest.json"), "utf8"));
       assertNativeBuildManifest(nativeManifest, profile.nativeBuild);
      const nativeReceipt = native.receipt;
      receipt.nativeBuild = {receipt: nativeReceipt, sha256: digest(await fs.readFile(nativeReceipt)), artifacts: native.artifacts};
      for (const artifact of native.artifacts.filter(value => value.file !== "manifest.json")) {
        const bytes = await fs.readFile(path.join(native.packageRoot, artifact.file));
        if (digest(bytes) !== artifact.sha256) throw new Error(profile.label + "_native_artifact_changed");
        const target = path.join(output, artifact.file);
        if (await fs.lstat(target).then(() => true, () => false)) throw new Error(profile.label + "_native_artifact_collision");
        await fs.mkdir(path.dirname(target), {recursive: true});
        await fs.copyFile(path.join(native.packageRoot, artifact.file), target);
        await fs.chmod(target, (await fs.stat(path.join(native.packageRoot, artifact.file))).mode & 0o777);
        if (digest(await fs.readFile(target)) !== artifact.sha256) throw new Error(profile.label + "_native_copy_changed");
      }
      const capabilities = [...manifest.provides, ...nativeManifest.provides];
      manifest = installedSdk.decodePluginManifest({...manifest, formatVersion: 2, native: nativeManifest.native,
        provides: capabilities});
      if (manifest.provides.length !== capabilities.length || capabilities.some((capability, index) =>
        manifest.provides[index]?.id !== capability.id || manifest.provides[index]?.version !== capability.version))
        throw new Error(profile.label + "_combined_profile_mismatch");
      installedSdk.assertPluginCompatibility(manifest);
    }
    await json(path.join(output, "manifest.json"), manifest);
    receipt.compatibility.finalManifest = {pluginId: manifest.id, apiVersion: manifest.apiVersion,
      formatVersion: manifest.formatVersion, ...(manifest.native ? {nativeProtocolVersion: manifest.native.protocolVersion} : {})};
    receipt.compatibility.sdkMetadataOnly = true;
    receipt.compatibility.coreNativeLoaderVerified = false;
    receipt.artifacts = [];
    let entries = 0;
    async function audit(directory) {
      for (const name of (await fs.readdir(directory)).sort()) {
        if (++entries > 4096) throw new Error("frontend_output_exceeds_4096_entries");
        const file = path.join(directory, name), info = await fs.lstat(file);
        if (info.isSymbolicLink()) throw new Error("frontend_output_symlink");
        if (info.isDirectory()) await audit(file);
        else if (info.isFile()) {
          if (info.size > 64 * 1024 * 1024) throw new Error("frontend_output_resource_exceeds_64mib");
          receipt.artifacts.push({file: path.relative(output, file).split(path.sep).join("/"), bytes: info.size, mode: info.mode & 0o777, sha256: digest(await fs.readFile(file))});
        }
        else throw new Error("frontend_output_not_regular");
      }
    }
    await audit(output);
    if (role === "project") {
      const workers = receipt.artifacts.filter(value => /^assets\/overleafCodeCheck\.worker-[^.]+\.js$/u.test(value.file));
      if (workers.length !== 1) throw new Error("writing_code_check_artifact_missing");
      receipt.worker = {source: path.posix.join("src", codeCheck, "overleafCodeCheck.worker.ts"),
        artifact: workers[0], closure: path.join(receiptRoot, "worker-source-closure.json")};
    }
    if (receipt.artifacts.reduce((sum, value) => sum + value.bytes, 0) > 256 * 1024 * 1024) throw new Error("frontend_package_exceeds_256mib");
    receipt.publicArtifacts = await Promise.all(["core", "data", "workbench-sdk", ...backendArchives.keys()].map(async name => ({file: name + ".tgz", sha256: digest(await fs.readFile(path.join(receiptRoot, name + ".tgz")))})));
    receipt.status = "passed";
    receipt.output = output;
  } catch (error) {
    receipt.status = "failed";
    receipt.error = error instanceof Error ? error.message : String(error);
    process.exitCode = 1;
  } finally {
    await json(path.join(receiptRoot, "receipt.json"), receipt);
    if (receipt.error) console.error(receipt.error);
  }

  return receipt;
}
