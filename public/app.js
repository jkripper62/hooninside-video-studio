import { icon } from '/icons.js';
import {
  LAYOUT_CATALOG,
  MOTION_PRESETS,
  MOOD_PRESETS,
  ART_STYLES,
  BACKDROP_OPTIONS,
  renderSceneHtml,
  escHtml,
} from '/shared/scene-renderer.js';

const DEFAULT_MAGNIFIC_MODELS = [
  { id: 'kling-v3-std', name: 'Kling 3 Standard (คุ้มค่า ภาพสวย 5–10 วิ)', durations: [5, 10], mode: 't2v_i2v' },
  { id: 'kling-v3-pro', name: 'Kling 3 Pro (คุณภาพสูงสุด 1080p · 5–10 วิ)', durations: [5, 10], mode: 't2v_i2v' },
  { id: 'minimax-hailuo-2-3-1080p', name: 'MiniMax Hailuo 2.3 1080p (รุ่นใหม่สุด T2V/I2V · 6 วิ)', durations: [6], mode: 't2v_i2v' },
  { id: 'minimax-hailuo-02-1080p', name: 'MiniMax Hailuo 02 1080p (T2V/I2V · 6 วิ)', durations: [6], mode: 't2v_i2v' },
  { id: 'minimax-live', name: 'MiniMax Live (เจนเร็ว I2V ภาพประกอบ/อนิเมชั่น · 5 วิ)', durations: [5], mode: 'i2v' },
  { id: 'runway-gen-4-5', name: 'Runway Gen 4.5 (ภาพระดับภาพยนตร์ 5–10 วิ)', durations: [5, 8, 10], mode: 't2v_i2v' },
  { id: 'runway-gen4-turbo', name: 'Runway Gen4 Turbo (เจนเร็ว I2V · 5–10 วิ)', durations: [5, 10], mode: 'i2v' },
  { id: 'wan-v2-6-1080p', name: 'WAN 2.6 1080p (คลิปยาวสุด 5–15 วิ)', durations: [5, 10, 15], mode: 't2v_i2v' },
  { id: 'wan-v2-6-720p', name: 'WAN 2.6 720p (เร็วขึ้น ประหยัดเครดิต 5–15 วิ)', durations: [5, 10, 15], mode: 't2v_i2v' },
  { id: 'ltx-2-fast', name: 'LTX 2.0 Fast (เจนเร็วที่สุด ประหยัดเครดิต)', durations: [6, 8], mode: 't2v_i2v' },
];

const DEFAULT_MAGNIFIC_IMAGE_MODELS = [
  { id: 'flux-2-pro', name: 'Flux 2 Pro (Image-to-Image & Text-to-Image คุณภาพสูง)', supportsI2i: true, mode: 't2i_i2i' },
  { id: 'flux-kontext-pro', name: 'Flux Kontext Pro (แก้ภาพ/คุมสไตล์ต่อเนื่อง I2I)', supportsI2i: true, mode: 't2i_i2i' },
  { id: 'seedream-v4-5-edit', name: 'Seedream 4.5 Edit (แก้ไขภาพตามคำสั่ง I2I)', supportsI2i: true, mode: 'i2i' },
  { id: 'flux-2-turbo', name: 'Flux 2 Turbo (เจนภาพเร็วมาก ประหยัดเครดิต T2I)', supportsI2i: false, mode: 't2i' },
  { id: 'mystic', name: 'Magnific Mystic (สมจริงระดับภาพถ่าย Ultra-Realistic)', supportsI2i: true, mode: 't2i_i2i' },
];

const SPONSOR_LOGOS = {
  NER: '/assets/sponsors/logo_ner.png',
  GUNKUL: '/assets/sponsors/logo_gunkul.png',
  PT: '/assets/sponsors/logo_pt.png',
};

const state = {
  view: 'starter', // 'starter' | 'studio' | 'templates'
  templates: [],
  selectedTemplateId: 'khao-ded-weekend',
  tplDraft: null,
  episodesList: [],
  episode: null,
  selectedSceneId: null,
  leftTab: 'scenes', // 'scenes' | 'audit' | 'subtitles'
  renderMode: 'motion', // 'motion' | 'fast'
  settings: { provider: 'gemini', hasApiKey: false, maskedKey: '', model: 'gemini-3.8-flash', baseUrl: '', providers: [], providerKeyStatus: {}, magnific: { hasKey: false, maskedKey: '', defaultModel: 'kling-v3-std', baseUrl: 'https://api.magnific.com', models: [] } },
  settingsDraft: { provider: 'gemini', model: 'gemini-3.8-flash', customModel: '', baseUrl: '', apiKey: '', magnificApiKey: '', magnificModel: 'kling-v3-std' },
  health: { ffmpegReady: true, browserReady: true },

  // Starter form
  uploadFile: null,
  uploadTitle: '',
  uploadTemplateId: 'hoon-ron-inside',
  uploadScript: '',
  analyzing: false,
  analyzeStepText: '',

  // Scoped AI Edit & Visual/Video Generator
  aiPrompt: '',
  aiEditing: false,
  visualHint: '',
  visualGenerating: false,
  videoModelId: 'kling-v3-std',
  videoDuration: 5,
  videoJobStatus: null,
  videoPollTimer: null,
  sceneUndoMap: {}, // sceneId -> previous scene snapshot

  // Audio playback
  audioEl: new Audio(),
  isPlaying: false,
  currentTime: 0,
  snippetTimer: null,

  // Dialogs
  showSettings: false,
  aiWindow: { open: false, mode: 'episode', episodeId: null, sceneId: null, prompt: '', rawJson: '', busy: false },
  renderJob: { open: false, state: 'idle', percent: 0, stepLabel: '' },
  renderPollTimer: null,
  saveTimer: null,
  lastRenderedSceneKey: '',

  // Standalone AI Lab (Image-to-Image -> Video, independent of Studio)
  aiLab: {
    loaded: false,
    items: [],
    filter: 'all', // 'all' | 'image' | 'video'
    // Step 1: Image-to-Image / Text-to-Image
    imgModelId: 'flux-2-pro',
    imgAspectRatio: '16:9',
    imgStrength: 55,
    imgPrompt: '',
    imgSourceId: '',
    imgJob: null,
    imgPollTimer: null,
    lastImageItem: null,
    // Step 2: Image-to-Video / Text-to-Video
    vidModelId: 'kling-v3-std',
    vidDuration: 5,
    vidAspectRatio: '16:9',
    vidPrompt: '',
    vidSourceId: '',
    vidJob: null,
    vidPollTimer: null,
    lastVideoItem: null,
  },
};

const appEl = document.getElementById('app');
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3200);
}

