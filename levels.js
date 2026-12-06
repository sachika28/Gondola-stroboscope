/**
 * 10 Distinct, Handcrafted Mountain Tramway Levels for Cable-Sheave Stroboscope.
 * Logical arena coordinates: 1200 x 680.
 */
(function (global) {
  const LEVELS = [
    // =========================================================================
    // LEVEL 1 – Calm Mountain Station
    // =========================================================================
    {
      id: 1,
      name: "Calm Mountain Station",
      subtitle: "Tutorial: Flash the slow sheave gear inside its green safe gap.",
      tutorialText: "Move right toward the spinning gear (Arrow keys), wait for GREEN in the top pointer, and press SPACE to flash!",
      theme: {
        skyTop: "#0e2f56",
        skyBottom: "#4d94c4",
        peakBack: "#224a74",
        peakFront: "#153252",
        snowTint: "#eaf7ff",
        accent: "#38e8ff",
        storm: 0,
        aurora: false
      },
      lives: 3,
      maxMistakes: null,
      gravityShift: false,
      wind: { baseX: 8, gustAmp: 6, freq: 0.4, erratic: false, label: "CALM" },
      start: { x: 135, y: 465 },
      station: { x: 1020, y: 405, w: 110, h: 95 },
      cables: [
        { x1: 90, y1: 315, x2: 1110, y2: 315, swayAmp: 3, swayFreq: 0.7 }
      ],
      platforms: [
        { x: 75, y: 500, w: 230, h: 24, type: "normal" },
        { x: 380, y: 465, w: 260, h: 24, type: "normal" },
        { x: 710, y: 495, w: 420, h: 26, type: "normal" }
      ],
      gears: [
        {
          id: "L1-G1",
          label: "Main Sheave",
          x: 600,
          y: 315,
          radius: 66,
          speed: 1.15,
          gateAngle: -Math.PI / 2,
          safeArc: 1.38
        }
      ],
      hazards: []
    },

    // =========================================================================
    // LEVEL 2 – Split Cable Challenge
    // =========================================================================
    {
      id: 2,
      name: "Split Cable Challenge",
      subtitle: "Two separate cable lanes and two spinning gear targets.",
      tutorialText: "Freeze BOTH upper and lower lane gears, then enter the Arrival Station!",
      theme: {
        skyTop: "#0b274b",
        skyBottom: "#387eb5",
        peakBack: "#1e456e",
        peakFront: "#112b49",
        snowTint: "#e2f5ff",
        accent: "#47f0ff",
        storm: 0.1,
        aurora: false
      },
      lives: 3,
      maxMistakes: null,
      gravityShift: false,
      wind: { baseX: 22, gustAmp: 12, freq: 0.55, erratic: false, label: "LIGHT" },
      start: { x: 125, y: 480 },
      station: { x: 1030, y: 205, w: 110, h: 90 },
      cables: [
        { x1: 85, y1: 235, x2: 1115, y2: 235, swayAmp: 5, swayFreq: 0.9 },
        { x1: 85, y1: 430, x2: 1115, y2: 430, swayAmp: 5, swayFreq: 1.1 }
      ],
      platforms: [
        { x: 65, y: 515, w: 220, h: 24, type: "normal" },
        { x: 340, y: 500, w: 220, h: 24, type: "normal" },
        { x: 630, y: 505, w: 230, h: 24, type: "normal" },
        { x: 250, y: 340, w: 200, h: 22, type: "normal" },
        { x: 520, y: 315, w: 210, h: 22, type: "normal" },
        { x: 850, y: 295, w: 295, h: 24, type: "normal" }
      ],
      gears: [
        {
          id: "L2-G1",
          label: "Lower Sheave",
          x: 470,
          y: 430,
          radius: 60,
          speed: 1.55,
          gateAngle: -Math.PI / 2,
          safeArc: 1.15
        },
        {
          id: "L2-G2",
          label: "Upper Sheave",
          x: 720,
          y: 235,
          radius: 60,
          speed: -1.85,
          gateAngle: -Math.PI / 2,
          safeArc: 1.12
        }
      ],
      hazards: [
        { x: 560, y: 575, w: 130, h: 28, type: "spikes" }
      ]
    },

    // =========================================================================
    // LEVEL 3 – Crosswind Valley
    // =========================================================================
    {
      id: 3,
      name: "Crosswind Valley",
      subtitle: "Strong crosswinds sway the cables and moving gondola platforms.",
      tutorialText: "Crosswinds sway moving platforms! Ride stable timing windows and avoid red valley spikes.",
      theme: {
        skyTop: "#2b1d47",
        skyBottom: "#c46b5c",
        peakBack: "#49315e",
        peakFront: "#261a39",
        snowTint: "#ffe7df",
        accent: "#ffb36b",
        storm: 0.25,
        aurora: false
      },
      lives: 3,
      maxMistakes: null,
      gravityShift: false,
      wind: { baseX: 72, gustAmp: 46, freq: 0.85, erratic: false, label: "STRONG" },
      start: { x: 120, y: 455 },
      station: { x: 1030, y: 375, w: 110, h: 90 },
      cables: [
        { x1: 80, y1: 265, x2: 1120, y2: 265, swayAmp: 18, swayFreq: 1.6 },
        { x1: 80, y1: 465, x2: 1120, y2: 465, swayAmp: 16, swayFreq: 1.35 }
      ],
      platforms: [
        { x: 65, y: 495, w: 185, h: 24, type: "normal" },
        { x: 300, y: 430, w: 155, h: 22, type: "moving", moveX: 85, moveY: 0, speed: 1.15, phase: 0, unstableWind: true },
        { x: 570, y: 350, w: 165, h: 22, type: "moving", moveX: 0, moveY: 65, speed: 1.35, phase: 1.2, unstableWind: true },
        { x: 785, y: 465, w: 345, h: 24, type: "normal" }
      ],
      gears: [
        {
          id: "L3-G1",
          label: "Valley East",
          x: 415,
          y: 265,
          radius: 58,
          speed: 1.85,
          gateAngle: -Math.PI / 2,
          safeArc: 1.05
        },
        {
          id: "L3-G2",
          label: "Gondola Drive",
          x: 845,
          y: 265,
          radius: 58,
          speed: -2.05,
          gateAngle: -Math.PI / 2,
          safeArc: 1.02
        }
      ],
      hazards: [
        { x: 260, y: 582, w: 510, h: 28, type: "spikes" }
      ]
    },

    // =========================================================================
    // LEVEL 4 – Gravity Shift Mountain
    // =========================================================================
    {
      id: 4,
      name: "Gravity Shift Mountain",
      subtitle: "Gravity rotates 90° clockwise after every 5th player action!",
      tutorialText: "GRAVITY SHIFT ACTIVE: Every 5 actions (Move / Flash) rotates gravity 90° clockwise!",
      theme: {
        skyTop: "#0e153a",
        skyBottom: "#2a4c7e",
        peakBack: "#1c2d5c",
        peakFront: "#0e1a3d",
        snowTint: "#d9f0ff",
        accent: "#88f7ff",
        storm: 0.15,
        aurora: true
      },
      lives: 3,
      maxMistakes: null,
      gravityShift: true,
      wind: { baseX: -28, gustAmp: 15, freq: 0.65, erratic: false, label: "MODERATE" },
      start: { x: 130, y: 475 },
      station: { x: 1020, y: 170, w: 110, h: 90 },
      cables: [
        { x1: 80, y1: 215, x2: 1120, y2: 215, swayAmp: 7, swayFreq: 1.0 },
        { x1: 80, y1: 455, x2: 1120, y2: 455, swayAmp: 7, swayFreq: 1.2 }
      ],
      platforms: [
        { x: 65, y: 515, w: 230, h: 24, type: "wall" },
        { x: 370, y: 310, w: 26, h: 220, type: "wall" },
        { x: 520, y: 165, w: 240, h: 24, type: "wall" },
        { x: 760, y: 290, w: 26, h: 220, type: "wall" },
        { x: 910, y: 260, w: 235, h: 24, type: "wall" },
        { x: 500, y: 495, w: 210, h: 24, type: "wall" }
      ],
      gears: [
        {
          id: "L4-G1",
          label: "West Axis",
          x: 280,
          y: 255,
          radius: 56,
          speed: 1.95,
          gateAngle: -Math.PI / 2,
          safeArc: 1.05
        },
        {
          id: "L4-G2",
          label: "East Axis",
          x: 865,
          y: 410,
          radius: 56,
          speed: -2.15,
          gateAngle: -Math.PI / 2,
          safeArc: 1.02
        }
      ],
      hazards: [
        { x: 560, y: 350, w: 68, h: 26, type: "drone", moveX: 0, moveY: 95, speed: 1.4, phase: 0 }
      ]
    },

    // =========================================================================
    // LEVEL 5 – Twin Gear Station
    // =========================================================================
    {
      id: 5,
      name: "Twin Gear Station",
      subtitle: "Freeze both synchronized gears within the timing window while dodging patrol weights.",
      tutorialText: "TWIN SYNC: Flashing Gear A starts a 6.5s sync timer — freeze Gear B before it expires!",
      theme: {
        skyTop: "#1a243b",
        skyBottom: "#4e6d88",
        peakBack: "#2d3c56",
        peakFront: "#182234",
        snowTint: "#eef5fa",
        accent: "#ffd15c",
        storm: 0.25,
        aurora: false
      },
      lives: 3,
      maxMistakes: null,
      gravityShift: false,
      wind: { baseX: 45, gustAmp: 24, freq: 0.8, erratic: false, label: "BRISK" },
      start: { x: 120, y: 465 },
      station: { x: 1030, y: 425, w: 110, h: 90 },
      cables: [
        { x1: 80, y1: 270, x2: 1120, y2: 270, swayAmp: 10, swayFreq: 1.3 },
        { x1: 80, y1: 445, x2: 1120, y2: 445, swayAmp: 8, swayFreq: 1.1 }
      ],
      platforms: [
        { x: 65, y: 505, w: 205, h: 24, type: "normal" },
        { x: 325, y: 430, w: 200, h: 22, type: "normal" },
        { x: 590, y: 430, w: 210, h: 22, type: "normal" },
        { x: 870, y: 515, w: 270, h: 24, type: "normal" },
        { x: 465, y: 295, w: 195, h: 20, type: "moving", moveX: 60, moveY: 0, speed: 1.25, phase: 0.4, unstableWind: false }
      ],
      gears: [
        {
          id: "L5-G1",
          label: "Twin Alpha",
          x: 405,
          y: 255,
          radius: 56,
          speed: 2.1,
          gateAngle: -Math.PI / 2,
          safeArc: 0.96,
          syncGroup: "twin1",
          syncTime: 6.5
        },
        {
          id: "L5-G2",
          label: "Twin Beta",
          x: 735,
          y: 255,
          radius: 56,
          speed: -2.1,
          gateAngle: -Math.PI / 2,
          safeArc: 0.96,
          syncGroup: "twin1",
          syncTime: 6.5
        }
      ],
      hazards: [
        { x: 565, y: 345, w: 46, h: 24, type: "drone", moveX: 0, moveY: 110, speed: 1.85, phase: 0 },
        { x: 280, y: 582, w: 575, h: 28, type: "spikes" }
      ]
    },

    // =========================================================================
    // LEVEL 6 – Frozen Peak
    // =========================================================================
    {
      id: 6,
      name: "Frozen Peak",
      subtitle: "Slippery ice platforms, snowstorm flurries, and faster gears with tighter safe windows.",
      tutorialText: "ICE HAZARD: Frosted platforms are extra slippery! Account for momentum before flashing.",
      theme: {
        skyTop: "#0a2a3e",
        skyBottom: "#5ba4c7",
        peakBack: "#225777",
        peakFront: "#11374f",
        snowTint: "#ffffff",
        accent: "#7df4ff",
        storm: 0.85,
        aurora: false
      },
      lives: 3,
      maxMistakes: null,
      gravityShift: false,
      wind: { baseX: -85, gustAmp: 38, freq: 1.1, erratic: false, label: "BLIZZARD" },
      start: { x: 120, y: 460 },
      station: { x: 1030, y: 210, w: 110, h: 90 },
      cables: [
        { x1: 80, y1: 235, x2: 1120, y2: 235, swayAmp: 14, swayFreq: 1.8 },
        { x1: 80, y1: 420, x2: 1120, y2: 420, swayAmp: 14, swayFreq: 1.6 }
      ],
      platforms: [
        { x: 65, y: 500, w: 205, h: 24, type: "ice" },
        { x: 315, y: 465, w: 215, h: 22, type: "ice" },
        { x: 580, y: 430, w: 210, h: 22, type: "ice" },
        { x: 430, y: 300, w: 220, h: 22, type: "ice" },
        { x: 745, y: 300, w: 395, h: 24, type: "ice" }
      ],
      gears: [
        {
          id: "L6-G1",
          label: "Frost Rim",
          x: 270,
          y: 255,
          radius: 54,
          speed: 2.35,
          gateAngle: -Math.PI / 2,
          safeArc: 0.88
        },
        {
          id: "L6-G2",
          label: "Glacier Core",
          x: 560,
          y: 225,
          radius: 54,
          speed: -2.55,
          gateAngle: -Math.PI / 2,
          safeArc: 0.86
        },
        {
          id: "L6-G3",
          label: "Peak Lock",
          x: 865,
          y: 410,
          radius: 54,
          speed: 2.7,
          gateAngle: -Math.PI / 2,
          safeArc: 0.84
        }
      ],
      hazards: [
        { x: 340, y: 582, w: 500, h: 28, type: "spikes" }
      ]
    },

    // =========================================================================
    // LEVEL 7 – Stormy Cable Crossing
    // =========================================================================
    {
      id: 7,
      name: "Stormy Cable Crossing",
      subtitle: "Three swaying cable lanes, powerful gale winds, and rapidly modulating gear speeds.",
      tutorialText: "STORM ALERT: Gear speeds surge dynamically across 3 cable lanes. Time your flash on the rhythm!",
      theme: {
        skyTop: "#0c1322",
        skyBottom: "#2a415e",
        peakBack: "#18273e",
        peakFront: "#0d1626",
        snowTint: "#cde6ff",
        accent: "#5ce1ff",
        storm: 0.95,
        aurora: false,
        lightning: true
      },
      lives: 3,
      maxMistakes: null,
      gravityShift: false,
      wind: { baseX: 112, gustAmp: 58, freq: 1.35, erratic: false, label: "GALE" },
      start: { x: 115, y: 490 },
      station: { x: 1030, y: 175, w: 110, h: 88 },
      cables: [
        { x1: 75, y1: 185, x2: 1125, y2: 185, swayAmp: 20, swayFreq: 2.0 },
        { x1: 75, y1: 340, x2: 1125, y2: 340, swayAmp: 22, swayFreq: 1.85 },
        { x1: 75, y1: 495, x2: 1125, y2: 495, swayAmp: 18, swayFreq: 2.2 }
      ],
      platforms: [
        { x: 65, y: 530, w: 185, h: 22, type: "normal" },
        { x: 295, y: 470, w: 155, h: 20, type: "moving", moveX: 65, moveY: 0, speed: 1.45, phase: 0, unstableWind: true },
        { x: 525, y: 375, w: 165, h: 20, type: "moving", moveX: 0, moveY: 55, speed: 1.65, phase: 1.5, unstableWind: true },
        { x: 745, y: 295, w: 155, h: 20, type: "moving", moveX: 55, moveY: 0, speed: 1.5, phase: 0.8, unstableWind: true },
        { x: 925, y: 263, w: 220, h: 22, type: "normal" },
        { x: 220, y: 295, w: 180, h: 20, type: "normal" }
      ],
      gears: [
        {
          id: "L7-G1",
          label: "Lower Storm",
          x: 420,
          y: 495,
          radius: 52,
          speed: 2.35,
          speedMod: { amp: 1.1, freq: 1.6 },
          gateAngle: -Math.PI / 2,
          safeArc: 0.84
        },
        {
          id: "L7-G2",
          label: "Mid Surge",
          x: 640,
          y: 340,
          radius: 52,
          speed: -2.5,
          speedMod: { amp: 1.2, freq: 1.85 },
          gateAngle: -Math.PI / 2,
          safeArc: 0.82
        },
        {
          id: "L7-G3",
          label: "Upper Spire",
          x: 350,
          y: 185,
          radius: 52,
          speed: 2.6,
          speedMod: { amp: 1.15, freq: 2.0 },
          gateAngle: -Math.PI / 2,
          safeArc: 0.82
        }
      ],
      hazards: [
        { x: 800, y: 420, w: 48, h: 24, type: "drone", moveX: 85, moveY: 0, speed: 2.0, phase: 0.5 },
        { x: 255, y: 582, w: 690, h: 28, type: "spikes" }
      ]
    },

    // =========================================================================
    // LEVEL 8 – Gravity Maze
    // =========================================================================
    {
      id: 8,
      name: "Gravity Maze",
      subtitle: "Complex multi-sided platforms, sliding gear tracks, and repeated 90° gravity shifts.",
      tutorialText: "GRAVITY MAZE: Navigate split paths with 90° clockwise gravity shifts every 5 actions!",
      theme: {
        skyTop: "#190c33",
        skyBottom: "#3c266d",
        peakBack: "#2c1b54",
        peakFront: "#150b30",
        snowTint: "#ecdfff",
        accent: "#d580ff",
        storm: 0.2,
        aurora: true
      },
      lives: 3,
      maxMistakes: null,
      gravityShift: true,
      wind: { baseX: -48, gustAmp: 26, freq: 0.9, erratic: false, label: "SWIRLING" },
      start: { x: 120, y: 490 },
      station: { x: 1025, y: 455, w: 110, h: 88 },
      cables: [
        { x1: 75, y1: 195, x2: 1125, y2: 195, swayAmp: 9, swayFreq: 1.2 },
        { x1: 75, y1: 420, x2: 1125, y2: 420, swayAmp: 9, swayFreq: 1.5 }
      ],
      platforms: [
        { x: 65, y: 530, w: 205, h: 22, type: "wall" },
        { x: 285, y: 270, w: 24, h: 220, type: "wall" },
        { x: 350, y: 170, w: 220, h: 22, type: "wall" },
        { x: 575, y: 260, w: 24, h: 220, type: "wall" },
        { x: 650, y: 455, w: 210, h: 22, type: "wall" },
        { x: 855, y: 200, w: 24, h: 205, type: "wall" },
        { x: 930, y: 542, w: 220, h: 22, type: "wall" },
        { x: 650, y: 170, w: 170, h: 22, type: "wall" }
      ],
      gears: [
        {
          id: "L8-G1",
          label: "North Node",
          x: 465,
          y: 280,
          radius: 50,
          speed: 2.5,
          gateAngle: -Math.PI / 2,
          safeArc: 0.8
        },
        {
          id: "L8-G2",
          label: "Rail Sheave",
          x: 720,
          y: 315,
          radius: 50,
          speed: -2.65,
          rail: { dx: 95, dy: 0, speed: 0.95, phase: 0 },
          gateAngle: -Math.PI / 2,
          safeArc: 0.78
        },
        {
          id: "L8-G3",
          label: "Vault Lock",
          x: 425,
          y: 485,
          radius: 50,
          speed: 2.8,
          gateAngle: -Math.PI / 2,
          safeArc: 0.78
        }
      ],
      hazards: [
        { x: 185, y: 255, w: 46, h: 22, type: "drone", moveX: 0, moveY: 85, speed: 1.75, phase: 0 },
        { x: 940, y: 275, w: 46, h: 22, type: "drone", moveX: 80, moveY: 0, speed: 1.9, phase: 1.1 }
      ]
    },

    // =========================================================================
    // LEVEL 9 – Extreme Sheave Challenge
    // =========================================================================
    {
      id: 9,
      name: "Extreme Sheave Challenge",
      subtitle: "Unpredictable shifting winds, narrow safe gaps, and strict 3-mistake limit.",
      tutorialText: "EXTREME PRECISION: Narrow safe gaps & erratic winds! Misfiring on RED costs 1 life (3 mistakes max).",
      theme: {
        skyTop: "#2b0d1f",
        skyBottom: "#9e3746",
        peakBack: "#4d1b31",
        peakFront: "#260d19",
        snowTint: "#ffdbe2",
        accent: "#ff8c61",
        storm: 0.6,
        aurora: false
      },
      lives: 3,
      maxMistakes: 3,
      gravityShift: false,
      wind: { baseX: 90, gustAmp: 95, freq: 1.4, erratic: true, label: "ERRATIC" },
      start: { x: 115, y: 475 },
      station: { x: 1030, y: 215, w: 110, h: 88 },
      cables: [
        { x1: 75, y1: 205, x2: 1125, y2: 205, swayAmp: 22, swayFreq: 2.1 },
        { x1: 75, y1: 355, x2: 1125, y2: 355, swayAmp: 24, swayFreq: 1.9 },
        { x1: 75, y1: 495, x2: 1125, y2: 495, swayAmp: 20, swayFreq: 2.3 }
      ],
      platforms: [
        { x: 65, y: 515, w: 180, h: 22, type: "normal" },
        { x: 290, y: 455, w: 165, h: 20, type: "moving", moveX: 70, moveY: 0, speed: 1.65, phase: 0, unstableWind: true },
        { x: 525, y: 385, w: 160, h: 20, type: "normal" },
        { x: 745, y: 325, w: 155, h: 20, type: "moving", moveX: 0, moveY: 60, speed: 1.8, phase: 1.0, unstableWind: true },
        { x: 920, y: 303, w: 225, h: 22, type: "normal" },
        { x: 280, y: 265, w: 170, h: 20, type: "normal" }
      ],
      gears: [
        {
          id: "L9-G1",
          label: "Razor West",
          x: 365,
          y: 205,
          radius: 52,
          speed: 2.95,
          gateAngle: -Math.PI / 2,
          safeArc: 0.68
        },
        {
          id: "L9-G2",
          label: "Shear Core",
          x: 610,
          y: 495,
          radius: 52,
          speed: -3.2,
          speedMod: { amp: 0.95, freq: 1.9 },
          gateAngle: -Math.PI / 2,
          safeArc: 0.66
        },
        {
          id: "L9-G3",
          label: "Summit Gate",
          x: 840,
          y: 205,
          radius: 52,
          speed: 3.35,
          gateAngle: -Math.PI / 2,
          safeArc: 0.66
        }
      ],
      hazards: [
        { x: 485, y: 270, w: 46, h: 22, type: "drone", moveX: 90, moveY: 0, speed: 2.2, phase: 0 },
        { x: 255, y: 582, w: 690, h: 28, type: "spikes" }
      ]
    },

    // =========================================================================
    // LEVEL 10 – Final Mountain Escape
    // =========================================================================
    {
      id: 10,
      name: "Final Mountain Escape",
      subtitle: "4 gear mechanisms, 3 cable lanes, continuous crosswinds & gravity shifts!",
      tutorialText: "FINAL ESCAPE: Sync Twin Alpha/Beta, lock all 4 sheave gears amid gravity shifts & crosswinds, and reach the Summit!",
      theme: {
        skyTop: "#060e24",
        skyBottom: "#1b4a78",
        peakBack: "#122a4e",
        peakFront: "#09172e",
        snowTint: "#eefaff",
        accent: "#ffd15c",
        storm: 0.65,
        aurora: true,
        lightning: true
      },
      lives: 4,
      maxMistakes: null,
      gravityShift: true,
      wind: { baseX: 96, gustAmp: 48, freq: 1.25, erratic: true, label: "SUMMIT GALE" },
      start: { x: 115, y: 495 },
      station: { x: 1030, y: 155, w: 115, h: 92, isSummit: true },
      cables: [
        { x1: 70, y1: 185, x2: 1130, y2: 185, swayAmp: 18, swayFreq: 1.9 },
        { x1: 70, y1: 340, x2: 1130, y2: 340, swayAmp: 20, swayFreq: 1.65 },
        { x1: 70, y1: 495, x2: 1130, y2: 495, swayAmp: 16, swayFreq: 2.1 }
      ],
      platforms: [
        { x: 65, y: 535, w: 190, h: 22, type: "wall" },
        { x: 285, y: 285, w: 22, h: 195, type: "wall" },
        { x: 350, y: 450, w: 185, h: 22, type: "wall" },
        { x: 560, y: 245, w: 22, h: 195, type: "wall" },
        { x: 625, y: 185, w: 195, h: 22, type: "wall" },
        { x: 635, y: 450, w: 185, h: 22, type: "wall" },
        { x: 845, y: 270, w: 22, h: 195, type: "wall" },
        { x: 925, y: 248, w: 225, h: 24, type: "wall" }
      ],
      gears: [
        {
          id: "L10-G1",
          label: "Sync Alpha",
          x: 245,
          y: 230,
          radius: 48,
          speed: 2.65,
          gateAngle: -Math.PI / 2,
          safeArc: 0.78,
          syncGroup: "summitTwin",
          syncTime: 7.5
        },
        {
          id: "L10-G2",
          label: "Sync Beta",
          x: 470,
          y: 230,
          radius: 48,
          speed: -2.65,
          gateAngle: -Math.PI / 2,
          safeArc: 0.78,
          syncGroup: "summitTwin",
          syncTime: 7.5
        },
        {
          id: "L10-G3",
          label: "Rail Rotor",
          x: 695,
          y: 340,
          radius: 48,
          speed: 2.95,
          rail: { dx: 95, dy: 0, speed: 1.05, phase: 0 },
          gateAngle: -Math.PI / 2,
          safeArc: 0.74
        },
        {
          id: "L10-G4",
          label: "Summit Core",
          x: 960,
          y: 455,
          radius: 52,
          speed: -3.1,
          speedMod: { amp: 0.95, freq: 1.7 },
          gateAngle: -Math.PI / 2,
          safeArc: 0.74
        }
      ],
      hazards: [
        { x: 435, y: 340, w: 44, h: 22, type: "drone", moveX: 0, moveY: 75, speed: 1.9, phase: 0 },
        { x: 760, y: 495, w: 44, h: 22, type: "drone", moveX: 80, moveY: 0, speed: 2.1, phase: 1.2 },
        { x: 265, y: 584, w: 660, h: 26, type: "spikes" }
      ]
    }
  ];

  global.CSSG = global.CSSG || {};
  global.CSSG.LEVELS = LEVELS;
})(window);
