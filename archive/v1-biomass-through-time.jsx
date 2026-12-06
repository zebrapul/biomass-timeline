import { useState } from "react";

const DATA = [
  {
    era: "Archean",
    time: "3.5 Bya",
    years: -3500,
    totalBiomass: 5,
    breakdown: { Bacteria: 4, Archaea: 1 },
    note: "Life is exclusively microbial. Stromatolites dominate shallow seas. No oxygen in atmosphere yet.",
    color: "#6B4C3B",
  },
  {
    era: "Late Proterozoic",
    time: "800 Mya",
    years: -800,
    totalBiomass: 20,
    breakdown: { Bacteria: 10, Archaea: 3, "Algae & Protists": 7 },
    note: "Eukaryotes diversify. Oxygen rises. First multicellular organisms appear. Snowball Earth events reshape life.",
    color: "#5A6E3A",
  },
  {
    era: "Cambrian",
    time: "500 Mya",
    years: -500,
    totalBiomass: 40,
    breakdown: { Bacteria: 12, Archaea: 3, "Algae & Protists": 20, Animals: 5 },
    note: "Explosion of animal body plans. Marine ecosystems flourish with complex food webs. Land still barren.",
    color: "#3A7E6E",
  },
  {
    era: "Devonian",
    time: "380 Mya",
    years: -380,
    totalBiomass: 200,
    breakdown: { Plants: 100, Bacteria: 30, Fungi: 20, Archaea: 5, "Algae & Protists": 35, Animals: 10 },
    note: "First forests appear — a revolution. Plants colonize land massively, driving a huge biomass increase and O₂ surge.",
    color: "#2E7D32",
  },
  {
    era: "Carboniferous",
    time: "310 Mya",
    years: -310,
    totalBiomass: 800,
    breakdown: { Plants: 650, Bacteria: 50, Fungi: 40, Archaea: 6, "Algae & Protists": 40, Animals: 14 },
    note: "Peak ancient forests. Giant trees, ferns, and lycopsids blanket the continents. Coal deposits form. O₂ at ~35%.",
    color: "#1B5E20",
  },
  {
    era: "Late Permian",
    time: "260 Mya",
    years: -260,
    totalBiomass: 600,
    breakdown: { Plants: 450, Bacteria: 50, Fungi: 40, Archaea: 6, "Algae & Protists": 38, Animals: 16 },
    note: "Diverse terrestrial ecosystems with early reptile radiations. Ends with the Great Dying — 90%+ species lost.",
    color: "#8B4513",
  },
  {
    era: "Jurassic",
    time: "160 Mya",
    years: -160,
    totalBiomass: 700,
    breakdown: { Plants: 550, Bacteria: 45, Fungi: 40, Archaea: 5, "Algae & Protists": 40, Animals: 20 },
    note: "Recovery and radiation. Conifers and ferns dominate. Dinosaurs diversify. Warm global climate supports lush growth.",
    color: "#4A7C59",
  },
  {
    era: "Late Cretaceous",
    time: "70 Mya",
    years: -70,
    totalBiomass: 1000,
    breakdown: { Plants: 800, Bacteria: 55, Fungi: 50, Archaea: 6, "Algae & Protists": 60, Animals: 29 },
    note: "Flowering plants (angiosperms) radiate explosively, boosting total biomass to near all-time highs. Peak dinosaur diversity.",
    color: "#3D8B37",
  },
  {
    era: "Pre-Human Holocene",
    time: "10 Kya",
    years: -0.01,
    totalBiomass: 1100,
    breakdown: { Plants: 900, Bacteria: 70, Fungi: 12, Archaea: 7, "Algae & Protists": 8, Animals: 3 },
    note: "Post-ice-age recovery. Dense forests cover most continents. Rich megafauna. Likely peak Cenozoic biomass.",
    color: "#2D6A30",
  },
  {
    era: "Present Day",
    time: "2025",
    years: 0,
    totalBiomass: 550,
    breakdown: { Plants: 450, Bacteria: 70, Fungi: 12, Archaea: 7, "Algae & Protists": 4, Animals: 2 },
    note: "Humans have halved plant biomass via deforestation. Wild mammals declined ~85%. Livestock outweigh wild mammals ~10:1.",
    color: "#D84315",
  },
];

const GROUP_COLORS = {
  Plants: "#4CAF50",
  Bacteria: "#FF9800",
  Fungi: "#9C27B0",
  Archaea: "#607D8B",
  "Algae & Protists": "#00ACC1",
  Animals: "#E53935",
};

