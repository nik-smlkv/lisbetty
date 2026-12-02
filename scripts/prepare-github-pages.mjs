import { copyFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { resolveConfig } from "vite";

// Read the same resolved base and output directory used by npm run build.
const config = await resolveConfig({}, "build");
const output = config.build.outDir;
const base = config.base.replace(/\/$/, "");
const routes = [
  "cv",
  "cases/pro",
  "cases/cryptify",
  "cases/ifcc",
  "cases/dana-mall",
  "cases/sopen-park",
  "cases/smart-home",
  "cases/smart-home/registration",
  "cases/smart-home/home-screen",
  "cases/smart-home/requests",
];

// Public files referenced by runtime data are outside Vite's import graph.
const publicPath = /(["'`])(\/(?:assets\/|fonts\/|cases\/[^"'\x60\\\s]*\.[a-z0-9]+|elizaveta-gribovskaya-cv\.pdf))/gi;
if (base) {
  const assets = join(output, "assets");
  for (const name of await readdir(assets)) {
    if (!name.endsWith(".js")) continue;
    const file = join(assets, name);
    const code = await readFile(file, "utf8");
    await writeFile(file, code.replace(publicPath, (_, quote, path) => quote + base + path));
  }
}

const index = join(output, "index.html");
await copyFile(index, join(output, "404.html"));
await writeFile(join(output, ".nojekyll"), "");
for (const route of routes) {
  const directory = join(output, route);
  await mkdir(directory, { recursive: true });
  await copyFile(index, join(directory, "index.html"));
}
