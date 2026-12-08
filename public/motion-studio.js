import {
  MOTION_TEMPLATES,
  MOTION_THEMES,
  TYPO_STYLES,
  PROMPT_MOTION_RECIPES,
  renderMotionGraphicHtml,
} from '/shared/motion-presets.js';

const msState = {
  open: false,
  tab: 'templates',
  templateId: 'kinetic_title_slam',
  themeId: 'hooninside_gold',
  typoStyle: 'mask_slide',
  aspectRatio: '16:9',
  duration: 6,
  speed: 1.0,
  transparent: false,
  sfxEnabled: true,
  badge: MOTION_TEMPLATES[0].defaults.badge,
  title: MOTION_TEMPLATES[0].defaults.title,
  highlight: MOTION_TEMPLATES[0].defaults.highlight,
  subtitle: MOTION_TEMPLATES[0].defaults.subtitle,
  itemsText: MOTION_TEMPLATES[0].defaults.items.join('\n'),
  aiPrompt: PROMPT_MOTION_RECIPES[0].prompt,
  customHtml: '',
  generatingAi: false,
  playing: true,
  currentTime: 0,
  renderJob: null,
  renderTimer: null,
  clips: [],
  episodes: [],
  selectedAttachEp: '',
  selectedAttachScene: '',
};

let modalRoot = null;

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showMsToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__msToastTimer);
  window.__msToastTimer = setTimeout(() => el.classList.add('hidden'), 3600);
}

async function msApi(url, opts = {}) {
  const r = await fetch(url, opts);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  return j;
}

