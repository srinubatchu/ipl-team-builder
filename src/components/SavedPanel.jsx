// ─────────────────────────────────────────────
//  src/components/SavedPanel.jsx
//  Save up to 8 named lineups per team in localStorage.
//  Load any saved lineup back into the builder.
// ─────────────────────────────────────────────

import { useState } from "react";
import { loadSaved, persistSaved } from "../constants/teamBuilder";

export default function SavedPanel({ team, xi, onLoad, onClose }) {
  const [saved, setSaved] = useState(() => loadSaved(team.short));

  /** Save the current XII with a user-provided name */
  const handleSave = () => {
    if (xi.length === 0) return;
    const name = prompt("Name this lineup:")?.trim();
    if (!name) return;

    const entry = { name, ids: xi.map(p => p.id), ts: Date.now() };
    const next  = [entry, ...saved].slice(0, 8); // keep max 8

    setSaved(next);
    persistSaved(team.short, next);
  };

  /** Load a saved lineup back into the builder */
  const handleLoad = (entry) => {
    const players = entry.ids
      .map(id => team.players.find(p => p.id === id))
      .filter(Boolean);
    onLoad(players);
    onClose();
  };

  /** Delete a saved lineup by its timestamp */
  const handleDelete = (ts) => {
    const next = saved.filter(s => s.ts !== ts);
    setSaved(next);
    persistSaved(team.short, next);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="saved-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Saved Lineups</h3>
          <button onClick={onClose}>✕</button>
        </div>

        <div className="saved-body">
          {/* Save current XII */}
          <button
            className="saved-save-btn"
            onClick={handleSave}
            disabled={xi.length === 0}
          >
            + Save Current XII {xi.length === 0 ? "(empty)" : `(${xi.length} players)`}
          </button>

          {saved.length === 0 && (
            <div className="saved-empty">No saved lineups yet</div>
          )}

          {/* Saved lineup cards */}
          {saved.map(s => (
            <div key={s.ts} className="saved-item">
              <div className="saved-item-info">
                <strong>{s.name}</strong>
                <span>
                  {s.ids.length} players · {new Date(s.ts).toLocaleDateString()}
                </span>
              </div>
              <div className="saved-item-acts">
                <button className="saved-load" onClick={() => handleLoad(s)}>Load</button>
                <button className="saved-del"  onClick={() => handleDelete(s.ts)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}