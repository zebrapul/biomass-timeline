import { useState } from "react";

// =============================================================================
// DATA — Bar-On, Phillips & Milo 2018 (PNAS) as the foundation, with updates:
//   - Bar-On & Milo 2019 (Cell) for marine kingdom breakdown
//   - Greenspoon et al. 2023 (PNAS) for wild mammals
//   - Rosenberg et al. 2023 (Sci Adv) for terrestrial arthropods
//   - Erb et al. 2018 (Nature) for plant pre-human reference
//   - McMahon & Parnell 2018 (J Geol Soc) for deep biosphere context
//
// All values in Gt C unless noted. Uncertainty is reported as a fold-change
// factor from the mean (≈95% CI), per Bar-On et al.'s convention.
// =============================================================================

const KINGDOMS = [
  {
    id: "plants",
    name: "Plants",
    biomass: 450,
    pctGlobal: 81.8,
    uncertainty: 1.2,
    color: "#4CAF50",
    icon: "🌳",
    environments: { terrestrial: 99, marine: 1, deepSub: 0 },
    summary: "Embryophytes dominate. Vascular land plants — trees especially — hold almost all of it. Belowground (roots) is ~30% of plant biomass.",
    subgroups: [
      { name: "Land plants (woody, stems)", value: 300, note: "Metabolically inert structural tissue: lignin & cellulose" },
      { name: "Roots", value: 130, note: "Belowground biomass; Jackson et al. 1997 baseline" },
      { name: "Leaves", value: 15, note: "Photosynthetically active surface" },
      { name: "Bryophytes & cryptogamic covers", value: 5, note: "Mosses, lichens, liverworts" },
      { name: "Mangroves", value: 4, note: "Carbon-dense coastal forests" },
      { name: "Seagrasses & macroalgae", value: 0.2, note: "Marine flowering plants & brown/green algae" },
    ],
    keyNotes: [
      "Plants are ~80% of all biomass but only ~30% is metabolically active (roots + leaves).",
      "Erb et al. 2018: potential vegetation under current climate ≈916 Gt C. Humans have halved it.",
      "Tropical & boreal forests dominate. ~60% of biomass is aboveground.",
    ],
  },
  {
    id: "bacteria",
    name: "Bacteria",
    biomass: 70,
    pctGlobal: 12.7,
    uncertainty: 10,
    color: "#FF9800",
    icon: "🦠",
    environments: { terrestrial: 11, marine: 2, deepSub: 87 },
    summary: "Dominated by the terrestrial deep subsurface. The single most uncertain major estimate — a 10-fold uncertainty range.",
    subgroups: [
      { name: "Terrestrial deep subsurface", value: 60, note: "Cells in groundwater & rock pores below ~8m. McMahon & Parnell methodology." },
      { name: "Soil", value: 7, note: "Top few meters of soil; co-occurs with fungi" },
      { name: "Marine deep subsurface", value: 3, note: "Sub-seafloor sediments down to ~1km" },
      { name: "Marine water column", value: 1.3, note: "Free-living + particle-attached pelagic bacteria" },
    ],
    keyNotes: [
      "If you exclude the deep subsurface, bacterial biomass drops from 70 to ~9 Gt C — roughly on par with fungi.",
      "Whitman et al. 1998 'unseen majority' paper is the founding reference.",
      "McMahon & Parnell 2018: this reservoir has likely persisted at ~10–70 Gt C for billions of years.",
    ],
  },
  {
    id: "fungi",
    name: "Fungi",
    biomass: 12,
    pctGlobal: 2.2,
    uncertainty: 3,
    color: "#9C27B0",
    icon: "🍄",
    environments: { terrestrial: 95, marine: 3, deepSub: 2 },
    summary: "Mostly soil-dwelling. Includes the vast belowground hyphal networks that interface with plant roots (mycorrhizae).",
    subgroups: [
      { name: "Soil fungi (saprotrophs)", value: 7, note: "Decomposers of plant litter & soil organic matter" },
      { name: "Ectomycorrhizal fungi", value: 2, note: "Root-symbionts of temperate/boreal trees" },
      { name: "Arbuscular mycorrhizal fungi", value: 2, note: "Root-symbionts of most herbaceous plants & tropical trees" },
      { name: "Marine & deep subsurface fungi", value: 1, note: "Highly uncertain; understudied" },
    ],
    keyNotes: [
      "Mycorrhizal fungi connect to ~80% of land plants — a 'wood wide web' of biomass.",
      "Marine fungi are one of the most uncertain estimates in the entire census.",
    ],
  },
  {
    id: "archaea",
    name: "Archaea",
    biomass: 7,
    pctGlobal: 1.3,
    uncertainty: 13,
    color: "#607D8B",
    icon: "⚛️",
    environments: { terrestrial: 7, marine: 7, deepSub: 86 },
    summary: "A separate domain of life. Like bacteria, dominated by the deep subsurface. Highest uncertainty of any major kingdom.",
    subgroups: [
      { name: "Terrestrial deep subsurface", value: 4, note: "Co-occurs with deep bacteria" },
      { name: "Marine deep subsurface", value: 3, note: "Sub-seafloor sediment, methane cycling" },
      { name: "Marine water column", value: 0.3, note: "Dominate prokaryotes below 1000m (Karner et al.)" },
      { name: "Soil", value: 0.5, note: "Ammonia-oxidizing archaea & others" },
    ],
    keyNotes: [
      "Many are extremophiles (thermophiles, halophiles, methanogens) — but most archaea live in 'normal' environments.",
      "Below 1000m in the ocean, archaea can be ~35% of all prokaryotic cells (Karner et al. 2001).",
    ],
  },
  {
    id: "protists",
    name: "Protists",
    biomass: 4,
    pctGlobal: 0.7,
    uncertainty: 4,
    color: "#00ACC1",
    icon: "🦠",
    environments: { terrestrial: 38, marine: 50, deepSub: 12 },
    summary: "Eukaryotic catch-all: not animal, plant, or fungus. Includes phytoplankton, foraminifera, ciliates, amoebae.",
    subgroups: [
      { name: "Marine heterotrophic protists", value: 1.1, note: "Includes giant Rhizaria, foraminifera, ciliates" },
      { name: "Marine phytoplankton (diatoms etc.)", value: 0.9, note: "Diatoms, Phaeocystis, picoplankton — half of Earth's primary productivity" },
      { name: "Terrestrial protists", value: 1.5, note: "Soil amoebae, flagellates; highly uncertain" },
      { name: "Deep subsurface protists", value: 0.5, note: "Limited data — exists but poorly constrained" },
    ],
    keyNotes: [
      "Marine phytoplankton produce ~50% of Earth's oxygen with <1% of plant biomass — extreme turnover.",
      "Terrestrial protist estimates are among the most uncertain in the entire census.",
    ],
  },
  {
    id: "animals",
    name: "Animals",
    biomass: 2,
    pctGlobal: 0.36,
    uncertainty: 5,
    color: "#E53935",
    icon: "🐟",
    environments: { terrestrial: 25, marine: 75, deepSub: 0 },
    summary: "The most-discussed but smallest major kingdom. ~75% marine. Arthropods alone outweigh all chordates.",
    subgroups: [
      { name: "Arthropods (marine)", value: 1.0, note: "~Half is Antarctic krill alone (Euphausia superba)" },
      { name: "Fish", value: 0.7, note: "Dominated by small mesopelagic fish that vertical-migrate" },
      { name: "Annelids (worms)", value: 0.2, note: "Earthworms dominate the terrestrial side" },
      { name: "Molluscs", value: 0.2, note: "Snails, slugs, bivalves, cephalopods" },
      { name: "Livestock", value: 0.1, note: "Greenspoon 2023: ~630 Mt wet weight, dominated by cattle" },
      { name: "Cnidarians", value: 0.1, note: "Jellyfish, anemones, corals" },
      { name: "Humans", value: 0.06, note: "Outweigh all wild mammals by 10×" },
      { name: "Arthropods (terrestrial)", value: 0.2, note: "Rosenberg 2023: ~200 Mt dry mass in soil alone" },
      { name: "Nematodes", value: 0.02, note: "Roundworms; vastly more numerous than biomass suggests" },
      { name: "Wild mammals", value: 0.007, note: "Greenspoon 2023: ~20 Mt terrestrial + 40 Mt marine" },
      { name: "Wild birds", value: 0.002, note: "All birds combined" },
    ],
    keyNotes: [
      "Livestock biomass (~0.1 Gt C) is ~15× greater than all wild mammals combined.",
      "Humans (~0.06 Gt C) outweigh wild mammals (~0.007 Gt C) by ~10×.",
      "Fish biomass has been roughly halved by industrial fishing (Bar-On 2018; Christensen et al. 2014).",
    ],
  },
  {
    id: "viruses",
    name: "Viruses",
    biomass: 0.2,
    pctGlobal: 0.04,
    uncertainty: 20,
    color: "#795548",
    icon: "🧬",
    environments: { terrestrial: 30, marine: 50, deepSub: 20 },
    summary: "Outnumber every other group by individuals (~10³¹ on Earth), but tiny by mass. Most uncertain estimate of all.",
    subgroups: [
      { name: "Marine viruses", value: 0.1, note: "Mostly bacteriophages; ~10× more abundant than marine bacteria" },
      { name: "Terrestrial & subsurface viruses", value: 0.1, note: "Soil + deep subsurface phages" },
    ],
    keyNotes: [
      "Viruses outnumber cellular life ~10:1 in many environments but contribute negligible mass.",
      "20-fold uncertainty — by far the least-constrained major group.",
      "Note: whether viruses count as 'biomass' is debated — they're often listed separately.",
    ],
  },
];

