// ─────────────────────────────────────────────
//  src/components/H2HModal.jsx
//  Head-to-head stat comparison between any two players
// ─────────────────────────────────────────────

import { useState } from "react";
import { avatarUrl } from "../constants/teamBuilder";

/** Single stat row — highlights the winner */
function StatRow({ label, v1, v2, higherBetter = true }) {
  const n1 = parseFloat(v1) || 0;
  const n2 = parseFloat(v2) || 0;
  const w1 = higherBetter ? n1 > n2 : n1 < n2;
  const w2 = higherBetter ? n2 > n1 : n2 < n1;

  return (
    <div className="h2h-row">
      <span className={`h2h-val ${w1 ? "h2h-win" : ""}`}>{v1 || "—"}</span>
      <span className="h2h-label">{label}</span>
      <span className={`h2h-val ${w2 ? "h2h-win" : ""}`}>{v2 || "—"}</span>
    </div>
  );
}

export default function H2HModal({ players, team, onClose }) {
  const [p1, setP1] = useState(null);
  const [p2, setP2] = useState(null);

  const sorted = [...players].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="h2h-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Head-to-Head Compare</h3>
          <button onClick={onClose}>✕</button>
        </div>

        {/* Player pickers */}
        <div className="h2h-pickers">
          {[{ val: p1, set: setP1 }, { val: p2, set: setP2 }].map((side, i) => (
            <select
              key={i}
              className="h2h-select"
              value={side.val?.id || ""}
              onChange={e => side.set(players.find(p => p.id === e.target.value) || null)}
            >
              <option value="">Select Player {i + 1}</option>
              {sorted.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          ))}
        </div>

        {/* Comparison */}
        {p1 && p2 && (
          <div className="h2h-content">
            <div className="h2h-heads">
              <div className="h2h-head">
                <img src={avatarUrl(p1.name, team.primary)} alt={p1.name} />
                <span>{p1.name}</span>
              </div>
              <div className="h2h-vs">VS</div>
              <div className="h2h-head">
                <img src={avatarUrl(p2.name, team.primary)} alt={p2.name} />
                <span>{p2.name}</span>
              </div>
            </div>

            <StatRow label="IPL Caps"    v1={p1.stats?.caps}    v2={p2.stats?.caps} />
            <StatRow label="Runs"        v1={p1.stats?.runs}    v2={p2.stats?.runs} />
            <StatRow label="Average"     v1={p1.stats?.avg}     v2={p2.stats?.avg} />
            <StatRow label="Strike Rate" v1={p1.stats?.sr}      v2={p2.stats?.sr} />
            <StatRow label="Wickets"     v1={p1.stats?.wickets} v2={p2.stats?.wickets} />
            <StatRow label="Economy"     v1={p1.stats?.economy} v2={p2.stats?.economy} higherBetter={false} />
          </div>
        )}
      </div>
    </div>
  );
}