function injectStyles() {
  if (document.getElementById('motionStudioStyles')) return;
  const style = document.createElement('style');
  style.id = 'motionStudioStyles';
  style.textContent = `
    .ms-launch-btn {
      background: linear-gradient(135deg, #f97316 0%, #ec4899 100%) !important;
      color: #fff !important; border: none !important; font-weight: 700 !important;
      box-shadow: 0 4px 14px rgba(236, 72, 153, 0.35);
    }
    .ms-overlay {
      position: fixed; inset: 0; z-index: 9990;
      background: #0b1120; color: #f8fafc;
      display: flex; flex-direction: column;
      font-family: 'IBM Plex Sans Thai', 'Prompt', sans-serif;
    }
    .ms-overlay.hidden { display: none; }
    .ms-topbar {
      height: 58px; padding: 0 20px; background: #0f172a;
      border-bottom: 1px solid rgba(148,163,184,0.18);
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
    }
    .ms-brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 16px; }
    .ms-pill {
      padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700;
      background: rgba(249,115,22,0.18); color: #fb923c; border: 1px solid rgba(249,115,22,0.4);
    }
    .ms-body { flex: 1; display: grid; grid-template-columns: 390px 1fr; min-height: 0; }
    .ms-sidebar {
      background: #0f172a; border-right: 1px solid rgba(148,163,184,0.16);
      overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 14px;
    }
    .ms-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #020617; padding: 4px; border-radius: 10px; }
    .ms-tab {
      border: none; padding: 8px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 13px;
      background: transparent; color: #94a3b8;
    }
    .ms-tab.active { background: #f97316; color: #fff; }
    .ms-label { font-size: 12px; font-weight: 600; color: #cbd5e1; margin-bottom: 4px; display: block; }
    .ms-input, .ms-select, .ms-textarea {
      width: 100%; background: #1e293b; color: #f8fafc; border: 1px solid rgba(148,163,184,0.25);
      border-radius: 8px; padding: 8px 10px; font-size: 13px; font-family: inherit;
    }
    .ms-tpl-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; max-height: 215px; overflow-y: auto; padding-right: 2px; }
    .ms-tpl-card {
      text-align: left; padding: 8px 10px; border-radius: 9px; cursor: pointer;
      background: #1e293b; border: 1.5px solid rgba(148,163,184,0.18); color: #e2e8f0;
    }
    .ms-tpl-card.active { border-color: #f97316; background: rgba(249,115,22,0.14); }
    .ms-tpl-cat { font-size: 10px; color: #fb923c; font-weight: 700; text-transform: uppercase; }
    .ms-tpl-name { font-size: 12px; font-weight: 700; margin-top: 2px; line-height: 1.25; }
    .ms-swatches { display: flex; gap: 8px; flex-wrap: wrap; }
    .ms-swatch {
      width: 30px; height: 30px; border-radius: 8px; cursor: pointer;
      border: 2px solid transparent; transition: transform .15s;
    }
    .ms-swatch.active { border-color: #fff; transform: scale(1.1); }
    .ms-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .ms-check-row { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12.5px; color: #cbd5e1; }
    .ms-check-row label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
    .ms-main {
      display: flex; flex-direction: column; padding: 18px 22px; gap: 14px; overflow-y: auto; min-height: 0;
    }
    .ms-stage-wrap {
      background: #020617; border: 1px solid rgba(148,163,184,0.2); border-radius: 14px;
      padding: 14px; display: flex; flex-direction: column; align-items: center; gap: 12px;
    }
    .ms-stage-box {
      position: relative; width: 100%; max-width: 920px; aspect-ratio: 16 / 9;
      background: repeating-conic-gradient(#1e293b 0% 25%, #0f172a 0% 50%) 50% / 20px 20px;
      border-radius: 10px; overflow: hidden; border: 1px solid rgba(148,163,184,0.25);
    }
    .ms-stage-box.is-vert { max-width: 340px; aspect-ratio: 9 / 16; }
    .ms-iframe {
      position: absolute; top: 0; left: 0; border: 0; transform-origin: top left;
      pointer-events: none;
    }
    .ms-controls {
      width: 100%; max-width: 920px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
    }
    .ms-btn {
      padding: 8px 14px; border-radius: 8px; border: 1px solid rgba(148,163,184,0.25);
      background: #1e293b; color: #f8fafc; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .ms-btn.primary { background: #f97316; border-color: #f97316; color: #fff; }
    .ms-btn.accent { background: #6366f1; border-color: #6366f1; color: #fff; }
    .ms-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .ms-scrub { flex: 1; min-width: 140px; accent-color: #f97316; }
    .ms-status-bar {
      width: 100%; max-width: 920px; padding: 10px 14px; border-radius: 10px;
      background: rgba(249,115,22,0.14); border: 1px solid rgba(249,115,22,0.4);
      font-size: 13px; color: #fed7aa;
    }
    .ms-clips {
      background: #0f172a; border: 1px solid rgba(148,163,184,0.16); border-radius: 12px; padding: 14px;
    }
    .ms-clip-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; margin-top: 10px; }
    .ms-clip-card {
      background: #1e293b; border: 1px solid rgba(148,163,184,0.2); border-radius: 10px; overflow: hidden;
      display: flex; flex-direction: column;
    }
    .ms-clip-card video { width: 100%; aspect-ratio: 16/9; background: #020617; object-fit: cover; }
    .ms-clip-meta { padding: 8px 10px; font-size: 12px; display: flex; flex-direction: column; gap: 6px; }
    .ms-recipe-chip {
      padding: 5px 9px; border-radius: 999px; font-size: 11.5px; cursor: pointer;
      background: #1e293b; border: 1px solid rgba(148,163,184,0.25); color: #e2e8f0;
    }
    .ms-recipe-chip:hover { border-color: #f97316; color: #fb923c; }
    @media (max-width: 960px) { .ms-body { grid-template-columns: 1fr; } }
  `;
  document.head.appendChild(style);
}

function getCurrentConfig() {
  return {
    templateId: msState.tab === 'prompt' ? 'custom_prompt_motion' : msState.templateId,
    themeId: msState.themeId,
    typoStyle: msState.typoStyle,
    aspectRatio: msState.aspectRatio,
    duration: Number(msState.duration || 6),
    speed: Number(msState.speed || 1.0),
    transparent: msState.transparent,
    sfxEnabled: msState.sfxEnabled,
    badge: msState.badge,
    title: msState.title,
    highlight: msState.highlight,
    subtitle: msState.subtitle,
    items: msState.itemsText.split(/\r?\n/).map(s => s.trim()).filter(Boolean),
    customHtml: msState.customHtml,
  };
}

