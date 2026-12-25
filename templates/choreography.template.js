// ============================================================================
// VS CODE LYRIC STUDIO — BACKBURNER-GRADE TIKTOK-PRO TEMPLATE (36s DEFAULT)
// Hand-author EVERY song's LINES, CAMERA_SHOTS, IMPACT_TIMES, and TERMINAL_LOGS
// synced to THAT song's Whisper word timestamps. NEVER copy-paste another song's
// timestamps and NEVER generate LINES with a repetitive l("...") loop!
//
// QUALITY GATE v2.0 CHECKLIST (run `node scripts/lint_choreography.mjs`):
//   - Expressive multi-color TypeScript (>= 5 semantic syntax classes, varied indents & blank stanza lines)
//   - >= 8 hero tokens (1.15-1.55) for OLED bloom + >= 2 snapIn accepts
//   - >= 2 ghostText [Tab] (>= 4 chars, >= 0.35s), >= 4 selectAt (0.8-1.6s),
//     >= 2 tooltip (>= 1.2s), >= 1 autocomplete (>= 3 items + camera pullback dist 345-385, panBiasY -32),
//     >= 1 liveReplace (real contrast word >= 3 chars), >= 1 badge + squiggle
//   - Camera synced to THIS song's line starts/heroes (dist 212-265 macro + 1-2 wide flyovers)
//   - Mandatory Terminal Dive ending (panBiasY: -215, dist: 245-268) + glitch + wide pull-out
// ============================================================================

export const META = {
  title: 'songTitle.ts',       // Active VS Code filename in tab, Explorer & titlebar
  artist: 'Artist Name',       // Artist credit
  author: 'SONG TITLE',        // Song title in CAPS (never a seller watermark)
  brandTab: 'artist.ts',       // Secondary open tab filename
  fnName: 'iconicLyricPhrase', // Function name shown in Breadcrumbs
  width: 720,
  height: 1280,
  fps: 24,
  duration: 36.0,              // Default sweet spot: 32-40s (or user-requested duration)
  get totalFrames() { return Math.round(this.duration * this.fps); },
  bpm: 96.0,                   // Measured by scripts/extract_audio_beats.mjs
  beatPhase: 0.25,             // Measured by scripts/extract_audio_beats.mjs
  gitBumpAt: 26.45,            // Timestamp when liveReplace commits
  errorTimes: [5.70, 14.20, 21.10],
  clearErrorAt: 33.85,         // Clears errors to 0 when terminal finishes `bun run`
  // ── IDE identity ──
  fileIcon: 'TS',
  langLabel: 'TypeScript',
  tabIconCol: '#fbbf24',
  tab2IconCol: '#fb7185',
  accentCol: '#fbbf24',
  // ── TikTok-Pro Signature UI (KEEP THESE FOR HIGH-CONTRAST OLED POP!) ──
  caretFlare: true,
  termTabs: ['PROBLEMS', 'OUTPUT', 'TERMINAL', 'DEBUG CONSOLE'],
  statusBarBg: '#d4a017',            // Warm gold status bar (high contrast!)
  statusBranchBg: 'rgba(0,0,0,0.18)',
  statusBarDarkText: true,
  statusBranch: '⎇ main*',
  // ── Mood & highlight ──
  moodShift: [27.5, 33.2],
  flareWindow: [28.5, 29.8, 31.8, 33.0],
  highlightWord: 'climax',
  highlightAt: 30.2,
  // ── Look knobs ──
  blurAmount: 1.45,
  monitorFx: 1.0,
  darkFx: 0.35,                // 0.35 = punchy warm OLED cinema; keep darkDesat: 0!
  darkDesat: 0.0,
  camBold: 1.65,               // Bold cinema handheld + impact punch
  // ── Editor scroll ──
  scrollKeepRow: 14,
  seed: 2026,
};

