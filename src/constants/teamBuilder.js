// ─────────────────────────────────────────────
//  src/constants/teamBuilder.js
//  Shared constants + helpers for the team builder
// ─────────────────────────────────────────────

/** Role display metadata */
export const ROLE_META = {
  "Batter":      { badge: "BAT",  color: "#60a5fa", bg: "rgba(96,165,250,0.13)",  icon: "🏏" },
  "WK-Batter":   { badge: "WK",   color: "#f59e0b", bg: "rgba(245,158,11,0.13)",  icon: "🧤" },
  "All-rounder": { badge: "AR",   color: "#a78bfa", bg: "rgba(167,139,250,0.13)", icon: "⭐" },
  "Bowler":      { badge: "BOWL", color: "#34d399", bg: "rgba(52,211,153,0.13)",  icon: "🎳" },
};

/**
 * Two droppable rows in the Playing XII panel.
 * Slots are 0-based indices into the xi array.
 */
export const ROW_GROUPS = [
  { key: "top7",   slots: [0, 1, 2, 3, 4, 5, 6] },
  { key: "lower5", slots: [7, 8, 9, 10, 11]      },
];

/**
 * Visual highlight bands — purely cosmetic, no drag logic.
 * Top Order #1-3 · Middle Order #4-7 · Lower Order #8-11 · Impact #12
 */
export const HIGHLIGHT_BANDS = [
  { slots: [0, 1, 2],    label: "Top Order",    color: "#60a5fa" },
  { slots: [3, 4, 5, 6], label: "Middle Order", color: "#a78bfa" },
  { slots: [7, 8, 9, 10],label: "Lower Order",  color: "#34d399" },
  { slots: [11],         label: "Impact",        color: "#f59e0b" },
];

/** Max overseas players allowed */
export const MAX_OVERSEAS = 4;

/** Max playing XI size */
export const MAX_XI = 12;

/** localStorage key for a given team */
export const savedKey = (short) => `saved-xii-${short}`;

// ─────────────────────────────────────────────
//  Pure helper functions
// ─────────────────────────────────────────────

/** Encode a playing XII to a URL-safe comma-separated id string */
export const encodeXI = (xi) => xi.map(p => p.id).join(",");

/** Decode a URL string back to an array of player objects */
export const decodeXI = (str, players) => {
  if (!str) return [];
  return str.split(",").map(id => players.find(p => p.id === id)).filter(Boolean);
};

/** Strip "group-" prefix from a droppableId to get the group key */
export const groupKeyFromDropId = (id) => id.replace("group-", "");

/** Find which HIGHLIGHT_BAND a global slot index belongs to */
export const getBand = (idx) => HIGHLIGHT_BANDS.find(b => b.slots.includes(idx));

/**
 * Build a DiceBear initials avatar URL.
 * @param {string} name    Player name
 * @param {string} primary Team primary hex color (with #)
 */
export const avatarUrl = (name, primary = "#444") =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=${primary.replace("#", "")}&fontFamily=Arial&fontSize=40&bold=true`;

/**
 * Load all saved lineups for a team from localStorage.
 * Returns [] if nothing is saved or JSON is corrupt.
 */
export const loadSaved = (short) => {
  try {
    return JSON.parse(localStorage.getItem(savedKey(short)) || "[]");
  } catch {
    return [];
  }
};

/**
 * Persist saved lineups for a team to localStorage.
 */
export const persistSaved = (short, entries) => {
  localStorage.setItem(savedKey(short), JSON.stringify(entries));
};