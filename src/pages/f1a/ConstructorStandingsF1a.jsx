import React, { useEffect, useState } from "react";

import { fetchAllRaceResults, getSeriesBaseUrl } from "../../utils/apiF1a";
import { ConstructorCar, Loading } from "../../components";
import { wildCardDrivers } from "../../utils/wildCards";
import { calculateSeriesPoints2025 } from "../../utils/calculateSeriesPoints2025";
import { PointsByRaceDropdown } from "../../components/PointsByRaceDropdown";
import { buildRacePointsMaps } from "../../utils/pointsByRace";

export function ConstructorStandingsF1a({ selectedYear, championshipLevel }) {
  const [standings, setStandings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [constructorRacePoints, setConstructorRacePoints] = useState(new Map());
  const [racesMeta, setRacesMeta] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const yearStr = selectedYear.toString();

      const fetchOfficial = async () => {
        try {
          let offRes = await fetch(
            `${getSeriesBaseUrl(championshipLevel)}${yearStr}/official_team_standings.json`,
            { cache: "no-cache" },
          );
          if (!offRes.ok) {
            offRes = await fetch(
              `https://raw.githubusercontent.com/MatthewDelong/F1-Telemetry/main/src/config/${championshipLevel.toLowerCase()}/${yearStr}/official_team_standings.json`,
              { cache: "no-cache" },
            );
          }
          return offRes.ok ? await offRes.json() : null;
        } catch (e) {
          console.warn("Could not load official team standings", e);
          return null;
        }
      };

      const [allRaceResults, officialStandings] = await Promise.all([
        fetchAllRaceResults(selectedYear, championshipLevel),
        fetchOfficial(),
      ]);
      const { racesMeta, constructorPointsByRace } = buildRacePointsMaps(
        allRaceResults,
        championshipLevel,
        selectedYear,
      );
      setConstructorRacePoints(constructorPointsByRace);
      setRacesMeta(racesMeta);

      let constructorStandings = [];

      const { formattedConstructors } = calculateSeriesPoints2025(
        allRaceResults,
        championshipLevel,
      );
      constructorStandings = formattedConstructors;

      if (officialStandings && officialStandings.length > 0) {
        constructorStandings = constructorStandings.map((c) => {
          const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
          const cn = norm(c.name || c.constructorId);
          const match = officialStandings.find(
            (x) =>
              norm(x.name).startsWith(cn) ||
              cn.startsWith(norm(x.name).substring(0, 5)),
          );
          if (match) {
            const racePoints = constructorPointsByRace.get(c.constructorId);
            if (racePoints) {
              const currentSum = racePoints.reduce(
                (acc, curr) => acc + curr.total,
                0,
              );
              if (currentSum !== match.points) {
                racePoints.push({
                  raceName: "Points Adjustment",
                  pointsByKey: { adjustment: match.points - currentSum },
                  total: match.points - currentSum,
                });
              }
            }
            return { ...c, points: match.points };
          }
          return c;
        });
        constructorStandings.sort((a, b) => b.points - a.points);
      }

      setStandings(constructorStandings);
      setIsLoading(false);
    };

    fetchData();
  }, [selectedYear, championshipLevel]);

  return (
    <div className="standard-scroll-container">
      <div className="max-w-[45rem] m-auto mt-32  pb-64">
        {isLoading ? (
          <Loading
            className="mt-[20rem] mb-[20rem]"
            message={`Loading ${selectedYear} Constructor Standings`}
          />
        ) : standings.length === 0 ? (
          <div className="text-center py-32 text-neutral-400">
            No standings available for {selectedYear}.
          </div>
        ) : (
          <ul>
            {standings.map((standing, index) => (
              <li key={standing.constructorId || index} className="w-full relative">
                <ConstructorCar
                  image={standing.constructorId}
                  points={standing.points}
                  name={standing.name}
                  year={selectedYear}
                  drivers={standing.driverCodes}
                  index={index}
                  championshipLevel="f1a"
                />
                {/* <PointsByRaceDropdown ... /> */}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