function fmtSec(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const m = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

async function api(url, opts = {}) {
  const res = await fetch(url, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.data = data;
    err.status = res.status;
    throw err;
  }
  return data;
}

function getSelectedScene() {
  if (!state.episode?.scenes?.length) return null;
  return state.episode.scenes.find(s => s.id === state.selectedSceneId) || state.episode.scenes[0];
}

function getAuditSummary(ep) {
  const facts = ep?.numericFacts || [];
  const total = facts.length;
  const verified = facts.filter(f => f.verified).length;
  return { total, verified, unlocked: total === 0 || verified === total };
}

function scheduleAutoSave() {
  if (!state.episode) return;
  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(async () => {
    try {
      const res = await api(`/api/episodes/${state.episode.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.episode),
      });
      state.episode = res.episode;
      updateAuditBadgeDom();
    } catch (e) {
      showToast(`บันทึกไม่สำเร็จ: ${e.message}`);
    }
  }, 450);
}

function updateAuditBadgeDom() {
  const pill = document.getElementById('auditGatePill');
  const renderBtn = document.getElementById('renderMainBtn');
  if (!pill || !state.episode) return;
  const { total, verified, unlocked } = getAuditSummary(state.episode);
  pill.className = `pill ${unlocked ? 'pill-ok' : 'pill-warn'}`;
  pill.innerHTML = unlocked
    ? `${icon('shield_check', 15)} <span>ตรวจตัวเลขแล้ว ${verified}/${total}</span>`
    : `${icon('shield_alert', 15)} <span>รอตรวจตัวเลข ${verified}/${total}</span>`;
  if (renderBtn) {
    renderBtn.innerHTML = unlocked
      ? `${icon('film', 16)} <span>เรนเดอร์ MP4</span>`
      : `${icon('lock', 16)} <span>เรนเดอร์ MP4</span>`;
  }
}

function setupAudioListeners() {
  const a = state.audioEl;
  a.addEventListener('timeupdate', () => {
    state.currentTime = a.currentTime;
    const tc = document.getElementById('timecodeReadout');
    if (tc && state.episode) {
      tc.textContent = `${fmtSec(a.currentTime)} / ${fmtSec(state.episode.duration)}`;
    }
    const ph = document.getElementById('playheadLine');
    if (ph && state.episode?.duration > 0) {
      const pct = Math.min(100, Math.max(0, (a.currentTime / state.episode.duration) * 100));
      ph.style.left = `${pct}%`;
    }
    // Auto-switch active scene as playhead crosses scene boundaries
    if (state.isPlaying && state.episode?.scenes?.length) {
      const match = state.episode.scenes.find(s => a.currentTime >= s.start && a.currentTime < s.end);
      if (match && match.id !== state.selectedSceneId) {
        state.selectedSceneId = match.id;
        renderStudioOnlySceneSelection();
      }
      updateSubtitleOverlayLive();
    }
  });
  a.addEventListener('ended', () => {
    state.isPlaying = false;
    updatePlayButtonDom();
  });
  a.addEventListener('pause', () => {
    state.isPlaying = false;
    updatePlayButtonDom();
  });
  a.addEventListener('play', () => {
    state.isPlaying = true;
    updatePlayButtonDom();
  });
}

function updatePlayButtonDom() {
  const btn = document.getElementById('playPauseBtn');
  if (!btn) return;
  btn.innerHTML = state.isPlaying
    ? `${icon('pause', 16)} <span>หยุด</span>`
    : `${icon('play', 16)} <span>เล่น</span>`;
}

function loadEpisodeIntoStudio(ep) {
  state.episode = ep;
  state.view = 'studio';
  state.selectedSceneId = ep.scenes?.[0]?.id || null;
  state.leftTab = 'scenes';
  state.currentTime = ep.scenes?.[0]?.start || 0;
  state.lastRenderedSceneKey = '';

  if (ep.audioFileName) {
    state.audioEl.src = `/media/${ep.id}/${ep.audioFileName}`;
    state.audioEl.currentTime = state.currentTime;
  } else {
    state.audioEl.removeAttribute('src');
  }
  renderApp();
}

function getActiveSubtitleText(timeSec) {
  if (!state.episode?.subtitlesEnabled) return '';
  const sub = (state.episode.subtitles || []).find(s => timeSec >= s.start && timeSec <= s.end);
  return sub ? sub.text : '';
}

function getActiveTemplate(templateId) {
  return state.templates.find(t => t.id === templateId) || state.templates[0] || null;
}

function getSponsorLogoMapForTemplate(tpl) {
  const map = { ...SPONSOR_LOGOS };
  for (const sp of (tpl?.sponsors || [])) {
    if (sp && typeof sp === 'object' && sp.id && sp.url) {
      map[sp.id] = sp.url;
    }
  }
  return map;
}

function updatePreviewIframe(forceReplay = false) {
  const frame = document.getElementById('previewIframe');
  const outer = document.getElementById('previewFrameOuter');
  if (!frame || !outer || !state.episode) return;

  const scale = outer.clientWidth / 1920;
  frame.style.transform = `scale(${scale})`;

  const sc = getSelectedScene();
  if (!sc) return;

  const tpl = getActiveTemplate(state.episode.templateId);
  const scIdx = state.episode.scenes.findIndex(s => s.id === sc.id);
  const progressPct = state.episode.scenes.length > 0
    ? Math.round(((scIdx + 1) / state.episode.scenes.length) * 100)
    : 50;

  const subText = getActiveSubtitleText(state.isPlaying ? state.currentTime : sc.start + 0.5);
  const renderKey = JSON.stringify({
    sc,
    title: state.episode.title,
    tplId: tpl?.id,
    tplUpdated: tpl?.layoutConfig,
    tplTheme: tpl?.theme,
    renderMode: state.renderMode,
    subText,
  });

  if (forceReplay || renderKey !== state.lastRenderedSceneKey) {
    state.lastRenderedSceneKey = renderKey;
    frame.srcdoc = renderSceneHtml(sc, state.episode, {
      autoPlay: true,
      renderMode: state.renderMode,
      progressPct,
      sponsorLogos: getSponsorLogoMapForTemplate(tpl),
      newsImageSrc: sc.newsInsert?.url || '',
      subtitlePreviewText: subText,
      template: tpl,
    });
  }
}

function updateSubtitleOverlayLive() {
  const sc = getSelectedScene();
  if (!sc) return;
  const subText = getActiveSubtitleText(state.currentTime);
  const frame = document.getElementById('previewIframe');
  if (!frame?.contentDocument) return;
  const box = frame.contentDocument.querySelector('.sub-preview-box');
  if (box && subText) {
    box.textContent = subText;
  }
}

function renderStudioOnlySceneSelection() {
  document.querySelectorAll('.scene-item').forEach(el => {
    el.classList.toggle('active', el.dataset.sceneId === state.selectedSceneId);
  });
  document.querySelectorAll('.tl-seg').forEach(el => {
    el.classList.toggle('active', el.dataset.sceneId === state.selectedSceneId);
  });
  renderInspectorDom();
  updatePreviewIframe(true);
}

function drawWaveform() {
  const canvas = document.getElementById('waveformCanvas');
  if (!canvas || !state.episode) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  const w = Math.max(300, Math.floor(rect.width));
  const h = 48;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const peaks = state.episode.waveform || [];
  if (!peaks.length) return;
  const barW = Math.max(2, (w / peaks.length) - 1.5);
  const gap = w / peaks.length;

  peaks.forEach((p, idx) => {
    const bh = Math.max(4, p * (h - 10));
    const x = idx * gap;
    const y = (h - bh) / 2;
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x, y, barW, bh);
  });
}

// ==========================================
// RENDER STARTER VIEW
// ==========================================
function renderStarterView() {
  const activeTemplates = state.templates.filter(t => t.status === 'active');
  const plannedTemplates = state.templates.filter(t => t.status !== 'active');

  return `
    ${renderTopBar(true)}
    <main class="starter-wrap">
      <div class="starter-shell">
        <div class="starter-header">
          <div>
            <h1 class="starter-title">สร้างวิดีโอข่าวเศรษฐกิจจากเสียงพากย์</h1>
            <p class="starter-sub">อัปโหลดไฟล์เสียงเพื่อให้ AI แบ่งซีน ตรวจทานตัวเลข 100% แทรกรูปข่าว และเรนเดอร์ 1080p พร้อมโมชั่น</p>
          </div>
          <button id="openDemoBtn" class="btn btn-soft-orange btn-lg">
            ${icon('sparkles', 17)}
            <span>เปิดตอนตัวอย่าง (ส่องเงินเฟ้อ พ.ย. 69)</span>
          </button>
        </div>

        <div class="starter-grid">
          <section class="panel-card" style="display:flex; flex-direction:column; gap:14px;">
            <div style="font-weight:700; font-size:15px;">1. ไฟล์เสียงพากย์และรูปแบบรายการ</div>
            <label id="audioDropzone" class="dropzone" for="audioFileInput">
              <div class="dropzone-icon">${icon('upload_audio', 22)}</div>
              <div style="font-weight:600; color:var(--ink-primary);">
                ${state.uploadFile ? escHtml(state.uploadFile.name) : 'คลิกหรือลากไฟล์เสียง (.m4a, .mp3, .wav) มาวาง'}
              </div>
              <div style="font-size:12px; color:var(--ink-muted);">
                ${state.uploadFile ? `ขนาด ${(state.uploadFile.size / (1024 * 1024)).toFixed(2)} MB` : 'รองรับไฟล์เสียงความยาว 1–30 นาที'}
              </div>
              <input id="audioFileInput" type="file" accept="audio/*,.m4a,.mp3,.wav" class="hidden" />
            </label>

            <div>
              <label class="field-label" for="starterTitleInput">ชื่อตอน (Episode Title)</label>
              <input id="starterTitleInput" class="input" type="text" placeholder="เช่น ส่องเงินเฟ้อเดือน พ.ย. 69" value="${escHtml(state.uploadTitle)}" />
            </div>

            <div>
              <label class="field-label" for="starterTemplateSelect">เลือกรูปแบบรายการ (Show Template)</label>
              <select id="starterTemplateSelect" class="select">
                ${activeTemplates.map(t => `<option value="${escHtml(t.id)}" ${state.uploadTemplateId === t.id ? 'selected' : ''}>${escHtml(t.name)}</option>`).join('')}
                ${plannedTemplates.map(t => `<option value="${escHtml(t.id)}" disabled>${escHtml(t.name)} — เฟส 2</option>`).join('')}
              </select>
            </div>
          </section>

          <section class="panel-card" style="display:flex; flex-direction:column; justify-content:space-between; gap:14px;">
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div style="font-weight:700; font-size:15px;">2. สคริปต์หรือเนื้อข่าวอ้างอิง (ไม่บังคับ)</div>
              <p style="font-size:12px; color:var(--ink-secondary); margin:0;">
                วางเนื้อข่าวหรือสรุปตัวเลขจากกองบรรณาธิการเพื่อให้ AI เทียบเช็กความถูกต้อง 100% คู่กับไฟล์เสียง
              </p>
              <textarea id="starterScriptInput" class="textarea" style="min-height:152px;" placeholder="วางเนื้อข่าว สคริปต์ หรือรายการตัวเลขสำคัญที่นี่...">${escHtml(state.uploadScript)}</textarea>
            </div>

            <div style="display:flex; flex-direction:column; gap:8px;">
              <button id="createAnalyzeBtn" class="btn btn-primary btn-lg" ${!state.uploadFile || state.analyzing ? 'disabled' : ''}>
                ${icon('sparkles', 17)}
                <span>${state.analyzing ? escHtml(state.analyzeStepText || 'AI กำลังวิเคราะห์เสียง...') : 'ให้ AI สร้างโครงสร้างวิดีโอ (ใช้ API)'}</span>
              </button>
              <button id="openAiWindowStarterBtn" class="btn btn-lg" ${(!state.uploadFile && !state.uploadScript.trim()) || state.analyzing ? 'disabled' : ''}>
                ${icon('copy', 16)}
                <span>ใช้หน้าต่าง AI (ไม่ใช้ API Key — Copy Prompt / วาง JSON)</span>
              </button>
              ${!state.settings.hasApiKey ? `<div style="font-size:12px; color:var(--ink-secondary);">ไม่มี API Key? ใช้งานได้ฟรี 0 บาทด้วยปุ่ม <strong>"ใช้หน้าต่าง AI"</strong> หรือใส่คีย์ที่ปุ่ม "ตั้งค่า API"</div>` : ''}
            </div>
          </section>
        </div>

        <section class="panel-card">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <div style="font-weight:700; font-size:15px;">งานล่าสุด (Recent Episodes)</div>
            <span class="pill tabular">${state.episodesList.length} ตอน</span>
          </div>
          ${state.episodesList.length === 0
            ? `<div style="font-size:13px; color:var(--ink-muted); padding:10px 0;">ยังไม่มีงานที่บันทึกไว้ กดปุ่ม "เปิดตอนตัวอย่าง" ด้านบนเพื่อทดลองใช้งานได้ทันที</div>`
            : `<div class="recent-list">
                ${state.episodesList.map(ep => `
                  <div class="recent-row">
                    <div style="min-width:0;">
                      <div style="font-weight:600; font-size:14px;">${escHtml(ep.title)}</div>
                      <div style="font-size:12px; color:var(--ink-muted);" class="tabular">
                        ${ep.sceneCount} ซีน · ${fmtSec(ep.duration)} นาที · ตรวจตัวเลข ${ep.verifiedFacts}/${ep.totalFacts}
                      </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                      ${ep.hasOutput ? `<a class="btn btn-sm" href="/api/episodes/${escHtml(ep.id)}/download">${icon('download', 14)} <span>ดาวน์โหลด MP4</span></a>` : ''}
                      <button class="btn btn-sm btn-primary open-ep-btn" data-ep-id="${escHtml(ep.id)}">
                        ${icon('studio', 14)} <span>เปิดแก้ไข</span>
                      </button>
                      <button class="btn btn-sm btn-ghost del-ep-btn" data-ep-id="${escHtml(ep.id)}" title="ลบ">
                        ${icon('trash', 14)}
                      </button>
                    </div>
                  </div>
                `).join('')}
              </div>`}
        </section>
      </div>
    </main>
  `;
}

// ==========================================
// RENDER TOP BAR
// ==========================================
function renderTopBar(isStarter = false) {
  if (isStarter) {
    return `
      <header class="topbar">
        <div class="topbar-group">
          <div class="brand-mark">
            <div class="brand-icon-box">${icon('studio', 18)}</div>
            <span>Hooninside Video Studio</span>
          </div>
          <span class="pill pill-orange">16:9 Broadcast Motion</span>
        </div>
        <div class="topbar-group">
          <button id="openAiLabBtn" class="btn btn-soft-orange" title="หน้าแยกสำหรับทำ Image-to-Image และเจนวิดีโออิสระ">
            ${icon('sparkles', 15)} <span>AI Lab (ภาพ → วิดีโอ)</span>
          </button>
          <button id="openTemplatesBtn" class="btn">
            ${icon('grid', 15)} <span>จัดการเทมเพลต</span>
          </button>
          <span class="pill ${state.settings.hasApiKey ? 'pill-ok' : 'pill-warn'}">
            ${icon(state.settings.hasApiKey ? 'check' : 'shield_alert', 14)}
            <span>${state.settings.hasApiKey ? `${escHtml(state.settings.provider || 'gemini').toUpperCase()} · ${escHtml(state.settings.model)}` : 'ยังไม่ได้ใส่ API Key'}</span>
          </span>
          <button id="openSettingsBtn" class="btn">
            ${icon('settings', 16)} <span>ตั้งค่า API</span>
          </button>
        </div>
      </header>
    `;
  }

  const ep = state.episode;
  const { total, verified, unlocked } = getAuditSummary(ep);
  const tpl = state.templates.find(t => t.id === ep.templateId) || state.templates[0];

  return `
    <header class="topbar">
      <div class="topbar-group">
        <button id="backToStarterBtn" class="btn btn-ghost">
          ${icon('back', 16)} <span>หน้าแรก</span>
        </button>
        <div class="brand-icon-box">${icon('studio', 17)}</div>
        <input id="epTitleInput" class="ep-title-input" type="text" value="${escHtml(ep.title)}" />
        <select id="studioTemplateSelect" class="select-inline" title="เปลี่ยนเทมเพลตรายการของตอนนี้ทันที">
          ${state.templates.map(t => `<option value="${escHtml(t.id)}" ${ep.templateId === t.id ? 'selected' : ''}>${escHtml(t.name)}</option>`).join('')}
        </select>
        <button id="openTemplatesBtn" class="btn btn-sm btn-ghost" title="ปรับแก้สี ตำแหน่งสปอนเซอร์ หรือสร้างเทมเพลตใหม่">${icon('grid', 14)} <span>แก้เทมเพลต</span></button>
        <button id="openAiLabBtn" class="btn btn-sm btn-soft-orange" title="หน้าแยกสำหรับทำ Image-to-Image และเจนวิดีโออิสระ">${icon('sparkles', 14)} <span>AI Lab</span></button>
      </div>

      <div class="topbar-group">
        <button id="auditGatePill" class="pill ${unlocked ? 'pill-ok' : 'pill-warn'}" title="คลิกเพื่อไปหน้าตรวจตัวเลข">
          ${icon(unlocked ? 'shield_check' : 'shield_alert', 15)}
          <span class="tabular">${unlocked ? `ตรวจตัวเลขแล้ว ${verified}/${total}` : `รอตรวจตัวเลข ${verified}/${total}`}</span>
        </button>

        <select id="renderModeSelect" class="select-inline" title="เลือกความเร็วและรูปแบบการเรนเดอร์">
          <option value="motion" ${state.renderMode === 'motion' ? 'selected' : ''}>โมชั่นเต็มรูปแบบ (แนะนำ)</option>
          <option value="fast" ${state.renderMode === 'fast' ? 'selected' : ''}>โหมดเร็วพิเศษ (Static)</option>
        </select>

        <button id="openSettingsBtn" class="btn">
          ${icon('settings', 15)} <span>ตั้งค่า API</span>
        </button>

        ${ep.hasOutput ? `<a class="btn" href="/api/episodes/${escHtml(ep.id)}/download">${icon('download', 15)} <span>MP4 ล่าสุด</span></a>` : ''}

        <button id="renderMainBtn" class="btn btn-primary">
          ${icon(unlocked ? 'film' : 'lock', 16)} <span>เรนเดอร์ MP4</span>
        </button>
      </div>
    </header>
  `;
}

// ==========================================
// LEFT RAIL (Scenes / Number Audit / Subtitles)
// ==========================================
function renderLeftRail() {
  const ep = state.episode;
  const scenes = ep.scenes || [];
  const facts = ep.numericFacts || [];
  const subs = ep.subtitles || [];
  const unverifiedCount = facts.filter(f => !f.verified).length;

  let body = '';
  if (state.leftTab === 'scenes') {
    body = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px;">
        <span style="font-size:12px; font-weight:600; color:var(--ink-secondary);" class="tabular">ทั้งหมด ${scenes.length} ซีน</span>
        <button id="addSceneBtn" class="btn btn-sm">${icon('plus', 14)} <span>เพิ่มซีน</span></button>
      </div>
      ${scenes.map((sc, idx) => {
        const scFacts = facts.filter(f => f.sceneId === sc.id);
        const allOk = scFacts.every(f => f.verified);
        const layoutMeta = LAYOUT_CATALOG.find(l => l.id === sc.layout);
        return `
          <button class="scene-item ${sc.id === state.selectedSceneId ? 'active' : ''}" data-scene-id="${escHtml(sc.id)}">
            <div class="scene-item-top tabular">
              <span>ซีน ${idx + 1} · ${fmtSec(sc.start)}–${fmtSec(sc.end)}</span>
              <span style="display:inline-flex; align-items:center; gap:5px;">
                ${sc.newsInsert?.url ? icon('image', 13) : ''}
                <span class="dot ${allOk ? 'dot-ok' : 'dot-warn'}" title="${allOk ? 'ตัวเลขครบแล้ว' : 'มีตัวเลขรอตรวจ'}"></span>
              </span>
            </div>
            <div class="scene-item-title">${escHtml(sc.sectionTag || sc.data?.title || layoutMeta?.name || sc.layout)}</div>
            <div style="display:flex; align-items:center; justify-content:space-between; font-size:11px; color:var(--ink-muted);">
              <span>${escHtml(layoutMeta?.name || sc.layout)}</span>
              <span>${escHtml(sc.sponsor || 'NER')}</span>
            </div>
          </button>
        `;
      }).join('')}
    `;
  } else if (state.leftTab === 'audit') {
    body = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:4px;">
        <span style="font-size:12px; font-weight:600; color:var(--ink-secondary);">ตรวจทานตัวเลข (${facts.length - unverifiedCount}/${facts.length})</span>
        ${facts.length > 0 && unverifiedCount > 0 ? `<button id="verifyAllFactsBtn" class="btn btn-sm btn-ok">${icon('check', 13)} <span>ยืนยันทั้งหมด</span></button>` : ''}
      </div>
      ${facts.length === 0
        ? `<div class="panel-card" style="font-size:13px; color:var(--ink-secondary);">ไม่พบตัวเลขในตอนนี้ สามารถกดเรนเดอร์ MP4 ได้ทันที</div>`
        : facts.map(f => `
          <div class="audit-item ${f.verified ? 'verified' : ''}">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
              <span style="font-size:12px; font-weight:600; color:var(--ink-secondary);">${escHtml(f.label)}</span>
              <span class="pill ${f.scriptMatch === 'exact' ? 'pill-ok' : f.scriptMatch === 'check' ? 'pill-warn' : ''}" style="height:22px; font-size:11px;">
                ${f.scriptMatch === 'exact' ? 'ตรงสคริปต์' : f.scriptMatch === 'check' ? 'ควรตรวจซ้ำ' : 'จากเสียง'}
              </span>
            </div>
            <div class="audit-val tabular">${escHtml(f.value)}</div>
            ${f.spokenQuote ? `<div class="audit-quote">“${escHtml(f.spokenQuote)}”</div>` : ''}
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-top:2px;">
              <div style="display:flex; gap:6px;">
                <button class="btn btn-sm play-snippet-btn" data-ts="${f.timestamp}" data-scene-id="${escHtml(f.sceneId)}">
                  ${icon('play', 12)} <span class="tabular">ฟัง 3 วิ (${fmtSec(f.timestamp)})</span>
                </button>
                <button class="btn btn-sm btn-ghost jump-scene-btn" data-scene-id="${escHtml(f.sceneId)}">แก้ซีน</button>
              </div>
              <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; cursor:pointer;">
                <input type="checkbox" class="verify-fact-cb" data-fact-id="${escHtml(f.id)}" ${f.verified ? 'checked' : ''} />
                <span>ยืนยัน</span>
              </label>
            </div>
          </div>
        `).join('')}
    `;
  } else {
    body = `
      <div style="display:flex; align-items:center; justify-content:space-between; padding:6px 4px;">
        <label style="display:inline-flex; align-items:center; gap:7px; font-weight:600; font-size:13px; cursor:pointer;">
          <input id="toggleSubsGlobal" type="checkbox" ${ep.subtitlesEnabled ? 'checked' : ''} />
          <span>แสดงซับไตเติลในวิดีโอ</span>
        </label>
        <button id="addSubBtn" class="btn btn-sm">${icon('plus', 13)} <span>เพิ่มบรรทัด</span></button>
      </div>
      ${subs.map((s, idx) => `
        <div class="sub-item">
          <div class="sub-times tabular">
            <div style="display:flex; align-items:center; gap:4px;">
              <input type="number" step="0.1" class="time-mini sub-start-inp" data-sub-idx="${idx}" value="${s.start}" />
              <span>–</span>
              <input type="number" step="0.1" class="time-mini sub-end-inp" data-sub-idx="${idx}" value="${s.end}" />
            </div>
            <div style="display:flex; gap:4px;">
              <button class="btn btn-sm btn-ghost play-snippet-btn" data-ts="${s.start}" title="ฟังท่อนนี้">${icon('play', 12)}</button>
              <button class="btn btn-sm btn-ghost del-sub-btn" data-sub-idx="${idx}" title="ลบบรรทัด">${icon('trash', 12)}</button>
            </div>
          </div>
          <textarea class="textarea sub-text-inp" data-sub-idx="${idx}" style="min-height:50px;">${escHtml(s.text)}</textarea>
        </div>
      `).join('')}
    `;
  }

  return `
    <aside class="left-rail">
      <div class="rail-tabs">
        <button class="rail-tab ${state.leftTab === 'scenes' ? 'active' : ''}" data-left-tab="scenes">
          ${icon('layers', 14)} <span>ซีน (${scenes.length})</span>
        </button>
        <button class="rail-tab ${state.leftTab === 'audit' ? 'active' : ''}" data-left-tab="audit">
          ${icon('shield_check', 14)} <span>ตัวเลข${unverifiedCount > 0 ? ` (${unverifiedCount})` : ''}</span>
        </button>
        <button class="rail-tab ${state.leftTab === 'subtitles' ? 'active' : ''}" data-left-tab="subtitles">
          ${icon('subtitles', 14)} <span>ซับ (${subs.length})</span>
        </button>
      </div>
      <div class="rail-body">${body}</div>
    </aside>
  `;
}

// ==========================================
// RIGHT INSPECTOR (Scoped AI Edit + 10 Layouts + Motion + News Insert + Fields)
// ==========================================
function renderLayoutSpecificFields(sc) {
  const d = sc.data || {};
  const layout = sc.layout || 'opening_title';

  if (layout === 'opening_title') {
    return `
      <div>
        <label class="field-label">หัวข้อหลัก (บรรทัดบน)</label>
        <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
      </div>
      <div>
        <label class="field-label">คำเน้นสีส้ม (บรรทัดสอง)</label>
        <input class="input sc-data-inp" data-path="accentTitle" value="${escHtml(d.accentTitle || '')}" />
      </div>
      <div>
        <label class="field-label">คำบรรยายสรุป</label>
        <textarea class="textarea sc-data-inp" data-path="subtitle">${escHtml(d.subtitle || '')}</textarea>
      </div>
    `;
  }

  if (layout === 'kpi_bar_chart') {
    const bars = d.bars || [];
    return `
      <div class="two-col">
        <div>
          <label class="field-label">ตัวเลขเด่น (KPI)</label>
          <input class="input sc-data-inp tabular" data-path="heroValue" value="${escHtml(d.heroValue || '')}" />
        </div>
        <div>
          <label class="field-label">ป้ายสถานะ</label>
          <input class="input sc-data-inp" data-path="badgeText" value="${escHtml(d.badgeText || '')}" />
        </div>
      </div>
      <div>
        <label class="field-label">คำอธิบายตัวเลขเด่น</label>
        <input class="input sc-data-inp" data-path="heroLabel" value="${escHtml(d.heroLabel || '')}" />
      </div>
      <div>
        <label class="field-label">หัวข้อกราฟแท่ง</label>
        <input class="input sc-data-inp" data-path="chartTitle" value="${escHtml(d.chartTitle || '')}" />
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <span class="field-label">ข้อมูลแท่งกราฟ (${bars.length} แท่ง)</span>
        ${bars.map((b, i) => `
          <div class="three-col">
            <input class="input sc-bar-inp" data-bar-idx="${i}" data-bar-key="label" value="${escHtml(b.label)}" placeholder="ชื่อแท่ง" />
            <input class="input sc-bar-inp tabular" type="number" step="0.01" data-bar-idx="${i}" data-bar-key="value" value="${escHtml(b.value)}" placeholder="ค่า" />
            <input class="input sc-bar-inp tabular" data-bar-idx="${i}" data-bar-key="display" value="${escHtml(b.display || b.value)}" placeholder="แสดงผล" />
          </div>
        `).join('')}
      </div>
    `;
  }

  if (layout === 'dual_kpi_gauge') {
    return `
      <div>
        <label class="field-label">หัวข้อซีน</label>
        <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
      </div>
      <div class="two-col">
        <div>
          <label class="field-label">ตัวเลขฝั่งซ้าย</label>
          <input class="input sc-data-inp tabular" data-path="left.value" value="${escHtml(d.left?.value || '')}" />
        </div>
        <div>
          <label class="field-label">ตัวเลขฝั่งขวา</label>
          <input class="input sc-data-inp tabular" data-path="right.value" value="${escHtml(d.right?.value || '')}" />
        </div>
      </div>
      <div class="two-col">
        <div>
          <label class="field-label">หัวข้อซ้าย</label>
          <input class="input sc-data-inp" data-path="left.badge" value="${escHtml(d.left?.badge || '')}" />
        </div>
        <div>
          <label class="field-label">หัวข้อขวา</label>
          <input class="input sc-data-inp" data-path="right.badge" value="${escHtml(d.right?.badge || '')}" />
        </div>
      </div>
    `;
  }

  if (layout === 'stock_picks') {
    const stocks = d.stocks || [];
    return `
      <div>
        <label class="field-label">หัวข้อซีนหุ้นเด่น</label>
        <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="field-label" style="margin:0;">รายชื่อหุ้น (${stocks.length}/8)</span>
          ${stocks.length < 8 ? `<button id="addStockBtn" class="btn btn-sm">${icon('plus', 12)} <span>เพิ่มหุ้น</span></button>` : ''}
        </div>
        ${stocks.map((st, i) => `
          <div style="display:grid; grid-template-columns: 96px 1fr 28px; gap:6px; align-items:center;">
            <input class="input sc-stock-inp" data-st-idx="${i}" data-st-key="symbol" value="${escHtml(st.symbol)}" placeholder="TICKER" />
            <input class="input sc-stock-inp" data-st-idx="${i}" data-st-key="desc" value="${escHtml(st.desc || '')}" placeholder="จุดเด่น" />
            <button class="btn btn-sm btn-ghost del-stock-btn" data-st-idx="${i}" style="padding:0;">${icon('trash', 13)}</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (layout === 'news_insert') {
    const metrics = d.metrics || [];
    return `
      <div>
        <label class="field-label">พาดหัวข่าว</label>
        <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
      </div>
      <div>
        <label class="field-label">สรุปประเด็นสำคัญ</label>
        <textarea class="textarea sc-data-inp" data-path="summary">${escHtml(d.summary || '')}</textarea>
      </div>
      ${metrics.map((m, i) => `
        <div class="two-col">
          <input class="input sc-nim-inp" data-m-idx="${i}" data-m-key="label" value="${escHtml(m.label || '')}" placeholder="ชื่อตัวเลข" />
          <input class="input sc-nim-inp tabular" data-m-idx="${i}" data-m-key="value" value="${escHtml(m.value || '')}" placeholder="ค่าตัวเลข" />
        </div>
      `).join('')}
    `;
  }

  if (layout === 'closing_channels') {
    return `
      <div>
        <label class="field-label">ข้อความปิดรายการ</label>
        <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
      </div>
      <div>
        <label class="field-label">เว็บไซต์</label>
        <input class="input sc-data-inp" data-path="website" value="${escHtml(d.website || '')}" />
      </div>
    `;
  }

  if (layout === 'story_scene') {
    return `
      <div>
        <label class="field-label">พาดหัวเล่าเรื่อง</label>
        <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
      </div>
      <div>
        <label class="field-label">คำบรรยายฉาก</label>
        <textarea class="textarea sc-data-inp" data-path="subtitle">${escHtml(d.subtitle || '')}</textarea>
      </div>
      <div class="two-col">
        <div>
          <label class="field-label">ป้ายตัวเลขมุมขวาบน</label>
          <input class="input sc-data-inp" data-path="highlightLabel" value="${escHtml(d.highlightLabel || '')}" placeholder="เช่น กำไรสุทธิ" />
        </div>
        <div>
          <label class="field-label">ค่าตัวเลขเด่น</label>
          <input class="input sc-data-inp tabular" data-path="highlightValue" value="${escHtml(d.highlightValue || '')}" placeholder="เช่น +18.5%" />
        </div>
      </div>
    `;
  }

  if (layout === 'three_col_cards') {
    const cards = d.cards || [];
    return `
      <div>
        <label class="field-label">หัวข้อซีน</label>
        <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
      </div>
      ${d.callout ? `
      <div class="two-col">
        <div>
          <label class="field-label">ป้าย Callout มุมขวา</label>
          <input class="input sc-data-inp" data-path="callout.label" value="${escHtml(d.callout.label || '')}" />
        </div>
        <div>
          <label class="field-label">ตัวเลข Callout</label>
          <input class="input sc-data-inp tabular" data-path="callout.value" value="${escHtml(d.callout.value || '')}" />
        </div>
      </div>` : ''}
      ${cards.map((c, i) => `
        <div style="padding:8px; border:1px solid var(--border); border-radius:8px; background:var(--bg-app); display:flex; flex-direction:column; gap:5px;">
          <div style="font-size:11px; font-weight:700; color:var(--ink-secondary);">การ์ดที่ ${i + 1}</div>
          <div class="two-col">
            <input class="input sc-card3-inp" data-c-idx="${i}" data-c-key="title" value="${escHtml(c.title || '')}" placeholder="ชื่อการ์ด" />
            <input class="input sc-card3-inp tabular" data-c-idx="${i}" data-c-key="metric" value="${escHtml(c.metric || '')}" placeholder="ตัวเลข เช่น 17 USD/bbl" />
          </div>
          <input class="input sc-card3-inp" data-c-idx="${i}" data-c-key="desc" value="${escHtml(c.desc || '')}" placeholder="คำอธิบาย" />
        </div>
      `).join('')}
    `;
  }

  if (layout === 'earnings_yoy_qoq') {
    const metrics = d.metrics || [];
    return `
      <div class="two-col">
        <div>
          <label class="field-label">หัวข้องบการเงิน</label>
          <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
        </div>
        <div>
          <label class="field-label">งวด</label>
          <input class="input sc-data-inp" data-path="period" value="${escHtml(d.period || '')}" />
        </div>
      </div>
      ${metrics.map((m, i) => `
        <div style="padding:8px; border:1px solid var(--border); border-radius:8px; background:var(--bg-app); display:flex; flex-direction:column; gap:5px;">
          <div class="two-col">
            <input class="input sc-earn-inp" data-e-idx="${i}" data-e-key="label" value="${escHtml(m.label || '')}" placeholder="รายการ" />
            <input class="input sc-earn-inp tabular" data-e-idx="${i}" data-e-key="value" value="${escHtml(m.value || '')}" placeholder="มูลค่า" />
          </div>
          <div class="two-col">
            <input class="input sc-earn-inp tabular" data-e-idx="${i}" data-e-key="yoy" value="${escHtml(m.yoy || '')}" placeholder="YoY" />
            <input class="input sc-earn-inp tabular" data-e-idx="${i}" data-e-key="qoq" value="${escHtml(m.qoq || '')}" placeholder="QoQ" />
          </div>
        </div>
      `).join('')}
    `;
  }

  if (layout === 'cost_flow') {
    const cards = d.cards || [];
    return `
      <div>
        <label class="field-label">หัวข้อซีน</label>
        <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
      </div>
      ${cards.map((c, i) => `
        <div class="two-col">
          <input class="input sc-cf-inp" data-cf-idx="${i}" data-cf-key="badge" value="${escHtml(c.badge || '')}" placeholder="ชื่อการ์ด" />
          <input class="input sc-cf-inp tabular" data-cf-idx="${i}" data-cf-key="value" value="${escHtml(c.value || '')}" placeholder="ตัวเลข" />
        </div>
      `).join('')}
    `;
  }

  // Generic structured editor for trend_line_forecast
  return `
    <div>
      <label class="field-label">หัวข้อซีน</label>
      <input class="input sc-data-inp" data-path="title" value="${escHtml(d.title || '')}" />
    </div>
    <div>
      <label class="field-label">ป้ายกำกับ (Badge)</label>
      <input class="input sc-data-inp" data-path="badge" value="${escHtml(d.badge || '')}" />
    </div>
    <p style="font-size:12px; color:var(--ink-secondary); margin:0;">
      ใช้กล่อง <strong>"สั่ง AI แก้ซีนนี้"</strong> ด้านบนเพื่อปรับจุดกราฟหรือตารางคาดการณ์ได้ทันที
    </p>
  `;
}

function renderInspectorHtml() {
  const sc = getSelectedScene();
  if (!sc) {
    return `<div style="font-size:13px; color:var(--ink-muted);">เลือกซีนจากรายการด้านซ้ายหรือไทม์ไลน์เพื่อแก้ไข</div>`;
  }
  const canUndo = Boolean(state.sceneUndoMap[sc.id]);
  const ni = sc.newsInsert || { url: '', mode: 'split', credit: '', kenBurns: true };

  return `
    <!-- SCOPED AI EDIT -->
    <section class="insp-section" style="background:var(--accent-soft); border-color:var(--accent-border);">
      <div class="insp-title">
        <div class="insp-title-left" style="color:var(--accent);">${icon('sparkles', 15)} <span>สั่ง AI แก้ซีนนี้ (Scoped AI Edit)</span></div>
        ${canUndo ? `<button id="undoSceneBtn" class="btn btn-sm">${icon('undo', 13)} <span>Undo</span></button>` : ''}
      </div>
      <textarea id="scopedAiInput" class="textarea" placeholder="เช่น เปลี่ยนเป็นกราฟเปรียบเทียบ 3 แท่ง หรือ เน้นตัวเลข +3.13% ให้เด่นขึ้น">${escHtml(state.aiPrompt)}</textarea>
      <div class="chip-row">
        <button class="chip-btn ai-chip-btn" data-prompt="เปลี่ยนซีนนี้เป็นกราฟแท่งเปรียบเทียบ">กราฟแท่ง</button>
        <button class="chip-btn ai-chip-btn" data-prompt="สรุปข้อความในซีนนี้ให้สั้นกระชับอ่านง่าย">สรุปให้กระชับ</button>
        <button class="chip-btn ai-chip-btn" data-prompt="เน้นตัวเลขสำคัญให้เด่นขึ้น">เน้นตัวเลข</button>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:6px;">
        <button id="runScopedAiBtn" class="btn btn-primary" ${state.aiEditing ? 'disabled' : ''}>
          ${icon('sparkles', 15)} <span>${state.aiEditing ? 'กำลังปรับ...' : 'ปรับด้วย API'}</span>
        </button>
        <button id="openScopedAiWindowBtn" class="btn" title="คัดลอกคำสั่งไปวางในหน้าต่างแชท AI แล้วนำ JSON กลับมาวาง">
          ${icon('copy', 14)} <span>ใช้หน้าต่าง AI</span>
        </button>
      </div>
    </section>

    <!-- LAYOUT SWITCHER -->
    <section class="insp-section">
      <div class="insp-title">
        <div class="insp-title-left">${icon('grid', 15)} <span>รูปแบบซีน (11 Layouts)</span></div>
      </div>
      <div class="layout-grid">
        ${LAYOUT_CATALOG.map(l => `
          <button class="layout-opt ${sc.layout === l.id ? 'active' : ''}" data-layout-id="${escHtml(l.id)}" title="${escHtml(l.desc)}">
            <span>${escHtml(l.name)}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <!-- MOTION, MOOD & TRANSITION -->
    <section class="insp-section">
      <div class="insp-title">
        <div class="insp-title-left">${icon('motion', 15)} <span>มูท/โทน &amp; โมชั่น (Mood &amp; Motion)</span></div>
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <label class="field-label" style="margin:0;">มูท / โทนอารมณ์ของซีนนี้</label>
          <button id="applyMoodAllBtn" class="btn btn-sm btn-ghost" style="height:24px; font-size:11px;">ใช้โทนนี้ทั้งตอน</button>
        </div>
        <select id="scMoodSelect" class="select">
          ${MOOD_PRESETS.map(m => `<option value="${escHtml(m.id)}" ${(sc.mood || 'auto') === m.id ? 'selected' : ''}>${escHtml(m.name)}</option>`).join('')}
        </select>
      </div>
      <div class="two-col">
        <div>
          <label class="field-label">แอนิเมชันเข้าซีน</label>
          <select id="scMotionSelect" class="select">
            ${MOTION_PRESETS.map(m => `<option value="${escHtml(m.id)}" ${sc.motionPreset === m.id ? 'selected' : ''}>${escHtml(m.name)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="field-label">ทรานซิชัน</label>
          <select id="scTransitionSelect" class="select">
            <option value="fade" ${sc.transition === 'fade' ? 'selected' : ''}>Fade (เฟดนุ่ม)</option>
            <option value="smoothleft" ${sc.transition === 'smoothleft' ? 'selected' : ''}>Smooth Slide (เลื่อน)</option>
          </select>
        </div>
      </div>
      <div class="two-col">
        <div>
          <label class="field-label">สปอนเซอร์ / โฆษณา</label>
          <select id="scSponsorSelect" class="select">
            ${(getActiveTemplate(state.episode.templateId)?.sponsors || []).map(sp => {
              const id = typeof sp === 'string' ? sp : sp.id;
              const name = typeof sp === 'string' ? sp : (sp.name || sp.id);
              return `<option value="${escHtml(id)}" ${sc.sponsor === id ? 'selected' : ''}>${escHtml(name)}</option>`;
            }).join('')}
            <option value="ALL" ${sc.sponsor === 'ALL' ? 'selected' : ''}>รวมสปอนเซอร์ทั้งหมด</option>
            <option value="NONE" ${sc.sponsor === 'NONE' ? 'selected' : ''}>ไม่แสดง</option>
          </select>
        </div>
        <div>
          <label class="field-label">พื้นหลัง Editorial</label>
          <select id="scBackdropSelect" class="select">
            ${BACKDROP_OPTIONS.map(b => `<option value="${escHtml(b.id)}" ${sc.backdrop === b.id ? 'selected' : ''}>${escHtml(b.name)}</option>`).join('')}
          </select>
        </div>
      </div>
    </section>

    <!-- NEWS INSERT, AI STORY IMAGE & MAGNIFIC AI VIDEO -->
    <section class="insp-section">
      <div class="insp-title">
        <div class="insp-title-left">${icon('film', 15)} <span>วิดีโอ AI / ภาพเล่าเรื่อง / รูปข่าว</span></div>
        <div style="display:flex; gap:4px;">
          ${sc.videoClip?.url ? `<button id="clearSceneVideoBtn" class="btn btn-sm btn-ghost">ลบคลิป</button>` : ''}
          ${ni.url ? `<button id="clearNewsImgBtn" class="btn btn-sm btn-ghost">ลบรูป</button>` : ''}
        </div>
      </div>

      ${sc.videoClip?.url ? `<div class="pill pill-ok" style="width:100%; justify-content:space-between;"><span>แนบคลิปวิดีโอแล้ว (${escHtml(sc.videoClip.modelId || 'mp4')})</span><span>พร้อมซ้อนกราฟิก</span></div>` : ''}
      ${ni.url && !sc.videoClip?.url ? `<img src="${escHtml(ni.url)}" class="ni-thumb" alt="News Insert Preview" />` : ''}

      <div>
        <label class="field-label">สไตล์ภาพ / วิดีโอเล่าเรื่อง</label>
        <select id="scArtStyleSelect" class="select">
          ${ART_STYLES.map(a => `<option value="${escHtml(a.id)}" ${(sc.artStyle || 'cinematic_editorial') === a.id ? 'selected' : ''}>${escHtml(a.name)}</option>`).join('')}
        </select>
      </div>
      <input id="visualHintInput" class="input" placeholder="ระบุฉากที่อยากให้ AI เจน (เว้นว่างให้คิดจากเนื้อหาซีน)" value="${escHtml(state.visualHint || '')}" />

      <!-- Magnific AI Video Controls -->
      <div style="padding:10px; border:1px solid var(--border); border-radius:10px; background:var(--bg-app); display:flex; flex-direction:column; gap:7px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:12px; font-weight:700; color:var(--ink-primary);">Magnific AI Video (Kling 3 / WAN 2.6 / Runway)</span>
          <span class="pill ${state.settings.magnific?.hasKey ? 'pill-ok' : 'pill-warn'}" style="height:20px; font-size:10px;">
            ${state.settings.magnific?.hasKey ? 'พร้อมใช้' : 'ใส่ Key ในตั้งค่า'}
          </span>
        </div>
        <div style="display:grid; grid-template-columns: 1fr 76px; gap:6px;">
          <select id="magModelSelect" class="select" style="font-size:12px;">
            ${((state.settings.magnific?.models?.length ? state.settings.magnific.models : DEFAULT_MAGNIFIC_MODELS)).map(m => `<option value="${escHtml(m.id)}" ${(state.videoModelId || state.settings.magnific?.defaultModel || 'kling-v3-std') === m.id ? 'selected' : ''}>${escHtml(m.name)}</option>`).join('')}
          </select>
          <select id="magDurSelect" class="select tabular" style="font-size:12px;">
            <option value="5" ${Number(state.videoDuration) === 5 ? 'selected' : ''}>5 วิ</option>
            <option value="10" ${Number(state.videoDuration) === 10 ? 'selected' : ''}>10 วิ</option>
            <option value="15" ${Number(state.videoDuration) === 15 ? 'selected' : ''}>15 วิ</option>
          </select>
        </div>
        ${state.videoJobStatus && ['submitting', 'polling', 'downloading'].includes(state.videoJobStatus.state) ? `<div style="font-size:12px; color:var(--accent); font-weight:600;">${escHtml(state.videoJobStatus.stepLabel)}</div>` : ''}
        <div style="display:grid; grid-template-columns: 1fr auto; gap:6px;">
          <button id="genMagnificVideoBtn" class="btn btn-sm btn-primary" ${state.videoJobStatus && ['submitting', 'polling', 'downloading'].includes(state.videoJobStatus.state) ? 'disabled' : ''}>
            ${icon('film', 13)} <span>${state.videoJobStatus && ['submitting', 'polling', 'downloading'].includes(state.videoJobStatus.state) ? 'กำลังเจนวิดีโอ...' : 'AI เจนวิดีโอฉากนี้'}</span>
          </button>
          <label class="btn btn-sm" style="cursor:pointer;" title="อัปโหลดคลิป B-roll .mp4 จากเครื่อง">
            ${icon('upload_audio', 13)} <span>อัปโหลด .mp4</span>
            <input id="sceneVideoFileInput" type="file" accept="video/mp4" class="hidden" />
          </label>
        </div>
      </div>

      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:6px;">
        <button id="genStoryVisualBtn" class="btn btn-sm btn-soft-orange" ${state.visualGenerating ? 'disabled' : ''}>
          ${icon('sparkles', 13)} <span>${state.visualGenerating ? 'กำลังเจนภาพ...' : 'AI เจนภาพนิ่ง'}</span>
        </button>
        <button id="copyVisualPromptBtn" class="btn btn-sm" title="คัดลอก Prompt เจนภาพ/วิดีโอ">
          ${icon('copy', 13)} <span>คัดลอก Prompt</span>
        </button>
      </div>

      <label class="dropzone" style="padding:12px;" for="newsImageInput">
        <div style="font-size:12px; font-weight:600; color:var(--ink-secondary);">
          ${ni.url ? 'คลิกเพื่ออัปโหลดรูปใหม่แทน' : 'หรืออัปโหลดรูปข่าวจริง (.jpg / .png) จากเครื่อง'}
        </div>
        <input id="newsImageInput" type="file" accept="image/*" class="hidden" />
      </label>
      <div class="three-col">
        <button class="btn btn-sm ni-mode-btn ${ni.mode === 'full' ? 'btn-soft-orange' : ''}" data-ni-mode="full">เต็มกรอบ</button>
        <button class="btn btn-sm ni-mode-btn ${ni.mode === 'split' ? 'btn-soft-orange' : ''}" data-ni-mode="split">ซ้าย–ขวา</button>
        <button class="btn btn-sm ni-mode-btn ${ni.mode === 'pip' ? 'btn-soft-orange' : ''}" data-ni-mode="pip">กรอบลอย</button>
      </div>
      <div>
        <label class="field-label">เครดิตแหล่งข่าว</label>
        <input id="niCreditInput" class="input" type="text" placeholder="เช่น กระทรวงพาณิชย์ / SET" value="${escHtml(ni.credit || '')}" />
      </div>
      <label style="display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:600; cursor:pointer;">
        <input id="niKenBurnsCb" type="checkbox" ${ni.kenBurns !== false ? 'checked' : ''} />
        <span>เปิด Ken Burns Zoom (ซูมภาพนุ่มนวล)</span>
      </label>
    </section>

    <!-- SCENE DATA FIELDS -->
    <section class="insp-section">
      <div class="insp-title">
        <div class="insp-title-left">${icon('bar_chart', 15)} <span>ข้อความ &amp; ตัวเลขในซีน</span></div>
      </div>
      <div class="two-col">
        <div>
          <label class="field-label">เริ่ม (วินาที)</label>
          <input id="scStartInput" class="input tabular" type="number" step="0.1" value="${sc.start}" />
        </div>
        <div>
          <label class="field-label">จบ (วินาที)</label>
          <input id="scEndInput" class="input tabular" type="number" step="0.1" value="${sc.end}" />
        </div>
      </div>
      <div>
        <label class="field-label">ป้ายหัวข้อบนซ้าย (Section Tag)</label>
        <input id="scTagInput" class="input" value="${escHtml(sc.sectionTag || '')}" />
      </div>
      <div>
        <label class="field-label">แถบวิ่งด้านล่าง (Lower-Third)</label>
        <input id="scTickerInput" class="input" value="${escHtml(sc.tickerText || '')}" />
      </div>
      ${renderLayoutSpecificFields(sc)}
    </section>
  `;
}

function renderInspectorDom() {
  const el = document.getElementById('rightInspector');
  if (!el) return;
  el.innerHTML = renderInspectorHtml();
  bindInspectorEvents();
}

// ==========================================
// TEMPLATE STUDIO VIEW (จัดการเทมเพลตรายการแบบละเอียด)
// ==========================================
function ensureTplDraft() {
  if (!state.tplDraft || state.tplDraft.id !== state.selectedTemplateId) {
    const found = state.templates.find(t => t.id === state.selectedTemplateId) || state.templates[0];
    if (found) state.tplDraft = structuredClone(found);
  }
  return state.tplDraft;
}

function updateTemplatePreviewIframe() {
  const frame = document.getElementById('tplPreviewIframe');
  const outer = document.getElementById('tplPreviewOuter');
  const tpl = state.tplDraft;
  if (!frame || !outer || !tpl) return;
  frame.style.transform = `scale(${outer.clientWidth / 1920})`;

  const firstSp = tpl.sponsors?.[0];
  const spId = typeof firstSp === 'string' ? firstSp : (firstSp?.id || 'PT');
  const demoScene = {
    id: 'tpl_preview',
    layout: 'kpi_bar_chart',
    sectionTag: tpl.shortName || 'ตัวอย่างซีนรายการ',
    sponsor: spId,
    backdrop: 'skyline',
    motionPreset: 'minimal',
    tickerText: 'ตัวอย่างข้อความวิ่ง Lower-Third แสดงผลจริงตามการตั้งค่าเทมเพลตนี้',
    data: {
      badgeText: 'สรุปตัวเลขสำคัญ',
      heroIcon: 'trend_up',
      heroTone: 'green',
      heroLabel: 'กำไรสุทธิไตรมาส 3 (ตัวอย่าง)',
      heroValue: '+37,800',
      heroUnit: 'ล้านบาท (เทียบช่วงเดียวกันปีก่อน)',
      bullets: [
        { label: 'สถานะเทมเพลต', value: tpl.shortName || tpl.name, tone: 'orange' },
        { label: 'ตำแหน่งโฆษณา', value: tpl.layoutConfig?.sponsorPosition || 'top-right', tone: 'blue' },
      ],
      chartTitle: 'กราฟตัวอย่างแสดงโทนสีรายการ',
      chartSub: 'ปรับสี ตำแหน่งสปอนเซอร์ และแถบล่างได้แบบเรียลไทม์',
      bars: [
        { label: 'ไตรมาส 1', value: 28, display: '28.0', tone: 'slate' },
        { label: 'ไตรมาส 2', value: 33, display: '33.5', tone: 'gold' },
        { label: 'ไตรมาส 3', value: 37.8, display: '37.8', tone: 'green' },
      ],
    },
  };
  frame.srcdoc = renderSceneHtml(demoScene, { title: tpl.shortName || tpl.name }, {
    autoPlay: false,
    renderMode: 'fast',
    progressPct: 68,
    sponsorLogos: getSponsorLogoMapForTemplate(tpl),
    template: tpl,
  });
}

function renderTemplateStudioView() {
  const tpl = ensureTplDraft();
  if (!tpl) return '';
  const lc = tpl.layoutConfig || {};
  const th = tpl.theme || {};
  const sponsors = Array.isArray(tpl.sponsors) ? tpl.sponsors : [];

  return `
    <header class="topbar">
      <div class="topbar-group">
        <button id="tplBackBtn" class="btn btn-ghost">${icon('back', 16)} <span>${state.episode ? 'กลับสตูดิโอ' : 'หน้าแรก'}</span></button>
        <div class="brand-icon-box">${icon('grid', 17)}</div>
        <span style="font-weight:700; font-size:15px;">จัดการเทมเพลตรายการ (Template Studio)</span>
      </div>
      <div class="topbar-group">
        <button id="tplNewBtn" class="btn">${icon('plus', 15)} <span>สร้างรายการใหม่</span></button>
        <button id="tplSaveBtn" class="btn btn-primary">${icon('check', 15)} <span>บันทึกเทมเพลต</span></button>
      </div>
    </header>

    <div class="tpl-studio-grid">
      <!-- Left: Template List -->
      <aside class="left-rail">
        <div class="rail-body">
          <div style="font-size:12px; font-weight:600; color:var(--ink-secondary); margin-bottom:4px;">เทมเพลตทั้งหมด (${state.templates.length})</div>
          ${state.templates.map(t => `
            <button class="scene-item ${t.id === tpl.id ? 'active' : ''}" data-tpl-select="${escHtml(t.id)}">
              <div class="scene-item-top">
                <span style="display:inline-flex; align-items:center; gap:6px;">
                  <span style="width:10px; height:10px; border-radius:50%; background:${escHtml(t.theme?.primary || '#FF7A00')};"></span>
                  <span>${escHtml(t.aspectRatio || '16:9')}</span>
                </span>
                <span>${(t.sponsors || []).length} สปอนเซอร์</span>
              </div>
              <div class="scene-item-title">${escHtml(t.name)}</div>
              <div style="font-size:11px; color:var(--ink-muted);">โฆษณา: ${escHtml(t.layoutConfig?.sponsorPosition || 'top-right')}</div>
            </button>
          `).join('')}
        </div>
      </aside>

      <!-- Center: Live WYSIWYG Template Preview -->
      <main class="center-stage">
        <div class="preview-wrap" style="padding:20px;">
          <div id="tplPreviewOuter" class="preview-frame-outer" style="max-width:860px;">
            <iframe id="tplPreviewIframe" class="preview-iframe" title="พรีวิวเทมเพลตรายการ"></iframe>
          </div>
          <div class="transport-bar" style="max-width:860px;">
            <span style="font-size:13px; font-weight:600; color:var(--ink-secondary);">พรีวิวสดแบบ 1920×1080 — ทุกการปรับสี ตำแหน่งโฆษณา และแถบด้านล่างจะอัปเดตทันที</span>
            ${state.templates.length > 1 ? `<button id="tplDeleteBtn" class="btn btn-sm btn-ghost">${icon('trash', 13)} <span>ลบเทมเพลตนี้</span></button>` : ''}
          </div>
        </div>
      </main>

      <!-- Right: Detailed Template Controls -->
      <aside class="right-inspector">
        <section class="insp-section">
          <div class="insp-title"><div class="insp-title-left">${icon('studio', 15)} <span>ข้อมูลรายการ</span></div></div>
          <div>
            <label class="field-label">ชื่อเทมเพลตรายการ</label>
            <input id="tplNameInp" class="input" value="${escHtml(tpl.name || '')}" />
          </div>
          <div class="two-col">
            <div>
              <label class="field-label">ป้ายแบรนด์หลัก</label>
              <input id="tplBadgeInp" class="input" value="${escHtml(tpl.brandBadge || '')}" placeholder="เช่น ข่าวเด็ด" />
            </div>
            <div>
              <label class="field-label">ป้ายแบรนด์รอง</label>
              <input id="tplSubInp" class="input" value="${escHtml(tpl.brandSub || '')}" placeholder="เช่น สุดสัปดาห์" />
            </div>
          </div>
          <div>
            <label class="field-label">เว็บไซต์ประจำรายการ</label>
            <input id="tplSiteInp" class="input" value="${escHtml(tpl.website || '')}" />
          </div>
        </section>

        <section class="insp-section">
          <div class="insp-title"><div class="insp-title-left">${icon('sparkles', 15)} <span>โทนสีประจำรายการ</span></div></div>
          <div class="two-col">
            <div>
              <label class="field-label">สีหลัก (Primary)</label>
              <div class="color-field"><input id="tplColPrimary" type="color" value="${escHtml(th.primary || '#0EA5E9')}" /><span class="color-hex tabular">${escHtml(th.primary || '#0EA5E9')}</span></div>
            </div>
            <div>
              <label class="field-label">สีรอง (Secondary)</label>
              <div class="color-field"><input id="tplColSecondary" type="color" value="${escHtml(th.secondary || '#FACC15')}" /><span class="color-hex tabular">${escHtml(th.secondary || '#FACC15')}</span></div>
            </div>
            <div>
              <label class="field-label">พื้นหลังหลัก</label>
              <div class="color-field"><input id="tplColBg" type="color" value="${escHtml(th.bgBase || '#0B192C')}" /><span class="color-hex tabular">${escHtml(th.bgBase || '#0B192C')}</span></div>
            </div>
            <div>
              <label class="field-label">แสงพื้นหลัง (Glow)</label>
              <div class="color-field"><input id="tplColGlow" type="color" value="${escHtml(th.bgGlow || '#15345B')}" /><span class="color-hex tabular">${escHtml(th.bgGlow || '#15345B')}</span></div>
            </div>
          </div>
        </section>

        <section class="insp-section">
          <div class="insp-title"><div class="insp-title-left">${icon('layers', 15)} <span>ตำแหน่งโฆษณา &amp; กรอบรายการ</span></div></div>
          <div class="two-col">
            <div>
              <label class="field-label">ตำแหน่งโลโก้โฆษณา</label>
              <select id="tplSpPosSel" class="select">
                <option value="top-right" ${lc.sponsorPosition === 'top-right' ? 'selected' : ''}>มุมขวาบน</option>
                <option value="bottom-right" ${lc.sponsorPosition === 'bottom-right' ? 'selected' : ''}>มุมขวาล่าง</option>
                <option value="top-left" ${lc.sponsorPosition === 'top-left' ? 'selected' : ''}>มุมซ้ายบน</option>
                <option value="bottom-left" ${lc.sponsorPosition === 'bottom-left' ? 'selected' : ''}>มุมซ้ายล่าง</option>
                <option value="none" ${lc.sponsorPosition === 'none' ? 'selected' : ''}>ซ่อนโฆษณา</option>
              </select>
            </div>
            <div>
              <label class="field-label">ขนาดกล่องโฆษณา</label>
              <select id="tplSpSizeSel" class="select">
                <option value="sm" ${lc.sponsorSize === 'sm' ? 'selected' : ''}>เล็ก (Compact)</option>
                <option value="md" ${(lc.sponsorSize || 'md') === 'md' ? 'selected' : ''}>กลาง (มาตรฐาน)</option>
                <option value="lg" ${lc.sponsorSize === 'lg' ? 'selected' : ''}>ใหญ่ (เด่นชัด)</option>
              </select>
            </div>
          </div>
          <div class="two-col">
            <div>
              <label class="field-label">ตำแหน่งป้ายชื่อรายการ</label>
              <select id="tplBrandPosSel" class="select">
                <option value="top-left" ${(lc.brandPosition || 'top-left') === 'top-left' ? 'selected' : ''}>มุมซ้ายบน</option>
                <option value="bottom-left" ${lc.brandPosition === 'bottom-left' ? 'selected' : ''}>มุมซ้ายล่าง</option>
              </select>
            </div>
            <div>
              <label class="field-label">สไตล์แถบ Lower-Third</label>
              <select id="tplLtStyleSel" class="select">
                <option value="bar" ${(lc.lowerThirdStyle || 'bar') === 'bar' ? 'selected' : ''}>แถบเต็ม (หุ้นร้อน)</option>
                <option value="minimal" ${lc.lowerThirdStyle === 'minimal' ? 'selected' : ''}>แคปชั่นเรียบ (ข่าวเด็ด)</option>
                <option value="hidden" ${lc.lowerThirdStyle === 'hidden' ? 'selected' : ''}>ซ่อนแถบล่าง</option>
              </select>
            </div>
          </div>
          <div>
            <label class="field-label">ข้อความหน้าโลโก้โฆษณา (เว้นว่างเพื่อโชว์เฉพาะโลโก้)</label>
            <input id="tplSpLabelInp" class="input" value="${escHtml(lc.sponsorLabel ?? 'สนับสนุนโดย')}" placeholder="เช่น สนับสนุนโดย" />
          </div>
          <label style="display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:600; cursor:pointer;">
            <input id="tplShowSiteCb" type="checkbox" ${lc.showWebsiteBadge !== false ? 'checked' : ''} />
            <span>แสดงป้ายเว็บไซต์ (${escHtml(tpl.website || 'hooninside.com')})</span>
          </label>
        </section>

        <section class="insp-section">
          <div class="insp-title"><div class="insp-title-left">${icon('image', 15)} <span>โลโก้สปอนเซอร์ / โฆษณา (${sponsors.length})</span></div></div>
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${sponsors.map((sp, idx) => {
              const id = typeof sp === 'string' ? sp : sp.id;
              const name = typeof sp === 'string' ? sp : (sp.name || sp.id);
              const url = typeof sp === 'string' ? `/assets/sponsors/logo_${sp.toLowerCase()}.png` : sp.url;
              return `
                <div class="sp-mgr-row">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <img src="${escHtml(url)}" class="sp-mgr-thumb" alt="${escHtml(name)}" />
                    <span style="font-weight:600; font-size:13px;">${escHtml(name)}</span>
                  </div>
                  <button class="btn btn-sm btn-ghost tpl-del-sp-btn" data-sp-idx="${idx}" title="ลบโลโก้นี้">${icon('trash', 13)}</button>
                </div>
              `;
            }).join('')}
          </div>
          <div style="display:grid; grid-template-columns: 1fr auto; gap:6px; align-items:center; margin-top:4px;">
            <input id="newSponsorNameInp" class="input" placeholder="ชื่อแบรนด์ใหม่ เช่น PTT" />
            <label class="btn btn-sm btn-soft-orange" style="cursor:pointer;">
              ${icon('upload_audio', 13)} <span>อัปโหลดโลโก้</span>
              <input id="newSponsorLogoFile" type="file" accept="image/*" class="hidden" />
            </label>
          </div>
        </section>

        <section class="insp-section">
          <div class="insp-title"><div class="insp-title-left">${icon('film', 15)} <span>Intro / Outro ประจำรายการ</span></div></div>
          <div style="display:flex; flex-direction:column; gap:8px; font-size:12px;">
            <div class="sp-mgr-row">
              <span><strong>Intro:</strong> ${tpl.introPath ? 'พร้อมใช้งาน' : 'ยังไม่มี'}</span>
              <label class="btn btn-sm" style="cursor:pointer;">อัปโหลด .mp4<input id="tplIntroFile" type="file" accept="video/mp4" class="hidden" /></label>
            </div>
            <div class="sp-mgr-row">
              <span><strong>Outro:</strong> ${tpl.outroPath ? 'พร้อมใช้งาน' : 'ยังไม่มี'}</span>
              <label class="btn btn-sm" style="cursor:pointer;">อัปโหลด .mp4<input id="tplOutroFile" type="file" accept="video/mp4" class="hidden" /></label>
            </div>
          </div>
        </section>
      </aside>
    </div>
  `;
}

// ==========================================
// RENDER STUDIO VIEW
// ==========================================
function renderStudioView() {
  const ep = state.episode;
  const scenes = ep.scenes || [];
  const totalDur = Math.max(1, ep.duration || 1);

  return `
    ${renderTopBar(false)}
    <div class="studio-grid">
      ${renderLeftRail()}

      <main class="center-stage">
        <div class="preview-wrap">
          <div id="previewFrameOuter" class="preview-frame-outer">
            <iframe id="previewIframe" class="preview-iframe" title="พรีวิววิดีโอ 16:9"></iframe>
          </div>
          <div class="transport-bar">
            <div style="display:flex; align-items:center; gap:6px;">
              <button id="prevSceneBtn" class="btn btn-sm">${icon('prev', 14)} <span>ก่อนหน้า</span></button>
              <button id="playPauseBtn" class="btn btn-sm btn-primary">
                ${state.isPlaying ? `${icon('pause', 15)} <span>หยุด</span>` : `${icon('play', 15)} <span>เล่น</span>`}
              </button>
              <button id="nextSceneBtn" class="btn btn-sm"><span>ถัดไป</span> ${icon('next', 14)}</button>
              <span id="timecodeReadout" class="timecode-readout tabular">${fmtSec(state.currentTime)} / ${fmtSec(ep.duration)}</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <button id="replayMotionBtn" class="btn btn-sm btn-soft-orange" title="เล่นแอนิเมชันของซีนนี้ซ้ำ">
                ${icon('replay', 14)} <span>เล่นโมชั่นซีนนี้ซ้ำ</span>
              </button>
              <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; cursor:pointer;">
                <input id="introOutroCb" type="checkbox" ${ep.useShowIntroOutro ? 'checked' : ''} />
                <span>Intro/Outro</span>
              </label>
            </div>
          </div>
        </div>

        <section class="timeline-dock">
          <div class="timeline-head">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-weight:700; font-size:13px;">Scene Timeline</span>
              <span class="pill tabular">${scenes.length} ซีน</span>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              <button id="dupSceneBtn" class="btn btn-sm">${icon('copy', 13)} <span>ทำสำเนาซีน</span></button>
              <button id="delSceneBtn" class="btn btn-sm btn-ghost" ${scenes.length <= 1 ? 'disabled' : ''}>${icon('trash', 13)} <span>ลบซีน</span></button>
            </div>
          </div>

          <div id="waveformWrap" class="waveform-wrap" title="คลิกเพื่อย้ายจุดเล่นเสียง">
            <canvas id="waveformCanvas" class="waveform-canvas"></canvas>
            <div id="playheadLine" class="playhead-line" style="left:${Math.min(100, (state.currentTime / totalDur) * 100)}%;"></div>
          </div>

          <div class="scene-track">
            ${scenes.map((sc, idx) => {
              const dur = Math.max(1, sc.end - sc.start);
              const pct = Math.max(6, (dur / totalDur) * 100);
              return `
                <div class="tl-seg ${sc.id === state.selectedSceneId ? 'active' : ''}" data-scene-id="${escHtml(sc.id)}" style="width:${pct.toFixed(2)}%;">
                  <div class="tl-seg-name">${idx + 1}. ${escHtml(sc.sectionTag || sc.layout)}</div>
                  <div class="tl-seg-time tabular">${fmtSec(sc.start)} (${dur.toFixed(1)}s)</div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      </main>

      <aside id="rightInspector" class="right-inspector">
        ${renderInspectorHtml()}
      </aside>
    </div>
  `;
}

// ==========================================
// DIALOGS (Settings & Render Progress)
// ==========================================
function renderModals() {
  let html = '';
  if (state.showSettings) {
    const providers = state.settings.providers || [];
    const curProvId = state.settingsDraft.provider || state.settings.provider || 'gemini';
    const provMeta = providers.find(p => p.id === curProvId) || providers[0] || { id: 'gemini', name: 'Google Gemini', envKey: 'GEMINI_API_KEY', defaultModel: 'gemini-3.8-flash', models: [] };
    const keyInfo = state.settings.providerKeyStatus?.[curProvId] || { hasKey: false, maskedKey: '' };
    const modelList = provMeta.models || [];
    const isPresetModel = modelList.some(m => m.id === state.settingsDraft.model);

    html += `
      <div class="modal-backdrop" id="settingsModalBackdrop">
        <div class="modal-card" style="max-width:540px;" role="dialog" aria-modal="true">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="font-weight:700; font-size:16px; display:flex; align-items:center; gap:8px;">
              ${icon('settings', 18)} <span>ตั้งค่า AI Provider &amp; API Key</span>
            </div>
            <button id="closeSettingsBtn" class="btn btn-sm btn-ghost">ปิด</button>
          </div>

          <div>
            <label class="field-label">เลือกค่าย AI (AI Provider)</label>
            <select id="settingsProviderSelect" class="select">
              ${providers.map(p => `<option value="${escHtml(p.id)}" ${curProvId === p.id ? 'selected' : ''}>${escHtml(p.name)}</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="field-label">เลือกโมเดลแนะนำ</label>
            <select id="settingsModelSelect" class="select">
              ${modelList.map(m => `<option value="${escHtml(m.id)}" ${state.settingsDraft.model === m.id ? 'selected' : ''}>${escHtml(m.label)}</option>`).join('')}
              <option value="__custom__" ${!isPresetModel ? 'selected' : ''}>กำหนดชื่อโมเดลเอง (Custom Model ID)...</option>
            </select>
          </div>

          ${!isPresetModel ? `
          <div>
            <label class="field-label">ชื่อโมเดล (Custom Model ID)</label>
            <input id="settingsCustomModelInput" class="input" type="text" placeholder="เช่น gemini-3.8-flash หรือ gpt-4.1" value="${escHtml(state.settingsDraft.customModel || state.settingsDraft.model || '')}" />
          </div>
          ` : ''}

          ${(provMeta.requiresBaseUrl || curProvId === 'openrouter') ? `
          <div>
            <label class="field-label">API Base URL</label>
            <input id="settingsBaseUrlInput" class="input" type="text" placeholder="${escHtml(provMeta.defaultBaseUrl || 'https://api.openai.com/v1')}" value="${escHtml(state.settingsDraft.baseUrl || provMeta.defaultBaseUrl || '')}" />
          </div>
          ` : ''}

          <div>
            <label class="field-label">${escHtml(provMeta.envKey)} ${curProvId === 'openai_compat' ? '(เว้นว่างได้สำหรับ Ollama ในเครื่อง)' : '(เก็บเฉพาะใน .env.local ไม่ขึ้น GitHub)'}</label>
            <input id="settingsKeyInput" class="input" type="password" placeholder="${keyInfo.hasKey ? `คีย์ปัจจุบัน: ${escHtml(keyInfo.maskedKey)} (เว้นว่างถ้าไม่เปลี่ยน)` : 'วาง API Key ที่นี่...'}" value="${escHtml(state.settingsDraft.apiKey || '')}" />
          </div>

          <div style="font-size:12px; color:var(--ink-secondary); background:var(--bg-app); padding:9px 11px; border-radius:8px;">
            ${provMeta.supportsAudio
              ? 'รองรับการวิเคราะห์ไฟล์เสียงโดยตรง + สั่ง AI แก้เฉพาะซีนได้ครบทุกฟีเจอร์'
              : 'ค่ายนี้รองรับการแก้เฉพาะซีน (Scoped AI Edit) และการสร้างจากสคริปต์ (ถ้าอัปโหลดเฉพาะไฟล์เสียง แนะนำ Gemini / OpenAI หรือโหมดหน้าต่าง AI)'}
          </div>

          <div style="border-top:1px solid var(--border); padding-top:12px; display:flex; flex-direction:column; gap:8px;">
            <div style="font-weight:700; font-size:13px; display:flex; align-items:center; justify-content:space-between;">
              <span>Magnific Video Generation API (Kling 3 / WAN 2.6 / Runway / LTX)</span>
              <span class="pill ${state.settings.magnific?.hasKey ? 'pill-ok' : ''}" style="height:22px; font-size:11px;">${state.settings.magnific?.hasKey ? 'เชื่อมต่อแล้ว' : 'ไม่บังคับ'}</span>
            </div>
            <div>
              <label class="field-label">MAGNIFIC_API_KEY (x-magnific-api-key)</label>
              <input id="settingsMagnificKeyInput" class="input" type="password" placeholder="${state.settings.magnific?.hasKey ? `คีย์ปัจจุบัน: ${escHtml(state.settings.magnific.maskedKey)} (เว้นว่างถ้าไม่เปลี่ยน)` : 'วาง Magnific API Key ที่นี่...'}" value="${escHtml(state.settingsDraft.magnificApiKey || '')}" />
            </div>
            <div>
              <label class="field-label">โมเดลวิดีโอเริ่มต้น</label>
              <select id="settingsMagnificModelSelect" class="select">
                ${((state.settings.magnific?.models?.length ? state.settings.magnific.models : DEFAULT_MAGNIFIC_MODELS)).map(m => `<option value="${escHtml(m.id)}" ${(state.settingsDraft.magnificModel || state.settings.magnific?.defaultModel || 'kling-v3-std') === m.id ? 'selected' : ''}>${escHtml(m.name)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">
            <button id="saveSettingsBtn" class="btn btn-primary">${icon('check', 15)} <span>บันทึกการตั้งค่า</span></button>
          </div>
        </div>
      </div>
    `;
  }

  if (state.aiWindow.open) {
    const aw = state.aiWindow;
    const isScene = aw.mode === 'scene';
    html += `
      <div class="modal-backdrop">
        <div class="modal-card" style="max-width:660px;" role="dialog" aria-modal="true">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="font-weight:700; font-size:16px; display:flex; align-items:center; gap:8px;">
              ${icon('copy', 18)}
              <span>${isScene ? 'แก้เฉพาะซีนผ่านหน้าต่าง AI (ไม่ใช้ API Key)' : 'สร้างโครงสร้างวิดีโอผ่านหน้าต่าง AI (ไม่ใช้ API Key)'}</span>
            </div>
            <button id="closeAiWindowBtn" class="btn btn-sm btn-ghost">ปิด</button>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label class="field-label" style="margin:0;">1. คัดลอกคำสั่งนี้ไปวางในหน้าต่างแชท AI (Antigravity / Gemini / ChatGPT / Claude)${isScene ? '' : ' พร้อมแนบไฟล์เสียง'}</label>
              <button id="copyAiPromptBtn" class="btn btn-sm btn-soft-orange">${icon('copy', 13)} <span>คัดลอกคำสั่ง</span></button>
            </div>
            <textarea id="aiWindowPromptArea" class="textarea" readonly style="min-height:110px; font-size:12px; background:var(--bg-app);">${escHtml(aw.prompt)}</textarea>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px;">
            <label class="field-label" style="margin:0;">2. วางผลลัพธ์ JSON ที่ AI ตอบกลับมา (วางได้ทั้งบล็อก \`\`\`json ... \`\`\`)</label>
            <textarea id="aiWindowJsonInput" class="textarea" style="min-height:150px; font-family:ui-monospace,Consolas,monospace; font-size:12px;" placeholder='วาง JSON ที่คัดลอกจากหน้าต่าง AI ที่นี่...'>${escHtml(aw.rawJson)}</textarea>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:8px;">
            <button id="cancelAiWindowBtn" class="btn">ยกเลิก</button>
            <button id="importAiWindowJsonBtn" class="btn btn-primary" ${aw.busy ? 'disabled' : ''}>
              ${icon('check', 15)} <span>${aw.busy ? 'กำลังนำเข้า...' : isScene ? 'นำเข้าแก้เฉพาะซีนนี้' : 'นำเข้าโครงสร้างวิดีโอ'}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (state.renderJob.open) {
    const r = state.renderJob;
    html += `
      <div class="modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="font-weight:700; font-size:16px; display:flex; align-items:center; gap:8px;">
              ${icon('film', 18)} <span>เรนเดอร์วิดีโอ 1080p MP4</span>
            </div>
            ${r.state !== 'running' ? `<button id="closeRenderModalBtn" class="btn btn-sm btn-ghost">ปิด</button>` : ''}
          </div>
          <div style="font-size:13px; color:var(--ink-secondary);">${escHtml(r.stepLabel || 'กำลังเตรียมระบบ...')}</div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width:${r.percent || 0}%;"></div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--ink-muted);" class="tabular">
            <span>โหมด: ${state.renderMode === 'motion' ? 'Motion 25fps' : 'Fast Static'}</span>
            <span>${r.percent || 0}%</span>
          </div>
          ${r.state === 'done' ? `
            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <a class="btn btn-primary" href="/api/episodes/${escHtml(state.episode.id)}/download">
                ${icon('download', 16)} <span>ดาวน์โหลดไฟล์ MP4</span>
              </a>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  return html;
}

function refreshLeftRailOnly() {
  const rail = document.querySelector('.left-rail');
  if (rail) {
    rail.outerHTML = renderLeftRail();
    bindLeftRailEvents();
    updateAuditBadgeDom();
  } else {
    renderApp();
  }
}

function bindLeftRailEvents() {
  document.querySelectorAll('[data-left-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.leftTab = btn.dataset.leftTab;
      refreshLeftRailOnly();
    });
  });

  document.querySelectorAll('.left-rail .scene-item').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.dataset.sceneId;
      const sc = state.episode.scenes.find(s => s.id === id);
      if (!sc) return;
      state.selectedSceneId = id;
      state.currentTime = sc.start;
      if (state.audioEl.src) state.audioEl.currentTime = sc.start;
      renderStudioOnlySceneSelection();
    });
  });

  document.getElementById('addSceneBtn')?.addEventListener('click', () => {
    const scenes = state.episode.scenes;
    const last = scenes[scenes.length - 1];
    const start = last ? last.end : 0;
    const end = Math.min(state.episode.duration || start + 10, start + 10);
    const newSc = {
      id: 'sc_' + Date.now().toString(36),
      start,
      end: end > start + 1 ? end : start + 8,
      layout: 'news_insert',
      sectionTag: 'ซีนใหม่',
      sponsor: 'NER',
      backdrop: 'skyline',
      motionPreset: 'broadcast_motion',
      transition: 'fade',
      tickerText: state.episode.title,
      data: { badge: 'สรุปข่าว', title: 'หัวข้อข่าวใหม่', summary: 'พิมพ์สรุปประเด็นที่ต้องการสื่อสาร' },
      newsInsert: { url: '', mode: 'split', credit: '', kenBurns: true },
    };
    scenes.push(newSc);
    state.selectedSceneId = newSc.id;
    scheduleAutoSave();
    renderApp();
  });

  document.querySelectorAll('.verify-fact-cb').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const fact = state.episode.numericFacts.find(f => f.id === cb.dataset.factId);
      if (fact) {
        fact.verified = e.target.checked;
        scheduleAutoSave();
        refreshLeftRailOnly();
      }
    });
  });

  document.getElementById('verifyAllFactsBtn')?.addEventListener('click', () => {
    (state.episode.numericFacts || []).forEach(f => { f.verified = true; });
    scheduleAutoSave();
    refreshLeftRailOnly();
    showToast('ยืนยันตัวเลขครบทุกรายการแล้ว พร้อมเรนเดอร์ MP4');
  });

  document.querySelectorAll('.jump-scene-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedSceneId = btn.dataset.sceneId;
      state.leftTab = 'scenes';
      refreshLeftRailOnly();
      renderStudioOnlySceneSelection();
    });
  });

  document.querySelectorAll('.play-snippet-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!state.audioEl.src) return showToast('ตอนนี้ไม่มีไฟล์เสียงสำหรับเล่น');
      const ts = Math.max(0, Number(btn.dataset.ts || 0) - 0.8);
      if (btn.dataset.sceneId) state.selectedSceneId = btn.dataset.sceneId;
      clearTimeout(state.snippetTimer);
      state.audioEl.currentTime = ts;
      state.audioEl.play().catch(() => {});
      state.snippetTimer = setTimeout(() => {
        state.audioEl.pause();
      }, 3600);
    });
  });

  document.getElementById('toggleSubsGlobal')?.addEventListener('change', (e) => {
    state.episode.subtitlesEnabled = e.target.checked;
    scheduleAutoSave();
    updatePreviewIframe(false);
  });

  document.getElementById('addSubBtn')?.addEventListener('click', () => {
    const subs = state.episode.subtitles;
    const last = subs[subs.length - 1];
    const start = last ? last.end + 0.2 : 0;
    subs.push({ id: 'sub_' + Date.now().toString(36), start: +start.toFixed(1), end: +(start + 4).toFixed(1), text: 'ข้อความซับไตเติลใหม่' });
    scheduleAutoSave();
    refreshLeftRailOnly();
  });

  document.querySelectorAll('.sub-start-inp').forEach(inp => {
    inp.addEventListener('change', (e) => {
      const idx = Number(inp.dataset.subIdx);
      state.episode.subtitles[idx].start = Number(e.target.value) || 0;
      scheduleAutoSave();
    });
  });
  document.querySelectorAll('.sub-end-inp').forEach(inp => {
    inp.addEventListener('change', (e) => {
      const idx = Number(inp.dataset.subIdx);
      state.episode.subtitles[idx].end = Number(e.target.value) || 0;
      scheduleAutoSave();
    });
  });
  document.querySelectorAll('.sub-text-inp').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const idx = Number(inp.dataset.subIdx);
      state.episode.subtitles[idx].text = e.target.value;
      scheduleAutoSave();
      updatePreviewIframe(false);
    });
  });
  document.querySelectorAll('.del-sub-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.episode.subtitles.splice(Number(btn.dataset.subIdx), 1);
      scheduleAutoSave();
      refreshLeftRailOnly();
    });
  });
}
function setDeep(obj, dotPath, value) {
  const parts = dotPath.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

function bindInspectorEvents() {
  const sc = getSelectedScene();
  if (!sc) return;

  document.getElementById('scopedAiInput')?.addEventListener('input', (e) => {
    state.aiPrompt = e.target.value;
  });

  document.querySelectorAll('.ai-chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.aiPrompt = btn.dataset.prompt;
      const inp = document.getElementById('scopedAiInput');
      if (inp) inp.value = state.aiPrompt;
    });
  });

  document.getElementById('undoSceneBtn')?.addEventListener('click', () => {
    const prev = state.sceneUndoMap[sc.id];
    if (!prev) return;
    const idx = state.episode.scenes.findIndex(s => s.id === sc.id);
    if (idx !== -1) {
      state.episode.scenes[idx] = prev;
      delete state.sceneUndoMap[sc.id];
      scheduleAutoSave();
      renderApp();
      showToast('ย้อนกลับซีนก่อนหน้าแล้ว');
    }
  });

  document.getElementById('runScopedAiBtn')?.addEventListener('click', async () => {
    if (!state.aiPrompt.trim()) return showToast('กรุณาพิมพ์คำสั่งให้ AI แก้ไขซีนนี้');
    state.aiEditing = true;
    renderInspectorDom();
    try {
      state.sceneUndoMap[sc.id] = structuredClone(sc);
      const res = await api(`/api/episodes/${state.episode.id}/scenes/${sc.id}/ai-edit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instruction: state.aiPrompt }),
      });
      state.episode = res.episode;
      state.aiPrompt = '';
      state.aiEditing = false;
      renderApp();
      showToast(res.summary || 'AI ปรับปรุงซีนนี้เรียบร้อย');
    } catch (err) {
      state.aiEditing = false;
      renderInspectorDom();
      showToast(`เกิดข้อผิดพลาด: ${err.message}`);
    }
  });

  document.getElementById('openScopedAiWindowBtn')?.addEventListener('click', async () => {
    try {
      const res = await api(`/api/episodes/${state.episode.id}/scenes/${sc.id}/ai-window-prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instruction: state.aiPrompt }),
      });
      state.aiWindow = {
        open: true,
        mode: 'scene',
        episodeId: state.episode.id,
        sceneId: sc.id,
        prompt: res.prompt,
        rawJson: '',
        busy: false,
      };
      renderApp();
    } catch (err) {
      showToast(`สร้างคำสั่งไม่สำเร็จ: ${err.message}`);
    }
  });

  document.querySelectorAll('.layout-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      sc.layout = btn.dataset.layoutId;
      scheduleAutoSave();
      renderInspectorDom();
      updatePreviewIframe(true);
    });
  });

  document.getElementById('scMoodSelect')?.addEventListener('change', (e) => {
    sc.mood = e.target.value;
    scheduleAutoSave();
    updatePreviewIframe(true);
  });

  document.getElementById('applyMoodAllBtn')?.addEventListener('click', () => {
    const moodVal = sc.mood || 'auto';
    state.episode.mood = moodVal;
    (state.episode.scenes || []).forEach(s => { s.mood = moodVal; });
    scheduleAutoSave();
    updatePreviewIframe(true);
    showToast('ใช้มูท/โทนนี้กับทุกซีนในตอนแล้ว');
  });

  document.getElementById('scArtStyleSelect')?.addEventListener('change', (e) => {
    sc.artStyle = e.target.value;
    scheduleAutoSave();
  });

  document.getElementById('visualHintInput')?.addEventListener('input', (e) => {
    state.visualHint = e.target.value;
  });

  document.getElementById('copyVisualPromptBtn')?.addEventListener('click', async () => {
    try {
      const res = await api(`/api/episodes/${state.episode.id}/scenes/${sc.id}/visual-prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood: sc.mood || state.episode.mood || 'auto',
          artStyle: sc.artStyle || 'cinematic_editorial',
          customHint: state.visualHint,
        }),
      });
      await navigator.clipboard.writeText(res.prompt || '');
      showToast('คัดลอก Prompt เจนภาพเล่าเรื่องแล้ว — นำไปวางใน Gemini / Midjourney / Kling ได้เลย');
    } catch (err) {
      showToast(`สร้าง Prompt ไม่สำเร็จ: ${err.message}`);
    }
  });

  document.getElementById('magModelSelect')?.addEventListener('change', (e) => {
    state.videoModelId = e.target.value;
  });

  document.getElementById('magDurSelect')?.addEventListener('change', (e) => {
    state.videoDuration = Number(e.target.value) || 5;
  });

  document.getElementById('clearSceneVideoBtn')?.addEventListener('click', () => {
    delete sc.videoClip;
    scheduleAutoSave();
    renderInspectorDom();
    updatePreviewIframe(true);
    showToast('ลบคลิปวิดีโอออกจากซีนแล้ว');
  });

  document.getElementById('sceneVideoFileInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('video', file);
    try {
      const res = await api(`/api/episodes/${state.episode.id}/scenes/${sc.id}/video-upload`, {
        method: 'POST',
        body: fd,
      });
      state.episode = res.episode;
      renderApp();
      showToast('แนบคลิปวิดีโอ .mp4 เข้าซีนแล้ว (เล่นพรีวิวสดได้เลย)');
    } catch (err) {
      showToast(`อัปโหลดวิดีโอไม่สำเร็จ: ${err.message}`);
    }
  });

  document.getElementById('genMagnificVideoBtn')?.addEventListener('click', async () => {
    const epId = state.episode.id;
    const scId = sc.id;
    state.videoJobStatus = { state: 'submitting', stepLabel: 'กำลังส่งคำสั่งไปยัง Magnific API...' };
    renderInspectorDom();
    try {
      const startRes = await api(`/api/episodes/${epId}/scenes/${scId}/generate-video`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelId: state.videoModelId || state.settings.magnific?.defaultModel || 'kling-v3-std',
          duration: state.videoDuration || 5,
          customHint: state.visualHint,
          useStartImage: Boolean(sc.newsInsert?.url),
        }),
      });
      state.videoJobStatus = { state: 'polling', stepLabel: `เริ่มเจนวิดีโอแล้ว (${startRes.modelId}) กำลังรอผลลัพธ์...` };
      renderInspectorDom();

      clearInterval(state.videoPollTimer);
      state.videoPollTimer = setInterval(async () => {
        try {
          const stRes = await api(`/api/episodes/${epId}/scenes/${scId}/video-status`);
          state.videoJobStatus = stRes.status;
          if (stRes.status.state === 'done') {
            clearInterval(state.videoPollTimer);
            const epRes = await api(`/api/episodes/${epId}`);
            state.episode = epRes.episode;
            renderApp();
            showToast(stRes.status.stepLabel || 'เจนวิดีโอสำเร็จแล้ว!');
          } else if (stRes.status.state === 'error') {
            clearInterval(state.videoPollTimer);
            renderInspectorDom();
            showToast(stRes.status.error || 'เจนวิดีโอไม่สำเร็จ');
          } else {
            renderInspectorDom();
          }
        } catch {
          clearInterval(state.videoPollTimer);
        }
      }, 4000);
    } catch (err) {
      state.videoJobStatus = null;
      renderInspectorDom();
      showToast(err.message);
    }
  });

  document.getElementById('genStoryVisualBtn')?.addEventListener('click', async () => {
    state.visualGenerating = true;
    renderInspectorDom();
    try {
      const res = await api(`/api/episodes/${state.episode.id}/scenes/${sc.id}/generate-visual`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood: sc.mood || state.episode.mood || 'auto',
          artStyle: sc.artStyle || 'cinematic_editorial',
          customHint: state.visualHint,
          switchToStory: true,
        }),
      });
      state.episode = res.episode;
      state.visualGenerating = false;
      state.visualHint = '';
      renderApp();
      showToast('เจนภาพเล่าเรื่องเข้าซีนเรียบร้อย');
    } catch (err) {
      state.visualGenerating = false;
      renderInspectorDom();
      showToast(err.message);
    }
  });

  document.getElementById('scMotionSelect')?.addEventListener('change', (e) => {
    sc.motionPreset = e.target.value;
    scheduleAutoSave();
    updatePreviewIframe(true);
  });

  document.getElementById('scTransitionSelect')?.addEventListener('change', (e) => {
    sc.transition = e.target.value;
    scheduleAutoSave();
  });

  document.getElementById('scSponsorSelect')?.addEventListener('change', (e) => {
    sc.sponsor = e.target.value;
    scheduleAutoSave();
    updatePreviewIframe(false);
  });

  document.getElementById('scBackdropSelect')?.addEventListener('change', (e) => {
    sc.backdrop = e.target.value;
    scheduleAutoSave();
    updatePreviewIframe(false);
  });

  // News Insert
  document.getElementById('newsImageInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    if (sc.layout !== 'news_insert') fd.append('switchLayout', 'true');
    try {
      const res = await api(`/api/episodes/${state.episode.id}/scenes/${sc.id}/image`, {
        method: 'POST',
        body: fd,
      });
      state.episode = res.episode;
      renderApp();
      showToast('แทรกรูปข่าวเข้าซีนเรียบร้อย');
    } catch (err) {
      showToast(`อัปโหลดรูปไม่สำเร็จ: ${err.message}`);
    }
  });

  document.getElementById('clearNewsImgBtn')?.addEventListener('click', () => {
    if (sc.newsInsert) sc.newsInsert.url = '';
    scheduleAutoSave();
    renderInspectorDom();
    updatePreviewIframe(true);
  });

  document.querySelectorAll('.ni-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sc.newsInsert = sc.newsInsert || { url: '', mode: 'split', credit: '', kenBurns: true };
      sc.newsInsert.mode = btn.dataset.niMode;
      scheduleAutoSave();
      renderInspectorDom();
      updatePreviewIframe(true);
    });
  });

  document.getElementById('niCreditInput')?.addEventListener('input', (e) => {
    sc.newsInsert = sc.newsInsert || { url: '', mode: 'split', credit: '', kenBurns: true };
    sc.newsInsert.credit = e.target.value;
    scheduleAutoSave();
    updatePreviewIframe(false);
  });

  document.getElementById('niKenBurnsCb')?.addEventListener('change', (e) => {
    sc.newsInsert = sc.newsInsert || { url: '', mode: 'split', credit: '', kenBurns: true };
    sc.newsInsert.kenBurns = e.target.checked;
    scheduleAutoSave();
  });

  // Timing & Common fields
  document.getElementById('scStartInput')?.addEventListener('change', (e) => {
    sc.start = Math.max(0, Number(e.target.value) || 0);
    scheduleAutoSave();
    renderApp();
  });
  document.getElementById('scEndInput')?.addEventListener('change', (e) => {
    sc.end = Math.max(sc.start + 1, Number(e.target.value) || sc.start + 5);
    scheduleAutoSave();
    renderApp();
  });
  document.getElementById('scTagInput')?.addEventListener('input', (e) => {
    sc.sectionTag = e.target.value;
    scheduleAutoSave();
    updatePreviewIframe(false);
  });
  document.getElementById('scTickerInput')?.addEventListener('input', (e) => {
    sc.tickerText = e.target.value;
    scheduleAutoSave();
    updatePreviewIframe(false);
  });

  // Layout specific inputs
  document.querySelectorAll('.sc-data-inp').forEach(inp => {
    inp.addEventListener('input', (e) => {
      sc.data = sc.data || {};
      setDeep(sc.data, inp.dataset.path, e.target.value);
      scheduleAutoSave();
      updatePreviewIframe(false);
    });
  });

  document.querySelectorAll('.sc-bar-inp').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const idx = Number(inp.dataset.barIdx);
      const key = inp.dataset.barKey;
      if (sc.data?.bars?.[idx]) {
        sc.data.bars[idx][key] = key === 'value' ? Number(e.target.value) || 0 : e.target.value;
        scheduleAutoSave();
        updatePreviewIframe(false);
      }
    });
  });

  document.querySelectorAll('.sc-stock-inp').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const idx = Number(inp.dataset.stIdx);
      const key = inp.dataset.stKey;
      if (sc.data?.stocks?.[idx]) {
        sc.data.stocks[idx][key] = e.target.value;
        scheduleAutoSave();
        updatePreviewIframe(false);
      }
    });
  });

  document.getElementById('addStockBtn')?.addEventListener('click', () => {
    sc.data = sc.data || {};
    sc.data.stocks = sc.data.stocks || [];
    if (sc.data.stocks.length < 8) {
      sc.data.stocks.push({ symbol: 'PTT', desc: 'ปันผลสม่ำเสมอ', tone: 'gold' });
      scheduleAutoSave();
      renderInspectorDom();
      updatePreviewIframe(true);
    }
  });

  document.querySelectorAll('.del-stock-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stIdx);
      sc.data?.stocks?.splice(idx, 1);
      scheduleAutoSave();
      renderInspectorDom();
      updatePreviewIframe(true);
    });
  });

  document.querySelectorAll('.sc-nim-inp').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const idx = Number(inp.dataset.mIdx);
      const key = inp.dataset.mKey;
      if (sc.data?.metrics?.[idx]) {
        sc.data.metrics[idx][key] = e.target.value;
        scheduleAutoSave();
        updatePreviewIframe(false);
      }
    });
  });

  document.querySelectorAll('.sc-card3-inp').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const idx = Number(inp.dataset.cIdx);
      const key = inp.dataset.cKey;
      if (sc.data?.cards?.[idx]) {
        sc.data.cards[idx][key] = e.target.value;
        scheduleAutoSave();
        updatePreviewIframe(false);
      }
    });
  });

  document.querySelectorAll('.sc-earn-inp').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const idx = Number(inp.dataset.eIdx);
      const key = inp.dataset.eKey;
      if (sc.data?.metrics?.[idx]) {
        sc.data.metrics[idx][key] = e.target.value;
        scheduleAutoSave();
        updatePreviewIframe(false);
      }
    });
  });

  document.querySelectorAll('.sc-cf-inp').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const idx = Number(inp.dataset.cfIdx);
      const key = inp.dataset.cfKey;
      if (sc.data?.cards?.[idx]) {
        sc.data.cards[idx][key] = e.target.value;
        scheduleAutoSave();
        updatePreviewIframe(false);
      }
    });
  });
}

