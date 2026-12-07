import fs from "node:fs/promises";
import path from "node:path";

interface PackageManifest {
  readonly name?: string;
  readonly version?: string;
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
  readonly exports?: Readonly<Record<string, string | {readonly import?: string}>>;
}

/** Resolve the exact, directly declared packages from this plugin's own
 * node_modules. A package in a sibling checkout or ancestor is not a build
 * dependency of the plugin, even if Node's ordinary lookup can find it. */
export async function resolveProjectBackendAliases(project: string): Promise<readonly {readonly find: string; readonly replacement: string}[]> {
  const manifest = JSON.parse(await fs.readFile(path.join(project, "package.json"), "utf8")) as PackageManifest;
  const roots = new Map<string, {readonly root: string; readonly manifest: PackageManifest}>();
  for (const [name, version] of [["cborg", "7.0.0"], ["@noble/hashes", "2.4.0"]] as const) {
    const declared = manifest.dependencies?.[name] ?? manifest.devDependencies?.[name];
    if (declared !== version) throw new Error(`plugin_build_dependency_missing: declare ${name}@${version} in the plugin project`);
    const root = path.join(project, "node_modules", name);
    let installed: PackageManifest;
    try {installed = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8")) as PackageManifest;}
    catch (cause) {throw new Error(`plugin_build_dependency_missing: install ${name}@${version} in the plugin project`, {cause});}
    if (installed.name !== name || installed.version !== version)
      throw new Error(`plugin_build_dependency_version_mismatch: expected ${name}@${version}`);
    roots.set(name, {root, manifest: installed});
  }
  const cborg = roots.get("cborg")!;
  const target = async (name: string): Promise<string> => {
    const entry = cborg.manifest.exports?.[name];
    const value = typeof entry === "string" ? entry : entry?.import;
    if (typeof value !== "string" || !value.startsWith("./"))
      throw new Error(`plugin_build_dependency_export_missing: cborg ${name}`);
    const file = path.resolve(cborg.root, value);
    if (!file.startsWith(cborg.root + path.sep) || !(await fs.stat(file).then(stat => stat.isFile(), () => false)))
      throw new Error(`plugin_build_dependency_export_missing: cborg ${name}`);
    return file;
  };
  return [
    {find: "cborg/json", replacement: await target("./json")},
    {find: "cborg", replacement: await target(".")},
    {find: "@noble/hashes", replacement: roots.get("@noble/hashes")!.root},
  ];
}
