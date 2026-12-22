# Architecture, VS Code IDE Geometry & WebGL2 Shaders

This manual documents the exact engineering parameters that make the 3D VS Code coding typography engine look like a real physical 240Hz OLED monitor filmed with a cinema macro lens instead of a flat screen recording.

## 1. Physical 1800R Curved OLED Monitor Geometry

- **Curvature Constant**: `MONITOR_CURVE_K = 0.00028`
- **Formula**: `curveZ(wx) = wx * wx * MONITOR_CURVE_K`
- Shared identically between the **CPU camera focus solver** and the **GPU vertex shader** so the macro focal plane tracks the physical curved glass seamlessly with zero focus drift on extreme yaw angles (`±0.50 rad`).
- **World Coordinate Bounds (Anti-Minimap-Overlap Verified)**:
  - `IDE_LEFT = -292.0`
  - `IDE_RIGHT = 348.0` *(widened from 280 so 40+ character TypeScript lines never collide with the right-hand Minimap divider!)*
  - `IDE_TOP = 108.0`
  - `IDE_BOTTOM = -660.0`
  - `CHAR_ADV_3D = 9.0`, `LINE_STEP_3D = 25.0`, `CENTER_COL = 12.0`
- **High-DPI Offscreen Textures**:
  - IDE Shell Canvas: `SHELL_W = 2560`, `SHELL_H = 3072`
  - Per-Line Typography Canvas: `4096 × 288` (`FONT_PX = 108`, `CODE_START_PX = 280`, `BASELINE_Y = 178`, active-line highlight span `3320px`)
  - Font: `Cascadia Code` / `JetBrains Mono` / `Consolas` monospace loaded locally (`@font-face` or system fallback).

## 2. Pure `#000000` OLED Color & Zero-Gradient Law

- **Outer Space Void**: Strict `#000000` linear black. Never draw radial backdrop spotlights or tinted gradients behind the monitor.
- **VS Code Flat Surfaces**:
  - Editor Canvas: `#030406`
  - Terminal Panel: `#040508`
  - Explorer Sidebar: `#050609`
  - Activity Bar: `#06070a`
  - Titlebar & Tab Strip: `#07080c`
  - Hairline Dividers: `#161b24` (`2px` crisp solid lines)
- **One Dark Pro Syntax Palette**:
  - Keywords: `#c678dd` | Functions: `#61afef` | Objects/Vars: `#e06c75`
  - Gold Strings: `#e5c07b` | Green Strings: `#98c379` | Teal: `#56b6c2`
  - Danger/Emotional Peak: `#ff5370` | White: `#e6edf3` | Comments: `#5c6370`

## 3. Native Branding Placement (Zero Inline Clutter)

Never render fake inline GitLens attribution text (`Author, 2 mins ago`) at the end of lyric code lines — it clutters macro shots. Instead, place the creator's brand natively across 7 authentic IDE surfaces:
1. **Monitor Bottom Hardware Chin**: `<BRAND> · OLED 240Hz` (subtle matte dark engraving `#475266`)
2. **Window Titlebar Pill**: `<filename.ts> — <BRAND>`
3. **Explorer Workspace Root**: `▾ <BRAND>`
4. **Second Open Editor Tab**: `<brand>.ts`
5. **Breadcrumbs Bar**: `<BRAND> › src › <filename.ts> › ƒ <fnName>`
6. **Integrated Terminal Prompt**: `<brand>@dev ~/<BRAND> (main*) $ bun run <filename.ts>`
7. **Status Bar Profile & Right Rail**: `@<BRAND>` + live beat-synced BPM dot + right-aligned `<BRAND>`

## 4. Optical & Cinema Post-Processing Stack

1. **Analytic Anti-Moiré RGB Subpixel Lattice**: Computed in monitor surface-space with derivative-based mip fade (`fwidth`) so macro close-ups reveal real OLED R-G-B subpixel stripes while wide shots stay 100% moiré-free.
2. **32-Tap f/1.4 Bokeh Depth-of-Field**: Separable/golden-angle disc DOF focused tightly on the active typing caret's 3D world position, plus smooth optical **rack-focus pull windows** across major act transitions.
3. **Tiffen Black Pro-Mist 1/4 Delicate Diffusion**: Soft, restrained halation veil around bright syntax highlights without washing out `#000000` blacks.
4. **Kodak Vision3 Crimson Halation**: Subtle warm red-orange film scatter around high-luminance highlights.
5. **9-Tap Velocity-Coupled Shutter Motion Blur + Subtle Beat Micro-Blur**: Driven analytically by exact camera velocity during `whip` and `snapOut` transitions; snaps tack-sharp during macro reading holds.
6. **Balanced Sleek Caret**: Solid flat vertical bar (`#ffffff` / line `cursorColor`) with restrained phosphor pulse — never an oversized glowing neon block.
7. **35mm Fine Monochrome Film Grain**: Masked strictly to lit pixels (`luma > 0.02`) so empty OLED space remains dead `#000000`.

## 5. Collision Safety Checklist

- Keep line length under ~44 characters (including indent) so lines never touch the right Minimap divider.
- Keep `autocomplete.anchorChar <= 24` so the 3D IntelliSense dropdown stays cleanly inside the camera frame and clear of the Minimap.
- Keep `TERMINAL_LOGS` to 4–5 concise entries timed across the edit so rows never overflow into the bottom Status Bar.
