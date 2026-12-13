<p align="center">
  <img src="public/images/f1-telemetry.webp" alt="F1-Telemetry Hero" width="720" />
</p>

<h1 align="center">F1-Telemetry</h1>

<p align="center">
  <a href="https://github.com/MatthewDelong/F1-Telemetry/actions/workflows/f1-update.yml">
    <img src="https://github.com/MatthewDelong/F1-Telemetry/actions/workflows/f1-update.yml/badge.svg" alt="F1 Data Auto-Update" />
  </a>
</p>

<p align="center">
  <a href="https://deepwiki.com/MatthewDelong/F1-Telemetry">
    <img src="https://deepwiki.com/badge.svg" alt="Ask DeepWiki" />
  </a>
  <img src="https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=flat&logo=vite&logoColor=FFD62E" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/ThreeJs-black?style=flat&logo=three.js&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/Node.js-43853D?style=flat&logo=node.js&logoColor=white" alt="Node.js" />
</p>

<p align="center">
  <strong>Interactive Formula 1, F2 &amp; F1 Academy race analytics — powered by real telemetry data.</strong>
</p>

<p align="center">
  <a href="https://deepwiki.com/MatthewDelong/F1-Telemetry">📖&nbsp;Project&nbsp;Wiki</a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://f1-telemetry.co.uk/">🌐&nbsp;Live Site</a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#features">✨&nbsp;Features</a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#tech-stack">🛠&nbsp;Tech&nbsp;Stack</a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#getting-started">🚀&nbsp;Getting&nbsp;Started</a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#license">📄&nbsp;License</a>
</p>

<p align="center">
  <strong>Explore the <a href="https://deepwiki.com/MatthewDelong/F1-Telemetry">intensive project wiki</a> for in-depth documentation, technical architecture, and developer insights.</strong>
</p>

> **⚠️ Important Note regarding Live Data:** The primary OpenF1 proxy authentication used in the Live Dashboard is restricted to the Cloudflare Worker deployed for the live site. If you clone and run this app locally, it will automatically fall back to the public `api.openf1.org` endpoint — you can still use the dashboard seamlessly, though some high-bandwidth or live telemetry features may be restricted or rate-limited due to public API limits.

---

## About

F1-Telemetry is an interactive web application built for motorsport fans who want to go deeper than the broadcast — providing detailed race analytics, real-time telemetry visualisation, multi-season driver & constructor statistics (`/stats`), an explodable 3D 2027 F1 Technical Regulations car explorer (`/2027-car`), driver comparisons, and a 3D race viewer across **Formula 1**, **Formula 2**, and **F1 Academy**. It also fully integrates the **Formula1-Live** dashboard for real-time live timing, track limits, and race control monitoring.

