// ─────────────────────────────────────────────
//  src/components/SquadPanel.jsx
//  Right panel: search bar, role filter tabs,
//  scrollable draggable squad list.
// ─────────────────────────────────────────────

import { useState } from "react";
import { Droppable } from "@hello-pangea/dnd";
import SquadRow from "./SquadRow";
import { ROLE_META, MAX_OVERSEAS, MAX_XI } from "../constants/teamBuilder";

/**
 * @param {array}    players      - Full squad for this team
 * @param {array}    xi           - Current playing XII (to exclude already-selected)
 * @param {string}   teamPrimary  - Team hex color
 * @param {function} onAdd        - Called with a player object to add to XII
 * @param {function} onSpotlight  - Called with a player object for spotlight modal
 */
export default function SquadPanel({ players, xi, teamPrimary, onAdd, onSpotlight }) {
  const [search,     setSearch]     = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const overseasInXI = xi.filter(p => p.overseas).length;

  // Filter: search text + role tab + not already in XI
  const filtered = players.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (roleFilter === "all" || p.role === roleFilter) &&
    !xi.find(x => x.id === p.id)
  );

  // Work out why a player might be disabled
  const getDisabledHint = (player) => {
    if (xi.length >= MAX_XI)                              return "XII is full";
    if (player.overseas && overseasInXI >= MAX_OVERSEAS)  return "Overseas limit (4) reached";
    return null;
  };

  return (
    <div className="tb__sq-panel">
      {/* Header */}
      <div className="tb__panel-hd">
        <h2>Squad</h2>
        <span className="tb__sq-cnt">{filtered.length}</span>
      </div>

      {/* Search + role tabs */}
      <div className="tb__sq-controls">
        {/* Search box */}
        <div className="tb__srch-wrap">
          <span className="tb__srch-icon">🔍</span>
          <input
            className="tb__srch"
            type="text"
            placeholder="Search player…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="tb__srch-x" onClick={() => setSearch("")}>✕</button>
          )}
        </div>

        {/* Role filter tabs */}
        <div className="tb__role-tabs">
          {["all", "Batter", "WK-Batter", "All-rounder", "Bowler"].map(r => (
            <button
              key={r}
              className={`tb__rtab ${roleFilter === r ? "on" : ""}`}
              onClick={() => setRoleFilter(r)}
              style={
                roleFilter === r && r !== "all"
                  ? {
                      background:  ROLE_META[r].color,
                      borderColor: ROLE_META[r].color,
                      color:       "#000",
                      fontWeight:  700,
                    }
                  : undefined
              }
            >
              {r === "all" ? "All" : ROLE_META[r].badge}
            </button>
          ))}
        </div>
      </div>

      {/* Droppable squad list */}
      <Droppable droppableId="squad">
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`tb__sq-list ${snapshot.isDraggingOver ? "dov" : ""}`}
          >
            {filtered.length === 0 && (
              <div className="tb__sq-empty">
                {search ? `No results for "${search}"` : "All players selected!"}
              </div>
            )}

            {filtered.map((player, idx) => {
              const hint     = getDisabledHint(player);
              const disabled = !!hint;
              return (
                <SquadRow
                  key={player.id}
                  player={player}
                  index={idx}
                  disabled={disabled}
                  disabledHint={hint}
                  teamPrimary={teamPrimary}
                  onAdd={onAdd}
                  onSpotlight={onSpotlight}
                />
              );
            })}

            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}