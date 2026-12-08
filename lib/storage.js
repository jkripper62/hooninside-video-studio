import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { extractWaveformPeaks, probeAudio } from './media-tools.js';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const EPISODES_DIR = path.join(DATA_DIR, 'episodes');
const TEMPLATES_PATH = path.join(ROOT, 'templates', 'shows.json');
const USER_TEMPLATES_PATH = path.join(DATA_DIR, 'templates', 'shows.json');

export function ensureDataDirs() {
  fs.mkdirSync(EPISODES_DIR, { recursive: true });
  fs.mkdirSync(path.join(DATA_DIR, 'templates', 'uploads'), { recursive: true });
}

export function loadShowTemplates() {
  ensureDataDirs();
  const defaults = JSON.parse(fs.readFileSync(TEMPLATES_PATH, 'utf8'));
  if (!fs.existsSync(USER_TEMPLATES_PATH)) {
    return defaults;
  }
  try {
    const saved = JSON.parse(fs.readFileSync(USER_TEMPLATES_PATH, 'utf8'));
    if (!Array.isArray(saved) || !saved.length) return defaults;
    // Ensure any newly shipped built-in template (e.g. khao-ded-weekend) is merged if not yet present
    const existingIds = new Set(saved.map(t => t.id));
    for (const def of defaults) {
      if (!existingIds.has(def.id)) saved.push(def);
    }
    return saved;
  } catch {
    return defaults;
  }
}

export function saveShowTemplates(templates) {
  ensureDataDirs();
  fs.writeFileSync(USER_TEMPLATES_PATH, JSON.stringify(templates, null, 2), 'utf8');
  return templates;
}

export function upsertShowTemplate(tpl) {
  const list = loadShowTemplates();
  const safeId = String(tpl.id || 'tpl_' + Date.now().toString(36)).replace(/[^a-zA-Z0-9_-]/g, '');
  const normalized = {
    id: safeId,
    name: tpl.name || 'รายการใหม่ (16:9)',
    shortName: tpl.shortName || tpl.brandBadge || 'รายการใหม่',
    aspectRatio: tpl.aspectRatio === '9:16' ? '9:16' : '16:9',
    width: tpl.aspectRatio === '9:16' ? 1080 : 1920,
    height: tpl.aspectRatio === '9:16' ? 1920 : 1080,
    fps: 25,
    status: 'active',
    brandBadge: tpl.brandBadge || 'ข่าวเด่น',
    brandSub: tpl.brandSub ?? '',
    website: tpl.website || 'hooninside.com',
    sponsors: Array.isArray(tpl.sponsors) ? tpl.sponsors : [],
    introPath: tpl.introPath || '',
    outroPath: tpl.outroPath || '',
    theme: {
      primary: tpl.theme?.primary || '#0EA5E9',
      secondary: tpl.theme?.secondary || '#FACC15',
      bgBase: tpl.theme?.bgBase || '#0B192C',
      bgGlow: tpl.theme?.bgGlow || '#15345B',
    },
    layoutConfig: {
      brandPosition: tpl.layoutConfig?.brandPosition || 'top-left',
      sponsorPosition: tpl.layoutConfig?.sponsorPosition || 'top-right',
      sponsorSize: tpl.layoutConfig?.sponsorSize || 'md',
      sponsorLabel: tpl.layoutConfig?.sponsorLabel ?? 'สนับสนุนโดย',
      lowerThirdStyle: tpl.layoutConfig?.lowerThirdStyle || 'bar',
      showWebsiteBadge: tpl.layoutConfig?.showWebsiteBadge !== false,
    },
  };
  const idx = list.findIndex(t => t.id === safeId);
  if (idx >= 0) {
    list[idx] = normalized;
  } else {
    list.push(normalized);
  }
  saveShowTemplates(list);
  return { template: normalized, templates: list };
}

export function deleteShowTemplate(id) {
  const list = loadShowTemplates();
  if (list.length <= 1) throw new Error('ต้องมีอย่างน้อย 1 เทมเพลตรายการในระบบ');
  const next = list.filter(t => t.id !== id);
  saveShowTemplates(next);
  return next;
}

export function getEpisodeDir(episodeId) {
  const safeId = String(episodeId).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) throw new Error('Invalid episode ID');
  return path.join(EPISODES_DIR, safeId);
}

export function listEpisodes() {
  ensureDataDirs();
  const entries = fs.readdirSync(EPISODES_DIR, { withFileTypes: true }).filter(e => e.isDirectory());
  const list = [];
  for (const entry of entries) {
    const epPath = path.join(EPISODES_DIR, entry.name, 'episode.json');
    if (fs.existsSync(epPath)) {
      try {
        const ep = JSON.parse(fs.readFileSync(epPath, 'utf8'));
        const outputExists = fs.existsSync(path.join(EPISODES_DIR, entry.name, 'output.mp4'));
        const facts = ep.numericFacts || [];
        const verifiedCount = facts.filter(f => f.verified).length;
        list.push({
          id: ep.id,
          title: ep.title,
          templateId: ep.templateId,
          duration: ep.duration || 0,
          sceneCount: (ep.scenes || []).length,
          totalFacts: facts.length,
          verifiedFacts: verifiedCount,
          hasOutput: outputExists,
          updatedAt: ep.updatedAt || ep.createdAt,
        });
      } catch {
        // skip corrupt json
      }
    }
  }
  return list.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
}

