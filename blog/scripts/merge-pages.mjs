import { copyFile, cp, readdir, readFile, writeFile } from "node:fs/promises";

const blog = new URL("../dist/", import.meta.url);
const pages = new URL("../../public/", import.meta.url);
const base = "/bravo-study-pcpe";

function withBase(path) {
  if (path.startsWith("//") || path === base || path.startsWith(base + "/")) return path;
  return base + path;
}

// Astro prefixes compiled assets itself. Astro Modular also emits root-relative
// links and runtime endpoints, which need the GitHub project-site prefix.
async function prefixThemeUrls(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = new URL(encodeURIComponent(entry.name) + (entry.isDirectory() ? "/" : ""), directory);
    if (entry.isDirectory()) {
      await prefixThemeUrls(path);
      continue;
    }
    if (!/\.(html|js|json)$/.test(entry.name)) continue;
    let content = await readFile(path, "utf8");
    if (entry.name.endsWith(".html")) {
      content = content.replace(/(\b(?:href|src|poster|action|content)=["'])(\/[^"'<>]*)(?=["'])/g,
        (_, attribute, url) => attribute + withBase(url));
    }
    content = content.replace(/(["'`])(\/(?:api\/[^"'\s]+\.json|favicon(?:-dark|-light)?\.png|graph\/graph-data\.json))\1/g,
      (_, quote, url) => quote + withBase(url) + quote);
    if (entry.name.endsWith(".json")) {
      content = content.replace(/("url"\s*:\s*")(\/[^"]*)/g,
        (_, attribute, url) => attribute + withBase(url));
    }
    await writeFile(path, content);
  }
}

await prefixThemeUrls(blog);
await copyFile(new URL("index.html", pages), new URL("biblioteca.html", pages));
await cp(blog, pages, { recursive: true });
