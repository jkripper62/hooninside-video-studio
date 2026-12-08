// Shared WYSIWYG Scene Renderer & Deterministic Motion Runtime
// Works identically in Browser Live Preview (autoPlay: true) and Playwright Frame Capture (autoPlay: false)

export const LAYOUT_CATALOG = [
  { id: 'opening_title', name: 'เปิดประเด็นข่าว', enName: 'Opening Title', desc: 'พาดหัวใหญ่ + แหล่งข้อมูลหลัก', defaultBackdrop: 'skyline' },
  { id: 'kpi_bar_chart', name: 'ตัวเลขเด่น + กราฟแท่ง', enName: 'KPI + Bar Chart', desc: 'ชู KPI หลักคู่กราฟแท่งเปรียบเทียบ', defaultBackdrop: 'commodities' },
  { id: 'dual_kpi_gauge', name: 'ตัวเลขคู่ + กรอบเป้าหมาย', enName: 'Dual KPI + Gauge', desc: '2 ตัวเลขสำคัญพร้อมแถบช่วงเป้าหมาย', defaultBackdrop: 'skyline' },
  { id: 'cost_flow', name: 'ต้นทุน & ห่วงโซ่ผลกระทบ', enName: 'Cost & Flow', desc: 'ตัวเลขต้นทุน + ลูกศรส่งผ่าน 3 ขั้น', defaultBackdrop: 'commodities' },
  { id: 'trend_line_forecast', name: 'กราฟเส้น + ตารางคาดการณ์', enName: 'Trend Line + Forecast', desc: 'แนวโน้มหลายช่วงเวลา + กรอบตัวเลข', defaultBackdrop: 'skyline' },
  { id: 'three_col_cards', name: 'เปรียบเทียบ 3 ปัจจัยเสี่ยง', enName: '3-Column Cards', desc: '3 การ์ดสรุปประเด็น/ปัจจัยเสี่ยง', defaultBackdrop: 'macro_risk' },
  { id: 'stock_picks', name: 'หุ้นเด่นแนะนำ (สูงสุด 8 ตัว)', enName: 'Stock Picks', desc: 'การ์ดรายชื่อหุ้นเด่นเด้งทีละใบ', defaultBackdrop: 'dividend' },
  { id: 'earnings_yoy_qoq', name: 'งบการเงิน YoY / QoQ', enName: 'Earnings YoY/QoQ', desc: 'รายได้ กำไร อัตรากำไร รายไตรมาส', defaultBackdrop: 'skyline' },
  { id: 'news_insert', name: 'ซีนรูปข่าว (News Insert)', enName: 'News Insert', desc: 'วางรูปข่าวประกอบคู่สรุปประเด็น', defaultBackdrop: 'skyline' },
  { id: 'story_scene', name: 'ฉากเล่าเรื่อง (Visual Story)', enName: 'Visual Story', desc: 'ภาพเล่าเรื่องเต็มจอ + โมชั่นกล้อง + แคปชั่นเด่น', defaultBackdrop: 'skyline' },
  { id: 'closing_channels', name: 'ปิดรายการ & ช่องทางติดตาม', enName: 'Closing Channels', desc: 'เว็บไซต์ เวลาออกอากาศ และสปอนเซอร์', defaultBackdrop: 'skyline' },
];

export const MOOD_PRESETS = [
  { id: 'auto', name: 'ตามเทมเพลตรายการ', desc: 'ใช้โทนสีหลักของเทมเพลตที่เลือก', speedMul: 1.0 },
  { id: 'urgent_risk', name: 'ข่าวด่วน / ปัจจัยเสี่ยง (Urgent)', desc: 'โทนแดงเข้ม-อำพัน จังหวะไว มีคลื่นเตือนภัย', primary: '#EF4444', secondary: '#F59E0B', bgBase: '#16090C', bgGlow: '#3B1117', backdrop: 'macro_risk', speedMul: 1.25 },
  { id: 'bullish_growth', name: 'ขาขึ้น / งบโตเด่น (Bullish)', desc: 'โทนเขียวมรกต-ทอง แสงพุ่งขึ้น สดใสมีพลัง', primary: '#10B981', secondary: '#FBBF24', bgBase: '#071712', bgGlow: '#103629', backdrop: 'dividend', speedMul: 1.08 },
  { id: 'executive_deep', name: 'วิเคราะห์เจาะลึก (Executive)', desc: 'โทนน้ำเงินเข้ม-ฟ้า สุขุมระดับบทวิเคราะห์', primary: '#38BDF8', secondary: '#A78BFA', bgBase: '#081224', bgGlow: '#132B4F', backdrop: 'skyline', speedMul: 0.92 },
  { id: 'warm_story', name: 'เล่าเรื่อง / สารคดี (Warm Story)', desc: 'โทนอุ่น-ทองแดง นุ่มนวลชวนติดตาม', primary: '#F59E0B', secondary: '#FB7185', bgBase: '#18110D', bgGlow: '#362318', backdrop: 'commodities', speedMul: 0.85 },
];

export const ART_STYLES = [
  { id: 'cinematic_editorial', name: 'Cinematic Editorial (สารคดีข่าว)', promptHint: 'cinematic documentary photography, dramatic rim lighting, shallow depth of field, high-end financial magazine aesthetic' },
  { id: 'isometric_3d', name: '3D Isometric Minimal (โมเดล 3D)', promptHint: 'clean 3D isometric miniature diorama render, octane render, soft studio lighting, sleek modern financial broadcast style' },
  { id: 'flat_vector', name: 'Modern Vector (แอนิเมชันสไตล์ Vox)', promptHint: 'clean editorial flat vector illustration, bold geometric shapes, textured gradients, Vox and Kurzgesagt explainer style' },
  { id: 'magazine_art', name: 'Magazine Painting (ภาพวาดนิตยสาร)', promptHint: 'sophisticated digital editorial painting, Economist and Bloomberg Businessweek cover art style, atmospheric lighting' },
];

export const MOTION_PRESETS = [
  { id: 'broadcast_motion', name: 'Broadcast Motion (แนะนำ)', desc: 'ตัวเลขวิ่งขึ้น + กราฟวาด + การ์ดเด้งเรียงลำดับ', speed: 1.0 },
  { id: 'dynamic_pop', name: 'Dynamic Pop (กระชับไว)', desc: 'จังหวะเปิดซีนเร็วขึ้น เหมาะกับข่าวสั้น', speed: 1.35 },
  { id: 'editorial_calm', name: 'Editorial Calm (นุ่มนวล)', desc: 'เลื่อนและค่อยๆ ชัดแบบนุ่มตา', speed: 0.78 },
  { id: 'minimal', name: 'Minimal (นิ่งสุภาพ)', desc: 'เฟดเข้าเบาๆ ไม่มีตัวเลขวิ่ง', speed: 0.0 },
];

export const BACKDROP_OPTIONS = [
  { id: 'skyline', name: 'สกายไลน์ตลาดทุน' },
  { id: 'commodities', name: 'พลังงานและสินค้าโภคภัณฑ์' },
  { id: 'macro_risk', name: 'มหภาคและปัจจัยเสี่ยง' },
  { id: 'dividend', name: 'เสาหลักเงินปันผล' },
];

export function escHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const TONE_MAP = {
  orange: { text: '#FF9F1C', soft: 'rgba(255, 159, 28, 0.16)', border: 'rgba(255, 159, 28, 0.42)', cardBg: 'linear-gradient(155deg, rgba(42, 26, 15, 0.88) 0%, rgba(15, 22, 36, 0.90) 100%)', bar: '#F97316' },
  green: { text: '#34D399', soft: 'rgba(16, 185, 129, 0.16)', border: 'rgba(52, 211, 153, 0.42)', cardBg: 'linear-gradient(155deg, rgba(12, 42, 34, 0.88) 0%, rgba(15, 22, 36, 0.90) 100%)', bar: '#10B981' },
  red: { text: '#F87171', soft: 'rgba(239, 68, 68, 0.16)', border: 'rgba(248, 113, 113, 0.42)', cardBg: 'linear-gradient(155deg, rgba(48, 18, 22, 0.88) 0%, rgba(15, 22, 36, 0.90) 100%)', bar: '#EF4444' },
  blue: { text: '#60A5FA', soft: 'rgba(59, 130, 246, 0.16)', border: 'rgba(96, 165, 250, 0.42)', cardBg: 'linear-gradient(155deg, rgba(16, 30, 56, 0.88) 0%, rgba(15, 22, 36, 0.90) 100%)', bar: '#3B82F6' },
  gold: { text: '#FBBF24', soft: 'rgba(251, 191, 36, 0.16)', border: 'rgba(251, 191, 36, 0.42)', cardBg: 'linear-gradient(155deg, rgba(44, 34, 12, 0.88) 0%, rgba(15, 22, 36, 0.90) 100%)', bar: '#D97706' },
  slate: { text: '#E2E8F0', soft: 'rgba(148, 163, 184, 0.14)', border: 'rgba(148, 163, 184, 0.30)', cardBg: 'rgba(17, 24, 39, 0.84)', bar: '#475569' },
};

