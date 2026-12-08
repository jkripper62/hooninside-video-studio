# 2-Phase Motion Broadcast Rendering as Default Engine

We will render 1080p MP4 output via a **2-Phase Motion Broadcast Engine** (`motion` default, plus optional `fast` single-frame mode): deterministic 25fps Chromium DOM/SVG animation capture over the opening 2.0 seconds of each **Scene** (bars growing, lines drawing, verified **Numeric Facts** counting up and locking at exact values, staggered cards), followed by a crisp hold phase (with optional FFmpeg Ken Burns on **News Inserts**), smooth `xfade` transitions, burned-in **Subtitle Cues**, and original **Audio Track** passthrough.

## Considered Options

- **Full Frame-by-Frame CPU Motion across entire 5-minute clip (Remotion 25fps)**: Re-renders static held frames identically for 15–30 seconds per **Scene**, taking 4–8 minutes per **Episode** on workstation CPUs.
- **Static Single-Frame Hold Only**: Fast (~45 seconds), but makes data-heavy financial scenes feel static and unengaging in modern feeds.

## Consequences

- Every **Scene** opens with smooth broadcast-grade motion graphics inside both the Web App live preview (`requestAnimationFrame`) and exported 1080p MP4 (`window.__setMotionTime(t)` deterministic stepping), while keeping total render time around 60–110 seconds per 5-minute **Episode**.
- Every `[data-anim="count-up"]` element is locked mathematically to its exact verified `data-final` string after `1.15s`, preserving 100% numeric accuracy.
