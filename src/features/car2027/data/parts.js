// Rules content for every hoverable part.
//
// Source: FIA 2026 Formula 1 Regulations — Section C [Technical] (Issue 20,
// 5 Aug 2026) and Section B [Sporting] (Issue 07, 25 Jun 2026), updated with
// WMSC 2027 Technical Regulation amendments (Section C). Component classes
// follow Technical Article C17 and Appendix C6. Anything not listed there defaults to
// a Listed Team Component (LTC). This is a simplified explainer — consult the
// regulations for the binding wording.

// Category colours: muted, broadcast-style hues, validated as a set on the dark
// UI surface (all-pairs ΔE ≥ 17 normal vision, ≥ 8 under protan/deutan
// simulation, ≥ 3:1 contrast). Categories are always labelled in text too.
export const CATEGORIES = {
  SSC: {
    label: "FIA single supplier",
    short: "SSC",
    color: "#25d0c6",
    who: "One FIA-chosen supplier makes it for every team.",
  },
  DSC: {
    label: "FIA-defined specification",
    short: "DSC",
    color: "#d6ab3a",
    who: "Built to an FIA spec by approved suppliers.",
  },
  PU: {
    label: "Homologated power unit",
    short: "PU",
    color: "#ac4f1c",
    who: "Supplied by the team’s power unit manufacturer.",
  },
  TRC: {
    label: "Transferable",
    short: "TRC",
    color: "#bf81d5",
    who: "Designed by the team or bought from another team.",
  },
  OSC: {
    label: "Open source",
    short: "OSC",
    color: "#5e9a45",
    who: "An open-source design shared between teams.",
  },
  LTC: {
    label: "Team-designed (listed)",
    short: "LTC",
    color: "#436db9",
    who: "Each team designs its own.",
  },
};

export const LAYERS = [
  { id: "body", label: "Bodywork" },
  { id: "aero", label: "Wings & floor" },
  { id: "wheels", label: "Wheels & tyres" },
  { id: "corners", label: "Brakes & suspension" },
  { id: "chassis", label: "Chassis & safety" },
  { id: "pu", label: "Power unit & drivetrain" },
  { id: "cockpit", label: "Driver & cockpit" },
  { id: "electronics", label: "FIA electronics" },
];

/**
 * freedom: 0–4, how much the team shapes the design itself
 *   0 identical for all · 1 fixed spec · 2 limited · 3 substantial · 4 team-designed within limits
 */