function bindGlobalEvents() {
  // Modals
  document.getElementById('openSettingsBtn')?.addEventListener('click', () => {
    state.settingsDraft = {
      provider: state.settings.provider || 'gemini',
      model: state.settings.model || 'gemini-3.8-flash',
      customModel: state.settings.model || '',
      baseUrl: state.settings.baseUrl || '',
      apiKey: '',
      magnificApiKey: '',
      magnificModel: state.settings.magnific?.defaultModel || 'kling-v3-std',
    };
    state.showSettings = true;
    renderApp();
  });
  document.getElementById('closeSettingsBtn')?.addEventListener('click', () => {
    state.showSettings = false;
    renderApp();
  });
  document.getElementById('settingsProviderSelect')?.addEventListener('change', (e) => {
    const newProvId = e.target.value;
    const pMeta = (state.settings.providers || []).find(p => p.id === newProvId);
    state.settingsDraft.provider = newProvId;
    state.settingsDraft.model = pMeta?.defaultModel || '';
    state.settingsDraft.customModel = pMeta?.defaultModel || '';
    state.settingsDraft.baseUrl = pMeta?.defaultBaseUrl || '';
    state.settingsDraft.apiKey = '';
    renderApp();
  });
  document.getElementById('settingsModelSelect')?.addEventListener('change', (e) => {
    if (e.target.value === '__custom__') {
      state.settingsDraft.model = '__custom__';
      renderApp();
    } else {
      state.settingsDraft.model = e.target.value;
      state.settingsDraft.customModel = e.target.value;
    }
  });
  document.getElementById('settingsCustomModelInput')?.addEventListener('input', (e) => {
    state.settingsDraft.customModel = e.target.value;
  });
  document.getElementById('settingsBaseUrlInput')?.addEventListener('input', (e) => {
    state.settingsDraft.baseUrl = e.target.value;
  });
  document.getElementById('settingsKeyInput')?.addEventListener('input', (e) => {
    state.settingsDraft.apiKey = e.target.value;
  });
  document.getElementById('settingsMagnificKeyInput')?.addEventListener('input', (e) => {
    state.settingsDraft.magnificApiKey = e.target.value;
  });
  document.getElementById('settingsMagnificModelSelect')?.addEventListener('change', (e) => {
    state.settingsDraft.magnificModel = e.target.value;
  });
  document.getElementById('saveSettingsBtn')?.addEventListener('click', async () => {
    const provider = state.settingsDraft.provider || 'gemini';
    const rawModel = state.settingsDraft.model === '__custom__'
      ? (state.settingsDraft.customModel || '').trim()
      : (state.settingsDraft.model || '').trim();
    const apiKey = state.settingsDraft.apiKey || '';
    const baseUrl = state.settingsDraft.baseUrl || '';
    const magnificApiKey = state.settingsDraft.magnificApiKey || '';
    const magnificModel = state.settingsDraft.magnificModel || 'kling-v3-std';
    try {
      const res = await api('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, apiKey, model: rawModel, baseUrl, magnificApiKey, magnificModel }),
      });
      state.settings = res;
      state.videoModelId = res.magnific?.defaultModel || 'kling-v3-std';
      state.showSettings = false;
      renderApp();
      showToast(`บันทึกการตั้งค่า ${res.provider.toUpperCase()} (${res.model}) แล้ว`);
    } catch (err) {
      showToast(`บันทึกไม่สำเร็จ: ${err.message}`);
    }
  });

  document.getElementById('closeAiWindowBtn')?.addEventListener('click', () => {
    state.aiWindow.open = false;
    renderApp();
  });
  document.getElementById('cancelAiWindowBtn')?.addEventListener('click', () => {
    state.aiWindow.open = false;
    renderApp();
  });
  document.getElementById('copyAiPromptBtn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(state.aiWindow.prompt || '');
      showToast('คัดลอกคำสั่ง AI แล้ว — นำไปวางในหน้าต่างแชท AI ได้เลย');
    } catch {
      const ta = document.getElementById('aiWindowPromptArea');
      if (ta) { ta.select(); document.execCommand('copy'); }
      showToast('คัดลอกคำสั่ง AI แล้ว');
    }
  });
  document.getElementById('aiWindowJsonInput')?.addEventListener('input', (e) => {
    state.aiWindow.rawJson = e.target.value;
  });
  document.getElementById('importAiWindowJsonBtn')?.addEventListener('click', async () => {
    const aw = state.aiWindow;
    if (!aw.rawJson.trim()) return showToast('กรุณาวาง JSON ที่ได้จากหน้าต่าง AI');
    aw.busy = true;
    renderApp();
    try {
      if (aw.mode === 'scene') {
        const curSc = state.episode.scenes.find(s => s.id === aw.sceneId);
        if (curSc) state.sceneUndoMap[aw.sceneId] = structuredClone(curSc);
        const res = await api(`/api/episodes/${aw.episodeId}/scenes/${aw.sceneId}/import-json`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rawJson: aw.rawJson }),
        });
        state.episode = res.episode;
        state.aiPrompt = '';
        state.aiWindow.open = false;
        state.aiWindow.busy = false;
        renderApp();
        showToast(res.summary || 'นำเข้าการแก้ไขเฉพาะซีนนี้เรียบร้อย');
      } else {
        const res = await api(`/api/episodes/${aw.episodeId}/import-json`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rawJson: aw.rawJson, sourceScript: state.uploadScript }),
        });
        state.aiWindow.open = false;
        state.aiWindow.busy = false;
        state.uploadFile = null;
        loadEpisodeIntoStudio(res.episode);
        showToast('นำเข้าโครงสร้างวิดีโอจากหน้าต่าง AI เรียบร้อย');
      }
    } catch (err) {
      aw.busy = false;
      renderApp();
      showToast(`นำเข้า JSON ไม่สำเร็จ: ${err.message}`);
    }
  });

  document.getElementById('closeRenderModalBtn')?.addEventListener('click', () => {
    state.renderJob.open = false;
    renderApp();
  });

  document.getElementById('openAiLabBtn')?.addEventListener('click', async () => {
    state.view = 'ailab';
    renderApp();
    await loadAiLabItems();
  });

  document.getElementById('openTemplatesBtn')?.addEventListener('click', () => {
    state.selectedTemplateId = state.episode?.templateId || state.uploadTemplateId || state.templates[0]?.id || 'khao-ded-weekend';
    state.tplDraft = null;
    state.view = 'templates';
    renderApp();
  });

  if (state.view === 'ailab') {
    bindAiLabEvents();
    return;
  }

  if (state.view === 'templates') {
    bindTemplateStudioEvents();
    return;
  }

  if (state.view === 'starter') {
    const dz = document.getElementById('audioDropzone');
    const fi = document.getElementById('audioFileInput');
    fi?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) {
        state.uploadFile = f;
        if (!state.uploadTitle) state.uploadTitle = f.name.replace(/\.[^.]+$/, '');
        renderApp();
      }
    });
    dz?.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('drag-over'); });
    dz?.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
    dz?.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('drag-over');
      const f = e.dataTransfer.files?.[0];
      if (f) {
        state.uploadFile = f;
        if (!state.uploadTitle) state.uploadTitle = f.name.replace(/\.[^.]+$/, '');
        renderApp();
      }
    });

    document.getElementById('starterTitleInput')?.addEventListener('input', (e) => { state.uploadTitle = e.target.value; });
    document.getElementById('starterTemplateSelect')?.addEventListener('change', (e) => { state.uploadTemplateId = e.target.value; });
    document.getElementById('starterScriptInput')?.addEventListener('input', (e) => {
      state.uploadScript = e.target.value;
      const aiWinBtn = document.getElementById('openAiWindowStarterBtn');
      if (aiWinBtn) aiWinBtn.disabled = (!state.uploadFile && !state.uploadScript.trim()) || state.analyzing;
    });

    document.getElementById('openAiWindowStarterBtn')?.addEventListener('click', async () => {
      if (!state.uploadFile && !state.uploadScript.trim()) {
        return showToast('กรุณาอัปโหลดไฟล์เสียงหรือวางเนื้อข่าวก่อน');
      }
      state.analyzing = true;
      state.analyzeStepText = 'กำลังเตรียมคำสั่งสำหรับหน้าต่าง AI...';
      renderApp();
      try {
        const fd = new FormData();
        if (state.uploadFile) {
          fd.append('audio', state.uploadFile);
        } else {
          fd.append('allowNoAudio', 'true');
        }
        fd.append('title', state.uploadTitle || 'ตอนใหม่ - หุ้นร้อน INSIDE');
        fd.append('templateId', state.uploadTemplateId);
        fd.append('sourceScript', state.uploadScript);
        const created = await api('/api/episodes', { method: 'POST', body: fd });
        const pr = await api(`/api/episodes/${created.episode.id}/ai-window-prompt`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sourceScript: state.uploadScript }),
        });
        state.analyzing = false;
        state.aiWindow = {
          open: true,
          mode: 'episode',
          episodeId: created.episode.id,
          sceneId: null,
          prompt: pr.prompt,
          rawJson: '',
          busy: false,
        };
        renderApp();
      } catch (err) {
        state.analyzing = false;
        renderApp();
        showToast(`เตรียมคำสั่งไม่สำเร็จ: ${err.message}`);
      }
    });

    document.getElementById('openDemoBtn')?.addEventListener('click', async () => {
      try {
        const res = await api('/api/episodes/demo', { method: 'POST' });
        loadEpisodeIntoStudio(res.episode);
        showToast('เปิดตอนตัวอย่าง "ส่องเงินเฟ้อเดือน พ.ย. 69" แล้ว');
      } catch (err) {
        showToast(`เปิดตอนตัวอย่างไม่สำเร็จ: ${err.message}`);
      }
    });

    document.getElementById('createAnalyzeBtn')?.addEventListener('click', async () => {
      if (!state.uploadFile) return;
      state.analyzing = true;
      state.analyzeStepText = 'กำลังอัปโหลดไฟล์เสียง...';
      renderApp();
      try {
        const fd = new FormData();
        fd.append('audio', state.uploadFile);
        fd.append('title', state.uploadTitle || 'ตอนใหม่ - หุ้นร้อน INSIDE');
        fd.append('templateId', state.uploadTemplateId);
        fd.append('sourceScript', state.uploadScript);
        const created = await api('/api/episodes', { method: 'POST', body: fd });

        state.analyzeStepText = 'AI กำลังถอดเสียง แบ่งซีน และดึงตัวเลข 100%...';
        renderApp();

        const analyzed = await api(`/api/episodes/${created.episode.id}/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sourceScript: state.uploadScript }),
        });
        state.analyzing = false;
        state.uploadFile = null;
        loadEpisodeIntoStudio(analyzed.episode);
        showToast('AI สร้างโครงสร้างซีน ตัวเลข และซับไตเติลเรียบร้อย');
      } catch (err) {
        state.analyzing = false;
        renderApp();
        showToast(`วิเคราะห์เสียงไม่สำเร็จ: ${err.message}`);
      }
    });

    document.querySelectorAll('.open-ep-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const res = await api(`/api/episodes/${btn.dataset.epId}`);
        loadEpisodeIntoStudio(res.episode);
      });
    });

    document.querySelectorAll('.del-ep-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        await api(`/api/episodes/${btn.dataset.epId}`, { method: 'DELETE' });
        const listRes = await api('/api/episodes');
        state.episodesList = listRes.episodes;
        renderApp();
        showToast('ลบ Episode เรียบร้อย');
      });
    });
    return;
  }

  // STUDIO VIEW EVENTS
  document.getElementById('backToStarterBtn')?.addEventListener('click', async () => {
    state.audioEl.pause();
    state.view = 'starter';
    const listRes = await api('/api/episodes');
    state.episodesList = listRes.episodes;
    renderApp();
  });

  document.getElementById('epTitleInput')?.addEventListener('input', (e) => {
    state.episode.title = e.target.value;
    scheduleAutoSave();
    updatePreviewIframe(false);
  });

  document.getElementById('studioTemplateSelect')?.addEventListener('change', (e) => {
    state.episode.templateId = e.target.value;
    scheduleAutoSave();
    renderInspectorDom();
    updatePreviewIframe(true);
    showToast('เปลี่ยนเทมเพลตรายการเรียบร้อย');
  });

  document.getElementById('renderModeSelect')?.addEventListener('change', (e) => {
    state.renderMode = e.target.value;
    updatePreviewIframe(true);
  });

  document.getElementById('auditGatePill')?.addEventListener('click', () => {
    state.leftTab = 'audit';
    renderApp();
  });

  document.getElementById('renderMainBtn')?.addEventListener('click', async () => {
    const { unlocked, total, verified } = getAuditSummary(state.episode);
    if (!unlocked) {
      state.leftTab = 'audit';
      renderApp();
      showToast(`กรุณายืนยันตัวเลขให้ครบก่อนเรนเดอร์ (${verified}/${total})`);
      return;
    }

    try {
      // Flush latest edits first
      await api(`/api/episodes/${state.episode.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.episode),
      });

      state.renderJob = { open: true, state: 'running', percent: 3, stepLabel: 'กำลังเริ่มกระบวนการเรนเดอร์ 1080p...' };
      renderApp();

      await api(`/api/episodes/${state.episode.id}/render`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ renderMode: state.renderMode }),
      });

      clearInterval(state.renderPollTimer);
      state.renderPollTimer = setInterval(async () => {
        try {
          const st = await api(`/api/episodes/${state.episode.id}/render-status`);
          state.renderJob = { open: true, ...st.status };
          if (st.status.state === 'done' || st.status.state === 'error') {
            clearInterval(state.renderPollTimer);
            if (st.status.state === 'done') {
              state.episode.hasOutput = true;
            }
          }
          renderApp();
        } catch {
          clearInterval(state.renderPollTimer);
        }
      }, 900);
    } catch (err) {
      if (err.data?.code === 'NUMBER_AUDIT_REQUIRED') {
        state.leftTab = 'audit';
        state.renderJob.open = false;
        renderApp();
      }
      showToast(err.message);
    }
  });

  bindLeftRailEvents();

  // Timeline scene selection
  document.querySelectorAll('.tl-seg').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.dataset.sceneId;
      const sc = state.episode.scenes.find(s => s.id === id);
      if (!sc) return;
      state.selectedSceneId = id;
      state.currentTime = sc.start;
      if (state.audioEl.src) state.audioEl.currentTime = sc.start;
      renderStudioOnlySceneSelection();
    });
  });

  document.getElementById('dupSceneBtn')?.addEventListener('click', () => {
    const sc = getSelectedScene();
    if (!sc) return;
    const idx = state.episode.scenes.findIndex(s => s.id === sc.id);
    const copy = structuredClone(sc);
    copy.id = 'sc_' + Date.now().toString(36);
    copy.start = sc.end;
    copy.end = sc.end + Math.max(4, sc.end - sc.start);
    state.episode.scenes.splice(idx + 1, 0, copy);
    state.selectedSceneId = copy.id;
    scheduleAutoSave();
    renderApp();
  });

  document.getElementById('delSceneBtn')?.addEventListener('click', () => {
    if (state.episode.scenes.length <= 1) return;
    const idx = state.episode.scenes.findIndex(s => s.id === state.selectedSceneId);
    if (idx !== -1) {
      state.episode.scenes.splice(idx, 1);
      state.selectedSceneId = state.episode.scenes[Math.max(0, idx - 1)].id;
      scheduleAutoSave();
      renderApp();
    }
  });

  // Transport controls & waveform seek
  document.getElementById('playPauseBtn')?.addEventListener('click', () => {
    if (!state.audioEl.src) return showToast('ไม่มีไฟล์เสียงใน Episode นี้');
    if (state.isPlaying) {
      state.audioEl.pause();
    } else {
      state.audioEl.play().catch(() => {});
    }
  });

  document.getElementById('replayMotionBtn')?.addEventListener('click', () => {
    const frame = document.getElementById('previewIframe');
    if (frame?.contentWindow?.__replayMotion) {
      frame.contentWindow.__replayMotion();
    } else {
      updatePreviewIframe(true);
    }
  });

  document.getElementById('prevSceneBtn')?.addEventListener('click', () => {
    const idx = state.episode.scenes.findIndex(s => s.id === state.selectedSceneId);
    if (idx > 0) {
      const prev = state.episode.scenes[idx - 1];
      state.selectedSceneId = prev.id;
      state.currentTime = prev.start;
      if (state.audioEl.src) state.audioEl.currentTime = prev.start;
      renderStudioOnlySceneSelection();
    }
  });

  document.getElementById('nextSceneBtn')?.addEventListener('click', () => {
    const idx = state.episode.scenes.findIndex(s => s.id === state.selectedSceneId);
    if (idx < state.episode.scenes.length - 1) {
      const next = state.episode.scenes[idx + 1];
      state.selectedSceneId = next.id;
      state.currentTime = next.start;
      if (state.audioEl.src) state.audioEl.currentTime = next.start;
      renderStudioOnlySceneSelection();
    }
  });

  document.getElementById('introOutroCb')?.addEventListener('change', (e) => {
    state.episode.useShowIntroOutro = e.target.checked;
    scheduleAutoSave();
  });

  document.getElementById('waveformWrap')?.addEventListener('click', (e) => {
    const wrap = e.currentTarget;
    const rect = wrap.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const sec = ratio * (state.episode.duration || 60);
    state.currentTime = sec;
    if (state.audioEl.src) state.audioEl.currentTime = sec;
    const match = state.episode.scenes.find(s => sec >= s.start && sec <= s.end);
    if (match && match.id !== state.selectedSceneId) {
      state.selectedSceneId = match.id;
      renderStudioOnlySceneSelection();
    } else {
      const ph = document.getElementById('playheadLine');
      if (ph) ph.style.left = `${ratio * 100}%`;
    }
  });

  bindInspectorEvents();
}