function tone(name) {
  return TONE_MAP[name] || TONE_MAP.orange;
}

function broadcastIcon(name, color = '#FBBF24', size = 28) {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  switch (name) {
    case 'energy':
    case 'bolt':
      return `<svg ${s}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
    case 'food':
    case 'leaf':
      return `<svg ${s}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    case 'sun':
    case 'weather':
      return `<svg ${s}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
    case 'currency':
    case 'baht':
      return `<svg ${s}><circle cx="12" cy="12" r="9"/><path d="M9 8h4a2 2 0 0 1 0 4H9h4.5a2 2 0 0 1 0 4H9"/><path d="M11 6v12"/></svg>`;
    case 'bank':
    case 'rate':
      return `<svg ${s}><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`;
    case 'trend_up':
      return `<svg ${s}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`;
    case 'trend_down':
      return `<svg ${s}><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>`;
    case 'calendar':
      return `<svg ${s}><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`;
    case 'clock':
      return `<svg ${s}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
    case 'globe':
      return `<svg ${s}><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
    case 'factory':
      return `<svg ${s}><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>`;
    case 'alert':
      return `<svg ${s}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>`;
    default:
      return `<svg ${s}><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 14v-3"/><path d="M12 14V9"/><path d="M16 14v-6"/></svg>`;
  }
}

function renderBackdropSvg(backdropId) {
  switch (backdropId) {
    case 'commodities':
      return `<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none">
        <defs>
          <radialGradient id="c1" cx="22%" cy="35%" r="50%"><stop offset="0%" stop-color="#EF4444" stop-opacity="0.22"/><stop offset="100%" stop-color="#090C12" stop-opacity="0"/></radialGradient>
          <radialGradient id="c2" cx="82%" cy="65%" r="50%"><stop offset="0%" stop-color="#10B981" stop-opacity="0.18"/><stop offset="100%" stop-color="#090C12" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#c1)"/>
        <rect width="1920" height="1080" fill="url(#c2)"/>
        <g data-anim="ambient-float">
          <circle cx="1620" cy="240" r="240" stroke="#FF9F1C" stroke-opacity="0.09" stroke-width="2"/>
          <circle cx="1620" cy="240" r="360" stroke="#FF9F1C" stroke-opacity="0.05" stroke-width="2"/>
        </g>
      </svg>`;
    case 'macro_risk':
      return `<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none">
        <defs>
          <radialGradient id="r1" cx="50%" cy="18%" r="65%"><stop offset="0%" stop-color="#F59E0B" stop-opacity="0.24"/><stop offset="60%" stop-color="#DC2626" stop-opacity="0.08"/><stop offset="100%" stop-color="#090C12" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#r1)"/>
        <g data-anim="ambient-float">
          <circle cx="960" cy="1180" r="560" fill="#F59E0B" fill-opacity="0.06" stroke="#F59E0B" stroke-opacity="0.16" stroke-width="2"/>
          <path d="M0 910 Q 480 860, 960 900 T 1920 880" stroke="#FBBF24" stroke-opacity="0.2" stroke-width="3" fill="none"/>
        </g>
      </svg>`;
    case 'dividend':
      return `<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none">
        <defs>
          <radialGradient id="d1" cx="50%" cy="30%" r="65%"><stop offset="0%" stop-color="#FBBF24" stop-opacity="0.22"/><stop offset="55%" stop-color="#10B981" stop-opacity="0.09"/><stop offset="100%" stop-color="#090C12" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#d1)"/>
        <g data-anim="ambient-float" opacity="0.16" fill="#FBBF24">
          <rect x="110" y="720" width="56" height="360" rx="8"/>
          <rect x="195" y="640" width="56" height="440" rx="8"/>
          <rect x="280" y="560" width="56" height="520" rx="8"/>
          <rect x="1580" y="580" width="56" height="500" rx="8"/>
          <rect x="1665" y="480" width="56" height="600" rx="8"/>
          <rect x="1750" y="380" width="56" height="700" rx="8"/>
        </g>
      </svg>`;
    case 'skyline':
    default:
      return `<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none">
        <defs>
          <radialGradient id="g1" cx="78%" cy="32%" r="55%"><stop offset="0%" stop-color="#FF7A00" stop-opacity="0.26"/><stop offset="55%" stop-color="#B45309" stop-opacity="0.08"/><stop offset="100%" stop-color="#090C12" stop-opacity="0"/></radialGradient>
          <linearGradient id="bld" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1E293B" stop-opacity="0.55"/><stop offset="100%" stop-color="#090C12" stop-opacity="0.95"/></linearGradient>
          <linearGradient id="wave" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FF5500" stop-opacity="0"/><stop offset="45%" stop-color="#FF9F1C" stop-opacity="0.55"/><stop offset="100%" stop-color="#FDE047" stop-opacity="0.12"/></linearGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#g1)"/>
        <g opacity="0.55">
          <rect x="1150" y="340" width="90" height="740" fill="url(#bld)"/>
          <rect x="1255" y="210" width="120" height="870" fill="url(#bld)"/>
          <polygon points="1255,210 1315,155 1375,210" fill="#1E293B" opacity="0.55"/>
          <rect x="1395" y="290" width="105" height="790" fill="url(#bld)"/>
          <rect x="1520" y="170" width="135" height="910" fill="url(#bld)"/>
          <rect x="1675" y="320" width="110" height="760" fill="url(#bld)"/>
          <rect x="1800" y="420" width="95" height="660" fill="url(#bld)"/>
          <rect x="980" y="470" width="140" height="610" fill="url(#bld)"/>
        </g>
        <path data-anim="ambient-float" d="M0 780 Q 380 720, 680 560 T 1340 430 T 1920 260" stroke="url(#wave)" stroke-width="5" fill="none"/>
      </svg>`;
  }
}

function countAttr(finalValue, delay = 0.15) {
  return `data-anim="count-up" data-final="${escHtml(finalValue)}" data-delay="${delay}"`;
}

