# After Effects Graph-Editor 3D Camera Choreography

Great coding typography feels like an elite After Effects 3D camera operator filming a physical dark studio monitor — **not** a robotic linear keyframe slideshow and **never** chaotic *jedag-jedug* beat-zoom pumping.

## 1. The 4 Graph-Editor Speed Curves

Every keyframe in `CAMERA_SHOTS` specifies a `curve` that governs motion toward the next shot:

| Curve | Math Profile | Best Used For | Visual Feel |
| :--- | :--- | :--- | :--- |
| **`snapOut`** | Soft exponential ease-out (`1 - 2^(-7.2u)`) | Opening dive, hook entry, dramatic close-up landings | Explosive arrival that glides effortlessly into a still macro hold |
| **`whip`** | Quintic S-curve (`easeInOutQuint`) + peak `whipEnergy` | Bar changes, act transitions, big line jumps | Fast swoosh through the middle with crisp directional shutter blur, silky settle |
| **`zolly`** | Cubic S-curve with **opposing `dist` & `fov`** | Peak heartbreak / chorus emotional lines | **Hitchcock Vertigo Dolly-Zoom** (`dist` pulls IN `345 -> 222` while `fov` widens `35 -> 49`) — intense cinematic tension! |
| **`float`** | Multi-axis Catmull-Rom spline | Continuous lyric reading & chorus drift | Weightless Steadicam orbit across the curved glass |

## 2. Camera Parameter Guardrails

- **`dist` (Distance to Focus Point)**:
  - Extreme Macro: `218 – 260` (single hero phrase fills screen, f/1.4 bokeh melts neighboring lines)
  - Standard Reading: `270 – 345` (comfortable 2–3 line context with crisp readability)
  - IntelliSense / Wide Context: `375 – 495` (shows autocomplete popup or full code block)
  - Act Flyover / Intro / Outro: `620 – 840` (reveals full curved OLED monitor bezel, sidebar, terminal & branding)
- **`yaw` (Horizontal Orbit Angle, radians)**: `-0.52` to `+0.52` (`±30°`). Alternate left-to-right across phrases (`-0.46 -> +0.42`) to showcase the 1800R monitor curvature and shallow DOF falloff.
- **`pitch` (Vertical Angle, radians)**: `-0.22` (low-angle hero tower) to `+0.30` (high-angle desk flyover).
- **`roll` (Dutch Tilt, radians)**: `-0.16` to `+0.16` (`±9°`). Couple roll gently with yaw (`yaw < 0` → slight negative roll) so banking feels physical.
- **`fov` (Field of View, degrees)**: Normally `36° – 46°`; push up to `49°` only during a `zolly` vertigo shot.
- **`trackX`**: `0.88 – 0.96` during close-ups (locks camera smoothly onto the moving typing caret), dropping to `0.25 – 0.45` during wide flyovers so the whole IDE window centers gracefully.

## 3. Velocity-Adaptive Steadicam Damping

The engine runs a frame-rate-independent Steadicam damper whose stiffness increases automatically when `whipEnergy` rises:
- During `whip` / `snapOut`: tight response preserves crisp After Effects speed-graph snap and triggers real directional shutter motion blur.
- During `float`: softer damping creates buttery, cinematic inertia with zero micro-jitter.

## 4. Musical Motivation vs. Anti-Jedag-Jedug Rule

- **DO**: Place `IMPACT_TIMES` (`{ t, s }`) ONLY on genuine emotional vocal peaks or snare drops (typically 8–12 moments in a 36s edit). Each impact triggers a restrained micro-recoil + subtle chromatic pulse.
- **DO**: Place `ERROR_GLITCH_WINDOWS` (`0.15s – 0.25s`) ONLY when a diagnostic error squiggle, live-replace commit, or emotional rupture occurs.
- **DO NOT**: Pump zoom in-and-out on every quarter-note beat (*jedag-jedug*). Dark aesthetic edits lose all cinematic emotion when the camera bounces mechanically like a club template.
- **DO NOT**: Leave the camera static for >2.5 seconds — even during holds, maintain slow continuous `float` drift across `yaw` and `dist`.

## 5. Recommended 4-Act Edit Pacing (30s–40s Short-Form)

1. **Act I — Hook Reveal (0–22%)**: High-tilt wide monitor reveal (`dist 790`) → `snapOut` dive into Line 02 → `zolly` vertigo push on the first emotional punchline.
2. **Act II — Kinetic Flow & UI Storytelling (22–50%)**: Counter-orbit `whip` transitions across left/right `yaw`, showcasing a 3D **IntelliSense autocomplete** acceptance and diagnostic badge.
3. **Act III — Grand Flyover & Live-Replace Drop (50–75%)**: Wide bar-boundary flyover (`dist 640`) + rack-focus pull → explosive `snapOut` dive into the chorus hook with a **Live Selection & Replace** right on the key lyric!
4. **Act IV — Climax & Quiet Outro (75–100%)**: Tight macro `zolly` on the climax line, final IntelliSense or comment echo (`// ...`), and slow poetic `float` pull-back into pure `#000000` OLED darkness.
