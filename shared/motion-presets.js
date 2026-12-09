// Pro Motion Graphics Engine & Deterministic Timeline Runtime
// Shared between Browser Live Preview (60fps) and Playwright Full-Scene 30fps Renderer

export const MOTION_THEMES = [
  {
    id: 'hooninside_gold',
    name: 'Hooninside Broadcast Gold',
    bg: '#081224',
    bg2: '#132B4F',
    accent: '#F59E0B',
    accent2: '#38BDF8',
    text: '#F8FAFC',
    muted: '#94A3B8',
    card: 'rgba(15, 28, 52, 0.86)',
    border: 'rgba(245, 158, 11, 0.42)',
  },
  {
    id: 'ceemeagain_neon',
    name: 'Tech Review Neon (สไตล์ Ceemeagain)',
    bg: '#09090F',
    bg2: '#1E1136',
    accent: '#FF2E93',
    accent2: '#00F0FF',
    text: '#FFFFFF',
    muted: '#C4B5FD',
    card: 'rgba(22, 16, 42, 0.88)',
    border: 'rgba(0, 240, 255, 0.45)',
  },
  {
    id: 'editorial_light',
    name: 'Prompt Motion Clean White',
    bg: '#F8FAFC',
    bg2: '#E2E8F0',
    accent: '#F0442C',
    accent2: '#0F172A',
    text: '#0F172A',
    muted: '#475569',
    card: 'rgba(255, 255, 255, 0.94)',
    border: 'rgba(15, 23, 42, 0.14)',
  },
  {
    id: 'urgent_crimson',
    name: 'Breaking News Crimson',
    bg: '#140609',
    bg2: '#3A0B14',
    accent: '#EF4444',
    accent2: '#FBBF24',
    text: '#FFF1F2',
    muted: '#FDA4AF',
    card: 'rgba(42, 10, 18, 0.90)',
    border: 'rgba(239, 68, 68, 0.5)',
  },
  {
    id: 'bullish_emerald',
    name: 'Bullish Growth Emerald',
    bg: '#051510',
    bg2: '#0C3527',
    accent: '#10B981',
    accent2: '#FDE047',
    text: '#ECFDF5',
    muted: '#6EE7B7',
    card: 'rgba(8, 36, 26, 0.88)',
    border: 'rgba(16, 185, 129, 0.48)',
  },
  {
    id: 'midnight_cyber',
    name: 'Apple Keynote Midnight',
    bg: '#05070B',
    bg2: '#111827',
    accent: '#6366F1',
    accent2: '#22D3EE',
    text: '#F9FAFB',
    muted: '#9CA3AF',
    card: 'rgba(17, 24, 39, 0.86)',
    border: 'rgba(99, 102, 241, 0.45)',
  },
];

export const TYPO_STYLES = [
  { id: 'mask_slide', name: 'Mask Slide Reveal (เลื่อนโผล่คมๆ)' },
  { id: 'spring_pop', name: 'Spring Bounce Pop (เด้งสปริงทีละคำ)' },
  { id: 'marker_highlight', name: 'Highlight Marker (ปาดแถบสีหลังคำ)' },
  { id: 'kinetic_slam', name: 'Kinetic Slam (กระแทกจังหวะแรง)' },
  { id: 'glitch_punch', name: 'Cyber Glitch Punch (กระตุกเทค)' },
  { id: 'typewriter_tick', name: 'Typewriter Tick (พิมพ์ดีดทีละจังหวะ)' },
];

