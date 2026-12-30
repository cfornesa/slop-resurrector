import { access, readFile, readdir } from "../node-file-layer.js";
import { join } from "../node-file-layer.js";

export type EcosystemDependencyState = {
  packageFile: string | null;
  lockFile: string | null;
  declaredCount: number | null;
  installedCount: number | null;
  state: "INSTALLED" | "PARTIAL" | "NOT-INSTALLED" | "NO-PACKAGE-FILE" | "UNKNOWN";
};
export type DependencyState = { javascript: EcosystemDependencyState; python: EcosystemDependencyState };

async function exists(path: string): Promise<boolean> {
  try { await access(path); return true; } catch { return false; }
}

function stateFor(packageFile: string | null, lockFile: string | null, declaredCount: number | null, installedCount: number | null): EcosystemDependencyState {
  if (!packageFile) return { packageFile: null, lockFile: null, declaredCount: 0, installedCount: 0, state: "NO-PACKAGE-FILE" };
  if (declaredCount === null || installedCount === null) return { packageFile, lockFile, declaredCount, installedCount, state: "UNKNOWN" };
  const state = installedCount === declaredCount ? "INSTALLED" : installedCount === 0 ? "NOT-INSTALLED" : "PARTIAL";
  return { packageFile, lockFile, declaredCount, installedCount, state };
}

export function jsNames(data: Record<string, unknown>): string[] {
  const names = new Set<string>();
  for (const key of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
    const deps = data[key];
    if (deps && typeof deps === "object" && !Array.isArray(deps)) for (const name of Object.keys(deps)) names.add(name);
  }
  return [...names].sort();
}

