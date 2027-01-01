import React from "react";

// Race start times are the official FIA local start times (published 9 Dec 2026).
// User local time is calculated from the track's time zone and formatted in the
// visitor's browser time zone, handling daylight saving changes automatically.
const USER_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;

const getZoneParts = (utcMs, timeZone) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    ...(timeZone ? { timeZone } : {}),
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
};

const getOffsetMs = (utcMs, timeZone) => {
  const p = getZoneParts(utcMs, timeZone);
  const asUtc = Date.UTC(
    +p.year,
    +p.month - 1,
    +p.day,
    +p.hour,
    +p.minute,
    +p.second,
  );
  return asUtc - utcMs;
};

// Converts a local date + time in a given time zone into a UTC timestamp.
const localToUtcMs = (dateStr, timeStr, timeZone) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const first = guess - getOffsetMs(guess, timeZone);
  return guess - getOffsetMs(first, timeZone);
};

const getUserTime = (race) => {
  if (!race.raceTime || !race.timeZone) return null;
  try {
    const utcMs = localToUtcMs(race.date, race.raceTime, race.timeZone);
    const parts = new Intl.DateTimeFormat("en-GB", {
      ...(USER_ZONE ? { timeZone: USER_ZONE } : {}),
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    }).formatToParts(new Date(utcMs));
    const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
    const dayPeriod = get("dayPeriod");
    const timeStr = dayPeriod
      ? `${get("hour")}:${get("minute")} ${dayPeriod.toUpperCase()}`
      : `${get("hour")}:${get("minute")}`;
    const userDate = getZoneParts(utcMs, USER_ZONE);
    const userDay = Date.UTC(+userDate.year, +userDate.month - 1, +userDate.day);
    const [y, m, d] = race.date.split("-").map(Number);
    const dayShift = Math.round((userDay - Date.UTC(y, m - 1, d)) / 86400000);
    return {
      time: timeStr,
      zone: get("timeZoneName"),
      dayShift,
    };
  } catch {
    return null;
  }
};