const ENV_COLORS = {
  terrestrial: "#8BC34A",
  marine: "#03A9F4",
  deepSub: "#795548",
};

const ENV_LABELS = {
  terrestrial: "Terrestrial",
  marine: "Marine",
  deepSub: "Deep subsurface",
};

function UncertaintyBadge({ factor }) {
  let label, color;
  if (factor <= 1.5) { label = "Tight"; color = "#4CAF50"; }
  else if (factor <= 3) { label = "Moderate"; color = "#8BC34A"; }
  else if (factor <= 5) { label = "Wide"; color = "#FFC107"; }
  else if (factor <= 10) { label = "Very wide"; color = "#FF9800"; }
  else { label = "Extreme"; color = "#F44336"; }
  return (
    <div style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      padding: "2px 9px",
      background: `${color}18`,
      border: `1px solid ${color}66`,
      borderRadius: 10,
      fontSize: 10,
      color,
      letterSpacing: "0.04em",
      whiteSpace: "nowrap",
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />
      {label} · {factor}×
    </div>
  );
}

export default function BiomassTaxonomyExplorer() {
  const [selectedKingdom, setSelectedKingdom] = useState("plants");
  const kingdom = KINGDOMS.find((k) => k.id === selectedKingdom);
  const maxKingdomBiomass = Math.max(...KINGDOMS.map((k) => k.biomass));
  const maxSubgroup = Math.max(...kingdom.subgroups.map((s) => s.value));

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(170deg, #0a0f0d 0%, #0d1a14 40%, #0f1610 100%)",
      color: "#e0e8e4",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      padding: "28px 18px",
      boxSizing: "border-box",
    }}>
      {/* Title */}
      <div style={{ textAlign: "center", marginBottom: 24, maxWidth: 760, margin: "0 auto 24px" }}>
        <div style={{
          fontSize: 10,
          color: "#5a7a60",
          letterSpacing: "0.25em",
          marginBottom: 6,
          textTransform: "uppercase",
        }}>
          Earth's Biomass · ~550 Gt C Total
        </div>
        <h1 style={{
          fontSize: "clamp(22px, 4vw, 32px)",
          fontWeight: 400,
          letterSpacing: "0.04em",
          margin: 0,
          color: "#c8e6c9",
        }}>
          A Taxonomic Census
        </h1>
        <p style={{
          fontSize: 12,
          color: "#7a9a80",
          marginTop: 8,
          lineHeight: 1.55,
          fontStyle: "italic",
        }}>
          Tap a kingdom for its breakdown by environment and major subgroup.
          Values from Bar-On, Phillips &amp; Milo (2018) with updates through 2023.
        </p>
      </div>

      {/* Kingdom selector — log scale for fair comparison */}
      <div style={{
        maxWidth: 900,
        margin: "0 auto 24px",
        background: "#0c1410",
        border: "1px solid #1a2a1e",
        borderRadius: 10,
        padding: "16px 14px 14px",
      }}>
        <div style={{
          fontSize: 10,
          color: "#5a7a60",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          marginBottom: 12,
        }}>
          Kingdoms by biomass (log scale)
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {KINGDOMS.map((k) => {
            const isActive = k.id === selectedKingdom;
            const logFrac = Math.log10(k.biomass + 0.1) / Math.log10(maxKingdomBiomass);
            return (
              <div
                key={k.id}
                onClick={() => setSelectedKingdom(k.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "6px 8px",
                  borderRadius: 6,
                  background: isActive ? `${k.color}15` : "transparent",
                  border: isActive ? `1px solid ${k.color}66` : "1px solid transparent",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div style={{
                  width: 60,
                  fontSize: 12,
                  color: isActive ? k.color : "#a0b8a4",
                  fontWeight: isActive ? 600 : 400,
                }}>
                  {k.name}
                </div>
                <div style={{
                  flex: 1,
                  height: 14,
                  background: "#0a120c",
                  borderRadius: 3,
                  overflow: "hidden",
                  position: "relative",
                }}>
                  <div style={{
                    width: `${Math.max(2, logFrac * 100)}%`,
                    height: "100%",
                    background: isActive
                      ? `linear-gradient(90deg, ${k.color}, ${k.color}cc)`
                      : `linear-gradient(90deg, ${k.color}88, ${k.color}44)`,
                    transition: "all 0.3s",
                  }} />
                </div>
                <div style={{
                  width: 75,
                  textAlign: "right",
                  fontSize: 11,
                  color: isActive ? "#e0e8e4" : "#7a9a80",
                  fontVariantNumeric: "tabular-nums",
                }}>
                  {k.biomass < 1 ? k.biomass.toFixed(2) : k.biomass} Gt C
                </div>
                <div style={{
                  width: 50,
                  textAlign: "right",
                  fontSize: 10,
                  color: "#5a7a60",
                  fontVariantNumeric: "tabular-nums",
                }}>
                  {k.pctGlobal < 0.1 ? k.pctGlobal.toFixed(2) : k.pctGlobal.toFixed(1)}%
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kingdom detail */}
      <div style={{
        maxWidth: 900,
        margin: "0 auto",
        background: "linear-gradient(135deg, #121f17 0%, #0f1a13 100%)",
        border: `1px solid ${kingdom.color}44`,
        borderRadius: 12,
        padding: "24px 22px",
        boxShadow: `0 4px 40px ${kingdom.color}15`,
      }}>
        {/* Header */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          marginBottom: 18,
          flexWrap: "wrap",
        }}>
          <div style={{ flex: "1 1 200px" }}>
            <div style={{
              fontSize: 10,
              color: "#6a8a70",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              marginBottom: 4,
            }}>
              Kingdom
            </div>
            <h2 style={{
              fontSize: "clamp(22px, 4vw, 30px)",
              margin: 0,
              color: kingdom.color,
              fontWeight: 400,
              letterSpacing: "0.02em",
            }}>
              {kingdom.name}
            </h2>
            <div style={{ marginTop: 8 }}>
              <UncertaintyBadge factor={kingdom.uncertainty} />
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{
              fontSize: "clamp(28px, 5vw, 42px)",
              fontWeight: 300,
              color: "#e0e8e4",
              letterSpacing: "-0.02em",
              lineHeight: 1,
            }}>
              {kingdom.biomass < 1 ? kingdom.biomass.toFixed(2) : kingdom.biomass}
            </div>
            <div style={{ fontSize: 11, color: "#6a8a70", marginTop: 2 }}>
              Gt C · {kingdom.pctGlobal < 0.1 ? kingdom.pctGlobal.toFixed(2) : kingdom.pctGlobal.toFixed(1)}% of biosphere
            </div>
          </div>
        </div>

        {/* Summary */}
        <p style={{
          fontSize: 13,
          lineHeight: 1.65,
          color: "#b0c8b4",
          margin: "0 0 18px 0",
          fontStyle: "italic",
        }}>
          {kingdom.summary}
        </p>

        {/* Environment distribution */}
        <div style={{ marginBottom: 20 }}>
          <div style={{
            fontSize: 10,
            color: "#5a7a60",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            marginBottom: 8,
          }}>
            Where it lives
          </div>
          <div style={{
            display: "flex",
            height: 22,
            borderRadius: 4,
            overflow: "hidden",
            border: "1px solid #1a2a1e",
          }}>
            {Object.entries(kingdom.environments).map(([env, pct]) => {
              if (pct < 1) return null;
              return (
                <div
                  key={env}
                  title={`${ENV_LABELS[env]}: ${pct}%`}
                  style={{
                    width: `${pct}%`,
                    background: ENV_COLORS[env],
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    color: "#0a120c",
                    fontWeight: 600,
                  }}
                >
                  {pct >= 10 ? `${pct}%` : ""}
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 6, flexWrap: "wrap" }}>
            {Object.entries(ENV_LABELS).map(([key, label]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{
                  width: 8,
                  height: 8,
                  borderRadius: 2,
                  background: ENV_COLORS[key],
                }} />
                <span style={{ fontSize: 10, color: "#7a9a80" }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Subgroups */}
        <div style={{ marginBottom: 18 }}>
          <div style={{
            fontSize: 10,
            color: "#5a7a60",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            marginBottom: 10,
          }}>
            Major subgroups
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {kingdom.subgroups.map((sg, i) => {
              const frac = sg.value / maxSubgroup;
              return (
                <div key={i} style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    gap: 8,
                  }}>
                    <span style={{ fontSize: 12, color: "#c8e6c9", fontWeight: 500 }}>
                      {sg.name}
                    </span>
                    <span style={{
                      fontSize: 11,
                      color: kingdom.color,
                      fontVariantNumeric: "tabular-nums",
                      flexShrink: 0,
                    }}>
                      {sg.value < 0.01 ? sg.value.toFixed(3) : sg.value < 1 ? sg.value.toFixed(2) : sg.value} Gt C
                    </span>
                  </div>
                  <div style={{
                    height: 6,
                    background: "#0a120c",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}>
                    <div style={{
                      width: `${Math.max(1, frac * 100)}%`,
                      height: "100%",
                      background: kingdom.color,
                      opacity: 0.7,
                      transition: "width 0.4s",
                    }} />
                  </div>
                  <div style={{
                    fontSize: 10.5,
                    color: "#7a9a80",
                    fontStyle: "italic",
                    lineHeight: 1.5,
                    paddingLeft: 1,
                  }}>
                    {sg.note}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key notes */}
        <div style={{
          borderTop: "1px solid #1a2a1e",
          paddingTop: 14,
        }}>
          <div style={{
            fontSize: 10,
            color: "#5a7a60",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            marginBottom: 8,
          }}>
            What's worth knowing
          </div>
          {kingdom.keyNotes.map((note, i) => (
            <div key={i} style={{
              fontSize: 12,
              color: "#94b098",
              lineHeight: 1.6,
              marginBottom: 6,
              paddingLeft: 14,
              position: "relative",
            }}>
              <span style={{
                position: "absolute",
                left: 0,
                top: 7,
                width: 4,
                height: 4,
                borderRadius: "50%",
                background: kingdom.color,
              }} />
              {note}
            </div>
          ))}
        </div>
      </div>

      {/* Sources */}
      <div style={{
        textAlign: "center",
        fontSize: 10,
        color: "#3a5a40",
        marginTop: 28,
        maxWidth: 760,
        margin: "28px auto 0",
        lineHeight: 1.75,
      }}>
        <div style={{ color: "#5a7a60", letterSpacing: "0.15em", marginBottom: 6 }}>
          KEY SOURCES
        </div>
        Bar-On, Phillips &amp; Milo (2018, PNAS) — foundational census of all kingdoms
        <br />
        Bar-On &amp; Milo (2019, Cell) — detailed marine breakdown by kingdom
        <br />
        Greenspoon et al. (2023, PNAS) — first rigorous wild mammal biomass census
        <br />
        Rosenberg et al. (2023, Sci. Adv.) — terrestrial arthropod biomass
        <br />
        Erb et al. (2018, Nature) — potential vs. actual vegetation
        <br />
        Whitman et al. (1998, PNAS) — foundational prokaryote estimates
      </div>
    </div>
  );
}