function updatePreviewFrame() {
  const box = document.getElementById('msStageBox');
  const iframe = document.getElementById('msPreviewIframe');
  if (!box || !iframe) return;
  const cfg = getCurrentConfig();
  const isVert = cfg.aspectRatio === '9:16';
  const W = isVert ? 1080 : 1920;
  const H = isVert ? 1920 : 1080;
  iframe.style.width = `${W}px`;
  iframe.style.height = `${H}px`;
  const scale = box.clientWidth / W;
  iframe.style.transform = `scale(${scale})`;
  iframe.srcdoc = renderMotionGraphicHtml(cfg, { autoPlay: msState.playing });
}

function scalePreviewOnly() {
  const box = document.getElementById('msStageBox');
  const iframe = document.getElementById('msPreviewIframe');
  if (!box || !iframe) return;
  const W = msState.aspectRatio === '9:16' ? 1080 : 1920;
  iframe.style.transform = `scale(${box.clientWidth / W})`;
}

async function loadMotionData() {
  try {
    const [cat, eps] = await Promise.all([
      msApi('/api/motion/catalog'),
      msApi('/api/episodes'),
    ]);
    msState.clips = cat.clips || [];
    msState.episodes = eps.episodes || [];
    if (!msState.selectedAttachEp && msState.episodes.length) {
      msState.selectedAttachEp = msState.episodes[0].id;
    }
    renderModal();
  } catch (err) {
    showMsToast(`โหลด Motion Studio ไม่สำเร็จ: ${err.message}`);
  }
}

function pollMotionJob(jobId) {
  clearInterval(msState.renderTimer);
  msState.renderTimer = setInterval(async () => {
    try {
      const { status } = await msApi(`/api/motion/jobs/${encodeURIComponent(jobId)}`);
      msState.renderJob = status;
      if (status.state === 'done') {
        clearInterval(msState.renderTimer);
        msState.renderTimer = null;
        showMsToast('เรนเดอร์โมชั่นกราฟิกสำเร็จแล้ว!');
        await loadMotionData();
      } else if (status.state === 'error') {
        clearInterval(msState.renderTimer);
        msState.renderTimer = null;
        showMsToast(status.error || 'เรนเดอร์ไม่สำเร็จ');
        renderModal();
      } else {
        const bar = document.getElementById('msStatusBar');
        if (bar) bar.textContent = `${status.percent || 0}% — ${status.stepLabel || 'กำลังเรนเดอร์...'}`;
      }
    } catch {
      // retry next tick
    }
  }, 1800);
}

