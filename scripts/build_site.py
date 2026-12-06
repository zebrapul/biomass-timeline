"""Build the standalone explorer page (index.html at the repository root) for GitHub Pages.

The explorer in explorer/index.html was written for the claude.ai Data artifact, whose runtime
supplies `d3`, a `dash` object that loads datasets and runs the page's drawings, and its design
tokens. This script wraps that same page with:
  - d3 v7, vendored in vendor/ (ISC licence, vendor/d3-LICENSE.txt);
  - a small stand-in for `dash` that loads explorer/data/*.json and reruns the drawings
    on load and on resize;
  - light and dark values for the design tokens the page uses;
  - the introduction (site/intro.html, after the page header) and the note on how the
    estimates were made (site/about.html, before the sources). Edit those files to change the text;
  - a "Previous versions" section at the bottom, from site/versions.json, linking to the
    earlier explorers that scripts/build_versions.mjs builds under versions/.

Run from anywhere after editing explorer/index.html:  python scripts/build_site.py
"""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATASETS = ["biomass_totals", "biomass_cells", "plant_changes", "human_era_facts", "biomass_sources"]

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Earth's biomass through time, by kingdom</title>
<link rel="icon" href="data:,">
<meta name="description" content="Interactive estimates of how much living matter Earth has held from 3.5 billion years ago to today, which groups of life held it, and how much humans have changed it.">
<meta property="og:type" content="website">
<meta property="og:title" content="Earth's biomass through time, by kingdom">
<meta property="og:description" content="How much living matter Earth has held from 3.5 billion years ago to today, which groups of life held it, and how much humans have changed it.">
<meta property="og:url" content="https://zebrapul.github.io/biomass-timeline/">
<meta property="og:image" content="https://zebrapul.github.io/biomass-timeline/figures/biomass_through_time_summary.png">
<meta name="twitter:card" content="summary_large_image">
<style>
:root{--color-fg:#1f2328;--color-fg-muted:#59636e;--color-bg:#ffffff;--color-panel:#f6f8fa;--color-border-line:#d1d9e0;
--font-anthropic-sans:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;--font-anthropic-serif:Georgia,"Times New Roman",serif;
--cds-font-size-caption:12px;--cds-font-size-body:15px;--cds-font-size-heading:18px;--cds-font-size-title:28px;--cds-font-weight-medium:600;
--cds-gap-xs:4px;--cds-gap-sm:8px;--cds-gap-md:12px;--cds-gap-lg:16px;--cds-gap-xl:32px;--cds-pad-lg:16px;--cds-radius:8px;
--cds-chart-grid:#e3e7eb;--cds-text-secondary:#59636e;--cds-surface-popover:#ffffff;--cds-border:#d1d9e0;--cds-shadow-popover:0 4px 14px rgba(0,0,0,.14);--link:#0969da}
@media (prefers-color-scheme: dark){:root{--color-fg:#e6edf3;--color-fg-muted:#9198a1;--color-bg:#0d1117;--color-panel:#151b23;--color-border-line:#30363d;
--cds-chart-grid:#262c34;--cds-text-secondary:#9198a1;--cds-surface-popover:#151b23;--cds-border:#30363d;--cds-shadow-popover:0 4px 14px rgba(0,0,0,.5);--link:#4493f8;
--tier-census:#deebf7;--tier-reconstruction:#9ecae1;--tier-order:#4292c6;--tier-speculative:#2f7ab9}}
.bm-tw .bm-table{min-width:620px}
.site-intro{background:var(--color-panel);border:1px solid var(--color-border-line);border-radius:var(--cds-radius);padding:var(--cds-pad-lg) 20px;margin:var(--cds-gap-lg) 0 var(--cds-gap-xl)}
.site-intro li{margin-bottom:6px}
.site-jump{font-size:var(--cds-font-size-caption);color:var(--color-fg-muted);margin-bottom:0}
.site-made{margin-top:var(--cds-gap-xl)}
.site-versions{margin-top:var(--cds-gap-xl)}
.site-ver-list{padding-left:1.4em}
.site-ver-list li{margin-bottom:12px;line-height:1.5}
.site-ver-src,.site-ver-fix{color:var(--color-fg-muted)}
html,body{margin:0;background:var(--color-bg);color:var(--color-fg);font-family:var(--font-anthropic-sans);font-size:var(--cds-font-size-body)}
.site{max-width:1000px;margin:0 auto;padding:28px 20px 48px}
.site a{color:var(--link)}
.site-foot{margin-top:40px;padding-top:16px;border-top:1px solid var(--color-border-line);color:var(--color-fg-muted);font-size:var(--cds-font-size-caption);line-height:1.5}
.dash-skeleton{opacity:.35}
.dash-select{font:inherit;font-size:var(--cds-font-size-body);padding:4px 8px;border:1px solid var(--color-border-line);border-radius:6px;background-color:var(--color-panel);color:var(--color-fg)}
</style>
<script src="vendor/d3.v7.9.2.min.js"></script>
<script>
// Stand-in for the claude.ai Data runtime: loads the datasets and runs the page's drawings.
window.dash = (function () {
  var store = {}, draws = {}, order = [];
  var ids = __DATASETS__;
  function data(id) { return store[id] || {status: 'loading', data: []}; }
  function run(name) {
    var fn = draws[name]; if (!fn) return;
    document.querySelectorAll('[data-draw="' + name + '"]').forEach(function (el) {
      try { fn(el); } catch (e) { console.error('drawing ' + name + ' failed', e); }
    });
  }
  function draw(name, fn) { if (fn) { if (!draws[name]) order.push(name); draws[name] = fn; } run(name); }
  function all() { order.forEach(run); }
  function start() {
    Promise.all(ids.map(function (id) {
      return fetch('explorer/data/' + id + '.json')
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (j) { store[id] = {status: 'ok', data: j.rows || j, meta: j.meta}; })
        .catch(function (e) { store[id] = {status: 'error', data: [], message: String(e)}; });
    })).then(all);
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(all, 150); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  return {data: data, draw: draw};
})();
</script>
</head>
<body>
<div class="site">
"""

FOOT = """
<footer class="site-foot">
<p>Earth's biomass through time, compiled December 2026. Data, code and method: <a href="https://github.com/zebrapul/biomass-timeline">biomass-timeline repository</a>.</p>
<p>Data, figure and text: <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Code: <a href="https://github.com/zebrapul/biomass-timeline/blob/main/LICENSE">MIT</a>. Please also cite the original papers for any values you reuse.</p>
</footer>
</div>
</body>
</html>
"""


# Standalone-only adjustments: confidence-tier colours that follow the light/dark theme,
# and a wider label column for the era chart on narrow screens.
TIER_HEX = {"census": "#08306b", "reconstruction": "#2171b5", "order": "#6baed6", "speculative": "#9ecae1"}
REPLACEMENTS = [
    ("'Census':'#08306b'", "'Census':'var(--tier-census,#08306b)'"),
    ("'Reconstruction':'#2171b5'", "'Reconstruction':'var(--tier-reconstruction,#2171b5)'"),
    ("'Order of magnitude':'#6baed6'", "'Order of magnitude':'var(--tier-order,#6baed6)'"),
    ("'Speculative':'#9ecae1'", "'Speculative':'var(--tier-speculative,#9ecae1)'"),
    ('style="background:#08306b"', 'style="background:var(--tier-census,#08306b)"'),
    ('style="background:#2171b5"', 'style="background:var(--tier-reconstruction,#2171b5)"'),
    ('style="background:#6baed6"', 'style="background:var(--tier-order,#6baed6)"'),
    ('style="border-color:#9ecae1"', 'style="border-color:var(--tier-speculative,#9ecae1)"'),
    ("lab=Math.min(150,Math.max(118,W*0.3))", "lab=Math.min(160,Math.max(140,W*0.3))"),
]


def versions_section():
    """The "Previous versions" section, from site/versions.json (also used by build_versions.mjs)."""
    info = json.loads((ROOT / "site/versions.json").read_text(encoding="utf-8"))
    cur, prev = info["current"], info["previous"]
    repo = "https://github.com/zebrapul/biomass-timeline/blob/main/"
    items = []
    for v in prev:
        e = {k: html.escape(str(x)) for k, x in v.items()}
        items.append(
            f'<li><a href="versions/{e["id"]}/"><b>Version {e["number"]}: {e["title"]}</b></a>'
            f' <span class="site-ver-src">· {e["made"]} · <a href="{repo}{e["source"]}">source</a></span>'
            f'<br>{e["what"]}<br><span class="site-ver-fix"><b>Later corrected:</b> {e["corrected"]}</span></li>')
    items.append(
        f'<li><b>Version {cur["number"]}: {html.escape(cur["title"])}</b> <span class="site-ver-src">· {html.escape(cur["made"])} · this page</span>'
        f'<br>{html.escape(cur["summary"])}</li>')
    last = prev[-1]
    return f"""<div class="bm">
<section id="site-versions" class="site-versions">
<h2>Previous versions</h2>
<p>This is version {cur["number"]} of the explorer. The earlier versions are kept as they were, so the way the estimate developed can be traced, including errors that were later corrected. Their numbers are superseded. Each one links to the version before and after it, starting from <a href="versions/{prev[0]["id"]}/">version 1</a>; the one before this page is <a href="versions/{last["id"]}/">version {last["number"]}</a>.</p>
<ol class="site-ver-list">
{chr(10).join(items)}
</ol>
</section>
</div>
"""


def main():
    page = (ROOT / "explorer/index.html").read_text(encoding="utf-8")
    for old, new in REPLACEMENTS:
        if old not in page:
            raise SystemExit(f"explorer/index.html no longer contains {old!r}: update REPLACEMENTS")
        page = page.replace(old, new)
    for anchor, fragment, where in [("</header>", "site/intro.html", "after"),
                                    ('<section id="bm-sources"', "site/about.html", "before")]:
        if page.count(anchor) != 1:
            raise SystemExit(f"explorer/index.html should contain {anchor!r} exactly once")
        text = (ROOT / fragment).read_text(encoding="utf-8").strip()
        page = page.replace(anchor, anchor + "\n" + text if where == "after" else text + "\n" + anchor)
    body = "\n".join(line for line in page.splitlines()
                     if not line.startswith('<meta name="dash-one-writer"')
                     and not line.startswith('<meta name="dash-form"'))
    head = HEAD.replace("__DATASETS__", "[" + ", ".join(f"'{d}'" for d in DATASETS) + "]")
    (ROOT / "index.html").write_text(head + body + versions_section() + FOOT, encoding="utf-8")
    (ROOT / ".nojekyll").write_text("", encoding="utf-8")
    print("wrote index.html and .nojekyll")


if __name__ == "__main__":
    main()
