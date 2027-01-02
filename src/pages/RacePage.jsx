import classNames from "classnames";
import React, { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useLocation, useParams } from "react-router-dom";

import {
  fetchOpenF1Data,
  fetchOpenF1FullSessionData,
  fetchWithPersistentCache,
  fetchDriversAndTires,
  fetchRaceResultsByCircuit,
  fetchQualifyingResultsByCircuit,
  fetchSprintResultsByCircuit,
  fetchLocationData,
  fetchTrackReferenceData,
  fetchRaceDetails,
  fetchRaceMeetingKeys,
  fetchRaceControl,
  BASE_F1_URL,
} from "../utils/api.js";
import { buildOpenF1Url } from "../config/openf1";

import {
  DriverCard,
  Loading,
  ThreeCanvas,
  LapChart,
  TireStrategy,
  StartingGrid,
  SelectedDriverStats,
  FastestLaps,
  PositionCharts,
  Tabs,
  ConstructorCar,
  RangeSelector,
  RaceControl,
  PitStopTimes,
  WeatherDetails,
  PenaltiesTrackLimits,
  CircuitDetails,
} from "../components";
import Drawer from "../components/Drawer";
import { locationMaps } from "../utils/locationMaps";
import { organizeQualifyingResults } from "../utils/organizeQualifyingResults";
import teamColors from "../utils/teamColors.json";

const generateFallbackResults = (driverData) => {
  if (!driverData || driverData.length === 0) return [];
  return driverData.map((d, index) => ({
    number: d.driver_number?.toString() || "",
    position: (index + 1).toString(),
    grid: "0",
    Driver: {
      driverId: d.name_acronym?.toLowerCase() || d.driver_number?.toString(),
      permanentNumber: d.driver_number?.toString(),
      code: d.name_acronym,
      givenName: d.first_name || "",
      familyName: d.last_name || "",
    },
    Constructor: {
      constructorId: d.team_name?.replace(/\s+/g, "_").toLowerCase() || "f1",
      name: d.team_name || "Unknown",
    },
  }));
};

