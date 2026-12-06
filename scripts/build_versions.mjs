// Build the earlier explorers (archive/*.jsx) into viewable pages for GitHub Pages.
//
// Each archived version was a React component made as a claude.ai artifact. This script bundles
// each one with React into versions/assets/, and writes versions/<id>/index.html with a bar
// that links the versions in series (previous, next, current, all versions, source).
// The text for each version comes from site/versions.json, which build_site.py also uses for
// the "Previous versions" section of the current page.
//
// Run from the repository root:  npm install && npm run build:versions

import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "https://github.com/zebrapul/biomass-timeline";
const info = JSON.parse(readFileSync(join(ROOT, "site/versions.json"), "utf8"));
const versions = info.previous;
const total = info.current.number;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// 1. One small entry file per version, bundled together so React is shared in one chunk.
const tmp = join(ROOT, ".build");
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
const entryPoints = {};
for (const v of versions) {
  const f = join(tmp, `${v.id}.jsx`);
  writeFileSync(f, `import { createRoot } from "react-dom/client";
import App from ${JSON.stringify(join(ROOT, v.source))};
createRoot(document.getElementById("root")).render(<App />);
`);
  entryPoints[v.id] = f;
}
const outdir = join(ROOT, "versions/assets");
rmSync(outdir, { recursive: true, force: true });
await build({
  entryPoints,
  outdir,
  bundle: true,
  splitting: true,
  format: "esm",
  minify: true,
  jsx: "automatic",
  target: "es2019",
  entryNames: "[name]",
  chunkNames: "shared-[hash]",
  define: { "process.env.NODE_ENV": '"production"' },
  nodePaths: [join(ROOT, "node_modules")],
  legalComments: "eof",
  logLevel: "warning",
});
copyFileSync(join(ROOT, "node_modules/react/LICENSE"), join(outdir, "react-LICENSE.txt"));
rmSync(tmp, { recursive: true, force: true });

// 2. A page per version, with the series bar.
const css = `
body{margin:0;background:#0a0f0d}
.ver-bar{font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#e4ece7;background:#16231d;border-bottom:1px solid #2c3d34}
.ver-in{max-width:1000px;margin:0 auto;padding:10px 20px}
.ver-bar a{color:#9fd8b2}
.ver-top{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:baseline}
.ver-tag{font-weight:600}
.ver-date{color:#c6d3cb}
.ver-flag{background:#5a3b12;color:#ffd9a3;border-radius:4px;padding:0 6px;font-size:12px;font-weight:600}
.ver-nav{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:2px}
.ver-nav .off{color:#6f8178}
.ver-bar details{margin-top:4px}
.ver-bar summary{cursor:pointer;color:#c6d3cb}
.ver-bar details p{margin:6px 0;max-width:820px}`;

for (const [i, v] of versions.entries()) {
  const prev = versions[i - 1];
  const next = versions[i + 1];
  const prevLink = prev ? `<a href="../${prev.id}/">← Version ${prev.number}</a>` : `<span class="off">← No earlier version</span>`;
  const nextLink = next ? `<a href="../${next.id}/">Version ${next.number} →</a>` : `<a href="../../">Version ${total} (current) →</a>`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Version ${v.number}: ${esc(v.title)} (${esc(v.made)}) · Earth's biomass through time (superseded)</title>
<meta name="description" content="An earlier, superseded version of the explorer of Earth's biomass through time, kept as a record.">
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<style>${css}</style>
</head>
<body>
<nav class="ver-bar" aria-label="Versions">
<div class="ver-in">
<div class="ver-top"><span class="ver-tag">Version ${v.number} of ${total}: ${esc(v.title)}</span><span class="ver-date">${esc(v.made)}</span><span class="ver-flag">Superseded</span><a href="../../">Go to the current version</a></div>
<div class="ver-nav">${prevLink}${nextLink}<a href="../../#site-versions">All versions</a><a href="${REPO}/blob/main/${v.source}">Source code</a></div>
<details><summary>About this version</summary>
<p>${esc(v.what)}</p>
<p><b>Later corrected:</b> ${esc(v.corrected)}</p>
<p>Kept as it was so the changes can be traced. Its numbers should not be used; see the current version for the estimates.</p>
</details>
</div>
</nav>
<div id="root"></div>
<script type="module" src="../assets/${v.id}.js"></script>
</body>
</html>
`;
  mkdirSync(join(ROOT, "versions", v.id), { recursive: true });
  writeFileSync(join(ROOT, "versions", v.id, "index.html"), html);
}
console.log(`built ${versions.length} version pages`);
