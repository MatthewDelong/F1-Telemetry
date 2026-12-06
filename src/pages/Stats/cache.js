import { fetchStaticStatsJson } from './api';

// Reads the pre-built race files from public/stats_cache/<season>/<round>.json (made by scripts/build-cache.mjs).
// In PROD reads from raw GitHub (main) first so GitHub Actions updates show immediately without redeploying.
// Returns null when a race hasn't been built yet. Nothing here calls the live APIs.
const memo = new Map();

export function getRaceCache(season, round) {
  const key = `${season}/${round}`;
  if (!memo.has(key)) {
    memo.set(key, fetchStaticStatsJson(`${key}.json`));
  }
  return memo.get(key);
}

export function clearRaceCache() {
  memo.clear();
}

