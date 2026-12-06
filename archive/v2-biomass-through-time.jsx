import { useState } from "react";

// Estimates in gigatons of carbon (Gt C).
// Sources: Bar-On, Phillips & Milo (2018); McMahon & Parnell (2018);
// Erb et al. (2018); Singh et al. (2025); Whitman et al. (1998); Bambach (1993).
//
// Uncertainty tiers reflect how well-constrained each era is:
//   high: modern direct measurements
//   medium: well-supported reconstruction (Erb potential vegetation)
//   low: order-of-magnitude reconstruction (Phanerozoic proxies)
//   very-low: speculative deep-time estimates (Precambrian)

const DATA = [
  {
    era: "Archean",
    time: "3.5 Bya",
    uncertainty: "very-low",
    totalBiomass: 80,
    breakdown: {
      "Deep biosphere": 70,
      "Surface microbes": 10,
    },
    note: "Life is microbial-only. The deep subsurface biosphere likely already dominates total biomass — a pattern that will hold for ~3 billion years. Surface life clings to shallow seas as stromatolites. No atmospheric oxygen.",
    color: "#6B4C3B",
  },
  {
    era: "Late Proterozoic",
    time: "800 Mya",
    uncertainty: "very-low",
    totalBiomass: 90,
    breakdown: {
      "Deep biosphere": 70,
      "Surface microbes": 12,
      "Algae & Protists": 8,
    },
    note: "Eukaryotes diversify. Oxygen accumulates. First multicellular life. Deep biosphere still dominates by ~10×. Snowball Earth glaciations bookend the period.",
    color: "#5A6E3A",
  },
  {
    era: "Cambrian",
    time: "500 Mya",
    uncertainty: "low",
    totalBiomass: 110,
    breakdown: {
      "Deep biosphere": 70,
      "Surface microbes": 14,
      "Algae & Protists": 20,
      Animals: 6,
    },
    note: "Animal body plans explode in the oceans. But marine skeletal biomass is still modest — under 10% of carbonate rock volume. Land remains essentially barren. Deep biosphere still outweighs surface life roughly 5:1.",
    color: "#3A7E6E",
  },
  {
    era: "Devonian",
    time: "380 Mya",
    uncertainty: "low",
    totalBiomass: 350,
    breakdown: {
      Plants: 200,
      "Deep biosphere": 70,
      Fungi: 30,
      "Surface microbes": 15,
      "Algae & Protists": 25,
      Animals: 10,
    },
    note: "The single greatest biomass revolution in Earth's history: vascular plants colonize land and forests appear. Surface biomass overtakes the deep biosphere for the first time. Atmospheric O₂ climbs.",
    color: "#2E7D32",
  },
  {
    era: "Carboniferous",
    time: "310 Mya",
    uncertainty: "low",
    totalBiomass: 600,
    breakdown: {
      Plants: 450,
      "Deep biosphere": 70,
      Fungi: 35,
      "Surface microbes": 15,
      "Algae & Protists": 20,
      Animals: 10,
    },
    note: "Vast coal-forming forests of giant lycopsids and ferns. O₂ peaks near 30–35%. Note: coal deposits reflect organic burial over millions of years — not standing biomass at any moment — so peaks shouldn't be exaggerated.",
    color: "#1B5E20",
  },
  {
    era: "Late Cretaceous",
    time: "70 Mya",
    uncertainty: "low",
    totalBiomass: 750,
    breakdown: {
      Plants: 550,
      "Deep biosphere": 70,
      Fungi: 40,
      "Surface microbes": 18,
      "Algae & Protists": 50,
      Animals: 22,
    },
    note: "Flowering plants (angiosperms) radiate, increasing terrestrial productivity. Marine skeletal biomass rises above 40% of carbonate rock volume — mollusks, corals, foraminifera. Likely the highest biomass of the Mesozoic.",
    color: "#3D8B37",
  },
  {
    era: "Pre-Human Holocene",
    time: "~10 Kya",
    uncertainty: "medium",
    totalBiomass: 1080,
    breakdown: {
      Plants: 916,
      "Deep biosphere": 70,
      Fungi: 12,
      "Surface microbes": 12,
      "Algae & Protists": 4,
      Animals: 6,
    },
    note: "Erb et al. (2018) estimate potential vegetation under current climate at ~916 Gt C. Dense forests across all continents, abundant megafauna, fish stocks at pre-industrial levels. This is the natural baseline humans inherited.",
    color: "#2D6A30",
  },
  {
    era: "Present Day",
    time: "2025",
    uncertainty: "high",
    totalBiomass: 553,
    breakdown: {
      Plants: 450,
      "Deep biosphere": 70,
      Fungi: 12,
      "Surface microbes": 7,
      "Algae & Protists": 4,
      Animals: 2,
    },
    note: "Bar-On et al. (2018): plant biomass roughly halved by deforestation and land management (916 → 450 Gt C, Erb 2018). Wild mammals reduced ~85%; livestock now outweigh wild mammals ~10:1. A geologically rapid decline.",
    color: "#D84315",
  },
];

