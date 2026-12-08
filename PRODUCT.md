# Hooninside Video Studio — Product & UX Brief

## 1. Job, Audience & Surface Mode
- **Who:** Newsroom & media production staff at Hooninside who produce daily Thai stock & economic video briefings (such as *หุ้นร้อน INSIDE*, Mon–Fri ~14:00). They are not full-time Premiere Pro editors; they need speed, clarity, and zero-mistake confidence under daily broadcast deadlines.
- **Surface Mode:** **Operate** — precision, scanability, restrained color, familiar controls, and unmistakable Thai labels + distinctive icons so staff never guess what a button does.
- **Core Job:** Turn a voiceover **Audio Track** (and optional **Source Script**) into a 100% numerically verified, sponsor-compliant 1080p broadcast video without showing a human presenter.

## 2. Outcome & Product Truth
- **Success:** Staff upload an audio file, review AI-generated **Scenes** synced to the voiceover, optionally drop in **News Insert** images or run a **Scoped AI Edit**, verify every **Numeric Fact** via the **Number Audit Gate**, and export a ready-to-publish 1080p MP4 in under 2 minutes.
- **Non-Negotiable Truth:** Financial numbers (`%`, `bps`, prices, YoY/QoQ, stock tickers) must be **100% accurate**. Every **Numeric Fact** is rendered deterministically from structured JSON and verified against spoken audio (with 3-second playback) and optional **Source Script**.

## 3. Visual & Interaction Direction (Clean Light Studio)
- **Workspace Aesthetic:** **Clean Light Studio** — warm neutral alabaster/slate-tinted surfaces (`#F8FAFC` / `#F1F5F9` panels, `#FFFFFF` cards, crisp 1px borders) that reduce eye strain during daily Thai copy & number auditing, framing a **dark 16:9 broadcast preview canvas** in the center so the video pops immediately.
- **Brand Accent:** Hooninside Broadcast Amber-Orange (`#EA580C` / `#F97316`) reserved strictly for primary actions, active scene selection, and current playback state. Semantic colors (Emerald for verified, Amber for pending audit, Red for mismatch/risk) carry meaning — never decoration.
- **Iconography:** Crisp, uniform 1.75px stroke icons (Lucide) paired with concise Thai labels on every toolbar and inspector action (e.g., `อัปโหลดเสียง`, `AI วิเคราะห์ซีน`, `แทรกรูปข่าว`, `ตรวจตัวเลข`, `ซับไตเติล`, `สั่ง AI แก้ซีนนี้`, `เรนเดอร์ MP4`).
- **Typography:** Single modern Thai-first sans family (`IBM Plex Sans Thai` + `Prompt` for broadcast preview headings) with tabular numerals (`font-variant-numeric: tabular-nums`) everywhere numbers and timestamps appear.

## 4. Workspace Topology (3-Zone Studio)
1. **Top Studio Bar:** App brand + **Episode** title, **Show Template** selector (*หุ้นร้อน INSIDE 16:9* in Phase 1; extensible to 9:16 & other shows in Phase 2), Sponsor Rotation toggle (`NER / GUNKUL / PT`), **Number Audit Gate** status pill (`ตรวจแล้ว X/Y`), Settings (API key), and Primary **Render MP4** CTA.
2. **Left Rail (Navigation & Verification):**
   - Tab 1: **ซีนทั้งหมด (Scenes)** — compact visual list with timestamp, layout badge, and audit dot.
   - Tab 2: **ตรวจตัวเลข (Number Audit)** — every **Numeric Fact** side-by-side with spoken quote, 3-second `▶ ฟังท่อนนี้` button, Source Script match badge, and one-click confirm checkbox.
   - Tab 3: **ซับไตเติล (Subtitles)** — global on/off toggle + inline editable Thai **Subtitle Cues**.
3. **Center Stage (Preview & Scene Timeline):**
   - Live 16:9 HTML/SVG broadcast preview rendered identically to final output (WYSIWYG), with play/pause and timecode.
   - **Scene Timeline** directly beneath an interactive **Audio Track** waveform: click any **Scene** to jump & edit, drag edge handles to adjust timing, or add/duplicate/delete a **Scene**.
4. **Right Inspector (Selected Scene & Scoped AI Edit):**
   - **Scoped AI Edit Box** pinned at top: natural-language Thai instruction targeting *only* the selected **Scene** (with instant Undo).
   - **Layout Switcher:** 10 financial-news **Scene Layouts** (`Opening Title`, `KPI Hero + Bar Chart`, `Dual KPI & Target Gauge`, `Cost & Flow Diagram`, `Trend Line & Forecast`, `3-Column Comparison / Risks`, `Stock Picks Spotlight`, `Earnings YoY/QoQ`, `News Insert + Summary`, `Closing & Channels`).
   - **News Insert Panel:** Drag & Drop image upload, 3 framing modes (`เต็มกรอบข่าว`, `รูปซ้าย–ตัวเลขขวา`, `กรอบลอย PiP`), source credit field, and `Ken Burns Zoom` toggle.
   - **Data & Motion Fields:** Clean structured inputs for headline, **Numeric Facts**, lower-third ticker, sponsor override, and transition (`Fade` / `Smooth Slide`).

## 5. Key States & Edge Cases
- **First-Run / Empty State:** Clear 2-step starter card (`1. ลากไฟล์เสียง .m4a/.mp3 มาวาง` + `2. วางเนื้อข่าว/สคริปต์ (ไม่บังคับ)` + CTA `ให้ AI สร้างโครงสร้างวิดีโอ`) plus a Recent Episodes strip.
- **AI Analyzing State:** Step-by-step progress skeleton (ถอดเสียง → แบ่งซีน → ดึงตัวเลข & ซับไตเติล) without blocking navigation.
- **Number Audit Gate Locked vs Unlocked:** Clicking **Render MP4** while unverified numbers exist smoothly focuses the **Number Audit** tab and highlights remaining items. Episodes with 0 numbers auto-unlock Render.
- **Render Progress & Done:** Live FFmpeg step progress bar + instant open/download MP4 button.

## 6. Scope, Security & Boundaries
- **Repo Path:** `c:\Users\jkrip\Desktop\gimini\hooninside-video-studio` (pushed to GitHub `jkripper62/hooninside-video-studio`).
- **Secrets & Data Safety:** `.env.local` (`GEMINI_API_KEY`) and `data/` (uploaded audio, **News Inserts**, episode JSONs, rendered MP4s) are strictly gitignored.
- **Phase 1 Anti-Goals:** No cloud hosting, no multi-track NLE layering, no AI-generated text-inside-images, no decorative stickers/effects that dilute financial news credibility.
