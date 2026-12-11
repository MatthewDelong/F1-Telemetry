import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import PropTypes from "prop-types";

import classNames from "classnames";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { F1TelemetryLogo as Logo } from "./F1TelemetryLogo";
import { ReactSelectComponent } from "./Select";
import { RaceSelector } from "./RaceSelector";
import { fetchRacesAndSessions, getDriverStandings } from "../utils/api";
import { fetchDriverInfo } from "../utils/apiF1a";
import teamColors from "../utils/teamColors.json";
import { Modal } from "./Modal";
import { getCurrentYear } from "../utils/currentYear";
import { F1ALinks, F1Links, F2Links } from "./Links";
import Accordion from "./Accordion";

const currentYear = getCurrentYear();

// Grouped under "Explore". Edit the descriptions to suit.
const EXPLORE_LINKS = [
  {
    to: "/team-garages",
    label: "Team Garages",
    text: "Each team, its drivers and its season",
  },
  { to: "/stats", label: "F1 Stats", text: "Season and career numbers" },
  {
    to: "/features",
    label: "Features",
    text: "Everything you can do on F1 Telemetry",
  },
];

// Same routes as Links.jsx
const SERIES = [
  { key: "f1", label: "Formula 1", base: "" },
  { key: "f2", label: "Formula 2", base: "/f2" },
  { key: "f1a", label: "F1 Academy", base: "/f1a" },
];

const COMPARISONS = [
  {
    to: "/teammates-comparison",
    label: "Teammate Comparisons",
    text: "Same car, same season. See who had the edge.",
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="11" cy="12" r="5" />
        <circle cx="21" cy="12" r="5" />
        <path d="M3 27c1-5 5-7 8-7s7 2 8 7M13 27c1-5 5-7 8-7s7 2 8 7" />
      </svg>
    ),
  },
  {
    to: "/driver-comparison",
    label: "Driver Comparisons",
    text: "Any driver, any era. Wins, poles and qualifying.",
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M5 26V14M12 26V6M19 26V17M26 26V10" />
      </svg>
    ),
  },
];

// Which top-level item is "current" for the active underline
const getActiveSection = (path) => {
  if (EXPLORE_LINKS.some((l) => path.startsWith(l.to))) return "explore";
  if (/^\/(race-results|standings|f2\/|f1a\/)/.test(path)) return "results";
  if (/^\/(teammates-comparison|driver-comparison)/.test(path))
    return "comparisons";
  if (path.startsWith("/race/")) return "raceViewer";
  return null;
};

const initials = (first, last) =>
  `${first?.[0] ? `${first[0]}. ` : ""}${last || ""}`;

// F1: straight from your driver standings
const getF1Top3 = async (year) => {
  const rows = await getDriverStandings(year);
  return rows.slice(0, 3).map((d) => ({
    name: initials(d.firstName, d.lastName),
    points: d.points,
    color: d.constructorColor,
  }));
};

// F2 / F1 Academy: official standings files, one per season, e.g.
// config/f2/2026/official_driver_standings.json  ->  [{ name, points }]
// Vite bundles every year it finds, so adding a 2027 file just works.
const OFFICIAL_STANDINGS = {
  F2: import.meta.glob("../config/f2/*/official_driver_standings.json", {
    eager: true,
    import: "default",
  }),
  F1A: import.meta.glob("../config/f1a/*/official_driver_standings.json", {
    eager: true,
    import: "default",
  }),
};

// "A. Dünne" / "Dunne" -> "a. dunne", so names match despite accents or case
const normaliseName = (name = "") =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

// "Alisha  Palmowski" -> "A. Palmowski" so every series reads the same.
// Names already like "A. Dunne" are left as they are.
const toShortName = (name = "") => {
  const clean = name.replace(/\s+/g, " ").trim();
  if (/^\S\.\s/.test(clean)) return clean;
  const [first, ...rest] = clean.split(" ");
  return rest.length ? `${first[0]}. ${rest.join(" ")}` : clean;
};

// Find a team's colour in teamColors.json, tolerating ids like
// "Rodin Motorsport" or "art_grand_prix" as well as plain "rodin" / "art".
const findTeamColor = (year, id) => {
  if (!id) return null;
  const colors = teamColors[year] || {};
  const key = String(id)
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
  if (colors[key]) return colors[key];
  const partial = Object.keys(colors).find((k) => key.startsWith(`${k}_`));
  return partial ? colors[partial] : null;
};

