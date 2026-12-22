# Anti-AI-Slop & Anti-Jedag-Jedug Pro-Editor Doctrine

Distilled directly from real editorial critiques: these are the exact mistakes that make AI-generated motion graphics scream "amateur AI slop" — and the concrete fixes top After Effects editors use instead.

## 1. Killing "Jedag-Jedug" on Aesthetic / Emotional Tracks
- **The AI Mistake**: Hooking `zoom += beat * 0.05` and `shake` onto every bass kick so the whole video pulses mechanically like a cheap club template.
- **The Pro Fix**:
  - Emotional / dark aesthetic songs breathe on **phrases and bars**, not on every quarter-note kick.
  - Keep `beat` zoom coupling near-zero (`0.000 – 0.008`) during calm holds.
  - Put real kinetic energy into **intentional Graph-Editor transitions** (`whip`, `snapOut`, `zolly`) between major phrases, followed by silky, restrained Steadicam `float` holds where the viewer actually absorbs the typography and feeling.

## 2. Killing "AI Slop" Typography
- **The AI Mistake**: Center-aligned generic sans-serif sentences sitting flat at the bottom of every frame (or inside ugly translucent rounded boxes) with uniform timing, identical size, and robotic pop-in.
- **The Pro Fix**:
  - **Dynamic Composition & Rhythm**: Vary layout intentionally per phrase — staggered left/right editorial lockups, oversized hero words paired with whispered small lead-ins, tracked-out uppercase whispers vs expressive serif italics.
  - **Organic Reveal Physics**: Use masked slide-ins, smooth cubic-bezier tracking/kerning expansion, soft opacity + micro-blur settle (`0px` blur on settle), and genuine vocal-syllable phrasing (pause where the singer breathes!).
  - **Zero Generic Boxes**: Either float typography cleanly in `#000000` negative space with pure contrast, or embed it natively inside authentic UI (like VS Code editor lines).

## 3. Keeping Illustrations Smooth, Intentional & Clean (Stickman / Minimalist / ASCII)
- **The AI Mistake**: Over-drawing clunky pseudo-anatomical silhouettes with stiff linear interpolation, OR tilting/warping a 2D ASCII/stickman drawing awkwardly in 3D space.
- **The Pro Fix**:
  - **Clean Minimalist Forms**: When a dark aesthetic story calls for human figures, **expressive stickmen / clean minimalist silhouettes** with smooth inverse-kinematics arcs, follow-through, squash-and-stretch, and gentle secondary motion read 10× more emotional and iconic than clumsy thick anatomical shapes.
  - **Separate 3D Transitions from 2D Art**: If the edit uses a **3D camera space for transitions** (flying between scenes, 3D card turns, Z-depth tunnel cuts) while the **ASCII / stickman art itself should stay calm and smooth in 2D**, lock the art cleanly to its smooth 2D animation plane during reading holds and let the 3D camera drive the *transitions* between beats cleanly!

## 4. Authentic Camera Motion vs. Stiff Keyframes
- **The AI Mistake**: Jumping between keyframes with linear or default `smoothstep` easing — looks stiff, start-stop, and robotic.
- **The Pro Fix**:
  - Never stop completely to zero velocity between connected shots — blend velocities smoothly using **Catmull-Rom / cubic-bezier Speed Graphs** with **continuous subtle drift** and **velocity-adaptive damping**.
  - Couple **directional shutter motion blur** strictly to real camera speed: visible silky streak during fast `whip` transitions, razor-sharp crispness when settled.

## 5. Pure Dark Cinema Discipline
- Keep pure `#000000` OLED shadows clean (zero muddy gray haze, zero unmotivated neon gradients).
- Mask film grain strictly to lit pixels (`luma > 0.02`).
- Apply glow/halation like a physical **Tiffen Black Pro-Mist 1/4** lens filter — delicate, optical, and restrained.
