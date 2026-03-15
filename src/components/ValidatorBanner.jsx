// ─────────────────────────────────────────────
//  src/components/ValidatorBanner.jsx
//  Shows role-balance warnings when XI has 6+ players
// ─────────────────────────────────────────────

export default function ValidatorBanner({ xi }) {
  if (xi.length < 6) return null;

  const wk   = xi.filter(p => p.role === "WK-Batter").length;
  const bat  = xi.filter(p => p.role === "Batter").length;
  const ar   = xi.filter(p => p.role === "All-rounder").length;
  const bowl = xi.filter(p => p.role === "Bowler").length;

  const warnings = [];
  if (wk === 0)               warnings.push("No Wicketkeeper!");
  if (bat < 2)                warnings.push("Very few Batters");
  if (bowl < 3)               warnings.push("Not enough Bowlers");
  if (bowl > 6)               warnings.push("Too many Bowlers");
  if (ar === 0 && xi.length >= 9) warnings.push("No All-rounders");

  if (warnings.length === 0) return null;

  return (
    <div className="validator-banner">
      {warnings.map(w => (
        <div key={w} className="validator-warn">⚠ {w}</div>
      ))}
    </div>
  );
}