# Hooninside Video Studio

A local financial news video production studio that turns voiceover recordings and optional scripts into broadcast-ready infographic videos with verified numeric accuracy.

## Language

### Production & Content

**Episode**:
A single news video production built from one primary **Audio Track**, an optional **Source Script**, a **Show Template**, and an ordered list of **Scenes**.
_Avoid_: Project, video job, clip

**Audio Track**:
The voiceover recording (such as `.m4a`, `.mp3`, or `.wav`) that anchors the **Episode** duration, **Subtitle Cues**, and **Scene** timing.
_Avoid_: Voice file, sound clip, narration

**Source Script**:
Optional written news text or broker summary pasted alongside the **Audio Track** so **Numeric Facts** can be cross-checked against written ground truth.
_Avoid_: Article, notes, prompt text

**Show Template**:
A reusable broadcast configuration defining aspect ratio, brand theme, Intro/Outro media, Lower-Third style, and **Sponsor Slot** layout for a show (such as *หุ้นร้อน INSIDE*).
_Avoid_: Theme, preset, skin

**Sponsor Slot**:
A designated corner or end-card region inside a **Show Template** that rotates approved sponsor logos across **Scenes**.
_Avoid_: Ad box, watermark, banner

### Timeline & Editing

**Scene**:
A timed visual segment on the **Scene Timeline** with a chosen **Scene Layout**, structured data, and motion settings.
_Avoid_: Slide, frame, card, block

**Scene Layout**:
One of the 10 standardized financial-news visual compositions (such as `KPI Hero + Bar Chart`, `Earnings YoY/QoQ`, `Stock Picks Spotlight`, or `News Insert + Summary`) selected by the AI agent or staff for a **Scene**.
_Avoid_: Template, widget, card type

**Editorial Backdrop**:
The category-matched vector background (market skyline, commodities, macro risk, or dividend pillars) automatically applied to a **Scene** when no **News Insert** photo is attached.
_Avoid_: Wallpaper, stock photo, fallback image

**Scene Timeline**:
The single-row visual sequence of **Scenes** aligned beneath the **Audio Track** waveform, allowing staff to click, trim, reorder, or target a **Scene** without multi-track complexity.
_Avoid_: Track editor, sequencer, storyboard

**News Insert**:
A staff-uploaded external image (such as a press photo, headline screenshot, or chart image) placed inside a **Scene** with framing, source caption, and optional Ken Burns motion.
_Avoid_: Attachment, overlay photo, sticker

**Subtitle Cue**:
A single timed Thai caption line derived from the **Audio Track**, editable inline and positioned above the Lower-Third bar.
_Avoid_: Caption block, transcript line

**Scoped AI Edit**:
A natural-language instruction sent to the AI agent that modifies only the currently selected **Scene** without altering any other **Scene** in the **Episode**.
_Avoid_: Chat edit, regenerate all, AI prompt

### Verification & Output

**Numeric Fact**:
Any quantitative value extracted from the **Audio Track** or **Source Script** (such as percentages, `bps`, dates, prices, or stock tickers) that appears visually inside a **Scene**.
_Avoid_: Metric, stat, number field

**Number Audit Gate**:
The mandatory pre-render verification checklist listing every **Numeric Fact** beside its spoken quote; all items must be confirmed by staff before **Render** is unlocked.
_Avoid_: Approval step, QA modal, lock screen

**Render**:
The local 1080p MP4 encoding process that composites **Scenes**, **Subtitle Cues**, motion effects, Intro/Outro, and the original **Audio Track** into a broadcast-ready file.
_Avoid_: Export, compile, build
