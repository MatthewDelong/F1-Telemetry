import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  Button,
  TeammateComparisonButton,
  ViewLatestRaceButton,
  Footer,
  MiniTrackViewer,
} from "../components";
import { fetchMostRecentRace } from "../utils/api";
import { nationalityToFlag } from "../utils/nationalityToFlag";
import { ChampionBadge } from "../components/ChampionBadge";
import { getCurrentYear } from "../utils/currentYear";
import DatesSection from "../layouts/DatesSection";
import NextRaceSection from "../layouts/NextRaceSection";
import ProceduralTrackBackground from "../components/ProceduralTrackBackground";
import F1GlobeWidget from "../components/F1GlobeWidget";
import { RACES_DATA } from "../config/f1/globeRaces.js";
import { RACES_DATA_2027 } from "../config/f1/globeRaces2027.js";
import teamColorsData from "../utils/teamColors.json";
import raceDetails from "../config/f1/raceDetails.json";
import { useHeaderOffset } from "../utils/useHeaderOffset";

const currentYear = getCurrentYear();
const HERO_BACKGROUND_IMAGES = [
  "/images/hero2.jpg",
  "/images/hero3.jpg",
  "/images/hero4.jpg",
  "/images/hero5.jpg",
];
const HERO_STATIC_SMALL_SCREEN_INDEX = 3;
const LARGE_BREAKPOINT_PX = 1024;
const HERO_HOLD_MS = 9000;
const HERO_FADE_MS = 1200;

