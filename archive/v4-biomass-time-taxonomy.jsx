import { useState } from "react";

// =============================================================================
// EARTH'S BIOMASS THROUGH TIME — TAXONOMIC BREAKDOWN
//
// Synthesizes:
//   - Bar-On, Phillips & Milo (2018, PNAS) — modern kingdom-level census
//   - Bar-On & Milo (2019, Cell) — marine kingdom breakdown
//   - McMahon & Parnell (2018, J Geol Soc) — deep biosphere through time
//   - Erb et al. (2018, Nature) — potential vs. actual vegetation
//   - Wilson et al. (2017) & Wang et al. (2025) — Carboniferous forests
//   - Singh et al. (2025, Curr Biol) — Phanerozoic marine biomass
//   - Bambach (1993) — Phanerozoic marine consumer biomass
//   - Barnosky (2008, PNAS) — megafauna biomass tradeoff
//   - Greenspoon et al. (2023, PNAS) — wild mammals modern
//   - Beerling et al. (2000) & Beerling (2012) — terrestrial productivity
//
// All values in Gt C. Deep-time numbers are illustrative reconstructions,
// not direct measurements. Uncertainty grows substantially with depth in time.
// =============================================================================

const KINGDOM_COLORS = {
  plants: "#4CAF50",
  bacteria_surface: "#FF9800",
  bacteria_deep: "#795548",
  fungi: "#9C27B0",
  archaea: "#607D8B",
  protists: "#00ACC1",
  animals_marine: "#1976D2",
  animals_land: "#E53935",
};

const KINGDOM_LABELS = {
  plants: "Plants / land flora",
  bacteria_surface: "Surface bacteria",
  bacteria_deep: "Deep biosphere (bacteria + archaea)",
  fungi: "Fungi",
  archaea: "Surface archaea",
  protists: "Protists & algae",
  animals_marine: "Marine animals",
  animals_land: "Terrestrial animals",
};

