import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";
const cache = new Map();
const native = createRequire(import.meta.url);
export function load(file) {
  file = path.resolve(file);
  if (!fs.existsSync(file)) file = path.join(file.replace(/\.ts$/, ""), "index.ts");
  if (cache.has(file)) return cache.get(file);
  const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const loaded = { exports: {} };
  cache.set(file, loaded.exports);
  vm.runInNewContext(compiled, { module: loaded, exports: loaded.exports, process, Buffer, crypto: globalThis.crypto,
    require(name) {
      if (name === "server-only") return {};
      if (name === "next/headers") return { cookies: () => { throw new Error("No request context in integration tests"); } };
      if (!name.startsWith(".")) return native(name);
      return load(path.resolve(path.dirname(file), `${name}.ts`));
    },
  }, { filename: file });
  return loaded.exports;
}
