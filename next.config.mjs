import { realpathSync } from "node:fs";
import { dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

// Thread limits for shared cPanel hosting: the account is capped at 100
// processes+threads and the server has 32 CPUs, so default pool sizes overflow.
// Set on process.env (not nextConfig.env, which would inline them into the
// client bundle). ??= lets values from cPanel or CI win.
// Rust (Turbopack/SWC) thread pool during the build.
process.env.RAYON_NUM_THREADS ??= "2";
// Node's libuv thread pool in processes Next starts after this (build
// workers). The current process's pool is already running by now.
process.env.UV_THREADPOOL_SIZE ??= "2";
// sharp/libvips image optimization threads.
process.env.VIPS_CONCURRENCY ??= "1";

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
    // One build worker instead of one per CPU (31 processes), which hits the
    // 100 process/thread cap with "spawn node EAGAIN".
    cpus: 1,
  },
};

export default nextConfig;