const ERAS = [
  {
    id: "archean",
    name: "Archean",
    time: "3.5 Bya",
    uncertainty: "speculative",
    total: 80,
    breakdown: {
      bacteria_deep: 70,
      bacteria_surface: 8,
      archaea: 2,
    },
    headline: "An invisible biosphere, mostly underground",
    narrative: "Life is exclusively microbial — anaerobic bacteria and archaea. Stromatolites (cyanobacterial mats) populate shallow seas, but the bulk of biomass lives below the surface, in rock and groundwater. The deep biosphere has likely already settled near its long-term size of ~70 Gt C — a level it will hold for the next 3 billion years.",
    keyFacts: [
      "Surface life is fragile and patchy under harsh UV and no O₂.",
      "Methanogenic archaea dominate metabolic flux.",
      "Deep biosphere outweighs surface life by ~10:1 (McMahon & Parnell 2018).",
    ],
  },
  {
    id: "proterozoic",
    name: "Late Proterozoic",
    time: "800 Mya",
    uncertainty: "speculative",
    total: 95,
    breakdown: {
      bacteria_deep: 70,
      bacteria_surface: 10,
      archaea: 3,
      protists: 10,
      animals_marine: 2,
    },
    headline: "Eukaryotes rise; oxygen accumulates",
    narrative: "Eukaryotes have diversified for ~1 billion years. Acritarchs (mostly protist cysts) fill the fossil record. The Great Oxidation Event has long passed; surface oxygen is rising but still episodic. First true multicellular life and the Ediacaran biota appear at the period's end.",
    keyFacts: [
      "First clearly fossilizable protists in the rock record.",
      "Animal body plans emerge in the late Ediacaran (~580 Mya).",
      "Deep biosphere still dominant; surface diversity outpaces surface biomass.",
    ],
  },
  {
    id: "cambrian",
    name: "Cambrian",
    time: "500 Mya",
    uncertainty: "low-confidence",
    total: 115,
    breakdown: {
      bacteria_deep: 70,
      bacteria_surface: 12,
      archaea: 3,
      protists: 22,
      animals_marine: 8,
    },
    headline: "Animal life explodes — but only in the ocean",
    narrative: "The Cambrian explosion fills the oceans with new animal body plans. Trilobites, brachiopods, archaeocyathid sponges. Yet marine animals are still a small biomass fraction; phytoplankton-equivalents (acritarchs) dominate ocean productivity. Land remains essentially barren — possibly a microbial-mat crust and nothing more.",
    keyFacts: [
      "Marine skeletal biomass: <10% of carbonate rock volume (Singh et al. 2025).",
      "First major adaptive radiation of metazoans.",
      "No terrestrial flora; no terrestrial fauna.",
    ],
  },
  {
    id: "devonian",
    name: "Devonian",
    time: "380 Mya",
    uncertainty: "low-confidence",
    total: 350,
    breakdown: {
      plants: 200,
      bacteria_deep: 70,
      fungi: 30,
      bacteria_surface: 15,
      archaea: 4,
      protists: 20,
      animals_marine: 10,
      animals_land: 1,
    },
    headline: "Plants colonize land — biomass triples",
    narrative: "The single biggest biomass revolution in 3 billion years. Vascular plants (tracheophytes) spread across continents. By the Famennian, true forests exist. Surface biomass overtakes the deep biosphere for the first time. Fungi follow plants onto land. Atmospheric O₂ climbs; CO₂ plummets through silicate weathering.",
    keyFacts: [
      "First arborescent forests (Pseudosporochnus, Archaeopteris).",
      "Roots transform soils and weathering rates globally.",
      "Late Devonian mass extinction likely driven by these very plant innovations.",
    ],
  },
  {
    id: "carboniferous",
    name: "Carboniferous",
    time: "310 Mya",
    uncertainty: "low-confidence",
    total: 550,
    breakdown: {
      plants: 400,
      bacteria_deep: 70,
      fungi: 38,
      bacteria_surface: 16,
      archaea: 4,
      protists: 18,
      animals_marine: 10,
      animals_land: 2,
    },
    headline: "Coal forests, but standing biomass is moderate",
    narrative: "Vast tropical lycopsid forests deposit what becomes most of Earth's coal. Atmospheric O₂ peaks near 30–35%, supporting giant arthropods. Important nuance: coal records *burial flux* over millions of years, not standing biomass. Beerling et al. modeling suggests Carboniferous standing biomass was similar to or slightly less than today's potential vegetation.",
    keyFacts: [
      "O₂ peak (~30–35%) and Meganeura (70-cm wingspan dragonflies).",
      "Lycopsids and giant clubmosses dominate.",
      "Carboniferous Rainforest Collapse ends the period.",
    ],
  },
  {
    id: "cretaceous",
    name: "Late Cretaceous",
    time: "70 Mya",
    uncertainty: "low-confidence",
    total: 750,
    breakdown: {
      plants: 580,
      bacteria_deep: 70,
      fungi: 42,
      bacteria_surface: 18,
      archaea: 5,
      protists: 28,
      animals_marine: 6,
      animals_land: 1,
    },
    headline: "Angiosperms transform productivity",
    narrative: "Flowering plants radiate explosively from ~125 Mya. Beerling 2012's leaf-fossil analysis suggests angiosperms substantially raised global productivity over the gymnosperm-dominated Mesozoic. Marine skeletal biomass exceeds 40% of carbonate rock volume — mollusks, corals, planktonic foraminifera. Dinosaurs occupy the megafauna niche.",
    keyFacts: [
      "Angiosperms drive a step-change in NPP (Beerling 2012).",
      "Marine biomass at Phanerozoic maximum (Singh et al. 2025).",
      "Non-avian dinosaur biomass much greater than modern wild mammals.",
    ],
  },
  {
    id: "preindustrial",
    name: "Pre-Human Holocene",
    time: "~10 Kya",
    uncertainty: "reconstruction",
    total: 1080,
    breakdown: {
      plants: 916,
      bacteria_deep: 70,
      fungi: 25,
      bacteria_surface: 25,
      archaea: 7,
      protists: 30,
      animals_marine: 4,
      animals_land: 3,
    },
    headline: "The natural baseline humans inherited",
    narrative: "Continental forests at full extent. Megafauna still abundant on most continents (though Australia and Americas have already lost their largest species to early hunters). Fish stocks at pre-industrial levels. Erb et al. (2018) estimate potential vegetation under current climate at ~916 Gt C. Barnosky (2008): pre-extinction terrestrial megafauna biomass ~10× greater than today's wild mammals.",
    keyFacts: [
      "Erb et al. 2018: potential vegetation ≈ 916 Gt C.",
      "Pleistocene megafauna biomass ~100× today's wild mammals (Zimov).",
      "Marine fish stocks at pre-industrial baseline.",
    ],
  },
  {
    id: "present",
    name: "Present Day",
    time: "2025",
    uncertainty: "well-constrained",
    total: 553,
    breakdown: {
      plants: 450,
      bacteria_deep: 63,
      fungi: 12,
      bacteria_surface: 7,
      archaea: 7,
      protists: 4,
      animals_marine: 1.5,
      animals_land: 0.5,
    },
    headline: "The Anthropocene: a geologically rapid collapse",
    narrative: "Plant biomass roughly halved by deforestation (916 → 450 Gt C). Wild terrestrial mammals reduced to ~20 Mt — livestock now outweigh them 30:1, and humans alone outweigh them ~20:1. Fish biomass roughly halved by industrial fishing. The deep biosphere is unchanged. The surface biosphere has lost ~500 Gt C in 10,000 years — geologically instantaneous.",
    keyFacts: [
      "Plants halved: 916 → 450 Gt C (Erb 2018).",
      "Livestock ~630 Mt vs. wild mammals ~20 Mt (Greenspoon 2023).",
      "Humans 0.06 Gt C; outweigh wild mammals 10:1.",
    ],
  },
];

