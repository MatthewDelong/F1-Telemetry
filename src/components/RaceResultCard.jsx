import React, { useEffect, useState } from "react";
import classNames from "classnames";
import { CircuitSilhouette } from "./CircuitSilhouette";
import { ChampionBadge } from "./ChampionBadge";
import { nationalityToFlag } from "../utils/nationalityToFlag";

const CIRCUIT_COUNTRY_CODE = {
  bahrain: "bh",
  jeddah: "sa",
  albert_park: "au",
  shanghai: "cn",
  suzuka: "jp",
  miami: "us",
  americas: "us",
  cota: "us",
  vegas: "us",
  villeneuve: "ca",
  monaco: "mc",
  catalunya: "es",
  madrid: "es",
  madring: "es",
  portimao: "pt",
  red_bull_ring: "at",
  silverstone: "gb",
  spa: "be",
  hungaroring: "hu",
  zandvoort: "nl",
  monza: "it",
  imola: "it",
  baku: "az",
  marina_bay: "sg",
  istanbul: "tr",
  rodriguez: "mx",
  interlagos: "br",
  losail: "qa",
  yas_marina: "ae",
  sepang: "bh",
};

const SERIES_THEME = {
  F1: {
    topBar: "from-red-600 via-red-500 to-red-600/20",
    cardBg: "from-red-950/35 via-neutral-950/85 to-black/95",
    border: "border-red-500/20 hover:border-red-500/45",
    hoverGlow: "hover:shadow-[0_12px_40px_rgba(225,6,0,0.18)]",
    roundText: "text-red-400",
    badgeBg: "bg-red-500/15 border-red-500/35 text-red-300",
    nextDot: "bg-red-500",
    trackStroke: "#ff4d4d",
    trackGlow: "rgba(225, 6, 0, 0.65)",
    trackSpotlight: "from-red-500/20",
    footerHover: "group-hover:text-red-300",
  },
  F2: {
    topBar: "from-sky-500 via-blue-500 to-sky-500/20",
    cardBg: "from-sky-950/35 via-neutral-950/85 to-black/95",
    border: "border-sky-500/20 hover:border-sky-400/45",
    hoverGlow: "hover:shadow-[0_12px_40px_rgba(0,144,208,0.18)]",
    roundText: "text-sky-400",
    badgeBg: "bg-sky-500/15 border-sky-400/35 text-sky-300",
    nextDot: "bg-sky-400",
    trackStroke: "#38bdf8",
    trackGlow: "rgba(56, 189, 248, 0.6)",
    trackSpotlight: "from-sky-500/20",
    footerHover: "group-hover:text-sky-300",
  },
  F1A: {
    topBar: "from-fuchsia-500 via-pink-500 to-fuchsia-500/20",
    cardBg: "from-fuchsia-950/35 via-neutral-950/85 to-black/95",
    border: "border-fuchsia-500/20 hover:border-fuchsia-400/45",
    hoverGlow: "hover:shadow-[0_12px_40px_rgba(217,70,239,0.18)]",
    roundText: "text-fuchsia-400",
    badgeBg: "bg-fuchsia-500/15 border-fuchsia-400/35 text-fuchsia-300",
    nextDot: "bg-fuchsia-400",
    trackStroke: "#f472b6",
    trackGlow: "rgba(232, 121, 249, 0.6)",
    trackSpotlight: "from-fuchsia-500/20",
    footerHover: "group-hover:text-fuchsia-300",
  },
};

