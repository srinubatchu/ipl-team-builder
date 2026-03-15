// ─────────────────────────────────────────────
//  src/components/CompareModal.jsx
//  Compare any two saved XIIs across all teams.
//  Highlights positions where players differ.
// ─────────────────────────────────────────────

import React, { useState, useMemo } from "react";
import teamsData from "../data/teams";
import {
  ROLE_META,
  HIGHLIGHT_BANDS,
  avatarUrl,
  loadSaved,
} from "../constants/teamBuilder";

/** Band label + separator shown before each group */
const BAND_BREAKS = [0, 3, 7, 11]; // indices where a new band starts

/** Role summary pills above each column */
function Summary({ entry }) {
  if (!entry) return null;
  const arr    = entry.players;
  const counts = Object.fromEntries(
    Object.keys(ROLE_META).map(r => [r, arr.filter(p => p.role === r).length])
  );

  return (
    <div className="cmp-summary-block">
      <div
        className="cmp-team-tag"
        style={{
          background:   entry.primary + "22",
          borderColor:  entry.primary + "55",
          color:        entry.primary,
        }}
      >
        {entry.short}
      </div>
      <div className="cmp-summary">
        {Object.entries(counts).map(([r, c]) =>
          c > 0 && (
            <div
              key={r}
              className="cmp-summary-pill"
              style={{ color: ROLE_META[r].color, background: ROLE_META[r].bg }}
            >
              {ROLE_META[r].badge} {c}
            </div>
          )
        )}
        <div className="cmp-summary-pill" style={{ color: "#fff", background: "rgba(255,255,255,0.08)" }}>
          ✈ {arr.filter(p => p.overseas).length}
        </div>
      </div>
    </div>
  );
}

/**
 * Scrollable player list for one lineup.
 * Renders band separators and highlights positions that differ
 * from the other lineup.
 */
function PlayerList({ entry, otherEntry }) {
  if (!entry) return <div className="cmp-empty">Select a lineup above</div>;

  return (
    <div className="cmp-list">
      {entry.players.map((p, i) => {
        const m        = ROLE_META[p.role];
        const band     = HIGHLIGHT_BANDS.find(b => b.slots.includes(i));
        const otherP   = otherEntry?.players[i];
        const isDiff   = otherEntry && otherP && otherP.id !== p.id;
        const showSep  = BAND_BREAKS.includes(i);

        return (
          <React.Fragment key={p.id}>
            {/* Band separator (Top Order / Middle Order / ...) */}
            {showSep && (
              <div className="cmp-band-sep" style={{ "--bc": band?.color || "transparent" }}>
                <span className="cmp-band-label" style={{ color: band?.color }}>
                  {band?.label}
                </span>
              </div>
            )}

            {/* Player row */}
            <div
              className={`cmp-row ${isDiff ? "cmp-row--diff" : ""}`}
              style={isDiff ? { "--diff-color": band?.color || "#f59e0b" } : undefined}
            >
              <span className="cmp-num" style={{ color: band?.color }}>#{i + 1}</span>
              <img
                src={avatarUrl(p.name, entry.primary)}
                alt={p.name}
                className="cmp-av"
              />
              <span className="cmp-pname">{p.name}</span>
              <span className="cmp-badge" style={{ color: m.color, background: m.bg }}>
                {m.badge}
              </span>
              {p.overseas && <span style={{ fontSize: 9 }}>✈</span>}
              {isDiff && (
                <span className="cmp-diff-dot" title={`Other lineup: ${otherP?.name}`}>●</span>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function CompareModal({ xi, currentTeam, onClose }) {
  // ── Gather every saved lineup from all teams + current unsaved XII ──
  const allSaved = useMemo(() => {
    const entries = [];

    // Current unsaved XII (if it has players)
    if (xi.length > 0) {
      entries.push({
        id:      "current",
        label:   `Current XII (${currentTeam.short} — unsaved)`,
        short:   currentTeam.short,
        primary: currentTeam.primary,
        players: xi,
      });
    }

    // All saved lineups across every team
    teamsData.forEach(t => {
      loadSaved(t.short).forEach(entry => {
        const players = entry.ids
          .map(id => t.players.find(p => p.id === id))
          .filter(Boolean);
        if (players.length > 0) {
          entries.push({
            id:      `${t.short}-${entry.ts}`,
            label:   `${entry.name} (${t.short})`,
            short:   t.short,
            primary: t.primary,
            players,
          });
        }
      });
    });

    return entries;
  }, [xi, currentTeam]);

  const [sel1, setSel1] = useState(allSaved[0]?.id || "");
  const [sel2, setSel2] = useState(allSaved[1]?.id || "");

  const lineup1 = allSaved.find(e => e.id === sel1) || null;
  const lineup2 = allSaved.find(e => e.id === sel2) || null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="cmp-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Compare Saved XIIs</h3>
          <button onClick={onClose}>✕</button>
        </div>

        {/* Not enough lineups saved yet */}
        {allSaved.length < 2 ? (
          <div className="cmp-no-saved">
            <div style={{ fontSize: 32, marginBottom: 10 }}>💾</div>
            <p>You need at least <strong>2 saved lineups</strong> to compare.</p>
            <p style={{ fontSize: 12, marginTop: 6, opacity: 0.6 }}>
              Save lineups via the 💾 button for any team first.
            </p>
          </div>
        ) : (
          <>
            {/* Lineup selectors */}
            <div className="cmp-pickers">
              {[
                { val: sel1, set: setSel1, other: sel2 },
                { val: sel2, set: setSel2, other: sel1 },
              ].map((side, i) => (
                <select
                  key={i}
                  className="cmp-picker-select"
                  value={side.val}
                  onChange={e => side.set(e.target.value)}
                >
                  <option value="">— Pick lineup {i + 1} —</option>
                  {allSaved.map(e => (
                    <option key={e.id} value={e.id} disabled={e.id === side.other}>
                      {e.label}
                    </option>
                  ))}
                </select>
              ))}
            </div>

            {/* Side-by-side columns */}
            <div className="cmp-layout">
              <div className="cmp-col">
                <Summary entry={lineup1} />
                <PlayerList entry={lineup1} otherEntry={lineup2} />
              </div>

              <div className="cmp-vs-divider">VS</div>

              <div className="cmp-col">
                <Summary entry={lineup2} />
                <PlayerList entry={lineup2} otherEntry={lineup1} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}