> **Attribution** — Data is powered by the official **[OpenF1 API](https://openf1.org)** and **[Jolpica API](https://jolpi.ca/)**.

**New Features**:

- **2027 F1 Car Explorer (`/2027-car`)**: Interactive, explodable 3D 2027 FIA Formula 1 Technical Regulations explorer in the **Explore** menu — inspect every part with rule category highlights (`SSC`, `DSC`, `PU`, `TRC`, `OSC`, `LTC`), active aero, X-Ray, 2027 dimension overlays, custom liveries, tyre compounds, and `.glb` export.
- **2027 Calendar & Driver Line-Up**: Landing page updated with the 2027 F1 Race Calendar and a dark-mode 2027 Driver Line-Up showcase across all 11 teams.
- **Reworked Race Viewer (`/race/:raceId`)**: Unified glassmorphic layout featuring diagonal team-livery hero cards for P1–P3, desktop/mobile Starting Grid & Race Results switching, and time-sorted Q1/Q2/Q3 Qualifying columns.
- **Driver & Constructor Stats (`/stats`)**: Deep multi-season (2018–2026) F1 statistical hub featuring livery-styled hero cards, career & sprint breakdowns, teammate head-to-head comparisons, lap-by-lap tyre/pit/weather analytics, constructor title histories, Team Principal / CEO timelines, and Power Unit supplier lineages (with live GitHub raw cache syncing).
- **Procedural 3D Tracks**: The 3D Telemetry Viewer automatically generates accurate, rotating 3D track geometries from real GPS telemetry data, complete with dynamic racing lines, kerbs, and surrounding environments using React Three Fiber.

---

## Features

| Feature                        | Description                                                                                                           |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| **2027 F1 Car Explorer**       | Explodable 3D 2027 FIA Technical Regulations explorer (`/2027-car`) with part-by-part rules, active aero, and X-Ray   |
| **Driver & Constructor Stats** | Multi-season (2018–2026) F1 stats (`/stats`) with career & sprint totals, teammate head-to-heads, PU & TP/CEO history |
| **Race Leaderboards**          | Comprehensive race results with diagonal team-livery podium cards, position changes, intervals, and gap analysis      |
| **Lap-Time Analysis**          | Lap-by-lap performance metrics for studying consistency and strategy                                                  |
| **Tire Strategies**            | Visual breakdown of compound choices and stint lengths across the grid                                                |
| **Fastest Laps**               | Highlights of the quickest laps set during each session                                                               |
| **Pit Stop Analytics**         | Scatter-chart visualisation of pit-stop durations per driver                                                          |
| **Driver Comparisons**         | Head-to-head telemetry overlays for any two drivers in a session                                                      |
| **3D Telemetry Viewer**        | Follow drivers around the circuit in a synchronised 3D scene with multiple broadcast-style camera angles              |
| **Procedural Tracks**          | Automatically generated, accurate 3D track geometries from GPS data with dynamic kerbs and environment                |
| **2027 Calendar & Line-Up**    | Interactive 2027 F1 race schedule and full 2027 grid driver line-up on the landing page                                |
| **Future Preview Mode**        | Graceful fallback rendering 3D circuits and metadata for future races when telemetry is unavailable                   |
| **Live Dashboard**             | A fully integrated, real-time live telemetry dashboard (formerly Formula1-Live) with race control feeds               |

---

## Coming Soon

- **Admin Dashboard Improvements**: We are continually refining the new internal developer dashboard (`/admin`) for seamlessly updating all telemetry data (F1, F2, F1 Academy) via a UI. Future updates will add automated validation and deeper scraping controls.

---

## Tech Stack

| Layer             | Technologies                                      |
| ----------------- | ------------------------------------------------- |
| **Framework**     | React 19 · Vite 8 · React Router 7                |
| **Styling**       | Tailwind CSS 4 · Sass (SCSS) · Flowbite React     |
| **3D / Graphics** | Three.js · `@google/model-viewer` · Tween.js      |
| **Data Viz**      | Recharts · D3.js                                  |
| **Animation**     | Framer Motion · Lottie                            |
| **Backend / API** | Local PHP Gateway (`api.php`) · Node.js Proxy     |
| **Tooling**       | PWA (vite-plugin-pwa) · Sitemap generation · SVGR |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- **Python** ≥ 3.9 (only needed for the `/admin` data update buttons) — [python.org/downloads](https://www.python.org/downloads/)

### Install & Run

```bash
# Clone the repo
git clone https://github.com/your-username/F1-Telemetry.git
cd F1-Telemetry

# Install everything: frontend, backend AND the Python .venv
# (requirements.txt + Playwright Chromium are installed automatically)
npm install --legacy-peer-deps

# Start the dev server
npm run dev
```

> If Python wasn't installed when you ran `npm install`, install it and then run `npm run py:install`.
> If an admin update ever fails with `ModuleNotFoundError`, run `npm run py:install` and restart `npm run dev`.

The app will be available at **http://localhost:3006** (or the port shown in your terminal).

### Production Build

```bash
npm run build
npm run preview   # preview the production build locally
```

---

## Developer Workflow

<details>
<summary><strong>Procedural Tracks (React-Three-Fiber)</strong></summary>

F1-Telemetry features dynamic, procedural 3D tracks powered by `Three.js` and `@react-three/fiber`.

- **Downloading / Regenerating Track Data**:
  Run the automated downloading script to pull single-lap spatial telemetry from OpenF1 for all 2026/2025 calendar circuits:

  ```bash
  node scripts/downloadAllTracks.js
  ```

  This creates clean single-lap coordinate data in `public/trackdata/<canonicalId>.json` (such as `madrid.json`, `monaco.json`, `silverstone.json`), trimmed to avoid multi-lap overlap.

- **3D Geometry & Curvature Math (`src/utils/TrackBuilder.js`)**:
  - Raw X/Y telemetry positional coordinates are smoothed using a moving-average filter and fitted to a 3D Catmull-Rom spline (`THREE.CatmullRomCurve3`).
  - **Apex & Corner Detection**: Peak curvature calculations automatically locate circuit apexes and dynamically drop corner labels. This robust system falls back to automatic detection for new circuits (like Sepang during OpenF1 API testing) or enforces manual fraction mapping for specific tracks.
  - **Track Orientation & Calibration**: Supports dynamic axis inversions (e.g., `invertY` for Sepang) to correctly align raw GPS telemetry streams with standard 16:9 official broadcast track maps. Telemetry coordinates for driver dots are synchronized perfectly with the flipped geometry via `telemetryToScene`.
  - **Ribbon Geometry**: Triangulates extruded 3D track ribbons with dynamic width, elevated curbs, sector color coding (Sector 1 red, Sector 2 blue, Sector 3 yellow), and dynamic start/finish line markers.
  - **Environment Scatter**: Instanced low-poly tree assets (`InstancedMesh`) and grandstand geometry are procedurally placed along track perimeters using normal vector math offsets.

- **Component Integration**:
  - `ProceduralTrackBackground`: Rotates 3D tracks seamlessly as ambient backdrop headers.
  - `MiniTrackViewer` & `TrackModel`: Provide interactive OrbitControls and modal 3D track visualization.

</details>

<details>
<summary><strong>Transparent Video System (Luma Key)</strong></summary>

Videos use a custom **Luma Key** pipeline for cross-browser transparency:

- Videos are encoded in a _side-by-side_ layout — **left half = RGB**, **right half = alpha mask**.
- The `LumaKeyVideo` component composites both halves onto a `<canvas>` at runtime.

**Generate a side-by-side asset from a PNG sequence:**

```powershell
& "node_modules/ffmpeg-static/ffmpeg.exe" -y -i "input_%05d.png" `
  -filter_complex "[0:v]pad=w=iw:h=ceil(ih/2)*2,split[v1][v2]; [v2]alphaextract[alpha]; [v1][alpha]hstack" `
  -c:v libx264 -crf 18 -pix_fmt yuv420p "output.mp4"
```

> The `pad` filter ensures the height is divisible by 2 for H.264 compatibility.

</details>

<details>
<summary><strong>Driver Image Background Removal</strong></summary>

Remove backgrounds from F2 driver headshots for a consistent look:

```bash
npm run remove-f2-bg
```

To process a different directory, edit the `dirs` array in `scripts/remove-backgrounds.mjs`.  
Uses `@imgly/background-removal-node` for automatic detection.

</details>

<details>
<summary><strong>Local Decoders</strong></summary>

Draco and Meshopt decoders are bundled locally in `public/decoders/` to bypass browser Tracking Prevention and ensure 100 % reliability.

</details>

<details>
<summary><strong>World & Constructors' Champion Badges (<code>src/config/champion.js</code>)</strong></summary>

F1-Telemetry displays animated crown badges (`ChampionBadge`) on F1 driver headshots, team garage cards, constructor standings, landing page podiums, and social media graphics. Everything is controlled from a single configuration file: [`src/config/champion.js`](src/config/champion.js).

- **Season Champions (`CHAMPIONS` & `CONSTRUCTOR_CHAMPIONS`)**:
  Lists confirmed title winners by season. Badges only appear when viewing the matching season (e.g., a `2026` champion shows **"2026 Champion"** on `2026` pages and never leaks onto `2025` or older seasons):

  ```js
  export const CHAMPIONS = [
    { code: "ANT", name: "Kimi Antonelli", year: 2026 }, // no theme = gold
    { code: "NOR", name: "Lando Norris", year: 2025 },
    { code: "VER", name: "Max Verstappen", year: 2024 },
    { code: "VER", name: "Max Verstappen", year: 2023 },
  ];

  export const CONSTRUCTOR_CHAMPIONS = [
    { teamId: "mclaren", name: "McLaren", year: 2025 },
    { teamId: "mclaren", name: "McLaren", year: 2024 },
    { teamId: "red_bull", name: "Red Bull", year: 2023 },
  ];
  ```

- **Reigning Champions (`REIGNING_CHAMPION` & `REIGNING_CONSTRUCTOR_CHAMPION`)**:
  Displays a **"Reigning Champion"** / **"Reigning Constructors' Champions"** badge during the following season (`reigningSeason`):

  ```js
  export const REIGNING_CHAMPION = {
    code: "NOR",
    name: "Lando Norris",
    year: 2025, // Season the title was won
    reigningSeason: 2026, // Season they carry the Reigning Champion badge
    theme: "ice",
  };

  export const REIGNING_CONSTRUCTOR_CHAMPION = {
    teamId: "mclaren",
    name: "McLaren",
    year: 2025,
    reigningSeason: 2026,
    theme: "ice",
  };
  ```

  Set either object to `null` to hide the reigning badge, or update `code` / `teamId`, `year`, and `reigningSeason` when a new season begins.

- **Badge Themes**:
  Omit `theme` for the default **gold** crown, or set `theme: "ice"` for the **ice-blue** reigning styling (additional themes can be added in [`src/components/ChampionBadge.css`](src/components/ChampionBadge.css)).

</details>

<details>
<summary><strong>API Data Update Scripts (F1, F2 & F1 Academy)</strong></summary>

**Self-Contained Data Architecture**
All generated JSON configuration and data files are stored directly inside this repository under `src/config/`. The production API seamlessly serves these files directly from this repository, meaning the project is entirely self-contained and no longer requires separate external data repositories (such as `f1-telemetry-api`, `f1aapi`, or `f2api`).

The project includes Python scripts that fetch the latest season data and format it into the local JSON config files:

- **F1:** `src/config/f1/api_update.py` — Fetches data from the [Jolpica API](https://jolpi.ca/) and [OpenF1 API](https://openf1.org).
- **F2:** `src/config/f2/api_update.py` — Scrapes F2 results directly from the official FIA Formula 2 website.
- **F1 Academy:** `src/config/f1a/api_update.py` — Scrapes F1 Academy results directly from the official F1 Academy website.
- **Manually Updating**
  - `npm run update:f1` runs F1 `api_update.py`
  - `npm run update:f2` runs `api_update.py`, `format.py`, and `scrape_standings.py`
  - `npm run update:f1a` runs `api_update.py` and `format.py`
  - `npm run update:cache` runs `scripts/build-cache.mjs` to rebuild `public/stats_cache/` for `/stats`
  - `npm run update:all` runs all four in order (`update:f1`, `update:f2`, `update:f1a`, `update:cache`)

**Prerequisites**

- **Python** ≥ 3.9 on your PATH (`py`, `python3` or `python`)
- Python packages are listed in [`requirements.txt`](requirements.txt) (`requests`, `numpy`, `playwright`). They're installed into a project-local `.venv` automatically by `npm install`, or manually with:

```bash
npm run py:install
```

The backend and the `npm run update:*` scripts always use `.venv` when it exists, so your global Python is never touched. Override the interpreter with the `PYTHON_CMD` env var if needed, or set `SKIP_PYTHON_SETUP=1` to skip the Python step during `npm install` (e.g. CI).

**Updating Data via Admin Dashboard**

All Python data-fetching scripts can now be executed seamlessly through the local Admin Dashboard, eliminating the need to manually run them in the terminal.

1. Ensure your local dev server is running (`npm run dev`).
2. Navigate to the `/admin` route in your browser (e.g., `http://localhost:3006/admin`).
3. From the dashboard, you can execute the **F1 Data** update and **Stats Cache** (`build-cache.mjs`) rebuild with a single click.
4. For F2 and F1 Academy, simply paste the official race URL into the input field and click update. The dashboard handles the argument passing and working directories for you!

**Data Formatting**
All `results.json` files are strictly formatted to maintain a highly compact, readable structure with exactly **one line per driver**.

- **F1:** Handled natively using a custom `write_compact_race_json()` function.
- **F2 & F1 Academy:** Requires a secondary `format.py` script. The Admin Dashboard chains this automatically, but you can also manually run it by navigating to `src/config/f2` or `src/config/f1a` and running `py format.py` in your terminal.

**What it updates**

| File                                     | Description                                       |
| ---------------------------------------- | ------------------------------------------------- |
| `results.json`                           | Race results for every completed round            |
| `qualifying.json`                        | Qualifying session results (Q1 / Q2 / Q3 times)   |
| `sprint.json`                            | Sprint race results (sprint weekends only)        |
| `races/races.json`                       | Race calendar with meeting keys                   |
| `races/{year}/driverStandings.json`      | Cumulative driver standings after each round      |
| `races/{year}/constructorStandings.json` | Cumulative constructor standings after each round |
| `drivers/`                               | Per-driver career statistics and analytics        |
| `constructors/`                          | Constructor and driver rosters                    |

> **Note:** The script includes automatic retry logic with exponential back-off for rate-limited (429) API responses. A full update run may take a few minutes depending on how many rounds have been completed.

</details>

<details>
<summary><strong>Driver &amp; Constructor Stats Hub (<code>/stats</code> &amp; <code>public/stats_cache/</code>)</strong></summary>

The `/stats` page (`src/pages/Stats/`) provides multi-season (2018–2026) F1 Driver and Constructor analytics (`DriversTab.jsx`, `ConstructorsTab.jsx`, `StatsPage.jsx`) backed by prebuilt static JSON files in `public/stats_cache/` so the live site loads with minimal live API calls.

- **Static Cache Architecture**:
  - `public/stats_cache/{season}/season.json` — Season standings, race results, qualifying, and sprint results (2018–2026).
  - `public/stats_cache/{season}/{round}.json` — Per-race lap-by-lap stats, tyre stints, pit stops, and weather summaries.
  - `public/stats_cache/career.json` — Aggregated driver career totals (starts, wins, podiums, poles, sprints, points, championships).

- **Rebuilding the Stats Cache**:
  - Via UI: Click **Run build-cache.mjs** in `/admin` (supports optional season year and `--force`, `--no-openf1`, `--no-career` flags).
  - Via CLI:
    ```bash
    npm run update:cache                     # current season
    node scripts/build-cache.mjs 2025        # specific season
    node scripts/build-cache.mjs --force     # rebuild already-cached races
    node scripts/build-cache.mjs --no-openf1 # Jolpica data only (skip tyres/weather)
    node scripts/build-cache.mjs --no-career # skip updating career.json
    ```
  - Powered by [`scripts/build-cache.mjs`](scripts/build-cache.mjs) and [`scripts/cache-lib.mjs`](scripts/cache-lib.mjs), and run automatically every Monday by [`.github/workflows/f1-update.yml`](.github/workflows/f1-update.yml).

</details>

<details>
<summary><strong>OpenF1 API Rate Limiting (429) Mitigation</strong></summary>

To ensure uninterrupted telemetry viewing during periods of high OpenF1 API traffic, several client-side strategies have been implemented to reduce and handle `429 Too Many Requests` errors:

- **Exponential Backoff Retries**: Core API calls utilize an automatic retry queue starting with a 1500ms delay, doubling on each subsequent 429 response (up to 7 retries).
- **Stale Cache Fallback**: The persistent `localStorage` cache handles API outages gracefully. If a network request fails (including terminal 429s), the application will fall back to expired cache data instead of breaking the UI.
- **Paced Pagination**: Bulk data fetches bypass standard 500-record limits by paginating via timestamps, explicitly injecting a 300ms delay between batch requests to prevent rate limit spikes on the OpenF1 servers.

</details>

<details>  
<summary><strong>Hybrid API Proxy Environment</strong></summary>

F1-Telemetry features a fully decoupled, hybrid API backend to ensure permanent stability even if external bespoke APIs are taken offline:

- **Local Development**: Running `npm run dev` starts both the Vite frontend and a local Node.js Express server (`backend/server.js`) connected to a SQLite caching database.
  - **`backend/database.sqlite`**: The primary development and administrative cache. It stores JSON responses from external APIs (Jolpica, OpenF1) to facilitate local testing and the **data export workflow**. While not used at runtime in production, it is essential for rebuilding the static datasets that the live site relies on.
  - **`database.sqlite` (root)**: A legacy or baseline cache file. It is not used in the current production runtime and primarily serves as a historical reference or remains from earlier project structures.
- **Production Server**: When built for production, the Vite code automatically switches routing to a native `api.php` file, which seamlessly caches and routes data directly on IONOS Shared Web Hosting via file-based storage.
  - **`public/api_cache/`**: The production caching directory. It stores API responses as static files to ensure the live site remains fast and stable even if external data sources are unavailable. This directory is excluded from version control.

</details>

<details>
<summary><strong>Content Security Policy (CSP)</strong></summary>

To enhance application security and mitigate Cross-Site Scripting (XSS) attacks, a strict Content Security Policy (CSP) is implemented.

Key aspects of our CSP configuration:

- **API Endpoints**: Explicitly whitelists connections to authorized data sources including the OpenF1 API (`api.openf1.org`), Jolpica API (`api.jolpi.ca`), OpenWeather API, and GitHub Raw Content.
- **Assets & Media**: Restricts image and media loading to the application origin and verified third-party providers (e.g., Flagpedia for driver flags).
- **Scripts**: Restricts script execution to the application origin, preventing unauthorized external scripts from running while allowing trusted analytics providers.
- **Enforcement**: Depending on the hosting environment (e.g., IONOS or Cloudflare), the CSP headers are actively enforced at the proxy/edge layer to ensure all browsers securely enforce the policy without manual intervention.

</details>

---

## Deployment

F1-Telemetry is deployed as a static site on IONOS. Key deployment notes:

1. The `.htaccess` in `public/` must be deployed at the web root to enable **Gzip compression** for `.glb` files.
2. The `public/decoders/` folder must be included in the build output to avoid cross-domain script blocking.
3. Ensures that the `public/api.php` endpoint transfers cleanly to your root build directory structure. This PHP file functions as the dedicated caching layer and API proxy when hosted on IONOS Web Hosting Plus.

---

## Data Sources

This project pulls data from four sources:

- **[OpenF1 API](https://openf1.org)** — Real-time and historical telemetry, track positioning, and stint data.
- **[Jolpica API](https://jolpi.ca/)** — Custom local backend parser fetches F1 historical Race results, Driver Standings, and Constructor Standings directly from the reliable Jolpica API framework.
- **[OpenWeather API](https://openweathermap.org/)** — Weather data.
- **Internal Gateway (`api.php`)** — A custom auto-caching proxy that seamlessly fetches all configuration and data files for F1, F2, and F1 Academy directly from this self-contained `F1-Telemetry` repository, fully eliminating the need for external data repositories.

---

## Acknowledgements

- **Development & AI Collaboration:** This project is actively developed by **Matthew Delong**, in extensive pair-programming collaboration with **Antigravity**, an agentic AI coding assistant developed by Google DeepMind.
- Special thanks to data providers and API service [OpenF1](https://openf1.org/) that enable access to current and historical F1 data.
- [Flagpedia](https://flagpedia.net/) — High-quality country flag WebP images used for race locations and driver nationalities.
- This work is based on "basic Lowpoly F1 Car V1" by arthihalder, available under a Creative Commons Attribution 4.0 International license. [View the model on Sketchfab](https://sketchfab.com/3d-models/basic-lowpoly-f1-car-v1-b4c6a1cfe0154f4d86b39ff3b7f955a1). License details can be found at [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).

---

## License

This project is available under the [MIT License](LICENSE).

---

## Disclaimer

F1-Telemetry is an **unofficial** fan project and is not associated with Formula One companies. _F1, FORMULA ONE, FORMULA 1, F2, FORMULA 2, FIA, FIA FORMULA 2 CHAMPIONSHIP, F1 ACADEMY, FIA FORMULA ONE WORLD CHAMPIONSHIP, GRAND PRIX_, and related marks are trademarks of Formula One Licensing B.V.
