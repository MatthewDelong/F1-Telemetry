import React, { useEffect, useState } from "react";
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

  const d = sampled
    .map((p, idx) => {
      const x = (offsetX + (p.x - minX) * scale).toFixed(1);
      const y = (offsetY + (-p.y - minY) * scale).toFixed(1);
      return `${idx === 0 ? "M" : "L"}${x} ${y}`;
    })
    .join(" ");

  return `${d} Z`;
}

async function loadTrackPath(canonicalKey) {
  if (pathCache.has(canonicalKey)) return pathCache.get(canonicalKey);
  if (pendingCache.has(canonicalKey)) return pendingCache.get(canonicalKey);

  const promise = fetch(`/trackdata/${canonicalKey}.json`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const path = data ? normalizePointsToPath(data) : null;
      pathCache.set(canonicalKey, path);
      pendingCache.delete(canonicalKey);
      return path;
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
  strokeColor = "rgba(255, 255, 255, 0.35)",
  strokeWidth = 2.2,
}) {
  const [svgPath, setSvgPath] = useState(null);

  useEffect(() => {
    if (!trackKey) {
      setSvgPath(null);
      return;
    }
    const clean = String(trackKey)
      .toLowerCase()
      .replace(/ grand prix$/i, "")
      .trim();
    const canonicalKey = locationMaps[clean] || clean;
    let cancelled = false;
    loadTrackPath(canonicalKey).then((p) => {
      if (!cancelled) setSvgPath(p);
    });
    return () => {
      cancelled = true;
    };
  }, [trackKey]);

  if (!svgPath) return null;

  return (
    <svg
      viewBox="0 0 140 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d={svgPath}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
