import React from 'react';
import circuitDetails from '../config/circuitDetails.json';
import { locationMaps } from '../utils/locationMaps';

export default function CircuitDetails({ circuitId, trackReferenceData, mapPath }) {
  // Try to find circuit info from JSON
  const details = circuitDetails[circuitId];
  console.log("CircuitDetails rendered with circuitId:", circuitId, "Location Map result:", details);

  if (!details) {
    return null; // Or some fallback text
  }

  const stats = [
    { label: "First Grand Prix", value: details.firstGrandPrix },
    { label: "Number of Laps", value: details.raceLaps },
    { label: "Circuit Length", value: details.length },
    { label: "Number of Corners", value: details.corners },
    { label: "ERS Zones", value: details.drsZones },
    { label: "Lap Record", value: details.lapRecord, wide: true },
  ];

  return (
    <div className="race-glass-card p-16 sm:p-24">
      <div className="flex items-center justify-between mb-16 pb-12 border-b border-white/10">
        <h3 className="font-display text-sm sm:text-base font-bold uppercase tracking-widest text-white/80">
          Circuit Details
        </h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-12">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`flex flex-col justify-between p-12 rounded-[1.2rem] bg-white/[0.03] border border-white/[0.06] ${
              stat.wide ? "col-span-2 sm:col-span-1" : ""
            }`}
          >
            <span className="text-[1rem] uppercase tracking-wider text-neutral-400 mb-6">
              {stat.label}
            </span>
            <span className="text-base sm:text-xl font-display text-white leading-tight break-words">
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
