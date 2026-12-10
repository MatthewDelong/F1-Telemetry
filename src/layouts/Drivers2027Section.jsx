import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import teamColors from "../utils/teamColors.json";

const LEFT_TEAMS = [
  {
    id: "mclaren",
    name: "McLaren",
    drivers: [
      { code: "NOR", name: "NORRIS" },
      { code: "PIA", name: "PIASTRI" },
    ],
  },
  {
    id: "red_bull",
    name: "Red Bull Racing",
    drivers: [
      { code: "VER", name: "VERSTAPPEN" },
      { code: "HAD", name: "HADJAR" },
    ],
  },
  {
    id: "aston_martin",
    name: "Aston Martin",
    drivers: [
      { code: "ALO", name: "ALONSO" },
      { code: "STR", name: "STROLL" },
    ],
  },
  {
    id: "haas",
    name: "Haas",
    drivers: [
      { code: "BEA", name: "BEARMAN" },
      { code: "CAM", name: "CAMARA" },
    ],
  },
  {
    id: "williams",
    name: "Williams",
    drivers: [
      { code: "ALB", name: "ALBON" },
      { code: "SAI", name: "SAINZ" },
    ],
  },
];

const RIGHT_TEAMS = [
  {
    id: "ferrari",
    name: "Ferrari",
    drivers: [
      { code: "LEC", name: "LECLERC" },
      { code: "HAM", name: "HAMILTON" },
    ],
  },
  {
    id: "mercedes",
    name: "Mercedes",
    drivers: [
      { code: "ANT", name: "ANTONELLI" },
      { code: "RUS", name: "RUSSELL" },
    ],
  },
  {
    id: "alpine",
    name: "Alpine",
    drivers: [
      { code: "GAS", name: "GASLY" },
      { code: "COL", name: "COLAPINTO" },
    ],
  },
  {
    id: "rb",
    name: "Racing Bulls",
    drivers: [
      { code: "LAW", name: "LAWSON" },
      { code: "LIN", name: "LINDBLAD" },
    ],
  },
  {
    id: "audi",
    name: "Audi",
    drivers: [
      { code: "HUL", name: "HULKENBERG" },
      { code: "BOR", name: "BORTOLETO" },
    ],
  },
];

const CENTER_TEAM = {
  id: "cadillac",
  name: "Cadillac",
  drivers: [
    { code: "BOT", name: "BOTTAS" },
    { code: "PER", name: "PEREZ" },
  ],
};

const getTeamHex = (teamId) => {
  const hex = teamColors["2026"]?.[teamId] || "3b82f6";
  return `#${hex}`;
};

const DARK_LOGO_TEAMS = new Set([
  "audi",
  "aston_martin",
  "cadillac",
  "mercedes",
]);

