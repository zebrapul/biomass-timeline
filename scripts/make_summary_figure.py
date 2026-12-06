"""Draw figures/biomass_through_time_summary.png from the CSVs that build_biomass_data.py writes.

Panels:
  a  total biomass per era (Monte Carlo median and 95% range, log scale), shaded by confidence tier
  b  each group's share of the era total (central values)
  c  land-plant biomass at 21 ka, 10 ka, 1850 and 2020 with input ranges

Run from anywhere (after build_biomass_data.py):  python scripts/make_summary_figure.py
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
from matplotlib.ticker import FixedFormatter, FixedLocator, NullLocator

ROOT = Path(__file__).resolve().parent.parent
tab = pd.read_csv(ROOT / "data/biomass_estimates_by_era_and_group.csv")
tots = pd.read_csv(ROOT / "data/biomass_totals_by_era.csv")

plt.rcParams.update({
    "font.size": 9, "axes.titlesize": 9, "axes.labelsize": 9, "legend.fontsize": 7,
    "xtick.labelsize": 7, "ytick.labelsize": 7, "axes.spines.top": False, "axes.spines.right": False,
    "axes.titlelocation": "left", "legend.frameon": False, "xtick.direction": "out", "ytick.direction": "out",
    "savefig.dpi": 400, "savefig.bbox": "tight",
})

GCOL = {"plants": "#009E73", "surf_mic": "#E69F00", "deep": "#7F4F24", "fungi": "#CC79A7",
        "protists": "#56B4E9", "anim_mar": "#0072B2", "anim_land": "#D55E00"}
GSHORT = {"plants": "Land plants", "surf_mic": "Surface microbes", "deep": "Deep-subsurface microbes",
          "fungi": "Fungi", "protists": "Protists & algae", "anim_mar": "Marine animals", "anim_land": "Land animals"}
TIERC = {"Census": "#08306b", "Reconstruction": "#2171b5", "Order of magnitude": "#6baed6", "Speculative": "#9ecae1"}
YLAB = ["Archean · 3.5 Ga", "Late Proterozoic · 800 Ma", "Cambrian · 500 Ma", "Late Devonian · 380 Ma",
        "Late Carboniferous · 310 Ma", "Late Cretaceous · 70 Ma", "Last Glacial Max. · 21 ka",
        "Before farming · 10 ka", "Pre-industrial · 1850", "Present · 2020"]
eras = list(tots.era_id)
ypos = np.arange(len(eras))[::-1]  # oldest at the top


def letter(ax, s):
    ax.text(-0.02, 1.115, s, transform=ax.transAxes, fontsize=10, fontweight="bold", ha="right", va="bottom")


fig = plt.figure(figsize=(7.2, 3.8))
g1 = fig.add_gridspec(1, 2, left=0.215, right=0.665, bottom=0.235, top=0.85, wspace=0.06, width_ratios=[1.1, 1.0])
g2 = fig.add_gridspec(1, 1, left=0.775, right=0.985, bottom=0.235, top=0.85)
axa = fig.add_subplot(g1[0])
axb = fig.add_subplot(g1[1], sharey=axa)
axc = fig.add_subplot(g2[0])

# (a) totals
for y, r in zip(ypos, tots.itertuples()):
    c = TIERC[r.tier]
    axa.plot([r.total_p2_5, r.total_p97_5], [y, y], color=c, lw=1.4, solid_capstyle="butt", zorder=2)
    axa.plot(r.total_median, y, "o", ms=5, mfc="white" if r.tier == "Speculative" else c, mec=c, mew=1.3, zorder=3)
axa.set_xscale("log")
axa.set_xlim(1, 2500)
axa.xaxis.set_major_locator(FixedLocator([1, 10, 100, 1000]))
axa.xaxis.set_major_formatter(FixedFormatter(["1", "10", "100", "1k"]))
axa.xaxis.set_minor_locator(NullLocator())
axa.set_yticks(ypos)
axa.set_yticklabels(YLAB)
axa.set_ylim(-0.6, len(eras) - 0.4)
axa.set_xlabel("Total biomass (Gt C)")
axa.set_title("Plants raised total\nbiomass ~50-fold", x=0.08)
axa.legend(handles=[Line2D([0], [0], marker="o", ls="", mfc=("white" if t == "Speculative" else c), mec=c,
                           mew=1.3, ms=5, label=t) for t, c in TIERC.items()],
           loc="lower left", handletextpad=0.2, borderaxespad=0.1)
letter(axa, "a")

# (b) composition
left = np.zeros(len(eras))
for g in GCOL:
    share = np.array([tab[(tab.era_id == e) & (tab.group == g)].central.iloc[0] /
                      tab[tab.era_id == e].central.sum() * 100 for e in eras])
    axb.barh(ypos, share, left=left, color=GCOL[g], height=0.72, lw=0)
    left += share
axb.set_xlim(0, 100)
axb.set_xticks([0, 50, 100])
axb.set_xlabel("Share of total (%)")
plt.setp(axb.get_yticklabels(), visible=False)
axb.tick_params(axis="y", length=0)
axb.spines["left"].set_visible(False)
axb.set_title("Deep microbes led\nuntil plants took land", x=0.09)
letter(axb, "b")

# (c) land plants across the human era
sel, xl = ["lgm", "preag", "y1850", "present"], ["21 ka", "10 ka", "1850", "2020"]
pr = tab[(tab.group == "plants") & (tab.era_id.isin(sel))].set_index("era_id").loc[sel]
xs = np.arange(4)
axc.vlines(xs, pr.low, pr.high, color=GCOL["plants"], lw=1.4)
axc.plot(xs, pr.central, "o-", color=GCOL["plants"], ms=5, lw=1)
axc.set_xticks(xs)
axc.set_xticklabels(xl)
axc.set_xlim(-0.45, 3.45)
axc.set_ylim(0, 1250)
axc.set_ylabel("Land-plant biomass (Gt C)")
axc.set_title("Climate added,\nland use removed", x=0.1)
axc.text(0.3, 860, "+270", ha="right", va="bottom", fontsize=7, color="#555555")
axc.text(2.6, 830, "−470\nsince\nfarming", ha="center", va="bottom", fontsize=7, color="#555555")
letter(axc, "c")

fig.legend(handles=[Patch(color=GCOL[g], label=GSHORT[g]) for g in GCOL], loc="lower center", ncol=4,
           bbox_to_anchor=(0.5, 0.0), handlelength=1.0, columnspacing=1.0)
(ROOT / "figures").mkdir(exist_ok=True)
fig.savefig(ROOT / "figures/biomass_through_time_summary.png")
plt.close(fig)
print("saved figures/biomass_through_time_summary.png")
