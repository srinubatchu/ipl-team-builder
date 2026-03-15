// ─────────────────────────────────────────────
//  src/components/SpotlightModal.jsx
//  Full player stats modal — click avatar to open
// ─────────────────────────────────────────────

import { ROLE_META, avatarUrl } from "../constants/teamBuilder";

export default function SpotlightModal({ player, team, onClose }) {
  if (!player) return null;

  const m        = ROLE_META[player.role];
  const s        = player.stats || {};
  const isBatter = player.role === "Batter" || player.role === "WK-Batter";
  const isBowler = player.role === "Bowler"  || player.role === "All-rounder";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="spot-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        {/* Hero strip */}
        <div className="spot-hero"
          style={{ background: `linear-gradient(135deg, ${team.primary}33, transparent)` }}>
          <img
            className="spot-avatar"
            src={avatarUrl(player.name, team.primary)}
            alt={player.name}
          />
          <div className="spot-info">
            <div className="spot-name">
              {player.name}
              {player.isCaptain && <span className="spot-c-badge">C</span>}
              {player.isLegend  && <span className="spot-leg-badge">★ Legend</span>}
            </div>
            <div className="spot-meta">
              <span>#{player.jersey}</span>
              <span>Age {player.age}</span>
              {player.nationality && <span>🌍 {player.nationality}</span>}
            </div>
            <div className="spot-role-badge" style={{ color: m.color, background: m.bg }}>
              {m.icon} {m.badge}
            </div>
          </div>
        </div>

        {/* Batting / bowling style */}
        <div className="spot-styles">
          <div className="spot-style-item">
            <span>Batting</span>
            <strong>{player.battingStyle || "—"}</strong>
          </div>
          <div className="spot-style-item">
            <span>Bowling</span>
            <strong>{player.bowlingStyle || "—"}</strong>
          </div>
        </div>

        {/* Stat grid */}
        <div className="spot-stats-grid">
          <div className="spot-stat"><span>{s.caps    || 0}</span><label>IPL Caps</label></div>

          {(isBatter || player.role === "All-rounder") && <>
            <div className="spot-stat"><span>{s.runs   || 0}</span><label>Runs</label></div>
            <div className="spot-stat"><span>{s.avg    || 0}</span><label>Avg</label></div>
            <div className="spot-stat"><span>{s.sr     || 0}</span><label>S/R</label></div>
            <div className="spot-stat"><span>{s.hs     || 0}</span><label>HS</label></div>
          </>}

          {isBowler && <>
            <div className="spot-stat"><span>{s.wickets  || 0}</span><label>Wickets</label></div>
            <div className="spot-stat"><span>{s.economy  || 0}</span><label>Economy</label></div>
            <div className="spot-stat"><span>{s.bb       || "—"}</span><label>Best</label></div>
          </>}
        </div>
      </div>
    </div>
  );
}