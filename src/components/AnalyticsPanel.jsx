// ─────────────────────────────────────────────
//  src/components/AnalyticsPanel.jsx
//  Inline analytics: role donut, batting hand split, bowling attack
// ─────────────────────────────────────────────

import { ROLE_META } from "../constants/teamBuilder";

export default function AnalyticsPanel({ xi }) {
  if (xi.length === 0) {
    return <div className="ap-empty">Add players to see analytics</div>;
  }

  // ── Role breakdown ──
  const roleBreakdown = Object.entries(ROLE_META).map(([role, m]) => ({
    role,
    color: m.color,
    count: xi.filter(p => p.role === role).length,
  }));
  const total = xi.length;

  // ── Batting hand split ──
  const lhb = xi.filter(p => p.battingStyle?.includes("Left-hand")).length;
  const rhb = xi.filter(p => p.battingStyle?.includes("Right-hand")).length;

  // ── Bowling attack split ──
  // Only count players who actually bowl (bowlingStyle is not "—" or empty)
  const canBowl = xi.filter(p =>["Bowler" , "All-rounder"].includes(p.role) && p.bowlingStyle && p.bowlingStyle !== "—");
  const pace = canBowl.filter(p => {
    const s = p.bowlingStyle.toLowerCase();
    return s.includes("fast") || s.includes("medium");
  }).length;
  const spin = canBowl.filter(p => {
    const s = p.bowlingStyle.toLowerCase();
    return s.includes("spin") || s.includes("break") || s.includes("orthodox") || s.includes("wrist");
  }).length;
  const other = canBowl.length - pace - spin; // mystery / cutters / etc.

  // ── Donut chart (SVG) ──
  const CX = 50, CY = 50, R = 34, STROKE = 10;
  const circum = 2 * Math.PI * R;
  let offset = 0;
  const donutSlices = roleBreakdown
    .filter(d => d.count > 0)
    .map(d => {
      const pct   = d.count / total;
      const slice = {
        ...d,
        dashArray:  `${pct * circum} ${circum}`,
        dashOffset: -offset * circum, // negative = clockwise from top
      };
      offset += pct;
      return slice;
    });

  // ── Reusable horizontal bar ──
  const Bar = ({ segments }) => {
    const totalSeg = segments.reduce((a, s) => a + s.value, 0) || 1;
    return (
      <div className="ap-bar-track">
        {segments.map(s => (
          <div
            key={s.label}
            className="ap-bar-seg"
            style={{ width: `${(s.value / totalSeg) * 100}%`, background: s.color }}
            title={`${s.label}: ${s.value}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="ap-grid">

      {/* ── Role donut ── */}
      <div className="ap-card">
        <div className="ap-card-title">Role Breakdown</div>
        <div className="ap-donut-wrap">
          <svg viewBox="0 0 100 100" className="ap-donut">
            {/* track ring */}
            <circle cx={CX} cy={CY} r={R} fill="none"
              stroke="rgba(255,255,255,0.06)" strokeWidth={STROKE} />
            {/* coloured slices */}
            {donutSlices.map(s => (
              <circle key={s.role}
                cx={CX} cy={CY} r={R}
                fill="none"
                stroke={s.color}
                strokeWidth={STROKE}
                strokeDasharray={s.dashArray}
                strokeDashoffset={s.dashOffset}
                strokeLinecap="butt"
                style={{ transition: "all .4s" }}
              />
            ))}
            {/* centre label */}
            <text x={CX} y={CY + 2} textAnchor="middle" fill="#eef"
              fontSize="14" fontWeight="700" fontFamily="Barlow Condensed,sans-serif">
              {total}
            </text>
            <text x={CX} y={CY + 11} textAnchor="middle" fill="#556"
              fontSize="6" fontFamily="DM Sans,sans-serif">
              players
            </text>
          </svg>

          <div className="ap-legend">
            {roleBreakdown.map(d => (
              <div key={d.role} className="ap-legend-item">
                <span className="ap-legend-dot" style={{ background: d.color }} />
                <span>{ROLE_META[d.role].badge}</span>
                <strong>{d.count}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Split bars ── */}
      <div className="ap-card">

        {/* Batting hand */}
        <div className="ap-card-title">Batting Hand Split</div>
        <div className="ap-bar-row">
          <Bar segments={[
            { label: "LHB", value: lhb, color: "#a78bfa" },
            { label: "RHB", value: rhb, color: "#60a5fa" },
          ]} />
          <span className="ap-bar-nums">{lhb} / {rhb}</span>
        </div>
        <div className="ap-bar-legend">
          <span style={{ color: "#a78bfa" }}>■ LHB ({lhb})</span>
          <span style={{ color: "#60a5fa" }}>■ RHB ({rhb})</span>
        </div>

        {/* Bowling attack */}
        <div className="ap-card-title" style={{ marginTop: 16 }}>Bowling Attack</div>
        <div className="ap-bar-row">
          <Bar segments={[
            { label: "Pace",  value: pace,  color: "#f59e0b" },
            { label: "Spin",  value: spin,  color: "#34d399" },
            { label: "Other", value: other, color: "#a78bfa" },
          ]} />
          <span className="ap-bar-nums">
            {pace} / {spin}{other > 0 ? ` / ${other}` : ""}
          </span>
        </div>
        <div className="ap-bar-legend">
          <span style={{ color: "#f59e0b" }}>■ Pace ({pace})</span>
          <span style={{ color: "#34d399" }}>■ Spin ({spin})</span>
          {other > 0 && <span style={{ color: "#a78bfa" }}>■ Other ({other})</span>}
          <span style={{ color: "var(--tx3)", marginLeft: "auto", fontSize: 10 }}>
          </span>
        </div>

      </div>
    </div>
  );
}