export const MOTION_TEMPLATES = [
  {
    id: 'kinetic_title_slam',
    name: 'Kinetic Title Opener',
    category: 'Typography',
    desc: 'พาดหัวใหญ่เคลื่อนไหวแบบ Showreel + แถบไฮไลท์ + ซับพาดหัว',
    defaultDuration: 5,
    defaults: {
      badge: 'EXCLUSIVE BRIEF',
      title: 'เจาะลึก 10 เทรนด์ AI',
      highlight: 'เปลี่ยนโลกการลงทุน 2026',
      subtitle: 'สรุปครบทุกประเด็นสำคัญ ตัวเลขจริง และโอกาสทำกำไรในตลาดหุ้นไทย-สหรัฐ',
      items: ['AI Infrastructure', 'Robotics & Edge', 'Energy Boom'],
    },
  },
  {
    id: 'ceemeagain_rank_badge',
    name: 'Top 10 Gadget / Ranking Pop',
    category: 'YouTube Style',
    desc: 'ป้ายอันดับ #01 เด้งสปริง + ชื่อเรื่อง + 3 จุดเด่นสไตล์ Ceemeagain',
    defaultDuration: 6,
    defaults: {
      badge: 'อันดับ #01',
      title: 'Smart AI Glasses Ultra',
      highlight: 'น้ำหนักเบาแค่ 38 กรัม',
      subtitle: 'แปลภาษาไทยเรียลไทม์ + จอ Micro-OLED 4K ในตัว',
      items: ['แบตอึด 14 ชั่วโมง', 'กล้อง 4K 60fps กันสั่น', 'ราคาเปิดตัว $499'],
    },
  },
  {
    id: 'kpi_counter_surge',
    name: 'KPI Counter + Sparkline Surge',
    category: 'Finance & Data',
    desc: 'ตัวเลขวิ่งขึ้นแบบ Spring + กราฟเส้นวาด SVG + ป้ายเปอร์เซ็นต์',
    defaultDuration: 6,
    defaults: {
      badge: 'Q4 EARNINGS SURGE',
      title: 'กำไรสุทธิพุ่งทำนิวไฮ',
      highlight: '+42.8%',
      subtitle: 'เทียบช่วงเดียวกันปีก่อน (YoY) สูงกว่าตลาดคาดการณ์',
      items: ['รายได้ 18,450 ลบ.', 'อัตรากำไรขั้นต้น 34.2%', 'ปันผล 1.25 บาท/หุ้น'],
    },
  },
  {
    id: 'callout_lower_third',
    name: 'Lower-Third Callout (วางทับวิดีโอ)',
    category: 'Overlay',
    desc: 'แถบชื่อหัวข้อ / ชื่อผู้พูดเด้งเข้า-ออก เหมาะ Export พื้นใสวางทับคลิป',
    defaultDuration: 5,
    defaults: {
      badge: 'LIVE ANALYSIS',
      title: 'หุ้นกลุ่มพลังงานและดาต้าเซ็นเตอร์',
      highlight: 'จับตาแนวรับสำคัญ 1,420 จุด',
      subtitle: 'hooninside.com · อัปเดตเรียลไทม์',
      items: ['SET +14.2', 'USD/THB 33.45'],
    },
  },
  {
    id: 'comparison_vs_split',
    name: 'VS Split Comparison',
    category: 'Comparison',
    desc: 'เทียบ 2 ฝั่งซ้าย-ขวาพร้อมเส้นแบ่ง Slash และตัวเลขเปรียบเทียบ',
    defaultDuration: 6,
    defaults: {
      badge: 'HEAD-TO-HEAD',
      title: 'เปรียบเทียบ 2 ทางเลือก',
      highlight: 'VS',
      subtitle: 'ต่างกันชัดเจนทั้งความเร็วและต้นทุน',
      items: ['ฝั่ง A: เร็วขึ้น 3.5x · ต้นทุนต่ำ', 'ฝั่ง B: ความแม่นยำ 99.4% · ครบเครื่อง'],
    },
  },
  {
    id: 'quote_highlighter',
    name: 'Quote + Marker Highlight',
    category: 'Typography',
    desc: 'โควตคำพูดพร้อมแถบปากกาไฮไลท์ปาดทับคำสำคัญทีละบรรทัด',
    defaultDuration: 6,
    defaults: {
      badge: 'KEY TAKEAWAY',
      title: 'โอกาสใหญ่ที่สุดมักเกิดตอนที่ตลาดกำลังลังเล',
      highlight: 'โฟกัสที่งบการเงินและกระแสเงินสดจริง',
      subtitle: '— บทวิเคราะห์ หุ้นร้อน INSIDE',
      items: ['คัดหุ้นกำไรโตจริง', 'ปันผลสม่ำเสมอ'],
    },
  },
  {
    id: 'chapter_bumper',
    name: 'Chapter Bumper Transition',
    category: 'Transition',
    desc: 'ฉากคั่นหัวข้อตอน (01 / 02 / 03) จังหวะกระชับพร้อมแถบวิ่ง',
    defaultDuration: 3.5,
    defaults: {
      badge: 'CHAPTER 01',
      title: 'ภาพรวมตลาดและจุดเปลี่ยนสำคัญ',
      highlight: '01',
      subtitle: 'ประเด็นที่นักลงทุนต้องรู้ก่อนเปิดตลาด',
      items: [],
    },
  },
  {
    id: 'spec_checklist_pop',
    name: 'Spec & Feature Checklist',
    category: 'YouTube Style',
    desc: 'การ์ดสเปก / จุดเด่น 4 ข้อ เด้งเรียงจังหวะพร้อมเช็กถูกและเสียง Pop',
    defaultDuration: 6,
    defaults: {
      badge: '4 ไฮไลท์ห้ามพลาด',
      title: 'สรุปจุดเด่นครบใน 6 วินาที',
      highlight: 'VERIFIED 100%',
      subtitle: 'ทดสอบใช้งานจริงแล้วทุกฟีเจอร์',
      items: [
        'ประมวลผลเร็วขึ้น 2.4 เท่า',
        'รองรับภาษาไทยสมบูรณ์ 100%',
        'ประหยัดพลังงานมากกว่าเดิม 40%',
        'พร้อมใช้งานจริงทันทีวันนี้',
      ],
    },
  },
  {
    id: 'breaking_news_ticker',
    name: 'Breaking News Alert',
    category: 'Broadcast',
    desc: 'ข่าวด่วนพร้อมวงคลื่นเรดาร์เตือนภัย พาดหัวกระแทก และแถบข่าววิ่ง',
    defaultDuration: 6,
    defaults: {
      badge: 'BREAKING NEWS',
      title: 'เฟดส่งสัญญาณลดดอกเบี้ยเร็วกว่าคาด',
      highlight: '-0.50% โอกาสทะลุ 78%',
      subtitle: 'ตลาดหุ้นเอเชียและทองคำดีดตัวรับข่าวทันทีหลังประกาศ',
      items: ['GOLD +2.1%', 'NASDAQ +1.8%', 'SET FUTURES +12 pts'],
    },
  },
  {
    id: 'custom_prompt_motion',
    name: 'Prompt-to-Motion (AI Custom)',
    category: 'Prompt Motion',
    desc: 'สร้างโมชั่นกราฟิกจากคำสั่ง AI สไตล์ prompt-motion.com แบบไม่จำกัดลูกเล่น',
    defaultDuration: 6,
    defaults: {
      badge: 'AI MOTION',
      title: 'Custom Prompt Motion',
      highlight: 'สร้างด้วย AI',
      subtitle: 'พิมพ์คำสั่งหรือเลือกสูตรด้านล่างแล้วกด "ให้ AI สร้างโมชั่น"',
      items: [],
    },
  },
];

export const PROMPT_MOTION_RECIPES = [
  {
    id: 'showreel_opener',
    name: 'Showreel Opener (สไตล์ Prompt Motion)',
    prompt: 'Create a slick 6-second 16:9 broadcast showreel opener with bold kinetic typography that masks in word by word, a sweeping orange accent bar, floating subtle grid lines, and a snappy final lockup with spring overshoot.',
  },
  {
    id: 'ces_gadget_rank',
    name: 'จัดอันดับ 10 Gadget (สไตล์ Ceemeagain)',
    prompt: 'Create a high-energy 6-second YouTube tech review ranking card for "#01 Smart AI Glasses" with neon magenta & cyan accents, spring-bouncing rank badge, animated spec pills popping in sequentially, and subtle floating glass panels.',
  },
  {
    id: 'stock_kpi_surge',
    name: 'กราฟหุ้นพุ่ง + ตัวเลข KPI วิ่งขึ้น',
    prompt: 'Create a 6-second financial news motion graphic showing "+42.8% YoY Profit Surge" with an animated glowing emerald SVG upward trend chart drawing smoothly, counting-up KPI hero number, and 3 staggered metric cards.',
  },
  {
    id: 'apple_keynote_feature',
    name: 'เปิดตัวฟีเจอร์สไตล์ Apple Keynote',
    prompt: 'Create a clean 6-second dark-mode product launch motion graphic with dramatic radial spotlight glow, ultra-crisp kinetic headline reveal, 3 sleek bento feature cards animating in with spring physics, and subtle specular sweep.',
  },
  {
    id: 'editorial_highlight',
    name: 'ไฮไลท์ข่าวสไตล์ Vox / The Economist',
    prompt: 'Create a 6-second crisp editorial white-paper motion graphic with bold black headline, animated red-orange marker highlighter sweeping behind key phrases, and clean geometric accent lines.',
  },
  {
    id: 'breaking_alert',
    name: 'Breaking News ด่วนเศรษฐกิจ',
    prompt: 'Create a 5-second urgent breaking financial news stinger with pulsing crimson radar rings, diagonal kinetic slash wipe, bold headline slam, and continuous scrolling bottom ticker bar.',
  },
];

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getMotionSfxEvents(templateId, duration = 6, itemCount = 3) {
  const dur = Math.max(2, Number(duration) || 6);
  const events = [{ timeSec: 0.05, sfx: 'whoosh', gain: 0.9 }];
  if (templateId === 'kinetic_title_slam' || templateId === 'breaking_news_ticker' || templateId === 'chapter_bumper') {
    events.push({ timeSec: 0.25, sfx: 'slam', gain: 1.0 });
    events.push({ timeSec: 0.72, sfx: 'ding', gain: 0.7 });
  } else if (templateId === 'kpi_counter_surge') {
    events.push({ timeSec: 0.22, sfx: 'riser', gain: 0.75 });
    events.push({ timeSec: 0.85, sfx: 'ding', gain: 0.95 });
  } else {
    events.push({ timeSec: 0.22, sfx: 'pop', gain: 0.95 });
  }

  const count = Math.min(5, Math.max(0, Number(itemCount) || 0));
  for (let i = 0; i < count; i++) {
    const t = +(0.95 + i * 0.26).toFixed(2);
    if (t < dur - 0.6) {
      events.push({ timeSec: t, sfx: i === count - 1 ? 'ding' : 'pop', gain: 0.75 });
    }
  }
  if (dur > 2.2) {
    events.push({ timeSec: +(dur - 0.45).toFixed(2), sfx: 'whoosh', gain: 0.65 });
  }
  return events;
}

