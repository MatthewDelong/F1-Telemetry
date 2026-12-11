import React, { useEffect, useState } from "react";
import classNames from "classnames";
import { teamHistory } from "../utils/teamHistory";
import { nationalityToFlag } from "../utils/nationalityToFlag";
import { getTeamDriversForYear, getConstructorStandings } from "../utils/api";
import { TeamDriverCard } from "../components/team-garages/TeamDriverCard";
import drivers2027 from "../config/f1/2027/drivers.json";

const teamPrincipals = {
  alpine: { name: "Flavio Briatore", nat: "Italian", year: "2025 – Present" },
  aston_martin: {
    name: "Jonathan Wheatley",
    nat: "British",
    year: "2027 – Present",
  },
  audi: {
    name: "Mattia Binotto",
    nat: "Italian",
    year: "2026 – Present",
  },
  ferrari: { name: "Fred Vasseur", nat: "French", year: "2023 – Present" },
  haas: { name: "Ayao Komatsu", nat: "Japanese", year: "2024 – Present" },
  mclaren: {
    name: "Andrea Stella",
    nat: "Italian",
    year: "2022 (Dec) – Present",
  },
  mercedes: { name: "Toto Wolff", nat: "Austrian", year: "2013 – Present" },
  rb: { name: "Alan Permane", nat: "British", year: "2025 (July) – Present" },
  red_bull: {
    name: "Laurent Mekies",
    nat: "French",
    year: "2025 (July) – Present",
  },
  williams: { name: "James Vowles", nat: "British", year: "2023 – Present" },
  cadillac: { name: "Marcin Budkowski", nat: "Polish", year: "2026 – Present" },
};

const powerUnits = {
  mercedes: "Mercedes",
  mclaren: "Mercedes",
  williams: "Mercedes",
  alpine: "Mercedes",
  ferrari: "Ferrari",
  haas: "Ferrari",
  cadillac: "Ferrari (shifting to GM/Cadillac power in 2029)",
  red_bull: "Red Bull-Ford (Red Bull Powertrains)",
  rb: "Red Bull-Ford (Red Bull Powertrains)",
  aston_martin: "Honda",
  audi: "Audi",
};

const GARAGE_HERO_IMAGES = [
  "/images/team-garage-hero-1.png",
  "/images/team-garage-hero-2.png",
  "/images/team-garage-hero-3.png",
];
const GARAGE_HOLD_MS = 8000;
const GARAGE_FADE_MS = 1200;

