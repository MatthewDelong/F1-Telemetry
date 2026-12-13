import React, { useMemo, useRef, useState } from "react";
import classNames from "classnames";
import { Car2027Stage } from "../features/car2027/Car2027Stage";
import {
  PARTS,
  CATEGORIES,
  LAYERS,
  OVERVIEW,
} from "../features/car2027/data/parts";
import { LIVERY_COLORS } from "../features/car2027/car/materials";
import "./Car2027Page.scss";

const COMPOUNDS = [
  { id: "Soft", color: "#e10600" },
  { id: "Medium", color: "#ffd12e" },
  { id: "Hard", color: "#f4f4f4" },
  { id: "Inter", color: "#39b54a" },
  { id: "Wet", color: "#0067ad" },
];

const CAMERA_VIEWS = [
  { id: "hero", label: "3/4" },
  { id: "side", label: "Side" },
  { id: "top", label: "Top" },
  { id: "front", label: "Front" },
  { id: "rear", label: "Rear" },
  { id: "under", label: "Under" },
];

const PRESETS = [
  { id: "assembled", label: "Assembled" },
  { id: "shell", label: "No Bodywork" },
  { id: "exploded", label: "Exploded" },
];

const FREEDOM_LABELS = [
  "Identical for all teams",
  "Fixed FIA specification",
  "Limited freedom",
  "Substantial freedom",
  "Team-designed within limits",
];

