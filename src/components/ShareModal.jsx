// ─────────────────────────────────────────────
//  src/components/ShareModal.jsx
//  Copy link · Tweet · WhatsApp share
// ─────────────────────────────────────────────

import { useState } from "react";
import { ROLE_META, encodeXI } from "../constants/teamBuilder";

export default function ShareModal({ xi, team, onClose }) {
  const [copied, setCopied] = useState(false);

  // Build the shareable URL (current page + ?xi=... param)
  const shareUrl = (() => {
    const u = new URL(window.location.href);
    if (xi.length > 0) u.searchParams.set("xi", encodeXI(xi));
    return u.toString();
  })();

  const tweetText =
    `My ${team.team} IPL 2026 XI: ` +
    xi.slice(0, 5).map(p => p.name).join(", ") +
    (xi.length > 5 ? `… +${xi.length - 5} more` : "") +
    `. Build yours! ${shareUrl}`;

  const waText =
    `Check out my ${team.team} IPL 2026 XI!\n\n` +
    xi.map((p, i) => `${i + 1}. ${p.name} (${ROLE_META[p.role].badge})`).join("\n") +
    `\n\n${shareUrl}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="tb-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Share Your XII</h3>
          <button onClick={onClose}>✕</button>
        </div>

        <div className="tb-modal__body">
          <p style={{ fontSize: 13, color: "var(--tx2)", marginBottom: 12 }}>
            Share your <strong style={{ color: "var(--tx1)" }}>{team.team}</strong> XII
          </p>

          {/* Copy URL */}
          <div className="tb-share-url">
            <span className="tb-share-url__text">{shareUrl}</span>
            <button
              className={`tb-share-url__btn ${copied ? "copied" : ""}`}
              onClick={handleCopy}
            >
              {copied ? "✓ Copied!" : "Copy"}
            </button>
          </div>

          {/* Social buttons */}
          <div className="share-socials">
            <a
              className="share-btn share-btn--twitter"
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`}
              target="_blank"
              rel="noreferrer"
            >
              𝕏 Tweet XII
            </a>
            <a
              className="share-btn share-btn--wa"
              href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noreferrer"
            >
              💬 WhatsApp
            </a>
          </div>
        </div>

        <div className="tb-modal__foot" style={{ justifyContent: "flex-end" }}>
          <button className="tb-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}