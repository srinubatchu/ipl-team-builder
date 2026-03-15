// ─────────────────────────────────────────────
//  src/components/PlayerCard.jsx
//  Draggable card displayed inside the Playing XII rows.
//  Click avatar → opens Spotlight modal.
//  Hover → shows remove button.
// ─────────────────────────────────────────────

import { Draggable } from "@hello-pangea/dnd";
import { ROLE_META, getBand, avatarUrl } from "../constants/teamBuilder";

/**
 * @param {object}   player       - Player data object
 * @param {number}   globalIdx    - 0-based position in the full xi array
 * @param {number}   dragIndex    - Index within this Droppable (for DnD)
 * @param {string}   teamPrimary  - Team hex color for avatar background
 * @param {boolean}  isEntering   - True for 1 frame when newly added (slide-in animation)
 * @param {boolean}  isLeaving    - True while removal animation plays
 * @param {function} onRemove     - Called with player.id when remove clicked
 * @param {function} onSpotlight  - Called with player when avatar clicked
 */
export default function PlayerCard({
  player,
  globalIdx,
  dragIndex,
  teamPrimary,
  isEntering,
  isLeaving,
  onRemove,
  onSpotlight,
}) {
  const m        = ROLE_META[player.role];
  const band     = getBand(globalIdx);
  const isImpact = globalIdx === 11;

  return (
    <Draggable draggableId={`xi-${player.id}`} index={dragIndex}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={[
            "tb__card",
            isImpact   ? "tb__card--impact"   : "",
            snapshot.isDragging ? "tb__card--dragging" : "",
            isEntering ? "tb__card--entering" : "",
            isLeaving  ? "tb__card--leaving"  : "",
          ].filter(Boolean).join(" ")}
          style={{
            "--card-accent": band?.color || m.color,
            "--band-color":  band?.color || "transparent",
            ...provided.draggableProps.style,
          }}
        >
          {/* IMPACT badge (12th player) */}
          {isImpact && <div className="tb__card-impact">IMPACT</div>}

          {/* Overseas icon */}
          {player.overseas && (
            <div
              className="tb__card-os"
              title={`Overseas · ${player.nationality || ""}`}
            >
              ✈
            </div>
          )}

          {/* Drag handle */}
          <div className="tb__card-drag-handle">⠿</div>

          {/* Batting position number */}
          <div className="tb__card-order">#{globalIdx + 1}</div>

          {/* Avatar — click to open Spotlight */}
          <div
            className="tb__card-avatar"
            onClick={() => onSpotlight(player)}
            title="View player stats"
          >
            <img src={avatarUrl(player.name, teamPrimary)} alt={player.name} />
            {player.isCaptain && <div className="tb__card-cap">C</div>}
          </div>

          {/* Name (one word per line) */}
          <div className="tb__card-name">
            {player.name.split(" ").map((word, i) => (
              <span key={i}>{word}</span>
            ))}
          </div>

          {/* Role badge */}
          <div
            className="tb__card-badge"
            style={{ color: m.color, background: m.bg }}
          >
            {m.icon} {m.badge}
          </div>

          {/* Jersey + age */}
          <div className="tb__card-meta">
            #{player.jersey} · Age {player.age}
          </div>

          {/* Remove button (visible on hover) */}
          <button
            className="tb__card-remove"
            onClick={() => onRemove(player.id)}
            title="Remove from XII"
          >
            ✕
          </button>
        </div>
      )}
    </Draggable>
  );
}