// Map driver names -> team colour, using the series' drivers.json for the
// team and teamColors.json for the colour. Handles Driver / Driver2 /
// Driver3 / Drivers[] layouts, since F2 and F1 Academy files differ.
const getTeamColorsByName = async (year, level) => {
  const info = await fetchDriverInfo(year, level);
  const byName = {};
  const bySurname = {};
  Object.values(info || {}).forEach((entry) => {
    if (!entry || typeof entry !== "object") return;
    const teamId =
      entry.Constructor?.constructorId ??
      entry.constructorId ??
      entry.Constructor?.name ??
      entry.team;
    const color = findTeamColor(year, teamId);
    if (!color) return;
    const drivers = [
      entry.Driver,
      entry.Driver2,
      entry.Driver3,
      ...(Array.isArray(entry.Drivers) ? entry.Drivers : []),
    ];
    drivers.forEach((d) => {
      if (!d?.familyName) return;
      byName[normaliseName(initials(d.givenName, d.familyName))] = `#${color}`;
      byName[normaliseName(`${d.givenName || ""} ${d.familyName}`)] =
        `#${color}`;
      bySurname[normaliseName(d.familyName)] = `#${color}`;
    });
  });
  return (name) => {
    const n = normaliseName(name);
    return (
      byName[n] ||
      byName[normaliseName(toShortName(name))] ||
      bySurname[normaliseName(toShortName(name)).replace(/^[a-z]\.\s*/, "")]
    );
  };
};

const getOfficialTop3 = async (year, level) => {
  const files = OFFICIAL_STANDINGS[level] || {};
  const path = Object.keys(files).find((p) => p.includes(`/${year}/`));
  const rows = path && Array.isArray(files[path]) ? files[path] : [];
  if (!rows.length) return [];
  const colorFor = await getTeamColorsByName(year, level).catch(
    () => () => undefined,
  );
  const top3 = [...rows]
    .sort((a, b) => Number(b.points) - Number(a.points))
    .slice(0, 3)
    .map((d) => ({
      name: toShortName(d.name),
      points: d.points,
      color: colorFor(d.name),
    }));
  if (import.meta.env?.DEV && top3.some((d) => !d.color)) {
    // Dev only: shows why a colour bar is missing
    const sample = Object.values(await fetchDriverInfo(year, level))[0];
    console.warn(`[Header] No team colour for some ${level} drivers`, {
      missing: top3.filter((d) => !d.color).map((d) => d.name),
      sampleDriverEntry: sample,
    });
  }
  return top3;
};

const TOP3_LOADERS = {
  f1: getF1Top3,
  f2: (year) => getOfficialTop3(year, "F2"),
  f1a: (year) => getOfficialTop3(year, "F1A"),
};

const NavDropdown = ({
  id,
  label,
  active,
  openMenu,
  setOpenMenu,
  children,
}) => {
  const isOpen = openMenu === id;
  return (
    <div className="relative">
      <button
        type="button"
        className={classNames(
          "global-header__nav-item uppercase tracking-xs text-lg text-neutral-200 hover:text-brand-blue-300 transition-colors",
          { "is-active text-white": active },
        )}
        aria-expanded={isOpen}
        aria-controls={`header-menu-${id}`}
        onClick={() => setOpenMenu(isOpen ? null : id)}
      >
        {label}
        <FontAwesomeIcon icon="chevron-down" className="global-header__caret" />
      </button>
      <div
        id={`header-menu-${id}`}
        className={classNames(
          "absolute right-0 top-full pt-12 w-max animate-fade-in-down",
          isOpen ? "block" : "hidden",
        )}
      >
        {children}
      </div>
    </div>
  );
};

NavDropdown.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.node.isRequired,
  active: PropTypes.bool,
  openMenu: PropTypes.string,
  setOpenMenu: PropTypes.func.isRequired,
  children: PropTypes.node,
};

