import React, { useState, useEffect, useRef } from "react";
import {
  fetchCircuitData,
  fetchAllRaceResults
} from "../../utils/apiF1a";
import { fetchRaceSchedule } from "../../utils/api";
import { getFastestDriverCode } from "../../utils/raceUtils";
import teamColors from "../../utils/teamColors.json";

import { RaceResultCard, Loading } from "../../components";
import { useNavigate } from "react-router-dom";
import { formatDate } from "../../utils/formatDate";

export function RaceResultsPageF2({ selectedYear, championshipLevel }) {
  const [f1Races, setF1Races] = useState([]);
  const [allResults, setAllResults] = useState([]);
  const [filteredCircuits, setFilteredCircuits] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const circuitRefs = useRef([]);
  const hasScrolled = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;
    const fetchData = async () => {
      setIsLoading(true);
      hasScrolled.current = false;
      const [data, f1Details, allRaceRes] = await Promise.all([
        fetchCircuitData(championshipLevel),
        fetchRaceSchedule(selectedYear),
        fetchAllRaceResults(selectedYear, championshipLevel)
      ]);
      
      if (!ignore) {
        setF1Races(f1Details);
        setAllResults(allRaceRes || []);
        setFilteredCircuits(
          Object.entries(data)
            .filter(([key, circuit]) => circuit.year === selectedYear.toString())
            .map(([key, circuit]) => ({ ...circuit, meetingKey: key }))
        );
        setIsLoading(false);
      }
    };

    fetchData();
    
    return () => {
      ignore = true;
    };
  }, [selectedYear, championshipLevel]);

  // Auto-scroll to the current race after data loads
  useEffect(() => {
    if (isLoading || filteredCircuits.length === 0 || allResults.length === 0 || hasScrolled.current) return;

    let currentIndex = -1;
    const lastWithResults = filteredCircuits.reduce((lastIdx, circuit, idx) => {
      const rData = allResults.find(r => r.circuitId === circuit.circuitId);
      return (rData && (rData.race1?.length > 0 || rData.race2?.length > 0)) ? idx : lastIdx;
    }, -1);

    if (lastWithResults >= 0) {
      currentIndex = lastWithResults < filteredCircuits.length - 1 ? lastWithResults + 1 : lastWithResults;
    } else {
      currentIndex = 0;
    }

    if (currentIndex >= 0 && circuitRefs.current[currentIndex]) {
      hasScrolled.current = true;
      setTimeout(() => {
        circuitRefs.current[currentIndex]?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
    }
  }, [isLoading, filteredCircuits, allResults]);

  const normId = (id) => (id || '').toLowerCase().replace(/-/g, '_');
  const nextRaceIndex = filteredCircuits.findIndex((circuit) => {
    const rData = allResults.find(r => normId(r.circuitId) === normId(circuit.circuitId));
    return !rData || (!rData.race1?.length && !rData.race2?.length);
  });

  const filterTop3 = (results) =>
    results
      ? [...results]
          .sort((a, b) => parseInt(a.position, 10) - parseInt(b.position, 10))
          .slice(0, 3)
          .map((res) => ({
            ...res,
            driverColor: res.Constructor ? teamColors[selectedYear]?.[res.Constructor.constructorId] : undefined,
          }))
      : [];

  return (
    <div className="standard-scroll-container">
      <div className="race-results max-w-[120rem] m-auto mt-32 mb-64 px-4 sm:px-8">
        {(selectedYear.toString() === "2026" || selectedYear.toString() === "2027") && (
          <div className="relative w-full max-w-[600px] mx-auto mb-32 drop-shadow-2xl hover:scale-[1.02] transition-transform duration-500 cursor-pointer">
            <div className="rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_40px_rgba(29,78,216,0.15)] bg-black/20 backdrop-blur-sm">
              <img src={`/images/${selectedYear}/F2-Dates.png`} alt={`${selectedYear} Formula 2 Dates`} className="w-full h-auto object-cover" />
            </div>
          </div>
        )}
        {isLoading ? (
          <Loading
            message={`Loading ${selectedYear} Race Results`}
          />
        ) : (
          <ul className="race-result">
            {filteredCircuits.map((circuit, index) => {
              const normalize = (name) => name ? name.toLowerCase().replace(/ \([^)]+\)/g, '').trim() : '';
              const f1Race = f1Races.find(r => 
                r.Circuit?.circuitId === circuit.circuitId || 
                r.circuitId === circuit.circuitId ||
                normalize(r.raceName) === normalize(circuit.raceName)
              );
              const rData = allResults.find(r => normId(r.circuitId) === normId(circuit.circuitId));

              const top1 = filterTop3(rData?.race1).map((r) => ({
                ...r,
                fastestLap: {
                  ...r.FastestLap,
                  rank: r.FastestLap?.rank || (r.Driver?.code === getFastestDriverCode(rData?.race1) ? "1" : undefined),
                },
              }));
              const top2 = filterTop3(rData?.race2).map((r) => ({
                ...r,
                fastestLap: {
                  ...r.FastestLap,
                  rank: r.FastestLap?.rank || (r.Driver?.code === getFastestDriverCode(rData?.race2) ? "1" : undefined),
                },
              }));
              const top3 = filterTop3(rData?.race3).map((r) => ({
                ...r,
                fastestLap: {
                  ...r.FastestLap,
                  rank: r.FastestLap?.rank || (r.Driver?.code === getFastestDriverCode(rData?.race3) ? "1" : undefined),
                },
              }));

              const podiums = [];
              if (top1.length > 0) podiums.push({ label: championshipLevel === "F2" ? "Sprint Race" : "Race 1", results: top1 });
              if (top2.length > 1) podiums.push({ label: championshipLevel === "F2" ? "Feature Race" : "Race 2", results: top2 });
              if (top3.length > 0) podiums.push({ label: "Race 3", results: top3 });

              return (
                <RaceResultCard
                  ref={el => circuitRefs.current[index] = el}
                  key={circuit.circuitId}
                  series={championshipLevel === "F1A" ? "F1A" : "F2"}
                  roundNumber={index + 1}
                  raceName={rData?.raceName || circuit.raceName}
                  circuitId={circuit.circuitId}
                  circuitName={f1Race?.Circuit?.circuitName || circuit.location}
                  dateText={formatDate(f1Race?.date)}
                  rawDate={f1Race?.date}
                  isNextRace={index === nextRaceIndex}
                  podiums={podiums}
                  year={selectedYear}
                  hasLink={Boolean(circuit.meetingKey)}
                  onClick={() => {
                    if (circuit.meetingKey) {
                      navigate(`/race-${championshipLevel === "F1A" ? "f1a" : "f2"}/${circuit.meetingKey}`);
                    }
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

