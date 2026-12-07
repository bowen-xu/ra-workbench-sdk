import fs from "node:fs/promises";
import path from "node:path";
import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";

export interface BuiltPluginBackend {
  readonly declaration: {readonly protocolVersion: 1 | 2; readonly entry: "backend/main.mjs"};
  readonly entry: "backend/main.mjs";
  readonly bytes: number;
}

export function pluginBackendProtocolVersion(value: unknown = 1): 1 | 2 {
  if (value !== 1 && value !== 2) throw new Error("plugin_backend_protocol_version_invalid");
  return value;
}

/** Bundle a plugin's Node backend entry into a single executable ESM file at
 * `backend/main.mjs`. Node built-ins stay external; installed SDK libraries
 * under `.dependencies/sdk/web/` resolve by package directory name. */
export async function buildPluginBackend(
  project: string,
  output: string,
  staging: string,
  entryRelativePath: string,
  requestedProtocolVersion: 1 | 2 = 1,
): Promise<BuiltPluginBackend> {
  const protocolVersion = pluginBackendProtocolVersion(requestedProtocolVersion);
  const normalized = path.posix.normalize(entryRelativePath.replaceAll("\\", "/"));
  if (entryRelativePath.length === 0 || path.isAbsolute(entryRelativePath)
    || normalized === "." || normalized === ".." || normalized.startsWith("../")) {
    throw new Error(`plugin_backend_entry_invalid: ${entryRelativePath}`);
  }
  const sourceEntry = path.resolve(project, normalized);
  if (!sourceEntry.startsWith(project + path.sep)) {
    throw new Error(`plugin_backend_entry_invalid: ${entryRelativePath}`);
  }
  const require = createRequire(path.join(project, "package.json"));
  const vite = await import(pathToFileURL(require.resolve("vite")).href) as {
    build(options: Record<string, unknown>): Promise<unknown>;
  };
  const sdkWeb = path.join(project, ".dependencies/sdk/web");
  const sdkAliases: {readonly find: string; readonly replacement: string}[] = [];
  const entries = await fs.readdir(sdkWeb, {withFileTypes: true}).catch(() => []);
  for (const item of entries) {
    if (!item.isDirectory()) continue;
    const lib = path.join(sdkWeb, item.name, "lib");
    const exists = await fs.stat(lib).then(info => info.isDirectory(), () => false);
    if (exists) sdkAliases.push({find: `@research-assistant/${item.name}`, replacement: lib});
  }
  const backendOutput = path.join(staging, "plugin-backend");
  await fs.rm(backendOutput, {recursive: true, force: true});
  await fs.mkdir(backendOutput, {recursive: true});
  const previousNodeEnv = process.env.NODE_ENV;
  try {
    await vite.build({
      configFile: false,
      root: project,
      logLevel: "warn",
      resolve: {preserveSymlinks: true, alias: sdkAliases},
      build: {
        emptyOutDir: true,
        outDir: backendOutput,
        target: "node22",
        lib: {entry: sourceEntry, formats: ["es"], fileName: () => "main.mjs"},
        rollupOptions: {external: (id: string) => id.startsWith("node:")},
        minify: false,
      },
    });
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  }
  const entry = "backend/main.mjs" as const;
  const executable = path.join(output, entry);
  await fs.mkdir(path.dirname(executable), {recursive: true});
  await fs.writeFile(
    executable,
    Buffer.concat([Buffer.from("#!/usr/bin/env node\n"), await fs.readFile(path.join(backendOutput, "main.mjs"))]),
    {mode: 0o755},
  );
  await fs.chmod(executable, 0o755);
  return {declaration: {protocolVersion, entry}, entry, bytes: (await fs.stat(executable)).size};
}
