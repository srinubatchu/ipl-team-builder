// ─────────────────────────────────────────────
//  src/components/PlayingXII.jsx
//  Left panel: two droppable batting rows.
//  Each row has band separators (Top/Middle/Lower/Impact).
//  Ghost slots show empty positions.
// ─────────────────────────────────────────────

import React from "react";
import { Droppable } from "@hello-pangea/dnd";
import PlayerCard from "./PlayerCard";
import {
  ROW_GROUPS,
  HIGHLIGHT_BANDS,
  getBand,
} from "../constants/teamBuilder";

/**
 * Band legend pills shown above each row
 * (e.g.  🔵 Top Order 2/3  🟣 Middle Order 1/4)
 */
function BandLegend({ rowSlots, xi }) {
  const bandsInRow = HIGHLIGHT_BANDS.filter(b =>
    b.slots.some(s => rowSlots.includes(s))
  );

  return (
    <div className="tb__band-legend">
      {bandsInRow.map(band => {
        const filled = band.slots.filter(s => rowSlots.includes(s) && xi[s]).length;
        const total  = band.slots.filter(s => rowSlots.includes(s)).length;
        return (
          <div
            key={band.label}
            className="tb__band-pill"
            style={{ "--bc": band.color }}
          >
            <span className="tb__band-dot" />
            {band.label}
            <span className="tb__band-count">{filled}/{total}</span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * @param {array}    xi            - Ordered array of selected players
 * @param {string}   teamPrimary   - Team hex color
 * @param {string}   animatingIn   - Player id currently animating in
 * @param {string}   animatingOut  - Player id currently animating out
 * @param {function} onRemove      - Called with player.id
 * @param {function} onSpotlight   - Called with player object
 */
export default function PlayingXII({
  xi,
  teamPrimary,
  animatingIn,
  animatingOut,
  onRemove,
  onSpotlight,
}) {
  return (
    <div className="tb__xi-panel">
      {/* Panel header */}
      <div className="tb__panel-hd">
        <h2>Playing XII</h2>
        <span className="tb__panel-hint">
          Drag to rearrange batting order · Click avatar for stats
        </span>
      </div>

      <div className="tb__orders">
        {/* Empty state */}
        {xi.length === 0 && (
          <div className="tb__xi-empty">
            <div className="tb__xi-empty-icon">🏏</div>
            <p>Pick players from the squad →</p>
            <p className="tb__xi-empty-sub">
              Or click <strong>✨ Auto</strong> for a balanced XII
            </p>
          </div>
        )}

        {/* Two rows: #1–7 and #8–12 */}
        {xi.length > 0 && ROW_GROUPS.map(row => (
          <div className="tb__row-group" key={row.key}>
            <BandLegend rowSlots={row.slots} xi={xi} />

            <Droppable droppableId={`group-${row.key}`} direction="horizontal">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={[
                    "tb__row-cards",
                    snapshot.isDraggingOver ? "tb__row-cards--dov" : "",
                  ].filter(Boolean).join(" ")}
                >
                  {/* Filled slots */}
                  {row.slots
                    .map(slot => xi[slot])
                    .filter(Boolean)
                    .map((player, rowIdx) => {
                      const globalIdx = xi.findIndex(p => p.id === player.id);
                      const band      = getBand(globalIdx);

                      // Insert a vertical separator when the band changes
                      const prevSlot    = row.slots[rowIdx - 1];
                      const prevPlayer  = prevSlot !== undefined ? xi[prevSlot] : null;
                      const prevBand    = prevPlayer ? getBand(xi.indexOf(prevPlayer)) : null;
                      const bandChanged = prevBand && prevBand.label !== band?.label;

                      return (
                        <React.Fragment key={player.id}>
                          {bandChanged && (
                            <div
                              className="tb__band-sep"
                              style={{ "--bc": band?.color || "transparent" }}
                            />
                          )}
                          <PlayerCard
                            player={player}
                            globalIdx={globalIdx}
                            dragIndex={rowIdx}
                            teamPrimary={teamPrimary}
                            isEntering={animatingIn  === player.id}
                            isLeaving ={animatingOut === player.id}
                            onRemove={onRemove}
                            onSpotlight={onSpotlight}
                          />
                        </React.Fragment>
                      );
                    })}

                  {/* Ghost slots for unfilled positions */}
                  {row.slots
                    .filter(slot => !xi[slot])
                    .map(slot => {
                      const band = getBand(slot);
                      return (
                        <div
                          key={`ghost-${slot}`}
                          className="tb__card-ghost"
                          style={{ "--band-color": band?.color || "transparent" }}
                        >
                          <span className="tb__card-ghost-num">#{slot + 1}</span>
                        </div>
                      );
                    })}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </div>
  );
}