const UNCERTAINTY_STYLES = {
  "well-constrained": { color: "#4CAF50", label: "Direct measurement", pattern: false },
  "reconstruction": { color: "#FFC107", label: "Reconstruction", pattern: false },
  "low-confidence": { color: "#FF9800", label: "Order-of-magnitude", pattern: true },
  "speculative": { color: "#F44336", label: "Speculative", pattern: true },
};

const MAX_TOTAL = 1100;

function StackedBar({ era, height, maxTotal, compact = false }) {
  const unc = UNCERTAINTY_STYLES[era.uncertainty];
  return (
    <div style={{
      width: "100%",
      height: height,
      display: "flex",
      flexDirection: "column-reverse",
      borderRadius: "3px 3px 0 0",
      overflow: "hidden",
      border: unc.pattern ? `1px dashed ${unc.color}88` : `1px solid ${unc.color}aa`,
      position: "relative",
    }}>
      {Object.entries(era.breakdown).map(([k, v]) => {
        const fracOfMax = v / maxTotal;
        const segHeight = `${fracOfMax * 100}%`;
        return (
          <div
            key={k}
            title={`${KINGDOM_LABELS[k]}: ${v} Gt C`}
            style={{
              height: segHeight,
              background: KINGDOM_COLORS[k],
              minHeight: v > 0.5 ? 1 : 0,
              opacity: unc.pattern ? 0.85 : 1,
            }}
          />
        );
      })}
      {unc.pattern && (
        <div style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.08) 4px, rgba(255,255,255,0.08) 6px)`,
          pointerEvents: "none",
        }} />
      )}
    </div>
  );
}

export default function BiomassThroughTimeTaxonomy() {
  const [selectedEra, setSelectedEra] = useState("present");
  const era = ERAS.find((e) => e.id === selectedEra);
  const unc = UNCERTAINTY_STYLES[era.uncertainty];

  // Sort breakdown by value for display
  const sortedBreakdown = Object.entries(era.breakdown).sort((a, b) => b[1] - a[1]);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(170deg, #0a0f0d 0%, #0d1a14 40%, #0f1610 100%)",
      color: "#e0e8e4",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      padding: "26px 16px",
      boxSizing: "border-box",
    }}>
      {/* Title */}
      <div style={{ textAlign: "center", marginBottom: 20, maxWidth: 760, margin: "0 auto 20px" }}>
        <div style={{
          fontSize: 10,
          color: "#5a7a60",
          letterSpacing: "0.25em",
          marginBottom: 6,
          textTransform: "uppercase",
        }}>
          Earth's Biomass · Taxonomic Composition Through Time
        </div>
        <h1 style={{
          fontSize: "clamp(22px, 4vw, 30px)",
          fontWeight: 400,
          letterSpacing: "0.03em",
          margin: 0,
          color: "#c8e6c9",
        }}>
          3.5 Billion Years of Life
        </h1>
        <p style={{
          fontSize: 11.5,
          color: "#7a9a80",
          marginTop: 8,
          lineHeight: 1.6,
          fontStyle: "italic",
        }}>
          Tap an era to see who lived. Bar heights show total biomass on a shared scale.
          Hatched bars indicate higher uncertainty in the breakdown.
        </p>
      </div>

      {/* TIMELINE — Stacked bars across eras */}
      <div style={{
        maxWidth: 1000,
        margin: "0 auto 24px",
        padding: "16px 12px 12px",
        background: "#0c1410",
        border: "1px solid #1a2a1e",
        borderRadius: 10,
      }}>
        <div style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 4,
          height: 200,
          marginBottom: 8,
        }}>
          {/* Y-axis ticks */}
          <div style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            height: "100%",
            paddingRight: 6,
            fontSize: 9,
            color: "#4a6a50",
            textAlign: "right",
            minWidth: 32,
          }}>
            <span>1100</span>
            <span>800</span>
            <span>500</span>
            <span>200</span>
            <span>0</span>
          </div>
          {ERAS.map((e) => {
            const isActive = e.id === selectedEra;
            const barHeight = (e.total / MAX_TOTAL) * 100;
            const unc = UNCERTAINTY_STYLES[e.uncertainty];
            return (
              <div
                key={e.id}
                onClick={() => setSelectedEra(e.id)}
                style={{
                  flex: 1,
                  height: "100%",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  position: "relative",
                  padding: "0 1px",
                }}
              >
                <div style={{
                  fontSize: 10,
                  color: isActive ? "#fff" : "#5a7a60",
                  textAlign: "center",
                  marginBottom: 2,
                  fontWeight: isActive ? 700 : 400,
                  fontVariantNumeric: "tabular-nums",
                }}>
                  ~{e.total}
                </div>
                <div style={{
                  height: `${barHeight}%`,
                  position: "relative",
                  filter: isActive ? "none" : "brightness(0.55) saturate(0.7)",
                  transition: "filter 0.3s",
                }}>
                  <StackedBar era={e} height="100%" maxTotal={e.total} />
                </div>
                {isActive && (
                  <div style={{
                    position: "absolute",
                    bottom: -4,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: unc.color,
                  }} />
                )}
              </div>
            );
          })}
        </div>
        {/* Era labels */}
        <div style={{
          display: "flex",
          gap: 4,
          paddingLeft: 38,
        }}>
          {ERAS.map((e) => {
            const isActive = e.id === selectedEra;
            return (
              <div
                key={e.id}
                onClick={() => setSelectedEra(e.id)}
                style={{
                  flex: 1,
                  cursor: "pointer",
                  textAlign: "center",
                  fontSize: "clamp(8px, 1.2vw, 10px)",
                  color: isActive ? "#c8e6c9" : "#4a6a50",
                  fontWeight: isActive ? 600 : 400,
                  lineHeight: 1.2,
                  padding: "4px 1px 0",
                }}
              >
                <div>{e.name}</div>
                <div style={{ fontSize: "0.85em", color: isActive ? "#7a9a80" : "#3a5a40", marginTop: 1 }}>
                  {e.time}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* KINGDOM LEGEND (always visible) */}
      <div style={{
        maxWidth: 1000,
        margin: "0 auto 24px",
        display: "flex",
        flexWrap: "wrap",
        gap: "6px 14px",
        justifyContent: "center",
        padding: "10px 14px",
        background: "#0c1410",
        border: "1px solid #1a2a1e",
        borderRadius: 8,
      }}>
        {Object.entries(KINGDOM_LABELS).map(([k, label]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{
              width: 10,
              height: 10,
              borderRadius: 2,
              background: KINGDOM_COLORS[k],
              flexShrink: 0,
            }} />
            <span style={{ fontSize: 10.5, color: "#a0b8a4" }}>{label}</span>
          </div>
        ))}
      </div>

      {/* DETAIL PANEL for selected era */}
      <div style={{
        maxWidth: 1000,
        margin: "0 auto",
        background: "linear-gradient(135deg, #121f17 0%, #0f1a13 100%)",
        border: `1px solid ${unc.color}55`,
        borderRadius: 12,
        padding: "22px 22px",
        boxShadow: `0 4px 40px ${unc.color}15`,
      }}>
        {/* Header */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          marginBottom: 14,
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
              {era.time}
            </div>
            <h2 style={{
              fontSize: "clamp(22px, 4vw, 28px)",
              margin: 0,
              color: "#e0e8e4",
              fontWeight: 400,
            }}>
              {era.name}
            </h2>
            <div style={{
              fontSize: 13,
              color: unc.color,
              marginTop: 6,
              fontStyle: "italic",
              letterSpacing: "0.02em",
            }}>
              {era.headline}
            </div>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              marginTop: 10,
              padding: "2px 8px",
              background: `${unc.color}18`,
              border: `1px solid ${unc.color}66`,
              borderRadius: 10,
              fontSize: 10,
              color: unc.color,
              letterSpacing: "0.05em",
            }}>
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: unc.color }} />
              {unc.label}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{
              fontSize: "clamp(28px, 5vw, 40px)",
              fontWeight: 300,
              color: "#e0e8e4",
              letterSpacing: "-0.02em",
              lineHeight: 1,
            }}>
              ~{era.total}
            </div>
            <div style={{ fontSize: 11, color: "#6a8a70", marginTop: 2 }}>
              Gt C total
            </div>
          </div>
        </div>

        {/* Narrative */}
        <p style={{
          fontSize: 13,
          lineHeight: 1.7,
          color: "#b0c8b4",
          margin: "12px 0 18px 0",
        }}>
          {era.narrative}
        </p>

        {/* Kingdom breakdown */}
        <div style={{ marginBottom: 18 }}>
          <div style={{
            fontSize: 10,
            color: "#5a7a60",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            marginBottom: 10,
          }}>
            Who's there
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sortedBreakdown.map(([k, v]) => {
              const pct = (v / era.total) * 100;
              return (
                <div key={k} style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}>
                  <div style={{
                    width: 11,
                    height: 11,
                    borderRadius: 2,
                    background: KINGDOM_COLORS[k],
                    flexShrink: 0,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: 8,
                      marginBottom: 2,
                    }}>
                      <span style={{ fontSize: 12, color: "#c8e6c9" }}>
                        {KINGDOM_LABELS[k]}
                      </span>
                      <span style={{
                        fontSize: 11,
                        color: KINGDOM_COLORS[k],
                        fontVariantNumeric: "tabular-nums",
                      }}>
                        {v < 1 ? v.toFixed(1) : v} Gt C · {pct.toFixed(0)}%
                      </span>
                    </div>
                    <div style={{
                      height: 5,
                      background: "#0a120c",
                      borderRadius: 2,
                      overflow: "hidden",
                    }}>
                      <div style={{
                        width: `${Math.max(1, pct)}%`,
                        height: "100%",
                        background: KINGDOM_COLORS[k],
                        opacity: 0.7,
                        transition: "width 0.4s",
                      }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key facts */}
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
          {era.keyFacts.map((fact, i) => (
            <div key={i} style={{
              fontSize: 12,
              color: "#94b098",
              lineHeight: 1.6,
              marginBottom: 5,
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
                background: unc.color,
              }} />
              {fact}
            </div>
          ))}
        </div>
      </div>

      {/* Sources */}
      <div style={{
        textAlign: "center",
        fontSize: 10,
        color: "#3a5a40",
        marginTop: 24,
        maxWidth: 900,
        margin: "24px auto 0",
        lineHeight: 1.7,
      }}>
        <div style={{ color: "#5a7a60", letterSpacing: "0.15em", marginBottom: 6 }}>
          PRIMARY SOURCES
        </div>
        Bar-On, Phillips &amp; Milo (2018, PNAS) · McMahon &amp; Parnell (2018, J Geol Soc)
        · Erb et al. (2018, Nature)
        <br />
        Singh et al. (2025, Curr Biol) · Bambach (1993, Paleobiology)
        · Beerling et al. (2000, PNAS) · Beerling (2012, PNAS)
        <br />
        Barnosky (2008, PNAS) · Greenspoon et al. (2023, PNAS)
        · Wang et al. (2025) on fossil forest community structure
      </div>
    </div>
  );
}