export function loadEpisode(episodeId) {
  const epPath = path.join(getEpisodeDir(episodeId), 'episode.json');
  if (!fs.existsSync(epPath)) return null;
  const ep = JSON.parse(fs.readFileSync(epPath, 'utf8'));
  ep.hasOutput = fs.existsSync(path.join(getEpisodeDir(episodeId), 'output.mp4'));
  return ep;
}

export function saveEpisode(episode) {
  const dir = getEpisodeDir(episode.id);
  fs.mkdirSync(dir, { recursive: true });
  episode.updatedAt = new Date().toISOString();
  const toWrite = { ...episode };
  delete toWrite.hasOutput;
  fs.writeFileSync(path.join(dir, 'episode.json'), JSON.stringify(toWrite, null, 2), 'utf8');
  return loadEpisode(episode.id);
}

export function deleteEpisode(episodeId) {
  const dir = getEpisodeDir(episodeId);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

export function createEpisodeShell({ title, templateId = 'hoon-ron-inside', audioFileName, audioDuration, sourceScript = '', waveform = [] }) {
  const id = 'ep_' + Date.now().toString(36) + '_' + crypto.randomBytes(2).toString('hex');
  const now = new Date().toISOString();
  const episode = {
    id,
    title: title || 'ตอนใหม่ - หุ้นร้อน INSIDE',
    templateId,
    useShowIntroOutro: true,
    sponsorRotation: true,
    subtitlesEnabled: true,
    audioFileName: audioFileName || null,
    duration: audioDuration || 60,
    contentStartSec: 0,
    contentEndSec: audioDuration || 60,
    sourceScript,
    transcript: '',
    waveform: waveform.length ? waveform : Array.from({ length: 160 }, () => 0.25),
    scenes: [],
    numericFacts: [],
    subtitles: [],
    createdAt: now,
    updatedAt: now,
  };
  return saveEpisode(episode);
}

export function createDemoEpisode() {
  const id = 'demo_inflation_nov69';
  const dir = getEpisodeDir(id);
  fs.mkdirSync(path.join(dir, 'inserts'), { recursive: true });

  const demoSrcAudio = path.join(DATA_DIR, 'templates', 'hoon-ron-inside', 'demo_audio.mp3');
  let audioFileName = null;
  let duration = 290.4;
  let waveform = Array.from({ length: 160 }, (_, i) => +(0.25 + 0.55 * Math.abs(Math.sin(i * 0.27))).toFixed(3));

  if (fs.existsSync(demoSrcAudio)) {
    const destAudio = path.join(dir, 'audio.mp3');
    fs.copyFileSync(demoSrcAudio, destAudio);
    audioFileName = 'audio.mp3';
    try {
      const info = probeAudio(destAudio);
      if (info.duration > 0) duration = info.duration;
      waveform = extractWaveformPeaks(destAudio, 160);
    } catch {
      // fallback
    }
  }

  const scenes = [
    {
      id: 'sc_01', start: 15.2, end: 25.0, layout: 'opening_title',
      sectionTag: 'เปิดประเด็นเศรษฐกิจ', sponsor: 'NER', backdrop: 'skyline',
      motionPreset: 'broadcast_motion', transition: 'fade',
      tickerText: 'เกาะติดตัวเลขเงินเฟ้อไทยเดือนพฤศจิกายน 2569 และมุมมอง 2 โบรกเกอร์ชั้นนำ',
      data: {
        badgeText: 'EXECUTIVE ECONOMIC BRIEF',
        title: 'ส่องเงินเฟ้อไทย',
        accentTitle: 'เดือนพฤศจิกายน 69',
        subtitle: 'เจาะลึกตัวเลขดัชนีราคาผู้บริโภค (CPI) จากกระทรวงพาณิชย์ พร้อมบทวิเคราะห์ บล.บัวหลวง และ บล.เอเซีย พลัส และกลยุทธ์คัดหุ้นปันผลเด่น',
        cardTitle: 'ติดตามตัวเลขสำคัญวันนี้',
        highlights: ['CPI', 'Core CPI', 'PPI', 'หุ้นเด่นปันผล'],
        sources: [
          { label: 'แหล่งข้อมูล 1', name: 'กระทรวงพาณิชย์', tone: 'gold' },
          { label: 'แหล่งข้อมูล 2', name: 'บล.บัวหลวง (BLS)', tone: 'blue' },
          { label: 'แหล่งข้อมูล 3', name: 'บล.เอเซีย พลัส (ASPS)', tone: 'green' },
        ],
      },
    },
    {
      id: 'sc_02', start: 25.0, end: 45.5, layout: 'kpi_bar_chart',
      sectionTag: 'รายงานกระทรวงพาณิชย์', sponsor: 'NER', backdrop: 'commodities',
      motionPreset: 'broadcast_motion', transition: 'smoothleft',
      tickerText: 'เงินเฟ้อทั่วไป พ.ย. 69 อยู่ที่ +3.13% ชะลอจาก ต.ค. 3.90% และต่ำกว่าตลาดคาด 3.5–3.6%',
      data: {
        badgeText: 'ชะลอตัวลง & ต่ำกว่าคาด', heroIcon: 'trend_down', heroTone: 'green',
        heroLabel: 'อัตราเงินเฟ้อทั่วไปของไทย (พ.ย. 69)', heroValue: '+3.13%', heroUnit: 'เทียบกับช่วงเดียวกันของปีก่อน (YoY)',
        bullets: [
          { label: 'ราคาผักสด', value: 'เริ่มคลี่คลาย', tone: 'green' },
          { label: 'ราคาน้ำมัน', value: 'เริ่มคลี่คลาย', tone: 'green' },
        ],
        chartTitle: 'เปรียบเทียบเงินเฟ้อทั่วไป (Headline CPI)', chartSub: 'ข้อมูลเปิดเผยโดยกระทรวงพาณิชย์',
        bars: [
          { label: 'เดือน ต.ค. 69', value: 3.90, display: '3.90%', tone: 'slate' },
          { label: 'ตลาดคาดการณ์', value: 3.55, display: '3.5–3.6%', tone: 'gold' },
          { label: 'พ.ย. 69 (จริง)', value: 3.13, display: '3.13%', tone: 'green' },
        ],
      },
    },
    {
      id: 'sc_03', start: 45.5, end: 57.5, layout: 'dual_kpi_gauge',
      sectionTag: 'รายงานกระทรวงพาณิชย์', sponsor: 'GUNKUL', backdrop: 'skyline',
      motionPreset: 'broadcast_motion', transition: 'fade',
      tickerText: 'เงินเฟ้อพื้นฐาน (Core CPI) เพิ่มขึ้น +1.59% · กระทรวงพาณิชย์คงเป้าทั้งปี 69 ที่ 1.8–2.2%',
      data: {
        title: 'เงินเฟ้อพื้นฐาน & กรอบเป้าหมายทั้งปี 2569',
        left: { badge: 'CORE CPI พ.ย. 69', label: 'อัตราเงินเฟ้อพื้นฐาน (ไม่รวมอาหารสดและพลังงาน)', value: '+1.59%', desc: 'สะท้อนแรงกดดันเงินเฟ้อพื้นฐานที่ยังทรงตัวในระดับควบคุมได้', tone: 'blue' },
        right: { badge: 'เป้าหมายกระทรวงพาณิชย์', label: 'ยังคงกรอบเป้าเงินเฟ้อทั้งปี 2569', value: '1.8–2.2%', rangeMin: 1.8, rangeMax: 2.2, minScale: 0, maxScale: 4, rangeLabel: 'กรอบเป้าหมาย 1.8% – 2.2%', tone: 'orange' },
      },
    },
    {
      id: 'sc_04', start: 57.5, end: 81.0, layout: 'cost_flow',
      sectionTag: 'มุมมอง บล.บัวหลวง (BLS)', sponsor: 'GUNKUL', backdrop: 'skyline',
      motionPreset: 'broadcast_motion', transition: 'smoothleft',
      tickerText: 'บล.บัวหลวง: CPI พ.ย. 2026 ที่ 3.1% YoY · Core CPI 1.6% YoY — แรงกดดันหลักมาจากฝั่งต้นทุน',
      data: {
        title: 'บล.บัวหลวง: เงินเฟ้อ พ.ย. 2026 แรงกดดันหลักจาก “ฝั่งต้นทุน”',
        cards: [
          { badge: 'เงินเฟ้อทั่วไป พ.ย. 2026', value: '3.1%', unit: 'เทียบกับปีก่อน (YoY)', tone: 'orange', icon: 'trend_up' },
          { badge: 'เงินเฟ้อพื้นฐาน พ.ย. 2026', value: '1.6%', unit: 'เทียบกับปีก่อน (YoY)', tone: 'blue', icon: 'chart' },
        ],
        flowTitle: 'กลไกขับเคลื่อนเงินเฟ้อไทยตามมุมมอง BLS',
        steps: [
          { title: 'ต้นทุนพลังงาน-อาหาร', desc: 'เป็นตัวขับเคลื่อนหลัก (Cost-Push)', tone: 'red' },
          { title: 'อุปสงค์ในประเทศ', desc: 'ฟื้นตัวช้า ยังไม่ใช่แรงผลักหลัก', tone: 'slate' },
          { title: 'นโยบายและกำลังซื้อ', desc: 'ต้องติดตามผลกระทบภาคครัวเรือน', tone: 'orange' },
        ],
      },
    },
    {
      id: 'sc_05', start: 81.0, end: 102.0, layout: 'cost_flow',
      sectionTag: 'มุมมอง บล.บัวหลวง (BLS)', sponsor: 'PT', backdrop: 'commodities',
      motionPreset: 'broadcast_motion', transition: 'fade',
      tickerText: 'ราคาพลังงาน +12% YoY · อาหารสด +3.2% YoY ส่งผ่านสู่อาหารสำเร็จรูป กดดันกำลังซื้อครัวเรือน',
      data: {
        title: 'เจาะไส้ในต้นทุน: พลังงาน & อาหารสด ส่งผ่านถึงครัวเรือน',
        cards: [
          { badge: 'ราคาพลังงาน', value: '+12%', unit: 'เทียบกับปีก่อน (YoY)', tone: 'red', icon: 'energy' },
          { badge: 'ราคาอาหารสด', value: '+3.2%', unit: 'เทียบกับปีก่อน (YoY)', tone: 'orange', icon: 'food' },
        ],
        flowTitle: 'ห่วงโซ่การส่งผ่านต้นทุน (Cost Pass-Through)',
        steps: [
          { title: '1. ต้นทุนวัตถุดิบอาหาร', desc: 'ปรับตัวสูงขึ้นต่อเนื่อง', tone: 'gold' },
          { title: '2. อาหารสำเร็จรูป & พร้อมทาน', desc: 'ราคาขายเริ่มปรับขึ้นตาม', tone: 'orange' },
          { title: '3. กำลังซื้อภาคครัวเรือน', desc: 'ถูกกดดันเพิ่มเติม', tone: 'red' },
        ],
      },
    },
    {
      id: 'sc_06', start: 102.0, end: 135.0, layout: 'dual_kpi_gauge',
      sectionTag: 'มุมมอง บล.บัวหลวง (BLS)', sponsor: 'PT', backdrop: 'commodities',
      motionPreset: 'broadcast_motion', transition: 'smoothleft',
      tickerText: 'ดีเซลในประเทศลดลง -4.6% MoM แต่ส่วนต่าง PPI–CPI ยังสูงราว 600 bps กดดันอัตรากำไรธุรกิจ',
      data: {
        title: 'ส่วนต่าง PPI – CPI และแรงกดดันต่อภาคธุรกิจ',
        left: { badge: 'ราคาน้ำมันดีเซลในประเทศ', label: 'ปรับตัวลดลงเทียบเดือนก่อนหน้า (MoM)', value: '-4.6%', desc: 'ช่วยให้ส่วนต่างระหว่าง PPI และ CPI เริ่มแคบลงบางส่วน', tone: 'green' },
        right: { badge: 'ส่วนต่าง PPI – CPI', label: 'ระดับส่วนต่างยังคงสูง กดดันอัตรากำไรธุรกิจ', value: '~600 bps', rangeMin: 0, rangeMax: 3.0, minScale: 0, maxScale: 4, rangeLabel: 'หากพลังงานลงต่อ จะช่วยผ่อนคลาย Margin ธุรกิจ', tone: 'red' },
      },
    },
    {
      id: 'sc_07', start: 135.0, end: 157.5, layout: 'trend_line_forecast',
      sectionTag: 'ประมาณการ บล.บัวหลวง (BLS)', sponsor: 'NER', backdrop: 'skyline',
      motionPreset: 'broadcast_motion', transition: 'fade',
      tickerText: 'คาดการณ์ ธ.ค.: CPI 3.0% · Core 1.4% YoY | ทั้งปี 2026: CPI 2.0% · Core 1.1%',
      data: {
        badge: 'แนวโน้มเงินเฟ้อชะลอตัว (BLS)',
        title: 'ทิศทางเงินเฟ้อทั่วไป vs เงินเฟ้อพื้นฐาน',
        xLabels: ['พ.ย. 2026', 'คาดการณ์ ธ.ค.', 'ประมาณการปี 2026'],
        series: [
          { name: 'เงินเฟ้อทั่วไป (Headline CPI)', tone: 'orange', values: [3.1, 3.0, 2.0], displays: ['3.1%', '3.0%', '2.0%'] },
          { name: 'เงินเฟ้อพื้นฐาน (Core CPI)', tone: 'blue', values: [1.6, 1.4, 1.1], displays: ['1.6%', '1.4%', '1.1%'] },
        ],
        summaryCards: [
          { title: 'คาดการณ์เดือนธันวาคม (YoY)', tone: 'orange', items: [{ label: 'เงินเฟ้อทั่วไป', value: '3.0%', tone: 'orange' }, { label: 'เงินเฟ้อพื้นฐาน', value: '1.4%', tone: 'blue' }] },
          { title: 'ประมาณการทั้งปี 2026 (BLS)', tone: 'blue', items: [{ label: 'เงินเฟ้อทั่วไป', value: '2.0%', tone: 'gold' }, { label: 'เงินเฟ้อพื้นฐาน', value: '1.1%', tone: 'blue' }] },
        ],
      },
    },
    {
      id: 'sc_08a', start: 157.5, end: 186.5, layout: 'three_col_cards',
      sectionTag: 'มุมมอง บล.เอเซีย พลัส (ASPS)', sponsor: 'GUNKUL', backdrop: 'commodities',
      motionPreset: 'broadcast_motion', transition: 'smoothleft',
      tickerText: 'บล.เอเซีย พลัส: CPI พ.ย. 69 +3.13% YoY ต่ำกว่าคาด 3.54% และชะลอจากเดือนก่อน 3.9%',
      data: {
        badge: 'บทวิเคราะห์ บล.เอเซีย พลัส (ASPS)',
        title: 'เงินเฟ้อทั่วไป พ.ย. 69 ต่ำกว่าคาด หลังผักสดลดลงชัด',
        cards: [
          { title: 'ตัวเลขจริง พ.ย. 69', metric: '+3.13%', desc: 'YoY ต่ำกว่าที่ตลาดคาดการณ์ หลังราคาผักสดปรับลดลงชัดเจน', tone: 'green', icon: 'trend_down' },
          { title: 'คาดการณ์ตลาด', metric: '3.54%', desc: 'ตัวเลขจริงต่ำกว่าคาด 0.41% ขณะที่ราคาน้ำมันยังอยู่ระดับสูง', tone: 'gold', icon: 'chart' },
          { title: 'เดือนก่อนหน้า', metric: '3.9%', desc: 'ชะลอตัวลงชัดเจนจากเดือนตุลาคม', tone: 'blue', icon: 'calendar' },
        ],
      },
    },
    {
      id: 'sc_08b', start: 186.5, end: 201.5, layout: 'kpi_bar_chart',
      sectionTag: 'มุมมอง บล.เอเซีย พลัส (ASPS)', sponsor: 'GUNKUL', backdrop: 'skyline',
      motionPreset: 'broadcast_motion', transition: 'fade',
      tickerText: 'Core CPI +1.59% YoY สูงกว่าคาด 1.54% และสูงกว่าเดือนก่อนที่ 1.58%',
      data: {
        badgeText: 'สูงกว่าคาด & สูงกว่าเดือนก่อน', heroIcon: 'trend_up', heroTone: 'orange',
        heroLabel: 'เงินเฟ้อพื้นฐาน (Core CPI) พ.ย. 69', heroValue: '+1.59%', heroUnit: 'เทียบกับช่วงเดียวกันของปีก่อน (YoY)',
        bullets: [
          { label: 'คาดการณ์ตลาด', value: '1.54%', tone: 'blue' },
          { label: 'เดือนก่อนหน้า', value: '1.58%', tone: 'slate' },
        ],
        chartTitle: 'เปรียบเทียบ Core CPI (ASPS)', chartSub: 'สะท้อนแรงกดดันพื้นฐานที่ยังไม่หมดไป',
        bars: [
          { label: 'คาดการณ์', value: 1.54, display: '1.54%', tone: 'blue' },
          { label: 'เดือนก่อน', value: 1.58, display: '1.58%', tone: 'slate' },
          { label: 'พ.ย. 69 (จริง)', value: 1.59, display: '1.59%', tone: 'orange' },
        ],
      },
    },
    {
      id: 'sc_09', start: 201.5, end: 237.5, layout: 'three_col_cards',
      sectionTag: 'แนวโน้มปี 2570 & ปัจจัยเสี่ยง (ASPS)', sponsor: 'PT', backdrop: 'macro_risk',
      motionPreset: 'broadcast_motion', transition: 'smoothleft',
      tickerText: 'คาดปี 2570 เฉลี่ย 1.1% แต่ต้องจับตา เอลนีโญ · เงินบาทอ่อนค่า · โอกาสปรับขึ้นดอกเบี้ย',
      data: {
        badge: 'MACRO RISK WATCHLIST',
        title: 'แนวโน้มปี 2570 & 3 ปัจจัยเสี่ยงที่ต้องจับตา',
        callout: { label: 'คาดการณ์เงินเฟ้อทั้งปี 2570', sub: 'โดยกระทรวงพาณิชย์', value: '1.1%' },
        cards: [
          { title: '1. ภาวะเอลนีโญ', desc: 'จับตาผลกระทบต่อผลผลิตเกษตร และการส่งผ่านไปยังราคาสินค้าอุปโภคบริโภค', tone: 'orange', icon: 'sun' },
          { title: '2. เงินบาทอ่อนค่า', desc: 'กดดันให้ต้นทุนการนำเข้าสินค้าและพลังงานจากต่างประเทศปรับตัวสูงขึ้น', tone: 'red', icon: 'currency' },
          { title: '3. โอกาสปรับขึ้นดอกเบี้ย', desc: 'ฝ่ายวิจัยประเมินเงินเฟ้อยังไม่หมดไป ไทยมีโอกาสขึ้นดอกเบี้ยตามประเทศอื่น', tone: 'red', icon: 'bank' },
        ],
      },
    },
    {
      id: 'sc_10a', start: 237.5, end: 245.5, layout: 'opening_title',
      sectionTag: 'กลยุทธ์การลงทุน (ASPS)', sponsor: 'NER', backdrop: 'dividend',
      motionPreset: 'dynamic_pop', transition: 'fade',
      tickerText: 'กลยุทธ์แนะนำ: สะสมหุ้นปันผลสูง ที่มีปัจจัยบวกเฉพาะหนุน',
      data: {
        badgeText: 'INVESTMENT STRATEGY · บล.เอเซีย พลัส',
        title: 'กลยุทธ์แนะนำ:',
        accentTitle: 'สะสมหุ้นปันผลสูง',
        subtitle: 'เน้นหุ้นที่มีปัจจัยบวกเฉพาะตัวหนุน ลดความผันผวนจากทิศทางดอกเบี้ยและแรงกดดันเงินเฟ้อ',
        cardTitle: 'จุดเด่นหุ้นปันผลสูง',
        highlights: ['กระแสเงินสดมั่นคง', 'ปัจจัยบวกเฉพาะตัว', 'ทนทานภาวะดอกเบี้ย'],
        sources: [
          { label: 'คำแนะนำ', name: 'สะสมหุ้นปันผลสูง', tone: 'gold' },
          { label: 'เกณฑ์คัดเลือก', name: 'มีปัจจัยบวกเฉพาะหนุน', tone: 'green' },
        ],
      },
    },
    {
      id: 'sc_10b', start: 245.5, end: 255.0, layout: 'stock_picks',
      sectionTag: '7 หุ้นปันผลสูงแนะนำ (ASPS)', sponsor: 'NER', backdrop: 'dividend',
      motionPreset: 'dynamic_pop', transition: 'smoothleft',
      tickerText: 'หุ้นเด่นแนะนำ: ADVANC · BDMS · ITC · ICHI · CPAXT (CP Extra) · LH · AP',
      data: {
        badge: 'TOP DIVIDEND PICKS · บล.เอเซีย พลัส',
        title: '7 หุ้นปันผลสูงที่มีปัจจัยบวกเฉพาะหนุน',
        stocks: [
          { symbol: 'ADVANC', desc: 'สื่อสาร · ปันผลเด่น', tone: 'gold' },
          { symbol: 'BDMS', desc: 'การแพทย์ · รายได้มั่นคง', tone: 'gold' },
          { symbol: 'ITC', desc: 'อาหารสัตว์เลี้ยง · ส่งออก', tone: 'gold' },
          { symbol: 'ICHI', desc: 'เครื่องดื่ม · ยอดขายโต', tone: 'gold' },
          { symbol: 'CPAXT', desc: 'CP Extra · ค้าปลีก', tone: 'green' },
          { symbol: 'LH', desc: 'อสังหาริมทรัพย์ · ปันผลสูง', tone: 'green' },
          { symbol: 'AP', desc: 'อสังหาริมทรัพย์ · ปันผลสูง', tone: 'green' },
        ],
      },
    },
    {
      id: 'sc_11', start: 255.0, end: 275.36, layout: 'closing_channels',
      sectionTag: 'ติดตามข่าวสาร หุ้นอินไซด์', sponsor: 'ALL', backdrop: 'skyline',
      motionPreset: 'editorial_calm', transition: 'fade',
      tickerText: 'อ่านข่าวหุ้นแบบเรียลไทม์ที่ www.hooninside.com · พบกันทุกวันจันทร์–ศุกร์ เวลา 14:00 น.',
      data: {
        badge: 'รายการ หุ้นร้อน หุ้นอินไซด์',
        title: 'ติดตามข่าวหุ้นแบบเรียลไทม์',
        website: 'www.hooninside.com',
        scheduleItems: [
          { icon: 'calendar', label: 'พบกันทุกวัน', value: 'จันทร์ – ศุกร์' },
          { icon: 'clock', label: 'เวลา', value: '14:00 น. โดยประมาณ' },
          { icon: 'globe', label: 'ทุกแพลตฟอร์มออนไลน์', value: 'หุ้นอินไซด์' },
        ],
      },
    },
  ];

  const numericFacts = [
    { id: 'nf_01', sceneId: 'sc_02', label: 'เงินเฟ้อทั่วไป พ.ย. 69 (พาณิชย์)', value: '+3.13%', spokenQuote: 'อัตราเงินเฟ้อทั่วไปของไทยเดือนพฤศจิกายน 69 เพิ่มขึ้น 3.13%', timestamp: 30, scriptMatch: 'exact', verified: false },
    { id: 'nf_02', sceneId: 'sc_02', label: 'เงินเฟ้อทั่วไป ต.ค. 69', value: '3.90%', spokenQuote: 'ชะลอลงจาก 3.90% ในเดือนตุลาคม', timestamp: 34, scriptMatch: 'exact', verified: false },
    { id: 'nf_03', sceneId: 'sc_02', label: 'ตลาดคาดการณ์เงินเฟ้อ พ.ย.', value: '3.5–3.6%', spokenQuote: 'ต่ำกว่าที่ตลาดคาดการณ์ไว้ที่ระดับ 3.5 ถึง 3.6%', timestamp: 39, scriptMatch: 'exact', verified: false },
    { id: 'nf_04', sceneId: 'sc_03', label: 'เงินเฟ้อพื้นฐาน (Core CPI) พ.ย. 69', value: '+1.59%', spokenQuote: 'ขณะที่เงินเฟ้อพื้นฐานเพิ่มขึ้น 1.59%', timestamp: 48, scriptMatch: 'exact', verified: false },
    { id: 'nf_05', sceneId: 'sc_03', label: 'กรอบเป้าเงินเฟ้อทั้งปี 69 (พาณิชย์)', value: '1.8–2.2%', spokenQuote: 'คงเป้าเงินเฟ้อทั้งปี 69 ไว้ที่ 1.8 ถึง 2.2%', timestamp: 53, scriptMatch: 'exact', verified: false },
    { id: 'nf_06', sceneId: 'sc_04', label: 'CPI พ.ย. 2026 (BLS)', value: '3.1%', spokenQuote: 'อยู่ที่ 3.1% เทียบกับปีก่อน', timestamp: 64, scriptMatch: 'exact', verified: false },
    { id: 'nf_07', sceneId: 'sc_04', label: 'Core CPI พ.ย. 2026 (BLS)', value: '1.6%', spokenQuote: 'เงินเฟ้อพื้นฐานอยู่ที่ 1.6% เทียบกับปีก่อน', timestamp: 69, scriptMatch: 'exact', verified: false },
    { id: 'nf_08', sceneId: 'sc_05', label: 'ราคาพลังงาน YoY (BLS)', value: '+12%', spokenQuote: 'ราคาพลังงานเพิ่มขึ้น 12% เทียบกับปีก่อน', timestamp: 83, scriptMatch: 'exact', verified: false },
    { id: 'nf_09', sceneId: 'sc_05', label: 'ราคาอาหารสด YoY (BLS)', value: '+3.2%', spokenQuote: 'ราคาอาหารสดเพิ่มขึ้น 3.2% เทียบกับปีก่อน', timestamp: 87, scriptMatch: 'exact', verified: false },
    { id: 'nf_10', sceneId: 'sc_06', label: 'ราคาน้ำมันดีเซล MoM', value: '-4.6%', spokenQuote: 'ราคาน้ำมันดีเซลในประเทศลดลง 4.6% month on month', timestamp: 111, scriptMatch: 'exact', verified: false },
    { id: 'nf_11', sceneId: 'sc_06', label: 'ส่วนต่าง PPI–CPI', value: '~600 bps', spokenQuote: 'ยังอยู่ในระดับที่สูงราว 600 basic point', timestamp: 118, scriptMatch: 'exact', verified: false },
    { id: 'nf_12', sceneId: 'sc_07', label: 'คาดการณ์ ธ.ค. CPI / Core (BLS)', value: '3.0% / 1.4%', spokenQuote: 'คาดว่าเดือนธันวาคมจะอยู่ที่ 3.0% และ 1.4% ตามลำดับ', timestamp: 141, scriptMatch: 'exact', verified: false },
    { id: 'nf_13', sceneId: 'sc_07', label: 'ประมาณการทั้งปี 2026 CPI / Core (BLS)', value: '2.0% / 1.1%', spokenQuote: 'ประมาณการเงินเฟ้อทั่วไปปี 2026 ที่ 2.0% และพื้นฐานที่ 1.1%', timestamp: 151, scriptMatch: 'exact', verified: false },
    { id: 'nf_14', sceneId: 'sc_08a', label: 'CPI คาดการณ์ตลาด (ASPS)', value: '3.54%', spokenQuote: 'ต่ำกว่าคาดว่าจะเพิ่มขึ้น 3.54%', timestamp: 171, scriptMatch: 'exact', verified: false },
    { id: 'nf_15', sceneId: 'sc_08a', label: 'CPI เดือนก่อนหน้า (ASPS)', value: '3.9%', spokenQuote: 'ชะลอตัวลงจากเดือนก่อนที่เพิ่มขึ้น 3.9%', timestamp: 176, scriptMatch: 'exact', verified: false },
    { id: 'nf_16', sceneId: 'sc_08b', label: 'Core CPI คาดการณ์ / เดือนก่อน (ASPS)', value: '1.54% / 1.58%', spokenQuote: 'สูงกว่าคาด 1.54% และสูงกว่าเดือนก่อน 1.58%', timestamp: 194, scriptMatch: 'exact', verified: false },
    { id: 'nf_17', sceneId: 'sc_09', label: 'คาดการณ์เงินเฟ้อทั้งปี 2570', value: '1.1%', spokenQuote: 'กระทรวงพาณิชย์คาดทั้งปี 2570 เฉลี่ยอยู่ที่ 1.1%', timestamp: 206, scriptMatch: 'exact', verified: false },
    { id: 'nf_18', sceneId: 'sc_10b', label: '7 หุ้นปันผลสูงแนะนำ', value: 'ADVANC, BDMS, ITC, ICHI, CPAXT, LH, AP', spokenQuote: 'อาทิเช่น ADVANC, BDMS, ITC, ICHI, CP Extra, LH และ AP', timestamp: 247, scriptMatch: 'exact', verified: false },
  ];

  const subtitles = [
    { id: 'sub_01', start: 16.2, end: 24.8, text: 'สวัสดีค่ะ ต้อนรับเข้าสู่รายการ หุ้นร้อน หุ้นอินไซด์ วันนี้พามาติดตามตัวเลขเงินเฟ้อค่ะ' },
    { id: 'sub_02', start: 25.0, end: 36.0, text: 'กระทรวงพาณิชย์เผยเงินเฟ้อทั่วไป พ.ย. 69 เพิ่มขึ้น +3.13% ชะลอลงจาก 3.90% ในเดือน ต.ค.' },
    { id: 'sub_03', start: 36.1, end: 45.4, text: 'ต่ำกว่าตลาดคาดที่ 3.5–3.6% หลังราคาผักสดและน้ำมันเริ่มคลี่คลาย' },
    { id: 'sub_04', start: 45.5, end: 57.4, text: 'ส่วนเงินเฟ้อพื้นฐานเพิ่มขึ้น +1.59% โดยกระทรวงพาณิชย์คงเป้าทั้งปี 69 ที่ 1.8–2.2%' },
    { id: 'sub_05', start: 57.5, end: 80.9, text: 'บล.บัวหลวง มองเงินเฟ้อ พ.ย. 2026 ที่ 3.1% และพื้นฐาน 1.6% มาจากต้นทุนมากกว่าอุปสงค์' },
    { id: 'sub_06', start: 81.0, end: 101.9, text: 'ราคาพลังงาน +12% YoY และอาหารสด +3.2% YoY เริ่มส่งผ่านสู่อาหารสำเร็จรูป กดดันกำลังซื้อ' },
    { id: 'sub_07', start: 102.0, end: 134.9, text: 'แม้ดีเซลในประเทศลดลง -4.6% MoM แต่ส่วนต่าง PPI–CPI ยังสูงราว 600 bps กดดันกำไรธุรกิจ' },
    { id: 'sub_08', start: 135.0, end: 157.4, text: 'บล.บัวหลวง คาด ธ.ค. อยู่ที่ 3.0% และ 1.4% ส่วนทั้งปี 2026 คาด 2.0% และ 1.1%' },
    { id: 'sub_09', start: 157.5, end: 186.4, text: 'ด้าน บล.เอเซีย พลัส ชี้ CPI +3.13% ต่ำกว่าคาด 3.54% หลังผักสดลดลงชัด แต่ราคาน้ำมันยังสูง' },
    { id: 'sub_10', start: 186.5, end: 201.4, text: 'ส่วน Core CPI +1.59% สูงกว่าคาด 1.54% และสูงกว่าเดือนก่อนที่ 1.58%' },
    { id: 'sub_11', start: 201.5, end: 237.4, text: 'แนวโน้มปี 2570 คาดเฉลี่ย 1.1% แต่ต้องจับตาเอลนีโญ เงินบาทอ่อนค่า และโอกาสขึ้นดอกเบี้ย' },
    { id: 'sub_12', start: 237.5, end: 255.0, text: 'กลยุทธ์แนะนำสะสมหุ้นปันผลสูง: ADVANC, BDMS, ITC, ICHI, CPAXT, LH และ AP' },
    { id: 'sub_13', start: 255.1, end: 274.5, text: 'ติดตามข่าวสารเพิ่มเติมได้ที่ www.hooninside.com ทุกวันจันทร์–ศุกร์ เวลา 14:00 น.' },
  ];

  const episode = {
    id,
    title: 'ส่องเงินเฟ้อเดือน พ.ย. 69',
    templateId: 'hoon-ron-inside',
    useShowIntroOutro: true,
    sponsorRotation: true,
    subtitlesEnabled: true,
    audioFileName,
    duration,
    contentStartSec: 15.20,
    contentEndSec: 275.36,
    sourceScript: 'กระทรวงพาณิชย์: CPI พ.ย. 69 +3.13% (ต.ค. 3.90%, คาด 3.5-3.6%), Core CPI +1.59%, เป้าทั้งปี 1.8-2.2%\nบล.บัวหลวง: CPI 3.1%, Core 1.6%, พลังงาน +12%, อาหารสด +3.2%, ดีเซล -4.6% MoM, PPI-CPI ~600 bps, คาด ธ.ค. 3.0%/1.4%, ปี 2026 2.0%/1.1%\nบล.เอเซีย พลัส: CPI +3.13% (คาด 3.54%, เดือนก่อน 3.9%), Core +1.59% (คาด 1.54%, เดือนก่อน 1.58%), ปี 2570 คาด 1.1%, หุ้นแนะนำ: ADVANC, BDMS, ITC, ICHI, CPAXT, LH, AP',
    transcript: 'ตัวอย่างตอนเต็ม หุ้นร้อน หุ้นอินไซด์ — ส่องเงินเฟ้อเดือน พ.ย. 69',
    waveform,
    scenes,
    numericFacts,
    subtitles,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return saveEpisode(episode);
}