// Warm Cinema High-Contrast Syntax Palette (Orange / Gold / Coral / Electric Teal)
export const PALETTE = {
  kw: '#ff6b35',       // vivid warm orange (export, async, function, while, return)
  fn: '#fbbf24',       // electric amber-gold (methods & hero calls)
  obj: '#f8fafc',      // crisp OLED white (i, you, we, my)
  strGold: '#fb7185',  // warm coral-rose strings (hero hook lyrics)
  strGreen: '#34d399', // bright emerald strings
  teal: '#2dd4bf',     // cyan-teal accents & selection highlights
  orange: '#fb923c',   // warm amber variables
  danger: '#ff4d6d',   // crimson emotional peak tokens
  white: '#f1f5f9',
  punct: '#94a3b8',
  brGold: '#fbbf24',
  brViolet: '#f472b6',
  brCyan: '#2dd4bf',
  comment: '#64748b',
  backing: '#fb7185',
  gutter: '#334155',
  gutterAct: '#94a3b8',
};

export const EXPLORER_FILES = [
  { indent: 1, icon: '▾', iconCol: '#fbbf24', name: 'src', col: '#e2e8f0' },
  { indent: 2, icon: 'TS', iconCol: '#fbbf24', name: META.title, col: '#ffffff', active: true, git: 'M' },
  { indent: 2, icon: 'TS', iconCol: '#fb7185', name: META.brandTab, col: '#94a3b8' },
  { indent: 2, icon: 'TS', iconCol: '#2dd4bf', name: 'memories.d.ts', col: '#64748b' },
  { indent: 1, icon: '{}', iconCol: '#fb923c', name: 'package.json', col: '#64748b' },
  { indent: 1, icon: 'M↓', iconCol: '#61afef', name: 'README.md', col: '#64748b' },
];

export const TERMINAL_LOGS = [
  { t0: 5.75,  t1: 6.20,  prefix: 'warn  ', pCol: '#fbbf24', text: 'ln 3: ts(6133): heart never learned', col: '#cbd5e1' },
  { t0: 14.25, t1: 14.75, prefix: 'error ', pCol: '#ff4d6d', text: 'ln 6: memory is undefined', col: '#fca5a5' },
  { t0: 32.75, t1: 33.62, prefix: '~/song → ', pCol: '#2dd4bf', text: `bun run ${META.title}`, col: '#ffffff' },
  { t0: 33.88, t1: 34.12, prefix: '✓ ', pCol: '#34d399', text: 'done — 0 errors', col: '#34d399' },
];

export const IMPACT_TIMES = [
  { t: 0.80,  s: 0.95 },
  { t: 2.34,  s: 1.25 },
  { t: 5.66,  s: 1.28 },
  { t: 13.12, s: 1.30 },
  { t: 18.40, s: 1.24 },
  { t: 26.40, s: 1.38 },
  { t: 30.20, s: 1.50 },
  { t: 33.68, s: 1.40 },
];

export const ERROR_GLITCH_WINDOWS = [
  { t0: 5.68,  t1: 5.88,  strength: 0.85 },
  { t0: 26.36, t1: 26.54, strength: 0.82 },
  { t0: 33.64, t1: 33.88, strength: 0.95 }, // Terminal execution glitch!
];

export const RACK_FOCUS_WINDOWS = [
  { t0: 0.00,  t1: 0.55,  shift: 58.0, mode: 'intro' },
  { t0: 10.40, t1: 11.40, shift: 64.0 },
  { t0: 22.80, t1: 23.60, shift: 60.0 },
  { t0: 34.20, t1: 36.00, shift: 62.0, mode: 'outro' },
];

const tok = (text, color, t0, t1, opts = {}) => ({ text, color, t0, t1, ...opts });