export function LandingPage() {
  const [raceData, setRaceData] = useState(null);
  const snapContainerRef = useRef(null);
  const [heroBgIndex, setHeroBgIndex] = useState(0);
  const [globeYear, setGlobeYear] = useState(2026);
  const [isHeroImageVisible, setIsHeroImageVisible] = useState(true);
  const [headToHeadColor, setHeadToHeadColor] = useState("5F0B84");
  const [isBelowLargeBreakpoint, setIsBelowLargeBreakpoint] = useState(
    typeof window !== "undefined"
      ? window.innerWidth < LARGE_BREAKPOINT_PX
      : false,
  );
  const selectedYear = currentYear;

  useHeaderOffset("news-ticker");

  useEffect(() => {
    const fetchData = async () => {
      const now = new Date();

      // Get all past races sorted newest first
      const pastRaces = raceDetails
        .filter((r) => new Date(`${r.date}T${r.time}`) < now)
        .sort(
          (a, b) =>
            new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`),
        );

      console.log(
        "[Podium] Past races to try:",
        pastRaces.map((r) => `${r.raceName} (round ${r.round})`),
      );

      // Try the last 8 past races newest first until we find one with podium data
      // This ensures we find the actual latest played race, even if recent real-world ones have no data
      const racesToTry = pastRaces.slice(0, 8);
      for (const race of racesToTry) {
        const round = parseInt(race.round, 10);
        const season = parseInt(race.season, 10);
        try {
          console.log(
            `[Podium] Trying ${race.raceName} season=${season} round=${round}`,
          );
          const data = await fetchMostRecentRace(season, round, race.raceName);
          console.log(
            `[Podium] Results for ${race.raceName}:`,
            data?.raceResults?.length,
            "results",
          );
          const hasPodium = data?.raceResults?.some((r) =>
            [1, 2, 3].includes(parseInt(r.position, 10)),
          );
          console.log(`[Podium] hasPodium:`, hasPodium);
          if (hasPodium) {
            console.log(
              "[Podium] Found data for",
              race.raceName,
              data.raceResults[0],
            );
            setRaceData(data);
            return;
          }
        } catch (e) {
          console.log(`[Podium] Error for ${race.raceName}:`, e.message);
          continue;
        }
      }

      // Fallback — fetch most recent without a specific round
      console.log("[Podium] All failed, using fallback");
      const fallback = await fetchMostRecentRace(currentYear);
      setRaceData(fallback);
    };
    fetchData();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsBelowLargeBreakpoint(window.innerWidth < LARGE_BREAKPOINT_PX);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept if user is typing in an input or textarea
      if (
        e.target.tagName === "INPUT" ||
        e.target.tagName === "TEXTAREA" ||
        e.target.isContentEditable
      ) {
        return;
      }

      if (e.key === "Home" || e.code === "Home") {
        e.preventDefault();
        snapContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      } else if (e.key === "End" || e.code === "End") {
        e.preventDefault();
        if (snapContainerRef.current) {
          snapContainerRef.current.scrollTo({
            top: snapContainerRef.current.scrollHeight,
            behavior: "smooth",
          });
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isBelowLargeBreakpoint) {
      setHeroBgIndex(HERO_STATIC_SMALL_SCREEN_INDEX);
      setIsHeroImageVisible(true);
      return undefined;
    }

    let swapTimeoutId;

    const rotationInterval = window.setInterval(
      () => {
        setIsHeroImageVisible(false);

        swapTimeoutId = window.setTimeout(() => {
          setHeroBgIndex(
            (currentIndex) =>
              (currentIndex + 1) % HERO_BACKGROUND_IMAGES.length,
          );
          window.requestAnimationFrame(() => {
            setIsHeroImageVisible(true);
          });
        }, HERO_FADE_MS);
      },
      HERO_HOLD_MS + HERO_FADE_MS * 2,
    );

    return () => {
      window.clearInterval(rotationInterval);
      if (swapTimeoutId) {
        window.clearTimeout(swapTimeoutId);
      }
    };
  }, [isBelowLargeBreakpoint]);

  let navigate = useNavigate();
  const navigateToRaceResult = (race) => {
    if (race?.meetingKey) {
      navigate(`/race/${race.meetingKey}`);
    } else {
      console.error("Meeting key not found for this race.");
    }
  };

  // Helper: get team colour from teamColors.json
  const getTeamColor = (constructorId) => {
    if (!constructorId) return "#ffffff";
    const yearColors =
      teamColorsData[String(selectedYear)] || teamColorsData["2025"] || {};
    let key = constructorId.toLowerCase().replace(/\s+/g, "_");
    if (key === "red_bull_racing") key = "red_bull";
    return yearColors[key] ? `#${yearColors[key]}` : "#ffffff";
  };

  // Build top-3 podium data from raceResults
  const podiumDrivers = (raceData?.raceResults || [])
    .filter((r) => [1, 2, 3].includes(parseInt(r.position, 10)))
    .sort((a, b) => parseInt(a.position, 10) - parseInt(b.position, 10))
    .map((r) => {
      const pos = parseInt(r.position, 10);
      const drv =
        r.Driver ||
        (r.driver && typeof r.driver !== "function" ? r.driver : {}) ||
        {};
      const con =
        r.Constructor ||
        (r.constructor && typeof r.constructor !== "function"
          ? r.constructor
          : {}) ||
        {};

      const driverCode =
        drv.code || drv.familyName?.substring(0, 3).toUpperCase() || "???";

      const constructorId = con.constructorId || "";
      const teamName = con.name || "";
      // P1 has race time, P2/P3 time is gap string like "+13.722" or null
      const gap =
        pos === 1
          ? r.time || "WINNER"
          : r.time && r.time !== "N/A"
            ? r.time.startsWith("+")
              ? r.time
              : `+${r.time}`
            : r.status && r.status !== "Finished"
              ? r.status
              : "—";
      return {
        position: pos,
        code: driverCode,
        team: teamName,
        constructorId,
        gap,
        bestLapTime: r.bestLapTime || r.fastestLap?.Time?.time || "—",
        fastestLap:
          parseInt(r.fastestLap?.rank || r.FastestLap?.rank, 10) === 1 ||
          r.fastestLap?.rank === "1" ||
          r.FastestLap?.rank === "1",
        _debug_fastestLap: r.fastestLap,
        _debug_FastestLap: r.FastestLap,
        headshot: `/images/${selectedYear}/drivers/${driverCode}.png`,
        nationality:
          r.driver?.nationality ||
          r.driver?.country_code ||
          r.Driver?.nationality ||
          r.Driver?.country_code ||
          "",
      };
    });

  console.log("Podium Drivers:", podiumDrivers);

  const p1 = podiumDrivers.find((d) => d.position === 1);
  const p2 = podiumDrivers.find((d) => d.position === 2);
  const p3 = podiumDrivers.find((d) => d.position === 3);

  const PodiumBlock = ({ driver, heightClass, posLabel }) => {
    if (!driver) return null;
    const color = getTeamColor(driver.constructorId);
    return (
      <div
        className="flex flex-col items-center group transition-transform duration-300 ease-[cubic-bezier(0.17,0.55,0.55,1)] hover:-translate-y-[1rem] cursor-pointer"
        style={{
          position: "relative",
          "--driver-color":
            color !== "#ffffff" ? color : "rgba(255,255,255,0.5)",
        }}
        onClick={() => navigateToRaceResult(raceData)}
      >
        {/* Headshot */}
        <div
          className="flex justify-center pointer-events-none"
          style={{
            position: "absolute",
            bottom: "calc(100% - 12px)",
            width: "100%",
            zIndex: 10,
          }}
        >
          <img
            src={driver.headshot}
            alt={driver.code}
            className="transition-transform duration-300 ease-[cubic-bezier(0.17,0.55,0.55,1)] group-hover:scale-110"
            onError={(e) => {
              e.target.src = "/images/wildcardicon.png";
            }}
            style={{
              height: driver.position === 1 ? "170px" : "140px",
              width: driver.position === 1 ? "170px" : "140px",
              objectFit: "contain",
              objectPosition: "bottom",
              filter: "drop-shadow(0 -10px 15px rgba(0,0,0,0.6))",
            }}
          />
        </div>
        {/* Box top (3D effect) */}
        <div
          style={{
            width: "100%",
            height: "20px",
            background:
              color !== "#ffffff"
                ? `linear-gradient(180deg, color-mix(in srgb, ${color} 40%, #666) 0%, color-mix(in srgb, ${color} 10%, #3a3a3a) 100%)`
                : "linear-gradient(180deg, #666 0%, #3a3a3a 100%)",
            transform: "perspective(300px) rotateX(45deg)",
            transformOrigin: "bottom",
            borderTop: "1px solid rgba(255,255,255,0.4)",
          }}
        />
        {/* Box front */}
        <div
          className="flex flex-col items-center justify-center transition-all duration-300 group-hover:!shadow-[inset_0_-15px_30px_color-mix(in_srgb,var(--driver-color)_40%,transparent)]"
          style={{
            width: "100%",
            minHeight: driver.position === 1 ? "115px" : "95px",
            background:
              color !== "#ffffff"
                ? `radial-gradient(circle at 50% 100%, color-mix(in srgb, ${color} 30%, transparent) 0%, rgba(0,0,0,0) 80%), linear-gradient(180deg, rgba(42,42,42,0.4) 0%, rgba(10,10,10,0.6) 100%)`
                : "linear-gradient(180deg, rgba(42,42,42,0.4) 0%, rgba(10,10,10,0.6) 100%)",
            boxShadow:
              color !== "#ffffff"
                ? `inset 0 -5px 15px color-mix(in srgb, ${color} 20%, transparent)`
                : undefined,
            borderLeft: "1px solid rgba(255,255,255,0.1)",
            borderRight: "1px solid rgba(255,255,255,0.1)",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "0 0 12px 12px",
            backdropFilter: "blur(12px)",
            padding: "8px 4px",
          }}
        >
          {/* Position + Code */}
          <div
            className="flex flex-col items-center"
            style={{ marginBottom: "3px" }}
          >
            <span
              style={{
                fontSize: driver.position === 1 ? "1.3rem" : "1.1rem",
                fontWeight: 800,
                textTransform: "uppercase",
                color: "#777",
              }}
            >
              {posLabel}
            </span>
            <div
              className="flex items-center gap-2"
              style={{
                fontSize: driver.position === 1 ? "1.4rem" : "1.2rem",
                fontWeight: 800,
                textTransform: "uppercase",
                color: "#fff",
              }}
            >
              {driver.code}
              {(driver.nationality || driver.country_code || driver.code) && (
                <img
                  src={nationalityToFlag(
                    driver.nationality || driver.country_code || driver.code,
                  )}
                  alt="flag"
                  style={{ height: "14px", borderRadius: "2px" }}
                />
              )}
              <ChampionBadge
                code={driver.code}
                size="sm"
                style={{ position: "static" }}
              />
            </div>
          </div>
          {/* Team name */}
          <div
            style={{
              fontSize: driver.position === 1 ? "0.85rem" : "0.75rem",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color,
              marginBottom: "4px",
              opacity: 0.9,
            }}
          >
            {driver.team}
          </div>
          {/* Divider */}
          <div
            style={{
              width: "70%",
              height: "2px",
              background: "rgba(255,255,255,0.15)",
              marginBottom: "6px",
            }}
          />
          {/* Gap / time */}
          <div
            className="flex flex-col items-center"
            style={{
              marginTop: "2px",
            }}
          >
            <span
              style={{
                fontSize: "0.65rem",
                color: "#888",
                fontWeight: 700,
                textTransform: "uppercase",
                marginBottom: "-2px",
              }}
            >
              {driver.position === 1 ? "TOTAL TIME" : "Gap"}
            </span>
            <div
              className="flex items-center gap-1"
              style={{
                fontSize: driver.position === 1 ? "1rem" : "0.9rem",
                color: "#fff",
                fontWeight: 600,
              }}
            >
              {driver.gap}
              {driver.fastestLap && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 512 512"
                  width="12"
                  height="12"
                  style={{ marginLeft: "2px" }}
                >
                  <circle cx="256" cy="256" r="256" fill="#ffffff" />
                  <path
                    fill="#571680"
                    transform="translate(38.4 38.4) scale(0.85)"
                    d="M256 0a256 256 0 1 1 0 512 256 256 0 1 1 0-512zM232 120l0 136c0 8 4 15.5 10.7 20l96 64c11 7.4 25.9 4.4 33.3-6.7s4.4-25.9-6.7-33.3L280 243.2 280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24z"
                  />
                </svg>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const latestResultsLayout = () => {
    const circuitIdToUse =
      raceData?.circuitId ||
      raceData?.Circuit?.circuitId ||
      raceData?.location?.toLowerCase() ||
      raceData?.country?.toLowerCase();
    return (
      <div className="relative isolate w-full max-w-[1360px] mx-auto text-center rounded-[2.5rem] border border-white/10 bg-white/[0.02] shadow-[0_0_60px_rgba(0,0,0,0.8)] px-4 py-12 md:px-12 md:py-16">
        <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden rounded-[2.5rem]">
          <img
            src="/images/last-race.png"
            alt=""
            className="relative z-0 w-full h-full object-fill object-center opacity-60"
          />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-neutral-950/60 via-transparent to-neutral-950/30" />
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-neutral-950/40 via-transparent to-neutral-950/40" />
          {circuitIdToUse && (
            <div className="absolute inset-0 z-20 w-full h-full overflow-hidden">
              <ProceduralTrackBackground trackKey={circuitIdToUse} />
            </div>
          )}
          <div className="absolute inset-0 z-30 bg-neutral-950/25" />
        </div>

        <div className="relative z-10 flex flex-col items-center w-full">
          <p className="text-xl tracking-xl uppercase gradient-text-light mb-16">
            Latest F1 Race Results
          </p>
          <p className="heading-2 text-center uppercase">
            {selectedYear} {raceData?.raceName}
          </p>

          {/* Podium */}
          <div
            className="flex items-end justify-center mt-4 md:mt-8 w-full scale-[0.8] sm:scale-100"
            style={{ paddingTop: "160px", paddingBottom: "30px", gap: 0 }}
          >
            {/* P2 */}
            <div style={{ width: "120px", zIndex: 1, position: "relative" }}>
              <PodiumBlock driver={p2} posLabel="P2" />
            </div>
            {/* P1 */}
            <div
              style={{
                width: "150px",
                zIndex: 2,
                margin: "0 -5px",
                position: "relative",
              }}
            >
              <PodiumBlock driver={p1} posLabel="P1" />
            </div>
            {/* P3 */}
            <div style={{ width: "120px", zIndex: 1, position: "relative" }}>
              <PodiumBlock driver={p3} posLabel="P3" />
            </div>
          </div>

          <p className="text-center mb-24 md:mb-32 w-[90%] md:w-2/3 md:text-md">
            Get detailed stats, strategic insights, and experience the
            interactive telemetry map of the race.
          </p>
          <Button
            as="button"
            onClick={() => navigateToRaceResult(raceData)}
            className="-mt-24 mx-auto font-display tracking-wide uppercase"
            buttonStyle="hollow"
            size="md"
          >
            View Full Race Details
          </Button>
        </div>
      </div>
    );
  };

  const ButtonClasses =
    "bg-glow-dark bg-glow--hover-dark rounded-lg w-full py-2 px-16 group";
  const heroImageSource = HERO_BACKGROUND_IMAGES[heroBgIndex];
  const topThreeDriverCodes = (raceData?.raceResults || [])
    .map((result) => result?.driver?.code)
    .filter(Boolean)
    .slice(0, 3);

  return (
    <div className="snap-container" ref={snapContainerRef}>
      <section className="bg-black relative h-[100dvh] snap-start overflow-hidden flex items-center justify-start md:justify-center pt-[100px] md:pt-0">
        <img
          src={heroImageSource}
          alt=""
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover transition-opacity ease-in-out"
          style={{
            opacity: isHeroImageVisible ? 0.4 : 0,
            filter: "brightness(1.2) contrast(1.0)",
            transitionDuration: `${HERO_FADE_MS}ms`,
          }}
          onError={(event) => {
            event.target.onerror = null;
            event.target.src = "/images/HeroImage.png"; // Fallback to a core static hero if rotation fails
            console.error(
              "Landing hero image failed to load:",
              event.currentTarget.src,
            );
          }}
        />

        {/* Hero Content Container */}
        <div className="relative z-10 w-full flex flex-col items-center justify-center mt-20 md:mt-0 px-4">
          {/* Condensed Title */}
          <div className="text-center mb-10 md:mb-16">
            <h1 className="text-5xl md:text-7xl font-display font-black uppercase text-white tracking-tighter drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)] leading-none mb-4">
              Read the Race.
              <br />
              <span className="text-neutral-300">Not Just the Results.</span>
            </h1>
            <p className="text-neutral-200 text-lg md:text-2xl font-medium drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              Deep telemetry for F1, plus full race results for F2 & F1 Academy.
            </p>
          </div>

          <div className="mx-auto flex flex-col md:flex-row items-center justify-center gap-8 md:gap-4 w-[95%] max-w-6xl">
            {(() => {
              const getTeamColor = (constructorId) =>
                "#" +
                (teamColorsData[String(selectedYear)]?.[constructorId] ||
                  "ffffff");
              const p1 = podiumDrivers?.find((d) => d.position === 1) || {};
              const p2 = podiumDrivers?.find((d) => d.position === 2) || {};
              const p3 = podiumDrivers?.find((d) => d.position === 3) || {};

              return (
                <>
                  {/* Card 1: Latest Results */}
                  <div
                    className="group relative flex flex-col items-center justify-between text-center px-6 sm:px-8 py-16 backdrop-blur-md rounded-[2.4rem] w-full md:w-1/2 transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] hover:z-20 md:[transform:perspective(1200px)_rotateY(12deg)_rotateZ(-2deg)_scale(0.95)] md:hover:[transform:perspective(1200px)_rotateY(0deg)_rotateZ(0deg)_scale(1)] overflow-hidden"
                    style={{
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      borderTop: `1px solid color-mix(in srgb, ${getTeamColor(p1?.constructorId)} 50%, rgba(255,255,255,0.2))`,
                      boxShadow: `inset 0 -2px 20px rgba(255, 255, 255, 0.05), inset 0 2px 20px color-mix(in srgb, ${getTeamColor(p1?.constructorId)} 20%, transparent), 0 20px 50px rgba(0,0,0,0.5)`,
                    }}
                  >
                    {/* Background elements for Card 1 */}
                    <div
                      className="absolute inset-0 pointer-events-none -z-10 rounded-[2.4rem] overflow-hidden"
                      style={{
                        background: `
                        radial-gradient(ellipse 120% 70% at 50% 0%, color-mix(in srgb, ${getTeamColor(p1?.constructorId)} 45%, transparent) 0%, transparent 100%),
                        radial-gradient(circle at -10% 80%, color-mix(in srgb, ${getTeamColor(p2?.constructorId)} 40%, transparent) 0%, transparent 60%),
                        radial-gradient(circle at 110% 80%, color-mix(in srgb, ${getTeamColor(p3?.constructorId)} 40%, transparent) 0%, transparent 60%),
                        linear-gradient(180deg, rgba(25,25,25,0.6) 0%, rgba(10,10,10,0.9) 100%)
                      `,
                      }}
                    />

                    <div className="mb-24 md:mb-32 relative z-10">
                      <h2 className="text-4xl md:text-5xl font-display font-bold uppercase text-white mb-6 tracking-wide drop-shadow-md">
                        Latest Race
                      </h2>
                      <p className="text-neutral-300 text-lg md:text-xl font-medium leading-relaxed">
                        Detailed telemetry, driver battles,{" "}
                        <br className="hidden md:block" />
                        and full race breakdowns.
                      </p>
                    </div>
                    <ViewLatestRaceButton
                      meetingKey={raceData?.meetingKey}
                      driverCodes={topThreeDriverCodes}
                      year={selectedYear}
                      className="z-30 scale-110"
                    />
                  </div>

                  {/* Card 2: Teammate Comparison */}
                  <div
                    className="group relative flex flex-col items-center justify-between text-center px-6 sm:px-8 py-16 backdrop-blur-md rounded-[2.4rem] w-full md:w-1/2 transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] hover:z-20 md:[transform:perspective(1200px)_rotateY(-12deg)_rotateZ(2deg)_scale(0.95)] md:hover:[transform:perspective(1200px)_rotateY(0deg)_rotateZ(0deg)_scale(1)] overflow-hidden"
                    style={{
                      background: `radial-gradient(circle at 50% -20%, color-mix(in srgb, #${headToHeadColor} 50%, transparent) 0%, transparent 60%), linear-gradient(180deg, rgba(25,25,25,0.6) 0%, rgba(10,10,10,0.9) 100%)`,
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      borderTop: `1px solid color-mix(in srgb, #${headToHeadColor} 80%, rgba(255,255,255,0.3))`,
                      boxShadow: `inset 0 -2px 20px rgba(255, 255, 255, 0.05), inset 0 2px 20px color-mix(in srgb, #${headToHeadColor} 30%, transparent), 0 20px 50px rgba(0,0,0,0.5)`,
                    }}
                  >
                    <div className="mb-24 md:mb-32 relative z-10">
                      <h2 className="text-4xl md:text-5xl font-display font-bold uppercase text-white mb-6 tracking-wide drop-shadow-md">
                        Head to Head
                      </h2>
                      <p className="text-neutral-300 text-lg md:text-xl font-medium leading-relaxed">
                        Compare live telemetry and pace{" "}
                        <br className="hidden md:block" />
                        between teammates.
                      </p>
                    </div>
                    <TeammateComparisonButton
                      year={selectedYear}
                      onTeamChange={setHeadToHeadColor}
                      className="z-30 scale-110"
                    />
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </section>
      <section className="min-h-screen snap-start scroll-mt-24 flex flex-col items-center max-md:justify-start md:justify-center px-4 md:px-16 max-md:bg-neutral-950 relative max-md:pt-[120px] max-md:pb-[80px] md:py-32">
        {latestResultsLayout()}
      </section>

      {/* 
      <section className="snap-start scroll-mt-24 relative bg-neutral-950 px-4 py-8 overflow-hidden w-full h-[100dvh] flex items-center justify-center flex-col">
        <div className="w-[95%] max-w-[1600px] mx-auto h-[70vh] md:h-[80vh] mt-24 md:mt-16 relative">
          <div className="absolute bottom-6 right-6 md:bottom-auto md:top-4 md:right-auto md:left-1/2 md:-translate-x-1/2 z-20 flex flex-col md:flex-row gap-2 md:gap-4 bg-black/60 p-2 rounded-xl md:rounded-full backdrop-blur-md border border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)]">
            <button
              onClick={() => setGlobeYear(2026)}
              className={`px-4 md:px-6 py-2 rounded-lg md:rounded-full text-xs md:text-sm font-bold tracking-wider uppercase transition-colors ${globeYear === 2026 ? "bg-[#e10600] text-white" : "text-neutral-400 hover:text-white"}`}
            >
              2026 Season
            </button>
            <button
              onClick={() => setGlobeYear(2027)}
              className={`px-4 md:px-6 py-2 rounded-lg md:rounded-full text-xs md:text-sm font-bold tracking-wider uppercase transition-colors ${globeYear === 2027 ? "bg-[#e10600] text-white" : "text-neutral-400 hover:text-white"}`}
            >
              2027 Preview
            </button>
          </div>
          <F1GlobeWidget
            key={globeYear}
            year={globeYear}
            races={Object.entries(
              globeYear === 2026 ? RACES_DATA : RACES_DATA_2027,
            )
              .map(([name, data]) => ({
                ...data,
                name: data.globeName || name,
                circuit: data.displayName || data.circuitKey,
              }))
              .sort((a, b) => {
                if (a.round === "T") return -1;
                if (b.round === "T") return 1;
                return a.round - b.round;
              })}
          />
        </div>
      </section>
      */}

      <DatesSection />
      <NextRaceSection />
      <section className="snap-start bg-black">
        <Footer />
      </section>
    </div>
  );
}