export const TeamCards = () => {
  const [teamsData, setTeamsData] = useState([]);
  const [heroBgIndex, setHeroBgIndex] = useState(0);
  const [isHeroImageVisible, setIsHeroImageVisible] = useState(true);
  const year = "2027";

  useEffect(() => {
    GARAGE_HERO_IMAGES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    let swapTimeoutId;

    const rotationInterval = window.setInterval(
      () => {
        setIsHeroImageVisible(false);

        swapTimeoutId = window.setTimeout(() => {
          setHeroBgIndex(
            (currentIndex) => (currentIndex + 1) % GARAGE_HERO_IMAGES.length,
          );
          window.requestAnimationFrame(() => {
            setIsHeroImageVisible(true);
          });
        }, GARAGE_FADE_MS);
      },
      GARAGE_HOLD_MS + GARAGE_FADE_MS * 2,
    );

    return () => {
      window.clearInterval(rotationInterval);
      if (swapTimeoutId) {
        window.clearTimeout(swapTimeoutId);
      }
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const fetchAllTeams = async () => {
      const cStandings = await getConstructorStandings(year);
      const teamList = Object.values(teamHistory);
      const dataPromises = teamList.map(async (team) => {
        // Fetch drivers for this team
        let drivers =
          year === "2027"
            ? drivers2027[team.name] || []
            : await getTeamDriversForYear(year, team.name);

        // If standings have no drivers for the team, provide placeholders
        if (!drivers || drivers.length === 0) {
          drivers = [
            {
              code: "TBA1",
              number: "",
              firstName: "Driver",
              lastName: "1",
              nationality: "",
              points: "0",
              position: "-",
              wins: "0",
            },
            {
              code: "TBA2",
              number: "",
              firstName: "Driver",
              lastName: "2",
              nationality: "",
              points: "0",
              position: "-",
              wins: "0",
            },
          ];
        }

        let cPts = "0";
        if (cStandings && cStandings.length > 0) {
          const matched = cStandings.find((s) => s.constructorId === team.name);
          if (matched) {
            cPts = matched.points;
          }
        }

        return {
          ...team,
          drivers: drivers,
          constructorPoints: cPts,
        };
      });

      const results = await Promise.all(dataPromises);
      if (mounted) {
        setTeamsData(results);
      }
    };

    fetchAllTeams();

    return () => {
      mounted = false;
    };
  }, [year]);

  return (
    <div className="flex flex-col items-center justify-center pb-64 max-w-[1400px] mx-auto w-full">
      {/* Hero Banner Section */}
      <div className="relative w-full aspect-[21/9] sm:aspect-[24/9] md:aspect-[3/1] min-h-[220px] max-h-[466px] flex items-center justify-center mb-16 sm:mb-20 overflow-hidden rounded-b-[2rem] shadow-2xl border-b border-white/10 bg-[#0a0a0c]">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={GARAGE_HERO_IMAGES[heroBgIndex]}
            alt="Team Garages Banner"
            loading="eager"
            className="w-full h-full object-cover object-bottom transition-opacity ease-in-out"
            style={{
              opacity: isHeroImageVisible ? 0.55 : 0,
              filter: "brightness(1.05) contrast(1.02)",
              transitionDuration: `${GARAGE_FADE_MS}ms`,
            }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/images/team-garage-hero-1.png";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0c]/60 via-transparent to-black/20" />
        </div>
        <h1 className="relative z-10 tracking-sm uppercase gradient-text-light text-center text-4xl sm:text-5xl md:text-6xl font-display drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] px-16">
          2027 Team Garages
        </h1>
      </div>

      <div className="flex flex-col gap-48 w-full px-16">
        {teamsData.length === 0
          ? Array.from({ length: 3 }, (_, sIdx) => (
              <div key={sIdx} className="flex flex-col gap-20">
                <div className="h-[52px] w-[260px] shimmer-skeleton" />
                <div className="flex flex-row flex-wrap justify-center sm:justify-start gap-16 w-full">
                  <div className="w-full md:w-[calc(33%-12px)] max-w-[400px] h-[420px] shimmer-skeleton" />
                  <div className="w-full md:w-[calc(33%-12px)] max-w-[400px] h-[420px] shimmer-skeleton" />
                  <div className="w-full md:w-[calc(33%-12px)] max-w-[400px] h-[420px] shimmer-skeleton" />
                </div>
              </div>
            ))
          : teamsData.map((team, idx) => {
              const principal = teamPrincipals[team.name];
              const activeThemeColor = team.color;
              const constructorTitlesCount =
                team?.constructorTitles?.length || 0;
              const driversChampionshipsCount =
                team?.driversChampionships?.length || 0;

              return (
                <div key={team.name} className="flex flex-col gap-20">
                  <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-12 border-b border-neutral-800 pb-12">
                    <div className="flex items-center gap-16">
                      {/* Team Logo (using car image as fallback F1 logo styling) */}
                      <img
                        src={`/images/${year}/cars/${team.name}.png`}
                        alt={`${team.name} Logo`}
                        className="h-[60px] object-contain"
                        onError={(e) => {
                          // fallback logic or simply hide if missing
                          e.target.style.display = "none";
                        }}
                      />
                      <div className="flex flex-col">
                        <h2
                          className="text-3xl font-display uppercase tracking-widest text-white m-0"
                          style={{ color: activeThemeColor }}
                        >
                          {team.name === "rb"
                            ? "Racing Bulls"
                            : team.name.replace(/_/g, " ")}
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                          {team.teamExistedSince && (
                            <span className="text-[10px] uppercase tracking-widest opacity-60">
                              {team.teamExistedSince} – Present
                            </span>
                          )}
                          {team.baseNationality &&
                            nationalityToFlag(team.baseNationality) && (
                              <img
                                src={nationalityToFlag(team.baseNationality)}
                                alt={`${team.baseNationality} flag`}
                                className="w-14 h-9 object-cover rounded-[4px] opacity-80"
                              />
                            )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-12 w-full sm:w-auto mt-16 sm:mt-0 text-left sm:text-right">
                      {/* Constructor Titles Card */}
                      <div className="flex-1 sm:flex-none relative overflow-hidden rounded-xl border border-white/5 p-12 min-w-[140px] bg-gradient-to-br from-[#1a1a1f] to-[#0f0f13] shadow-lg">
                        <div
                          className="absolute inset-0 opacity-15 pointer-events-none transition-opacity duration-300"
                          style={{
                            background: `radial-gradient(circle at top right, ${activeThemeColor}, transparent 80%)`,
                          }}
                        />
                        <div
                          className="absolute top-0 left-0 w-full h-[3px]"
                          style={{
                            backgroundColor: activeThemeColor,
                            opacity: 0.6,
                          }}
                        />
                        <div className="relative z-10 text-[10px] sm:text-[11px] font-bold uppercase font-display leading-[1.1] opacity-60">
                          Constructor
                          <br />
                          Titles
                        </div>
                        <div
                          className="relative z-10 font-display font-bold leading-[1] text-[32px] sm:text-[42px] mt-8"
                          style={{ color: activeThemeColor }}
                        >
                          {constructorTitlesCount}
                        </div>
                        {constructorTitlesCount > 0 && (
                          <div className="relative z-10 flex flex-wrap justify-start sm:justify-end gap-x-2 gap-y-1 mt-6 max-w-[140px] sm:ml-auto">
                            {team.constructorTitles.map((year) => (
                              <span
                                key={year}
                                className="text-[9px] font-mono opacity-50 leading-none"
                              >
                                {year}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Drivers' Championships Card */}
                      <div className="flex-1 sm:flex-none relative overflow-hidden rounded-xl border border-white/5 p-12 min-w-[140px] bg-gradient-to-br from-[#1a1a1f] to-[#0f0f13] shadow-lg">
                        <div
                          className="absolute inset-0 opacity-15 pointer-events-none transition-opacity duration-300"
                          style={{
                            background: `radial-gradient(circle at top right, ${activeThemeColor}, transparent 80%)`,
                          }}
                        />
                        <div
                          className="absolute top-0 left-0 w-full h-[3px]"
                          style={{
                            backgroundColor: activeThemeColor,
                            opacity: 0.6,
                          }}
                        />
                        <div className="relative z-10 text-[10px] sm:text-[11px] font-bold uppercase font-display leading-[1.1] opacity-60">
                          Drivers'
                          <br />
                          Championships
                        </div>
                        <div
                          className="relative z-10 font-display font-bold leading-[1] text-[32px] sm:text-[42px] mt-8"
                          style={{ color: activeThemeColor }}
                        >
                          {driversChampionshipsCount}
                        </div>
                        {driversChampionshipsCount > 0 && (
                          <div className="relative z-10 flex flex-wrap justify-start sm:justify-end gap-x-2 gap-y-1 mt-6 max-w-[140px] sm:ml-auto">
                            {team.driversChampionships.map((year) => (
                              <span
                                key={year}
                                className="text-[9px] font-mono opacity-50 leading-none"
                              >
                                {year}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row flex-wrap justify-center sm:justify-start gap-16 w-full">
                    {/* Driver 1 */}
                    {team.drivers[0] && (
                      <div className="w-full md:w-[calc(33%-12px)] max-w-[400px]">
                        <TeamDriverCard
                          year={year}
                          code={team.drivers[0].code}
                          number={team.drivers[0].number}
                          firstName={team.drivers[0].firstName}
                          lastName={team.drivers[0].lastName}
                          nationality={team.drivers[0].nationality}
                          points={team.drivers[0].points}
                          position={team.drivers[0].position}
                          wins={team.drivers[0].wins}
                          teamLabel={team.name.replace(/_/g, " ")}
                          color={activeThemeColor}
                          index={idx * 3}
                        />
                      </div>
                    )}

                    {/* Driver 2 */}
                    {team.drivers[1] && (
                      <div className="w-full md:w-[calc(33%-12px)] max-w-[400px]">
                        <TeamDriverCard
                          year={year}
                          code={team.drivers[1].code}
                          number={team.drivers[1].number}
                          firstName={team.drivers[1].firstName}
                          lastName={team.drivers[1].lastName}
                          nationality={team.drivers[1].nationality}
                          points={team.drivers[1].points}
                          position={team.drivers[1].position}
                          wins={team.drivers[1].wins}
                          teamLabel={team.name.replace(/_/g, " ")}
                          color={activeThemeColor}
                          index={idx * 3 + 1}
                        />
                      </div>
                    )}

                    {/* Team Principal Card */}
                    <div className="w-full md:w-[calc(33%-12px)] max-w-[400px]">
                      <TeamDriverCard
                        year={year}
                        code={"TP"}
                        number={""}
                        firstName={
                          principal?.name.includes("/")
                            ? principal.name.split("/")[0].trim()
                            : principal?.name.split(" ")[0]
                        }
                        lastName={
                          principal?.name.includes("/")
                            ? `/ ${principal.name.split("/")[1].trim()}`
                            : principal?.name.split(" ").slice(1).join(" ")
                        }
                        nationality={principal?.nat}
                        points={team.constructorPoints || "0"}
                        position={"TP"}
                        wins={"-"}
                        teamLabel={
                          team.name === "rb"
                            ? "Racing Bulls"
                            : team.name.replace(/_/g, " ")
                        }
                        color={activeThemeColor}
                        index={idx * 3 + 2}
                        isPrincipal={true}
                        teamId={team.name}
                        roleYear={principal?.year}
                        powerUnit={powerUnits[team.name]}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
      </div>

      {/* 2026 Pirelli Tyre Compounds Section */}
      {teamsData.length > 0 && (
        <div className="w-full px-16 mt-64 flex flex-col items-center">
          <article
            className="team-driver-card w-full max-w-[900px] px-24 py-24 flex flex-col items-center gap-16"
            style={{
              "--team": "#FFD100",
              "--team-dark": "#5C4B00",
              aspectRatio: "auto",
            }}
            onPointerMove={(event) => {
              if (event.pointerType === "touch") return;
              const card = event.currentTarget;
              const rect = card.getBoundingClientRect();
              const px = (event.clientX - rect.left) / rect.width;
              const py = (event.clientY - rect.top) / rect.height;
              card.style.setProperty("--ry", `${(px - 0.5) * 6}deg`);
              card.style.setProperty("--rx", `${(0.5 - py) * 6}deg`);
              card.style.setProperty("--mx", `${px * 100}%`);
              card.style.setProperty("--my", `${py * 100}%`);
            }}
            onPointerLeave={(event) => {
              const card = event.currentTarget;
              card.style.setProperty("--ry", "0deg");
              card.style.setProperty("--rx", "0deg");
            }}
          >
            {/* Driver-card background layers (carbon weave, Pirelli yellow livery stripes, tech grid) */}
            <div className="team-driver-card__livery" aria-hidden="true" />
            <div className="team-driver-card__grid" aria-hidden="true" />
            <div
              className="absolute inset-0 z-[2] bg-gradient-to-t from-[#08080a]/90 via-[#08080a]/55 to-transparent pointer-events-none"
              aria-hidden="true"
            />

            {/* Top badges matching driver card style */}
            <div className="team-driver-card__top-left">
              <span
                className="team-driver-card__car-number"
                style={{ color: "#0a0a0c", fontWeight: 700 }}
              >
                PIRELLI
              </span>
            </div>
            <div className="team-driver-card__top">
              <span
                className="team-driver-card__code"
                style={{ color: "#0a0a0c", fontWeight: 700 }}
              >
                2027
              </span>
            </div>

            {/* Header & Tyres Image */}
            <span className="relative z-10 text-14 sm:text-18 font-display uppercase tracking-sm gradient-text-light text-center mt-8">
              2027 Pirelli Tyre Compounds
            </span>
            <img
              src="/images/f1_tyres_2027.png"
              alt="2027 F1 Pirelli Tyre Compounds"
              loading="lazy"
              className="relative z-10 w-full max-w-[760px] h-auto object-contain drop-shadow-[0_10px_24px_rgba(0,0,0,0.85)] transition-transform duration-500 hover:scale-[1.02]"
            />

            <div className="team-driver-card__sheen" aria-hidden="true" />
          </article>
        </div>
      )}
    </div>
  );
};

export default TeamCards;