const RaceCalendar2027 = ({ onRaceClick }) => {
  const RACES_DATA_2027 = [
    {
      round: "T",
      displayName: "Pre-Season Testing",
      date: "2027-02-27",
      dateRange: "24-27 Feb",
      circuitKey: "f1.circuits.bahrain",
      city: "Sakhir, BH",
      country: "Bahrain",
      flag: "bh.webp",
      isTesting: true,
    },
    {
      round: 1,
      displayName: "Bahrain Grand Prix",
      date: "2027-03-14",
      raceTime: "18:00",
      timeZone: "Asia/Bahrain",
      dateRange: "12-14 Mar",
      circuitKey: "f1.circuits.bahrain",
      city: "Sakhir, BH",
      country: "Bahrain",
      flag: "bh.webp",
      isSprint: true,
    },
    {
      round: 2,
      displayName: "Saudi Arabian Grand Prix",
      date: "2027-03-21",
      raceTime: "21:00",
      timeZone: "Asia/Riyadh",
      dateRange: "19-21 Mar",
      circuitKey: "f1.circuits.jeddah",
      city: "Jeddah, SA",
      country: "Saudi Arabia",
      flag: "sa.webp",
    },
    {
      round: 3,
      displayName: "Australian Grand Prix",
      date: "2027-04-04",
      raceTime: "15:00",
      timeZone: "Australia/Melbourne",
      dateRange: "2-4 Apr",
      circuitKey: "f1.circuits.albert_park",
      city: "Melbourne, AU",
      country: "Australia",
      flag: "au.webp",
      isSprint: true,
    },
    {
      round: 4,
      displayName: "Japanese Grand Prix",
      date: "2027-04-11",
      raceTime: "15:00",
      timeZone: "Asia/Tokyo",
      dateRange: "9-11 Apr",
      circuitKey: "f1.circuits.suzuka",
      city: "Suzuka, JP",
      country: "Japan",
      flag: "jp.webp",
      isSprint: true,
    },
    {
      round: 5,
      displayName: "Chinese Grand Prix",
      date: "2027-04-18",
      raceTime: "15:00",
      timeZone: "Asia/Shanghai",
      dateRange: "16-18 Apr",
      circuitKey: "f1.circuits.shanghai",
      city: "Shanghai, CN",
      country: "China",
      flag: "cn.webp",
    },
    {
      round: 6,
      displayName: "Miami Grand Prix",
      date: "2027-05-02",
      raceTime: "16:00",
      timeZone: "America/New_York",
      dateRange: "30 Apr-2 May",
      circuitKey: "f1.circuits.miami",
      city: "Miami, US",
      country: "USA",
      flag: "us.webp",
    },
    {
      round: 7,
      displayName: "Canadian Grand Prix",
      date: "2027-05-23",
      raceTime: "15:00",
      timeZone: "America/Toronto",
      dateRange: "21-23 May",
      city: "Montreal, CA",
      country: "Canada",
      flag: "ca.webp",
      isSprint: true,
    },
    {
      round: 8,
      displayName: "Monaco Grand Prix",
      date: "2027-06-06",
      raceTime: "15:00",
      timeZone: "Europe/Monaco",
      dateRange: "4-6 Jun",
      circuitKey: "f1.circuits.monte_carlo",
      city: "Monte Carlo, MC",
      country: "Monaco",
      flag: "mc.webp",
      isSprint: true,
    },
    {
      round: 9,
      displayName: "Portuguese Grand Prix",
      date: "2027-06-20",
      raceTime: "15:00",
      timeZone: "Europe/Lisbon",
      dateRange: "18-20 Jun",
      circuitKey: "f1.circuits.portimao",
      city: "Portimão, PT",
      country: "Portugal",
      flag: "pt.webp",
      isNew: true,
    },
    {
      round: 10,
      displayName: "British Grand Prix",
      date: "2027-07-04",
      raceTime: "15:00",
      timeZone: "Europe/London",
      dateRange: "2-4 Jul",
      circuitKey: "f1.circuits.silverstone",
      city: "Silverstone, GB",
      country: "United Kingdom",
      flag: "gb.webp",
      isSprint: true,
    },
    {
      round: 11,
      displayName: "Austrian Grand Prix",
      date: "2027-07-11",
      raceTime: "15:00",
      timeZone: "Europe/Vienna",
      dateRange: "9-11 Jul",
      circuitKey: "f1.circuits.red_bull_ring",
      city: "Spielberg, AT",
      country: "Austria",
      flag: "at.webp",
    },
    {
      round: 12,
      displayName: "Belgian Grand Prix",
      date: "2027-07-25",
      raceTime: "15:00",
      timeZone: "Europe/Brussels",
      dateRange: "23-25 Jul",
      circuitKey: "f1.circuits.spa",
      city: "Stavelot, BE",
      country: "Belgium",
      flag: "be.webp",
    },
    {
      round: 13,
      displayName: "Hungarian Grand Prix",
      date: "2027-08-01",
      raceTime: "15:00",
      timeZone: "Europe/Budapest",
      dateRange: "30 Jul-1 Aug",
      circuitKey: "f1.circuits.hungaroring",
      city: "Mogyoród, HU",
      country: "Hungary",
      flag: "hu.webp",
    },
    {
      round: 14,
      displayName: "Italian Grand Prix",
      date: "2027-09-05",
      raceTime: "15:00",
      timeZone: "Europe/Rome",
      dateRange: "3-5 Sep",
      circuitKey: "f1.circuits.monza",
      city: "Monza, IT",
      country: "Italy",
      flag: "it.webp",
      isSprint: true,
    },
    {
      round: 15,
      displayName: "Spanish Grand Prix (Madrid)",
      date: "2027-09-12",
      raceTime: "15:00",
      timeZone: "Europe/Madrid",
      dateRange: "10-12 Sep",
      circuitKey: "f1.circuits.madrid",
      city: "Madrid, ES",
      country: "Spain",
      flag: "es.webp",
    },
    {
      round: 16,
      displayName: "Azerbaijan Grand Prix",
      date: "2027-09-26",
      raceTime: "15:00",
      timeZone: "Asia/Baku",
      dateRange: "24-26 Sep",
      circuitKey: "f1.circuits.baku",
      city: "Baku, AZ",
      country: "Azerbaijan",
      flag: "az.webp",
    },
    {
      round: 17,
      displayName: "Turkish Grand Prix",
      date: "2027-10-03",
      raceTime: "15:00",
      timeZone: "Europe/Istanbul",
      dateRange: "1-3 Oct",
      circuitKey: "f1.circuits.istanbul",
      city: "Istanbul, TR",
      country: "Turkey",
      flag: "tr.webp",
      isNew: true,
    },
    {
      round: 18,
      displayName: "Singapore Grand Prix",
      date: "2027-10-10",
      raceTime: "20:00",
      timeZone: "Asia/Singapore",
      dateRange: "8-10 Oct",
      city: "Singapore, SG",
      country: "Singapore",
      flag: "sg.webp",
    },
    {
      round: 19,
      displayName: "United States Grand Prix",
      date: "2027-10-24",
      raceTime: "15:00",
      timeZone: "America/Chicago",
      dateRange: "22-24 Oct",
      circuitKey: "f1.circuits.cota",
      city: "Austin, US",
      country: "USA",
      flag: "us.webp",
    },
    {
      round: 20,
      displayName: "Mexico City Grand Prix",
      date: "2027-10-31",
      raceTime: "14:00",
      timeZone: "America/Mexico_City",
      dateRange: "29-31 Oct",
      circuitKey: "f1.circuits.hermanos_rodriguez",
      city: "Mexico City, MX",
      country: "Mexico",
      flag: "mx.webp",
    },
    {
      round: 21,
      displayName: "Brazilian Grand Prix",
      date: "2027-11-07",
      raceTime: "14:00",
      timeZone: "America/Sao_Paulo",
      dateRange: "5-7 Nov",
      circuitKey: "f1.circuits.interlagos",
      city: "São Paulo, BR",
      country: "Brazil",
      flag: "br.webp",
      isSprint: true,
    },
    {
      round: 22,
      displayName: "Las Vegas Grand Prix",
      date: "2027-11-20",
      raceTime: "20:00",
      timeZone: "America/Los_Angeles",
      dateRange: "18-20 Nov",
      circuitKey: "f1.circuits.vegas_strip",
      city: "Las Vegas, US",
      country: "USA",
      flag: "us.webp",
    },
    {
      round: 23,
      displayName: "Qatar Grand Prix",
      date: "2027-12-05",
      raceTime: "19:00",
      timeZone: "Asia/Qatar",
      dateRange: "3-5 Dec",
      circuitKey: "f1.circuits.losail",
      city: "Lusail, QA",
      country: "Qatar",
      flag: "qa.webp",
      isSprint: true,
    },
    {
      round: 24,
      displayName: "Abu Dhabi Grand Prix",
      date: "2027-12-12",
      raceTime: "17:00",
      timeZone: "Asia/Dubai",
      dateRange: "10-12 Dec",
      circuitKey: "f1.circuits.yas_marina",
      city: "Abu Dhabi, AE",
      country: "UAE",
      flag: "ae.webp",
      isSprint: true,
    },
  ];

  // Split into two columns: testing + R1-R12 on left, R13-R24 on right
  const midpoint = 13; // testing + 12 races
  const leftColumn = RACES_DATA_2027.slice(0, midpoint);
  const rightColumn = RACES_DATA_2027.slice(midpoint);

  const renderRaceRow = (race) => {
    const userTime = getUserTime(race);
    return (
      <div
        key={race.isTesting ? "testing" : race.round}
        onClick={() => {
          if (onRaceClick) {
            onRaceClick(race);
          }
        }}
        className={`group flex items-center rounded-lg py-4 px-6 border-l-[3px] cursor-pointer hover:bg-white/10 transition-colors duration-200 ${
          race.isTesting
            ? "bg-amber-500/10 border-amber-500/50"
            : "bg-white/5 border-transparent hover:border-white/20"
        }`}
      >
        <div className="w-[28px] flex-shrink-0 font-black text-[0.7rem] text-[#e10600]">
          <span>
            {race.isTesting ? (
              <span className="text-amber-400 text-[0.6rem]">TST</span>
            ) : (
              `R${race.round}`
            )}
          </span>
        </div>
        <div className="w-[26px] flex-shrink-0 flex items-center justify-center">
          <img
            src={`/images/flags/${race.flag}`}
            alt={race.country}
            className="w-[18px] rounded-[2px] shadow-[0_1px_3px_rgba(0,0,0,0.5)] border border-white/20"
          />
        </div>
        <div className="flex-1 pl-6 text-white min-w-0">
          <div className="font-bold text-[0.65rem] tracking-wide">
            <span className="whitespace-nowrap">
              {race.displayName.toUpperCase()}
            </span>
            {race.isSprint && (
              <span className="ml-4 font-black text-[0.55rem] text-purple-400 bg-purple-500/10 px-3 py-[1px] rounded-[3px] align-middle whitespace-nowrap">
                SPRINT
              </span>
            )}
            {race.isNew && (
              <span className="ml-4 font-black text-[0.55rem] text-blue-500 bg-blue-500/10 px-3 py-[1px] rounded-[3px] align-middle whitespace-nowrap">
                NEW
              </span>
            )}
          </div>
          {race.raceTime && (
            <div className="mt-2 flex items-center gap-6 font-semibold text-[0.58rem] tracking-wide text-neutral-500 whitespace-nowrap">
              <span>
                Track <span className="text-neutral-300">{race.raceTime}</span>
              </span>
              {userTime && (
                <span
                  title={
                    userTime.dayShift
                      ? `Your local time is on the ${userTime.dayShift > 0 ? "next" : "previous"} day`
                      : undefined
                  }
                >
                  Your Time{" "}
                  <span className="text-neutral-300">
                    {userTime.time} {userTime.zone}
                  </span>
                  {userTime.dayShift !== 0 && (
                    <span className="ml-2 text-amber-400/90">
                      {userTime.dayShift > 0 ? `+${userTime.dayShift}` : userTime.dayShift} day
                    </span>
                  )}
                </span>
              )}
            </div>
          )}
        </div>
        <div className="font-semibold text-[0.65rem] text-neutral-400 text-right min-w-[80px] flex-shrink-0 pl-4 whitespace-nowrap group-hover:text-white transition-colors duration-200 flex items-center justify-end gap-2">
          <span>{race.dateRange.toUpperCase()}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-3.5 w-3.5 text-neutral-600 group-hover:text-[#e10600] transition-colors duration-200"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-glow-dark border border-white/5 rounded-[2.4rem] p-16 md:p-24 pt-[8px] md:pt-[8px] shadow-xl relative group">
      <div
        className="absolute inset-0 z-0 opacity-10 transition-opacity duration-300 group-hover:opacity-20"
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.5) 0%, rgba(0,0,0,0) 70%)`,
        }}
      />
      <div className="text-center mb-16 border-b-2 border-[#e10600] pb-8 relative z-10">
        <p className="text-neutral-500 text-[0.65rem] font-bold uppercase tracking-widest m-0">
          Click any race to preview circuit details
        </p>
        <p className="text-neutral-500 text-[0.6rem] font-semibold tracking-wide mt-2">
          Race start times: Track = local time at the circuit, Your Time = your browser timezone
        </p>
        <p className="text-[0.7rem] text-amber-400/90 mt-4 font-semibold tracking-wide">
          ⚠️ Subject to change due to Middle East conflict
        </p>
      </div>
      <div className="flex flex-col md:flex-row w-full gap-16 md:gap-24 relative z-10">
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {leftColumn.map(renderRaceRow)}
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {rightColumn.map(renderRaceRow)}
        </div>
      </div>
      <div className="text-center mt-16 relative z-10">
        <p className="text-[0.65rem] text-neutral-500 italic">
          24 races • 22 countries • 10 sprint weekends
        </p>
      </div>
    </div>
  );
};

export default RaceCalendar2027;