function bindTemplateStudioEvents() {
  const tpl = state.tplDraft;
  if (!tpl) return;

  document.getElementById('tplBackBtn')?.addEventListener('click', () => {
    state.view = state.episode ? 'studio' : 'starter';
    renderApp();
  });

  document.querySelectorAll('[data-tpl-select]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedTemplateId = btn.dataset.tplSelect;
      state.tplDraft = null;
      renderApp();
    });
  });

  document.getElementById('tplNewBtn')?.addEventListener('click', async () => {
    const newTpl = {
      id: 'show_' + Date.now().toString(36),
      name: 'รายการใหม่ (16:9)',
      shortName: 'รายการใหม่',
      brandBadge: 'รายการใหม่',
      brandSub: 'LIVE',
      website: 'hooninside.com',
      sponsors: [
        { id: 'NER', name: 'NER', url: '/assets/sponsors/logo_ner.png' },
        { id: 'GUNKUL', name: 'GUNKUL', url: '/assets/sponsors/logo_gunkul.png' },
        { id: 'PT', name: 'PT', url: '/assets/sponsors/logo_pt.png' },
      ],
      theme: { primary: '#10B981', secondary: '#FACC15', bgBase: '#0A1622', bgGlow: '#132C40' },
      layoutConfig: {
        brandPosition: 'top-left',
        sponsorPosition: 'bottom-right',
        sponsorSize: 'md',
        sponsorLabel: 'สนับสนุนโดย',
        lowerThirdStyle: 'minimal',
        showWebsiteBadge: true,
      },
    };
    try {
      const res = await api('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTpl),
      });
      state.templates = res.templates;
      state.selectedTemplateId = res.template.id;
      state.tplDraft = structuredClone(res.template);
      renderApp();
      showToast('สร้างเทมเพลตรายการใหม่แล้ว');
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('tplSaveBtn')?.addEventListener('click', async () => {
    try {
      const res = await api(`/api/templates/${tpl.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tpl),
      });
      state.templates = res.templates;
      state.tplDraft = structuredClone(res.template);
      renderApp();
      showToast(`บันทึกเทมเพลต "${res.template.name}" เรียบร้อย`);
    } catch (err) {
      showToast(`บันทึกไม่สำเร็จ: ${err.message}`);
    }
  });

  document.getElementById('tplDeleteBtn')?.addEventListener('click', async () => {
    try {
      const res = await api(`/api/templates/${tpl.id}`, { method: 'DELETE' });
      state.templates = res.templates;
      state.selectedTemplateId = state.templates[0]?.id;
      state.tplDraft = null;
      renderApp();
      showToast('ลบเทมเพลตเรียบร้อย');
    } catch (err) {
      showToast(err.message);
    }
  });

  const liveRefresh = () => updateTemplatePreviewIframe();
  document.getElementById('tplNameInp')?.addEventListener('input', (e) => { tpl.name = e.target.value; tpl.shortName = e.target.value.replace(/\s*\(.*?\)\s*/g, '').trim() || e.target.value; liveRefresh(); });
  document.getElementById('tplBadgeInp')?.addEventListener('input', (e) => { tpl.brandBadge = e.target.value; liveRefresh(); });
  document.getElementById('tplSubInp')?.addEventListener('input', (e) => { tpl.brandSub = e.target.value; liveRefresh(); });
  document.getElementById('tplSiteInp')?.addEventListener('input', (e) => { tpl.website = e.target.value; liveRefresh(); });

  const bindColor = (id, key) => {
    document.getElementById(id)?.addEventListener('input', (e) => {
      tpl.theme = tpl.theme || {};
      tpl.theme[key] = e.target.value;
      const span = e.target.parentElement?.querySelector('.color-hex');
      if (span) span.textContent = e.target.value;
      liveRefresh();
    });
  };
  bindColor('tplColPrimary', 'primary');
  bindColor('tplColSecondary', 'secondary');
  bindColor('tplColBg', 'bgBase');
  bindColor('tplColGlow', 'bgGlow');

  const bindLc = (id, key, prop = 'value') => {
    document.getElementById(id)?.addEventListener('change', (e) => {
      tpl.layoutConfig = tpl.layoutConfig || {};
      tpl.layoutConfig[key] = e.target[prop];
      liveRefresh();
    });
  };
  bindLc('tplSpPosSel', 'sponsorPosition');
  bindLc('tplSpSizeSel', 'sponsorSize');
  bindLc('tplBrandPosSel', 'brandPosition');
  bindLc('tplLtStyleSel', 'lowerThirdStyle');
  bindLc('tplShowSiteCb', 'showWebsiteBadge', 'checked');
  document.getElementById('tplSpLabelInp')?.addEventListener('input', (e) => {
    tpl.layoutConfig = tpl.layoutConfig || {};
    tpl.layoutConfig.sponsorLabel = e.target.value;
    liveRefresh();
  });

  document.querySelectorAll('.tpl-del-sp-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      tpl.sponsors.splice(Number(btn.dataset.spIdx), 1);
      renderApp();
    });
  });

  document.getElementById('newSponsorLogoFile')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const name = document.getElementById('newSponsorNameInp')?.value?.trim() || file.name.replace(/\.[^.]+$/, '');
    const fd = new FormData();
    fd.append('logo', file);
    fd.append('name', name);
    try {
      // Ensure template is saved before uploading logo
      await api(`/api/templates/${tpl.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tpl) });
      const res = await api(`/api/templates/${tpl.id}/sponsor-logo`, { method: 'POST', body: fd });
      state.templates = res.templates;
      state.tplDraft = structuredClone(res.template);
      renderApp();
      showToast(`เพิ่มโลโก้สปอนเซอร์ "${name}" เรียบร้อย`);
    } catch (err) {
      showToast(`อัปโหลดโลโก้ไม่สำเร็จ: ${err.message}`);
    }
  });

  const bindMediaUpload = (inputId, kind) => {
    document.getElementById(inputId)?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('video', file);
      fd.append('kind', kind);
      try {
        await api(`/api/templates/${tpl.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tpl) });
        const res = await api(`/api/templates/${tpl.id}/media`, { method: 'POST', body: fd });
        state.templates = res.templates;
        state.tplDraft = structuredClone(res.template);
        renderApp();
        showToast(`อัปโหลดไฟล์ ${kind.toUpperCase()} เรียบร้อย`);
      } catch (err) {
        showToast(`อัปโหลดไม่สำเร็จ: ${err.message}`);
      }
    });
  };
  bindMediaUpload('tplIntroFile', 'intro');
  bindMediaUpload('tplOutroFile', 'outro');
}

function getAiLabImageModels() {
  return state.settings.magnific?.imageModels?.length ? state.settings.magnific.imageModels : DEFAULT_MAGNIFIC_IMAGE_MODELS;
}

function getAiLabVideoModels() {
  return state.settings.magnific?.models?.length ? state.settings.magnific.models : DEFAULT_MAGNIFIC_MODELS;
}

async function loadAiLabItems() {
  try {
    const res = await api('/api/ai-lab/items');
    state.aiLab.items = res.items || [];
    state.aiLab.loaded = true;
    if (res.imageModels?.length && state.settings.magnific) state.settings.magnific.imageModels = res.imageModels;
    if (res.videoModels?.length && state.settings.magnific) state.settings.magnific.models = res.videoModels;
    if (state.view === 'ailab') renderApp();
  } catch (err) {
    showToast(`โหลดคลัง AI Lab ไม่สำเร็จ: ${err.message}`);
  }
}

function startAiLabPoll(kind, jobId) {
  const timerKey = kind === 'image' ? 'imgPollTimer' : 'vidPollTimer';
  const jobKey = kind === 'image' ? 'imgJob' : 'vidJob';
  clearInterval(state.aiLab[timerKey]);
  state.aiLab[timerKey] = setInterval(async () => {
    try {
      const res = await api(`/api/ai-lab/jobs/${encodeURIComponent(jobId)}`);
      const st = res.status || {};
      state.aiLab[jobKey] = st;
      if (st.state === 'done') {
        clearInterval(state.aiLab[timerKey]);
        state.aiLab[timerKey] = null;
        if (st.item) {
          if (kind === 'image') state.aiLab.lastImageItem = st.item;
          else state.aiLab.lastVideoItem = st.item;
        }
        await loadAiLabItems();
        showToast(st.stepLabel || (kind === 'image' ? 'สร้างภาพสำเร็จแล้ว' : 'เจนวิดีโอสำเร็จแล้ว'));
      } else if (st.state === 'error') {
        clearInterval(state.aiLab[timerKey]);
        state.aiLab[timerKey] = null;
        showToast(st.error || st.stepLabel || 'เกิดข้อผิดพลาดจาก Magnific API');
        if (state.view === 'ailab') renderApp();
      } else {
        const badge = document.getElementById(kind === 'image' ? 'labImgStatusText' : 'labVidStatusText');
        if (badge) badge.textContent = st.stepLabel || 'กำลังประมวลผล...';
      }
    } catch {
      // retry next tick
    }
  }, 3000);
}

function renderAiLabView() {
  const lab = state.aiLab;
  const imgModels = getAiLabImageModels();
  const vidModels = getAiLabVideoModels();
  const curImgModel = imgModels.find(m => m.id === lab.imgModelId) || imgModels[0];
  const curVidModel = vidModels.find(m => m.id === lab.vidModelId) || vidModels[0];
  const vidDurations = curVidModel?.durations?.length ? curVidModel.durations : [5, 10];
  if (!vidDurations.includes(Number(lab.vidDuration))) {
    lab.vidDuration = vidDurations[0];
  }

  const imgSourceItem = lab.items.find(it => it.id === lab.imgSourceId && it.type === 'image') || null;
  const vidSourceItem = lab.items.find(it => it.id === lab.vidSourceId && it.type === 'image') || null;
  const latestImg = lab.lastImageItem || lab.items.find(it => it.type === 'image' && it.source !== 'upload') || null;
  const latestVid = lab.lastVideoItem || lab.items.find(it => it.type === 'video') || null;

  const imgBusy = lab.imgJob && ['submitting', 'polling', 'downloading'].includes(lab.imgJob.state);
  const vidBusy = lab.vidJob && ['submitting', 'polling', 'downloading'].includes(lab.vidJob.state);

  const filteredItems = lab.items.filter(it => lab.filter === 'all' ? true : it.type === lab.filter);

  return `
    <header class="topbar">
      <div class="topbar-group">
        <button id="labBackBtn" class="btn btn-ghost">
          ${icon('back', 16)} <span>${state.episode ? 'กลับสตูดิโอตัดต่อ' : 'กลับหน้าแรก'}</span>
        </button>
        <div class="brand-mark">
          <div class="brand-icon-box">${icon('sparkles', 17)}</div>
          <span>AI Lab · Image-to-Image & Video</span>
        </div>
        <span class="pill pill-orange">โหมดอิสระ ไม่เกี่ยวกับงานตัดต่อ</span>
      </div>
      <div class="topbar-group">
        <span class="pill ${state.settings.magnific?.hasKey ? 'pill-ok' : 'pill-warn'}">
          ${icon(state.settings.magnific?.hasKey ? 'check' : 'shield_alert', 14)}
          <span>${state.settings.magnific?.hasKey ? 'Magnific API พร้อมใช้งาน' : 'ยังไม่ได้ใส่ Magnific API Key'}</span>
        </span>
        <button id="openSettingsBtn" class="btn">
          ${icon('settings', 15)} <span>ตั้งค่า API</span>
        </button>
      </div>
    </header>

    <main class="ailab-wrap">
      <div class="ailab-shell">
        <div class="ailab-grid">
          <!-- STEP 1: Image-to-Image / Text-to-Image -->
          <section class="panel-card ailab-card">
            <div class="ailab-card-head">
              <div>
                <div class="ailab-step-badge">STEP 1 · IMAGE-TO-IMAGE / TEXT-TO-IMAGE</div>
                <h2 class="ailab-card-title">สร้างหรือปรับภาพด้วย Magnific AI</h2>
              </div>
              <label class="btn btn-sm" style="cursor:pointer;">
                ${icon('upload_audio', 14)} <span>อัปโหลดภาพต้นทาง</span>
                <input id="labImgUploadInput" type="file" accept="image/*" class="hidden" />
              </label>
            </div>

            <div class="ailab-source-box">
              ${imgSourceItem ? `
                <img src="${escHtml(imgSourceItem.url)}" class="ailab-source-thumb" alt="ภาพต้นทาง I2I" />
                <div style="flex:1; min-width:0;">
                  <div style="font-size:12px; font-weight:700; color:var(--ink-primary);">ภาพต้นทางสำหรับ Image-to-Image</div>
                  <div style="font-size:11px; color:var(--ink-muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(imgSourceItem.prompt || imgSourceItem.fileName)}</div>
                </div>
                <button id="labClearImgSourceBtn" class="btn btn-sm btn-ghost">ล้างภาพ</button>
              ` : `
                <div style="font-size:12px; color:var(--ink-muted);">
                  ยังไม่ได้เลือกภาพต้นทาง — ระบบจะทำงานแบบ <b>Text-to-Image</b> (หรือกดปุ่ม <b>อัปโหลดภาพต้นทาง</b> / เลือกจากคลังด้านล่างเพื่อทำ <b>Image-to-Image</b>)
                </div>
              `}
            </div>

            <div class="ailab-row">
              <div style="flex:1;">
                <label class="field-label" for="labImgModelSelect">โมเดลภาพ (Magnific)</label>
                <select id="labImgModelSelect" class="select">
                  ${imgModels.map(m => `<option value="${escHtml(m.id)}" ${lab.imgModelId === m.id ? 'selected' : ''}>${escHtml(m.name)}</option>`).join('')}
                </select>
              </div>
              <div style="width:130px;">
                <label class="field-label" for="labImgRatioSelect">สัดส่วนภาพ</label>
                <select id="labImgRatioSelect" class="select">
                  <option value="16:9" ${lab.imgAspectRatio === '16:9' ? 'selected' : ''}>16:9 แนวนอน</option>
                  <option value="9:16" ${lab.imgAspectRatio === '9:16' ? 'selected' : ''}>9:16 แนวตั้ง</option>
                  <option value="1:1" ${lab.imgAspectRatio === '1:1' ? 'selected' : ''}>1:1 จัตุรัส</option>
                </select>
              </div>
            </div>

            ${curImgModel?.id === 'mystic' && imgSourceItem ? `
              <div>
                <label class="field-label" for="labImgStrengthRange">น้ำหนักการยึดโครงสร้างภาพต้นทาง: <b id="labImgStrengthVal">${lab.imgStrength}%</b></label>
                <input id="labImgStrengthRange" type="range" min="10" max="100" value="${lab.imgStrength}" style="width:100%;" />
              </div>
            ` : ''}

            <div>
              <label class="field-label" for="labImgPromptInput">คำสั่งสร้าง / ปรับภาพ (Prompt ภาษาอังกฤษจะได้ผลแม่นสุด)</label>
              <textarea id="labImgPromptInput" class="textarea" rows="3" placeholder="เช่น Transform this photo into a cinematic 3D Pixar style scene, warm golden hour lighting, ultra detailed, no text...">${escHtml(lab.imgPrompt)}</textarea>
              <div class="ailab-chips">
                <button type="button" class="chip-btn lab-img-chip" data-text="Cinematic editorial photography, dramatic moody lighting, ultra detailed 8k, no text">สไตล์ภาพยนตร์</button>
                <button type="button" class="chip-btn lab-img-chip" data-text="3D Pixar animation style, soft volumetric studio lighting, rich colors, clean composition">3D Animation</button>
                <button type="button" class="chip-btn lab-img-chip" data-text="Japanese anime key visual, Makoto Shinkai sky lighting, crisp lineart, vibrant atmosphere">สไตล์อนิเมะ</button>
                <button type="button" class="chip-btn lab-img-chip" data-text="Keep the exact subject and composition, enhance lighting to golden hour sunset, ultra realistic">ปรับแสง Golden Hour</button>
              </div>
            </div>

            <div style="display:flex; align-items:center; gap:10px;">
              <button id="labGenImgBtn" class="btn btn-primary" style="flex:1;" ${imgBusy ? 'disabled' : ''}>
                ${icon('sparkles', 15)} <span>${imgBusy ? 'กำลังเจนภาพ...' : (imgSourceItem ? 'สร้างภาพใหม่จากภาพต้นทาง (I2I)' : 'สร้างภาพจากข้อความ (T2I)')}</span>
              </button>
            </div>

            ${lab.imgJob && lab.imgJob.stepLabel ? `
              <div class="ailab-status ${lab.imgJob.state === 'error' ? 'is-err' : (lab.imgJob.state === 'done' ? 'is-ok' : '')}">
                <span id="labImgStatusText">${escHtml(lab.imgJob.stepLabel)}</span>
              </div>
            ` : ''}

            ${latestImg ? `
              <div class="ailab-preview-box">
                <img src="${escHtml(latestImg.url)}" class="ailab-preview-media" alt="ผลลัพธ์ภาพล่าสุด" />
                <div class="ailab-preview-actions">
                  <button id="labSendLatestToVideoBtn" class="btn btn-sm btn-primary" data-id="${escHtml(latestImg.id)}">
                    ${icon('film', 14)} <span>ส่งภาพนี้ไปเจนวิดีโอ →</span>
                  </button>
                  <button id="labReuseLatestI2iBtn" class="btn btn-sm" data-id="${escHtml(latestImg.id)}">
                    <span>ใช้ปรับภาพต่อ (I2I)</span>
                  </button>
                  <a class="btn btn-sm" href="${escHtml(latestImg.url)}" download="${escHtml(latestImg.fileName || 'image.png')}">
                    ${icon('download', 14)} <span>ดาวน์โหลด</span>
                  </a>
                </div>
              </div>
            ` : ''}
          </section>

          <!-- STEP 2: Image-to-Video / Text-to-Video -->
          <section class="panel-card ailab-card">
            <div class="ailab-card-head">
              <div>
                <div class="ailab-step-badge">STEP 2 · IMAGE-TO-VIDEO / TEXT-TO-VIDEO</div>
                <h2 class="ailab-card-title">เจนวิดีโอด้วย Magnific (ครบทุกโมเดล)</h2>
              </div>
              <label class="btn btn-sm" style="cursor:pointer;">
                ${icon('upload_audio', 14)} <span>อัปโหลดภาพสำหรับวิดีโอ</span>
                <input id="labVidUploadInput" type="file" accept="image/*" class="hidden" />
              </label>
            </div>

            <div class="ailab-source-box">
              ${vidSourceItem ? `
                <img src="${escHtml(vidSourceItem.url)}" class="ailab-source-thumb" alt="ภาพเฟรมแรก I2V" />
                <div style="flex:1; min-width:0;">
                  <div style="font-size:12px; font-weight:700; color:var(--ink-primary);">ภาพเฟรมแรก (Image-to-Video)</div>
                  <div style="font-size:11px; color:var(--ink-muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(vidSourceItem.prompt || vidSourceItem.fileName)}</div>
                </div>
                <button id="labClearVidSourceBtn" class="btn btn-sm btn-ghost">ล้างภาพ</button>
              ` : `
                <div style="font-size:12px; color:var(--ink-muted);">
                  ${curVidModel?.mode === 'i2v'
                    ? '<span style="color:#b45309; font-weight:600;">โมเดลนี้ต้องใช้ภาพต้นทาง (I2V เท่านั้น)</span> — กด <b>ส่งภาพนี้ไปเจนวิดีโอ →</b> จากฝั่งซ้าย หรืออัปโหลดภาพ'
                    : 'ยังไม่ได้เลือกภาพต้นทาง — ระบบจะเจนแบบ <b>Text-to-Video</b> (หรือส่งภาพจากฝั่งซ้ายเพื่อทำ <b>Image-to-Video</b>)'}
                </div>
              `}
            </div>

            <div class="ailab-row">
              <div style="flex:1;">
                <label class="field-label" for="labVidModelSelect">โมเดลวิดีโอ (${vidModels.length} โมเดล)</label>
                <select id="labVidModelSelect" class="select">
                  ${vidModels.map(m => `<option value="${escHtml(m.id)}" ${lab.vidModelId === m.id ? 'selected' : ''}>${escHtml(m.name)}</option>`).join('')}
                </select>
              </div>
              <div style="width:96px;">
                <label class="field-label" for="labVidDurationSelect">ความยาว</label>
                <select id="labVidDurationSelect" class="select">
                  ${vidDurations.map(d => `<option value="${d}" ${Number(lab.vidDuration) === Number(d) ? 'selected' : ''}>${d} วิ</option>`).join('')}
                </select>
              </div>
              <div style="width:110px;">
                <label class="field-label" for="labVidRatioSelect">สัดส่วน</label>
                <select id="labVidRatioSelect" class="select">
                  <option value="16:9" ${lab.vidAspectRatio === '16:9' ? 'selected' : ''}>16:9</option>
                  <option value="9:16" ${lab.vidAspectRatio === '9:16' ? 'selected' : ''}>9:16</option>
                  <option value="1:1" ${lab.vidAspectRatio === '1:1' ? 'selected' : ''}>1:1</option>
                </select>
              </div>
            </div>

            <div>
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px;">
                <label class="field-label" for="labVidPromptInput" style="margin:0;">คำสั่งการเคลื่อนไหวของวิดีโอ (Motion Prompt)</label>
                <div style="display:flex; align-items:center; gap:6px;">
                  ${(() => {
                    const maxC = curVidModel?.id?.startsWith('kling-v3') ? 2450 : (curVidModel?.id === 'runway-gen4-turbo' ? 980 : 1950);
                    const len = (lab.vidPrompt || '').length;
                    const over = len > maxC;
                    return `
                      <span id="labVidCharCount" style="font-size:11px; font-weight:600; color:${over ? '#dc2626' : 'var(--ink-muted)'};">${len.toLocaleString()} / ${maxC.toLocaleString()} ตัวอักษร</span>
                      ${over ? `<button type="button" id="labCondenseVidPromptBtn" class="btn btn-sm btn-soft-orange" style="padding:2px 8px; font-size:11px;">✨ ย่อให้พอดีโควต้า</button>` : ''}
                    `;
                  })()}
                </div>
              </div>
              <textarea id="labVidPromptInput" class="textarea" rows="4" placeholder="เช่น Slow cinematic camera push in, gentle atmospheric wind and light rays moving naturally, smooth 24fps motion...">${escHtml(lab.vidPrompt)}</textarea>
              <div class="ailab-chips">
                <button type="button" class="chip-btn lab-vid-chip" data-text="Slow cinematic camera push in, subtle natural movement, smooth motion">กล้องซูมเข้าช้าๆ</button>
                <button type="button" class="chip-btn lab-vid-chip" data-text="Smooth slow camera pan right, atmospheric lighting rays, cinematic B-roll">แพนกล้องขวา</button>
                <button type="button" class="chip-btn lab-vid-chip" data-text="Gentle life-like animation with flowing light and subtle motion [Static shot]">กล้องนิ่ง ภาพขยับนุ่ม</button>
                <button type="button" class="chip-btn lab-vid-chip" data-text="Dynamic aerial drone flyover shot, epic cinematic scale, ultra smooth">มุมโดรนบินผ่าน</button>
              </div>
            </div>

            <div style="display:flex; align-items:center; gap:10px;">
              <button id="labGenVidBtn" class="btn btn-primary" style="flex:1;" ${vidBusy ? 'disabled' : ''}>
                ${icon('film', 15)} <span>${vidBusy ? 'กำลังเจนวิดีโอ...' : (vidSourceItem ? 'เจนวิดีโอจากภาพนี้ (I2V)' : 'เจนวิดีโอจากข้อความ (T2V)')}</span>
              </button>
            </div>

            ${lab.vidJob && lab.vidJob.stepLabel ? `
              <div class="ailab-status ${lab.vidJob.state === 'error' ? 'is-err' : (lab.vidJob.state === 'done' ? 'is-ok' : '')}">
                <span id="labVidStatusText">${escHtml(lab.vidJob.stepLabel)}</span>
              </div>
            ` : ''}

            ${latestVid ? `
              <div class="ailab-preview-box">
                <video src="${escHtml(latestVid.url)}" class="ailab-preview-media" controls autoplay loop muted playsinline></video>
                <div class="ailab-preview-actions">
                  <span class="pill" style="font-size:11px;">${escHtml(latestVid.modelId)} · ${latestVid.duration || 5}s</span>
                  <a class="btn btn-sm btn-primary" href="${escHtml(latestVid.url)}" download="${escHtml(latestVid.fileName || 'video.mp4')}">
                    ${icon('download', 14)} <span>ดาวน์โหลด MP4</span>
                  </a>
                </div>
              </div>
            ` : ''}
          </section>
        </div>

        <!-- GALLERY / HISTORY -->
        <section class="panel-card" style="margin-top:18px;">
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div>
              <div style="font-weight:700; font-size:15px;">คลังภาพและวิดีโอ AI Lab (${filteredItems.length} รายการ)</div>
              <div style="font-size:12px; color:var(--ink-muted);">เก็บแยกใน data/ai-lab/ ไม่ปนกับตอนข่าวในสตูดิโอ</div>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="btn btn-sm ${lab.filter === 'all' ? 'btn-primary' : ''}" data-lab-filter="all">ทั้งหมด</button>
              <button class="btn btn-sm ${lab.filter === 'image' ? 'btn-primary' : ''}" data-lab-filter="image">รูปภาพ</button>
              <button class="btn btn-sm ${lab.filter === 'video' ? 'btn-primary' : ''}" data-lab-filter="video">วิดีโอ</button>
            </div>
          </div>

          ${filteredItems.length === 0 ? `
            <div style="padding:28px; text-align:center; color:var(--ink-muted); font-size:13px;">
              ยังไม่มีผลงานใน AI Lab — ลองอัปโหลดภาพหรือพิมพ์ Prompt ด้านบนเพื่อเริ่มต้นได้เลยครับ
            </div>
          ` : `
            <div class="ailab-gallery">
              ${filteredItems.map(it => `
                <div class="ailab-item-card">
                  <div class="ailab-item-media-wrap">
                    ${it.type === 'video'
                      ? `<video src="${escHtml(it.url)}" class="ailab-item-media" controls muted preload="metadata" playsinline></video>`
                      : `<img src="${escHtml(it.url)}" class="ailab-item-media" alt="${escHtml(it.prompt || '')}" loading="lazy" />`}
                    <span class="ailab-item-badge">${it.type === 'video' ? 'MP4' : (it.source === 'upload' ? 'UPLOAD' : it.source?.toUpperCase() || 'IMG')} · ${escHtml(it.modelId || '')}</span>
                  </div>
                  <div class="ailab-item-body">
                    <div class="ailab-item-prompt" title="${escHtml(it.prompt || '')}">${escHtml(it.prompt || it.fileName || '')}</div>
                    <div class="ailab-item-actions">
                      ${it.type === 'image' ? `
                        <button class="btn btn-sm lab-pick-i2i" data-id="${escHtml(it.id)}">ใช้ทำ I2I</button>
                        <button class="btn btn-sm btn-soft-orange lab-pick-i2v" data-id="${escHtml(it.id)}">ทำวิดีโอ</button>
                      ` : ''}
                      <a class="btn btn-sm" href="${escHtml(it.url)}" download="${escHtml(it.fileName || '')}">${icon('download', 13)}</a>
                      <button class="btn btn-sm btn-ghost lab-del-item" data-id="${escHtml(it.id)}">${icon('trash', 13)}</button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </section>
      </div>
    </main>
  `;
}

function bindAiLabEvents() {
  const lab = state.aiLab;
  document.getElementById('labBackBtn')?.addEventListener('click', () => {
    state.view = state.episode ? 'studio' : 'starter';
    renderApp();
  });

  const handleImageUpload = async (file, target) => {
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api('/api/ai-lab/upload-image', { method: 'POST', body: fd });
      if (res.item) {
        if (target === 'i2i') lab.imgSourceId = res.item.id;
        else lab.vidSourceId = res.item.id;
        await loadAiLabItems();
        showToast('อัปโหลดภาพต้นทางเรียบร้อย');
      }
    } catch (err) {
      showToast(`อัปโหลดภาพไม่สำเร็จ: ${err.message}`);
    }
  };

  document.getElementById('labImgUploadInput')?.addEventListener('change', (e) => handleImageUpload(e.target.files?.[0], 'i2i'));
  document.getElementById('labVidUploadInput')?.addEventListener('change', (e) => handleImageUpload(e.target.files?.[0], 'i2v'));

  document.getElementById('labClearImgSourceBtn')?.addEventListener('click', () => { lab.imgSourceId = ''; renderApp(); });
  document.getElementById('labClearVidSourceBtn')?.addEventListener('click', () => { lab.vidSourceId = ''; renderApp(); });

  document.getElementById('labImgModelSelect')?.addEventListener('change', (e) => { lab.imgModelId = e.target.value; renderApp(); });
  document.getElementById('labImgRatioSelect')?.addEventListener('change', (e) => { lab.imgAspectRatio = e.target.value; });
  document.getElementById('labImgStrengthRange')?.addEventListener('input', (e) => {
    lab.imgStrength = Number(e.target.value);
    const lbl = document.getElementById('labImgStrengthVal');
    if (lbl) lbl.textContent = `${lab.imgStrength}%`;
  });
  document.getElementById('labImgPromptInput')?.addEventListener('input', (e) => { lab.imgPrompt = e.target.value; });

  document.querySelectorAll('.lab-img-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const txt = btn.dataset.text || '';
      lab.imgPrompt = lab.imgPrompt ? `${lab.imgPrompt}, ${txt}` : txt;
      const ta = document.getElementById('labImgPromptInput');
      if (ta) ta.value = lab.imgPrompt;
    });
  });

  document.getElementById('labVidModelSelect')?.addEventListener('change', (e) => {
    lab.vidModelId = e.target.value;
    const meta = getAiLabVideoModels().find(m => m.id === lab.vidModelId);
    if (meta?.durations?.length && !meta.durations.includes(Number(lab.vidDuration))) {
      lab.vidDuration = meta.durations[0];
    }
    renderApp();
  });
  document.getElementById('labVidDurationSelect')?.addEventListener('change', (e) => { lab.vidDuration = Number(e.target.value); });
  document.getElementById('labVidRatioSelect')?.addEventListener('change', (e) => { lab.vidAspectRatio = e.target.value; });
  document.getElementById('labVidPromptInput')?.addEventListener('input', (e) => {
    const prevOver = (lab.vidPrompt || '').length > (lab.vidModelId?.startsWith('kling-v3') ? 2450 : (lab.vidModelId === 'runway-gen4-turbo' ? 980 : 1950));
    lab.vidPrompt = e.target.value;
    const maxC = lab.vidModelId?.startsWith('kling-v3') ? 2450 : (lab.vidModelId === 'runway-gen4-turbo' ? 980 : 1950);
    const nowOver = lab.vidPrompt.length > maxC;
    const cnt = document.getElementById('labVidCharCount');
    if (cnt) {
      cnt.textContent = `${lab.vidPrompt.length.toLocaleString()} / ${maxC.toLocaleString()} ตัวอักษร`;
      cnt.style.color = nowOver ? '#dc2626' : 'var(--ink-muted)';
    }
    if (prevOver !== nowOver) renderApp();
  });

  document.getElementById('labCondenseVidPromptBtn')?.addEventListener('click', async () => {
    const maxC = lab.vidModelId?.startsWith('kling-v3') ? 2450 : (lab.vidModelId === 'runway-gen4-turbo' ? 980 : 1950);
    const btn = document.getElementById('labCondenseVidPromptBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'กำลังย่อ...'; }
    try {
      const res = await api('/api/ai-lab/condense-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: lab.vidPrompt, maxChars: maxC, kind: 'video' }),
      });
      if (res.prompt) {
        lab.vidPrompt = res.prompt;
        showToast(`ย่อ Prompt เหลือ ${res.prompt.length.toLocaleString()} ตัวอักษรเรียบร้อย`);
        renderApp();
      }
    } catch (err) {
      showToast(`ย่อ Prompt ไม่สำเร็จ: ${err.message}`);
      if (btn) { btn.disabled = false; btn.textContent = '✨ ย่อให้พอดีโควต้า'; }
    }
  });

  document.querySelectorAll('.lab-vid-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const txt = btn.dataset.text || '';
      lab.vidPrompt = lab.vidPrompt ? `${lab.vidPrompt}, ${txt}` : txt;
      const ta = document.getElementById('labVidPromptInput');
      if (ta) ta.value = lab.vidPrompt;
    });
  });

  document.getElementById('labGenImgBtn')?.addEventListener('click', async () => {
    if (!lab.imgPrompt.trim()) return showToast('กรุณาใส่ Prompt สำหรับสร้างหรือปรับภาพ');
    lab.imgJob = { state: 'submitting', stepLabel: `กำลังส่งคำสั่งไปยัง Magnific (${lab.imgModelId})...` };
    renderApp();
    try {
      const res = await api('/api/ai-lab/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelId: lab.imgModelId,
          prompt: lab.imgPrompt.trim(),
          aspectRatio: lab.imgAspectRatio,
          sourceImageId: lab.imgSourceId,
          strength: lab.imgStrength,
        }),
      });
      lab.imgJob = { state: 'polling', stepLabel: `กำลังเจนภาพด้วย ${res.modelId}...` };
      renderApp();
      startAiLabPoll('image', res.jobId);
    } catch (err) {
      lab.imgJob = { state: 'error', stepLabel: err.message, error: err.message };
      showToast(err.message);
      renderApp();
    }
  });

  document.getElementById('labGenVidBtn')?.addEventListener('click', async () => {
    if (!lab.vidPrompt.trim()) return showToast('กรุณาใส่ Prompt การเคลื่อนไหวสำหรับเจนวิดีโอ');
    lab.vidJob = { state: 'submitting', stepLabel: `กำลังส่งคำสั่งเจนวิดีโอไปยัง Magnific (${lab.vidModelId})...` };
    renderApp();
    try {
      const res = await api('/api/ai-lab/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelId: lab.vidModelId,
          prompt: lab.vidPrompt.trim(),
          duration: lab.vidDuration,
          aspectRatio: lab.vidAspectRatio,
          sourceImageId: lab.vidSourceId,
        }),
      });
      lab.vidJob = { state: 'polling', stepLabel: `กำลังเจนวิดีโอด้วย ${res.modelId}...` };
      renderApp();
      startAiLabPoll('video', res.jobId);
    } catch (err) {
      lab.vidJob = { state: 'error', stepLabel: err.message, error: err.message };
      showToast(err.message);
      renderApp();
    }
  });

  document.getElementById('labSendLatestToVideoBtn')?.addEventListener('click', (e) => {
    lab.vidSourceId = e.currentTarget.dataset.id || '';
    showToast('ส่งภาพไปช่องเจนวิดีโอ (Step 2) แล้ว');
    renderApp();
  });

  document.getElementById('labReuseLatestI2iBtn')?.addEventListener('click', (e) => {
    lab.imgSourceId = e.currentTarget.dataset.id || '';
    showToast('นำภาพมาเป็นต้นทาง I2I แล้ว');
    renderApp();
  });

  document.querySelectorAll('[data-lab-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      lab.filter = btn.dataset.labFilter || 'all';
      renderApp();
    });
  });

  document.querySelectorAll('.lab-pick-i2i').forEach(btn => {
    btn.addEventListener('click', () => {
      lab.imgSourceId = btn.dataset.id || '';
      showToast('เลือกเป็นภาพต้นทาง I2I แล้ว');
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('.lab-pick-i2v').forEach(btn => {
    btn.addEventListener('click', () => {
      lab.vidSourceId = btn.dataset.id || '';
      showToast('ส่งภาพเข้าช่องเจนวิดีโอ (I2V) แล้ว');
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('.lab-del-item').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      if (!id) return;
      try {
        await api(`/api/ai-lab/items/${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (lab.imgSourceId === id) lab.imgSourceId = '';
        if (lab.vidSourceId === id) lab.vidSourceId = '';
        if (lab.lastImageItem?.id === id) lab.lastImageItem = null;
        if (lab.lastVideoItem?.id === id) lab.lastVideoItem = null;
        await loadAiLabItems();
        showToast('ลบรายการเรียบร้อย');
      } catch (err) {
        showToast(`ลบไม่สำเร็จ: ${err.message}`);
      }
    });
  });
}

