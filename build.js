/* Builds the website.
   Run:  node build.js
   It reads the text in /data, puts it into the page templates in /src,
   and writes finished HTML pages into /docs. GitHub Pages serves /docs.
   It needs Node.js 18 or newer and no other packages. */

const fs = require("fs");
const path = require("path");
const root = __dirname;
const out = path.join(root, "docs");

// 1. Read all content files. A typing mistake in one of them stops the build with a clear message.
const load = (name) => {
  const file = path.join(root, "data", name + ".json");
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { console.error(`\nProblem in data/${name}.json: ${err.message}\nCheck for a missing comma or quote mark.\n`); process.exit(1); }
};
const data = Object.fromEntries(["site", "themes", "datasets", "publications", "people", "news", "join"].map((k) => [k, load(k)]));

// 2. When "demo" is false, drop every entry that is still waiting for information.
if (!data.site.demo) for (const k of ["people", "news"]) data[k] = data[k].filter((x) => !x.pending);

// 3. Check the links between files, so a wrong DOI or theme is caught here and not by a visitor.
const problems = [];
const dois = new Set(data.publications.map((p) => p.doi));
const themeIds = new Set(data.themes.map((t) => t.id));
data.publications.forEach((p) => themeIds.has(p.theme) || problems.push(`publications.json: unknown theme "${p.theme}" on "${p.title}"`));
data.themes.forEach((t) => t.picks.forEach((d) => dois.has(d) || problems.push(`themes.json: "${t.id}" lists ${d}, which is not in publications.json`)));
data.datasets.forEach((d) => dois.has(d.doi) || problems.push(`datasets.json: "${d.id}" uses ${d.doi}, which is not in publications.json`));
if (problems.length) { console.error("\nPlease fix:\n- " + problems.join("\n- ") + "\n"); process.exit(1); }

// 4. Write the pages.
const pages = require("./src/pages.js")(data);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "fonts"), { recursive: true });
for (const [name, html] of Object.entries(pages)) fs.writeFileSync(path.join(out, name), html);

// 5. Copy styles, script, fonts and pictures.
for (const f of ["styles.css", "site.js"]) fs.copyFileSync(path.join(root, "src", f), path.join(out, f));
fs.cpSync(path.join(root, "src", "fonts"), path.join(out, "fonts"), { recursive: true });
const images = path.join(root, "images");
if (fs.existsSync(images)) fs.cpSync(images, path.join(out, "images"), { recursive: true });
fs.writeFileSync(path.join(out, ".nojekyll"), ""); // tells GitHub Pages to serve the files as they are

// 6. Tell search engines what to do: hide the demo, list the real site.
const { url, demo } = data.site;
const list = Object.keys(pages).filter((p) => p !== "404.html");
if (url && !demo) {
  const base = url.replace(/\/$/, "");
  fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((p) => `  <url><loc>${base}/${p === "index.html" ? "" : p}</loc></url>`).join("\n")}\n</urlset>\n`);
  fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
}
console.log(`Built ${list.length} pages into docs/${demo ? " (demo mode)" : ""}. Open docs/index.html to look.`);