const TeamPairing = ({ team, index, isInView }) => {
  const color = getTeamHex(team.id);
  const darkText = team.id === "mercedes" || team.id === "haas";
  const plateStyle = {
    background:
      team.id === "cadillac"
        ? "linear-gradient(135deg, #27272a 0%, #111115 100%)"
        : `linear-gradient(135deg, ${color} 0%, color-mix(in srgb, ${color} 68%, #000) 100%)`,
    clipPath: "polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%)",
    boxShadow: `0 6px 20px -6px color-mix(in srgb, ${color} 55%, transparent)`,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45, delay: 0.06 * index }}
      className="group relative flex flex-col items-center w-full max-w-[34rem] lg:max-w-[28rem] mx-auto"
    >
      {/* Headshots + centered team logo */}
      <div className="relative flex items-end justify-center w-full h-[8.2rem] sm:h-[9.2rem] lg:h-[calc(var(--shot)+0.2rem)] px-2">
        <img
          src={`/images/2026/drivers/${team.drivers[0].code}.png`}
          alt={team.drivers[0].name}
          loading="lazy"
          className="h-[8rem] sm:h-[9rem] lg:h-[var(--shot)] w-auto object-contain object-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-[1.04] -mr-2"
        />

        <div className="flex items-center justify-center w-[4.4rem] h-[4.4rem] sm:w-[5rem] sm:h-[5rem] lg:w-[calc(var(--shot)*0.55)] lg:h-[calc(var(--shot)*0.55)] lg:mb-2 lg:p-1.5 mb-4 mx-1 shrink-0 rounded-full bg-black/55 border border-white/10 backdrop-blur-sm p-2 shadow-lg z-10">
          <img
            src={`/images/2026/logos/${team.id}.webp`}
            alt={team.name}
            loading="lazy"
            className="w-full h-full object-contain"
            style={
              DARK_LOGO_TEAMS.has(team.id)
                ? {
                    filter:
                      "brightness(0) invert(1) drop-shadow(0 2px 4px rgba(0,0,0,0.4))",
                  }
                : undefined
            }
          />
        </div>

        <img
          src={`/images/2026/drivers/${team.drivers[1].code}.png`}
          alt={team.drivers[1].name}
          loading="lazy"
          className="h-[8rem] sm:h-[9rem] lg:h-[var(--shot)] w-auto object-contain object-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-[1.04] -ml-2"
        />
      </div>

      {/* Angled team-colour nameplates */}
      <div className="grid grid-cols-2 gap-1.5 w-full -mt-1 relative z-20">
        {team.drivers.map((d) => (
          <div
            key={d.code}
            style={plateStyle}
            className="py-1.5 lg:py-0.5 px-3 text-center border border-white/15"
          >
            <span
              className={`font-display text-[1.1rem] sm:text-[1.25rem] lg:text-[1.05rem] font-bold uppercase tracking-wider leading-none block truncate ${
                darkText ? "text-neutral-950" : "text-white drop-shadow-sm"
              }`}
            >
              {d.name}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default function Drivers2027Section() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section
      ref={sectionRef}
      className="min-h-screen snap-start scroll-mt-24 flex flex-col items-center max-md:justify-start md:justify-center px-4 md:px-16 max-md:bg-neutral-950 relative max-md:pt-[100px] max-md:pb-[80px] md:scroll-mt-0 md:pt-[calc(var(--header-h,11rem)+1rem)] md:pb-16 lg:pb-2 lg:[--shot:clamp(3.5rem,calc((100dvh_-_var(--header-h,11rem)_-_20rem)/5),9rem)]"
    >
      <div className="relative isolate w-full max-w-[1360px] mx-auto text-center rounded-[2.5rem] border border-white/10 bg-[#080a10]/90 shadow-[0_0_60px_rgba(0,0,0,0.85)] px-6 py-14 md:px-14 md:py-20 lg:py-4 overflow-hidden">
        {/* Dark carbon diagonal stripes + red F1 accent bars (adapted to site style) */}
        <div
          className="absolute inset-0 -z-10 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 45%, rgba(225, 6, 0, 0.08) 0%, transparent 65%), repeating-linear-gradient(125deg, rgba(255,255,255,0.018) 0 28px, transparent 28px 64px), linear-gradient(180deg, #0b0d14 0%, #050609 100%)",
          }}
        />
        <div
          className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-[#e10600] to-transparent opacity-80"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-[#e10600] to-transparent opacity-80"
          aria-hidden="true"
        />

        <motion.h2
          className="heading-2 uppercase mb-6 lg:mb-1"
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55 }}
        >
          2027 F1 Driver Line-Up
        </motion.h2>
        <motion.p
          className="text-neutral-400 text-xl sm:text-2xl mb-14 lg:text-xl lg:mb-3 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, delay: 0.15 }}
        >
          All 11 teams and 22 drivers on the 2027 grid
        </motion.p>

        {/* Desktop 3-column layout matching the graphic, responsive grid on smaller screens */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-10 lg:gap-6 items-center">
          {/* Left 5 Teams */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-8 lg:gap-2">
            {LEFT_TEAMS.map((team, idx) => (
              <TeamPairing
                key={team.id}
                team={team}
                index={idx}
                isInView={isInView}
              />
            ))}
          </div>

          {/* Center Emblem + Cadillac */}
          <div className="flex flex-col items-center justify-between gap-12 lg:gap-4 py-4 lg:py-0 lg:px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-col items-center justify-center px-8 py-10 lg:py-4 rounded-[2rem] bg-white/[0.03] border border-white/10 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
            >
              <span className="font-display text-xs uppercase tracking-[0.4rem] text-[#e10600] font-bold mb-2">
                Formula 1
              </span>
              <span className="font-display text-[4.8rem] sm:text-[5.8rem] font-black leading-none tracking-tight bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
                2027
              </span>
              <span className="font-display text-[1.8rem] sm:text-[2.2rem] font-bold uppercase tracking-[0.25rem] text-white mt-2 leading-tight">
                Driver
              </span>
              <span className="font-display text-[1.8rem] sm:text-[2.2rem] font-bold uppercase tracking-[0.25rem] text-white/75 leading-tight">
                Line-Up
              </span>
            </motion.div>

            <TeamPairing team={CENTER_TEAM} index={10} isInView={isInView} />
          </div>

          {/* Right 5 Teams */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-8 lg:gap-2">
            {RIGHT_TEAMS.map((team, idx) => (
              <TeamPairing
                key={team.id}
                team={team}
                index={idx + 5}
                isInView={isInView}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