function renderModal() {
  if (!modalRoot) {
    modalRoot = document.createElement('div');
    modalRoot.id = 'motionStudioOverlay';
    modalRoot.className = 'ms-overlay hidden';
    document.body.appendChild(modalRoot);
  }
  modalRoot.classList.toggle('hidden', !msState.open);
  if (!msState.open) return;

  const isBusy = msState.renderJob && msState.renderJob.state === 'running';
  const curTpl = MOTION_TEMPLATES.find(t => t.id === msState.templateId) || MOTION_TEMPLATES[0];

  modalRoot.innerHTML = `
    <div class="ms-topbar">
      <div class="ms-brand">
        <span>✨ Motion Graphics Studio</span>
        <span class="ms-pill">PRO · 30fps + Auto SFX + Prompt-to-Motion</span>
      </div>
      <div style="display:flex; gap:8px; align-items:center;">
        <button id="msCloseBtn" class="ms-btn">✕ ปิดหน้าต่าง</button>
      </div>
    </div>

    <div class="ms-body">
      <aside class="ms-sidebar">
        <div class="ms-tabs">
          <button class="ms-tab ${msState.tab === 'templates' ? 'active' : ''}" data-ms-tab="templates">🎨 คลังเทมเพลต (9)</button>
          <button class="ms-tab ${msState.tab === 'prompt' ? 'active' : ''}" data-ms-tab="prompt">⚡ Prompt-to-Motion</button>
        </div>

        ${msState.tab === 'templates' ? `
          <div>
            <span class="ms-label">เลือกสไตล์โมชั่นกราฟิก</span>
            <div class="ms-tpl-grid">
              ${MOTION_TEMPLATES.filter(t => t.id !== 'custom_prompt_motion').map(t => `
                <button type="button" class="ms-tpl-card ${msState.templateId === t.id ? 'active' : ''}" data-ms-tpl="${esc(t.id)}">
                  <div class="ms-tpl-cat">${esc(t.category)}</div>
                  <div class="ms-tpl-name">${esc(t.name)}</div>
                </button>
              `).join('')}
            </div>
            <div style="font-size:11.5px; color:#94a3b8; margin-top:6px;">${esc(curTpl.desc)}</div>
          </div>

          <div>
            <span class="ms-label">โทนสี (Theme)</span>
            <div class="ms-swatches">
              ${MOTION_THEMES.map(th => `
                <button type="button" class="ms-swatch ${msState.themeId === th.id ? 'active' : ''}" data-ms-theme="${esc(th.id)}" title="${esc(th.name)}"
                  style="background:linear-gradient(135deg, ${th.bg} 45%, ${th.accent} 45%, ${th.accent2});"></button>
              `).join('')}
            </div>
          </div>

          <div>
            <label class="ms-label" for="msTypoSelect">ลูกเล่นการขึ้นฟอนต์ (Kinetic Typography)</label>
            <select id="msTypoSelect" class="ms-select">
              ${TYPO_STYLES.map(s => `<option value="${esc(s.id)}" ${msState.typoStyle === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="ms-label">ป้ายหัวข้อ (Badge / อันดับ)</label>
            <input id="msBadgeInput" class="ms-input" value="${esc(msState.badge)}" />
          </div>
          <div>
            <label class="ms-label">พาดหัวหลัก (Title)</label>
            <input id="msTitleInput" class="ms-input" value="${esc(msState.title)}" />
          </div>
          <div>
            <label class="ms-label">ข้อความไฮไลท์ / ตัวเลข KPI</label>
            <input id="msHighlightInput" class="ms-input" value="${esc(msState.highlight)}" />
          </div>
          <div>
            <label class="ms-label">คำอธิบายรอง (Subtitle)</label>
            <input id="msSubtitleInput" class="ms-input" value="${esc(msState.subtitle)}" />
          </div>
          <div>
            <label class="ms-label">รายการย่อย (1 บรรทัด = 1 การ์ด/จุดเด่น)</label>
            <textarea id="msItemsInput" class="ms-textarea" rows="3">${esc(msState.itemsText)}</textarea>
          </div>
        ` : `
          <div>
            <span class="ms-label">สูตร Prompt สไตล์ prompt-motion.com (คลิกเพื่อเติม)</span>
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
              ${PROMPT_MOTION_RECIPES.map(r => `
                <button type="button" class="ms-recipe-chip" data-ms-recipe="${esc(r.id)}">${esc(r.name)}</button>
              `).join('')}
            </div>
            <label class="ms-label">คำสั่งสร้างโมชั่นกราฟิก (ไทย หรือ อังกฤษ)</label>
            <textarea id="msAiPromptInput" class="ms-textarea" rows="5" placeholder="บรรยายโมชั่นกราฟิกที่ต้องการ หรือวาง Prompt จาก prompt-motion.com...">${esc(msState.aiPrompt)}</textarea>
            <button id="msGenCodeBtn" class="ms-btn accent" style="width:100%; margin-top:8px;" ${msState.generatingAi ? 'disabled' : ''}>
              ${msState.generatingAi ? '⏳ กำลังให้ AI เขียนโค้ดโมชั่น...' : '⚡ ให้ AI สร้างโมชั่นกราฟิก'}
            </button>
          </div>
        `}

        <div class="ms-row">
          <div>
            <label class="ms-label">สัดส่วน</label>
            <select id="msRatioSelect" class="ms-select">
              <option value="16:9" ${msState.aspectRatio === '16:9' ? 'selected' : ''}>16:9 แนวนอน (YouTube)</option>
              <option value="9:16" ${msState.aspectRatio === '9:16' ? 'selected' : ''}>9:16 แนวตั้ง (Reels/TikTok)</option>
            </select>
          </div>
          <div>
            <label class="ms-label">ความยาว (วินาที)</label>
            <input id="msDurInput" class="ms-input" type="number" min="2" max="15" step="0.5" value="${msState.duration}" />
          </div>
        </div>

        <div class="ms-check-row">
          <label><input id="msSfxCheck" type="checkbox" ${msState.sfxEnabled ? 'checked' : ''} /> 🔊 ใส่เสียง SFX อัตโนมัติ (Whoosh/Pop)</label>
          <label><input id="msTransCheck" type="checkbox" ${msState.transparent ? 'checked' : ''} /> 🏁 พื้นใส (Overlay วางทับคลิป)</label>
        </div>

        <div style="display:flex; flex-direction:column; gap:8px; margin-top:4px;">
          <button id="msRenderMp4Btn" class="ms-btn primary" style="width:100%;" ${isBusy ? 'disabled' : ''}>
            ${isBusy ? '⏳ กำลังเรนเดอร์ 30fps...' : (msState.transparent ? '🎬 เรนเดอร์ Overlay พื้นใส (.webm Alpha)' : '🎬 เรนเดอร์ MP4 1080p 30fps + SFX')}
          </button>
        </div>
      </aside>

      <section class="ms-main">
        <div class="ms-stage-wrap">
          <div id="msStageBox" class="ms-stage-box ${msState.aspectRatio === '9:16' ? 'is-vert' : ''}">
            <iframe id="msPreviewIframe" class="ms-iframe" sandbox="allow-scripts"></iframe>
          </div>
          <div class="ms-controls">
            <button id="msPlayPauseBtn" class="ms-btn">${msState.playing ? '⏸ หยุด' : '▶ เล่น'}</button>
            <button id="msReplayBtn" class="ms-btn">↻ เล่นใหม่</button>
            <input id="msScrubRange" class="ms-scrub" type="range" min="0" max="${msState.duration}" step="0.03" value="${msState.currentTime}" />
            <span id="msTimeLabel" style="font-size:12px; color:#94a3b8; min-width:84px; text-align:right;">${Number(msState.currentTime).toFixed(2)}s / ${Number(msState.duration).toFixed(1)}s</span>
          </div>
          ${msState.renderJob && msState.renderJob.stepLabel ? `
            <div id="msStatusBar" class="ms-status-bar">
              ${msState.renderJob.percent || 0}% — ${esc(msState.renderJob.stepLabel)}
            </div>
          ` : ''}
        </div>

        <div class="ms-clips">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <strong style="font-size:14px;">คลังคลิปโมชั่นที่เรนเดอร์ไว้ (${msState.clips.length})</strong>
            ${msState.episodes.length ? `
              <div style="display:flex; align-items:center; gap:6px; font-size:12px; color:#94a3b8;">
                <span>แทรกเข้า Episode:</span>
                <select id="msAttachEpSelect" class="ms-select" style="width:auto; padding:4px 8px;">
                  ${msState.episodes.map(ep => `<option value="${esc(ep.id)}" ${msState.selectedAttachEp === ep.id ? 'selected' : ''}>${esc(ep.title)}</option>`).join('')}
                </select>
              </div>
            ` : ''}
          </div>
          ${msState.clips.length === 0 ? `
            <div style="padding:18px; text-align:center; color:#64748b; font-size:13px;">
              ยังไม่มีคลิปโมชั่น — ปรับข้อความทางซ้ายแล้วกด "เรนเดอร์ MP4 1080p 30fps + SFX" ได้เลย
            </div>
          ` : `
            <div class="ms-clip-grid">
              ${msState.clips.map(c => `
                <div class="ms-clip-card">
                  <video src="${esc(c.url)}" controls muted loop playsinline></video>
                  <div class="ms-clip-meta">
                    <div style="font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(c.title || c.templateId)}</div>
                    <div style="color:#94a3b8; font-size:11px;">${c.transparent ? 'WebM Alpha พื้นใส' : 'MP4 1080p'} · ${c.duration}s ${c.sfxEnabled ? '· 🔊 SFX' : ''}</div>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                      <a class="ms-btn" style="padding:4px 8px; font-size:11px; text-decoration:none;" href="${esc(c.url)}" download="${esc(c.fileName)}">⬇ โหลด</a>
                      ${!c.transparent && msState.episodes.length ? `<button class="ms-btn primary ms-attach-btn" data-clip-id="${esc(c.id)}" style="padding:4px 8px; font-size:11px;">➕ ใส่ซีนแรก</button>` : ''}
                      <button class="ms-btn ms-del-clip" data-clip-id="${esc(c.id)}" style="padding:4px 8px; font-size:11px;">ลบ</button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </section>
    </div>
  `;

  bindModalEvents();
  requestAnimationFrame(updatePreviewFrame);
}

function bindModalEvents() {
  document.getElementById('msCloseBtn')?.addEventListener('click', () => {
    msState.open = false;
    renderModal();
  });

  modalRoot.querySelectorAll('[data-ms-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      msState.tab = btn.dataset.msTab;
      renderModal();
    });
  });

  modalRoot.querySelectorAll('[data-ms-tpl]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.msTpl;
      const tpl = MOTION_TEMPLATES.find(t => t.id === id);
      if (!tpl) return;
      msState.templateId = id;
      msState.duration = tpl.defaultDuration || 6;
      msState.badge = tpl.defaults.badge || '';
      msState.title = tpl.defaults.title || '';
      msState.highlight = tpl.defaults.highlight || '';
      msState.subtitle = tpl.defaults.subtitle || '';
      msState.itemsText = (tpl.defaults.items || []).join('\n');
      msState.transparent = id === 'callout_lower_third';
      renderModal();
    });
  });

  modalRoot.querySelectorAll('[data-ms-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      msState.themeId = btn.dataset.msTheme;
      renderModal();
    });
  });

  modalRoot.querySelectorAll('[data-ms-recipe]').forEach(btn => {
    btn.addEventListener('click', () => {
      const rec = PROMPT_MOTION_RECIPES.find(r => r.id === btn.dataset.msRecipe);
      if (rec) {
        msState.aiPrompt = rec.prompt;
        const ta = document.getElementById('msAiPromptInput');
        if (ta) ta.value = rec.prompt;
      }
    });
  });

  const liveBind = (id, key) => {
    document.getElementById(id)?.addEventListener('input', (e) => {
      msState[key] = e.target.value;
      updatePreviewFrame();
    });
  };
  liveBind('msBadgeInput', 'badge');
  liveBind('msTitleInput', 'title');
  liveBind('msHighlightInput', 'highlight');
  liveBind('msSubtitleInput', 'subtitle');
  liveBind('msItemsInput', 'itemsText');
  document.getElementById('msAiPromptInput')?.addEventListener('input', (e) => { msState.aiPrompt = e.target.value; });
  document.getElementById('msTypoSelect')?.addEventListener('change', (e) => { msState.typoStyle = e.target.value; updatePreviewFrame(); });
  document.getElementById('msRatioSelect')?.addEventListener('change', (e) => { msState.aspectRatio = e.target.value; renderModal(); });
  document.getElementById('msDurInput')?.addEventListener('change', (e) => { msState.duration = Math.max(2, Math.min(15, Number(e.target.value) || 6)); renderModal(); });
  document.getElementById('msSfxCheck')?.addEventListener('change', (e) => { msState.sfxEnabled = e.target.checked; });
  document.getElementById('msTransCheck')?.addEventListener('change', (e) => { msState.transparent = e.target.checked; renderModal(); });
  document.getElementById('msAttachEpSelect')?.addEventListener('change', (e) => { msState.selectedAttachEp = e.target.value; });

  document.getElementById('msPlayPauseBtn')?.addEventListener('click', () => {
    msState.playing = !msState.playing;
    const iframe = document.getElementById('msPreviewIframe');
    const win = iframe?.contentWindow;
    if (win) {
      if (msState.playing) win.__playMotion && win.__playMotion(msState.currentTime);
      else win.__pauseMotion && win.__pauseMotion();
    }
    const btn = document.getElementById('msPlayPauseBtn');
    if (btn) btn.textContent = msState.playing ? '⏸ หยุด' : '▶ เล่น';
  });

  document.getElementById('msReplayBtn')?.addEventListener('click', () => {
    msState.playing = true;
    msState.currentTime = 0;
    const win = document.getElementById('msPreviewIframe')?.contentWindow;
    if (win && win.__playMotion) win.__playMotion(0);
    const btn = document.getElementById('msPlayPauseBtn');
    if (btn) btn.textContent = '⏸ หยุด';
  });

  document.getElementById('msScrubRange')?.addEventListener('input', (e) => {
    msState.playing = false;
    msState.currentTime = Number(e.target.value || 0);
    const win = document.getElementById('msPreviewIframe')?.contentWindow;
    if (win) {
      win.__pauseMotion && win.__pauseMotion();
      win.__setMotionTime && win.__setMotionTime(msState.currentTime);
    }
    const lbl = document.getElementById('msTimeLabel');
    if (lbl) lbl.textContent = `${msState.currentTime.toFixed(2)}s / ${Number(msState.duration).toFixed(1)}s`;
    const btn = document.getElementById('msPlayPauseBtn');
    if (btn) btn.textContent = '▶ เล่น';
  });

  document.getElementById('msGenCodeBtn')?.addEventListener('click', async () => {
    if (!msState.aiPrompt.trim()) return showMsToast('กรุณาใส่คำสั่ง Prompt ก่อนครับ');
    msState.generatingAi = true;
    renderModal();
    try {
      const res = await msApi('/api/motion/generate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: msState.aiPrompt,
          aspectRatio: msState.aspectRatio,
          duration: msState.duration,
          transparent: msState.transparent,
        }),
      });
      msState.customHtml = res.html;
      msState.playing = true;
      showMsToast('AI สร้างโค้ดโมชั่นกราฟิกเรียบร้อย! กดเรนเดอร์ได้เลย');
    } catch (err) {
      showMsToast(`สร้างโมชั่นไม่สำเร็จ: ${err.message}`);
    } finally {
      msState.generatingAi = false;
      renderModal();
    }
  });

  document.getElementById('msRenderMp4Btn')?.addEventListener('click', async () => {
    const cfg = getCurrentConfig();
    if (cfg.templateId === 'custom_prompt_motion' && !cfg.customHtml) {
      return showMsToast('กรุณากด "ให้ AI สร้างโมชั่นกราฟิก" ก่อนเรนเดอร์ครับ');
    }
    msState.renderJob = { state: 'running', percent: 5, stepLabel: 'กำลังส่งคำสั่งเรนเดอร์ 30fps...' };
    renderModal();
    try {
      const res = await msApi('/api/motion/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cfg),
      });
      pollMotionJob(res.jobId);
    } catch (err) {
      msState.renderJob = { state: 'error', percent: 0, stepLabel: err.message };
      showMsToast(`เรนเดอร์ไม่สำเร็จ: ${err.message}`);
      renderModal();
    }
  });

  modalRoot.querySelectorAll('.ms-del-clip').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await msApi(`/api/motion/clips/${encodeURIComponent(btn.dataset.clipId)}`, { method: 'DELETE' });
        await loadMotionData();
        showMsToast('ลบคลิปโมชั่นเรียบร้อย');
      } catch (err) {
        showMsToast(err.message);
      }
    });
  });

  modalRoot.querySelectorAll('.ms-attach-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!msState.selectedAttachEp) return showMsToast('ยังไม่มี Episode ให้แทรกคลิป');
      try {
        await msApi('/api/motion/attach-to-episode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clipId: btn.dataset.clipId,
            episodeId: msState.selectedAttachEp,
          }),
        });
        showMsToast('แนบคลิปโมชั่นเข้าซีนใน Episode เรียบร้อยแล้ว!');
      } catch (err) {
        showMsToast(`แนบคลิปไม่สำเร็จ: ${err.message}`);
      }
    });
  });
}

function mountTopbarButton() {
  if (document.getElementById('openMotionStudioBtn')) return;
  const groups = document.querySelectorAll('.topbar .topbar-group');
  const target = groups[groups.length - 1];
  if (!target) return;
  const btn = document.createElement('button');
  btn.id = 'openMotionStudioBtn';
  btn.className = 'btn ms-launch-btn';
  btn.type = 'button';
  btn.innerHTML = '<span>✨ Motion Studio</span>';
  btn.addEventListener('click', () => {
    msState.open = true;
    loadMotionData();
    renderModal();
  });
  target.prepend(btn);
}

injectStyles();
mountTopbarButton();
const observer = new MutationObserver(() => mountTopbarButton());
observer.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
window.addEventListener('resize', scalePreviewOnly);