function getCountdownText(dateStr, timeStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T${timeStr || "12:00:00Z"}`).getTime();
  if (isNaN(target)) return null;
  const diff = target - Date.now();
  if (diff <= 0) return "RACE WEEK";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  if (days > 0) return `${days}D ${String(hours).padStart(2, "0")}H`;
  return `${hours}H ${String(mins).padStart(2, "0")}M`;
}

function PodiumMiniCard({ result, championshipLevel, year, isCenter }) {
  const driver = result.driver || result.Driver || {};
  const pos = parseInt(result.position, 10);
  const colorHex = result.driverColor
    ? String(result.driverColor).replace(/^#/, "")
    : "6b7280";
  const isFastest = parseInt(result.fastestLap?.rank || result.FastestLap?.rank, 10) === 1;
  const flagSrc = nationalityToFlag(
    driver.nationality || driver.country_code || driver.code,
  );
  const headshotSrc =
    championshipLevel === "F1A" || championshipLevel === "F2"
      ? `/images/${year}/${championshipLevel}/${driver.code}.png`
      : `/images/${year}/drivers/${driver.code}.png`;
  const timeText = result.time || result.Time?.time || result.status || "";

  return (
    <div
      className={classNames(
        "relative flex flex-col items-center rounded-2xl border border-white/10 overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]",
        isCenter ? "w-[11.2rem] sm:w-[12rem] -mt-4 pb-3" : "w-[10.2rem] sm:w-[11rem] mt-2 pb-2.5",
      )}
      style={{
        background: `linear-gradient(135deg, rgba(255,255,255,0.06) 0%, #${colorHex}26 55%, rgba(10,10,14,0.92) 100%)`,
        boxShadow: `inset 0 -10px 24px #${colorHex}22`,
      }}
    >
      {/* Subtle diagonal racing stripe texture */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(-45deg, #${colorHex}33 0px, #${colorHex}33 6px, transparent 6px, transparent 14px)`,
        }}
      />
      {/* Top team color accent */}
      <div
        className="w-full h-[2.5px]"
        style={{ backgroundColor: `#${colorHex}` }}
      />

      {/* Fastest Lap badge */}
      {isFastest && (
        <span
          title={
            result.fastestLap?.Time?.time || result.FastestLap?.Time?.time
              ? `Fastest Lap: ${result.fastestLap?.Time?.time || result.FastestLap?.Time?.time}`
              : "Fastest Lap"
          }
          className="absolute top-2 right-2 z-20 px-1.5 py-0.5 rounded bg-purple-600/35 border border-purple-400/50 text-[0.95rem] font-display font-bold text-purple-200 tracking-wider leading-none"
        >
          FL
        </span>
      )}

      {/* Driver Headshot */}
      <div className={classNames("relative flex items-end justify-center w-full pt-2", isCenter ? "h-[7.8rem]" : "h-[6.8rem]")}>
        <img
          src={headshotSrc}
          alt={driver.code || "Driver"}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/images/wildcardicon.png";
          }}
          className={classNames(
            "object-contain object-bottom drop-shadow-[0_4px_12px_rgba(0,0,0,0.75)] relative z-10",
            isCenter ? "h-[7.4rem] w-[7.4rem]" : "h-[6.4rem] w-[6.4rem]",
          )}
        />
        {championshipLevel === "F1" && (
          <ChampionBadge
            code={driver.code}
            year={year}
            size="sm"
            style={{ top: "0.6rem", left: "0.6rem", right: "auto" }}
          />
        )}
      </div>

      {/* Info Plate */}
      <div className="relative z-10 w-full px-2 pt-1.5 text-center border-t border-white/10 bg-black/45 backdrop-blur-sm">
        <div className="flex items-center justify-center gap-1.5">
          <span
            className={classNames(
              "px-1.5 py-0.5 rounded text-[1rem] font-display font-bold leading-none",
              pos === 1
                ? "bg-amber-400/20 text-amber-300 border border-amber-400/40"
                : "bg-white/10 text-neutral-300",
            )}
          >
            P{pos}
          </span>
          <span className="font-display font-bold text-[1.45rem] tracking-wide text-white leading-none">
            {driver.code}
          </span>
          {flagSrc && (
            <img
              src={flagSrc}
              alt=""
              className="h-[1rem] w-auto rounded-[1px] opacity-90"
            />
          )}
        </div>
        <div className="text-[1.1rem] text-neutral-300 font-medium truncate mt-1">
          {timeText}
        </div>
      </div>
    </div>
  );
}

