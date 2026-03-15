// ─────────────────────────────────────────────
//  src/components/SquadRow.jsx
//  Draggable row in the squad list panel.
//  Click avatar → Spotlight. Click + → add to XII.
// ─────────────────────────────────────────────

import { Draggable } from "@hello-pangea/dnd";
import { ROLE_META, avatarUrl } from "../constants/teamBuilder";

/**
 * @param {object}   player       - Player data
 * @param {number}   index        - Index within the filtered list (for DnD)
 * @param {boolean}  disabled     - True when overseas limit or XII full
 * @param {string}   disabledHint - Tooltip text explaining why disabled
 * @param {string}   teamPrimary  - Team hex color
 * @param {function} onAdd        - Called with player when + clicked
 * @param {function} onSpotlight  - Called with player when avatar clicked
 */
export default function SquadRow({
  player,
  index,
  disabled,
  disabledHint,
  teamPrimary,
  onAdd,
  onSpotlight,
}) {
  const m = ROLE_META[player.role];

  return (
    <Draggable
      draggableId={`squad-${player.id}`}
      index={index}
      isDragDisabled={disabled}
    >
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={[
            "tb__sq-row",
            disabled          ? "dis"  : "",
            snapshot.isDragging ? "drag" : "",
          ].filter(Boolean).join(" ")}
        >
          {/* Avatar (clickable → Spotlight) */}
          <div
            className="tb__sq-av-wrap"
            onClick={() => onSpotlight(player)}
            style={{ cursor: "pointer" }}
            title="View player stats"
          >
            <img
              className="tb__sq-av"
              src={avatarUrl(player.name, teamPrimary)}
              alt={player.name}
            />
            {player.overseas && (
              <span
                className="tb__sq-os"
                title={`Overseas · ${player.nationality || ""}`}
              >
                ✈
              </span>
            )}
          </div>

          {/* Name + sub-info */}
          <div className="tb__sq-info">
            <div className="tb__sq-name">
              {player.name}
              {player.isCaptain && (
                <span className="tb__sq-crown" title="Team Captain">C</span>
              )}
              {player.isLegend && (
                <span className="tb__sq-leg" title="Legend">★</span>
              )}
            </div>
            <div className="tb__sq-sub">
              #{player.jersey} · Age {player.age}
              {player.nationality && ` · ${player.nationality}`}
            </div>
          </div>

          {/* Role badge + Add button */}
          <div className="tb__sq-right">
            <span
              className="tb__sq-badge"
              style={{ color: m.color, background: m.bg }}
            >
              {m.badge}
            </span>
            <button
              className={`tb__add ${disabled ? "dis" : ""}`}
              onClick={() => !disabled && onAdd(player)}
              disabled={disabled}
              title={disabledHint || "Add to XII"}
            >
              +
            </button>
          </div>
        </div>
      )}
    </Draggable>
  );
}