export function renderMotionGraphicHtml(config = {}, opts = {}) {
  const {
    templateId = 'kinetic_title_slam',
    themeId = 'hooninside_gold',
    typoStyle = 'mask_slide',
    aspectRatio = '16:9',
    duration = 6,
    speed = 1.0,
    transparent = false,
    badge = '',
    title = '',
    highlight = '',
    subtitle = '',
    items = [],
    customHtml = '',
    layerState = {},
    extraLayers = [],
  } = config;

  const autoPlay = opts.autoPlay !== false;
  const interactive = Boolean(opts.interactive);
  const selectedLayerId = String(opts.selectedLayerId || '');
  const isVertical = aspectRatio === '9:16';
  const W = isVertical ? 1080 : 1920;
  const H = isVertical ? 1920 : 1080;
  const dur = Math.max(2, Math.min(20, Number(duration) || 6));

  // If custom_prompt_motion with AI-generated self-contained HTML
  if (templateId === 'custom_prompt_motion' && String(customHtml || '').trim().length > 40) {
    const raw = String(customHtml).trim();
    const isFullDoc = /<!doctype html|<html/i.test(raw);
    if (isFullDoc) {
      const inject = `<script>window.__MOTION_DURATION__=${dur};window.__AUTO_PLAY__=${autoPlay ? 'true' : 'false'};</script>`;
      return raw.includes('</head>') ? raw.replace('</head>', `${inject}</head>`) : `${inject}${raw}`;
    }
  }

  const tpl = MOTION_TEMPLATES.find(t => t.id === templateId) || MOTION_TEMPLATES[0];
  const th = MOTION_THEMES.find(t => t.id === themeId) || MOTION_THEMES[0];
  const effBadge = badge || tpl.defaults.badge;
  const effTitle = title || tpl.defaults.title;
  const effHighlight = highlight || tpl.defaults.highlight;
  const effSubtitle = subtitle || tpl.defaults.subtitle;
  const effItems = (Array.isArray(items) && items.length > 0 ? items : tpl.defaults.items || []).filter(Boolean);
  const safeExtraLayers = Array.isArray(extraLayers) ? extraLayers : [];

  const isOverlay = transparent || templateId === 'callout_lower_third';
  const bgCss = isOverlay
    ? 'background: transparent;'
    : `background: radial-gradient(circle at 75% 22%, ${th.bg2} 0%, ${th.bg} 72%);`;

  const titleWords = String(effTitle).split(/\s+/).filter(Boolean);
  const kineticTitleHtml = titleWords.map((w, idx) =>
    `<span class="kw-wrap"><span class="kw" data-kw="${idx}">${esc(w)}</span></span>`
  ).join(' ');

  const la = (id, name) => `data-layer-id="${esc(id)}" data-layer-name="${esc(name)}"`;

  let bodyStage = '';
  if (templateId === 'callout_lower_third') {
    bodyStage = `
      <div class="lt-shell" ${la('box', '📦 กรอบแถบ Lower-Third')} data-m="slide-left" data-d="0.08">
        <div class="lt-bar" ${la('decor', '📏 แถบเส้นสีด้านซ้าย')} data-m="scale-y" data-d="0.0"></div>
        <div class="lt-content">
          <div class="pill-badge" ${la('badge', '🏷 ป้ายหัวข้อ (Badge)')} data-m="pop" data-d="0.18"><span class="pulse-dot"></span>${esc(effBadge)}</div>
          <div class="lt-title" ${la('title', '🔤 พาดหัวหลัก (Title)')}>${kineticTitleHtml}</div>
          <div class="lt-sub-row">
            <span class="lt-hl" ${la('highlight', '✨ ข้อความไฮไลท์')} data-m="highlight" data-d="0.55">${esc(effHighlight)}</span>
            <span class="lt-sub" ${la('subtitle', '📝 คำอธิบายรอง')} data-m="fade-up" data-d="0.65">${esc(effSubtitle)}</span>
          </div>
        </div>
      </div>
    `;
  } else if (templateId === 'ceemeagain_rank_badge') {
    bodyStage = `
      <div class="stage-grid ${isVertical ? 'is-vert' : ''}">
        <div class="rank-hero">
          <div class="rank-num-card" ${la('badge', '🏆 ป้ายอันดับ (Badge)')} data-m="slam" data-d="0.08">${esc(effBadge)}</div>
          <div class="hero-title" ${la('title', '🔤 พาดหัวหลัก (Title)')}>${kineticTitleHtml}</div>
          <div class="hl-pill" ${la('highlight', '✨ ข้อความไฮไลท์')} data-m="highlight" data-d="0.52">${esc(effHighlight)}</div>
          <div class="hero-sub" ${la('subtitle', '📝 คำอธิบายรอง')} data-m="fade-up" data-d="0.65">${esc(effSubtitle)}</div>
        </div>
        <div class="stack-cards">
          ${effItems.map((it, idx) => `
            <div class="pop-card" ${la(`item_${idx}`, `📋 การ์ดจุดเด่น #${idx + 1}`)} data-m="card-pop" data-d="${(0.85 + idx * 0.24).toFixed(2)}">
              <div class="pop-idx">0${idx + 1}</div>
              <div class="pop-txt">${esc(it)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (templateId === 'kpi_counter_surge') {
    bodyStage = `
      <div class="stage-grid ${isVertical ? 'is-vert' : ''}">
        <div class="kpi-left">
          <div class="pill-badge" ${la('badge', '🏷 ป้ายหัวข้อ (Badge)')} data-m="pop" data-d="0.08">${esc(effBadge)}</div>
          <div class="hero-title sm" ${la('title', '🔤 พาดหัวหลัก (Title)')}>${kineticTitleHtml}</div>
          <div class="kpi-big" ${la('highlight', '🔢 ตัวเลข KPI หลัก')} data-m="count-up" data-d="0.24" data-final="${esc(effHighlight)}">${esc(effHighlight)}</div>
          <div class="hero-sub" ${la('subtitle', '📝 คำอธิบายรอง')} data-m="fade-up" data-d="0.58">${esc(effSubtitle)}</div>
        </div>
        <div class="kpi-right">
          <div class="chart-card" ${la('chart', '📈 การ์ดกราฟเส้น (Chart)')} data-m="card-pop" data-d="0.32">
            <svg viewBox="0 0 640 280" class="spark-svg">
              <defs>
                <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="${th.accent}" stop-opacity="0.45"/>
                  <stop offset="100%" stop-color="${th.accent}" stop-opacity="0"/>
                </linearGradient>
              </defs>
              <path d="M24,230 C110,210 155,175 235,185 C320,195 385,115 470,92 C535,74 575,45 616,28 L616,265 L24,265 Z" fill="url(#sg)" data-m="fade-up" data-d="0.55"/>
              <path id="sparkLine" d="M24,230 C110,210 155,175 235,185 C320,195 385,115 470,92 C535,74 575,45 616,28" fill="none" stroke="${th.accent}" stroke-width="8" stroke-linecap="round" data-m="svg-draw" data-d="0.35"/>
              <circle cx="616" cy="28" r="12" fill="${th.accent2}" data-m="pop" data-d="1.05"/>
            </svg>
          </div>
          <div class="mini-pills">
            ${effItems.map((it, idx) => `<div class="mini-pill" ${la(`item_${idx}`, `🏷 ป้ายย่อย #${idx + 1}`)} data-m="card-pop" data-d="${(0.9 + idx * 0.2).toFixed(2)}">${esc(it)}</div>`).join('')}
          </div>
        </div>
      </div>
    `;
  } else if (templateId === 'comparison_vs_split') {
    const leftTxt = effItems[0] || 'ฝั่ง A';
    const rightTxt = effItems[1] || 'ฝั่ง B';
    bodyStage = `
      <div class="center-col">
        <div class="pill-badge" ${la('badge', '🏷 ป้ายหัวข้อ (Badge)')} data-m="pop" data-d="0.06">${esc(effBadge)}</div>
        <div class="hero-title sm center" ${la('title', '🔤 พาดหัวหลัก (Title)')}>${kineticTitleHtml}</div>
        <div class="vs-row">
          <div class="vs-box" ${la('item_0', '⬅ การ์ดฝั่ง A')} data-m="slide-left" data-d="0.35">
            <div class="vs-tag">OPTION A</div>
            <div class="vs-val">${esc(leftTxt)}</div>
          </div>
          <div class="vs-orb" ${la('highlight', '⚡ ป้ายวงกลม VS')} data-m="slam" data-d="0.55">${esc(effHighlight || 'VS')}</div>
          <div class="vs-box alt" ${la('item_1', '➡ การ์ดฝั่ง B')} data-m="slide-right" data-d="0.45">
            <div class="vs-tag">OPTION B</div>
            <div class="vs-val">${esc(rightTxt)}</div>
          </div>
        </div>
        <div class="hero-sub center" ${la('subtitle', '📝 คำอธิบายรอง')} data-m="fade-up" data-d="0.82">${esc(effSubtitle)}</div>
      </div>
    `;
  } else if (templateId === 'quote_highlighter') {
    bodyStage = `
      <div class="center-col quote-col">
        <div class="pill-badge" ${la('badge', '🏷 ป้ายหัวข้อ (Badge)')} data-m="pop" data-d="0.08">${esc(effBadge)}</div>
        <div class="quote-mark" ${la('decor', '❝ เครื่องหมายคำพูด')} data-m="pop" data-d="0.16">“</div>
        <div class="hero-title center" ${la('title', '🔤 พาดหัวหลัก (Title)')}>${kineticTitleHtml}</div>
        <div class="marker-line" ${la('highlight', '✨ แถบไฮไลท์')} data-m="highlight" data-d="0.58">${esc(effHighlight)}</div>
        <div class="hero-sub center" ${la('subtitle', '📝 คำอธิบายรอง')} data-m="fade-up" data-d="0.88">${esc(effSubtitle)}</div>
      </div>
    `;
  } else if (templateId === 'chapter_bumper') {
    bodyStage = `
      <div class="center-col">
        <div class="chapter-ghost" ${la('highlight', '🔢 เลขตอนขนาดใหญ่')} data-m="slam" data-d="0.05">${esc(effHighlight || '01')}</div>
        <div class="pill-badge" ${la('badge', '🏷 ป้ายหัวข้อ (Badge)')} data-m="pop" data-d="0.18">${esc(effBadge)}</div>
        <div class="hero-title center" ${la('title', '🔤 พาดหัวหลัก (Title)')}>${kineticTitleHtml}</div>
        <div class="sweep-rule" ${la('decor', '📏 เส้นแบ่งกราฟิก')} data-m="scale-x" data-d="0.42"></div>
        <div class="hero-sub center" ${la('subtitle', '📝 คำอธิบายรอง')} data-m="fade-up" data-d="0.55">${esc(effSubtitle)}</div>
      </div>
    `;
  } else if (templateId === 'spec_checklist_pop') {
    bodyStage = `
      <div class="center-col">
        <div class="pill-badge" ${la('badge', '🏷 ป้ายหัวข้อ (Badge)')} data-m="pop" data-d="0.06">${esc(effBadge)}</div>
        <div class="hero-title sm center" ${la('title', '🔤 พาดหัวหลัก (Title)')}>${kineticTitleHtml}</div>
        <div class="check-grid">
          ${effItems.map((it, idx) => `
            <div class="check-card" ${la(`item_${idx}`, `✅ การ์ดเช็กลิสต์ #${idx + 1}`)} data-m="card-pop" data-d="${(0.45 + idx * 0.22).toFixed(2)}">
              <div class="check-icon">✓</div>
              <div class="check-txt">${esc(it)}</div>
            </div>
          `).join('')}
        </div>
        <div class="hero-sub center" ${la('subtitle', '📝 คำอธิบายรอง')} data-m="fade-up" data-d="1.15">${esc(effSubtitle)}</div>
      </div>
    `;
  } else if (templateId === 'breaking_news_ticker') {
    bodyStage = `
      <div class="center-col">
        <div class="alert-ring" ${la('decor', '📡 วงคลื่นเรดาร์')} data-m="pulse"></div>
        <div class="pill-badge urgent" ${la('badge', '🚨 ป้ายข่าวด่วน')} data-m="slam" data-d="0.05"><span class="pulse-dot"></span>${esc(effBadge)}</div>
        <div class="hero-title center" ${la('title', '🔤 พาดหัวหลัก (Title)')}>${kineticTitleHtml}</div>
        <div class="hl-pill big" ${la('highlight', '✨ ข้อความไฮไลท์')} data-m="highlight" data-d="0.46">${esc(effHighlight)}</div>
        <div class="hero-sub center" ${la('subtitle', '📝 คำอธิบายรอง')} data-m="fade-up" data-d="0.65">${esc(effSubtitle)}</div>
      </div>
      <div class="ticker-strip" ${la('ticker', '📰 แถบข่าววิ่งด้านล่าง')}>
        <div class="ticker-track" data-m="ticker">
          ${[...effItems, ...effItems, ...effItems].map(it => `<span class="ticker-item">● ${esc(it)}</span>`).join('')}
        </div>
      </div>
    `;
  } else {
    // Default: kinetic_title_slam
    bodyStage = `
      <div class="center-col">
        <div class="pill-badge" ${la('badge', '🏷 ป้ายหัวข้อ (Badge)')} data-m="pop" data-d="0.06">${esc(effBadge)}</div>
        <div class="hero-title center" ${la('title', '🔤 พาดหัวหลัก (Title)')}>${kineticTitleHtml}</div>
        <div class="marker-line" ${la('highlight', '✨ แถบไฮไลท์')} data-m="highlight" data-d="0.48">${esc(effHighlight)}</div>
        <div class="hero-sub center" ${la('subtitle', '📝 คำอธิบายรอง')} data-m="fade-up" data-d="0.68">${esc(effSubtitle)}</div>
        ${effItems.length ? `
          <div class="mini-pills center">
            ${effItems.map((it, idx) => `<div class="mini-pill" ${la(`item_${idx}`, `🏷 ป้ายย่อย #${idx + 1}`)} data-m="card-pop" data-d="${(0.9 + idx * 0.18).toFixed(2)}">${esc(it)}</div>`).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  const extraLayersHtml = safeExtraLayers.map((ex, idx) => {
    const id = ex.id || `extra_${idx}`;
    const styleKind = ex.style || 'pill';
    const label = ex.name || `➕ ข้อความเสริม: ${String(ex.text || '').slice(0, 22)}`;
    return `
      <div class="extra-layer" ${la(id, label)} data-extra="1">
        <div class="extra-inner extra-${esc(styleKind)}" data-m="pop" data-d="${(0.25 + idx * 0.15).toFixed(2)}">${esc(ex.text || 'ข้อความใหม่')}</div>
      </div>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=Prompt:wght@600;700;800&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${W}px; height: ${H}px; overflow: hidden;
    font-family: 'Prompt', 'IBM Plex Sans Thai', sans-serif;
    color: ${th.text};
    ${bgCss}
    position: relative;
    user-select: none;
  }
  .bg-grid {
    position: absolute; inset: -60px;
    background-image: linear-gradient(${th.border} 1px, transparent 1px), linear-gradient(90deg, ${th.border} 1px, transparent 1px);
    background-size: 84px 84px;
    opacity: ${isOverlay ? '0' : '0.16'};
    pointer-events: none;
  }
  .bg-orb {
    position: absolute; width: 720px; height: 720px; border-radius: 50%;
    background: radial-gradient(circle, ${th.accent}33 0%, transparent 68%);
    top: -180px; right: -120px; filter: blur(24px);
    display: ${isOverlay ? 'none' : 'block'};
    pointer-events: none;
  }
  .world {
    position: relative; z-index: 2; width: 100%; height: 100%;
    padding: ${isVertical ? '120px 64px' : '84px 110px'};
    display: flex; align-items: ${templateId === 'callout_lower_third' ? 'flex-end' : 'center'};
    justify-content: ${templateId === 'callout_lower_third' ? 'flex-start' : 'center'};
  }
  .center-col { display: flex; flex-direction: column; align-items: center; gap: 28px; max-width: 1520px; width: 100%; }
  .stage-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 56px; align-items: center; width: 100%; }
  .stage-grid.is-vert { grid-template-columns: 1fr; gap: 40px; }
  .pill-badge {
    display: inline-flex; align-items: center; gap: 12px;
    padding: 12px 28px; border-radius: 999px;
    background: ${th.accent}24; border: 2px solid ${th.accent};
    color: ${th.accent}; font-size: 26px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
  }
  .pill-badge.urgent { background: ${th.accent}; color: #fff; box-shadow: 0 0 36px ${th.accent}88; }
  .pulse-dot { width: 14px; height: 14px; border-radius: 50%; background: currentColor; display: inline-block; }
  .hero-title { font-size: ${isVertical ? '76px' : '94px'}; font-weight: 800; line-height: 1.12; letter-spacing: -0.02em; }
  .hero-title.sm { font-size: ${isVertical ? '60px' : '70px'}; }
  .hero-title.center { text-align: center; }
  .kw-wrap { display: inline-block; overflow: hidden; vertical-align: bottom; padding: 4px 2px; }
  .kw { display: inline-block; will-change: transform, opacity; }
  .marker-line {
    font-size: ${isVertical ? '44px' : '54px'}; font-weight: 700;
    padding: 12px 34px; border-radius: 16px;
    background: linear-gradient(90deg, ${th.accent}, ${th.accent2});
    color: #09090B; box-shadow: 0 18px 46px ${th.accent}44;
  }
  .hl-pill {
    display: inline-block; margin-top: 16px; padding: 14px 30px; border-radius: 16px;
    background: ${th.accent}26; border: 2px solid ${th.accent}; color: ${th.accent};
    font-size: 38px; font-weight: 700;
  }
  .hl-pill.big { font-size: 52px; padding: 16px 40px; }
  .hero-sub { font-family: 'IBM Plex Sans Thai', sans-serif; font-size: 32px; line-height: 1.48; color: ${th.muted}; max-width: 1120px; }
  .hero-sub.center { text-align: center; }
  .rank-num-card {
    display: inline-block; padding: 14px 36px; border-radius: 20px; margin-bottom: 20px;
    background: linear-gradient(135deg, ${th.accent}, ${th.accent2});
    color: #09090B; font-size: 46px; font-weight: 800; box-shadow: 0 16px 40px ${th.accent}55;
  }
  .stack-cards { display: flex; flex-direction: column; gap: 22px; }
  .pop-card {
    display: flex; align-items: center; gap: 22px; padding: 26px 32px;
    border-radius: 22px; background: ${th.card}; border: 2px solid ${th.border};
    backdrop-filter: blur(12px);
  }
  .pop-idx {
    width: 60px; height: 60px; border-radius: 16px; display: flex; align-items: center; justify-content: center;
    background: ${th.accent}; color: #09090B; font-size: 28px; font-weight: 800; flex-shrink: 0;
  }
  .pop-txt { font-size: 32px; font-weight: 600; }
  .kpi-big { font-size: 136px; font-weight: 800; line-height: 1.02; color: ${th.accent}; margin: 16px 0; text-shadow: 0 12px 44px ${th.accent}55; }
  .chart-card { padding: 28px; border-radius: 26px; background: ${th.card}; border: 2px solid ${th.border}; }
  .spark-svg { width: 100%; height: auto; display: block; }
  .mini-pills { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 22px; }
  .mini-pills.center { justify-content: center; }
  .mini-pill {
    padding: 14px 26px; border-radius: 14px; background: ${th.card}; border: 1.5px solid ${th.border};
    font-size: 26px; font-weight: 600; color: ${th.text};
  }
  .lt-shell {
    display: flex; align-items: stretch; gap: 24px;
    background: ${th.card}; border: 2px solid ${th.border}; border-radius: 24px;
    padding: 28px 42px; backdrop-filter: blur(14px); box-shadow: 0 24px 60px rgba(0,0,0,0.45);
    max-width: 1380px;
  }
  .lt-bar { width: 12px; border-radius: 99px; background: linear-gradient(180deg, ${th.accent}, ${th.accent2}); }
  .lt-title { font-size: 52px; font-weight: 800; margin: 10px 0 8px; }
  .lt-sub-row { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
  .lt-hl { padding: 6px 18px; border-radius: 10px; background: ${th.accent}; color: #09090B; font-size: 24px; font-weight: 700; }
  .lt-sub { font-size: 24px; color: ${th.muted}; }
  .vs-row { display: grid; grid-template-columns: 1fr auto 1fr; gap: 36px; align-items: center; width: 100%; margin: 16px 0; }
  .vs-box { padding: 44px; border-radius: 26px; background: ${th.card}; border: 2px solid ${th.accent}; }
  .vs-box.alt { border-color: ${th.accent2}; }
  .vs-tag { font-size: 22px; font-weight: 700; color: ${th.accent}; letter-spacing: 0.1em; margin-bottom: 14px; }
  .vs-box.alt .vs-tag { color: ${th.accent2}; }
  .vs-val { font-size: 38px; font-weight: 700; line-height: 1.35; }
  .vs-orb {
    width: 118px; height: 118px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    background: linear-gradient(135deg, ${th.accent}, ${th.accent2}); color: #09090B;
    font-size: 42px; font-weight: 800; box-shadow: 0 0 44px ${th.accent}77;
  }
  .quote-mark { font-size: 130px; line-height: 0.6; color: ${th.accent}; font-weight: 800; }
  .chapter-ghost {
    position: absolute; font-size: 440px; font-weight: 800; color: ${th.accent}; opacity: 0.09;
    user-select: none; pointer-events: none;
  }
  .sweep-rule { width: 420px; height: 8px; border-radius: 99px; background: linear-gradient(90deg, ${th.accent}, ${th.accent2}); }
  .check-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; width: 100%; max-width: 1440px; }
  .check-card {
    display: flex; align-items: center; gap: 20px; padding: 28px 32px;
    border-radius: 22px; background: ${th.card}; border: 2px solid ${th.border};
  }
  .check-icon {
    width: 54px; height: 54px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    background: ${th.accent}; color: #09090B; font-size: 30px; font-weight: 800; flex-shrink: 0;
  }
  .check-txt { font-size: 30px; font-weight: 600; line-height: 1.3; }
  .ticker-strip {
    position: absolute; left: 0; right: 0; bottom: 0; height: 74px;
    background: ${th.accent}; color: #09090B; display: flex; align-items: center; overflow: hidden;
  }
  .ticker-track { display: flex; gap: 64px; white-space: nowrap; font-size: 30px; font-weight: 800; padding-left: 60px; }
  .alert-ring {
    position: absolute; width: 640px; height: 640px; border-radius: 50%;
    border: 4px solid ${th.accent}; opacity: 0.18; pointer-events: none;
  }
  .extra-layer {
    position: absolute; left: 50%; top: 18%; z-index: 20;
    transform: translate(-50%, -50%);
  }
  .extra-inner {
    font-weight: 800; white-space: nowrap;
  }
  .extra-pill {
    padding: 16px 34px; border-radius: 999px; font-size: 36px;
    background: linear-gradient(135deg, ${th.accent}, ${th.accent2}); color: #09090B;
    box-shadow: 0 14px 36px rgba(0,0,0,0.42);
  }
  .extra-title {
    font-size: 64px; color: ${th.text};
    text-shadow: 0 8px 28px rgba(0,0,0,0.65);
  }
  .extra-glass {
    padding: 18px 34px; border-radius: 20px; font-size: 34px;
    background: ${th.card}; border: 2px solid ${th.accent}; color: ${th.text};
    backdrop-filter: blur(12px);
  }
  [data-layer-id] {
    transform-origin: center center;
  }
  ${interactive ? `
    [data-layer-id]:not(#bgGrid):not(#bgOrb) {
      cursor: grab;
      pointer-events: auto !important;
      transition: outline-color 0.12s;
    }
    [data-layer-id]:not(#bgGrid):not(#bgOrb):hover {
      outline: 3px dashed rgba(56, 189, 248, 0.85);
      outline-offset: 8px;
    }
    [data-layer-id].ms-selected {
      outline: 4px solid #f97316 !important;
      outline-offset: 10px;
      cursor: grabbing;
    }
    #msCanvasHud {
      position: fixed; z-index: 9999; display: none; align-items: center; gap: 14px;
      padding: 10px 18px; border-radius: 14px;
      background: rgba(15, 23, 42, 0.94); color: #f8fafc;
      border: 2px solid #f97316; box-shadow: 0 12px 32px rgba(0,0,0,0.55);
      font-family: 'IBM Plex Sans Thai', sans-serif; font-size: 22px; font-weight: 700;
      pointer-events: auto;
    }
    #msCanvasHud button {
      border: none; border-radius: 10px; padding: 6px 16px; cursor: pointer;
      font-size: 20px; font-weight: 700; font-family: inherit;
    }
    #msHudReset { background: #334155; color: #f8fafc; }
    #msHudDel { background: #ef4444; color: #fff; }
  ` : ''}
</style>
</head>
<body>
  <div class="bg-grid" id="bgGrid" ${la('bg_grid', '🕸 พื้นหลังตาราง (Grid)')}></div>
  <div class="bg-orb" id="bgOrb" ${la('bg_orb', '🌈 แสงฟุ้งพื้นหลัง (Glow)')}></div>
  <div class="world" id="world">${bodyStage}${extraLayersHtml}</div>
  ${interactive ? `
    <div id="msCanvasHud">
      <span id="msHudName">เลเยอร์</span>
      <button id="msHudReset" type="button">↺ รีเซ็ต</button>
      <button id="msHudDel" type="button">🗑 ลบ</button>
    </div>
  ` : ''}
<script>
(function() {
  const DUR = ${dur};
  const SPEED = ${Number(speed || 1.0)};
  const TYPO = ${JSON.stringify(typoStyle)};
  const INTERACTIVE = ${interactive ? 'true' : 'false'};
  const LAYER_STATE = ${JSON.stringify(layerState || {})};

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOutExpo = (x) => { const t = clamp01(x); return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); };
  const easeOutBack = (x) => { const t = clamp01(x); const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);

  function applyLayerTransform(el, st) {
    if (!el) return;
    const x = Number(st?.x || 0);
    const y = Number(st?.y || 0);
    const sc = Number(st?.scale || 1);
    const hidden = Boolean(st?.hidden);
    el.style.translate = x + 'px ' + y + 'px';
    el.style.scale = String(sc);
    el.style.display = hidden ? 'none' : '';
  }

  function applyAllLayers() {
    document.querySelectorAll('[data-layer-id]').forEach((el) => {
      const id = el.dataset.layerId;
      if (LAYER_STATE[id]) applyLayerTransform(el, LAYER_STATE[id]);
    });
  }
  applyAllLayers();

  const svgPaths = Array.from(document.querySelectorAll('[data-m="svg-draw"]'));
  svgPaths.forEach(p => {
    const len = p.getTotalLength ? p.getTotalLength() : 900;
    p.dataset.len = String(len);
    p.style.strokeDasharray = String(len);
    p.style.strokeDashoffset = String(len);
  });

  function formatCount(finalStr, progress) {
    const m = String(finalStr).match(/^([^0-9+-]*)([+-]?)([0-9.,]+)(.*)$/);
    if (!m) return finalStr;
    const [, prefix, sign, numRaw, suffix] = m;
    const target = parseFloat(numRaw.replace(/,/g, ''));
    if (!Number.isFinite(target)) return finalStr;
    const decimals = (numRaw.split('.')[1] || '').length;
    const cur = (target * progress).toFixed(decimals);
    return prefix + sign + cur + suffix;
  }

  window.__MOTION_DURATION__ = DUR;
  window.__setMotionTime = function(secRaw) {
    const tRaw = Math.max(0, Number(secRaw) || 0);
    const t = tRaw * SPEED;
    const exitP = tRaw > (DUR - 0.42) ? easeOutCubic((tRaw - (DUR - 0.42)) / 0.42) : 0;

    // Continuous subtle camera drift across entire duration
    const world = document.getElementById('world');
    if (world) {
      const driftScale = 1 + (tRaw / Math.max(1, DUR)) * 0.025 - exitP * 0.04;
      world.style.transform = 'scale(' + driftScale.toFixed(4) + ') translateY(' + (exitP * -28).toFixed(1) + 'px)';
      world.style.opacity = String((1 - exitP).toFixed(3));
    }
    const bgGrid = document.getElementById('bgGrid');
    if (bgGrid) {
      bgGrid.style.transform = 'translate(' + (-tRaw * 12).toFixed(1) + 'px, ' + (-tRaw * 6).toFixed(1) + 'px)';
    }

    // Kinetic typography per-word animation
    document.querySelectorAll('.kw').forEach((el) => {
      const idx = parseInt(el.dataset.kw || '0', 10);
      const d = 0.16 + idx * 0.09;
      if (TYPO === 'spring_pop') {
        const p = easeOutBack((t - d) / 0.42);
        el.style.opacity = String(clamp01((t - d) / 0.18));
        el.style.transform = 'translateY(' + ((1 - p) * 44).toFixed(1) + 'px) scale(' + (0.65 + 0.35 * p).toFixed(3) + ')';
      } else if (TYPO === 'kinetic_slam') {
        const p = easeOutExpo((t - d) / 0.28);
        el.style.opacity = String(clamp01((t - d) / 0.1));
        el.style.transform = 'scale(' + (1.75 - 0.75 * p).toFixed(3) + ')';
      } else if (TYPO === 'glitch_punch') {
        const p = clamp01((t - d) / 0.22);
        const jitter = p < 1 && p > 0 ? Math.sin(t * 95 + idx) * 14 * (1 - p) : 0;
        el.style.opacity = String(p > 0.05 ? 1 : 0);
        el.style.transform = 'translateX(' + jitter.toFixed(1) + 'px) skewX(' + (jitter * 0.9).toFixed(1) + 'deg)';
      } else if (TYPO === 'typewriter_tick') {
        el.style.opacity = t >= d ? '1' : '0';
        el.style.transform = 'none';
      } else if (TYPO === 'marker_highlight') {
        const p = easeOutExpo((t - d) / 0.36);
        el.style.opacity = String(clamp01(p * 1.4));
        el.style.transform = 'translateY(' + ((1 - p) * 28).toFixed(1) + 'px)';
      } else {
        // mask_slide
        const p = easeOutExpo((t - d) / 0.48);
        el.style.opacity = String(clamp01(p * 1.5));
        el.style.transform = 'translateY(' + ((1 - p) * 105).toFixed(1) + '%)';
      }
    });

    document.querySelectorAll('[data-m]').forEach((el) => {
      const m = el.dataset.m;
      const d = parseFloat(el.dataset.d || '0');
      if (m === 'pop') {
        const p = easeOutBack((t - d) / 0.42);
        el.style.opacity = String(clamp01((t - d) / 0.16));
        el.style.transform = 'scale(' + (0.7 + 0.3 * p).toFixed(3) + ')';
      } else if (m === 'slam') {
        const p = easeOutExpo((t - d) / 0.3);
        el.style.opacity = String(clamp01((t - d) / 0.1));
        el.style.transform = 'scale(' + (1.6 - 0.6 * p).toFixed(3) + ')';
      } else if (m === 'fade-up') {
        const p = easeOutCubic((t - d) / 0.46);
        el.style.opacity = String(p.toFixed(3));
        el.style.transform = 'translateY(' + ((1 - p) * 28).toFixed(1) + 'px)';
      } else if (m === 'highlight') {
        const p = easeOutExpo((t - d) / 0.48);
        el.style.opacity = String(clamp01(p * 2));
        el.style.clipPath = 'inset(0 ' + ((1 - p) * 100).toFixed(1) + '% 0 0)';
      } else if (m === 'card-pop') {
        const p = easeOutBack((t - d) / 0.46);
        el.style.opacity = String(clamp01((t - d) / 0.2));
        el.style.transform = 'translateY(' + ((1 - p) * 34).toFixed(1) + 'px) scale(' + (0.9 + 0.1 * p).toFixed(3) + ')';
      } else if (m === 'slide-left') {
        const p = easeOutExpo((t - d) / 0.5);
        el.style.opacity = String(clamp01(p * 1.6));
        el.style.transform = 'translateX(' + ((1 - p) * -90).toFixed(1) + 'px)';
      } else if (m === 'slide-right') {
        const p = easeOutExpo((t - d) / 0.5);
        el.style.opacity = String(clamp01(p * 1.6));
        el.style.transform = 'translateX(' + ((1 - p) * 90).toFixed(1) + 'px)';
      } else if (m === 'scale-y') {
        const p = easeOutExpo((t - d) / 0.4);
        el.style.transformOrigin = 'top center';
        el.style.transform = 'scaleY(' + p.toFixed(3) + ')';
      } else if (m === 'scale-x') {
        const p = easeOutExpo((t - d) / 0.5);
        el.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      } else if (m === 'count-up') {
        const p = easeOutExpo((t - d) / 1.05);
        const fin = el.dataset.final || '';
        el.style.opacity = String(clamp01((t - d) / 0.15));
        el.textContent = p >= 0.995 ? fin : formatCount(fin, p);
      } else if (m === 'svg-draw') {
        const p = easeOutCubic((t - d) / 0.95);
        const len = parseFloat(el.dataset.len || '900');
        el.style.strokeDashoffset = String((len * (1 - p)).toFixed(1));
      } else if (m === 'ticker') {
        el.style.transform = 'translateX(' + (-tRaw * 165).toFixed(1) + 'px)';
      } else if (m === 'pulse') {
        const s = 0.85 + ((tRaw * 0.7) % 1) * 0.9;
        const op = 0.25 * (1 - ((tRaw * 0.7) % 1));
        el.style.transform = 'scale(' + s.toFixed(3) + ')';
        el.style.opacity = op.toFixed(3);
      }
    });
  };

  let rafId = null;
  let playStart = 0;
  window.__playMotion = function(fromSec = 0) {
    if (rafId) cancelAnimationFrame(rafId);
    playStart = performance.now() - fromSec * 1000;
    function loop(now) {
      const elapsed = (now - playStart) / 1000;
      const t = elapsed % DUR;
      window.__setMotionTime(t);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  };
  window.__pauseMotion = function() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  };

  if (${autoPlay ? 'true' : 'false'}) {
    window.__playMotion(0);
  } else {
    window.__setMotionTime(0);
  }

  if (INTERACTIVE) {
    let selectedId = ${JSON.stringify(selectedLayerId)};
    const hud = document.getElementById('msCanvasHud');
    const hudName = document.getElementById('msHudName');

    function post(msg) {
      try { window.parent.postMessage(msg, '*'); } catch {}
    }

    function discoverLayers() {
      const list = [];
      document.querySelectorAll('[data-layer-id]').forEach((el) => {
        const id = el.dataset.layerId;
        const st = LAYER_STATE[id] || { x: 0, y: 0, scale: 1, hidden: false };
        list.push({
          id,
          name: el.dataset.layerName || id,
          isExtra: el.dataset.extra === '1',
          x: Number(st.x || 0),
          y: Number(st.y || 0),
          scale: Number(st.scale || 1),
          hidden: Boolean(st.hidden),
        });
      });
      post({ type: 'ms:layers-discovered', layers: list });
    }

    function updateHud(el) {
      if (!hud) return;
      if (!el || el.style.display === 'none') {
        hud.style.display = 'none';
        return;
      }
      const rect = el.getBoundingClientRect();
      hudName.textContent = el.dataset.layerName || el.dataset.layerId;
      hud.style.display = 'flex';
      const topPos = Math.max(16, rect.top - 66);
      const leftPos = Math.max(16, Math.min(${W} - 440, rect.left));
      hud.style.top = topPos + 'px';
      hud.style.left = leftPos + 'px';
    }

    function selectLayer(id, notify = true) {
      selectedId = id || '';
      document.querySelectorAll('[data-layer-id].ms-selected').forEach(n => n.classList.remove('ms-selected'));
      const el = selectedId ? document.querySelector('[data-layer-id="' + CSS.escape(selectedId) + '"]') : null;
      if (el) {
        el.classList.add('ms-selected');
        updateHud(el);
      } else if (hud) {
        hud.style.display = 'none';
      }
      if (notify) post({ type: 'ms:layer-select', id: selectedId });
    }

    let editingEl = null;
    function finishInlineEdit(commit) {
      if (!editingEl) return;
      const el = editingEl;
      editingEl = null;
      const id = el.dataset.layerId;
      el.contentEditable = 'false';
      el.style.outline = '';
      el.style.background = el.dataset.origBg || '';
      el.style.cursor = 'grab';
      const newText = (el.innerText || '').trim();
      if (commit && newText) {
        post({ type: 'ms:layer-edit-text', id, text: newText });
      }
    }

    document.addEventListener('dblclick', (e) => {
      if (e.target.closest('#msCanvasHud')) return;
      const target = e.target.closest('[data-layer-id]');
      if (!target || target.id === 'bgGrid' || target.id === 'bgOrb') return;
      const id = target.dataset.layerId;
      if (id === 'chart' || id === 'decor' || id === 'box' || id === 'ticker') return;
      e.preventDefault();
      e.stopPropagation();
      if (editingEl && editingEl !== target) finishInlineEdit(true);
      window.__pauseMotion && window.__pauseMotion();
      selectLayer(id, true);
      // For item cards with nested text element, edit the text node inside
      const editableTarget = target.querySelector('.pop-txt, .check-txt, .vs-val, .extra-inner') || target;
      editableTarget.dataset.layerId = id;
      editableTarget.dataset.origBg = editableTarget.style.background || '';
      editingEl = editableTarget;
      editableTarget.contentEditable = 'true';
      editableTarget.style.cursor = 'text';
      editableTarget.style.outline = '4px solid #38bdf8';
      editableTarget.focus();
      try {
        const range = document.createRange();
        range.selectNodeContents(editableTarget);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch {}
    });

    document.addEventListener('focusout', (e) => {
      if (editingEl && (e.target === editingEl || editingEl.contains(e.target))) {
        finishInlineEdit(true);
      }
    });

    let drag = null;
    document.addEventListener('pointerdown', (e) => {
      if (editingEl && (e.target === editingEl || editingEl.contains(e.target))) return;
      if (editingEl) finishInlineEdit(true);
      if (e.target.closest('#msCanvasHud')) return;
      const target = e.target.closest('[data-layer-id]');
      if (!target || target.id === 'bgGrid' || target.id === 'bgOrb') {
        selectLayer('', true);
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      const id = target.dataset.layerId;
      selectLayer(id, true);
      const st = LAYER_STATE[id] || { x: 0, y: 0, scale: 1, hidden: false };
      LAYER_STATE[id] = { x: Number(st.x || 0), y: Number(st.y || 0), scale: Number(st.scale || 1), hidden: Boolean(st.hidden) };
      drag = {
        id,
        el: target,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: LAYER_STATE[id].x,
        origY: LAYER_STATE[id].y,
      };
      try { target.setPointerCapture(e.pointerId); } catch {}
    });

    document.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = Math.round(e.clientX - drag.startClientX);
      const dy = Math.round(e.clientY - drag.startClientY);
      const st = LAYER_STATE[drag.id];
      st.x = drag.origX + dx;
      st.y = drag.origY + dy;
      applyLayerTransform(drag.el, st);
      updateHud(drag.el);
      post({ type: 'ms:layer-move', id: drag.id, x: st.x, y: st.y, scale: st.scale });
    });

    document.addEventListener('pointerup', () => { drag = null; });
    document.addEventListener('pointercancel', () => { drag = null; });

    document.getElementById('msHudDel')?.addEventListener('click', () => {
      if (!selectedId) return;
      const id = selectedId;
      LAYER_STATE[id] = { ...(LAYER_STATE[id] || { x: 0, y: 0, scale: 1 }), hidden: true };
      const el = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
      applyLayerTransform(el, LAYER_STATE[id]);
      selectLayer('', true);
      post({ type: 'ms:layer-delete', id });
    });

    document.getElementById('msHudReset')?.addEventListener('click', () => {
      if (!selectedId) return;
      const id = selectedId;
      LAYER_STATE[id] = { x: 0, y: 0, scale: 1, hidden: false };
      const el = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
      applyLayerTransform(el, LAYER_STATE[id]);
      updateHud(el);
      post({ type: 'ms:layer-move', id, x: 0, y: 0, scale: 1 });
    });

    document.addEventListener('keydown', (e) => {
      if (editingEl) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          finishInlineEdit(true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finishInlineEdit(false);
        }
        return;
      }
      if (!selectedId) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        document.getElementById('msHudDel')?.click();
        return;
      }
      const step = e.shiftKey ? 40 : 10;
      const st = LAYER_STATE[selectedId] || { x: 0, y: 0, scale: 1, hidden: false };
      let moved = false;
      if (e.key === 'ArrowLeft') { st.x -= step; moved = true; }
      else if (e.key === 'ArrowRight') { st.x += step; moved = true; }
      else if (e.key === 'ArrowUp') { st.y -= step; moved = true; }
      else if (e.key === 'ArrowDown') { st.y += step; moved = true; }
      if (moved) {
        e.preventDefault();
        LAYER_STATE[selectedId] = st;
        const el = document.querySelector('[data-layer-id="' + CSS.escape(selectedId) + '"]');
        applyLayerTransform(el, st);
        updateHud(el);
        post({ type: 'ms:layer-move', id: selectedId, x: st.x, y: st.y, scale: st.scale });
      }
    });

    window.addEventListener('message', (e) => {
      const msg = e.data || {};
      if (msg.type === 'ms:apply-layer' && msg.id) {
        LAYER_STATE[msg.id] = {
          x: Number(msg.x ?? LAYER_STATE[msg.id]?.x ?? 0),
          y: Number(msg.y ?? LAYER_STATE[msg.id]?.y ?? 0),
          scale: Number(msg.scale ?? LAYER_STATE[msg.id]?.scale ?? 1),
          hidden: Boolean(msg.hidden ?? LAYER_STATE[msg.id]?.hidden ?? false),
        };
        const el = document.querySelector('[data-layer-id="' + CSS.escape(msg.id) + '"]');
        applyLayerTransform(el, LAYER_STATE[msg.id]);
        if (selectedId === msg.id) updateHud(el);
      } else if (msg.type === 'ms:select-layer') {
        selectLayer(msg.id || '', false);
      }
    });

    discoverLayers();
    if (selectedId) selectLayer(selectedId, false);
  }
})();
</script>
</body>
</html>`;
}