export const RaceResultCard = React.forwardRef(
  (
    {
      series = "F1",
      roundNumber,
      raceName,
      circuitId,
      circuitName,
      dateText,
      rawDate,
      rawTime,
      isNextRace = false,
      isSprint = false,
      podiums = [], // Array of { label?: string, results: [] }
      year,
      hasLink = true,
      onClick,
    },
    ref,
  ) => {
    const theme = SERIES_THEME[series] || SERIES_THEME.F1;
    const hasResults = podiums.some((p) => p.results && p.results.length > 0);
    const isMultiPodium = podiums.length > 1;
    const iso = circuitId ? CIRCUIT_COUNTRY_CODE[circuitId.toLowerCase()] : null;
    const flagSrc = iso ? `/images/flags/${iso}.webp` : null;

    const showCountdown = series === "F1" && isNextRace && Boolean(rawDate);
    const [countdown, setCountdown] = useState(() =>
      showCountdown ? getCountdownText(rawDate, rawTime) : null,
    );

    useEffect(() => {
      if (!showCountdown) {
        setCountdown(null);
        return;
      }
      setCountdown(getCountdownText(rawDate, rawTime));
      const id = setInterval(() => {
        setCountdown(getCountdownText(rawDate, rawTime));
      }, 60000);
      return () => clearInterval(id);
    }, [showCountdown, rawDate, rawTime]);

    return (
      <li
        ref={ref}
        onClick={onClick}
        className={classNames(
          "group relative flex flex-col justify-between rounded-[2rem] overflow-hidden border backdrop-blur-md transition-all duration-300 ease-out",
          "bg-gradient-to-b",
          theme.cardBg,
          theme.border,
          theme.hoverGlow,
          hasLink ? "hover:-translate-y-1.5 cursor-pointer" : "opacity-90",
          isMultiPodium && "col-span-full",
        )}
      >
        {/* Top Series Accent Strip */}
        <div className={classNames("h-[3px] w-full bg-gradient-to-r", theme.topBar)} />

        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 pt-5 pb-2 relative z-10">
          <div className="flex items-center gap-2.5">
            {flagSrc && (
              <img
                src={flagSrc}
                alt=""
                className="h-[1.4rem] w-auto rounded-[2px] shadow-sm border border-white/10"
              />
            )}
            <span className={classNames("uppercase text-[1.15rem] font-bold tracking-[0.18em]", theme.roundText)}>
              Round {String(roundNumber).padStart(2, "0")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isSprint && !hasResults && (
              <span className="px-2.5 py-0.5 rounded-full text-[1rem] font-display font-bold uppercase tracking-wider bg-amber-500/15 border border-amber-400/35 text-amber-300">
                Sprint
              </span>
            )}
            {hasResults ? (
              <span className="px-2.5 py-0.5 rounded-full text-[1rem] font-display font-semibold uppercase tracking-wider bg-white/10 border border-white/15 text-neutral-200">
                Completed
              </span>
            ) : isNextRace ? (
              <span className={classNames("inline-flex items-center gap-2 px-3 py-1 rounded-full text-[1rem] font-display font-bold uppercase tracking-wider border", theme.badgeBg)}>
                <span className="relative flex h-[0.8rem] w-[0.8rem]">
                  <span className={classNames("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", theme.nextDot)} />
                  <span className={classNames("relative inline-flex rounded-full h-[0.8rem] w-[0.8rem]", theme.nextDot)} />
                </span>
                Next Race
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[1rem] font-display font-semibold uppercase tracking-wider bg-white/5 border border-white/10 text-neutral-400">
                Upcoming
              </span>
            )}
          </div>
        </div>

        {/* Main Body: Podiums OR Circuit Silhouette */}
        {hasResults ? (
          <div
            className={classNames(
              "px-5 py-4 flex flex-col lg:flex-row items-center justify-center relative z-10",
              isMultiPodium ? "gap-4 xl:gap-5" : "gap-6",
            )}
          >
            {podiums.map((session, sIdx) => {
              // Order as P2, P1, P3 for classic podium elevation
              const ordered = [session.results[1], session.results[0], session.results[2]].filter(Boolean);
              return (
                <div
                  key={sIdx}
                  className={classNames(
                    "flex flex-col items-center",
                    isMultiPodium &&
                      "rounded-2xl bg-black/30 border border-white/10 px-3.5 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
                  )}
                >
                  {session.label && (
                    <span className="uppercase text-[1rem] text-neutral-300 font-display font-semibold tracking-[0.18em] mb-4 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                      {session.label}
                    </span>
                  )}
                  <div className="flex items-end justify-center gap-2 sm:gap-2.5 pt-4">
                    {ordered.map((res, rIdx) => (
                      <PodiumMiniCard
                        key={res.driver?.code || res.Driver?.code || rIdx}
                        result={res}
                        championshipLevel={series}
                        year={year}
                        isCenter={parseInt(res.position, 10) === 1}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="relative flex flex-col items-center justify-center px-6 py-4 min-h-[13.5rem]">
            <div
              className={classNames(
                "absolute inset-x-10 inset-y-2 rounded-full bg-radial opacity-70 blur-xl pointer-events-none bg-gradient-to-b to-transparent",
                theme.trackSpotlight,
              )}
            />
            <CircuitSilhouette
              trackKey={circuitId || raceName}
              strokeColor={theme.trackStroke}
              glowColor={theme.trackGlow}
              animateDot={isNextRace}
              className="relative z-10 w-[19.5rem] h-[12rem] transition-transform duration-500 group-hover:scale-105"
            />
            {isNextRace && countdown && (
              <div className={classNames("relative z-10 mt-2 px-3.5 py-1 rounded-full border text-[1.15rem] font-display font-bold tracking-[0.15em]", theme.badgeBg)}>
                {countdown}
              </div>
            )}
          </div>
        )}

        {/* Race Info */}
        <div className="px-6 pb-4 pt-1 text-center relative z-10">
          <h3 className="font-display tracking-xs leading-tight font-bold gradient-text-light text-[2rem]">
            {raceName}
          </h3>
          {circuitName && (
            <p className="text-[1.2rem] text-neutral-400/90 mt-1 truncate">
              {circuitName}
            </p>
          )}
          <div className="text-[1.25rem] text-neutral-400 tracking-sm font-medium mt-1.5">
            {dateText}
          </div>
        </div>

        {/* Built-in Action Footer */}
        <div className="px-6 py-3.5 border-t border-white/10 bg-black/40 flex items-center justify-between text-[1.15rem] font-display uppercase tracking-[0.16em] text-neutral-400 transition-colors">
          <span className={classNames("transition-colors duration-200", theme.footerHover)}>
            {hasResults ? "View Telemetry & Results" : hasLink ? "Race Details" : "Scheduled"}
          </span>
          {hasLink && (
            <span className={classNames("transition-transform duration-300 group-hover:translate-x-1", theme.footerHover)}>
              →
            </span>
          )}
        </div>
      </li>
    );
  },
);
