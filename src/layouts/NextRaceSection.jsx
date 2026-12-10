import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import "./NextRaceSection.css";
import { useFitToScreen } from "../utils/useFitToScreen";

// 2027 season: pre-season testing and all 24 races (countDownDate is UTC)
const RACES_DATA = [
  {
    isTesting: true,
    raceName: "Pre-Season Testing - Day 1",
    circuitName: "Bahrain International Circuit",
    date: "2027-02-24",
    localTime: "10:00 - 19:00",
    day: 1,
    city: "Manama, BH", // used for the weather lookup
    displayCity: "Sakhir, BH", // shown on screen
    country: "Bahrain",
    countDownDate: "2027-02-24T07:00:00Z",
    endDate: "2027-02-24T16:00:00Z",
    flag: "bh.webp",
  },
  {
    isTesting: true,
    raceName: "Pre-Season Testing - Day 2",
    circuitName: "Bahrain International Circuit",
    date: "2027-02-25",
    localTime: "10:00 - 19:00",
    day: 2,
    city: "Manama, BH", // used for the weather lookup
    displayCity: "Sakhir, BH", // shown on screen
    country: "Bahrain",
    countDownDate: "2027-02-25T07:00:00Z",
    endDate: "2027-02-25T16:00:00Z",
    flag: "bh.webp",
  },
  {
    isTesting: true,
    raceName: "Pre-Season Testing - Day 3",
    circuitName: "Bahrain International Circuit",
    date: "2027-02-26",
    localTime: "10:00 - 19:00",
    day: 3,
    city: "Manama, BH", // used for the weather lookup
    displayCity: "Sakhir, BH", // shown on screen
    country: "Bahrain",
    countDownDate: "2027-02-26T07:00:00Z",
    endDate: "2027-02-26T16:00:00Z",
    flag: "bh.webp",
  },
  {
    isTesting: true,
    raceName: "Pre-Season Testing - Day 4",
    circuitName: "Bahrain International Circuit",
    date: "2027-02-27",
    localTime: "10:00 - 19:00",
    day: 4,
    city: "Manama, BH", // used for the weather lookup
    displayCity: "Sakhir, BH", // shown on screen
    country: "Bahrain",
    countDownDate: "2027-02-27T07:00:00Z",
    endDate: "2027-02-27T16:00:00Z",
    flag: "bh.webp",
  },
  {
    round: 1,
    raceName: "Bahrain Grand Prix",
    circuitName: "Bahrain International Circuit",
    date: "2027-03-14",
    localTime: "18:00",
    laps: 57,
    city: "Manama, BH", // used for the weather lookup
    displayCity: "Sakhir, BH", // shown on screen
    country: "Bahrain",
    countDownDate: "2027-03-14T15:00:00Z",
    flag: "bh.webp",
    direction: "cw",
  },
  {
    round: 2,
    raceName: "Saudi Arabian Grand Prix",
    circuitName: "Jeddah Corniche Circuit",
    date: "2027-03-21",
    localTime: "21:00",
    laps: 50,
    city: "Jeddah, SA",
    country: "Saudi Arabia",
    countDownDate: "2027-03-21T18:00:00Z",
    flag: "sa.webp",
    direction: "ccw",
  },
  {
    round: 3,
    raceName: "Australian Grand Prix",
    circuitName: "Albert Park Grand Prix Circuit",
    date: "2027-04-04",
    localTime: "15:00",
    laps: 58,
    city: "Melbourne, AU",
    country: "Australia",
    countDownDate: "2027-04-04T05:00:00Z",
    flag: "au.webp",
    direction: "cw",
  },
  {
    round: 4,
    raceName: "Japanese Grand Prix",
    circuitName: "Suzuka Circuit",
    date: "2027-04-11",
    localTime: "15:00",
    laps: 53,
    city: "Suzuka, JP",
    country: "Japan",
    countDownDate: "2027-04-11T06:00:00Z",
    flag: "jp.webp",
    direction: "cw",
  },
  {
    round: 5,
    raceName: "Chinese Grand Prix",
    circuitName: "Shanghai International Circuit",
    date: "2027-04-18",
    localTime: "15:00",
    laps: 56,
    city: "Shanghai, CN",
    country: "China",
    countDownDate: "2027-04-18T07:00:00Z",
    flag: "cn.webp",
    direction: "cw",
  },
  {
    round: 6,
    raceName: "Miami Grand Prix",
    circuitName: "Miami International Autodrome",
    date: "2027-05-02",
    localTime: "16:00",
    laps: 57,
    city: "Miami, US",
    country: "USA",
    countDownDate: "2027-05-02T20:00:00Z",
    flag: "us.webp",
    direction: "ccw",
  },
  {
    round: 7,
    raceName: "Canadian Grand Prix",
    circuitName: "Circuit Gilles Villeneuve",
    date: "2027-05-23",
    localTime: "15:00",
    laps: 70,
    city: "Montreal, CA",
    country: "Canada",
    countDownDate: "2027-05-23T19:00:00Z",
    flag: "ca.webp",
    direction: "cw",
  },
  {
    round: 8,
    raceName: "Monaco Grand Prix",
    circuitName: "Circuit de Monaco",
    date: "2027-06-06",
    localTime: "15:00",
    laps: 78,
    city: "Monte Carlo, MC",
    country: "Monaco",
    countDownDate: "2027-06-06T13:00:00Z",
    flag: "mc.webp",
    direction: "cw",
  },
  {
    round: 9,
    raceName: "Portuguese Grand Prix",
    circuitName: "Algarve International Circuit",
    date: "2027-06-20",
    localTime: "15:00",
    laps: 66,
    city: "Portimao, PT",
    country: "Portugal",
    countDownDate: "2027-06-20T14:00:00Z",
    flag: "pt.webp",
    direction: "cw",
  },
  {
    round: 10,
    raceName: "British Grand Prix",
    circuitName: "Silverstone Circuit",
    date: "2027-07-04",
    localTime: "15:00",
    laps: 52,
    city: "Silverstone, GB",
    country: "United Kingdom",
    countDownDate: "2027-07-04T14:00:00Z",
    flag: "gb.webp",
    direction: "cw",
  },
  {
    round: 11,
    raceName: "Austrian Grand Prix",
    circuitName: "Red Bull Ring",
    date: "2027-07-11",
    localTime: "15:00",
    laps: 71,
    city: "Spielberg, AT",
    country: "Austria",
    countDownDate: "2027-07-11T13:00:00Z",
    flag: "at.webp",
    direction: "cw",
  },
  {
    round: 12,
    raceName: "Belgian Grand Prix",
    circuitName: "Circuit de Spa-Francorchamps",
    date: "2027-07-25",
    localTime: "15:00",
    laps: 44,
    city: "Stavelot, BE",
    country: "Belgium",
    countDownDate: "2027-07-25T13:00:00Z",
    flag: "be.webp",
    direction: "cw",
  },
  {
    round: 13,
    raceName: "Hungarian Grand Prix",
    circuitName: "Hungaroring",
    date: "2027-08-01",
    localTime: "15:00",
    laps: 70,
    city: "Mogyoród, HU",
    country: "Hungary",
    countDownDate: "2027-08-01T13:00:00Z",
    flag: "hu.webp",
    direction: "cw",
  },
  {
    round: 14,
    raceName: "Italian Grand Prix",
    circuitName: "Autodromo Nazionale di Monza",
    date: "2027-09-05",
    localTime: "15:00",
    laps: 53,
    city: "Monza, IT",
    country: "Italy",
    countDownDate: "2027-09-05T13:00:00Z",
    flag: "it.webp",
    direction: "cw",
  },
  {
    round: 15,
    raceName: "Spanish Grand Prix",
    circuitName: "Madring Circuit",
    date: "2027-09-12",
    localTime: "15:00",
    laps: 57,
    city: "Madrid, ES",
    country: "Spain",
    countDownDate: "2027-09-12T13:00:00Z",
    flag: "es.webp",
    direction: "cw",
  },
  {
    round: 16,
    raceName: "Azerbaijan Grand Prix",
    circuitName: "Baku City Circuit",
    date: "2027-09-26",
    localTime: "15:00",
    laps: 51,
    city: "Baku, AZ",
    country: "Azerbaijan",
    countDownDate: "2027-09-26T11:00:00Z",
    flag: "az.webp",
    direction: "ccw",
  },
  {
    round: 17,
    raceName: "Turkish Grand Prix",
    circuitName: "Istanbul Park Circuit",
    date: "2027-10-03",
    localTime: "15:00",
    laps: 58,
    city: "Istanbul, TR",
    country: "Turkey",
    countDownDate: "2027-10-03T12:00:00Z",
    flag: "tr.webp",
    direction: "ccw",
  },
  {
    round: 18,
    raceName: "Singapore Grand Prix",
    circuitName: "Marina Bay Street Circuit",
    date: "2027-10-10",
    localTime: "20:00",
    laps: 62,
    city: "Singapore, SG",
    country: "Singapore",
    countDownDate: "2027-10-10T12:00:00Z",
    flag: "sg.webp",
    direction: "ccw",
  },
  {
    round: 19,
    raceName: "United States Grand Prix",
    circuitName: "Circuit of the Americas",
    date: "2027-10-24",
    localTime: "15:00",
    laps: 56,
    city: "Austin, US",
    country: "USA",
    countDownDate: "2027-10-24T20:00:00Z",
    flag: "us.webp",
    direction: "ccw",
  },
  {
    round: 20,
    raceName: "Mexico City Grand Prix",
    circuitName: "Autódromo Hermanos Rodríguez",
    date: "2027-10-31",
    localTime: "14:00",
    laps: 71,
    city: "Mexico City, MX",
    country: "Mexico",
    countDownDate: "2027-10-31T20:00:00Z",
    flag: "mx.webp",
    direction: "cw",
  },
  {
    round: 21,
    raceName: "Brazilian Grand Prix",
    circuitName: "Autódromo José Carlos Pace",
    date: "2027-11-07",
    localTime: "14:00",
    laps: 71,
    city: "Sao Paulo, BR",
    country: "Brazil",
    countDownDate: "2027-11-07T17:00:00Z",
    flag: "br.webp",
    direction: "ccw",
  },
  {
    round: 22,
    raceName: "Las Vegas Grand Prix",
    circuitName: "Las Vegas Strip Street Circuit",
    date: "2027-11-20",
    localTime: "20:00",
    laps: 50,
    city: "Las Vegas, US",
    country: "USA",
    countDownDate: "2027-11-21T04:00:00Z",
    flag: "us.webp",
    direction: "ccw",
  },
  {
    round: 23,
    raceName: "Qatar Grand Prix",
    circuitName: "Lusail International Circuit",
    date: "2027-12-05",
    localTime: "19:00",
    laps: 57,
    city: "Lusail, QA",
    country: "Qatar",
    countDownDate: "2027-12-05T16:00:00Z",
    flag: "qa.webp",
    direction: "cw",
  },
  {
    round: 24,
    raceName: "Abu Dhabi Grand Prix",
    circuitName: "Yas Marina Circuit",
    date: "2027-12-12",
    localTime: "17:00",
    laps: 58,
    city: "Abu Dhabi, AE",
    country: "UAE",
    countDownDate: "2027-12-12T13:00:00Z",
    flag: "ae.webp",
    direction: "ccw",
  },
];