const GROUP_COLORS = {
  Plants: "#4CAF50",
  "Deep biosphere": "#795548",
  "Surface microbes": "#FF9800",
  Fungi: "#9C27B0",
  "Algae & Protists": "#00ACC1",
  Animals: "#E53935",
};

const UNCERTAINTY_LABELS = {
  high: { label: "Well-constrained", color: "#4CAF50", pattern: false },
  medium: { label: "Reconstruction", color: "#FFC107", pattern: false },
  low: { label: "Order-of-magnitude", color: "#FF9800", pattern: true },
  "very-low": { label: "Speculative", color: "#F44336", pattern: true },
};

export default function BiomassTimeline() {
  const [selected, setSelected] = useState(7);
  const maxBiomass = 1100;

  const current = DATA[selected];
  const uncertainty = UNCERTAINTY_LABELS[current.uncertainty];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(170deg, #0a0f0d 0%, #0d1a14 40%, #0f1610 100%)",
      color: "#e0e8e4",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      padding: "28px 20px",
      boxSizing: "border-box",
    }}>
      {/* Title */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <h1 style={{
          fontSize: "clamp(20px, 4vw, 32px)",
          fontWeight: 400,
          letterSpacing: "0.08em",
          margin: 0,
          color: "#c8e6c9",
          textTransform: "uppercase",
        }}>
          Biomass Through Time
        </h1>
        <p style={{
          fontSize: 12,
          color: "#7a9a80",
          marginTop: 6,
          letterSpacing: "0.12em",
          fontStyle: "italic",
          maxWidth: 540,
          margin: "6px auto 0",
          lineHeight: 1.5,
        }}>
          Estimated gigatons of carbon · uncertainty grows substantially with depth in time
        </p>
      </div>

      {/* Uncertainty legend */}
      <div style={{
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 16,
        marginBottom: 24,
        fontSize: 10,
        color: "#7a9a80",
        letterSpacing: "0.05em",
      }}>
        {Object.entries(UNCERTAINTY_LABELS).map(([key, val]) => (
          <div key={key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{
              width: 12,
              height: 12,
              borderRadius: 2,
              background: val.color,
              opacity: val.pattern ? 0.5 : 1,
              backgroundImage: val.pattern
                ? `repeating-linear-gradient(45deg, ${val.color}, ${val.color} 2px, transparent 2px, transparent 4px)`
                : "none",
              border: `1px solid ${val.color}`,
            }} />
            <span>{val.label}</span>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: 0,
        marginBottom: 32,
        maxWidth: 880,
        margin: "0 auto 32px",
      }}>
        {DATA.map((d, i) => {
          const barH = Math.max(14, (d.totalBiomass / maxBiomass) * 160);
          const isActive = i === selected;
          const unc = UNCERTAINTY_LABELS[d.uncertainty];
          const usePattern = unc.pattern;
          return (
            <div
              key={i}
              onClick={() => setSelected(i)}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                cursor: "pointer",
                padding: "0 2px",
              }}
            >
              <div style={{
                fontSize: "clamp(8px, 1.4vw, 11px)",
                color: isActive ? "#fff" : "#5a7a60",
                marginBottom: 4,
                fontWeight: isActive ? 700 : 400,
                whiteSpace: "nowrap",
                transition: "color 0.3s",
              }}>
                ~{d.totalBiomass}
              </div>
              <div style={{
                width: "100%",
                maxWidth: 64,
                height: barH,
                background: isActive
                  ? d.color
                  : "#1f2a22",
                backgroundImage: usePattern
                  ? `repeating-linear-gradient(45deg, ${isActive ? d.color : "#2a3a2e"}, ${isActive ? d.color : "#2a3a2e"} 3px, ${isActive ? d.color + "66" : "#1a2a1e"} 3px, ${isActive ? d.color + "66" : "#1a2a1e"} 6px)`
                  : "none",
                borderRadius: "4px 4px 0 0",
                border: isActive ? `2px solid ${d.color}` : "1px solid #2a3a2e",
                borderBottom: "none",
                transition: "all 0.3s ease",
                boxShadow: isActive ? `0 0 20px ${d.color}55` : "none",
                position: "relative",
              }}>
                {/* uncertainty indicator dot */}
                <div style={{
                  position: "absolute",
                  top: -7,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: unc.color,
                  opacity: isActive ? 1 : 0.5,
                  transition: "opacity 0.3s",
                }} />
              </div>
              <div style={{
                width: "100%",
                maxWidth: 64,
                height: 3,
                background: isActive ? d.color : "#2a3a2e",
              }} />
              <div style={{
                fontSize: "clamp(7px, 1.2vw, 10px)",
                color: isActive ? "#c8e6c9" : "#4a6a50",
                marginTop: 6,
                textAlign: "center",
                fontWeight: isActive ? 600 : 400,
                lineHeight: 1.25,
                transition: "color 0.3s",
              }}>
                {d.era.split(" ").map((w, j) => <span key={j}>{w}<br/></span>)}
              </div>
              <div style={{
                fontSize: "clamp(6px, 1vw, 9px)",
                color: isActive ? "#7a9a80" : "#3a5a40",
                marginTop: 2,
              }}>
                {d.time}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail card */}
      <div style={{
        maxWidth: 720,
        margin: "0 auto",
        background: "linear-gradient(135deg, #121f17 0%, #0f1a13 100%)",
        border: `1px solid ${current.color}44`,
        borderRadius: 12,
        padding: "24px 26px",
        boxShadow: `0 4px 40px ${current.color}15`,
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 18,
          gap: 12,
          flexWrap: "wrap",
        }}>
          <div>
            <h2 style={{
              fontSize: "clamp(18px, 3vw, 25px)",
              margin: 0,
              color: current.color,
              fontWeight: 400,
            }}>
              {current.era}
            </h2>
            <div style={{ fontSize: 12, color: "#6a8a70", marginTop: 2 }}>
              {current.time}
            </div>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              marginTop: 8,
              padding: "2px 8px",
              background: `${uncertainty.color}15`,
              border: `1px solid ${uncertainty.color}66`,
              borderRadius: 10,
              fontSize: 10,
              color: uncertainty.color,
              letterSpacing: "0.05em",
            }}>
              <span style={{
                width: 5,
                height: 5,
                borderRadius: "50%",
                background: uncertainty.color,
              }} />
              {uncertainty.label}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{
              fontSize: "clamp(24px, 4vw, 36px)",
              fontWeight: 300,
              color: "#e0e8e4",
              letterSpacing: "-0.02em",
              lineHeight: 1,
            }}>
              ~{current.totalBiomass}
            </div>
            <div style={{ fontSize: 12, color: "#6a8a70", marginTop: 2 }}>
              Gt C total
            </div>
          </div>
        </div>

        {/* Stacked bar */}
        <div style={{
          display: "flex",
          height: 30,
          borderRadius: 6,
          overflow: "hidden",
          marginBottom: 16,
          border: "1px solid #1a2a1e",
        }}>
          {Object.entries(current.breakdown).map(([group, val]) => {
            const pct = (val / current.totalBiomass) * 100;
            if (pct < 0.4) return null;
            return (
              <div
                key={group}
                title={`${group}: ${val} Gt C (${pct.toFixed(1)}%)`}
                style={{
                  width: `${pct}%`,
                  background: GROUP_COLORS[group] || "#555",
                  transition: "width 0.5s ease",
                }}
              />
            );
          })}
        </div>

        {/* Legend */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "6px 18px",
          marginBottom: 16,
        }}>
          {Object.entries(current.breakdown).map(([group, val]) => (
            <div key={group} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 9,
                height: 9,
                borderRadius: 2,
                background: GROUP_COLORS[group],
                flexShrink: 0,
              }} />
              <span style={{ fontSize: 11, color: "#a0b8a4" }}>{group}</span>
              <span style={{ fontSize: 11, color: "#6a8a70", fontStyle: "italic" }}>
                {val}
              </span>
            </div>
          ))}
        </div>

        {/* Narrative */}
        <p style={{
          fontSize: 13,
          lineHeight: 1.65,
          color: "#94b098",
          margin: 0,
          borderTop: "1px solid #1a2a1e",
          paddingTop: 14,
          fontStyle: "italic",
        }}>
          {current.note}
        </p>
      </div>

      {/* Sources */}
      <div style={{
        textAlign: "center",
        fontSize: 10,
        color: "#3a5a40",
        marginTop: 24,
        maxWidth: 720,
        margin: "24px auto 0",
        lineHeight: 1.7,
      }}>
        <strong style={{ color: "#5a7a60", letterSpacing: "0.1em" }}>SOURCES</strong>
        <br />
        Bar-On, Phillips & Milo (2018, PNAS) — modern biomass distribution &nbsp;·&nbsp;
        Erb et al. (2018, Nature) — potential vs. actual vegetation
        <br />
        McMahon & Parnell (2018, J. Geol. Soc.) — deep biosphere through time &nbsp;·&nbsp;
        Singh et al. (2025, Curr. Biol.) — Phanerozoic marine biomass
        <br />
        Whitman et al. (1998) — prokaryote abundance &nbsp;·&nbsp;
        Bambach (1993) — Phanerozoic marine consumer biomass
      </div>
    </div>
  );
}