export const Header = ({ ticker, status }) => {
  const [races, setRaces] = useState([]);
  const [selectedYear, setSelectedYear] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [headerOpen, setHeaderOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [activeSeries, setActiveSeries] = useState("f1");
  const [scrolled, setScrolled] = useState(false);
  const [seriesTop3, setSeriesTop3] = useState({});

  const navRef = useRef(null);
  const headerRef = useRef(null);

  const location = useLocation().pathname;
  const collapsible = location.startsWith("/race/");
  const activeSection = getActiveSection(location);
  const closeMenus = () => {
    setOpenMenu(null);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleResize = () => setHeaderOpen(window.innerWidth > 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Compact header + progress line. The CSS variable is set directly so
  // scrolling doesn't re-render the header on every frame.
  useEffect(() => {
    let frame = null;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        headerRef.current?.style.setProperty(
          "--scroll-progress",
          max > 0 ? Math.min(y / max, 1) : 0,
        );
        setScrolled(y > 24);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (selectedYear.length > 0) {
      const fetchData = async () => {
        const data = await fetchRacesAndSessions(selectedYear);
        setRaces(data);
      };
      fetchData();
    }
  }, [selectedYear]);

  // Top 3 for each series in the Results menu. Falls back to last season
  // if the current one has no results yet (e.g. January before round 1).
  useEffect(() => {
    let cancelled = false;
    Object.entries(TOP3_LOADERS).forEach(async ([key, load]) => {
      try {
        let year = currentYear;
        let rows = await load(year);
        if (!rows.length) {
          year = currentYear - 1;
          rows = await load(year);
        }
        if (!cancelled)
          setSeriesTop3((prev) => ({ ...prev, [key]: { year, rows } }));
      } catch (e) {
        console.error(`Could not load ${key} top 3:`, e);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Close menus on outside click or Escape
  useEffect(() => {
    const onMouseDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target))
        setOpenMenu(null);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Close everything when the route changes
  useEffect(() => {
    setOpenMenu(null);
  }, [location]);

  const generateYears = (startYear) => {
    const years = [];
    for (let year = currentYear; year >= startYear; year--) {
      years.push({ value: year.toString(), label: year.toString() });
    }
    return years;
  };

  const yearOptions = generateYears(2023);

  const handleYearChange = (selectedOption) => {
    setSelectedYear(selectedOption.value);
  };

  const toggleOpen = () => setIsOpen(!isOpen);

  const raceSelectorContent = (
    <>
      <ReactSelectComponent
        placeholder="Select Year"
        options={yearOptions}
        onChange={handleYearChange}
        value={yearOptions.find((option) => option.value === selectedYear)}
        className="w-full mb-8"
        isSearchable={false}
      />
      <RaceSelector
        races={races}
        selectedYear={selectedYear}
        onChange={closeMenus}
      />
    </>
  );

  const series = SERIES.find((s) => s.key === activeSeries);
  const top3Rows = seriesTop3[series.key]?.rows || [];
  const top3Year = seriesTop3[series.key]?.year || currentYear;

  return (
    <>
      <header
        className={classNames("global-header max-md:transition-all", {
          "is-scrolled": scrolled,
          "!top-[-58px]": !headerOpen && collapsible,
          "!absolute": location === "/" || location === "/features",
        })}
        ref={headerRef}
      >
        {/* Utility bar (desktop only) */}
        {(ticker || status) && (
          <div className="global-header__topbar max-md:hidden">
            <div className="global-header__topbar-ticker">{ticker}</div>
            {status && (
              <div className="shrink-0 text-m tracking-xs text-neutral-300">
                {status}
              </div>
            )}
          </div>
        )}

        <div className="global-header__main-nav">
          <Link
            to="/"
            className="global-header__logo"
            aria-label="F1 Telemetry home"
          >
            <Logo height={48} textImageSrc="/logos/header2.png" />
          </Link>

          {/* Mobile */}
          <button
            className="md:hidden p-8"
            onClick={toggleOpen}
            aria-label="Open menu"
          >
            <FontAwesomeIcon icon="bars" className="fa-2x" />
          </button>

          {collapsible && (
            <button
              className="absolute top-full right-20 bg-glow-large py-2 px-10 rounded-b-sm md:hidden"
              onClick={() => setHeaderOpen(!headerOpen)}
              aria-label={headerOpen ? "Hide header" : "Show header"}
            >
              <FontAwesomeIcon
                icon="chevron-down"
                className={classNames("fa-1x transition-all", {
                  "transform rotate-180": headerOpen,
                })}
              />
            </button>
          )}

          {/* Desktop */}
          <nav
            className="flex items-center gap-4 max-md:hidden"
            ref={navRef}
            aria-label="Main"
          >
            <NavDropdown
              id="explore"
              label="Explore"
              active={activeSection === "explore"}
              openMenu={openMenu}
              setOpenMenu={setOpenMenu}
            >
              <div className="global-header__menu flex flex-col gap-8 p-12 w-[340px]">
                {EXPLORE_LINKS.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className="global-header__menu-card"
                    onClick={closeMenus}
                  >
                    <span className="text-lg font-bold text-neutral-100">
                      {l.label}
                    </span>
                    <span className="text-m text-neutral-400">{l.text}</span>
                  </Link>
                ))}
              </div>
            </NavDropdown>

            <NavDropdown
              id="results"
              label="Results"
              active={activeSection === "results"}
              openMenu={openMenu}
              setOpenMenu={setOpenMenu}
            >
              <div className="global-header__menu flex gap-16 p-16 w-[780px]">
                <div
                  className="flex flex-col gap-4 min-w-[170px]"
                  aria-label="Series"
                >
                  {SERIES.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      aria-pressed={activeSeries === s.key}
                      className={classNames(
                        "global-header__series-tab text-lg font-bold",
                        activeSeries === s.key
                          ? "text-white"
                          : "text-neutral-400 hover:text-neutral-200",
                      )}
                      onMouseEnter={() => setActiveSeries(s.key)}
                      onClick={() => setActiveSeries(s.key)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <div className="flex-1 grid grid-cols-2 gap-12">
                  <div className="flex flex-col gap-12">
                    <Link
                      to={`${series.base}/race-results`}
                      className="global-header__menu-card"
                      onClick={closeMenus}
                    >
                      <span className="text-lg font-bold text-neutral-100">
                        {currentYear} Race Results
                      </span>
                      <span className="text-[14px] leading-[1.4] text-neutral-400">
                        Every {series.label} round so far
                      </span>
                    </Link>
                    <Link
                      to={`${series.base}/standings`}
                      className="global-header__menu-card"
                      onClick={closeMenus}
                    >
                      <span className="text-lg font-bold text-neutral-100">
                        Standings
                      </span>
                      <span className="text-[14px] leading-[1.4] text-neutral-400">
                        The {currentYear} championship table
                      </span>
                    </Link>
                  </div>
                  <div className="global-header__menu-card">
                    <span className="text-lg font-bold text-neutral-100">
                      {top3Year} Top 3
                    </span>
                    {top3Rows.length ? (
                      <ol className="mt-4">
                        {top3Rows.slice(0, 3).map((d, i) => (
                          <li
                            key={d.name}
                            className="flex items-center justify-between gap-12 py-8 text-[15px] border-b border-white/5 last:border-0 whitespace-nowrap"
                          >
                            <span className="flex items-center min-w-0 text-neutral-200">
                              <span className="text-brand-blue-400 font-bold mr-8">
                                {i + 1}
                              </span>
                              {d.color && (
                                <span
                                  className="shrink-0 w-[3px] h-[14px] rounded-full mr-8"
                                  style={{ backgroundColor: d.color }}
                                  aria-hidden="true"
                                />
                              )}
                              <span className="truncate">{d.name}</span>
                            </span>
                            <span className="shrink-0 text-neutral-400 tabular-nums">
                              {d.points} pts
                            </span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <span className="text-[14px] text-neutral-400">
                        No standings to show yet
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </NavDropdown>

            <NavDropdown
              id="comparisons"
              label="Comparisons"
              active={activeSection === "comparisons"}
              openMenu={openMenu}
              setOpenMenu={setOpenMenu}
            >
              <div className="global-header__menu grid grid-cols-2 gap-12 p-16 w-[580px]">
                {COMPARISONS.map((c) => (
                  <Link
                    key={c.to}
                    to={c.to}
                    className="global-header__menu-card gap-8"
                    onClick={closeMenus}
                  >
                    <span className="text-brand-blue-400">{c.icon}</span>
                    <span className="text-lg font-bold text-neutral-100">
                      {c.label}
                    </span>
                    <span className="text-m text-neutral-400">{c.text}</span>
                  </Link>
                ))}
              </div>
            </NavDropdown>

            <NavDropdown
              id="raceViewer"
              label="Race Viewer"
              active={activeSection === "raceViewer"}
              openMenu={openMenu}
              setOpenMenu={setOpenMenu}
            >
              <div className="global-header__menu p-20 min-w-[300px]">
                <p className="text-lg font-bold text-neutral-100 mb-12">
                  Choose a session
                </p>
                {raceSelectorContent}
              </div>
            </NavDropdown>

            <Link
              to="/live"
              className="global-header__live ml-12 flex items-center gap-8 h-[44px] px-20 rounded-full bg-red-600 hover:bg-red-500 text-white uppercase tracking-xs text-lg font-bold transition-colors shadow-[0_0_18px_rgba(220,38,38,0.35)]"
            >
              <span
                className="w-8 h-8 bg-white rounded-full motion-safe:animate-pulse"
                aria-hidden="true"
              ></span>
              Live Timings
            </Link>
          </nav>
        </div>

        <div
          className="global-header__progress max-md:hidden"
          aria-hidden="true"
        >
          <span />
        </div>
      </header>

      {/* Mobile */}
      <Modal isOpen={isOpen} onClose={toggleOpen}>
        <div className="flex flex-col pb-8 px-4">
          <div className="pt-2 pb-6 flex justify-center mb-4 relative">
            <Link to="/" onClick={toggleOpen}>
              <Logo
                height={48}
                textImageSrc="/logos/header2.png"
                className="drop-shadow-[0_0_15px_rgba(255,255,255,0.15)]"
              />
            </Link>
            <div className="absolute bottom-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-brand-blue-500/50 to-transparent"></div>
          </div>
          <div className="flex flex-col gap-12 px-8">
            <Link
              to="/live"
              className="relative overflow-hidden glass-dark border border-white/10 rounded-2xl p-16 flex items-center justify-between group shadow-[0_4px_20px_rgba(220,38,38,0.15)]"
              onClick={toggleOpen}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="flex items-center gap-16 relative z-10">
                <div className="relative flex items-center justify-center">
                  <span className="w-12 h-12 bg-red-600/20 rounded-full absolute motion-safe:animate-ping"></span>
                  <span className="w-10 h-10 bg-red-600 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.8)]"></span>
                </div>
                <span className="tracking-md uppercase text-xl font-bold text-red-500 group-hover:text-red-400 transition-colors">
                  Live Timings
                </span>
              </div>
              <FontAwesomeIcon
                icon="chevron-right"
                className="text-red-500/50 group-hover:text-red-400 group-hover:translate-x-2 transition-all"
              />
            </Link>

            {EXPLORE_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="relative overflow-hidden glass-dark border border-white/10 rounded-2xl p-16 flex items-center justify-between group hover:border-brand-blue-500/50 transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
                onClick={toggleOpen}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-brand-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <span className="tracking-sm uppercase text-lg font-bold text-neutral-200 group-hover:text-brand-blue-400 transition-colors relative z-10 ml-4">
                  {l.label}
                </span>
                <FontAwesomeIcon
                  icon="chevron-right"
                  className="text-neutral-600 group-hover:text-brand-blue-400 group-hover:translate-x-2 transition-all"
                />
              </Link>
            ))}

            <div className="glass-dark border border-white/10 rounded-2xl p-16 flex flex-col relative overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
              <Accordion
                title="Comparisons"
                contentClasses="flex flex-col gap-2 items-start"
                titleClassName="text-lg font-bold"
              >
                {COMPARISONS.map((c) => (
                  <Link
                    key={c.to}
                    to={c.to}
                    className="text-m leading-relaxed text-neutral-400 hover:text-brand-blue-400 hover:translate-x-2 transition-all duration-300 block"
                    onClick={toggleOpen}
                  >
                    {c.label}
                  </Link>
                ))}
              </Accordion>
            </div>

            <div className="glass-dark border border-white/10 rounded-2xl p-16 mt-8 flex flex-col relative overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

              <div className="pb-8 pl-4">
                <h3 className="text-base uppercase tracking-[0.2em] text-neutral-200 font-bold flex items-center gap-4">
                  <FontAwesomeIcon
                    icon="flag-checkered"
                    className="text-brand-blue-400"
                  />
                  Series
                </h3>
              </div>

              <div className="flex flex-col relative z-10 mt-4 gap-2">
                <F1Links accordion onClick={toggleOpen} />
                <F2Links accordion onClick={toggleOpen} />
                <F1ALinks accordion onClick={toggleOpen} />
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

Header.propTypes = {
  // Your existing news ticker component, moved into the utility bar
  ticker: PropTypes.node,
  // Optional right-hand status, e.g. next session + countdown
  status: PropTypes.node,
  setResultPage: PropTypes.func,
  setResultPagePath: PropTypes.func,
};