export const PARTS = {
  /* ---------------- Aerodynamics ---------------- */
  "front-wing": {
    name: "Front wing",
    cat: "LTC",
    group: "Aerodynamics",
    freedom: 3,
    summary:
      "Produces front downforce and sets up the airflow for the rest of the car.",
    rules: [
      "Up to three elements. The rear two flaps move.",
      "100 mm narrower than in 2025.",
      "Must pass load tests, so it can’t flex for an aero gain.",
      "Simpler endplates with no outwash devices.",
    ],
    numbers: [
      ["Elements", "≤ 3"],
      ["Width change", "−100 mm"],
    ],
    isNew: "Active aero: the flaps now move.",
  },
  "front-wing-flaps": {
    name: "Front wing flaps (active aero)",
    cat: "LTC",
    group: "Aerodynamics",
    freedom: 3,
    summary:
      "The two rear flaps of the front wing, which flatten in Straight Mode to cut drag.",
    rules: [
      "Every driver can open them in FIA activation zones. No gap is needed.",
      "Controlled by the FIA Standard ECU using open-source actuators.",
      "In low grip the FIA may open only the front wing.",
      "Fail safe to Corner Mode.",
    ],
    numbers: [
      ["Modes", "Corner / Straight"],
      ["DRS", "Removed"],
    ],
    isNew: "Replaces DRS. Originally called “Z-mode / X-mode”.",
  },
  "rear-wing": {
    name: "Rear wing",
    cat: "LTC",
    group: "Aerodynamics",
    freedom: 3,
    summary: "The main source of rear downforce, now without a beam wing.",
    rules: [
      "Up to three elements. All but the front one rotate.",
      "No beam wing; ~20 mm shallower assembly for 2027.",
      "Dynamic rotation brackets banned for 2027.",
      "Each endplate carries an FIA rain light.",
      "Must pass FIA deflection tests.",
    ],
    numbers: [
      ["Elements", "≤ 3"],
      ["Endplate lights", "2 (mandatory)"],
    ],
    isNew: "Beam wing removed and rear-wing lights added.",
  },
  "rear-wing-flaps": {
    name: "Rear wing flaps (active aero)",
    cat: "LTC",
    group: "Aerodynamics",
    freedom: 3,
    summary:
      "The upper rear-wing elements, which rotate open in Straight Mode to cut drag on the straights.",
    rules: [
      "Must switch modes within 300 ms.",
      "Controlled by the FIA Standard ECU and fail safe to Corner Mode.",
      "Used by all drivers in activation zones, not tied to a gap.",
      "Overtaking help now comes from the power unit’s Overtake Mode.",
    ],
    numbers: [
      ["Switch time", "≤ 300 ms"],
      ["Default", "Corner Mode"],
    ],
    isNew: "Replaces DRS.",
  },
  "rear-wing-pylons": {
    name: "Rear wing pylons",
    cat: "LTC",
    group: "Aerodynamics",
    freedom: 4,
    summary:
      "The “swan necks” that mount the rear wing to the rear impact structure.",
    rules: [
      "Must fit the rear wing reference volumes.",
      "Must carry the wing through FIA load tests.",
      "Count as bodywork for measurements.",
    ],
    numbers: [],
  },
  floor: {
    name: "Floor",
    cat: "LTC",
    group: "Aerodynamics",
    freedom: 3,
    summary:
      "Along with the diffuser, the car’s most important aerodynamic surface, now only partially flat.",
    rules: [
      "150 mm narrower than 2025; T-tray leading edge moved 300 mm aft for 2027.",
      "Floor leading-edge devices reduced from 5 to 3 for 2027.",
      "Shallower tunnels reduce ground effect and porpoising.",
      "Must fit the FIA reference volumes.",
      "Must pass FIA load and deflection tests.",
    ],
    numbers: [
      ["Width change", "−150 mm"],
      ["Leading-edge devices", "≤ 3"],
      ["Downforce (car)", "≈ −30 %"],
    ],
    isNew: "2027: max 3 leading-edge devices and T-tray moved 300 mm aft.",
  },
  diffuser: {
    name: "Diffuser",
    cat: "LTC",
    group: "Aerodynamics",
    freedom: 3,
    summary:
      "The rising rear section of the floor that lowers pressure under the car to create downforce.",
    rules: [
      "Lower and less powerful than in 2025.",
      "Strakes and walls must fit the reference volumes.",
      "Tested as part of the floor.",
    ],
    numbers: [],
  },
  plank: {
    name: "Plank (skid block)",
    cat: "LTC",
    group: "Aerodynamics",
    freedom: 1,
    summary:
      "A wear strip under the floor that stops teams running the car dangerously low.",
    rules: [
      "10 mm thick when new, in up to three pieces; front section shortened for 2027.",
      "Must still be 8 mm thick after the race.",
      "Any material with a specific gravity of 1.3–1.45.",
      "Titanium or steel skid at the front.",
    ],
    numbers: [
      ["New thickness", "10 mm"],
      ["Min. after wear", "8 mm"],
      ["Inspection holes", "3 × Ø34 mm"],
    ],
  },

  /* ---------------- Bodywork ---------------- */
  sidepods: {
    name: "Sidepods",
    cat: "LTC",
    group: "Bodywork",
    freedom: 4,
    summary:
      "House the radiators and electronics, and are where teams have the most visible design freedom.",
    rules: [
      "Must fit the FIA bodywork reference volumes.",
      "Inlet, undercut and shape are up to the team.",
      "Must enclose the side impact structures and radiators.",
    ],
    numbers: [],
  },
  "wake-boards": {
    name: "Wheel-wake control boards",
    cat: "LTC",
    group: "Bodywork",
    freedom: 3,
    summary:
      "Vertical boards ahead of the sidepods that steer the front-tyre wake away from the floor.",
    rules: [
      "Size and position are limited by reference volumes.",
      "Replace the 2022–25 front-wheel arches, now banned.",
    ],
    numbers: [],
    isNew: "Introduced for the 2026–2027 cycle.",
  },
  "engine-cover": {
    name: "Engine cover",
    cat: "LTC",
    group: "Bodywork",
    freedom: 4,
    summary:
      "Wraps the power unit and funnels airflow toward the rear wing and diffuser.",
    rules: [
      "Must fit the FIA bodywork reference volumes.",
      "No sharp edges: minimum-radius rules apply.",
      "Cooling louvres allowed in set areas.",
    ],
    numbers: [],
  },
  mirrors: {
    name: "Mirrors",
    cat: "LTC",
    group: "Bodywork",
    freedom: 2,
    summary:
      "Rear-view mirrors whose housings now also carry an energy-status safety light.",
    rules: [
      "Reflective area of 200 × 50 mm.",
      "The lens is an open-source part.",
      "Each housing carries an FIA safety light.",
    ],
    numbers: [["Mirror glass", "200 × 50 mm"]],
    isNew: "Lateral status lights.",
  },

  /* ---------------- Chassis & safety ---------------- */
  "survival-cell": {
    name: "Survival cell (monocoque)",
    cat: "LTC",
    group: "Chassis & safety",
    freedom: 3,
    summary:
      "The crash-tested carbon tub that holds the driver, fuel cell and battery.",
    rules: [
      "Must pass FIA load and impact tests before racing.",
      "Anti-intrusion side panels. Zylon is allowed.",
      "The cockpit must fit FIA templates.",
      "Higher test loads than in 2025.",
    ],
    numbers: [["Material", "Carbon composite + Zylon"]],
    isNew: "Stronger impact and intrusion requirements.",
  },
  nose: {
    name: "Nose / front impact structure",
    cat: "LTC",
    group: "Chassis & safety",
    freedom: 3,
    summary:
      "A deformable crash structure that absorbs energy in a frontal impact.",
    rules: [
      "Must pass FIA frontal impact tests.",
      "Two-stage design that can absorb a second impact.",
      "Test load raised from 141 kN to 167 kN.",
    ],
    numbers: [["Design", "Two-stage"]],
    isNew: "Two-stage crash structure.",
  },
  "roll-structure": {
    name: "Roll structure & airbox",
    cat: "LTC",
    group: "Chassis & safety",
    freedom: 2,
    summary:
      "The hoop above the driver’s head that protects them in a rollover and houses the air intake.",
    rules: [
      "Must survive a 20 g vertical impact (was 16 g).",
      "Must withstand a 172 kN static load.",
      "Must reach 968 mm above the reference plane.",
    ],
    numbers: [
      ["Impact", "20 g"],
      ["Static load", "172 kN"],
      ["Reference height", "968 mm"],
    ],
    isNew: "Roll-hoop load raised from 16 g to 20 g.",
  },
  halo: {
    name: "Halo",
    cat: "DSC",
    group: "Chassis & safety",
    freedom: 1,
    summary:
      "A titanium bar around the cockpit, identical for every team, that protects the driver’s head.",
    rules: [
      "Built to FIA standard 8869-2018.",
      "Grade 5 titanium, about 7 kg.",
      "Mountings tested to 140 kN.",
      "Small aero fairings allowed. The structure itself is fixed.",
    ],
    numbers: [
      ["Mass", "≈ 7 kg"],
      ["Mount test", "140 kN"],
      ["Material", "Ti6Al4V"],
    ],
  },
  "side-impact": {
    name: "Side impact structures",
    cat: "DSC",
    group: "Chassis & safety",
    freedom: 1,
    summary:
      "Crushable tubes on each side of the survival cell that absorb energy in a side impact.",
    rules: [
      "Upper and lower structures on each side.",
      "Must pass FIA side impact tests.",
    ],
    numbers: [["Per side", "2"]],
  },
  "rear-impact-structure": {
    name: "Rear impact structure",
    cat: "TRC",
    group: "Chassis & safety",
    freedom: 3,
    summary:
      "A crash structure behind the gearbox that absorbs energy in a rear impact.",
    rules: [
      "Must pass FIA rear impact tests.",
      "Often bought along with the gearbox.",
    ],
    numbers: [],
  },
  "fuel-cell": {
    name: "Fuel cell",
    cat: "LTC",
    group: "Chassis & safety",
    freedom: 2,
    summary:
      "A flexible rubber bladder between the driver and the engine that holds the fuel.",
    rules: [
      "One FIA-spec bladder inside the survival cell.",
      "FIA-supplied fuel-flow meter and pumps.",
      "No fuel limit, but energy flow is capped at 3150 MJ/h (+5% for 2027).",
      "2027 Grand Prix distance trimmed to ~290 km so tanks don’t grow.",
      "No refuelling during the race.",
    ],
    numbers: [
      ["Fuel", "100 % sustainable"],
      ["Energy flow", "≤ 3150 MJ/h"],
    ],
    isNew: "100 % advanced sustainable fuel.",
  },

  /* ---------------- Wheels, tyres & corners ---------------- */
  tyres: {
    name: "Tyres",
    cat: "SSC",
    group: "Wheels & tyres",
    freedom: 0,
    summary:
      "Identical Pirelli tyres for every team, with the compound shown by the sidewall colour.",
    rules: [
      "Narrower than in 2025: −25 mm front, −30 mm rear.",
      "Five dry compounds, three per race weekend.",
      "Tyre blankets allowed, except for wets.",
    ],
    numbers: [
      ["Rim", '18"'],
      ["Front width", "−25 mm"],
      ["Rear width", "−30 mm"],
      ["Dry compounds", "C1–C5"],
    ],
    isNew: "Narrower tyres with smaller diameters.",
  },
  rims: {
    name: "Wheel rims",
    cat: "OSC",
    group: "Wheels & tyres",
    freedom: 2,
    summary:
      "18-inch magnesium wheels, each held on by a single centre-lock nut.",
    rules: [
      "AZ70 or AZ80 magnesium alloy.",
      "One wheel nut with a two-stage retainer.",
      "Three tethers per wheel keep it on in a crash.",
    ],
    numbers: [
      ["Diameter", '18"'],
      ["Tethers", "3 per wheel"],
      ["Material", "Magnesium"],
    ],
    isNew: "No longer a single standard supply.",
  },
  "wheel-covers": {
    name: "Wheel covers",
    cat: "LTC",
    group: "Wheels & tyres",
    freedom: 1,
    summary:
      "Mandatory covers that stop teams using the wheel spokes as aerodynamic devices.",
    rules: [
      "An annular disc on the outer face of the wheel.",
      "Composite or polymer.",
      "Open centre for the wheel nut.",
    ],
    numbers: [],
  },
  "brake-discs": {
    name: "Brake discs",
    cat: "OSC",
    group: "Brakes & suspension",
    freedom: 2,
    summary: "Carbon-carbon discs that run at over 1000 °C.",
    rules: [
      "Up to 34 mm thick.",
      "Diameter: 325–345 mm front, 260–280 mm rear.",
      "Carbon-carbon material.",
      "Pads are open-source too.",
    ],
    numbers: [
      ["Front Ø", "325–345 mm"],
      ["Rear Ø", "260–280 mm"],
      ["Thickness", "≤ 34 mm"],
    ],
  },
  "brake-calipers": {
    name: "Brake calipers",
    cat: "OSC",
    group: "Brakes & suspension",
    freedom: 2,
    summary: "Aluminium calipers that clamp the pads onto the brake discs.",
    rules: [
      "Aluminium, with 1–4 pairs of pistons.",
      "Rear brake-by-wire may apply up to 1.2× the driver’s pressure.",
      "Master cylinders and brake-by-wire are open-source too.",
    ],
    numbers: [
      ["Material", "Aluminium"],
      ["Pistons", "1–4 pairs"],
    ],
  },
  "brake-ducts": {
    name: "Brake ducts",
    cat: "LTC",
    group: "Brakes & suspension",
    freedom: 3,
    summary: "Scoops and drums that feed cooling air to the brakes.",
    rules: [
      "Must fit the wheel-area reference volumes.",
      "Aero devices on them are heavily restricted.",
    ],
    numbers: [],
  },
  uprights: {
    name: "Uprights & hubs",
    cat: "TRC",
    group: "Brakes & suspension",
    freedom: 3,
    summary:
      "Carry the wheel bearings and brakes, and connect the wishbones to each wheel.",
    rules: ["Steering may change ride height by at most 2 mm."],
    numbers: [["Ride-height effect", "≤ 2 mm"]],
  },
  suspension: {
    name: "Suspension",
    cat: "TRC",
    group: "Brakes & suspension",
    freedom: 3,
    summary:
      "Carbon wishbones, push/pull rods and track rods, all of which must be fully passive.",
    rules: [
      "Fully passive: no active systems or adjustment while moving.",
      "No front-to-rear interconnection.",
      "No inerters or tuned mass dampers.",
    ],
    numbers: [["Type", "Passive only"]],
  },
  driveshafts: {
    name: "Driveshafts",
    cat: "OSC",
    group: "Brakes & suspension",
    freedom: 2,
    summary: "Carry torque from the differential to the rear wheels.",
    rules: ["Rear-wheel drive only."],
    numbers: [],
  },

  /* ---------------- Power unit & drivetrain ---------------- */
  ice: {
    name: "Internal combustion engine",
    cat: "PU",
    group: "Power unit",
    freedom: 1,
    summary:
      "A 1.6-litre turbocharged V6 that makes ~58% of the car’s power on sustainable fuel.",
    rules: [
      "1.6-litre 90° V6, 80 mm bore, compression ratio ≤ 16.",
      "Fuel energy flow increased 5% for 2027 (≈ 3150 MJ/h).",
      "3 per driver per season, or grid penalties.",
      "Made by Mercedes, Ferrari, Honda, Red Bull Ford and Audi.",
    ],
    numbers: [
      ["Layout", "1.6 L V6 turbo"],
      ["ICE power", "≈ 420 kW"],
      ["PU min. mass", "185 kg"],
    ],
    isNew:
      "2027: ICE boosted to 420 kW (+5% fuel flow), 58/42 thermal-electric split.",
  },
  turbo: {
    name: "Turbocharger",
    cat: "PU",
    group: "Power unit",
    freedom: 1,
    summary:
      "A single turbocharger that compresses the intake air, now without an MGU-H.",
    rules: [
      "No MGU-H (removed from 2026), cutting cost and complexity.",
      "3 per driver per season.",
    ],
    numbers: [
      ["MGU-H", "Removed"],
      ["Allocation", "3 / season"],
    ],
    isNew: "MGU-H removed.",
  },
  "mgu-k": {
    name: "MGU-K (motor generator)",
    cat: "PU",
    group: "Power unit",
    freedom: 1,
    summary:
      "Recovers energy under braking (up to 375 kW) and deploys up to 300 kW (350 kW in Overtake Mode).",
    rules: [
      "Up to 300 kW standard (350 kW in Overtake Mode) and 500 Nm.",
      "Harvesting increased to 375 kW for 2027 (up to 8.5 MJ/lap).",
      "Full power fades out by about 290 km/h.",
      "Overtake Mode, within about 1 s of the car ahead, holds 350 kW to about 337 km/h.",
    ],
    numbers: [
      ["Power", "300 kW (350 Overtake)"],
      ["Harvest", "375 kW"],
      ["Torque", "500 Nm"],
      ["Allocation", "2 / season"],
    ],
    isNew:
      "2027: standard deployment 300 kW (350 kW Overtake), harvest raised to 375 kW.",
  },
  "energy-store": {
    name: "Energy store (battery)",
    cat: "PU",
    group: "Power unit",
    freedom: 1,
    summary:
      "The lithium-ion battery that stores recovered energy, under the fuel cell.",
    rules: [
      "At least 35 kg.",
      "State of charge may swing by at most 4.5 MJ (up from 4 MJ in 2026).",
      "2 per driver per season.",
    ],
    numbers: [
      ["Min. mass", "35 kg"],
      ["SoC window", "4.5 MJ"],
    ],
  },
  "control-electronics": {
    name: "Control electronics",
    cat: "PU",
    group: "Power unit",
    freedom: 1,
    summary:
      "Power electronics that manage energy flow between the MGU-K and the battery.",
    rules: [
      "2 per driver per season.",
      "Must meet FIA high-voltage safety rules.",
    ],
    numbers: [["Allocation", "2 / season"]],
  },
  exhaust: {
    name: "Exhaust",
    cat: "PU",
    group: "Power unit",
    freedom: 2,
    summary:
      "Collects gases from each cylinder, feeds the turbine and exits through a single central tailpipe.",
    rules: [
      "One central tailpipe behind the rear axle.",
      "90–130 mm bore, angled slightly upward.",
      "Parts after the turbine can be bought from another team.",
      "3 sets per driver per season.",
    ],
    numbers: [
      ["Exit", "390–400 mm aft of axle"],
      ["Bore", "Ø90–130 mm"],
    ],
  },
  gearbox: {
    name: "Gearbox",
    cat: "TRC",
    group: "Power unit",
    freedom: 3,
    summary:
      "An eight-speed sequential gearbox that also carries the rear suspension and crash structure.",
    rules: [
      "8 gears plus reverse. No CVT or automatic shifting.",
      "Gearbox homologation freeze removed for 2027; ratios set for the season.",
      "Customer teams must use the supplier’s ratios.",
      "FIA-supplied torque sensor.",
    ],
    numbers: [
      ["Gears", "8 + R"],
      ["Upshift", "≤ 200 ms"],
    ],
  },
  radiators: {
    name: "Radiators",
    cat: "LTC",
    group: "Power unit",
    freedom: 4,
    summary:
      "Heat exchangers inside the sidepods that cool the engine, oil, charge air and electrics.",
    rules: [
      "Main radiators are team-designed. Secondary ones can be bought.",
      "Their size and angle shape the sidepods.",
    ],
    numbers: [],
  },

  /* ---------------- Cockpit ---------------- */
  driver: {
    name: "Driver safety equipment",
    cat: "DSC",
    group: "Driver & cockpit",
    freedom: 0,
    summary:
      "Driver, seat and ballast must weigh at least 82 kg, with all safety gear FIA-homologated.",
    rules: [
      "Helmet, HANS, overalls, gloves and boots must be FIA-homologated.",
      "FIA biometric gloves and in-ear accelerometers.",
      "Driver plus ballast: at least 82 kg.",
      "Must get out of the car within 7 s.",
    ],
    numbers: [
      ["Driver + ballast", "≥ 82 kg"],
      ["Exit test", "7 s"],
    ],
  },
  seat: {
    name: "Seat",
    cat: "LTC",
    group: "Driver & cockpit",
    freedom: 3,
    summary:
      "A carbon seat moulded to the driver that can be lifted out with them still strapped in.",
    rules: [
      "Removable, with at most two fasteners.",
      "Medics can lift the driver out in it.",
    ],
    numbers: [["Fasteners", "≤ 2"]],
  },
  "steering-wheel": {
    name: "Steering wheel",
    cat: "OSC",
    group: "Driver & cockpit",
    freedom: 3,
    summary:
      "A carbon wheel with a display and dozens of controls for energy, brakes and differential.",
    rules: [
      "Must come off fast: exit and refit within 12 s.",
      "FIA warning lights are driven by the Standard ECU.",
    ],
    numbers: [["Exit + refit", "≤ 12 s"]],
  },
  headrest: {
    name: "Headrest & cockpit padding",
    cat: "LTC",
    group: "Driver & cockpit",
    freedom: 1,
    summary:
      "Energy-absorbing foam that limits the driver’s head movement in an impact.",
    rules: [
      "Three parts in FIA-listed energy-absorbing foam.",
      "Minimum size and position are set by the rules.",
      "Removable for driver extraction.",
    ],
    numbers: [["Pieces", "3"]],
  },

  /* ---------------- FIA electronics ---------------- */
  ecu: {
    name: "Standard ECU",
    cat: "SSC",
    group: "FIA electronics",
    freedom: 0,
    summary:
      "The FIA Standard ECU that every car runs to control the engine, energy and active aero.",
    rules: [
      "Made by Motion Applied for 2026–2030.",
      "Controls active aero and Overtake Mode.",
      "Drives the cockpit warning lights.",
    ],
    numbers: [["Supplier", "Motion Applied"]],
  },
  "rear-light": {
    name: "Rear light",
    cat: "SSC",
    group: "FIA electronics",
    freedom: 0,
    summary:
      "A standard FIA LED light that is used in the wet and can flash to show the energy state.",
    rules: [
      "One of three rear lights, plus one in each rear-wing endplate.",
      "When it switches on is set by the FIA.",
    ],
    numbers: [["Rear lights", "3"]],
    isNew: "Two extra lights on the endplates.",
  },
  cameras: {
    name: "TV camera housings",
    cat: "SSC",
    group: "FIA electronics",
    freedom: 0,
    summary:
      "Onboard cameras in mandatory positions, including the T-cam above the roll hoop.",
    rules: [
      "Includes the accident data recorder and a high-speed cockpit camera.",
      "Camera or ballast housings go in fixed positions.",
    ],
    numbers: [],
  },
};

export const OVERVIEW = [
  ["Min. mass", "724 kg + nominal tyre mass (≈ 770 kg)"],
  ["Max. wheelbase", "3400 mm"],
  ["Max. width", "1900 mm"],
  ["Power", "≈ 420 kW ICE + 300 kW MGU-K (58/42)"],
  ["Aero", "≈ −30 % downforce, ≈ −55 % drag"],
  ["Cost cap", "$215 M (teams)"],
];