// A race lasts about 2 hours; each testing day ends at its endDate
const getEndTime = (race) =>
  race.endDate
    ? new Date(race.endDate).getTime()
    : new Date(race.countDownDate).getTime() + 2 * 60 * 60 * 1000;

const NextRaceSection = () => {
  const sectionRef = useRef(null);
  const boxRef = useRef(null);
  useFitToScreen(sectionRef, boxRef);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0 });
  const [raceStatus, setRaceStatus] = useState("upcoming");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [showTrackTime, setShowTrackTime] = useState(true);

  // Translation helper (dummy since i18n is not configured)
  const t = (key, defaultValue) => defaultValue;

  // Find the next upcoming race
  const nowTime = new Date().getTime();
  // The list is in date order: take the first event that hasn't finished
  const currentRaceData =
    RACES_DATA.find((race) => getEndTime(race) > nowTime) ||
    RACES_DATA[RACES_DATA.length - 1];

  const countDownDate = new Date(currentRaceData.countDownDate).getTime();
  const endTime = getEndTime(currentRaceData);

  useEffect(() => {
    // Countdown Timer Logic
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const difference = countDownDate - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
        );
        const minutes = Math.floor(
          (difference % (1000 * 60 * 60)) / (1000 * 60),
        );
        setCountdown({ days, hours, minutes });
        setRaceStatus("upcoming");
      } else if (now < endTime) {
        setCountdown({ days: 0, hours: 0, minutes: 0 });
        setRaceStatus("running");
      } else {
        setCountdown({ days: 0, hours: 0, minutes: 0 });
        setRaceStatus("ended");
        clearInterval(timer);
      }
    }, 1000);

    // Weather Fetching Logic
    const fetchWeather = async () => {
      setLoadingWeather(true);
      try {
        const baseUrl = `https://weather-bar.matthew-delong73.workers.dev/?city=${encodeURIComponent(currentRaceData.city)}&lang=en`;

        const [currentResponse, forecastResponse] = await Promise.all([
          fetch(baseUrl),
          fetch(`${baseUrl}&forecast=daily`),
        ]);

        if (currentResponse.ok) {
          const data = await currentResponse.json();
          setWeather({
            temp: Math.round(data.main.temp),
            condition: data.weather[0].main,
            description: data.weather[0].description,
            icon: data.weather[0].icon,
            location: (
              currentRaceData.displayCity || currentRaceData.city
            ).split(",")[0],
          });
        }

        if (forecastResponse.ok) {
          const forecastData = await forecastResponse.json();
          if (forecastData.daily && forecastData.daily.length > 1) {
            setForecast(
              forecastData.daily.slice(0, 3).map((day) => ({
                dt: day.dt,
                tempMax: Math.round(day.temp.max),
                tempMin: Math.round(day.temp.min),
                condition: day.weather[0].main,
                description: day.weather[0].description,
                icon: day.weather[0].icon,
                pop: Math.round((day.pop ?? 0) * 100),
              })),
            );
          }
        }
      } catch (error) {
        console.error("Weather fetch error:", error);
      } finally {
        setLoadingWeather(false);
      }
    };

    fetchWeather();
    return () => clearInterval(timer);
  }, [currentRaceData, countDownDate, endTime]);

  return (
    <section
      ref={sectionRef}
      className="min-h-screen snap-start flex flex-col items-center justify-center px-4 md:px-16 max-md:bg-neutral-950 relative pt-[100px] pb-2 md:pt-[calc(var(--header-h,11rem)+1rem)] md:pb-16 lg:pb-2 overflow-hidden border-t border-neutral-900"
    >
      {/* Framed box with background image (matches Features sections) */}
      <div
        ref={boxRef}
        className="next-race-box relative isolate w-full max-w-[1360px] mx-auto rounded-[2.5rem] border border-white/10 bg-white/[0.02] shadow-[0_0_60px_rgba(0,0,0,0.8)] px-4 py-10 md:px-12 md:py-14"
      >
        <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden rounded-[2.5rem]">
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-neutral-950/60 via-transparent to-neutral-950/30" />
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-neutral-950/40 via-transparent to-neutral-950/40" />
          <img
            src="/images/next-race.png"
            alt=""
            className="w-full h-full object-fill object-center opacity-75"
          />
        </div>

        <div className="max-w-5xl w-full mx-auto z-10">
          <motion.div
            className="f1-next-race bg-black/40 backdrop-blur-md border border-white/10 rounded-[2.4rem] shadow-[0_0_40px_rgba(255,255,255,0.05)] px-2 py-4 sm:px-4 sm:py-8 sm:p-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="next-race-header text-center py-4 mb-4 md:py-10 md:mb-8">
              <h2 className="heading-2 uppercase">
                <i className="bi bi-calendar-event me-2 text-2xl relative -top-1"></i>{" "}
                {currentRaceData.isTesting ? "Next Event" : "Next Race"}
              </h2>
            </div>

            <div className="next-race-content flex flex-col items-center text-center pt-6 pb-10">
              {/* Left column: race info (single column on mobile) */}
              <div className="next-race-info contents lg:flex lg:flex-col lg:items-center">
                {/* Flag at the top center */}
                <div className="race-flag mb-2 md:mb-6">
                  <img
                    src={`/images/flags/${currentRaceData.flag}`}
                    alt={currentRaceData.country}
                    className="country-flag mx-auto"
                  />
                </div>

                <div className="race-details w-full">
                  <h4 className="mb-1 md:mb-2">{currentRaceData.raceName}</h4>
                  <p className="race-circuit mb-3 md:mb-6">
                    {currentRaceData.circuitName}
                  </p>

                  <div className="race-datetime flex flex-col items-center gap-4">
                    <div className="time-toggle mb-2">
                      <button
                        className={`time-toggle-btn ${showTrackTime ? "active" : ""}`}
                        onClick={() => setShowTrackTime(true)}
                      >
                        Track Time
                      </button>
                      <button
                        className={`time-toggle-btn ${!showTrackTime ? "active" : ""}`}
                        onClick={() => setShowTrackTime(false)}
                      >
                        Your Time
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-10">
                      <span className="race-date">
                        {showTrackTime
                          ? `${new Date(currentRaceData.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}, ${currentRaceData.localTime} Local`
                          : new Date(
                              currentRaceData.countDownDate,
                            ).toLocaleString("en-GB", {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: false,
                              timeZoneName: "short",
                            })}
                      </span>
                      <span className="hidden sm:inline opacity-30">•</span>
                      <span className="race-laps">
                        {currentRaceData.isTesting
                          ? `Day ${currentRaceData.day} of 4`
                          : `${currentRaceData.laps} Laps`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Countdown or race status */}
                <div className="race-countdown order-1 lg:order-none mt-4 md:mt-10 w-full flex justify-center">
                  {raceStatus === "upcoming" ? (
                    <div className="countdown-timer">
                      <div className="countdown-item">
                        <span className="countdown-value">
                          {String(countdown.days).padStart(2, "0")}
                        </span>
                        <span className="countdown-label">Days</span>
                      </div>
                      <div className="countdown-item">
                        <span className="countdown-value">
                          {String(countdown.hours).padStart(2, "0")}
                        </span>
                        <span className="countdown-label">Hours</span>
                      </div>
                      <div className="countdown-item">
                        <span className="countdown-value">
                          {String(countdown.minutes).padStart(2, "0")}
                        </span>
                        <span className="countdown-label">Mins</span>
                      </div>
                    </div>
                  ) : raceStatus === "running" ? (
                    <div className="race-status-container">
                      <div className="indicator-dot running"></div>
                      <span className="indicator-text">
                        {currentRaceData.isTesting
                          ? "Testing Under Way"
                          : t("f1.status.running", "Race Running")}
                      </span>
                    </div>
                  ) : (
                    <div className="race-status-container">
                      <div className="indicator-dot ended"></div>
                      <span className="indicator-text">
                        {t("f1.status.ended", "Race Ended")}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Weather Display Area */}
              <div className="race-weather max-w-xl mx-auto mt-4 md:mt-8">
                {loadingWeather ? (
                  <div className="weather-loading py-4">
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                    ></span>
                    Loading weather...
                  </div>
                ) : weather ? (
                  <>
                    <span className="weather-title">Current Conditions</span>
                    <div className="flex flex-col items-center gap-2 md:gap-4 py-2 md:py-4">
                      <div className="weather-display">
                        <img
                          src={`https://openweathermap.org/img/wn/${weather.icon}.png`}
                          alt={weather.condition}
                          className="weather-icon"
                        />
                        <span className="weather-temp">{weather.temp}°C</span>
                        <div className="weather-info-text">
                          <span className="weather-condition">
                            {weather.condition}
                          </span>
                          <span className="weather-location">
                            {weather.location}
                          </span>
                        </div>
                      </div>

                      {forecast.length > 0 && (
                        <div className="w-full mt-4">
                          <hr className="weather-divider mx-auto" />
                          <div className="weather-forecast justify-center mt-3 md:mt-6">
                            {forecast.map((day) => (
                              <div key={day.dt} className="forecast-day">
                                <span className="forecast-label">
                                  {new Date(day.dt * 1000).toLocaleDateString(
                                    "en-GB",
                                    { weekday: "short" },
                                  )}
                                </span>
                                <img
                                  src={`https://openweathermap.org/img/wn/${day.icon}.png`}
                                  alt={day.condition}
                                  className="forecast-icon"
                                />
                                <span className="forecast-temp">
                                  {day.tempMax}°
                                  <span className="forecast-temp-min">
                                    /{day.tempMin}°
                                  </span>
                                </span>
                                <span className="forecast-pop mt-2">
                                  {day.pop}% 💧
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="weather-error py-4">
                    Weather data unavailable
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default NextRaceSection;
