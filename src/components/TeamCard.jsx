import { useNavigate } from "react-router-dom";

const teamMeta = {
  CSK: {
    primary: "#f9cd05",
    secondary: "#1a1500",
    text: "#000",
    title: "Chennai Super Kings",
    captain: "Ruturaj Gaikwad",
    founded: 2008,
    titles: 5,
    gradient: "linear-gradient(135deg, #f9cd05 0%, #e6a800 100%)",
  },
  MI: {
    primary: "#004ba0",
    secondary: "#001228",
    text: "#fff",
    title: "Mumbai Indians",
    captain: "Hardik Pandya",
    founded: 2008,
    titles: 5,
    gradient: "linear-gradient(135deg, #004ba0 0%, #0077cc 100%)",
  },
  RCB: {
    primary: "#d71920",
    secondary: "#1a0000",
    text: "#fff",
    title: "Royal Challengers Bengaluru",
    captain: "Rajat Patidar",
    founded: 2008,
    titles: 1,
    gradient: "linear-gradient(135deg, #d71920 0%, #ff3344 100%)",
  },
  KKR: {
    primary: "#3a225d",
    secondary: "#0d0017",
    text: "#fff",
    title: "Kolkata Knight Riders",
    captain: "Ajinkya Rahane",
    founded: 2008,
    titles: 3,
    gradient: "linear-gradient(135deg, #3a225d 0%, #6a3090 100%)",
  },
  SRH: {
    primary: "#ff822a",
    secondary: "#1a0500",
    text: "#fff",
    title: "Sunrisers Hyderabad",
    captain: "Pat Cummins",
    founded: 2012,
    titles: 1,
    gradient: "linear-gradient(135deg, #ff822a 0%, #ffaa55 100%)",
  },
  DC: {
    primary: "#17449b",
    secondary: "#000d22",
    text: "#fff",
    title: "Delhi Capitals",
    captain: "Axar Patel",
    founded: 2008,
    titles: 0,
    gradient: "linear-gradient(135deg, #17449b 0%, #2266cc 100%)",
  },
  RR: {
    primary: "#ff4da6",
    secondary: "#1a0011",
    text: "#fff",
    title: "Rajasthan Royals",
    captain: "Riyan Parag",
    founded: 2008,
    titles: 2,
    gradient: "linear-gradient(135deg, #ff4da6 0%, #ff80c0 100%)",
  },
  GT: {
    primary: "#0b4973",
    secondary: "#000d18",
    text: "#fff",
    title: "Gujarat Titans",
    captain: "Shubman Gill",
    founded: 2022,
    titles: 1,
    gradient: "linear-gradient(135deg, #0b4973 0%, #1a7aaa 100%)",
  },
  PBKS: {
    primary: "#ed1b24",
    secondary: "#1a0000",
    text: "#fff",
    title: "Punjab Kings",
    captain: "Shreyas Iyer",
    founded: 2008,
    titles: 0,
    gradient: "linear-gradient(135deg, #ed1b24 0%, #ff4455 100%)",
  },
  LSG: {
    primary: "#00a2ff",
    secondary: "#001525",
    text: "#fff",
    title: "Lucknow Super Giants",
    captain: "Rishabh Pant",
    founded: 2022,
    titles: 0,
    gradient: "linear-gradient(135deg, #00a2ff 0%, #55ccff 100%)",
  },
};

function TeamCard({ team, index = 0 }) {
  const navigate = useNavigate();
  const meta = teamMeta[team.short] || {
    primary: "#444",
    secondary: "#111",
    text: "#fff",
    gradient: "linear-gradient(135deg, #444, #666)",
    captain: "—",
    titles: 0,
    founded: 2008,
  };

  const playerCount = team.players?.length || 0;
  const overseasCount = team.players?.filter((p) => p.overseas).length || 0;
  const roles = {
    bat: team.players?.filter((p) => p.role === "Batter" || p.role === "WK-Batter").length || 0,
    ar: team.players?.filter((p) => p.role === "All-rounder").length || 0,
    bowl: team.players?.filter((p) => p.role === "Bowler").length || 0,
  };

  return (
    <div
      className="tc"
      style={{
        "--tc-primary": meta.primary,
        "--tc-secondary": meta.secondary,
        "--tc-text": meta.text,
        "--tc-gradient": meta.gradient,
        animationDelay: `${index * 60}ms`,
      }}
      onClick={() => navigate(`/team/${team.short}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(`/team/${team.short}`)}
      aria-label={`Open ${team.team} squad builder`}
    >
      {/* Hover glow layer */}
      <div className="tc__glow" />

      {/* Top strip with team color */}
      <div className="tc__strip">
        <div className="tc__strip-bg" />
        <span className="tc__short">{team.short}</span>
        {meta.titles > 0 && (
          <div className="tc__titles">
            {"🏆".repeat(Math.min(meta.titles, 5))}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="tc__body">
        <h3 className="tc__name">{team.team}</h3>
        <p className="tc__captain">© {meta.captain}</p>

        {/* Role bar */}
        <div className="tc__role-bar">
          <div
            className="tc__role-segment tc__role-segment--bat"
            style={{ flex: roles.bat }}
            title={`${roles.bat} Batters/WK`}
          />
          <div
            className="tc__role-segment tc__role-segment--ar"
            style={{ flex: roles.ar }}
            title={`${roles.ar} All-rounders`}
          />
          <div
            className="tc__role-segment tc__role-segment--bowl"
            style={{ flex: roles.bowl }}
            title={`${roles.bowl} Bowlers`}
          />
        </div>
        <div className="tc__role-legend">
          <span className="tc__legend-dot tc__legend-dot--bat" /> {roles.bat} Bat
          <span className="tc__legend-dot tc__legend-dot--ar" /> {roles.ar} AR
          <span className="tc__legend-dot tc__legend-dot--bowl" /> {roles.bowl} Bowl
        </div>

        {/* Stats row */}
        <div className="tc__stats">
          <div className="tc__stat">
            <span className="tc__stat-val">{playerCount}</span>
            <span className="tc__stat-key">Players</span>
          </div>
          <div className="tc__stat-div" />
          <div className="tc__stat">
            <span className="tc__stat-val">{overseasCount}</span>
            <span className="tc__stat-key">Overseas</span>
          </div>
          <div className="tc__stat-div" />
          <div className="tc__stat">
            <span className="tc__stat-val">{meta.titles}</span>
            <span className="tc__stat-key">Titles</span>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="tc__cta">
        <span>Build XII</span>
        <span className="tc__cta-arrow">→</span>
      </div>
    </div>
  );
}

export default TeamCard;