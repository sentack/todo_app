import { realpathSync } from "node:fs";
import { dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

// cPanel's Node.js App symlinks node_modules to a virtualenv outside the
// project. Turbopack needs a root that contains both.
const dir = dirname(fileURLToPath(import.meta.url));
let modules = dir;
try {
  modules = realpathSync(join(dir, "node_modules"));
} catch {
  // node_modules not installed yet: use the project folder.
}
const a = dir.split(sep);
const b = modules.split(sep);
let i = 0;
while (i < a.length && a[i] === b[i]) i++;
const root = a.slice(0, i).join(sep) || sep;

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root },
  outputFileTracingRoot: root,
  experimental: {
    // One build worker: the host caps processes+threads at 100.
    cpus: 1,
  },
};

export default nextConfig;
