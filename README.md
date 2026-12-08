# Hooninside Video Studio

เว็บแอปสตูดิโอตัดต่อวิดีโอข่าวเศรษฐกิจและการลงทุนแบบ **Local-First** สำหรับรายการ **หุ้นร้อน INSIDE** (`hooninside.com`) — แปลงไฟล์เสียงพากย์ (`.m4a` / `.mp3` / `.wav`) และสคริปต์ข่าว (ไม่บังคับ) ให้เป็นวิดีโออินโฟกราฟิก 1080p พร้อมซับไตเติลไทย ภาพข่าวประกอบ และระบบตรวจตัวเลข 100%

> Local-first Thai financial news video production studio powered by Gemini API (Audio-to-JSON + Scoped AI Edit) and deterministic Chromium/Playwright + FFmpeg 1080p rendering.

---

## จุดเด่นของระบบ (Key Features)

1. **AI Agent เลือกบริบทจากเสียงอัตโนมัติ (10 Scene Layouts):** วิเคราะห์เสียงพูดพร้อมกำหนดช่วงเวลา (Timestamp) และเลือก Layout ให้ตรงประเด็น เช่น ตัวเลข KPI + กราฟแท่ง, กราฟเส้นคาดการณ์, ต้นทุน & ห่วงโซ่ผลกระทบ, ตารางงบการเงิน YoY/QoQ, หุ้นเด่นปันผลสูง และซีนรูปข่าว
2. **Number Audit Gate (ล็อกตรวจทานตัวเลข 100%):** รวบรวมทุก **Numeric Fact** เทียบข้างประโยคที่เสียงพูดจริง พร้อมปุ่ม **▶ ฟัง 3 วิ** และเทียบกับ **Source Script** ปุ่ม Render MP4 จะปลดล็อกเมื่อพนักงานตรวจยืนยันตัวเลขครบแล้วเท่านั้น
3. **Scene Timeline + Scoped AI Edit:** แก้ไขง่ายทีละซีนใต้คลื่นเสียง Waveform หรือพิมพ์สั่ง AI เป็นภาษาไทยให้แก้ **เฉพาะซีนที่เลือก** โดยไม่กระทบซีนอื่น (พร้อม Undo)
4. **News Insert + Effect + Thai Subtitles:** แทรกรูปข่าว 3 โหมดจัดวาง (`เต็มกรอบ`, `ซ้าย–ขวา`, `กรอบลอย PiP`) พร้อมเครดิตแหล่งข่าว, `Ken Burns Zoom`, ทรานซิชันนุ่มนวล และซับไตเติลไทยแก้รายบรรทัดได้
5. **Template Extensible (Phase 2 Ready):** เฟสแรกเน้น 16:9 แนวนอน (*หุ้นร้อน INSIDE*) โดยออกแบบ `templates/shows.json` รองรับสัดส่วน 9:16 และรายการอื่นในเครือในเฟส 2 ได้ทันที

---

## การติดตั้งและใช้งาน (Setup & Daily Workflow)

### ความต้องการของเครื่อง (Prerequisites)
- **Node.js** v20+
- **Google Chrome** (หรือ Microsoft Edge)
- **FFmpeg & FFprobe** (ติดตั้งใน PATH หรือ WinGet `Gyan.FFmpeg`)
- **Gemini API Key** (ตั้งค่าใน `.env.local` หรือหน้า **ตั้งค่า API** ในโปรแกรม)

### ขั้นตอนเริ่มต้น
```bash
npm install
copy .env.example .env.local
# ใส่ GEMINI_API_KEY=... ใน .env.local (หรือตั้งผ่านหน้าเว็บ)
npm start
```
หรือสำหรับพนักงานในทีม: ดับเบิลคลิกไฟล์ `start-studio.bat` เพื่อเปิดโปรแกรมที่ `http://localhost:4321` ทันที

### ขั้นตอนทำงานรายวัน
1. **อัปโหลดเสียง** (`.m4a` / `.mp3` / `.wav`) และวาง **Source Script** ถ้ามี (หรือกดเปิด **ตอนตัวอย่าง** เพื่อทดลอง)
2. เลือกวิธีสร้างโครงสร้างวิดีโอได้ **2 ทางเลือก**:
   - **ใช้ Gemini API Key (อัตโนมัติในคลิกเดียว):** กด `ให้ AI สร้างโครงสร้างวิดีโอ (ใช้ API)`
   - **ไม่ใช้ API Key (ฟรี 0 บาทผ่านหน้าต่างแชท AI):** กด `ใช้หน้าต่าง AI (Copy Prompt / วาง JSON)` → คัดลอกคำสั่งไปวางในหน้าต่าง Antigravity / Gemini / ChatGPT / Claude → นำ JSON กลับมาวาง
3. ปรับแต่งในหน้า **Scene Timeline** — ลากวาง **รูปข่าว (News Insert)** หรือใช้ **สั่ง AI แก้ซีนนี้** (รองรับทั้ง API และโหมดหน้าต่าง AI)
4. เข้าแท็บ **ตรวจตัวเลข** กดฟังเทียบเสียงและติ๊กยืนยันตัวเลขให้ครบทุกช่อง
5. กด **เรนเดอร์ MP4** รอประมาณ 45–90 วินาที และดาวน์โหลดไฟล์ 1080p พร้อมอัปโหลดออกอากาศ

---

## ความปลอดภัย (Security & Git)
- ไฟล์ `.env.local` และโฟลเดอร์ `data/` (เสียง, รูปข่าว, ประวัติ Episode, ไฟล์ MP4) ถูกกันไว้ใน `.gitignore` ทั้งหมด ไม่ถูกอัปโหลดขึ้น GitHub
- ดูคำศัพท์กลางและเอกสารสถาปัตยกรรมได้ที่ [GLOSSARY.md](./GLOSSARY.md), [PRODUCT.md](./PRODUCT.md), และ [docs/adr/](./docs/adr/)
