// ─────────────────────────────────────────────
//  src/components/Confetti.jsx
//  Burst of colored confetti pieces when XII is complete
// ─────────────────────────────────────────────

const COLORS = ["#f9cd05", "#60a5fa", "#a78bfa", "#34d399", "#f59e0b", "#ff4da6"];

export default function Confetti({ active }) {
  if (!active) return null;

  return (
    <div className="confetti-wrap" aria-hidden="true">
      {Array.from({ length: 48 }, (_, i) => (
        <div
          key={i}
          className="confetti-piece"
          style={{
            left:           `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 1.2}s`,
            background:     COLORS[i % COLORS.length],
            transform:      `rotate(${Math.random() * 360}deg)`,
          }}
        />
      ))}
    </div>
  );
}