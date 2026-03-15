import { useEffect, useState } from "react";
import TeamCard from "../components/TeamCard";
import "../styles/home.css";
import teamsData from "../data/teams";


function Home() {
    const [teams, setTeams] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        setTeams(teamsData);
    }, []);

    const conferences = {
        all: teams,
        north: ["DC", "PBKS", "KKR", "LSG"],
        south: ["CSK", "RCB", "SRH", "GT"],
        west: ["MI", "RR"],
    };

    const filtered =
        filter === "all"
            ? teams
            : teams.filter((t) => conferences[filter]?.includes(t.short));

    return (
        <div className={`home ${loaded ? "home--loaded" : ""}`}>

            {/* ── Background mesh ── */}
            <div className="home-bg">
                <div className="home-bg__orb home-bg__orb--1" />
                <div className="home-bg__orb home-bg__orb--2" />
                <div className="home-bg__grid" />
            </div>

            {/* ── Hero ── */}
            <header className="home-hero">
                <div className="home-hero__eyebrow">
                    <span className="home-hero__live">● LIVE</span>
                    IPL 2026 · Season 19
                </div>
                <h1 className="home-hero__title">
                    <span className="home-hero__title-top">SQUAD</span>
                    <span className="home-hero__title-bottom">BUILDER</span>
                </h1>
                <p className="home-hero__sub">
                    Pick your Playing XII · Drag, drop & dominate
                </p>

                <div className="home-hero__meta">
                    <div className="home-meta-pill">
                        <span className="home-meta-pill__num">{teams.length}</span>
                        <span className="home-meta-pill__label">Teams</span>
                    </div>
                    <div className="home-meta-pill">
                        <span className="home-meta-pill__num">
                            {teams.reduce((a, t) => a + (t.players?.length || 0), 0)}
                        </span>
                        <span className="home-meta-pill__label">Players</span>
                    </div>
                    <div className="home-meta-pill">
                        <span className="home-meta-pill__num">28</span>
                        <span className="home-meta-pill__label">Mar Kickoff</span>
                    </div>
                </div>
            </header>

            {/* ── Filter tabs ── */}
            <div className="home-filters">
                {["all", "north", "south", "west"].map((f) => (
                    <button
                        key={f}
                        className={`home-filter-btn ${filter === f ? "active" : ""}`}
                        onClick={() => setFilter(f)}
                    >
                        {f === "all" ? "All Teams" : `${f.charAt(0).toUpperCase() + f.slice(1)} Zone`}
                    </button>
                ))}
                <div className="home-filter-count">
                    {filtered.length} team{filtered.length !== 1 ? "s" : ""}
                </div>
            </div>

            {/* ── Team grid ── */}
            <main className="home-grid">
                {filtered.map((team, i) => (
                    <TeamCard key={team.short} team={team} index={i} />
                ))}
            </main>

            {/* ── Footer strip ── */}
            <footer className="home-footer">
                <span>IPL 2026 Squad Builder</span>
                <span>·</span>
                <span>All squads as of March 2026</span>
            </footer>
        </div>
    );
}

export default Home;