// Backburner-grade expressive multi-color TypeScript lines (passes lint_choreography v2.0 with 0 errors)
export const LINES = [
  {
    num: '01', indent: 0, cursorColor: '#ff6b35',
    tokens: [
      tok('async ', 'kw', 0.05, 0.20),
      tok('function ', 'kw', 0.20, 0.36),
      tok(META.fnName, 'fn', 0.36, 0.62, { hero: 0.95 }),
      tok('() ', 'brGold', 0.62, 0.70),
      tok('{', 'brViolet', 0.70, 0.76),
    ],
  },
  {
    num: '02', indent: 2, cursorColor: '#fbbf24',
    ghostText: { colStart: 15, text: '"fast learner");', tGhostStart: 1.90, tAccept: 2.34 },
    tokens: [
      tok('i', 'obj', 0.80, 1.15),
      tok('.', 'punct', 1.15, 1.25),
      tok('thought', 'fn', 1.35, 1.82, { hero: 0.90 }),
      tok('(', 'brGold', 1.82, 1.90),
      tok('was', 'orange', 1.90, 2.22),
      tok(', ', 'punct', 2.22, 2.30),
      tok('"fast learner"', 'strGold', 2.34, 3.40, { hero: 1.28, snapIn: true }),
      tok(');', 'brGold', 3.40, 3.54),
    ],
  },
  {
    num: '03', indent: 2, cursorColor: '#fb7185',
    squiggle: { startChar: 10, endChar: 20, tStart: 5.66, color: '#ff4d6d' },
    badge: { text: '⊗ error: never learned', tStart: 5.85, color: '#ff4d6d' },
    tokens: [
      tok('but', 'kw', 3.80, 4.30),
      tok('.', 'punct', 4.30, 4.36),
      tok('guess', 'fn', 4.36, 4.75),
      tok('(', 'brGold', 4.75, 4.82),
      tok('i.wont', 'obj', 4.82, 5.58),
      tok('.', 'punct', 5.58, 5.64),
      tok('everMind', 'danger', 5.66, 6.60, { hero: 1.30, selectAt: 5.90, selectUntil: 7.40, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 6.60, 6.72),
    ],
  },
  {
    num: '04', indent: 2, cursorColor: '#2dd4bf',
    tooltip: { colStart: 6, text: 'memory: ', typeText: 'never', t0: 7.40, t1: 10.10, borderCol: '#2dd4bf', typeCol: '#fb7185' },
    tokens: [
      tok('while ', 'kw', 6.95, 7.55),
      tok('(', 'brGold', 7.55, 7.62),
      tok('i.hold', 'fn', 7.62, 8.55, { hero: 1.25 }),
      tok('(', 'brGold', 8.55, 8.62),
      tok('"the silence"', 'strGreen', 8.62, 9.85, { selectAt: 8.80, selectUntil: 10.20, selectCol: '#2dd4bf' }),
      tok('))', 'brGold', 9.85, 10.05),
    ],
  },
  { num: '05', blank: true, indent: 0, tokens: [] },
  {
    num: '06', indent: 2, cursorColor: '#fbbf24',
    autocomplete: {
      anchorChar: 14,
      tOpen: 12.20,
      tSelect: 12.70,
      tAccept: 13.12,
      items: [
        { kind: 'ƒ', color: '#fbbf24', label: 'your.name', sig: 'Memory' },
        { kind: '□', color: '#2dd4bf', label: 'your.voice', sig: 'Echo' },
        { kind: '◇', color: '#fb7185', label: 'myself', sig: 'boolean' },
      ],
    },
    tokens: [
      tok('maybe', 'kw', 11.40, 11.88),
      tok('.', 'punct', 11.88, 11.92),
      tok('blame', 'danger', 11.92, 12.18, { hero: 1.25 }),
      tok('(', 'brGold', 12.18, 12.22),
      tok('your.name', 'fn', 13.12, 14.05, { hero: 1.28, snapIn: true, selectAt: 13.20, selectUntil: 15.00, selectCol: '#2dd4bf' }),
      tok(')', 'brGold', 14.05, 14.15),
    ],
  },
  {
    num: '07', indent: 4, cursorColor: '#ff4d6d',
    tokens: [
      tok('.', 'punct', 14.35, 14.42),
      tok('bleeding', 'danger', 14.42, 15.65, { hero: 1.30 }),
      tok('(', 'brGold', 15.65, 15.72),
      tok('into', 'kw', 15.72, 16.45),
      tok(', ', 'punct', 16.45, 16.52),
      tok('my.stride', 'strGold', 16.52, 17.80, { hero: 1.20 }),
      tok(');', 'brGold', 17.80, 17.95),
    ],
  },
  {
    num: '08', indent: 2, cursorColor: '#2dd4bf',
    tooltip: { colStart: 8, text: 'eyes: ', typeText: 'Wandering[]', t0: 19.10, t1: 21.80, borderCol: '#fbbf24', typeCol: '#fbbf24' },
    tokens: [
      tok('const ', 'kw', 18.20, 18.90),
      tok('eyes', 'teal', 18.90, 19.65),
      tok(' = ', 'punct', 19.65, 19.80),
      tok('"wandering"', 'strGold', 19.80, 21.45, { hero: 1.25, selectAt: 20.10, selectUntil: 22.00, selectCol: '#2dd4bf' }),
      tok(';', 'brGold', 21.45, 21.60),
    ],
  },
  { num: '09', blank: true, indent: 0, tokens: [] },
  {
    num: '10', indent: 2, cursorColor: '#34d399',
    liveReplace: {
      colStart: 12,
      oldText: '"fine"',
      oldColor: 'orange',
      tOldStart: 25.55,
      tOldEnd: 26.02,
      tSelectStart: 26.10,
      tReplaceAt: 26.40,
    },
    tokens: [
      tok('while ', 'kw', 24.00, 24.75),
      tok('(!', 'brGold', 24.75, 24.85),
      tok('i.feel', 'fn', 24.85, 25.50),
      tok('(', 'brGold', 25.50, 25.55),
      tok('"alive"', 'strGreen', 26.40, 27.60, { hero: 1.42, snapIn: true }),
      tok(')) {', 'brGold', 27.60, 27.78),
    ],
  },
  {
    num: '11', indent: 4, cursorColor: '#ff4d6d',
    ghostText: { colStart: 21, text: '"climax");', tGhostStart: 29.65, tAccept: 30.20 },
    tokens: [
      tok('return ', 'kw', 28.00, 28.65),
      tok('burning', 'danger', 28.65, 29.40, { hero: 1.48, selectAt: 28.85, selectUntil: 31.80, selectCol: '#2dd4bf' }),
      tok('(', 'brGold', 29.40, 29.46),
      tok('your', 'obj', 29.46, 29.62),
      tok(', ', 'punct', 29.62, 29.65),
      tok('"climax"', 'strGold', 30.20, 31.95, { hero: 1.52, snapIn: true }),
      tok(');', 'brGold', 31.95, 32.15),
    ],
  },
  {
    num: '12', indent: 2, cursorColor: '#fbbf24',
    tokens: [
      tok('}', 'brViolet', 32.22, 32.34),
      tok(' // end while', 'comment', 32.34, 32.46, { italic: true }),
    ],
  },
  {
    num: '13', indent: 0, cursorColor: '#ff6b35',
    tokens: [
      tok('}', 'brViolet', 32.50, 32.64),
    ],
  },
];

// Song-Synced Graph-Editor 3D Camera Choreography (macro 212-265 + IntelliSense pullback + Terminal Dive!)
export const CAMERA_SHOTS = [
  // Act I: Dramatic wide intro -> snapOut macro dive
  { t: 0.00,  dist: 760, yaw: -0.34, pitch:  0.18, roll: -0.06, fov: 44, trackX: 0.28, panBiasX:  18, panBiasY: -40, curve: 'snapOut' },
  { t: 0.80,  dist: 245, yaw: -0.38, pitch: -0.04, roll: -0.09, fov: 40, trackX: 0.94, panBiasX:  16, panBiasY:   4, curve: 'float' },
  { t: 2.34,  dist: 218, yaw:  0.24, pitch: -0.06, roll:  0.07, fov: 45, trackX: 0.96, panBiasX:  12, panBiasY:   2, curve: 'zolly' },
  { t: 3.80,  dist: 260, yaw: -0.44, pitch:  0.04, roll: -0.10, fov: 39, trackX: 0.92, panBiasX:  18, panBiasY:   0, curve: 'whip' },
  { t: 5.66,  dist: 222, yaw:  0.34, pitch: -0.08, roll:  0.09, fov: 46, trackX: 0.94, panBiasX:  24, panBiasY:   4, curve: 'snapOut' },
  { t: 6.95,  dist: 254, yaw: -0.36, pitch:  0.04, roll: -0.08, fov: 40, trackX: 0.92, panBiasX:  12, panBiasY:   4, curve: 'whip' },
  { t: 8.62,  dist: 220, yaw:  0.28, pitch: -0.06, roll:  0.08, fov: 46, trackX: 0.95, panBiasX:  14, panBiasY:   4, curve: 'zolly' },
  // Act II: Breather wide flyover -> IntelliSense pullback (dist 365, panBiasY -34) -> chained line whip
  { t: 10.45, dist: 560, yaw:  0.22, pitch:  0.14, roll:  0.04, fov: 42, trackX: 0.40, panBiasX:   0, panBiasY: -24, curve: 'snapOut' },
  { t: 11.40, dist: 262, yaw: -0.40, pitch: -0.02, roll: -0.09, fov: 41, trackX: 0.90, panBiasX:  16, panBiasY:  -8, curve: 'whip' },
  { t: 12.20, dist: 365, yaw: -0.22, pitch:  0.04, roll: -0.04, fov: 42, trackX: 0.78, panBiasX:  26, panBiasY: -34, curve: 'float' },
  { t: 14.35, dist: 242, yaw:  0.42, pitch: -0.06, roll:  0.10, fov: 40, trackX: 0.94, panBiasX:  12, panBiasY:   0, curve: 'whip' },
  { t: 16.52, dist: 228, yaw: -0.36, pitch: -0.05, roll: -0.08, fov: 44, trackX: 0.94, panBiasX:  16, panBiasY:   2, curve: 'float' },
  { t: 18.20, dist: 258, yaw:  0.38, pitch:  0.04, roll:  0.09, fov: 40, trackX: 0.92, panBiasX:  14, panBiasY:   2, curve: 'whip' },
  { t: 19.80, dist: 222, yaw: -0.32, pitch: -0.07, roll: -0.08, fov: 46, trackX: 0.95, panBiasX:  16, panBiasY:   4, curve: 'zolly' },
  // Act III: Second wide breather -> Live Replace & Climax Zolly
  { t: 22.80, dist: 570, yaw: -0.24, pitch:  0.15, roll: -0.04, fov: 42, trackX: 0.36, panBiasX:  10, panBiasY: -20, curve: 'snapOut' },
  { t: 24.00, dist: 254, yaw:  0.42, pitch: -0.03, roll:  0.09, fov: 40, trackX: 0.93, panBiasX:  14, panBiasY:   2, curve: 'whip' },
  { t: 26.40, dist: 224, yaw: -0.32, pitch: -0.06, roll: -0.08, fov: 47, trackX: 0.95, panBiasX:  16, panBiasY:   4, curve: 'zolly' },
  { t: 28.00, dist: 252, yaw:  0.36, pitch: -0.04, roll:  0.09, fov: 41, trackX: 0.94, panBiasX:  12, panBiasY:   4, curve: 'whip' },
  { t: 30.20, dist: 214, yaw: -0.26, pitch: -0.09, roll: -0.07, fov: 49, trackX: 0.96, panBiasX:  16, panBiasY:   8, curve: 'zolly' },
  // Act IV: MANDATORY TERMINAL DIVE ENDING (last 3-4 seconds!)
  { t: 32.68, dist: 268, yaw: -0.22, pitch: -0.04, roll: -0.05, fov: 40, trackX: 0.20, panBiasX: -48, panBiasY: -215, curve: 'whip' },
  { t: 33.45, dist: 248, yaw:  0.14, pitch: -0.02, roll:  0.03, fov: 42, trackX: 0.15, panBiasX: -28, panBiasY: -220, curve: 'float' },
  { t: 34.64, dist: 248, yaw:  0.14, pitch: -0.02, roll:  0.03, fov: 42, trackX: 0.15, panBiasX: -28, panBiasY: -220, curve: 'float' },
  { t: 35.35, dist: 690, yaw: -0.14, pitch:  0.12, roll: -0.02, fov: 43, trackX: 0.25, panBiasX:  10, panBiasY:  -45, curve: 'snapOut' },
  { t: 36.00, dist: 790, yaw: -0.22, pitch:  0.16, roll: -0.03, fov: 44, trackX: 0.25, panBiasX:  10, panBiasY:  -35, curve: 'float' },
];
