import React, { useEffect, useId, useRef, useState } from "react";
import { locationMaps } from "../utils/locationMaps";

const pathCache = new Map();
const pendingCache = new Map();

function normalizePointsToPath(rawPoints, width = 140, height = 84, pad = 10) {
  let pts = Array.isArray(rawPoints) ? rawPoints : rawPoints?.points || [];
  if (pts[0]?.telemetry) {
    pts = pts[0].telemetry.map((t) => ({ x: t.x, y: t.y }));
  }
  const valid = pts.filter(
    (p) => typeof p?.x === "number" && typeof p?.y === "number" && !isNaN(p.x) && !isNaN(p.y),
  );
  if (valid.length < 10) return null;

  const step = Math.max(1, Math.floor(valid.length / 160));
  const sampled = valid.filter((_, i) => i % step === 0);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of sampled) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    const ny = -p.y;
    if (ny < minY) minY = ny;
    if (ny > maxY) maxY = ny;
  }

  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const availW = width - pad * 2;
  const availH = height - pad * 2;
  const scale = Math.min(availW / spanX, availH / spanY);

  const offsetX = pad + (availW - spanX * scale) / 2;
  const offsetY = pad + (availH - spanY * scale) / 2;

  let start = null;
  const d = sampled
    .map((p, idx) => {
      const x = Number((offsetX + (p.x - minX) * scale).toFixed(1));
      const y = Number((offsetY + (-p.y - minY) * scale).toFixed(1));
      if (idx === 0) start = { x, y };
      return `${idx === 0 ? "M" : "L"}${x} ${y}`;
    })
    .join(" ");

  return { path: `${d} Z`, start };
}

async function loadTrackPath(canonicalKey) {
  if (pathCache.has(canonicalKey)) return pathCache.get(canonicalKey);
  if (pendingCache.has(canonicalKey)) return pendingCache.get(canonicalKey);

  const promise = fetch(`/trackdata/${canonicalKey}.json`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const result = data ? normalizePointsToPath(data) : null;
      pathCache.set(canonicalKey, result);
      pendingCache.delete(canonicalKey);
      return result;
    })
    .catch(() => {
      pathCache.set(canonicalKey, null);
      pendingCache.delete(canonicalKey);
      return null;
    });

  pendingCache.set(canonicalKey, promise);
  return promise;
}

export function CircuitSilhouette({
  trackKey,
  className = "",
  strokeColor = "#ff4d4d",
  glowColor = "rgba(239, 68, 68, 0.5)",
  animateDot = false,
}) {
  const [trackData, setTrackData] = useState(null);
  const filterId = useId();
  const pathRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    if (!trackKey) {
      setTrackData(null);
      return;
    }
    const clean = String(trackKey)
      .toLowerCase()
      .replace(/ grand prix$/i, "")
      .trim();
    const canonicalKey = locationMaps[clean] || clean;
    let cancelled = false;
    loadTrackPath(canonicalKey).then((res) => {
      if (!cancelled) setTrackData(res);
    });
    return () => {
      cancelled = true;
    };
  }, [trackKey]);

  useEffect(() => {
    if (!animateDot || !trackData?.path || !pathRef.current || !dotRef.current) {
      return;
    }
    const pathEl = pathRef.current;
    const dotEl = dotRef.current;
    const totalLength = pathEl.getTotalLength();
    if (!totalLength) return;

    const DURATION_MS = 7000;
    let startTime = null;
    let rafId = null;

    const step = (ts) => {
      if (startTime === null) startTime = ts;
      const progress = ((ts - startTime) % DURATION_MS) / DURATION_MS;
      const pt = pathEl.getPointAtLength(progress * totalLength);
      dotEl.setAttribute("cx", pt.x.toFixed(2));
      dotEl.setAttribute("cy", pt.y.toFixed(2));
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [animateDot, trackData]);

  if (!trackData?.path) return null;

  return (
    <svg
      viewBox="0 0 140 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer neon/series glow */}
      <path
        d={trackData.path}
        stroke={glowColor}
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.25}
        filter={`url(#${filterId})`}
      />

      {/* Dark tarmac ribbon */}
      <path
        d={trackData.path}
        stroke="rgba(255, 255, 255, 0.12)"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Crisp bright racing line */}
      <path
        ref={pathRef}
        d={trackData.path}
        stroke={strokeColor}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Start/Finish marker */}
      {trackData.start && (
        <g>
          <circle
            cx={trackData.start.x}
            cy={trackData.start.y}
            r={2.4}
            fill={glowColor}
            opacity={0.5}
          />
          <circle
            cx={trackData.start.x}
            cy={trackData.start.y}
            r={1.3}
            fill="#ffffff"
          />
        </g>
      )}

      {/* Animated telemetry dot for Next Race */}
      {animateDot && trackData.start && (
        <circle
          ref={dotRef}
          cx={trackData.start.x}
          cy={trackData.start.y}
          r={2.3}
          fill="#ffffff"
          filter={`url(#${filterId})`}
        />
      )}
    </svg>
  );
}