export default function BiomassTimeline() {
  const [selected, setSelected] = useState(9);
  const maxBiomass = 1100;

  const current = DATA[selected];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(170deg, #0a0f0d 0%, #0d1a14 40%, #0f1610 100%)",
      color: "#e0e8e4",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      padding: "32px 24px",
      boxSizing: "border-box",
    }}>
      {/* Title */}
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <h1 style={{
          fontSize: "clamp(22px, 4vw, 34px)",
          fontWeight: 400,
          letterSpacing: "0.08em",
          margin: 0,
          color: "#c8e6c9",
          textTransform: "uppercase",
        }}>
          Biomass Through Time
        </h1>
        <p style={{
          fontSize: 13,
          color: "#7a9a80",
          marginTop: 6,
          letterSpacing: "0.15em",
          fontStyle: "italic",
        }}>
          Estimated gigatons of carbon · highly approximate for deep time
        </p>
      </div>

      {/* Timeline selector */}
      <div style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: 0,
        marginBottom: 36,
        padding: "0 8px",
        maxWidth: 900,
        margin: "0 auto 36px",
      }}>
        {DATA.map((d, i) => {
          const barH = Math.max(12, (d.totalBiomass / maxBiomass) * 140);
          const isActive = i === selected;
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
                transition: "all 0.3s ease",
              }}
            >
              <div style={{
                fontSize: "clamp(8px, 1.5vw, 11px)",
                color: isActive ? "#fff" : "#5a7a60",
                marginBottom: 4,
                fontWeight: isActive ? 700 : 400,
                textAlign: "center",
                transition: "color 0.3s",
                whiteSpace: "nowrap",
              }}>
                {d.totalBiomass}
              </div>
              <div style={{
                width: "100%",
                maxWidth: 60,
                height: barH,
                background: isActive
                  ? `linear-gradient(180deg, ${d.color}, ${d.color}88)`
                  : "linear-gradient(180deg, #2a3a2e, #1a2a1e)",
                borderRadius: "4px 4px 0 0",
                border: isActive ? `2px solid ${d.color}` : "1px solid #2a3a2e",
                borderBottom: "none",
                transition: "all 0.3s ease",
                boxShadow: isActive ? `0 0 20px ${d.color}44` : "none",
              }} />
              <div style={{
                width: "100%",
                maxWidth: 60,
                height: 3,
                background: isActive ? d.color : "#2a3a2e",
                transition: "background 0.3s",
              }} />
              <div style={{
                fontSize: "clamp(7px, 1.3vw, 10px)",
                color: isActive ? "#c8e6c9" : "#4a6a50",
                marginTop: 6,
                textAlign: "center",
                fontWeight: isActive ? 600 : 400,
                letterSpacing: "0.04em",
                lineHeight: 1.3,
                transition: "color 0.3s",
              }}>
                {d.era.split(" ").map((w, j) => <span key={j}>{w}<br/></span>)}
              </div>
              <div style={{
                fontSize: "clamp(6px, 1.1vw, 9px)",
                color: isActive ? "#7a9a80" : "#3a5a40",
                marginTop: 2,
                transition: "color 0.3s",
              }}>
                {d.time}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail panel */}
      <div style={{
        maxWidth: 700,
        margin: "0 auto",
        background: "linear-gradient(135deg, #121f17 0%, #0f1a13 100%)",
        border: `1px solid ${current.color}44`,
        borderRadius: 12,
        padding: "28px 28px 24px",
        boxShadow: `0 4px 40px ${current.color}15`,
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}>
          <div>
            <h2 style={{
              fontSize: "clamp(18px, 3vw, 26px)",
              margin: 0,
              color: current.color,
              fontWeight: 400,
            }}>
              {current.era}
            </h2>
            <span style={{ fontSize: 13, color: "#6a8a70" }}>{current.time}</span>
          </div>
          <div style={{
            fontSize: "clamp(24px, 4vw, 38px)",
            fontWeight: 300,
            color: "#e0e8e4",
            letterSpacing: "-0.02em",
          }}>
            {current.totalBiomass} <span style={{ fontSize: 14, color: "#6a8a70" }}>Gt C</span>
          </div>
        </div>

        {/* Stacked bar */}
        <div style={{
          display: "flex",
          height: 32,
          borderRadius: 6,
          overflow: "hidden",
          marginBottom: 20,
          border: "1px solid #1a2a1e",
        }}>
          {Object.entries(current.breakdown).map(([group, val]) => {
            const pct = (val / current.totalBiomass) * 100;
            if (pct < 0.5) return null;
            return (
              <div
                key={group}
                title={`${group}: ${val} Gt C (${pct.toFixed(1)}%)`}
                style={{
                  width: `${pct}%`,
                  background: GROUP_COLORS[group] || "#555",
                  transition: "width 0.5s ease",
                  minWidth: pct > 2 ? 2 : 0,
                }}
              />
            );
          })}
        </div>

        {/* Legend with values */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px 20px",
          marginBottom: 20,
        }}>
          {Object.entries(current.breakdown).map(([group, val]) => (
            <div key={group} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 10,
                height: 10,
                borderRadius: 2,
                background: GROUP_COLORS[group],
                flexShrink: 0,
              }} />
              <span style={{ fontSize: 12, color: "#a0b8a4" }}>
                {group}
              </span>
              <span style={{ fontSize: 12, color: "#6a8a70", fontStyle: "italic" }}>
                {val} Gt C
              </span>
            </div>
          ))}
        </div>

        {/* Note */}
        <p style={{
          fontSize: 14,
          lineHeight: 1.65,
          color: "#94b098",
          margin: 0,
          borderTop: "1px solid #1a2a1e",
          paddingTop: 16,
          fontStyle: "italic",
        }}>
          {current.note}
        </p>
      </div>

      {/* Caveat */}
      <p style={{
        textAlign: "center",
        fontSize: 11,
        color: "#3a5a40",
        marginTop: 28,
        maxWidth: 600,
        margin: "28px auto 0",
        lineHeight: 1.6,
      }}>
        Deep-time estimates are rough order-of-magnitude reconstructions based on fossil/geochemical evidence.
        Modern (present-day) values from Bar-On, Phillips & Milo 2018. Pre-human Holocene estimates
        from Erb et al. 2018 and others. Earlier periods are increasingly uncertain.
      </p>
    </div>
  );
}