function renderApp() {
  const mainHtml = state.view === 'starter'
    ? renderStarterView()
    : state.view === 'templates'
      ? renderTemplateStudioView()
      : state.view === 'ailab'
        ? renderAiLabView()
        : renderStudioView();
  appEl.innerHTML = mainHtml + renderModals();
  bindGlobalEvents();
  if (state.view === 'studio') {
    requestAnimationFrame(() => {
      drawWaveform();
      updatePreviewIframe(true);
    });
  } else if (state.view === 'templates') {
    requestAnimationFrame(() => {
      updateTemplatePreviewIframe();
    });
  }
}

window.addEventListener('resize', () => {
  if (state.view === 'studio') {
    drawWaveform();
    const frame = document.getElementById('previewIframe');
    const outer = document.getElementById('previewFrameOuter');
    if (frame && outer) frame.style.transform = `scale(${outer.clientWidth / 1920})`;
  } else if (state.view === 'templates') {
    const frame = document.getElementById('tplPreviewIframe');
    const outer = document.getElementById('tplPreviewOuter');
    if (frame && outer) frame.style.transform = `scale(${outer.clientWidth / 1920})`;
  }
});

async function init() {
  setupAudioListeners();
  try {
    const [health, tplRes, epRes, setRes] = await Promise.all([
      api('/api/health'),
      api('/api/templates'),
      api('/api/episodes'),
      api('/api/settings'),
    ]);
    state.health = health;
    state.templates = tplRes.templates || [];
    state.episodesList = epRes.episodes || [];
    state.settings = setRes;
  } catch (err) {
    showToast(`โหลดข้อมูลเริ่มต้นไม่สำเร็จ: ${err.message}`);
  }
  renderApp();
}

init();
