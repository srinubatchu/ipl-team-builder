// ─────────────────────────────────────────────
//  src/TeamBuilder.jsx
//
//  Main page component.
//  Owns: team data, playing XII state, drag logic,
//        modal visibility flags, toast, theme.
//
//  All UI is delegated to sub-components.
// ─────────────────────────────────────────────

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DragDropContext } from "@hello-pangea/dnd";

import teamsData from "../data/teams";
import "../styles/teamBuilder.css";

// ── Constants & helpers ──
import {
  ROLE_META,
  ROW_GROUPS,
  MAX_XI,
  MAX_OVERSEAS,
  encodeXI,
  decodeXI,
  groupKeyFromDropId,
  loadSaved,
} from "../constants/teamBuilder";

// ── Sub-components ──
import Confetti        from "../components/Confetti";
import ValidatorBanner from "../components/ValidatorBanner";
import AnalyticsPanel  from "../components/AnalyticsPanel";
import SpotlightModal  from "../components/SpotlightModal";
import H2HModal        from "../components/H2HModal";
import CompareModal    from "../components/CompareModal";
import SavedPanel      from "../components/SavedPanel";
import ShareModal      from "../components/ShareModal";
import PlayingXII      from "../components/PlayingXII";
import SquadPanel      from "../components/SquadPanel";

// ─────────────────────────────────────────────
//  Auto-suggest helper
//  Picks a balanced XII: 4 BAT · 1 WK · 2 AR · 4 BOWL + 1 impact
//  Respects the 4-overseas limit.
// ─────────────────────────────────────────────
function buildAutoXI(teamPlayers) {
  const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

  const pick = (role, count) =>
    shuffle(teamPlayers.filter(p => p.role === role)).slice(0, count);

  let result = [
    ...pick("Batter",      4),
    ...pick("WK-Batter",   1),
    ...pick("All-rounder", 2),
    ...pick("Bowler",      4),
  ];

  // Impact: first remaining player not already picked
  const usedIds = new Set(result.map(p => p.id));
  const impact  = shuffle(teamPlayers.filter(p => !usedIds.has(p.id)))[0];
  if (impact) result.push(impact);

  // Enforce ≤ 4 overseas — swap overseas for domestic where needed
  let overseas = result.filter(p => p.overseas);
  while (overseas.length > MAX_OVERSEAS) {
    const idx   = result.findIndex(p => p.overseas);
    const usedNow = new Set(result.map(p => p.id));
    const alt   = shuffle(
      teamPlayers.filter(p => !p.overseas && !usedNow.has(p.id) && p.role === result[idx].role)
    )[0];
    if (alt) result[idx] = alt;
    else result.splice(idx, 1);
    overseas = result.filter(p => p.overseas);
  }

  return result.slice(0, MAX_XI);
}

