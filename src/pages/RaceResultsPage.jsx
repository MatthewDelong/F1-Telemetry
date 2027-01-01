import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import {
  fetchRaceDetails,
  fetchRaceMeetingKeys,
  fetchOpenF1Podium,
  BASE_F1_URL,
} from "../utils/api";
import teamColors from "../utils/teamColors.json";
import classNames from "classnames";

import { RaceResultCard, Loading } from "../components";
import { useNavigate } from "react-router-dom";
import { formatDateTime } from "../utils/formatDate";

export function RaceResultsPage({ selectedYear }) {
  const [raceDetails, setRaceDetails] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [races, setRaces] = useState([]);
  const raceRefs = useRef([]);
  const hasScrolled = useRef(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      hasScrolled.current = false;
      const [details, racesMK] = await Promise.all([
        fetchRaceDetails(selectedYear),
        fetchRaceMeetingKeys(selectedYear),
      ]);
      // The details array from fetchRaceDetails already contains .results for past races
      const enrichedDetails = await Promise.all(
        details.map(async (race) => {
          let resultsForRace = [];

          if (race.results && race.results.length > 0) {
            resultsForRace = race.results.slice(0, 3).map((res) => {
              const con =
                res.Constructor ||
                (typeof res.constructor !== "function"
                  ? res.constructor
                  : undefined);
              let conId = con
                ? (con.constructorId || con.name || "")
                    .toLowerCase()
                    .replace(/\s+/g, "_")
                : "";
              if (conId === "red_bull_racing") conId = "red_bull";

              return {
                number: res.number,
                driver: res.driver || res.Driver,
                driverColor: conId
                  ? teamColors[String(selectedYear)]?.[conId] ||
                    teamColors["2025"]?.[conId]
                  : undefined,
                fastestLap: res.fastestLap || res.FastestLap,
                grid: res.grid,
                position: res.position,
                status: res.status,
                time: res.time || (res.Time && res.Time.time),
              };
            });
          }

          return {
            ...race,
            results: resultsForRace,
          };
        }),
      );

      console.log(
        `[RaceResultsPage] Enriched Details for ${selectedYear}:`,
        enrichedDetails,
      );
      setRaceDetails(enrichedDetails);
      setRaces(racesMK || {});
      setIsLoading(false);
    };

    fetchData();
  }, [selectedYear]);

  // Auto-scroll to the current race after data loads
  useEffect(() => {
    if (isLoading || raceDetails.length === 0 || hasScrolled.current) return;

    const now = new Date();
    // Find the index of the current race: last race with results, or first upcoming race
    let currentIndex = -1;
    const lastWithResults = raceDetails.reduce((lastIdx, race, idx) => {
      return race.results && race.results.length > 0 ? idx : lastIdx;
    }, -1);

    if (lastWithResults >= 0) {
      // If the last race with results is the final race, scroll to it; otherwise scroll to the next upcoming
      currentIndex =
        lastWithResults < raceDetails.length - 1
          ? lastWithResults + 1
          : lastWithResults;
    } else {
      // No races have results yet — find the first upcoming by date
      currentIndex = raceDetails.findIndex(
        (race) => race.date && new Date(race.date) >= now,
      );
      if (currentIndex === -1) currentIndex = 0;
    }

    if (currentIndex >= 0 && raceRefs.current[currentIndex]) {
      hasScrolled.current = true;
      setTimeout(() => {
        raceRefs.current[currentIndex]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 150);
    }
  }, [isLoading, raceDetails]);

  let navigate = useNavigate();
  const navigateToRaceResult = (race) => {
    const mk = races?.[race.raceName]?.["meeting_key"];
    if (mk) navigate(`/race/${mk}`);
  };

  const processedRaces = useMemo(() => {
    let effectiveRound = 1;
    return raceDetails.map((race) => {
      return {
        ...race,
        displayRound: effectiveRound++,
      };
    });
  }, [raceDetails]);

  const nextRaceIndex = useMemo(() => {
    const now = new Date();
    const idx = processedRaces.findIndex(
      (r) => (!r.results || r.results.length === 0) && r.date && new Date(r.date) >= now,
    );
    if (idx >= 0) return idx;
    return processedRaces.findIndex((r) => !r.results || r.results.length === 0);
  }, [processedRaces]);

  return (
    <div className="standard-scroll-container">
      <div className="race-results max-w-[120rem] m-auto mt-32 pb-64 px-4 sm:px-8">
        {isLoading ? (
          <Loading message={`Loading ${selectedYear} Race Results`} />
        ) : (
          <ul className="race-result">
            {processedRaces.map((race, index) => {
              const mk = races?.[race.raceName]?.["meeting_key"];
              return (
                <RaceResultCard
                  ref={(el) => (raceRefs.current[index] = el)}
                  key={race.round || index}
                  series="F1"
                  roundNumber={race.displayRound}
                  raceName={race.raceName}
                  circuitId={race.Circuit?.circuitId}
                  circuitName={race.Circuit?.circuitName}
                  dateText={formatDateTime(race.date, race.time)}
                  rawDate={race.date}
                  rawTime={race.time}
                  isNextRace={index === nextRaceIndex}
                  isSprint={Boolean(race.Sprint)}
                  podiums={
                    race.results && race.results.length > 0
                      ? [{ results: race.results }]
                      : []
                  }
                  year={selectedYear}
                  hasLink={Boolean(mk)}
                  onClick={() => {
                    if (mk) navigateToRaceResult(race);
                  }}
                />
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