export function Car2027Page() {
  const stageRef = useRef(null);
  const inspectorRef = useRef(null);

  const [preset, setPreset] = useState("assembled");
  const [explodeTarget, setExplodeTarget] = useState(0);
  const [layers, setLayers] = useState(() =>
    Object.fromEntries(LAYERS.map((l) => [l.id, true])),
  );
  const [frameGhost, setFrameGhost] = useState(false);
  const [viewMode, setViewMode] = useState("real"); // "real" | "category"
  const [xray, setXray] = useState(false);
  const [activeAero, setActiveAero] = useState(false);
  const [showDims, setShowDims] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [activeCam, setActiveCam] = useState("hero");
  const [compound, setCompound] = useState("Soft");
  const [livery, setLivery] = useState(LIVERY_COLORS[0][1]);

  const [selectedPartId, setSelectedPartId] = useState(null);
  const [hoveredPartId, setHoveredPartId] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [search, setSearch] = useState("");
  const [activeLayerFilter, setActiveLayerFilter] = useState("all");
  const [inspectorTab, setInspectorTab] = useState("parts"); // "parts" | "specs"

  const applyPreset = (id) => {
    setPreset(id);
    if (id === "assembled") {
      setExplodeTarget(0);
      setFrameGhost(false);
      setLayers(Object.fromEntries(LAYERS.map((l) => [l.id, true])));
      if (explodeTarget > 0.5) stageRef.current?.flyToCam("hero");
    } else if (id === "shell") {
      setExplodeTarget(0);
      setFrameGhost(true);
      setLayers(
        Object.fromEntries(LAYERS.map((l) => [l.id, l.id !== "body"])),
      );
      if (explodeTarget > 0.5) stageRef.current?.flyToCam("hero");
    } else if (id === "exploded") {
      setExplodeTarget(1);
      setFrameGhost(false);
      setShowDims(false);
      setLayers(Object.fromEntries(LAYERS.map((l) => [l.id, true])));
      stageRef.current?.flyToCam("exploded");
    }
  };

  const handleExplodeChange = (val) => {
    setExplodeTarget(val);
    setPreset(val > 0 ? "exploded" : "assembled");
    if (val > 0 && showDims) setShowDims(false);
  };

  const handleToggleLayer = (layerId) => {
    setPreset(null);
    setFrameGhost(false);
    setLayers((prev) => ({ ...prev, [layerId]: !prev[layerId] }));
  };

  const handlePickPart = (id) => {
    if (!id) {
      setSelectedPartId(null);
      return;
    }
    // Ensure the picked part's layer is visible and not ghosted when selected from the list
    const part = PARTS[id];
    if (part) {
      const g = part.group.toLowerCase();
      const matchedLayer = LAYERS.find(
        (l) =>
          g.includes(l.id) ||
          (l.id === "aero" && g.includes("aero")) ||
          (l.id === "corners" && (g.includes("brake") || g.includes("suspension"))) ||
          (l.id === "pu" && g.includes("power")) ||
          (l.id === "cockpit" && g.includes("cockpit")) ||
          (l.id === "wheels" && g.includes("wheel")) ||
          (l.id === "body" && g.includes("body")) ||
          (l.id === "electronics" && g.includes("electronic")),
      );
      if (matchedLayer && !layers[matchedLayer.id]) {
        setLayers((prev) => ({ ...prev, [matchedLayer.id]: true }));
        setPreset(null);
      }
      if (xray || (frameGhost && matchedLayer?.id === "chassis")) {
        setXray(false);
        setFrameGhost(false);
      }
    }
    setSelectedPartId(id);
    stageRef.current?.focusPart(id);
    if (window.innerWidth < 1024) {
      setTimeout(() => {
        inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 120);
    }
  };

  const handleCamClick = (camId) => {
    setActiveCam(camId);
    stageRef.current?.flyToCam(camId);
  };

  const partEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return Object.entries(PARTS).filter(([id, part]) => {
      if (selectedCategory && part.cat !== selectedCategory) {
        return false;
      }
      if (activeLayerFilter !== "all") {
        const layerLabel =
          LAYERS.find((l) => l.id === activeLayerFilter)?.label || "";
        const groupMatch =
          part.group.toLowerCase().includes(activeLayerFilter) ||
          (activeLayerFilter === "aero" &&
            part.group.toLowerCase().includes("aero")) ||
          (activeLayerFilter === "corners" &&
            (part.group.toLowerCase().includes("brake") ||
              part.group.toLowerCase().includes("suspension"))) ||
          (activeLayerFilter === "chassis" &&
            part.group.toLowerCase().includes("chassis")) ||
          (activeLayerFilter === "pu" &&
            part.group.toLowerCase().includes("power")) ||
          (activeLayerFilter === "cockpit" &&
            part.group.toLowerCase().includes("cockpit")) ||
          (activeLayerFilter === "wheels" &&
            part.group.toLowerCase().includes("wheel")) ||
          (activeLayerFilter === "body" &&
            part.group.toLowerCase().includes("body")) ||
          (activeLayerFilter === "electronics" &&
            part.group.toLowerCase().includes("electronic")) ||
          part.group.toLowerCase() === layerLabel.toLowerCase();
        if (!groupMatch) return false;
      }
      if (!q) return true;
      return (
        part.name.toLowerCase().includes(q) ||
        part.group.toLowerCase().includes(q) ||
        part.summary.toLowerCase().includes(q) ||
        id.toLowerCase().includes(q)
      );
    });
  }, [search, activeLayerFilter, selectedCategory]);

  const activePart = selectedPartId ? PARTS[selectedPartId] : null;
  const activeCat = activePart ? CATEGORIES[activePart.cat] : null;
  const compoundHex =
    COMPOUNDS.find((c) => c.id === compound)?.color || "#e10600";

  return (
    <div className="car2027-page">
      {/* HEADER BAR */}
      <header className="car2027-header">
        <div className="car2027-header__card">
          <div className="car2027-header__identity">
            <span className="car2027-header__accent" aria-hidden="true" />
            <div>
              <div className="car2027-header__tag">
                2027 FIA Technical Regulations
              </div>
              <h1 className="car2027-header__title">2027 F1 Car Explorer</h1>
            </div>
          </div>

          <div className="car2027-header__controls">
            <nav className="car2027-pill-nav" aria-label="Car assembly presets">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={classNames("car2027-pill-btn", {
                    "car2027-pill-btn--active": preset === p.id,
                  })}
                  onClick={() => applyPreset(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </nav>

            <label className="car2027-explode-pill">
              <span className="car2027-explode-pill__label">Explode</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={explodeTarget}
                onChange={(e) => handleExplodeChange(parseFloat(e.target.value))}
                className="car2027-explode-pill__range"
                aria-label="Explode car"
              />
              <span className="car2027-explode-pill__val">
                {Math.round(explodeTarget * 100)}%
              </span>
            </label>
          </div>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <section className="car2027-stage">
        <div className="car2027-stage__grid">
          {/* LEFT GLASS INSPECTOR */}
          <aside ref={inspectorRef} className="car2027-inspector">
            {activePart ? (
              <div className="flex flex-col h-full min-h-0">
                <div className="flex items-center justify-between gap-2 pb-12 mb-12 border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedPartId(null)}
                    className="text-xs uppercase tracking-wider text-brand-blue-400 hover:text-brand-blue-300 font-bold"
                  >
                    ← All Parts
                  </button>
                  <button
                    type="button"
                    onClick={() => stageRef.current?.focusPart(selectedPartId)}
                    className="px-8 py-4 rounded-sm bg-white/5 hover:bg-white/10 border border-white/10 text-[1rem] uppercase tracking-wider text-white/80"
                  >
                    Focus
                  </button>
                </div>

                <div className="overflow-y-auto custom-scrollbar pr-2 flex-1 min-h-0 flex flex-col gap-12">
                  <div>
                    <div className="flex flex-wrap items-center gap-6 mb-6">
                      {activeCat && (
                        <span
                          className="inline-flex items-center gap-6 px-8 py-3 rounded-full text-[1rem] font-bold uppercase tracking-wider border"
                          style={{
                            color: activeCat.color,
                            borderColor: `${activeCat.color}55`,
                            backgroundColor: `${activeCat.color}18`,
                          }}
                        >
                          <span
                            className="w-6 h-6 rounded-full"
                            style={{ backgroundColor: activeCat.color }}
                          />
                          {activeCat.short} · {activeCat.label}
                        </span>
                      )}
                      <span className="text-[1rem] uppercase tracking-wider text-white/45">
                        {activePart.group}
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-white leading-snug mb-6">
                      {activePart.name}
                    </h2>
                    <p className="text-sm text-neutral-300 leading-relaxed">
                      {activePart.summary}
                    </p>
                  </div>

                  {activePart.isNew && (
                    <div className="p-10 rounded-[1.1rem] bg-brand-blue-500/10 border border-brand-blue-400/30">
                      <div className="text-[0.95rem] uppercase tracking-widest text-brand-blue-300 font-bold mb-2">
                        2026 / 2027 Regulation Change
                      </div>
                      <p className="text-xs text-white/90 leading-relaxed">
                        {activePart.isNew}
                      </p>
                    </div>
                  )}

                  {activePart.numbers?.length > 0 && (
                    <div className="grid grid-cols-2 gap-8">
                      {activePart.numbers.map(([k, v]) => (
                        <div
                          key={k}
                          className="p-10 rounded-[1rem] bg-white/[0.03] border border-white/[0.06]"
                        >
                          <div className="text-[0.95rem] uppercase tracking-wider text-neutral-400 mb-2">
                            {k}
                          </div>
                          <div className="font-display text-sm font-bold text-white">
                            {v}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activePart.rules?.length > 0 && (
                    <div>
                      <div className="text-[1rem] uppercase tracking-widest text-white/50 font-bold mb-6">
                        Technical Rules
                      </div>
                      <ul className="flex flex-col gap-6">
                        {activePart.rules.map((rule, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-8 text-xs text-neutral-300 leading-relaxed"
                          >
                            <span className="w-4 h-4 rounded-full bg-[#e10600] mt-5 shrink-0" />
                            <span>{rule}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeCat && (
                    <div className="p-10 rounded-[1rem] bg-white/[0.02] border border-white/[0.06] text-xs text-neutral-400">
                      <span className="text-white/80 font-bold">
                        Design Freedom:
                      </span>{" "}
                      {FREEDOM_LABELS[activePart.freedom] ?? activeCat.who}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full min-h-0">
                <div className="flex items-center gap-6 pb-12 mb-12 border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => setInspectorTab("parts")}
                    className={classNames(
                      "flex-1 py-6 rounded-[0.9rem] font-display text-xs uppercase tracking-wider transition-all",
                      inspectorTab === "parts"
                        ? "bg-white/10 text-white border border-white/15"
                        : "text-white/45 hover:text-white/80",
                    )}
                  >
                    Parts ({partEntries.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab("specs")}
                    className={classNames(
                      "flex-1 py-6 rounded-[0.9rem] font-display text-xs uppercase tracking-wider transition-all",
                      inspectorTab === "specs"
                        ? "bg-white/10 text-white border border-white/15"
                        : "text-white/45 hover:text-white/80",
                    )}
                  >
                    2027 Key Specs
                  </button>
                </div>

                {inspectorTab === "parts" ? (
                  <>
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search 2027 parts & rules..."
                      className="car2027-inspector__search mb-10"
                    />

                    {/* Layer visibility / filter chips */}
                    <div className="flex flex-wrap gap-4 mb-10">
                      <button
                        type="button"
                        onClick={() => setActiveLayerFilter("all")}
                        className={classNames(
                          "px-8 py-3 rounded-full text-[0.95rem] uppercase tracking-wider border transition-all",
                          activeLayerFilter === "all"
                            ? "bg-brand-blue-500/20 border-brand-blue-400/50 text-white"
                            : "bg-white/[0.03] border-white/10 text-white/50 hover:text-white",
                        )}
                      >
                        All
                      </button>
                      {LAYERS.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() =>
                            setActiveLayerFilter((cur) =>
                              cur === l.id ? "all" : l.id,
                            )
                          }
                          className={classNames(
                            "px-8 py-3 rounded-full text-[0.95rem] uppercase tracking-wider border transition-all",
                            activeLayerFilter === l.id
                              ? "bg-brand-blue-500/20 border-brand-blue-400/50 text-white"
                              : "bg-white/[0.03] border-white/10 text-white/50 hover:text-white",
                          )}
                        >
                          {l.label.split(" ")[0]}
                        </button>
                      ))}
                    </div>

                    <ul className="overflow-y-auto custom-scrollbar pr-2 flex-1 min-h-0 flex flex-col gap-4">
                      {partEntries.map(([id, part]) => {
                        const cat = CATEGORIES[part.cat];
                        return (
                          <li key={id}>
                            <button
                              type="button"
                              onClick={() => handlePickPart(id)}
                              onMouseEnter={() => setHoveredPartId(id)}
                              onMouseLeave={() => setHoveredPartId(null)}
                              className="w-full text-left p-10 rounded-[1rem] bg-white/[0.025] hover:bg-white/[0.07] border border-white/[0.06] hover:border-white/15 transition-all flex items-center justify-between gap-8"
                            >
                              <div className="min-w-0">
                                <div className="font-display text-xs font-bold text-white truncate">
                                  {part.name}
                                </div>
                                <div className="text-[1rem] text-white/45 truncate">
                                  {part.group}
                                </div>
                              </div>
                              {cat && (
                                <span
                                  className="px-6 py-2 rounded-full text-[0.9rem] font-bold uppercase tracking-wider shrink-0 border"
                                  style={{
                                    color: cat.color,
                                    borderColor: `${cat.color}44`,
                                    backgroundColor: `${cat.color}14`,
                                  }}
                                >
                                  {cat.short}
                                </span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                ) : (
                  <div className="overflow-y-auto custom-scrollbar pr-2 flex-1 min-h-0 flex flex-col gap-12">
                    <div className="grid grid-cols-1 gap-8">
                      {OVERVIEW.map(([k, v]) => (
                        <div
                          key={k}
                          className="p-10 rounded-[1rem] bg-white/[0.03] border border-white/[0.06] flex items-center justify-between gap-8"
                        >
                          <span className="text-xs uppercase tracking-wider text-neutral-400">
                            {k}
                          </span>
                          <span className="font-display text-xs font-bold text-white text-right">
                            {v}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div>
                      <div className="text-[1rem] uppercase tracking-widest text-white/50 font-bold mb-8">
                        Layer Visibility
                      </div>
                      <div className="flex flex-wrap gap-6">
                        {LAYERS.map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => handleToggleLayer(l.id)}
                            className={classNames(
                              "px-10 py-4 rounded-[0.8rem] text-[1rem] uppercase tracking-wider border transition-all",
                              layers[l.id]
                                ? "bg-white/10 border-white/20 text-white"
                                : "bg-transparent border-white/5 text-white/30",
                            )}
                          >
                            {l.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </aside>

          {/* RIGHT 3D STUDIO VIEWPORT + DOCK */}
          <div className="relative flex flex-col min-w-0 min-h-0 h-full max-lg:order-1">
            <div className="car2027-viewport">
              {/* Top Overlay Bar (Category Legend + Mode Toggles) */}
              <div className="absolute top-[1rem] inset-x-[1rem] z-20 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pointer-events-none">
                <div className="flex flex-nowrap sm:flex-wrap gap-3 overflow-x-auto no-scrollbar pointer-events-auto">
                  {Object.entries(CATEGORIES).map(([key, cat]) => {
                    const isPinnedCat = selectedCategory === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onMouseEnter={() => setHoveredCategory(key)}
                        onMouseLeave={() => setHoveredCategory(null)}
                        onClick={() => {
                          setSelectedCategory((cur) => (cur === key ? null : key));
                          setSelectedPartId(null);
                          setInspectorTab("parts");
                        }}
                        title={`${cat.label} — ${cat.who}`}
                        className={classNames(
                          "inline-flex items-center gap-4 px-8 py-3 rounded-full border backdrop-blur-md text-[0.95rem] font-display uppercase tracking-wider transition-all shrink-0",
                          isPinnedCat
                            ? "bg-white/15 text-white border-white/40 shadow-lg"
                            : "bg-black/65 hover:bg-black/85 border-white/10 text-white/85",
                        )}
                        style={
                          isPinnedCat
                            ? { borderColor: cat.color, boxShadow: `0 0 14px ${cat.color}44` }
                            : undefined
                        }
                      >
                        <span
                          className="w-6 h-6 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.short}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-nowrap sm:flex-wrap gap-3 overflow-x-auto no-scrollbar pointer-events-auto shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setViewMode((m) => (m === "real" ? "category" : "real"))
                    }
                    className={classNames(
                      "car2027-dock__btn backdrop-blur-md shrink-0",
                      { "car2027-dock__btn--active": viewMode === "category" },
                    )}
                  >
                    Rule Colours
                  </button>
                  <button
                    type="button"
                    onClick={() => setXray((v) => !v)}
                    className={classNames(
                      "car2027-dock__btn backdrop-blur-md shrink-0",
                      { "car2027-dock__btn--active": xray },
                    )}
                  >
                    X-Ray
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAero((v) => !v)}
                    className={classNames(
                      "car2027-dock__btn backdrop-blur-md shrink-0",
                      { "car2027-dock__btn--active": activeAero },
                    )}
                  >
                    Active Aero
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showDims;
                      setShowDims(next);
                      if (next && explodeTarget > 0) handleExplodeChange(0);
                    }}
                    className={classNames(
                      "car2027-dock__btn backdrop-blur-md shrink-0",
                      { "car2027-dock__btn--active": showDims },
                    )}
                  >
                    Dims
                  </button>
                </div>
              </div>

              <Car2027Stage
                ref={stageRef}
                explodeTarget={explodeTarget}
                layers={layers}
                viewMode={viewMode}
                xray={xray}
                frameGhost={frameGhost}
                activeAero={activeAero}
                showDims={showDims}
                autoRotate={autoRotate}
                compoundColor={compoundHex}
                liveryColor={livery}
                selectedPartId={selectedPartId}
                hoveredPartId={hoveredPartId}
                hoveredCategory={hoveredCategory || selectedCategory}
                onPartSelect={handlePickPart}
                onPartHover={setHoveredPartId}
              />
            </div>

            {/* Bottom Docked Glass Control Bar (floats on >=sm, sits below viewport on mobile) */}
            <div className="car2027-dock">
              <div className="flex items-center gap-3 shrink-0">
                {CAMERA_VIEWS.map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => handleCamClick(cam.id)}
                    className={classNames("car2027-dock__btn shrink-0", {
                      "car2027-dock__btn--active": activeCam === cam.id,
                    })}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>

              <span className="car2027-dock__divider shrink-0" />

              {/* Livery Swatches */}
              <div className="flex items-center gap-4 shrink-0" title="Livery Colour">
                {LIVERY_COLORS.map(([label, hex]) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={`Livery ${label}`}
                    onClick={() => setLivery(hex)}
                    className={classNames(
                      "w-12 h-12 rounded-full border-2 transition-transform hover:scale-110 shrink-0",
                      livery === hex ? "border-white scale-110" : "border-white/25",
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>

              <span className="car2027-dock__divider shrink-0" />

              {/* Tyre Compound Swatches */}
              <div className="flex items-center gap-4 shrink-0" title="Tyre Compound">
                {COMPOUNDS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`${c.id} tyre`}
                    onClick={() => setCompound(c.id)}
                    className={classNames(
                      "w-12 h-12 rounded-full border-2 transition-transform hover:scale-110 shrink-0",
                      compound === c.id
                        ? "border-white scale-110"
                        : "border-white/25",
                    )}
                    style={{ backgroundColor: c.color }}
                  />
                ))}
              </div>

              <span className="car2027-dock__divider shrink-0" />

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={classNames("car2027-dock__btn shrink-0", {
                  "car2027-dock__btn--active": autoRotate,
                })}
              >
                Spin
              </button>
              <button
                type="button"
                onClick={() => stageRef.current?.exportGlb()}
                className="car2027-dock__btn shrink-0"
              >
                Export GLB
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Car2027Page;