// ─────────────────────────────────────────────
//  Component
// ─────────────────────────────────────────────
export default function TeamBuilder() {
  const { short }  = useParams();
  const navigate   = useNavigate();

  // ── Core state ──
  const [team,        setTeam]        = useState(null);
  const [xi,          setXi]          = useState([]);   // ordered playing XII

  // ── UI state ──
  const [toast,         setToast]         = useState(null);
  const [darkMode,      setDarkMode]      = useState(true);
  const [confetti,      setConfetti]      = useState(false);
  const [animatingIn,   setAnimatingIn]   = useState(null); // player.id
  const [animatingOut,  setAnimatingOut]  = useState(null); // player.id
  const [showAnalytics, setShowAnalytics] = useState(false);

  // ── Modal visibility ──
  const [spotlightPlayer, setSpotlightPlayer] = useState(null);
  const [showShare,       setShowShare]       = useState(false);
  const [showH2H,         setShowH2H]         = useState(false);
  const [showCompare,     setShowCompare]     = useState(false);
  const [showSaved,       setShowSaved]       = useState(false);

  const toastTimer  = useRef(null);
  const confettiRef = useRef(null);

  // ─────────────────────────────────────
  //  Load team data + restore XII from URL
  //  If no URL param, load the first saved
  //  lineup for this team automatically.
  // ─────────────────────────────────────
  useEffect(() => {
    const found = teamsData.find(t => t.short === short);
    if (!found) return;
    setTeam(found);

    const urlParam = new URLSearchParams(window.location.search).get("xi");

    if (urlParam) {
      // Restore from share URL
      setXi(decodeXI(urlParam, found.players));
    } else {
      // Load saved[0] for this team automatically
      const saved = loadSaved(short);
      if (saved.length > 0) {
        const players = saved[0].ids
          .map(id => found.players.find(p => p.id === id))
          .filter(Boolean);
        if (players.length > 0) setXi(players);
      }
    }
  }, [short]);

  // Keep URL in sync whenever XII changes
  useEffect(() => {
    if (!team) return;
    const url = new URL(window.location.href);
    xi.length > 0
      ? url.searchParams.set("xi", encodeXI(xi))
      : url.searchParams.delete("xi");
    window.history.replaceState(null, "", url.toString());
  }, [xi, team]);

  // Fire confetti when XII reaches 12 players
  useEffect(() => {
    if (xi.length === MAX_XI) {
      setConfetti(true);
      clearTimeout(confettiRef.current);
      confettiRef.current = setTimeout(() => setConfetti(false), 3500);
    }
  }, [xi.length]);

  // ── Toast ──
  const showToast = useCallback((msg, type = "error") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // ─────────────────────────────────────
  //  Add / Remove players
  // ─────────────────────────────────────
  const addPlayer = useCallback((player) => {
    if (xi.length >= MAX_XI) {
      showToast("Playing XII is full!"); return;
    }
    if (xi.find(p => p.id === player.id)) {
      showToast("Already in XII"); return;
    }
    if (player.overseas && xi.filter(p => p.overseas).length >= MAX_OVERSEAS) {
      showToast("Overseas limit (4) reached"); return;
    }
    setXi(prev => [...prev, player]);
    setAnimatingIn(player.id);
    setTimeout(() => setAnimatingIn(null), 500);
    showToast(`${player.name} added`, "success");
  }, [xi, showToast]);

  const removePlayer = useCallback((id) => {
    setAnimatingOut(id);
    setTimeout(() => {
      setXi(prev => prev.filter(p => p.id !== id));
      setAnimatingOut(null);
    }, 280);
  }, []);

  const clearAll = () => setXi([]);

  // ─────────────────────────────────────
  //  Auto-suggest + Random
  // ─────────────────────────────────────
  const handleAutoSuggest = () => {
    if (!team) return;
    setXi(buildAutoXI(team.players));
    showToast("Auto-suggested XII generated!", "success");
  };

  const handleRandom = () => {
    if (!team) return;
    const shuffled = [...team.players].sort(() => Math.random() - 0.5);
    const result   = [];
    for (const p of shuffled) {
      if (result.length >= MAX_XI) break;
      if (p.overseas && result.filter(x => x.overseas).length >= MAX_OVERSEAS) continue;
      result.push(p);
    }
    setXi(result);
    showToast("Random XII generated!", "success");
  };

  // ─────────────────────────────────────
  //  Drag & Drop handler
  // ─────────────────────────────────────
  const onDragEnd = useCallback(({ source: s, destination: d }) => {
    if (!d) return;

    const fromSquad = s.droppableId === "squad";
    const toRow     = d.droppableId.startsWith("group-");
    const fromRow   = s.droppableId.startsWith("group-");

    // ── Squad → Row: insert at drop position ──
    if (fromSquad && toRow) {
      // filteredPlayers is rebuilt inside SquadPanel, so we reconstruct
      // the filtered list here to find which player was dragged.
      const filtered = team.players.filter(p => !xi.find(x => x.id === p.id));
      const player   = filtered[s.index];
      if (player) addPlayer(player);
      return;
    }

    // ── Row → Row: reorder ──
    if (fromRow && toRow) {
      const srcRow = ROW_GROUPS.find(g => g.key === groupKeyFromDropId(s.droppableId));
      const dstRow = ROW_GROUPS.find(g => g.key === groupKeyFromDropId(d.droppableId));

      const srcPlayers  = srcRow.slots.map(sl => xi[sl]).filter(Boolean);
      const movedPlayer = srcPlayers[s.index];
      if (!movedPlayer) return;

      setXi(prev => {
        const next         = prev.filter(p => p.id !== movedPlayer.id);
        const dstAfter     = dstRow.slots.map(sl => next[sl]).filter(Boolean);
        const before       = dstAfter[d.index - 1];
        const insertAt     = d.index === 0
          ? dstRow.slots[0]
          : before ? next.indexOf(before) + 1 : dstRow.slots[0];
        next.splice(Math.min(insertAt, next.length), 0, movedPlayer);
        return next.slice(0, MAX_XI);
      });
      return;
    }

    // ── Row → Squad: remove ──
    if (fromRow && d.droppableId === "squad") {
      const srcRow = ROW_GROUPS.find(g => g.key === groupKeyFromDropId(s.droppableId));
      const p      = srcRow.slots.map(sl => xi[sl]).filter(Boolean)[s.index];
      if (p) removePlayer(p.id);
    }
  }, [xi, team, addPlayer, removePlayer]);

  // ── Derived counts for stats bar ──
  const oCount    = xi.filter(p => p.overseas).length;
  const roleCount = r => xi.filter(p => p.role === r).length;

  // ─────────────────────────────────────
  //  Loading state
  // ─────────────────────────────────────
  if (!team) {
    return (
      <div className="tb-loading" data-dark={darkMode}>
        <div className="tb-spinner" />
        <p>Loading squad…</p>
      </div>
    );
  }

  return (
    <div
      className="tb"
      data-dark={darkMode}
      style={{ "--tp": team.primary, "--ts": team.secondary }}
    >
      {/* ── Confetti ── */}
      <Confetti active={confetti} />

      {/* ── Toast notification ── */}
      {toast && (
        <div className={`tb-toast tb-toast--${toast.type}`}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}

      {/* ══════════════════════════════
          MODALS
      ══════════════════════════════ */}
      {spotlightPlayer && (
        <SpotlightModal
          player={spotlightPlayer}
          team={team}
          onClose={() => setSpotlightPlayer(null)}
        />
      )}
      {showH2H && (
        <H2HModal
          players={team.players}
          team={team}
          onClose={() => setShowH2H(false)}
        />
      )}
      {showCompare && (
        <CompareModal
          xi={xi}
          currentTeam={team}
          onClose={() => setShowCompare(false)}
        />
      )}
      {showSaved && (
        <SavedPanel
          team={team}
          xi={xi}
          onLoad={setXi}
          onClose={() => setShowSaved(false)}
        />
      )}
      {showShare && (
        <ShareModal
          xi={xi}
          team={team}
          onClose={() => setShowShare(false)}
        />
      )}

      {/* ══════════════════════════════
          HEADER
      ══════════════════════════════ */}
      <header className="tb__hdr">
        <button className="tb__back" onClick={() => navigate("/")}>← Back</button>

        <div className="tb__hdr-center">
          <div className="tb__hdr-dot" />
          <div>
            <h1 className="tb__hdr-name">{team.team}</h1>
            <p className="tb__hdr-meta">
              C: {team.captain}
              {team.titles > 0 && ` · ${"🏆".repeat(team.titles)} ${team.titles}× Champions`}
            </p>
          </div>
        </div>

        <div className="tb__hdr-acts">
          <button className="tb-icon-btn" title="Auto-suggest XII" onClick={handleAutoSuggest}>✨ Auto</button>
          <button className="tb-icon-btn" title="Random XII"       onClick={handleRandom}>🎲</button>
          <button className="tb-icon-btn" title="Head-to-Head"     onClick={() => setShowH2H(true)}>⚔</button>
          <button className="tb-icon-btn" title="Compare XIIs"     onClick={() => setShowCompare(true)}>📊 Cmp</button>
          <button className="tb-icon-btn" title="Saved Lineups"    onClick={() => setShowSaved(true)}>💾</button>
          <button className="tb-icon-btn" title="Analytics"        onClick={() => setShowAnalytics(v => !v)}>📈</button>

          <div className="tb__hdr-divider" />

          <button className="tb-ghost tb-share-btn" onClick={() => setShowShare(true)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
              <line x1="8.59"  y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51"  x2="8.59"  y2="10.49" />
            </svg>
            Share
          </button>

          {xi.length > 0 && (
            <button className="tb-ghost" onClick={clearAll}>Clear</button>
          )}

          <button
            className="tb-icon-btn tb-theme-btn"
            title="Toggle theme"
            onClick={() => setDarkMode(v => !v)}
          >
            {darkMode ? "☀" : "🌙"}
          </button>
        </div>
      </header>

      {/* ══════════════════════════════
          STATS BAR
      ══════════════════════════════ */}
      <div className="tb__stats">
        <div className="tb__stat">
          <b style={{ color: xi.length === MAX_XI ? "#5fdf80" : undefined }}>
            {xi.length}<span style={{ color: "#445", fontWeight: 400 }}>/12</span>
          </b>
          <span>Selected</span>
        </div>
        <div className="tb__sep" />
        <div className="tb__stat">
          <b style={{ color: oCount >= MAX_OVERSEAS ? "#ff6060" : undefined }}>
            {oCount}<span style={{ color: "#445", fontWeight: 400 }}>/4</span>
          </b>
          <span>Overseas</span>
        </div>
        <div className="tb__sep" />
        {Object.entries(ROLE_META).map(([role, m]) => (
          <div className="tb__stat" key={role}>
            <b style={{ color: m.color }}>{roleCount(role)}</b>
            <span>{m.badge}</span>
          </div>
        ))}
        {xi.length === MAX_XI && (
          <div className="tb__complete">✓ XII Complete 🎉</div>
        )}
      </div>

      {/* ══════════════════════════════
          VALIDATOR + ANALYTICS
      ══════════════════════════════ */}
      <ValidatorBanner xi={xi} />

      {showAnalytics && (
        <div className="ap-wrap">
          <AnalyticsPanel xi={xi} />
        </div>
      )}

      {/* ══════════════════════════════
          MAIN DRAG-AND-DROP LAYOUT
      ══════════════════════════════ */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="tb__layout">

          {/* Left: Playing XII */}
          <PlayingXII
            xi={xi}
            teamPrimary={team.primary}
            animatingIn={animatingIn}
            animatingOut={animatingOut}
            onRemove={removePlayer}
            onSpotlight={setSpotlightPlayer}
          />

          {/* Right: Full squad list */}
          <SquadPanel
            players={team.players}
            xi={xi}
            teamPrimary={team.primary}
            onAdd={addPlayer}
            onSpotlight={setSpotlightPlayer}
          />

        </div>
      </DragDropContext>
    </div>
  );
}