export function RacePage() {
  const { state } = useLocation();
  const { raceId } = useParams();
  const [raceName, setRaceName] = useState(state ? state.raceName : null);
  const [meetingKey, setMeetingKey] = useState(
    state ? state.meetingKey : raceId,
  );
  const [year, setYear] = useState(state ? state.year : null);
  const [location, setLocation] = useState(state ? state.location : null);
  const [drivers, setDrivers] = useState([]);
  const [laps, setLaps] = useState([]);
  const [pos, setPos] = useState([]);
  const [driversDetails, setDriversDetails] = useState({});
  const [driverSelected, setDriverSelected] = useState(false);
  const [driverCode, setDriverCode] = useState("");
  const [driverNumber, setDriverNumber] = useState("");
  const [driversColor, setDriversColor] = useState({});
  const [driverTeamMap, setDriverTeamMap] = useState({});
  const [startingGrid, setStartingGrid] = useState([]);
  const [MapPath, setMapPath] = useState(null);
  const [trackReferenceData, setTrackReferenceData] = useState(null);
  const [trackLoadError, setTrackLoadError] = useState(false);
  const [raceResults, setRaceResults] = useState([]);
  const [locData, setLocData] = useState([]);
  const [activeButtonIndex, setActiveButtonIndex] = useState(null);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [speedFactor, setSpeedFactor] = useState(0.2);
  const [isPaused, setIsPaused] = useState(false);
  const [haloView, setHaloView] = useState(false);
  const [topFollowView, setTopFollowView] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSession, setSelectedSession] = useState("Race");
  const [selectedSessionKey, setSelectedSessionKey] = useState("");
  const [hasRaceSession, sethasRaceSession] = useState(false);
  const [hasQualifyingSession, sethasQualifyingSession] = useState(false);
  const [hasSprintSession, sethasSprintSession] = useState(false);
  const [driverDrawerOpen, setDriverDrawerOpen] = useState(false);
  const [showStartingGrid, setShowStartingGrid] = useState(true);
  const [hudSlot, setHudSlot] = useState(null);
  const [raceControlMessages, setRaceControlMessages] = useState([]);
  const [isSessionLive, setIsSessionLive] = useState(false);
  const [speedUnit, setSpeedUnit] = useState("kph");
  const [apiRestricted, setApiRestricted] = useState(false);

  useEffect(() => {
    const handleRestricted = () => setApiRestricted(true);
    window.addEventListener("openf1-restricted", handleRestricted);
    return () =>
      window.removeEventListener("openf1-restricted", handleRestricted);
  }, []);

  useEffect(() => {
    const setBaseData = async () => {
      setRaceName(state.raceName);
      setYear(state.year);
      setLocation(state.location ? state.location.toLowerCase() : null);
      setMeetingKey(state.meetingKey);
    };
    if (state) setBaseData();
  }, [state]);

  useEffect(() => {
    const fetchByMeetingKey = async () => {
      try {
        setIsLoading(true);
        const response = await fetchWithPersistentCache(
          `${BASE_F1_URL}races/racesbyMK.json`,
        );

        let targetMk = raceId;

        // If raceId is a string like "bahrain" or "americas", find the most recent meeting key using canonical locations
        if (response && isNaN(Number(raceId))) {
          const canonicalRaceId =
            locationMaps[raceId.toLowerCase()] || raceId.toLowerCase();

          const match = Object.entries(response)
            .reverse()
            .find(([mk, r]) => {
              const loc = r.location ? r.location.toLowerCase() : "";
              const canonicalLocation = locationMaps[loc] || loc;
              return (
                canonicalLocation === canonicalRaceId ||
                (r.raceName &&
                  r.raceName.toLowerCase().includes(raceId.replace(/_/g, " ")))
              );
            });

          if (match) {
            targetMk = match[0];
          }
        }

        if (response && response[targetMk]) {
          setYear(response[targetMk]["year"]);
          setLocation(
            response[targetMk]["location"]
              ? response[targetMk]["location"].toLowerCase()
              : null,
          );
          setRaceName(response[targetMk]["raceName"]);
          setMeetingKey(targetMk);
        } else if (isNaN(Number(raceId))) {
          // Fallback for completely future/unknown races (e.g., madrid) - preview mode without telemetry
          setYear(new Date().getFullYear() + (raceId === "madrid" ? 1 : 0));
          setLocation(raceId.toLowerCase());

          // Capitalize race name (e.g., madrid -> Madrid Grand Prix)
          const formattedName =
            raceId.charAt(0).toUpperCase() + raceId.slice(1) + " Grand Prix";
          setRaceName(formattedName);
        } else {
          // Make sure it stops loading if not found
          setIsLoading(false);
        }
      } catch (err) {
        console.error("Error fetching by meeting key:", err);
      } finally {
        if (
          !response ||
          (!response[raceId] && isNaN(Number(raceId)) && !meetingKey)
        ) {
          setIsLoading(false);
        }
      }
    };

    if (!raceName && raceId) {
      fetchByMeetingKey();
    }
  }, [raceId, raceName]);

  const animatedLocations = [
    "albert_park",
    "americas",
    "bahrain",
    "baku",
    "catalunya",
    "hungaroring",
    "imola",
    "interlagos",
    "jeddah",
    "losail",
    "marina_bay",
    "miami",
    "monaco",
    "monza",
    "red_bull_ring",
    "rodriguez",
    "shanghai",
    "silverstone",
    "spa",
    "suzuka",
    "vegas",
    "villeneuve",
    "yas_marina",
    "zandvoort",
    "sepang",
  ];

  const supportedAnimatedMaps = [
    "albert_park",
    "americas",
    "bahrain",
    "baku",
    "hungaroring",
    "interlagos",
    "jeddah",
    "losail",
    "marina_bay",
    "miami",
    "monaco",
    "monza",
    "rodriguez",
    "shanghai",
    "silverstone",
    "spa",
    "suzuka",
    "vegas",
    "villeneuve",
    "yas_marina",
    "zandvoort",
    "sepang",
  ];

  const selectedDriverData = drivers.find(
    (obj) => obj["acronym"] === driverCode,
  );

  const fullRaceResults = React.useMemo(() => {
    if (
      !raceResults ||
      raceResults.length === 0 ||
      !laps ||
      laps.length === 0
    ) {
      return raceResults;
    }

    // 1. Find the best lap for each driver from 'laps'
    const bestLapsByDriver = {};
    laps.forEach((lap) => {
      const num = lap.driver_number;
      const duration = parseFloat(lap.lap_duration);
      if (!isNaN(duration) && duration > 0) {
        if (
          !bestLapsByDriver[num] ||
          duration < bestLapsByDriver[num].duration
        ) {
          bestLapsByDriver[num] = {
            duration,
            lap_number: lap.lap_number,
          };
        }
      }
    });

    // 2. Rank the best laps
    const sortedBestLaps = Object.entries(bestLapsByDriver).sort(
      (a, b) => a[1].duration - b[1].duration,
    );

    sortedBestLaps.forEach(([num, data], index) => {
      bestLapsByDriver[num].rank = index + 1;
    });

    // 3. Augment raceResults
    return raceResults.map((result) => {
      const num = parseInt(result.number || result.Driver?.number, 10);
      const bestLap = bestLapsByDriver[num];

      if (bestLap && (!result.FastestLap || !result.FastestLap.Time)) {
        const mins = Math.floor(bestLap.duration / 60);
        const secs = (bestLap.duration % 60).toFixed(3);
        const timeStr = mins > 0 ? `${mins}:${secs.padStart(6, "0")}` : secs;

        return {
          ...result,
          FastestLap: {
            ...result.FastestLap,
            rank: String(bestLap.rank),
            lap: String(bestLap.lap_number),
            Time: { time: timeStr },
          },
        };
      }
      return result;
    });
  }, [raceResults, laps]);

  const selectedDriverRaceData = fullRaceResults.find(
    (obj) =>
      String(obj["number"] || obj["Driver"]?.number) === String(driverNumber),
  );

  const getPositionTimeBounds = (positionData, sessionData) => {
    if (!positionData.length) {
      return {
        startTime: sessionData?.date_start || "",
        endTime: sessionData?.date_end || "",
      };
    }

    const snapshotDate = positionData[0]?.date;
    const firstDifferentDate = positionData.find(
      (item) => item.date !== snapshotDate,
    )?.date;

    if (firstDifferentDate) {
      const date = new Date(firstDifferentDate);

      if (!Number.isNaN(date.getTime())) {
        date.setMinutes(date.getMinutes() - 1);
        return {
          startTime: date.toISOString(),
          endTime:
            positionData[positionData.length - 1]?.date ||
            sessionData?.date_end ||
            snapshotDate ||
            "",
        };
      }
    }

    return {
      startTime: sessionData?.date_start || snapshotDate || "",
      endTime:
        sessionData?.date_end ||
        positionData[positionData.length - 1]?.date ||
        snapshotDate ||
        "",
    };
  };

  const fetchData = async () => {
    if (!raceName) return;

    try {
      setDriverSelected(false);
      setActiveButtonIndex(null);
      setIsLoading(true);
      setTrackReferenceData([]); // CLEAR OLD TRACK
      setTrackLoadError(false);
      setLaps([]);
      setPos([]);
      setDrivers([]);
      setRaceControlMessages([]);

      const circuitId = location && locationMaps[location.toLowerCase()];
      if (circuitId) {
        const mapUrl = `/map/${circuitId}.gltf`;
        setMapPath(mapUrl);
      }

      // Start local static track shape & local results immediately in parallel with OpenF1 /sessions
      const localTrackPromise = circuitId
        ? fetchTrackReferenceData(null, circuitId)
            .then((refData) => {
              if (refData && refData.length > 0) {
                setTrackReferenceData(refData);
                setTrackLoadError(false);
              }
              return refData;
            })
            .catch(() => [])
        : Promise.resolve([]);

      const localResultsPromise = circuitId
        ? (selectedSession === "Qualifying"
            ? fetchQualifyingResultsByCircuit(year, circuitId, raceName)
            : selectedSession === "Sprint"
              ? fetchSprintResultsByCircuit(year, circuitId, raceName)
              : fetchRaceResultsByCircuit(year, circuitId, raceName)
          )
            .then((res) => {
              if (res && res.length > 0) {
                setRaceResults(res);

                const localDetailsMap = {};
                const localColorMap = {};
                const yearColors = teamColors[String(year)] || {};
                res.forEach((r) => {
                  const num = parseInt(r.number || r.Driver?.number, 10);
                  const code = r.Driver?.code || r.Driver?.driverId;
                  if (num && code) localDetailsMap[num] = code;
                  const cId = r.Constructor?.constructorId;
                  if (code && cId && yearColors[cId]) {
                    localColorMap[code] = yearColors[cId];
                  }
                });
                setDriversDetails(localDetailsMap);
                if (Object.keys(localColorMap).length > 0) {
                  setDriversColor(localColorMap);
                }

                const localGrid = res
                  .map((r) => ({
                    driver_number: parseInt(r.number || r.Driver?.number, 10),
                    driver_acronym: r.Driver?.code || r.Driver?.driverId,
                    position:
                      r.grid === "PL"
                        ? "PL"
                        : parseInt(r.grid || r.position, 10),
                    date: "",
                  }))
                  .filter((r) => r.position === "PL" || r.position > 0);
                setStartingGrid(localGrid);
                setIsLoading(false);
              }
              return res || [];
            })
            .catch(() => [])
        : Promise.resolve([]);

      const [sessionsData, localSessionResults] = await Promise.all([
        meetingKey
          ? fetchWithPersistentCache(
              `${buildOpenF1Url("/sessions")}?meeting_key=${meetingKey}`,
            )
          : Promise.resolve([]),
        localResultsPromise,
      ]);

      // Safety check: sessionsData might be an error object if rate limited (429)
      if (!Array.isArray(sessionsData)) {
        console.error(
          "Failed to fetch sessions data (not an array):",
          sessionsData,
        );
        setIsLoading(false);
        return;
      }

      const hasRaceSession = sessionsData.some(
        (session) => session.session_name === "Race",
      );
      sethasRaceSession(hasRaceSession);
      const hasQualifyingSession = sessionsData.some(
        (session) => session.session_name === "Qualifying",
      );
      sethasQualifyingSession(hasQualifyingSession);
      const hasSprintSession = sessionsData.some((session) =>
        ["Sprint", "Sprint Qualifying", "Sprint Shootout"].includes(
          session.session_name,
        ),
      );
      sethasSprintSession(hasSprintSession);

      if (selectedSession === "Race") {
        setIsLoading(true);

        let sessionResults = localSessionResults;
        if (sessionResults && sessionResults.length > 0) {
          console.log(
            `[RacePage] Results for ${sessionResults[0]?.raceName || raceName} Round ${sessionResults[0]?.round || "?"}`,
          );
        }

        const raceSession = Array.isArray(sessionsData)
          ? [...sessionsData]
              .reverse()
              .find((session) => session.session_name === "Race")
          : null;

        let sessionKey = null;
        if (raceSession) {
          sessionKey = raceSession.session_key;
          setSelectedSessionKey(sessionKey);

          const [
            driverDetailsData,
            raceControlData,
            startingGridData,
            driversData,
          ] = await Promise.all([
            fetchWithPersistentCache(
              `${buildOpenF1Url("/drivers")}?session_key=${sessionKey}`,
            ).catch(() => []),
            fetchRaceControl(sessionKey).catch(() => []),
            fetchWithPersistentCache(
              `${buildOpenF1Url("/position")}?session_key=${sessionKey}`,
            ).catch(() => []),
            fetchDriversAndTires(sessionKey).catch(() => []),
          ]);
          setRaceControlMessages(raceControlData);
          setPos(startingGridData);

          console.log(`[RacePage] Session Key: ${sessionKey}`);
          console.log(
            `[RacePage] Drivers fetched: ${driverDetailsData?.length || 0}`,
          );
          console.log(
            `[RacePage] Pos data fetched: ${startingGridData?.length || 0}`,
          );

          if (startingGridData && startingGridData.length > 0) {
            const uniqueDriversInPos = [
              ...new Set(startingGridData.map((p) => p.driver_number)),
            ];
            console.log(
              `[RacePage] Unique Drivers in Pos data:`,
              uniqueDriversInPos,
            );
          }

          const driverDetailsMap = (driverDetailsData || []).reduce(
            (acc, driver) => ({
              ...acc,
              [driver.driver_number]: driver.name_acronym,
            }),
            {},
          );

          // Fallback: If OpenF1 /drivers is empty or missing drivers, use the session results
          if (sessionResults && sessionResults.length > 0) {
            sessionResults.forEach((r) => {
              const num = parseInt(r.number || r.Driver?.number, 10);
              const code = r.Driver?.code || r.Driver?.driverId;
              if (num && code && !driverDetailsMap[num]) {
                driverDetailsMap[num] = code;
              }
            });
          }

          setDriversDetails(driverDetailsMap);

          // Fallback 2: Generate dummy results for live sessions
          if (
            (!sessionResults || sessionResults.length === 0) &&
            driverDetailsData &&
            driverDetailsData.length > 0
          ) {
            sessionResults = generateFallbackResults(driverDetailsData);
            setRaceResults(sessionResults);
          }

          const driverColorMap = (driverDetailsData || []).reduce(
            (acc, driver) => ({
              ...acc,
              [driver.name_acronym]: driver.team_colour,
            }),
            {},
          );

          setDriversColor(driverColorMap);

          // Always use session start time if available to ensure we cover the whole race
          const startTimeValue =
            raceSession?.date_start || startingGridData[0]?.date || "";
          const endTimeValue =
            raceSession?.date_end ||
            startingGridData[startingGridData.length - 1]?.date ||
            "";

          setStartTime(startTimeValue);
          setEndTime(endTimeValue);

          // ALWAYS use official race results for the starting grid if available
          let filteredStartingGrid = [];
          if (sessionResults && sessionResults.length > 0) {
            filteredStartingGrid = sessionResults
              .map((r) => ({
                driver_number: parseInt(r.number || r.Driver?.number, 10),
                driver_acronym: r.Driver?.code || r.Driver?.driverId,
                position:
                  r.grid === "PL" ? "PL" : parseInt(r.grid || r.position, 10),
                date: startTimeValue,
              }))
              .filter((r) => r.position === "PL" || r.position > 0);
          } else if (raceResults && raceResults.length > 0) {
            filteredStartingGrid = raceResults
              .map((r) => ({
                driver_number: parseInt(r.number || r.Driver?.number, 10),
                driver_acronym: r.Driver?.code || r.Driver?.driverId,
                position: r.grid === "PL" ? "PL" : parseInt(r.grid, 10),
                date: startTimeValue,
              }))
              .filter((r) => r.position === "PL" || r.position > 0);
          } else {
            const uniqueDrivers = new Map();
            const sortedPosData = [...startingGridData].sort(
              (a, b) => new Date(a.date) - new Date(b.date),
            );
            sortedPosData.forEach((item) => {
              if (!uniqueDrivers.has(item.driver_number)) {
                uniqueDrivers.set(item.driver_number, {
                  ...item,
                  driver_acronym: driverDetailsMap[item.driver_number],
                });
              }
            });
            filteredStartingGrid = Array.from(uniqueDrivers.values());
          }

          setStartingGrid(filteredStartingGrid);
          setDrivers(driversData);

          // Load paginated OpenF1 laps non-blockingly so leaderboard/track render immediately
          fetchOpenF1FullSessionData("/laps", sessionKey)
            .then((lapsData) => {
              setLaps(
                (lapsData || []).map((lap) => ({
                  ...lap,
                  driver_acronym: driverDetailsMap[lap.driver_number],
                })),
              );
            })
            .catch(() => {});

          setIsSessionLive(
            !raceSession.date_end ||
              new Date() < new Date(raceSession.date_end),
          );
        }

        // Only fall back to OpenF1 GPS track fetch if local static trackdata was missing
        localTrackPromise.then((localTrack) => {
          if (!localTrack || localTrack.length === 0) {
            fetchTrackReferenceData(sessionKey, circuitId)
              .then((refData) => {
                if (refData && refData.length > 0) {
                  setTrackReferenceData(refData);
                  setTrackLoadError(false);
                } else {
                  setTrackLoadError(true);
                }
              })
              .catch(() => {
                setTrackLoadError(true);
              });
          }
        });
      } else if (selectedSession === "Qualifying") {
        setIsLoading(true);
        if (circuitId) {
          // Legacy map loading removed
        }

        let sessionResults = localSessionResults;

        const raceSession = sessionsData.find(
          (session) => session.session_name === "Qualifying",
        );
        if (!raceSession) throw new Error("Qualifying session not found");
        const sessionKey = raceSession.session_key;
        setSelectedSessionKey(sessionKey);

        const [
          driverDetailsData,
          startingGridData,
          driversData,
        ] = await Promise.all([
          fetchWithPersistentCache(
            `${buildOpenF1Url("/drivers")}?session_key=${sessionKey}`,
          ).catch(() => []),
          fetchWithPersistentCache(
            `${buildOpenF1Url("/position")}?session_key=${sessionKey}`,
          ).catch(() => []),
          fetchDriversAndTires(sessionKey).catch(() => []),
        ]);

        const driverDetailsMap = driverDetailsData.reduce(
          (acc, driver) => ({
            ...acc,
            [driver.driver_number]: driver.name_acronym,
          }),
          {},
        );

        // Fallback: If OpenF1 /drivers is empty or missing drivers, use the session results
        if (sessionResults && sessionResults.length > 0) {
          sessionResults.forEach((r) => {
            const num = parseInt(r.number || r.Driver?.number, 10);
            const code = r.Driver?.code || r.Driver?.driverId;
            if (num && code && !driverDetailsMap[num]) {
              driverDetailsMap[num] = code;
            }
          });
        }

        setDriversDetails(driverDetailsMap);

        // Fallback 2: Generate dummy results for live sessions
        if (
          (!sessionResults || sessionResults.length === 0) &&
          driverDetailsData &&
          driverDetailsData.length > 0
        ) {
          sessionResults = generateFallbackResults(driverDetailsData);
          setRaceResults(sessionResults);
        }
        const driverColorMap = driverDetailsData.reduce(
          (acc, driver) => ({
            ...acc,
            [driver.name_acronym]: driver.team_colour,
          }),
          {},
        );
        setDriversColor(driverColorMap);

        const { startTime, endTime } = getPositionTimeBounds(
          startingGridData,
          raceSession,
        );
        setStartTime(startTime);
        setEndTime(endTime);

        let filteredStartingGrid = [];
        if (sessionResults && sessionResults.length > 0) {
          filteredStartingGrid = sessionResults
            .map((r) => ({
              driver_number: parseInt(r.number || r.Driver?.number, 10),
              driver_acronym: r.Driver?.code || r.Driver?.driverId,
              position: parseInt(r.position, 10),
              date: startTime,
            }))
            .filter((r) => r.position > 0);
        } else if (startingGridData && startingGridData.length > 0) {
          const earliestDateTime = startingGridData[0]?.date;
          filteredStartingGrid = startingGridData.filter(
            (item) => item.date === earliestDateTime,
          );
        }

        setStartingGrid(filteredStartingGrid);
        setPos(startingGridData);
        setDrivers(driversData);

        fetchOpenF1FullSessionData("/laps", sessionKey)
          .then((lapsData) => {
            setLaps(
              (lapsData || []).map((lap) => ({
                ...lap,
                driver_acronym: driverDetailsMap[lap.driver_number],
              })),
            );
          })
          .catch(() => {});

        localTrackPromise.then((localTrack) => {
          if (!localTrack || localTrack.length === 0) {
            fetchTrackReferenceData(sessionKey, circuitId)
              .then((refData) => {
                if (refData && refData.length > 0) setTrackReferenceData(refData);
              })
              .catch((err) => {
                console.warn(
                  "[RacePage] Failed to fetch track reference data:",
                  err,
                );
              });
          }
        });
      } else if (selectedSession === "Sprint") {
        setIsLoading(true);
        if (circuitId) {
          // Legacy map loading removed
        }

        // Prioritize the actual Sprint race over Sprint Qualifying
        const sprintSession =
          sessionsData.find((session) => session.session_name === "Sprint") ||
          sessionsData.find((session) =>
            ["Sprint Qualifying", "Sprint Shootout"].includes(
              session.session_name,
            ),
          );

        if (!sprintSession) {
          setIsLoading(false);
          return;
        }

        let sessionResults = localSessionResults;

        const sessionKey = sprintSession.session_key;
        setSelectedSessionKey(sessionKey);

        const [
          driverDetailsData,
          driversData,
          positionData,
          raceControlData,
        ] = await Promise.all([
          fetchWithPersistentCache(
            `${buildOpenF1Url("/drivers")}?session_key=${sessionKey}`,
          ).catch(() => []),
          fetchDriversAndTires(sessionKey).catch(() => []),
          fetchWithPersistentCache(
            `${buildOpenF1Url("/position")}?session_key=${sessionKey}`,
          ).catch(() => []),
          fetchRaceControl(sessionKey).catch(() => []),
        ]);
        setRaceControlMessages(raceControlData);

        const driverDetailsMap = (driverDetailsData || []).reduce(
          (acc, driver) => ({
            ...acc,
            [driver.driver_number]: driver.name_acronym,
          }),
          {},
        );

        // Fallback: If OpenF1 /drivers is empty or missing drivers, use the session results
        if (sessionResults && sessionResults.length > 0) {
          sessionResults.forEach((r) => {
            const num = parseInt(r.number || r.Driver?.number, 10);
            const code = r.Driver?.code || r.Driver?.driverId;
            if (num && code && !driverDetailsMap[num]) {
              driverDetailsMap[num] = code;
            }
          });
        }

        setDriversDetails(driverDetailsMap);

        // Fallback 2: Generate dummy results for live sessions
        if (
          (!sessionResults || sessionResults.length === 0) &&
          driverDetailsData &&
          driverDetailsData.length > 0
        ) {
          sessionResults = generateFallbackResults(driverDetailsData);
          setRaceResults(sessionResults);
        }
        const driverColorMap = (driverDetailsData || []).reduce(
          (acc, driver) => ({
            ...acc,
            [driver.name_acronym]: driver.team_colour,
          }),
          {},
        );
        setDriversColor(driverColorMap);

        const { startTime: sStartTime, endTime: sEndTime } =
          getPositionTimeBounds(positionData, sprintSession);
        setStartTime(sStartTime);
        setEndTime(sEndTime);

        let filteredStartingGrid = [];
        if (sessionResults && sessionResults.length > 0) {
          filteredStartingGrid = sessionResults
            .map((r) => ({
              driver_number: parseInt(r.number || r.Driver?.number, 10),
              driver_acronym: r.Driver?.code || r.Driver?.driverId,
              position:
                r.grid && String(r.grid).includes("PL")
                  ? "PL"
                  : parseInt(r.grid || r.position || 0, 10),
              date: sStartTime,
            }))
            .filter((r) => r.position === "PL" || r.position > 0);
        } else if (positionData && positionData.length > 0) {
          const earliestDateTime = positionData[0]?.date;
          filteredStartingGrid = positionData.filter(
            (item) => item.date === earliestDateTime,
          );
        }

        setStartingGrid(filteredStartingGrid);
        setPos(positionData);
        setDrivers(driversData);
        fetchOpenF1FullSessionData("/laps", sessionKey)
          .then((lapsData) => {
            setLaps(
              (lapsData || []).map((lap) => ({
                ...lap,
                driver_acronym: driverDetailsMap[lap.driver_number],
              })),
            );
          })
          .catch(() => {});
        setIsSessionLive(
          !sprintSession.date_end ||
            new Date() < new Date(sprintSession.date_end),
        );

        localTrackPromise.then((localTrack) => {
          if (!localTrack || localTrack.length === 0) {
            fetchTrackReferenceData(sessionKey, circuitId)
              .then((refData) => {
                if (refData && refData.length > 0) setTrackReferenceData(refData);
              })
              .catch((err) => {
                console.warn(
                  "[RacePage] Failed to fetch track reference data:",
                  err,
                );
              });
          }
        });
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [year, location, selectedSession, raceName]);

  // Live Polling for Race Control
  useEffect(() => {
    let intervalId;
    if (isSessionLive && selectedSessionKey) {
      intervalId = setInterval(async () => {
        try {
          const data = await fetchRaceControl(selectedSessionKey);
          if (data && data.length > 0) setRaceControlMessages(data);
        } catch (error) {
          console.error("Error polling race control:", error);
        }
      }, 60000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isSessionLive, selectedSessionKey]);

  const handleDriverSelectionClick = (index) => {
    if (!raceResults || !raceResults[index]) return;

    if (activeButtonIndex === index) {
      setLocData([]);
      setDriverSelected(false);
      setActiveButtonIndex(null);
      setDriverCode("");
    } else {
      setLocData([]);
      setDriverSelected(true);
      setDriverCode(raceResults[index].Driver.code);
      setDriverNumber(raceResults[index].number);
      setActiveButtonIndex(index);
      setIsPaused(false);

      (async () => {
        try {
          const currentCircuitId =
            location && locationMaps[location.toLowerCase()];
          if (currentCircuitId) {
            // Legacy map loading removed
          }

          const sessionsData = await fetchWithPersistentCache(
            `${buildOpenF1Url("/sessions")}?meeting_key=${meetingKey}`,
          );
          if (!Array.isArray(sessionsData))
            throw new Error("Sessions data is not an array");
          const raceSession = sessionsData.find(
            (session) => session.session_name === "Race",
          );
          if (!raceSession) throw new Error("Race session not found");
          const sessionKey = raceSession.session_key;

          const positionData = await fetchWithPersistentCache(
            `${buildOpenF1Url("/position")}?session_key=${sessionKey}`,
          ).catch(() => []);
          const locationData = await fetchLocationData(
            sessionKey,
            raceResults[index].number,
            startTime,
            endTime,
            1500,
          );
          setLocData(locationData);
        } catch (error) {
          console.error("Error fetching location data:", error);
        }
      })();
    }
  };

  const handleUnitToggle = () => {
    setSpeedUnit((prev) => (prev === "kph" ? "mph" : "kph"));
  };

  const { q1Results, q2Results, q3Results } = React.useMemo(
    () => organizeQualifyingResults(raceResults),
    [raceResults],
  );

  const circuitIdCanonical = location && locationMaps[location.toLowerCase()];
  const hasMap = !!circuitIdCanonical;
  const hasTrackData = trackReferenceData && trackReferenceData.length > 10;
  const driverSelectedShowTrack = driverSelected && (hasTrackData || hasMap);

  const driverButtons = (layoutSmall) => (
    <ul className="flex flex-col p-2 sm:p-2 pt-8 sm:pt-8 mt-2">
      {fullRaceResults.map((result, index) => (
        <button
          key={index}
          className="block w-full mb-0 relative transition-all"
          onClick={() => {
            handleDriverSelectionClick(index);
            setDriverDrawerOpen(false);
          }}
        >
          <DriverCard
            hasHover
            isActive={activeButtonIndex === index}
            index={index}
            driver={result.Driver}
            constructorId={result.Constructor?.constructorId}
            stint={drivers}
            driverColor={driversColor[result.Driver?.code] || driversColor[driverCode]}
            startPosition={parseInt(result.grid, 10) || 0}
            endPosition={parseInt(result.position, 10) || 0}
            year={parseInt(year)}
            time={
              result.Time?.time ||
              (/did not start/i.test(result.status) ? "DNS" : result.status)
            }
            fastestLap={result.FastestLap}
            layoutSmall={layoutSmall && index > 2}
            isRace={true}
            speedUnit={speedUnit}
          />
        </button>
      ))}
    </ul>
  );

  const selectedDriverAcronym = driverSelected
    ? driversDetails[driverNumber]
    : null;

  const statsTabs = React.useMemo(
    () =>
      [
        selectedSession === "Race" && {
          id: "position",
          label: "Position",
          content: (
            <PositionCharts
              laps={laps}
              pos={pos}
              startGrid={startingGrid}
              driversDetails={driversDetails}
              driversColor={driversColor}
              raceResults={fullRaceResults}
              driverCode={selectedDriverAcronym}
            />
          ),
        },
        {
          id: "laps",
          label: "Lap Chart",
          content: (
            <LapChart
              laps={laps}
              setLaps={() => setLaps}
              startGrid={startingGrid}
              driversDetails={driversDetails}
              driversColor={driversColor}
              raceResults={fullRaceResults}
              className="lap-chart"
              driverCode={selectedDriverAcronym}
            />
          ),
        },
        {
          id: "tires",
          label: "Tire Strategy",
          content: (
            <TireStrategy
              drivers={drivers}
              raceResults={fullRaceResults}
              startGrid={startingGrid}
              driverCode={selectedDriverAcronym}
              driverColor={driversColor[driverCode]}
            />
          ),
        },
        !driverSelected &&
          (selectedSession === "Race" || selectedSession === "Sprint") && {
            id: "fastest",
            label: "Fastest Laps",
            content: (
              <FastestLaps raceResults={fullRaceResults} drivers={drivers} />
            ),
          },
        (selectedSession === "Race" || selectedSession === "Sprint") && {
          id: "pitstops",
          label: "Pit Stops",
          content: (
            <PitStopTimes
              sessionKey={selectedSessionKey}
              raceResults={fullRaceResults}
              startGrid={startingGrid}
              driversDetails={driversDetails}
              driversColor={driversColor}
              driverCode={selectedDriverAcronym}
              showTitle={false}
            />
          ),
        },
        {
          id: "weather",
          label: "Weather",
          content: (
            <WeatherDetails
              sessionKey={selectedSessionKey}
              speedUnit={speedUnit}
            />
          ),
        },
        (selectedSession === "Race" || selectedSession === "Sprint") && {
          id: "penalties",
          label: "Penalties",
          content: (
            <PenaltiesTrackLimits
              messages={raceControlMessages}
              driversColor={driversColor}
              driversDetails={driversDetails}
            />
          ),
        },
      ].filter(Boolean),
    [
      selectedSession,
      laps,
      pos,
      startingGrid,
      driversDetails,
      driversColor,
      fullRaceResults,
      selectedDriverAcronym,
      driverSelected,
      driverCode,
      selectedSessionKey,
      raceControlMessages,
    ],
  );

  const sessionTabs = [
    hasRaceSession && { id: "Race", label: "Race" },
    hasQualifyingSession && { id: "Qualifying", label: "Qualifying" },
    hasSprintSession && { id: "Sprint", label: "Sprint" },
  ].filter(Boolean);

  return (
    <div className="race-page">
      <Drawer
        isOpen={driverDrawerOpen}
        onClose={() => setDriverDrawerOpen(false)}
      >
        <div className="w-full tracking-xs text-center text-neutral-300 py-24 leading-none">
          Select driver from the leaderboard to activate race mode
        </div>
        {driverButtons(true)}
      </Drawer>

      {/* RACE HEADER BAR */}
      <header className="race-header">
        <div className="race-header__card">
          <div className="race-header__identity">
            <span className="race-header__accent" aria-hidden="true" />
            <div className="race-header__titles">
              <div className="race-header__meta">
                <span className="race-header__season">{year} Season</span>
                <span className="race-header__session-tag">{selectedSession}</span>
              </div>
              <h1 className="race-header__title">{raceName}</h1>
            </div>
          </div>

          <div className="race-header__actions">
            {sessionTabs.length > 0 && (
              <nav className="race-session-nav" aria-label="Session selector">
                {sessionTabs.map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    className={classNames("race-session-btn", {
                      "race-session-btn--active": selectedSession === session.id,
                    })}
                    onClick={() => setSelectedSession(session.id)}
                  >
                    {session.label}
                  </button>
                ))}
              </nav>
            )}

            {(selectedSession === "Race" || selectedSession === "Sprint") && (
              <button
                id="race-mobile-driver-list"
                type="button"
                aria-label="Open driver leaderboard"
                className="sm:hidden w-[3.6rem] h-[3.6rem] rounded-[0.9rem] bg-white/5 border border-white/10 text-white hover:bg-brand-blue-500 flex items-center justify-center transition-all shrink-0"
                onClick={() => setDriverDrawerOpen(true)}
              >
                <FontAwesomeIcon icon="user" className="text-sm" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* PRIMARY 3D TRACK STAGE (Race / Sprint) */}
      {(selectedSession === "Race" || selectedSession === "Sprint") && (
        <section className="race-stage" aria-label="Race telemetry viewer">
          <div className="race-stage__grid">
            {/* SIDEBAR LEADERBOARD */}
            <aside className="race-stage__sidebar">
              <div className="race-leaderboard-glass">
                <div className="race-leaderboard-glass__header">
                  <span>
                    {selectedSession === "Race"
                      ? "Race Results"
                      : "Sprint Results"}
                  </span>
                  {fullRaceResults.length > 0 && (
                    <span className="race-leaderboard-glass__count">
                      {fullRaceResults.length} Drivers
                    </span>
                  )}
                </div>
                <div className="race-leaderboard-glass__list custom-scrollbar">
                  {driverButtons(true)}
                </div>
              </div>
            </aside>

            {/* TRACK CANVAS + DOCKED HUD */}
            <div className="race-stage__main">
              <div className="race-stage__canvas-wrap">
                {/* Top Telemetry Prompts */}
                <div className="absolute top-[1.6rem] inset-x-0 flex flex-col items-center z-[20] pointer-events-none px-4">
                  {apiRestricted ? (
                    <div className="bg-red-950/85 border border-red-500/40 backdrop-blur-md text-white text-center py-3 px-6 rounded-[1.2rem] pointer-events-auto text-sm shadow-xl max-w-xl">
                      Live F1 session in progress. Telemetry data is restricted
                      globally by OpenF1 until the session ends.
                    </div>
                  ) : !driverSelected ? (
                    <div className="text-center px-6 py-2 rounded-full bg-black/55 border border-white/10 font-display text-xs sm:text-sm tracking-wider uppercase text-white/90 backdrop-blur-md max-sm:hidden shadow-lg pointer-events-auto">
                      <span className="text-brand-blue-400 mr-2 animate-pulse">
                        ●
                      </span>
                      Select a driver to activate telemetry
                    </div>
                  ) : null}
                </div>

                {hasTrackData ? (
                  <ThreeCanvas
                    className="race-page__track-view__display__canvas w-full h-full"
                    trackReferenceData={trackReferenceData}
                    circuitId={circuitIdCanonical}
                    locData={locData}
                    driverSelected={driverSelected}
                    constructorId={
                      selectedDriverRaceData?.Constructor?.constructorId || ""
                    }
                    driverCode={driverCode}
                    driverColor={driversColor[driverCode]}
                    isPaused={isPaused}
                    haloView={haloView}
                    topFollowView={topFollowView}
                    speedFactor={speedFactor}
                    year={year}
                    speedUnit={speedUnit}
                    onSpeedUnitChange={setSpeedUnit}
                    onPausedChange={setIsPaused}
                    onSpeedFactorChange={setSpeedFactor}
                    onCameraViewChange={(view) => {
                      setHaloView(view === "halo");
                      setTopFollowView(view === "top");
                    }}
                    hudContainer={hudSlot}
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col gap-3 items-center justify-center bg-[#06070b]">
                    {trackLoadError ? (
                      <>
                        <div className="text-red-500 font-display font-bold tracking-widest uppercase">
                          TRACK UNAVAILABLE
                        </div>
                        <div className="text-white/50 font-display text-sm">
                          OpenF1 API Rate Limited (429)
                        </div>
                      </>
                    ) : (
                      <div className="text-white/50 font-display text-sm tracking-widest uppercase">
                        Loading track data...
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* HUD SLOT */}
              <div className="w-full shrink-0 flex justify-center">
                <div
                  ref={setHudSlot}
                  className="race-hud-slot w-full flex justify-center"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LOWER ANALYTICS SECTION */}
      <div className="race-analytics">
        {selectedSession === "Race" && (
          <CircuitDetails
            circuitId={location && locationMaps[location.toLowerCase()]}
          />
        )}

        {selectedSession === "Qualifying" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[q1Results, q2Results, q3Results].map((res, i) => (
              <div key={i} className="race-glass-card p-6 sm:p-8">
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
                  <h3 className="font-display text-xl font-bold uppercase tracking-wider text-white">
                    Q{i + 1}
                  </h3>
                  <span className="text-xs uppercase tracking-widest text-white/40">
                    {res.length} Drivers
                  </span>
                </div>
                <ul className="w-full flex flex-col gap-1">
                  {res.map((r, idx) => (
                    <DriverCard
                      key={idx}
                      hasHover={false}
                      isActive={activeButtonIndex === idx}
                      index={idx}
                      driver={r.Driver}
                      stint={drivers}
                      driverColor={driversColor[r.Driver.code]}
                      startPosition={parseInt(r.grid, 10)}
                      endPosition={parseInt(r.position, 10)}
                      year={parseInt(year)}
                      time={r[`Q${i + 1}`]}
                      fastestLap={r.FastestLap}
                      layoutSmall={false}
                      mobileSmall={false}
                      isRace={false}
                      speedUnit={speedUnit}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div
          className={classNames(
            (selectedSession === "Race" || selectedSession === "Sprint") && driverSelected
              ? "race-analytics__grid"
              : "w-full",
          )}
        >
          {(selectedSession === "Race" || selectedSession === "Sprint") && driverSelected && (
            <div className="race-analytics__left">
              <SelectedDriverStats
                selectedDriverData={selectedDriverData}
                selectedDriverRaceData={selectedDriverRaceData}
                year={year}
                circuitId={circuitIdCanonical}
                speedUnit={speedUnit}
                onToggleUnit={handleUnitToggle}
              />
            </div>
          )}

          <div className="race-analytics__right">
            <Tabs tabs={statsTabs} />
            {(selectedSession === "Race" || selectedSession === "Sprint") && (
              <RaceControl
                messages={raceControlMessages}
                isLive={isSessionLive}
              />
            )}
          </div>
        </div>

        {(selectedSession === "Race" || selectedSession === "Sprint") && (
          <div className="w-full">
            {showStartingGrid ? (
              <StartingGrid
                mode="grid"
                layout="wide"
                className="w-full transition-all"
                raceResults={fullRaceResults}
                startingGrid={startingGrid}
                year={year}
                driverCode={driverCode}
                driverNumber={driverNumber}
                driversDetails={driversDetails}
                driversColor={driversColor}
                driverTeamMap={driverTeamMap}
                headerAction={
                  <div className="race-segment-control !p-[0.3rem]">
                    <button
                      type="button"
                      className={classNames("race-segment-control__btn !py-[0.6rem] !px-[1.2rem]", {
                        "race-segment-control__btn--active": showStartingGrid,
                      })}
                      onClick={() => setShowStartingGrid(true)}
                    >
                      Starting Grid
                    </button>
                    <button
                      type="button"
                      className={classNames("race-segment-control__btn !py-[0.6rem] !px-[1.2rem]", {
                        "race-segment-control__btn--active": !showStartingGrid,
                      })}
                      onClick={() => setShowStartingGrid(false)}
                    >
                      Race Results
                    </button>
                  </div>
                }
              />
            ) : (
              <>
                <StartingGrid
                  mode="results"
                  layout="wide"
                  className="hidden md:block w-full transition-all"
                  raceResults={fullRaceResults}
                  startingGrid={startingGrid}
                  year={year}
                  driverCode={driverCode}
                  driverNumber={driverNumber}
                  driversDetails={driversDetails}
                  driversColor={driversColor}
                  driverTeamMap={driverTeamMap}
                  headerAction={
                    <div className="race-segment-control !p-[0.3rem]">
                      <button
                        type="button"
                        className={classNames("race-segment-control__btn !py-[0.6rem] !px-[1.2rem]", {
                          "race-segment-control__btn--active": showStartingGrid,
                        })}
                        onClick={() => setShowStartingGrid(true)}
                      >
                        Starting Grid
                      </button>
                      <button
                        type="button"
                        className={classNames("race-segment-control__btn !py-[0.6rem] !px-[1.2rem]", {
                          "race-segment-control__btn--active": !showStartingGrid,
                        })}
                        onClick={() => setShowStartingGrid(false)}
                      >
                        Race Results
                      </button>
                    </div>
                  }
                />
                <div className="md:hidden race-glass-card w-full h-fit overflow-hidden p-2">
                  <div className="race-segment-control mb-2">
                    <button
                      type="button"
                      className={classNames("race-segment-control__btn", {
                        "race-segment-control__btn--active": showStartingGrid,
                      })}
                      onClick={() => setShowStartingGrid(true)}
                    >
                      Starting Grid
                    </button>
                    <button
                      type="button"
                      className={classNames("race-segment-control__btn", {
                        "race-segment-control__btn--active": !showStartingGrid,
                      })}
                      onClick={() => setShowStartingGrid(false)}
                    >
                      Race Results
                    </button>
                  </div>
                  {driverButtons(false)}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
