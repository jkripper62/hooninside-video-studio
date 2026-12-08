# Local Studio Web App with Playwright/HTML + FFmpeg Rendering

We will build Hooninside Video Studio as a local-first web application (`localhost`) rather than a cloud SaaS, calling the Gemini API solely for Audio-to-JSON structuring and **Scoped AI Edit**, while rendering all 1080p graphics and MP4 encoding locally via HTML/SVG + Playwright + FFmpeg.

## Considered Options

- **Cloud SaaS + Cloud Video Rendering (e.g., Remotion Lambda / Shotstack)**: Allows remote multi-user access, but adds recurring cloud compute, storage, and per-minute rendering fees plus slow uploads for large broadcast assets.
- **Pure AI Video Generation (e.g., Veo / Kling)**: Cannot guarantee 100% numeric or Thai typographic accuracy; hallucinations on percentages or stock tickers are unacceptable for financial news.

## Consequences

- Operating cost stays around 1–4 THB per 5-minute **Episode** (Gemini API tokens only) with zero rendering fees.
- Every **Numeric Fact** and Thai label is rendered deterministically from verified JSON in Chromium, guaranteeing zero visual text corruption.
- Requires Node.js, Chrome/Chromium, and FFmpeg on the workstation running the studio (already verified present on this machine).