export function pythonNames(files: Array<{ name: string; text: string }>): { names: string[]; unknown: boolean } {
  const names = new Set<string>();
  let found = false;
  let unreadableName = false;
  for (const file of files) {
    if (file.name === "requirements.txt" || /^requirements.*\.txt$/.test(file.name)) {
      found = true;
      for (const line of file.text.split(/\r?\n/)) {
        const match = line.match(/^\s*([A-Za-z0-9][A-Za-z0-9._-]*)\s*(?:\[[^\]]+\])?\s*(?:[<=>!~;\s]|$)/);
        const entry = line.trim();
        if (entry && !entry.startsWith("#") && !entry.startsWith("-") && match) names.add(match[1]!);
        else if (entry && !entry.startsWith("#") && !entry.startsWith("-")) unreadableName = true;
      }
    } else if (file.name === "setup.py" || file.name === "setup.cfg") {
      found = true;
      const keys = /\b(install_requires|extras_require)\s*(=|\.\s*\w+|\[)/g;
      if (file.name === "setup.py") {
        for (const match of file.text.matchAll(keys)) {
          const rest = file.text.slice(match.index! + match[0].length);
          const list = match[2] === "=" ? rest.match(/^\s*\[([^\]]*)\]/) : null;
          const dict = match[2] === "=" && match[1] === "extras_require" ? rest.match(/^\s*\{([^}]*)\}/) : null;
          const literalList = /^\s*(?:(?:'[^'\n]*'|"[^"\n]*")\s*,?\s*)*$/;
          let lists: string[] = [];
          if (list && literalList.test(list[1]!) && /^\s*(?:[,)}]|$)/.test(rest.slice(list[0].length))) lists = [list[1]!];
          else if (dict && /^\s*(?:[,)}]|$)/.test(rest.slice(dict[0].length))) {
            const entries = dict[1]!.matchAll(/(?:'[^'\n]*'|"[^"\n]*")\s*:\s*\[([^\]]*)\]\s*,?\s*/g);
            let consumed = "";
            for (const entry of entries) { consumed += entry[0]; lists.push(entry[1]!); }
            if (consumed.trim() !== dict[1]!.trim() || lists.some(l => !literalList.test(l))) { unreadableName = true; continue; }
          } else { unreadableName = true; continue; }
          for (const values of lists) for (const item of values.matchAll(/'([^']*)'|"([^"]*)"/g)) {
            const name = (item[1] ?? item[2])?.match(/^[A-Za-z0-9][A-Za-z0-9._-]*/)?.[0];
            if (name) names.add(name); else unreadableName = true;
          }
        }
      } else {
        let section = ""; let reading = false;
        for (const line of file.text.split(/\r?\n/)) {
          const header = line.match(/^\s*\[([^\]]+)\]/);
          if (header) { section = header[1]!; reading = false; continue; }
          const key = line.match(/^([A-Za-z0-9_-]+)\s*=\s*(.*)/);
          if (key) reading = (section === "options" && ["install_requires", "extras_require"].includes(key[1]!)) || section === "options.extras_require";
          else if (!/^\s+\S/.test(line)) continue;
          if (!reading) continue;
          const value = (key ? key[2]! : line).trim();
          if (!value || value.startsWith("#")) continue;
          const name = value.match(/^[A-Za-z0-9][A-Za-z0-9._-]*/)?.[0];
          if (name) names.add(name); else unreadableName = true;
        }
      }
    } else if (file.name === "Pipfile.lock") {
      found = true;
      try {
        const data = JSON.parse(file.text) as Record<string, Record<string, unknown>>;
        for (const section of [data.default, data.develop]) for (const name of Object.keys(section ?? {})) names.add(name);
      } catch { return { names: [], unknown: true }; }
    } else if (["poetry.lock", "uv.lock"].includes(file.name)) {
      found = true;
      const re = /^name\s*=\s*["']([^"']+)["']/gm;
      for (const match of file.text.matchAll(re)) names.add(match[1]!);
    } else if (file.name === "pyproject.toml") {
      found = true;
      const text = file.text;
      const projectDeps = text.match(/(?:^|\n)dependencies\s*=\s*\[([\s\S]*?)\]/)?.[1];
      const poetry = text.match(/\[tool\.poetry\.dependencies\]([\s\S]*?)(?=\n\[|$)/)?.[1];
      const block = projectDeps ?? poetry;
      if (!block && /\[project\]/.test(text) && /dynamic\s*=\s*\[[^\]]*["']dependencies["']/.test(text)) unreadableName = true;
      if (block) {
        const re = projectDeps ? /["']([A-Za-z0-9][A-Za-z0-9._-]*)[^"']*["']/g : /^([A-Za-z0-9][A-Za-z0-9._-]*)\s*=/gm;
        for (const match of block.matchAll(re)) if (match[1] !== "python") names.add(match[1]!);
      }
    }
  }
  return { names: [...names].sort(), unknown: !found || unreadableName };
}

export function normalized(name: string): string { return name.toLowerCase().replace(/[-_.]+/g, "-"); }

export async function findSitePackages(repo: string): Promise<string[]> {
  const sitePackages: string[] = [];
  for (const env of [".venv", "venv", "env"]) {
    const root = join(repo, env);
    try {
      for (const version of await readdir(join(root, "lib"), { withFileTypes: true })) if (version.isDirectory() && version.name.startsWith("python")) sitePackages.push(join(root, "lib", version.name, "site-packages"));
      const windows = join(root, "Lib", "site-packages"); if (await exists(windows)) sitePackages.push(windows);
    } catch { /* this environment folder has no readable site-packages */ }
  }
  return sitePackages;
}

export async function detectDependencyState(repo: string): Promise<DependencyState> {
  const jsPackage = await exists(join(repo, "package.json")) ? "package.json" : null;
  let jsLock: string | null = null;
  for (const name of ["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "bun.lockb"]) if (await exists(join(repo, name))) { jsLock = name; break; }
  let javascript = stateFor(jsPackage, jsLock, jsPackage ? null : 0, jsPackage ? null : 0);
  if (jsPackage) {
    try {
      const data = JSON.parse(await readFile(join(repo, jsPackage), "utf8")) as Record<string, unknown>;
      const names = jsNames(data); let installed = 0;
      const validNames = names.every((name) => /^(?:@[A-Za-z0-9._-]+\/)?[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name));
      if (!validNames) javascript = stateFor(jsPackage, jsLock, names.length, null);
      else {
        for (const name of names) if (await exists(join(repo, "node_modules", ...name.split("/"), "package.json"))) installed++;
        javascript = stateFor(jsPackage, jsLock, names.length, installed);
      }
    } catch { javascript = stateFor(jsPackage, jsLock, null, null); }
  }

  const candidates = ["pyproject.toml", "setup.py", "setup.cfg", "requirements.txt", "Pipfile.lock", "poetry.lock", "uv.lock"];
  const pyFiles: Array<{ name: string; text: string }> = [];
  const pythonFiles = (await readdir(repo, { withFileTypes: true })).filter((entry) => entry.isFile() && (candidates.includes(entry.name) || /^requirements.*\.txt$/.test(entry.name))).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of pythonFiles) {
    try { pyFiles.push({ name: entry.name, text: await readFile(join(repo, entry.name), "utf8") }); } catch { /* unreadable input is represented as UNKNOWN below */ }
  }
  const packageFile = ["pyproject.toml", "setup.py", "setup.cfg", ...pythonFiles.map((file) => file.name).filter((name) => /^requirements.*\.txt$/.test(name)), "Pipfile.lock", "poetry.lock", "uv.lock"].find((name) => pythonFiles.some((file) => file.name === name)) ?? null;
  const lockFile = pythonFiles.find((file) => ["Pipfile.lock", "poetry.lock", "uv.lock"].includes(file.name))?.name ?? null;
  let python = stateFor(packageFile, lockFile, packageFile ? null : 0, packageFile ? null : 0);
  if (packageFile) {
    const parsed = pythonNames(pyFiles);
    if (pyFiles.length !== pythonFiles.length) parsed.unknown = true;
    let installedCount: number | null = 0;
    if (parsed.unknown) installedCount = null;
    else {
      const sitePackages = await findSitePackages(repo);
      if (!sitePackages.length && parsed.names.length) installedCount = 0;
      else for (const name of parsed.names) {
        const key = normalized(name); let present = false;
        for (const folder of sitePackages) {
          try { if ((await readdir(folder)).some((entry) => {
            const name = normalized(entry.replace(/\.(dist|egg)-info$/, ""));
            return name === key || name.startsWith(`${key}-`) || normalized(entry.split(".")[0]!) === key;
          })) { present = true; break; } } catch { /* ignore absent env */ }
        }
        if (present) installedCount++;
      }
    }
    python = stateFor(packageFile, lockFile, parsed.unknown ? null : parsed.names.length, installedCount);
  }
  return { javascript, python };
}

export function dependencyReason(state: DependencyState): string {
  const format = (name: string, item: EcosystemDependencyState) => `${name} ${item.state} (${item.installedCount ?? "unknown"}/${item.declaredCount ?? "unknown"}; package ${item.packageFile ?? "none"}; lock ${item.lockFile ?? "none"})`;
  return `Dependency state: ${format("JavaScript", state.javascript)}; ${format("Python", state.python)}.`;
}