function renderLayoutBody(scene, data, episode, { newsImageSrc, sponsorLogos, transparentVideoOverlay = false }) {
  const layout = scene.layout || 'opening_title';
  const d = data || {};

  if (layout === 'opening_title') {
    const sources = Array.isArray(d.sources) ? d.sources : [];
    const highlights = Array.isArray(d.highlights) ? d.highlights : ['CPI', 'Core CPI', 'แนวโน้ม', 'หุ้นเด่น'];
    return `
      <div style="display:grid; grid-template-columns: 1.25fr 0.75fr; gap:48px; align-items:center;">
        <div>
          <div data-anim="fade-up" data-delay="0.05" class="badge badge-amber" style="margin-bottom:24px;">
            ${broadcastIcon('trend_up', '#FBBF24', 20)}
            <span>${escHtml(d.badgeText || 'EXECUTIVE BRIEFING')}</span>
          </div>
          <div data-anim="fade-up" data-delay="0.14" class="h1" style="font-size:78px; margin-bottom:24px;">
            ${escHtml(d.title || episode.title || 'สรุปข่าวหุ้นเด่น')}
            ${d.accentTitle ? `<br/><span class="accent-orange">${escHtml(d.accentTitle)}</span>` : ''}
          </div>
          <p data-anim="fade-up" data-delay="0.24" style="font-size:29px; color:#CBD5E1; line-height:1.5; max-width:920px; margin-bottom:34px;">
            ${escHtml(d.subtitle || '')}
          </p>
          <div style="display:flex; gap:18px; flex-wrap:wrap;">
            ${sources.map((s, idx) => `
              <div data-anim="card-stagger" data-index="${idx}" data-delay="0.32" class="card" style="padding:18px 28px; border-radius:16px;">
                <div style="font-size:18px; color:#94A3B8;">${escHtml(s.label || 'แหล่งข้อมูล')}</div>
                <div style="font-size:24px; font-weight:700; color:${tone(s.tone || 'gold').text}; margin-top:4px;">${escHtml(s.name)}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div data-anim="card-stagger" data-index="1" data-delay="0.22" class="card card-glow-orange" style="padding:40px; text-align:center;">
          <svg width="320" height="230" viewBox="0 0 320 230" style="margin-bottom:18px;">
            <defs>
              <linearGradient id="barO" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FF9F1C"/><stop offset="100%" stop-color="#FF5500"/>
              </linearGradient>
            </defs>
            <rect data-anim="bar" data-delay="0.2" data-base-y="205" data-target-y="125" data-target-h="80" x="30" y="125" width="44" height="80" rx="8" fill="#334155"/>
            <rect data-anim="bar" data-delay="0.3" data-base-y="205" data-target-y="90" data-target-h="115" x="95" y="90" width="44" height="115" rx="8" fill="#475569"/>
            <rect data-anim="bar" data-delay="0.4" data-base-y="205" data-target-y="45" data-target-h="160" x="160" y="45" width="44" height="160" rx="8" fill="#64748B"/>
            <rect data-anim="bar" data-delay="0.5" data-base-y="205" data-target-y="75" data-target-h="130" x="225" y="75" width="44" height="130" rx="8" fill="url(#barO)"/>
            <path data-anim="line-draw" data-delay="0.55" d="M52 115 L117 80 L182 35 L247 65" stroke="#FDE047" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
            <circle data-anim="fade-up" data-delay="0.95" cx="247" cy="65" r="9" fill="#FDE047"/>
          </svg>
          <div style="font-family:'Prompt',sans-serif; font-size:28px; font-weight:700; color:#FDE68A;">
            ${escHtml(d.cardTitle || 'ประเด็นสำคัญวันนี้')}
          </div>
          <div style="font-size:21px; color:#CBD5E1; margin-top:10px;">
            ${highlights.map(escHtml).join(' · ')}
          </div>
        </div>
      </div>`;
  }

  if (layout === 'kpi_bar_chart') {
    const heroTone = tone(d.heroTone || 'green');
    const bullets = Array.isArray(d.bullets) ? d.bullets : [];
    const bars = Array.isArray(d.bars) ? d.bars.slice(0, 5) : [];
    const maxVal = Math.max(...bars.map(b => Math.abs(Number(b.value) || 0)), 1);
    const baseY = 290;
    const chartH = 215;
    const barW = bars.length <= 3 ? 132 : 96;
    const stepX = bars.length > 0 ? 620 / bars.length : 180;

    return `
      <div style="display:grid; grid-template-columns: 0.94fr 1.06fr; gap:40px; align-items:stretch;">
        <div data-anim="fade-up" data-delay="0.06" class="card" style="background:${heroTone.cardBg}; border-color:${heroTone.border}; display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div class="badge" style="background:${heroTone.soft}; color:${heroTone.text}; border:1px solid ${heroTone.border}; margin-bottom:22px;">
              ${broadcastIcon(d.heroIcon || 'trend_down', heroTone.text, 20)}
              <span>${escHtml(d.badgeText || 'ตัวเลขสำคัญ')}</span>
            </div>
            <div class="kpi-label">${escHtml(d.heroLabel || 'ดัชนีหลัก')}</div>
            <div class="kpi-num-lg" style="color:${heroTone.text};" ${countAttr(d.heroValue || '0%', 0.16)}>${escHtml(d.heroValue || '0%')}</div>
            <div style="font-size:24px; color:#CBD5E1; margin-top:14px;">${escHtml(d.heroUnit || '')}</div>
          </div>
          <div style="margin-top:28px; padding-top:24px; border-top:1px solid rgba(255,255,255,0.12); display:grid; grid-template-columns:repeat(${Math.max(1, Math.min(2, bullets.length))}, 1fr); gap:16px;">
            ${bullets.map((b, idx) => `
              <div data-anim="card-stagger" data-index="${idx}" data-delay="0.35" style="background:rgba(255,255,255,0.05); padding:16px 20px; border-radius:16px;">
                <div style="font-size:19px; color:#94A3B8;">${escHtml(b.label)}</div>
                <div style="font-size:23px; font-weight:700; color:${tone(b.tone || d.heroTone || 'green').text}; margin-top:4px;">${escHtml(b.value)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div data-anim="fade-up" data-delay="0.14" class="card" style="display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div class="h3" style="margin-bottom:6px;">${escHtml(d.chartTitle || 'กราฟเปรียบเทียบ')}</div>
            <div style="font-size:21px; color:#94A3B8; margin-bottom:16px;">${escHtml(d.chartSub || '')}</div>
          </div>
          <svg width="100%" height="360" viewBox="0 0 760 360">
            <line x1="65" y1="65" x2="720" y2="65" stroke="rgba(255,255,255,0.09)" stroke-dasharray="6 6"/>
            <line x1="65" y1="140" x2="720" y2="140" stroke="rgba(255,255,255,0.09)" stroke-dasharray="6 6"/>
            <line x1="65" y1="215" x2="720" y2="215" stroke="rgba(255,255,255,0.09)" stroke-dasharray="6 6"/>
            <line x1="65" y1="${baseY}" x2="720" y2="${baseY}" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
            ${bars.map((b, idx) => {
              const val = Math.max(0.05, Math.abs(Number(b.value) || 0));
              const h = Math.max(24, Math.round((val / maxVal) * chartH));
              const y = baseY - h;
              const cx = Math.round(95 + idx * stepX + stepX / 2);
              const x = Math.round(cx - barW / 2);
              const bt = tone(b.tone || 'slate');
              const delay = (0.22 + idx * 0.14).toFixed(2);
              return `
                <rect data-anim="bar" data-delay="${delay}" data-base-y="${baseY}" data-target-y="${y}" data-target-h="${h}"
                  x="${x}" y="${y}" width="${barW}" height="${h}" rx="14" fill="${bt.bar}"/>
                <text data-anim="fade-up" data-delay="${(+delay + 0.25).toFixed(2)}" x="${cx}" y="${y - 16}"
                  fill="${bt.text}" font-family="Prompt" font-weight="800" font-size="30" text-anchor="middle">${escHtml(b.display || b.value)}</text>
                <text x="${cx}" y="${baseY + 38}" fill="#CBD5E1" font-size="21" font-weight="600" text-anchor="middle">${escHtml(b.label)}</text>
              `;
            }).join('')}
          </svg>
        </div>
      </div>`;
  }

  if (layout === 'dual_kpi_gauge') {
    const left = d.left || {};
    const right = d.right || {};
    const lt = tone(left.tone || 'blue');
    const rt = tone(right.tone || 'orange');
    const minS = Number(right.minScale ?? 0);
    const maxS = Number(right.maxScale ?? 4);
    const rMin = Number(right.rangeMin ?? 1.8);
    const rMax = Number(right.rangeMax ?? 2.2);
    const span = Math.max(0.1, maxS - minS);
    const leftPct = Math.max(0, Math.min(95, ((rMin - minS) / span) * 100));
    const widthPct = Math.max(5, Math.min(100 - leftPct, ((rMax - rMin) / span) * 100));

    return `
      <div style="display:flex; flex-direction:column; gap:34px;">
        <div data-anim="fade-up" data-delay="0.05" class="h2">${escHtml(d.title || 'ตัวเลขหลักและกรอบเป้าหมาย')}</div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:36px;">
          <div data-anim="card-stagger" data-index="0" data-delay="0.12" class="card" style="background:${lt.cardBg}; border-color:${lt.border};">
            <div class="badge" style="background:${lt.soft}; color:${lt.text}; border:1px solid ${lt.border}; margin-bottom:20px;">${escHtml(left.badge || 'KPI 1')}</div>
            <div class="kpi-label">${escHtml(left.label || '')}</div>
            <div class="kpi-num-lg" style="color:${lt.text}; margin:12px 0;" ${countAttr(left.value || '0%', 0.2)}>${escHtml(left.value || '0%')}</div>
            <div style="font-size:23px; color:#CBD5E1; line-height:1.45;">${escHtml(left.desc || '')}</div>
          </div>

          <div data-anim="card-stagger" data-index="1" data-delay="0.24" class="card" style="background:${rt.cardBg}; border-color:${rt.border};">
            <div class="badge" style="background:${rt.soft}; color:${rt.text}; border:1px solid ${rt.border}; margin-bottom:20px;">
              ${broadcastIcon('trend_up', rt.text, 20)}
              <span>${escHtml(right.badge || 'TARGET')}</span>
            </div>
            <div class="kpi-label">${escHtml(right.label || '')}</div>
            <div class="kpi-num-lg" style="color:${rt.text}; margin:12px 0;" ${countAttr(right.value || '', 0.3)}>${escHtml(right.value || '')}</div>
            <div style="margin-top:26px;">
              <div style="position:relative; height:22px; background:rgba(255,255,255,0.1); border-radius:999px; overflow:hidden;">
                <div data-anim="gauge-fill" data-delay="0.45" data-target-w="${widthPct.toFixed(1)}%"
                  style="position:absolute; left:${leftPct.toFixed(1)}%; width:${widthPct.toFixed(1)}%; top:0; bottom:0; background:linear-gradient(90deg,#FF7A00,#FBBF24); border-radius:999px;"></div>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:20px; color:#94A3B8; margin-top:10px;">
                <span>${escHtml(minS)}%</span>
                <span style="color:#FBBF24; font-weight:700;">${escHtml(right.rangeLabel || `${rMin}% – ${rMax}%`)}</span>
                <span>${escHtml(maxS)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  if (layout === 'cost_flow') {
    const cards = Array.isArray(d.cards) ? d.cards.slice(0, 2) : [];
    const steps = Array.isArray(d.steps) ? d.steps.slice(0, 3) : [];
    return `
      <div style="display:flex; flex-direction:column; gap:30px;">
        <div data-anim="fade-up" data-delay="0.05" class="h2">${escHtml(d.title || 'โครงสร้างต้นทุนและห่วงโซ่ผลกระทบ')}</div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:30px;">
          ${cards.map((c, idx) => {
            const ct = tone(c.tone || (idx === 0 ? 'red' : 'orange'));
            return `
              <div data-anim="card-stagger" data-index="${idx}" data-delay="0.14" class="card" style="background:${ct.cardBg}; border-color:${ct.border}; display:flex; align-items:center; justify-content:space-between;">
                <div>
                  <div class="badge" style="background:${ct.soft}; color:${ct.text}; border:1px solid ${ct.border}; margin-bottom:14px;">${escHtml(c.badge)}</div>
                  <div class="kpi-num-lg" style="color:${ct.text};" ${countAttr(c.value, 0.2 + idx * 0.14)}>${escHtml(c.value)}</div>
                  <div style="font-size:23px; color:#CBD5E1; margin-top:8px;">${escHtml(c.unit || '')}</div>
                </div>
                <div style="width:118px; height:118px; border-radius:999px; background:${ct.soft}; border:2px solid ${ct.border}; display:flex; align-items:center; justify-content:center;">
                  ${broadcastIcon(c.icon || 'energy', ct.text, 54)}
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div data-anim="fade-up" data-delay="0.32" class="card" style="padding:26px 34px;">
          <div style="font-size:22px; color:#94A3B8; margin-bottom:18px; font-weight:600;">${escHtml(d.flowTitle || 'การส่งผ่านผลกระทบ')}</div>
          <div style="display:grid; grid-template-columns: 1fr 56px 1fr 56px 1fr; align-items:center; gap:10px;">
            ${steps.map((st, idx) => {
              const stTone = tone(st.tone || (idx === 2 ? 'red' : idx === 1 ? 'orange' : 'slate'));
              const box = `
                <div data-anim="card-stagger" data-index="${idx}" data-delay="0.45" style="background:${stTone.soft}; border:1px solid ${stTone.border}; border-radius:16px; padding:20px 22px; text-align:center;">
                  <div style="font-family:'Prompt',sans-serif; font-size:23px; font-weight:700; color:${stTone.text};">${escHtml(st.title)}</div>
                  <div style="font-size:19px; color:#E2E8F0; margin-top:6px;">${escHtml(st.desc)}</div>
                </div>`;
              const arrow = idx < steps.length - 1
                ? `<div data-anim="fade-up" data-delay="${(0.55 + idx * 0.15).toFixed(2)}" style="display:flex; justify-content:center;">
                     <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="${stTone.text}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                   </div>`
                : '';
              return box + arrow;
            }).join('')}
          </div>
        </div>
      </div>`;
  }

  if (layout === 'trend_line_forecast') {
    const xLabels = Array.isArray(d.xLabels) ? d.xLabels : [];
    const series = Array.isArray(d.series) ? d.series.slice(0, 2) : [];
    const summaryCards = Array.isArray(d.summaryCards) ? d.summaryCards.slice(0, 2) : [];
    const allVals = series.flatMap(s => (s.values || []).map(v => Number(v) || 0));
    const maxV = Math.max(...allVals, 1) * 1.15;
    const minV = Math.min(...allVals, 0) * 0.85;
    const span = Math.max(0.5, maxV - minV);
    const xPos = (i, len) => len <= 1 ? 420 : Math.round(150 + (i / (len - 1)) * 550);
    const yPos = (v) => Math.round(285 - ((v - minV) / span) * 215);

    return `
      <div style="display:grid; grid-template-columns: 1.08fr 0.92fr; gap:36px; align-items:stretch;">
        <div data-anim="fade-up" data-delay="0.06" class="card" style="display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div class="badge badge-blue" style="margin-bottom:12px;">
              ${broadcastIcon('trend_up', '#93C5FD', 20)}
              <span>${escHtml(d.badge || 'FORECAST')}</span>
            </div>
            <div class="h3">${escHtml(d.title || 'ทิศทางและประมาณการ')}</div>
          </div>
          <svg width="100%" height="365" viewBox="0 0 820 365">
            <line x1="70" y1="65" x2="770" y2="65" stroke="rgba(255,255,255,0.09)" stroke-dasharray="6 6"/>
            <line x1="70" y1="140" x2="770" y2="140" stroke="rgba(255,255,255,0.09)" stroke-dasharray="6 6"/>
            <line x1="70" y1="215" x2="770" y2="215" stroke="rgba(255,255,255,0.09)" stroke-dasharray="6 6"/>
            <line x1="70" y1="290" x2="770" y2="290" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
            ${series.map((sr, sIdx) => {
              const vals = sr.values || [];
              const st = tone(sr.tone || (sIdx === 0 ? 'orange' : 'blue'));
              const pts = vals.map((v, i) => `${xPos(i, vals.length)} ${yPos(Number(v) || 0)}`);
              const pathD = pts.length ? `M ${pts.join(' L ')}` : '';
              return `
                ${pathD ? `<path data-anim="line-draw" data-delay="${(0.2 + sIdx * 0.2).toFixed(2)}" d="${pathD}" stroke="${st.text}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
                ${vals.map((v, i) => {
                  const cx = xPos(i, vals.length);
                  const cy = yPos(Number(v) || 0);
                  const lblY = sIdx === 0 ? cy - 20 : cy + 34;
                  return `
                    <circle data-anim="fade-up" data-delay="${(0.35 + i * 0.16).toFixed(2)}" cx="${cx}" cy="${cy}" r="9" fill="${st.text}"/>
                    <text data-anim="fade-up" data-delay="${(0.4 + i * 0.16).toFixed(2)}" x="${cx}" y="${lblY}" fill="${st.text}" font-family="Prompt" font-weight="800" font-size="25" text-anchor="middle">${escHtml(sr.displays?.[i] ?? `${v}%`)}</text>
                  `;
                }).join('')}
              `;
            }).join('')}
            ${xLabels.map((xl, i) => `
              <text x="${xPos(i, xLabels.length)}" y="340" fill="#CBD5E1" font-size="21" font-weight="600" text-anchor="middle">${escHtml(xl)}</text>
            `).join('')}
          </svg>
          <div style="display:flex; gap:28px; justify-content:center; font-size:20px;">
            ${series.map((sr, i) => `<span style="color:${tone(sr.tone || (i === 0 ? 'orange' : 'blue')).text}; font-weight:700;">● ${escHtml(sr.name)}</span>`).join('')}
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:24px; justify-content:center;">
          ${summaryCards.map((sc, cIdx) => {
            const st = tone(sc.tone || (cIdx === 0 ? 'orange' : 'blue'));
            return `
              <div data-anim="card-stagger" data-index="${cIdx}" data-delay="0.25" class="card" style="background:${st.cardBg}; border-color:${st.border};">
                <div style="font-size:22px; color:${st.text}; font-weight:700; margin-bottom:16px;">${escHtml(sc.title)}</div>
                <div style="display:grid; grid-template-columns:repeat(${Math.max(1, (sc.items || []).length)}, 1fr); gap:18px;">
                  ${(sc.items || []).map((it, iIdx) => `
                    <div style="background:rgba(0,0,0,0.28); padding:18px 20px; border-radius:16px;">
                      <div style="font-size:19px; color:#94A3B8;">${escHtml(it.label)}</div>
                      <div style="font-family:'Prompt',sans-serif; font-size:52px; font-weight:800; color:${tone(it.tone || sc.tone || 'orange').text};" ${countAttr(it.value, 0.35 + iIdx * 0.12)}>${escHtml(it.value)}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>`;
  }

  if (layout === 'three_col_cards') {
    const cards = Array.isArray(d.cards) ? d.cards.slice(0, 3) : [];
    const callout = d.callout;
    return `
      <div style="display:flex; flex-direction:column; gap:30px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:24px;">
          <div data-anim="fade-up" data-delay="0.05">
            <div class="badge badge-red" style="margin-bottom:12px;">
              ${broadcastIcon('alert', '#FCA5A5', 20)}
              <span>${escHtml(d.badge || 'ประเด็นสำคัญ')}</span>
            </div>
            <div class="h2">${escHtml(d.title || '3 ประเด็นที่ต้องจับตา')}</div>
          </div>
          ${callout?.value ? `
            <div data-anim="card-stagger" data-index="0" data-delay="0.18" class="card card-glow-blue" style="padding:18px 34px; display:flex; align-items:center; gap:20px;">
              <div>
                <div style="font-size:19px; color:#93C5FD; font-weight:600;">${escHtml(callout.label || '')}</div>
                <div style="font-size:17px; color:#94A3B8;">${escHtml(callout.sub || '')}</div>
              </div>
              <div style="font-family:'Prompt',sans-serif; font-size:56px; font-weight:800; color:#60A5FA;" ${countAttr(callout.value, 0.25)}>${escHtml(callout.value)}</div>
            </div>
          ` : ''}
        </div>

        <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:26px;">
          ${cards.map((c, idx) => {
            const ct = tone(c.tone || (idx === 0 ? 'orange' : 'red'));
            return `
              <div data-anim="card-stagger" data-index="${idx}" data-delay="0.22" class="card" style="background:${ct.cardBg}; border-color:${ct.border}; display:flex; flex-direction:column; gap:16px;">
                <div style="width:62px; height:62px; border-radius:16px; background:${ct.soft}; border:1px solid ${ct.border}; display:flex; align-items:center; justify-content:center;">
                  ${broadcastIcon(c.icon || 'alert', ct.text, 32)}
                </div>
                <div style="font-family:'Prompt',sans-serif; font-size:30px; font-weight:700; color:${ct.text};">${escHtml(c.title)}</div>
                ${c.metric ? `<div style="font-family:'Prompt',sans-serif; font-size:46px; font-weight:800; color:#FFFFFF;" ${countAttr(c.metric, 0.35 + idx * 0.12)}>${escHtml(c.metric)}</div>` : ''}
                <div style="font-size:22px; color:#E2E8F0; line-height:1.5;">${escHtml(c.desc)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>`;
  }

  if (layout === 'stock_picks') {
    const stocks = Array.isArray(d.stocks) ? d.stocks.slice(0, 8) : [];
    const cardW = stocks.length <= 3 ? '31%' : 'calc(25% - 18px)';
    return `
      <div style="display:flex; flex-direction:column; gap:30px;">
        <div data-anim="fade-up" data-delay="0.05" style="text-align:center;">
          <div class="badge badge-amber" style="margin-bottom:14px;">
            ${broadcastIcon('trend_up', '#FBBF24', 20)}
            <span>${escHtml(d.badge || 'TOP STOCK PICKS')}</span>
          </div>
          <div class="h2">${escHtml(d.title || 'หุ้นเด่นแนะนำ')}</div>
        </div>
        <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:24px;">
          ${stocks.map((st, idx) => {
            const ct = tone(st.tone || (idx < 4 ? 'gold' : 'green'));
            return `
              <div data-anim="card-stagger" data-index="${idx}" data-delay="0.14" class="card" style="width:${cardW}; background:${ct.cardBg}; border-color:${ct.border}; padding:30px 24px; text-align:center;">
                <div style="font-family:'Prompt',sans-serif; font-size:48px; font-weight:800; color:${ct.text}; letter-spacing:1px;">${escHtml(st.symbol)}</div>
                <div style="font-size:21px; color:#E2E8F0; margin-top:8px;">${escHtml(st.desc || '')}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>`;
  }

  if (layout === 'earnings_yoy_qoq') {
    const metrics = Array.isArray(d.metrics) ? d.metrics.slice(0, 4) : [];
    return `
      <div style="display:flex; flex-direction:column; gap:28px;">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <div data-anim="fade-up" data-delay="0.05">
            <div class="badge badge-blue" style="margin-bottom:12px;">${escHtml(d.badge || 'ผลประกอบการบริษัทจดทะเบียน')}</div>
            <div class="h2">${escHtml(d.title || 'สรุปงบการเงิน')}</div>
          </div>
          <div data-anim="fade-up" data-delay="0.1" class="card" style="padding:14px 28px; font-family:'Prompt',sans-serif; font-size:26px; font-weight:700; color:#FDE68A;">
            ${escHtml(d.period || 'งวดล่าสุด')}
          </div>
        </div>
        <div style="display:grid; grid-template-columns: repeat(${Math.max(1, Math.min(4, metrics.length))}, 1fr); gap:24px;">
          ${metrics.map((m, idx) => {
            const mt = tone(m.tone || 'green');
            return `
              <div data-anim="card-stagger" data-index="${idx}" data-delay="0.16" class="card" style="background:${mt.cardBg}; border-color:${mt.border};">
                <div style="font-size:21px; color:#CBD5E1; font-weight:600;">${escHtml(m.label)}</div>
                <div style="font-family:'Prompt',sans-serif; font-size:52px; font-weight:800; color:#FFFFFF; margin:12px 0;" ${countAttr(m.value, 0.25 + idx * 0.1)}>${escHtml(m.value)}</div>
                <div style="display:flex; flex-direction:column; gap:8px; font-size:20px; border-top:1px solid rgba(255,255,255,0.12); padding-top:12px;">
                  ${m.yoy ? `<div><span style="color:#94A3B8;">YoY:</span> <strong style="color:${mt.text};">${escHtml(m.yoy)}</strong></div>` : ''}
                  ${m.qoq ? `<div><span style="color:#94A3B8;">QoQ:</span> <strong style="color:#FDE68A;">${escHtml(m.qoq)}</strong></div>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
        ${d.highlightNote ? `<div data-anim="fade-up" data-delay="0.45" class="card" style="padding:20px 28px; font-size:23px; color:#E2E8F0;">${escHtml(d.highlightNote)}</div>` : ''}
      </div>`;
  }

  if (layout === 'news_insert') {
    const ni = scene.newsInsert || {};
    const mode = ni.mode || 'split';
    const hasImg = Boolean(newsImageSrc);
    const metrics = Array.isArray(d.metrics) ? d.metrics.slice(0, 3) : [];
    const imgBox = hasImg
      ? `<div style="position:relative; width:100%; height:100%; border-radius:20px; overflow:hidden; border:1px solid rgba(255,255,255,0.16); background:#0F172A;">
           <img data-anim="news-photo" data-delay="0.1" src="${escHtml(newsImageSrc)}" alt="News Insert" style="width:100%; height:100%; object-fit:cover;"/>
           ${ni.credit ? `<div style="position:absolute; right:16px; bottom:14px; background:rgba(15,23,42,0.84); color:#E2E8F0; padding:6px 14px; border-radius:8px; font-size:18px; border:1px solid rgba(255,255,255,0.16);">ที่มา: ${escHtml(ni.credit)}</div>` : ''}
         </div>`
      : `<div style="width:100%; height:100%; min-height:420px; border-radius:20px; border:2px dashed rgba(255,159,28,0.4); background:rgba(255,159,28,0.05); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px;">
           ${broadcastIcon('chart', '#FF9F1C', 56)}
           <div style="font-family:'Prompt',sans-serif; font-size:26px; font-weight:700; color:#FDE68A;">พื้นที่วางรูปข่าวประกอบ (News Insert)</div>
           <div style="font-size:20px; color:#94A3B8;">อัปโหลดรูปข่าวจากแผงด้านขวาเพื่อแสดงผลตรงนี้</div>
         </div>`;

    if (mode === 'full') {
      return `
        <div style="display:grid; grid-template-rows: auto 1fr; gap:22px; height:100%;">
          <div data-anim="fade-up" data-delay="0.05" style="display:flex; align-items:center; justify-content:space-between;">
            <div class="h2" style="font-size:40px;">${escHtml(d.title || 'ภาพข่าวประกอบ')}</div>
            ${metrics[0] ? `<div class="badge badge-amber" style="font-size:26px;" ${countAttr(metrics[0].value, 0.2)}>${escHtml(metrics[0].label)}: ${escHtml(metrics[0].value)}</div>` : ''}
          </div>
          <div style="height:640px;">${imgBox}</div>
        </div>`;
    }

    if (mode === 'pip') {
      return `
        <div style="position:relative; height:100%; display:flex; align-items:center;">
          <div style="width:62%; padding-right:36px;">
            <div data-anim="fade-up" data-delay="0.05" class="badge badge-amber" style="margin-bottom:16px;">${escHtml(d.badge || 'ข่าวประกอบ')}</div>
            <div data-anim="fade-up" data-delay="0.14" class="h2" style="margin-bottom:20px;">${escHtml(d.title || '')}</div>
            <p data-anim="fade-up" data-delay="0.22" style="font-size:26px; color:#CBD5E1; line-height:1.5; margin-bottom:28px;">${escHtml(d.summary || '')}</p>
            <div style="display:flex; gap:18px; flex-wrap:wrap;">
              ${metrics.map((m, idx) => {
                const mt = tone(m.tone || 'orange');
                return `<div data-anim="card-stagger" data-index="${idx}" data-delay="0.3" class="card" style="padding:20px 28px; border-color:${mt.border};">
                  <div style="font-size:19px; color:#94A3B8;">${escHtml(m.label)}</div>
                  <div style="font-family:'Prompt',sans-serif; font-size:44px; font-weight:800; color:${mt.text};" ${countAttr(m.value, 0.35)}>${escHtml(m.value)}</div>
                </div>`;
              }).join('')}
            </div>
          </div>
          <div data-anim="card-stagger" data-index="1" data-delay="0.2" style="width:38%; height:460px; box-shadow:0 24px 60px rgba(0,0,0,0.6);">${imgBox}</div>
        </div>`;
    }

    // default 'split'
    return `
      <div style="display:grid; grid-template-columns: 1.05fr 0.95fr; gap:36px; align-items:stretch; height:100%;">
        <div style="height:100%; min-height:620px;">${imgBox}</div>
        <div style="display:flex; flex-direction:column; justify-content:center; gap:24px;">
          <div data-anim="fade-up" data-delay="0.06" class="badge badge-amber" style="width:fit-content;">${escHtml(d.badge || 'ภาพข่าว & สรุปตัวเลข')}</div>
          <div data-anim="fade-up" data-delay="0.14" class="h2">${escHtml(d.title || '')}</div>
          <p data-anim="fade-up" data-delay="0.22" style="font-size:25px; color:#CBD5E1; line-height:1.5;">${escHtml(d.summary || '')}</p>
          <div style="display:grid; grid-template-columns: repeat(${Math.max(1, metrics.length)}, 1fr); gap:18px;">
            ${metrics.map((m, idx) => {
              const mt = tone(m.tone || 'orange');
              return `<div data-anim="card-stagger" data-index="${idx}" data-delay="0.3" class="card" style="background:${mt.cardBg}; border-color:${mt.border}; padding:22px 24px;">
                <div style="font-size:19px; color:#94A3B8;">${escHtml(m.label)}</div>
                <div style="font-family:'Prompt',sans-serif; font-size:44px; font-weight:800; color:${mt.text}; margin-top:6px;" ${countAttr(m.value, 0.36)}>${escHtml(m.value)}</div>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>`;
  }

  if (layout === 'story_scene') {
    const ni = scene.newsInsert || {};
    const vc = scene.videoClip || {};
    const hasVideo = Boolean(vc.url);
    const hasImg = Boolean(newsImageSrc);
    const ht = tone(d.highlightTone || 'gold');
    const bgMedia = transparentVideoOverlay && hasVideo
      ? '' // alpha-transparent window so FFmpeg composites real AI MP4 underneath!
      : hasVideo
        ? `<video src="${escHtml(vc.url)}" autoplay loop muted playsinline style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;"></video>`
        : hasImg
          ? `<img data-anim="news-photo" data-delay="0.02" src="${escHtml(newsImageSrc)}" alt="Story Visual" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;"/>`
          : `<div style="position:absolute; inset:0; background:radial-gradient(circle at 68% 35%, rgba(255,255,255,0.12), transparent 55%), linear-gradient(135deg, rgba(15,23,42,0.85), rgba(7,10,18,0.95)); display:flex; align-items:center; justify-content:center;">
               <div style="text-align:center; opacity:0.65;">
                 ${broadcastIcon('sparkles', '#FBBF24', 64)}
                 <div style="font-family:'Prompt',sans-serif; font-size:26px; font-weight:700; color:#FDE68A; margin-top:12px;">กด "AI เจนวิดีโอ" / "เจนภาพ" หรืออัปโหลดสื่อในแผงขวา</div>
               </div>
             </div>`;
    return `
      <div style="position:relative; width:100%; height:100%; border-radius:24px; overflow:hidden; border:1px solid rgba(255,255,255,0.18); background:${transparentVideoOverlay && hasVideo ? 'transparent' : '#0B1220'}; box-shadow:0 24px 60px rgba(0,0,0,0.45);">
        ${bgMedia}
        <!-- Cinematic bottom-left narrative gradient scrim -->
        <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(6,10,18,0.08) 0%, rgba(6,10,18,0.28) 48%, rgba(6,10,18,0.88) 100%);"></div>

        ${d.highlightValue ? `
          <div data-anim="card-stagger" data-index="0" data-delay="0.22" style="position:absolute; top:36px; right:36px; background:rgba(10,15,26,0.84); border:1px solid ${ht.border}; border-radius:20px; padding:22px 32px; text-align:right; backdrop-filter:blur(12px);">
            <div style="font-size:20px; color:#CBD5E1; font-weight:600;">${escHtml(d.highlightLabel || 'ประเด็นสำคัญ')}</div>
            <div style="font-family:'Prompt',sans-serif; font-size:66px; font-weight:800; color:${ht.text}; line-height:1.05; margin-top:4px;" ${countAttr(d.highlightValue, 0.28)}>${escHtml(d.highlightValue)}</div>
          </div>
        ` : ''}

        <div style="position:absolute; left:48px; right:48px; bottom:42px; display:flex; flex-direction:column; gap:14px; max-width:1320px;">
          ${d.badge ? `<div data-anim="fade-up" data-delay="0.08" class="badge badge-amber">${escHtml(d.badge)}</div>` : ''}
          <div data-anim="fade-up" data-delay="0.16" class="h1" style="font-size:60px; text-shadow:0 4px 20px rgba(0,0,0,0.65);">${escHtml(d.title || 'เล่าเรื่องราวตามประเด็นข่าว')}</div>
          ${d.subtitle ? `<p data-anim="fade-up" data-delay="0.26" style="font-size:28px; color:#E2E8F0; line-height:1.45; max-width:1180px; text-shadow:0 2px 12px rgba(0,0,0,0.7);">${escHtml(d.subtitle)}</p>` : ''}
        </div>

        ${ni.credit ? `<div style="position:absolute; right:28px; bottom:24px; background:rgba(10,15,26,0.78); color:#CBD5E1; padding:6px 14px; border-radius:8px; font-size:17px; border:1px solid rgba(255,255,255,0.14);">ที่มา: ${escHtml(ni.credit)}</div>` : ''}
      </div>`;
  }

  // closing_channels
  const scheduleItems = Array.isArray(d.scheduleItems) ? d.scheduleItems : [
    { icon: 'calendar', label: 'พบกันทุกวัน', value: 'จันทร์ – ศุกร์' },
    { icon: 'clock', label: 'เวลาออกอากาศ', value: '14:00 น. โดยประมาณ' },
    { icon: 'globe', label: 'ทุกแพลตฟอร์ม', value: 'หุ้นอินไซด์ ออนไลน์' },
  ];
  return `
    <div data-anim="fade-up" data-delay="0.06" class="card card-glow-orange" style="max-width:1380px; width:100%; margin:0 auto; padding:54px 64px; text-align:center;">
      <div class="badge badge-amber" style="margin-bottom:22px; font-size:22px;">
        ${broadcastIcon('globe', '#FBBF24', 22)}
        <span>${escHtml(d.badge || 'รายการ หุ้นร้อน หุ้นอินไซด์')}</span>
      </div>
      <div class="h1" style="font-size:64px; margin-bottom:16px;">${escHtml(d.title || 'ติดตามข่าวหุ้นแบบเรียลไทม์')}</div>
      <div style="font-family:'Prompt',sans-serif; font-size:50px; font-weight:800; color:#FDE047; margin-bottom:30px;">
        ${escHtml(d.website || 'www.hooninside.com')}
      </div>
      <div style="display:flex; justify-content:center; gap:22px; flex-wrap:wrap;">
        ${scheduleItems.map((item, idx) => `
          <div data-anim="card-stagger" data-index="${idx}" data-delay="0.24" style="display:flex; align-items:center; gap:12px; background:rgba(255,255,255,0.07); padding:16px 26px; border-radius:16px; font-size:24px; color:#E2E8F0;">
            ${broadcastIcon(item.icon || 'calendar', '#FF9F1C', 24)}
            <span>${escHtml(item.label)} <strong style="color:#FF9F1C;">${escHtml(item.value)}</strong></span>
          </div>
        `).join('')}
      </div>
    </div>`;
}

export function renderSceneHtml(scene, episode, options = {}) {
  const {
    autoPlay = false,
    renderMode = 'motion',
    progressPct = 50,
    sponsorLogos = {},
    newsImageSrc = '',
    subtitlePreviewText = '',
    template = null,
    transparentVideoOverlay = false,
  } = options;

  const tpl = template || {};
  const theme = tpl.theme || {};
  const lc = tpl.layoutConfig || {};

  // Mood/Tone override (scene.mood takes precedence over episode.mood; 'auto' keeps template theme)
  const activeMoodId = (scene.mood && scene.mood !== 'auto') ? scene.mood : (episode?.mood || 'auto');
  const moodObj = MOOD_PRESETS.find(m => m.id === activeMoodId) || MOOD_PRESETS[0];

  const primary = moodObj.primary || theme.primary || '#FF7A00';
  const secondary = moodObj.secondary || theme.secondary || '#FBBF24';
  const bgBase = moodObj.bgBase || theme.bgBase || '#090C12';
  const bgGlow = moodObj.bgGlow || theme.bgGlow || '#1C1722';
  const brandBadge = tpl.brandBadge || 'หุ้นร้อน';
  const brandSub = tpl.brandSub || 'INSIDE';
  const website = tpl.website || 'hooninside.com';

  const brandPos = lc.brandPosition || 'top-left';
  const sponsorPos = lc.sponsorPosition || 'top-right';
  const sponsorSize = lc.sponsorSize || 'md';
  const sponsorLabel = lc.sponsorLabel !== undefined ? lc.sponsorLabel : 'สนับสนุนโดย';
  const lowerThirdStyle = lc.lowerThirdStyle || 'bar';
  const showWebsiteBadge = lc.showWebsiteBadge !== false;

  const spHeight = sponsorSize === 'lg' ? 68 : sponsorSize === 'sm' ? 40 : 52;
  const spImgH = sponsorSize === 'lg' ? 54 : sponsorSize === 'sm' ? 28 : 40;
  const spMinW = sponsorSize === 'lg' ? 156 : sponsorSize === 'sm' ? 98 : 124;

  const presetId = scene.motionPreset || 'broadcast_motion';
  const presetObj = MOTION_PRESETS.find(m => m.id === presetId) || MOTION_PRESETS[0];
  const speed = renderMode === 'fast' ? 0 : +(presetObj.speed * (moodObj.speedMul || 1)).toFixed(2);
  const sponsorKey = scene.sponsor || 'NER';
  const layoutMeta = LAYOUT_CATALOG.find(l => l.id === scene.layout) || LAYOUT_CATALOG[0];
  const backdropId = scene.backdrop || moodObj.backdrop || layoutMeta.defaultBackdrop || 'skyline';

  // Build effective sponsor logo lookup (supports both legacy string keys & template.sponsors objects)
  const resolvedLogos = { ...sponsorLogos };
  const tplSponsors = Array.isArray(tpl.sponsors) ? tpl.sponsors : [];
  for (const sp of tplSponsors) {
    if (sp && typeof sp === 'object' && sp.id && !resolvedLogos[sp.id] && sp.url) {
      resolvedLogos[sp.id] = sp.url;
    }
  }
  const allSponsorIds = tplSponsors.length
    ? tplSponsors.map(s => (typeof s === 'string' ? s : s.id)).filter(Boolean)
    : Object.keys(resolvedLogos);

  let sponsorHtml = '';
  if (sponsorPos !== 'none' && sponsorKey !== 'NONE') {
    if (sponsorKey === 'ALL') {
      sponsorHtml = `<div class="sponsor-box sponsor-pos-${escHtml(sponsorPos)}">
        ${sponsorLabel ? `<span class="sp-label">${escHtml(sponsorLabel)}</span>` : ''}
        ${allSponsorIds.map(k => resolvedLogos[k] ? `<div class="sp-pill"><img src="${escHtml(resolvedLogos[k])}" alt="${escHtml(k)}"/></div>` : '').join('')}
      </div>`;
    } else {
      const targetSrc = resolvedLogos[sponsorKey] || resolvedLogos[allSponsorIds[0]];
      if (targetSrc) {
        sponsorHtml = `<div class="sponsor-box sponsor-pos-${escHtml(sponsorPos)}">
          ${sponsorLabel ? `<span class="sp-label">${escHtml(sponsorLabel)}</span>` : ''}
          <div class="sp-pill"><img src="${escHtml(targetSrc)}" alt="${escHtml(sponsorKey)}"/></div>
        </div>`;
      }
    }
  }

  const brandBlockHtml = `
    <div class="brand-cluster brand-pos-${escHtml(brandPos)}">
      <div class="hoon-badge">
        <span class="btxt">${escHtml(brandBadge)}</span>
        ${brandSub ? `<span class="bsub">${escHtml(brandSub)}</span>` : ''}
      </div>
      <div class="section-pill">
        <span class="section-dot"></span>
        <span>${escHtml(scene.sectionTag || layoutMeta.name)}</span>
      </div>
    </div>`;

  const topWebsiteHtml = (showWebsiteBadge && lowerThirdStyle !== 'bar' && sponsorPos !== 'top-right')
    ? `<div class="top-site-pill">${escHtml(website)}</div>`
    : '';

  const lowerThirdHtml = lowerThirdStyle === 'hidden'
    ? ''
    : lowerThirdStyle === 'minimal'
      ? `<div class="lt-minimal ${sponsorPos === 'bottom-right' ? 'lt-avoid-right' : ''} ${brandPos === 'bottom-left' ? 'lt-avoid-left' : ''}">
           <span class="lt-min-dot"></span>
           <span class="lt-min-topic">${escHtml(episode.title || tpl.shortName || '')}</span>
           <span class="lt-sep"></span>
           <span class="lt-min-ticker">${escHtml(scene.tickerText || '')}</span>
         </div>`
      : `<div class="lower-third ${sponsorPos === 'bottom-right' ? 'lt-shrink-right' : ''}">
           <div class="lt-left">
             <span class="lt-topic">${escHtml(episode.title || 'ส่องข่าวหุ้นเด่น')}</span>
             <span class="lt-sep"></span>
             <span class="lt-ticker">${escHtml(scene.tickerText || '')}</span>
           </div>
           ${showWebsiteBadge ? `<div class="lt-right"><span class="lt-site">${escHtml(website)}</span></div>` : ''}
           <div class="progress-track"><div class="progress-fill"></div></div>
         </div>`;

  const bodyHtml = renderLayoutBody(scene, scene.data, episode, { newsImageSrc, sponsorLogos: resolvedLogos, transparentVideoOverlay });
  const subHtml = subtitlePreviewText
    ? `<div class="sub-preview-wrap"><div class="sub-preview-box">${escHtml(subtitlePreviewText)}</div></div>`
    : '';

  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=Prompt:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px; height: 1080px; overflow: hidden;
    background: ${transparentVideoOverlay ? 'transparent' : bgBase}; color: #F8FAFC;
    font-family: 'IBM Plex Sans Thai', 'DB Helvethaica X', 'Tahoma', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative; width: 1920px; height: 1080px;
    background: ${transparentVideoOverlay ? 'transparent' : `radial-gradient(ellipse 110% 80% at 75% 20%, ${bgGlow} 0%, ${bgBase} 58%, #06090F 100%)`};
    overflow: hidden;
  }
  .bg-art { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
  .bg-grid {
    position: absolute; inset: 0; z-index: 2; pointer-events: none;
    background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 64px 64px;
    mask-image: radial-gradient(ellipse 90% 80% at 50% 45%, black 20%, transparent 90%);
  }
  .brand-cluster { position: absolute; display: flex; align-items: center; gap: 18px; z-index: 22; }
  .brand-pos-top-left { top: 36px; left: 64px; }
  .brand-pos-bottom-left { bottom: 32px; left: 64px; }

  .hoon-badge {
    display: flex; align-items: center; gap: 12px;
    background: linear-gradient(135deg, ${primary} 0%, ${secondary} 100%);
    padding: 10px 22px; border-radius: 12px;
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(255, 255, 255, 0.28);
  }
  .hoon-badge .btxt { font-family: 'Prompt', sans-serif; font-weight: 800; font-size: 26px; color: #FFFFFF; text-shadow: 0 2px 6px rgba(0,0,0,0.3); }
  .hoon-badge .bsub { font-family: 'Prompt', sans-serif; font-weight: 700; font-size: 13px; background: #0F172A; color: ${secondary}; padding: 3px 10px; border-radius: 6px; letter-spacing: 0.8px; }
  .section-pill {
    display: inline-flex; align-items: center; gap: 10px;
    background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.2);
    padding: 12px 24px; border-radius: 999px;
    font-family: 'Prompt', sans-serif; font-size: 22px; font-weight: 600; color: #F8FAFC;
  }
  .section-dot { width: 10px; height: 10px; border-radius: 50%; background: ${primary}; box-shadow: 0 0 12px ${primary}; }

  .sponsor-box {
    position: absolute; z-index: 24;
    display: flex; align-items: center; gap: 12px;
    background: rgba(15, 23, 42, 0.82); border: 1px solid rgba(255,255,255,0.16);
    padding: 8px 14px; border-radius: 16px;
  }
  .sponsor-pos-top-right { top: 36px; right: 64px; }
  .sponsor-pos-top-left { top: 36px; left: 64px; }
  .sponsor-pos-bottom-right { bottom: 30px; right: 64px; }
  .sponsor-pos-bottom-left { bottom: 30px; left: 64px; }
  .sp-label { font-size: 15px; color: #CBD5E1; font-weight: 500; padding-left: 4px; }
  .sp-pill { background: #FFFFFF; border-radius: 10px; padding: 6px 14px; height: ${spHeight}px; min-width: ${spMinW}px; display: flex; align-items: center; justify-content: center; }
  .sp-pill img { max-height: ${spImgH}px; max-width: ${spMinW - 6}px; object-fit: contain; }

  .top-site-pill {
    position: absolute; top: 44px; right: 64px; z-index: 22;
    font-family: 'Prompt', sans-serif; font-weight: 700; font-size: 20px;
    color: ${secondary}; background: rgba(15, 23, 42, 0.78);
    border: 1px solid rgba(255,255,255,0.18); padding: 8px 20px; border-radius: 999px;
  }

  .stage {
    position: absolute; top: 132px; left: 64px; right: 64px; bottom: 132px;
    z-index: 10; display: flex; flex-direction: column; justify-content: center;
  }
  .lower-third {
    position: absolute; left: 64px; right: 64px; bottom: 32px; height: 76px;
    display: flex; align-items: center; justify-content: space-between;
    background: linear-gradient(90deg, rgba(16, 24, 38, 0.94) 0%, rgba(12, 18, 30, 0.90) 100%);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-left: 6px solid ${primary};
    border-radius: 14px; padding: 0 28px; z-index: 20; overflow: hidden;
  }
  .lower-third.lt-shrink-right { right: 340px; }
  .lt-minimal {
    position: absolute; left: 64px; right: 64px; bottom: 36px; height: 60px;
    display: flex; align-items: center; gap: 16px;
    background: rgba(9, 16, 28, 0.78); border: 1px solid rgba(255,255,255,0.12);
    border-radius: 12px; padding: 0 24px; z-index: 20; overflow: hidden;
  }
  .lt-minimal.lt-avoid-right { right: 360px; }
  .lt-minimal.lt-avoid-left { left: 460px; }
  .lt-min-dot { width: 10px; height: 10px; border-radius: 50%; background: ${primary}; flex-shrink: 0; }
  .lt-min-topic { font-family: 'Prompt', sans-serif; font-weight: 700; font-size: 22px; color: ${secondary}; white-space: nowrap; }
  .lt-min-ticker { font-size: 21px; color: #E2E8F0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .lt-left { display: flex; align-items: center; gap: 20px; min-width: 0; }
  .lt-topic { font-family: 'Prompt', sans-serif; font-weight: 700; font-size: 24px; color: ${primary}; white-space: nowrap; }
  .lt-sep { width: 2px; height: 26px; background: rgba(255,255,255,0.18); flex-shrink: 0; }
  .lt-ticker { font-size: 23px; font-weight: 500; color: #E2E8F0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .lt-site { font-family: 'Prompt', sans-serif; font-weight: 700; font-size: 20px; color: ${secondary}; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); padding: 6px 16px; border-radius: 999px; }
  .progress-track { position: absolute; bottom: 0; left: 0; right: 0; height: 4px; background: rgba(255,255,255,0.08); }
  .progress-fill { height: 100%; width: ${Math.max(0, Math.min(100, progressPct))}%; background: linear-gradient(90deg, ${primary}, ${secondary}); }
  .sub-preview-wrap { position: absolute; left: 120px; right: 120px; bottom: 124px; display: flex; justify-content: center; z-index: 25; pointer-events: none; }
  .sub-preview-box { background: rgba(7, 10, 16, 0.86); border: 1px solid rgba(255,255,255,0.18); color: #FFFFFF; padding: 10px 26px; border-radius: 10px; font-size: 28px; font-weight: 600; text-align: center; }

  .h1 { font-family: 'Prompt', sans-serif; font-weight: 800; font-size: 64px; line-height: 1.15; color: #FFFFFF; }
  .h2 { font-family: 'Prompt', sans-serif; font-weight: 700; font-size: 42px; line-height: 1.22; color: #FFFFFF; }
  .h3 { font-family: 'Prompt', sans-serif; font-weight: 600; font-size: 30px; line-height: 1.3; color: #F1F5F9; }
  .accent-orange { color: ${primary}; }
  .accent-gold { color: ${secondary}; }
  .card {
    background: rgba(15, 23, 42, 0.80); border: 1px solid rgba(255,255,255,0.12);
    border-radius: 24px; padding: 30px 34px; box-shadow: 0 20px 50px rgba(0,0,0,0.42);
  }
  .card-glow-orange { border-color: ${primary}66; background: linear-gradient(155deg, ${bgGlow}DD 0%, rgba(15,23,42,0.90) 100%); }
  .card-glow-blue { border-color: rgba(96,165,250,0.42); background: linear-gradient(155deg, rgba(16,30,56,0.88) 0%, rgba(15,23,42,0.90) 100%); }
  .kpi-num-lg { font-family: 'Prompt', sans-serif; font-weight: 800; font-size: 104px; line-height: 1.02; font-variant-numeric: tabular-nums; }
  .kpi-label { font-size: 23px; font-weight: 600; color: #CBD5E1; margin-bottom: 10px; }
  .badge { display: inline-flex; align-items: center; gap: 10px; padding: 8px 18px; border-radius: 999px; font-size: 20px; font-weight: 700; width: fit-content; }
  .badge-amber { background: rgba(245,158,11,0.18); color: ${secondary}; border: 1px solid rgba(251,191,36,0.4); }
  .badge-red { background: rgba(239,68,68,0.18); color: #FCA5A5; border: 1px solid rgba(248,113,113,0.4); }
  .badge-blue { background: rgba(59,130,246,0.18); color: #93C5FD; border: 1px solid rgba(96,165,250,0.4); }
</style>
</head>
<body>
  <div class="canvas">
    ${transparentVideoOverlay ? '' : `<div class="bg-art">${renderBackdropSvg(backdropId)}</div><div class="bg-grid"></div>`}
    ${brandBlockHtml}
    ${topWebsiteHtml}
    ${sponsorHtml}
    <div class="stage">${bodyHtml}</div>
    ${subHtml}
    ${lowerThirdHtml}
  </div>

<script>
(function() {
  const SPEED = ${speed};
  const easeOutCubic = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

  // Pre-measure line lengths for stroke-dasharray reveal
  const lineEls = Array.from(document.querySelectorAll('[data-anim="line-draw"]'));
  lineEls.forEach((el) => {
    try {
      const len = el.getTotalLength();
      el.dataset.pathLen = String(len);
      el.style.strokeDasharray = String(len);
    } catch {}
  });

  function formatCount(finalStr, t) {
    if (t >= 1 || SPEED === 0) return finalStr;
    const match = String(finalStr).match(/^([~+\\-]?\\s*)(\\d+(?:\\.\\d+)?)(.*)$/);
    if (!match) return finalStr;
    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr);
    const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
    const current = (target * t).toFixed(decimals);
    return prefix + current + suffix;
  }

  window.__setMotionTime = function(secRaw) {
    const sec = SPEED === 0 ? 10 : Math.max(0, Number(secRaw) || 0) * SPEED;

    document.querySelectorAll('[data-anim="fade-up"]').forEach((el) => {
      const delay = parseFloat(el.dataset.delay || '0');
      const p = easeOutCubic((sec - delay) / 0.45);
      el.style.opacity = String(p);
      el.style.transform = 'translateY(' + ((1 - p) * 26).toFixed(2) + 'px)';
    });

    document.querySelectorAll('[data-anim="card-stagger"]').forEach((el) => {
      const idx = parseInt(el.dataset.index || '0', 10);
      const baseDelay = parseFloat(el.dataset.delay || '0.12');
      const delay = baseDelay + idx * 0.11;
      const p = easeOutCubic((sec - delay) / 0.45);
      el.style.opacity = String(p);
      const scale = 0.94 + 0.06 * p;
      const ty = (1 - p) * 22;
      el.style.transform = 'translateY(' + ty.toFixed(2) + 'px) scale(' + scale.toFixed(4) + ')';
    });

    document.querySelectorAll('[data-anim="bar"]').forEach((el) => {
      const delay = parseFloat(el.dataset.delay || '0.2');
      const baseY = parseFloat(el.dataset.baseY || '290');
      const targetY = parseFloat(el.dataset.targetY || '100');
      const targetH = parseFloat(el.dataset.targetH || '190');
      const p = easeOutCubic((sec - delay) / 0.65);
      const curH = targetH * p;
      const curY = baseY - curH;
      el.setAttribute('y', curY.toFixed(2));
      el.setAttribute('height', curH.toFixed(2));
    });

    lineEls.forEach((el) => {
      const delay = parseFloat(el.dataset.delay || '0.2');
      const len = parseFloat(el.dataset.pathLen || '0');
      if (!len) return;
      const p = easeOutCubic((sec - delay) / 0.75);
      el.style.strokeDashoffset = String((len * (1 - p)).toFixed(2));
    });

    document.querySelectorAll('[data-anim="gauge-fill"]').forEach((el) => {
      const delay = parseFloat(el.dataset.delay || '0.35');
      const targetW = parseFloat(el.dataset.targetW || '10%');
      const p = easeOutCubic((sec - delay) / 0.65);
      el.style.width = (targetW * p).toFixed(2) + '%';
    });

    document.querySelectorAll('[data-anim="count-up"]').forEach((el) => {
      const delay = parseFloat(el.dataset.delay || '0.15');
      const finalStr = el.dataset.final || '';
      const p = easeOutCubic((sec - delay) / 0.95);
      // Lock strictly to exact verified finalStr once p >= 0.995
      el.textContent = p >= 0.995 ? finalStr : formatCount(finalStr, p);
    });

    document.querySelectorAll('[data-anim="news-photo"]').forEach((el) => {
      const delay = parseFloat(el.dataset.delay || '0.05');
      const p = easeOutCubic((sec - delay) / 1.4);
      const scale = 1.07 - 0.07 * p;
      el.style.transform = 'scale(' + scale.toFixed(4) + ')';
    });

    document.querySelectorAll('[data-anim="ambient-float"]').forEach((el) => {
      const shift = Math.sin(sec * 1.4) * 8;
      el.style.transform = 'translateY(' + shift.toFixed(2) + 'px)';
    });
  };

  let rafId = null;
  window.__replayMotion = function() {
    if (rafId) cancelAnimationFrame(rafId);
    const start = performance.now();
    function tick(now) {
      const elapsed = (now - start) / 1000;
      window.__setMotionTime(elapsed);
      if (elapsed < 2.6) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.__setMotionTime(10);
      }
    }
    window.__setMotionTime(0);
    rafId = requestAnimationFrame(tick);
  };

  if (${autoPlay ? 'true' : 'false'}) {
    window.__replayMotion();
  } else {
    window.__setMotionTime(10);
  }
})();
</script>
</body>
</html>`;
}
