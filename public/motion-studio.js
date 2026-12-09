import {
  MOTION_TEMPLATES,
  MOTION_THEMES,
  TYPO_STYLES,
  PROMPT_MOTION_RECIPES,
  renderMotionGraphicHtml,
} from '/shared/motion-presets.js';

const msState = {
  open: false,
  tab: 'templates', // 'templates' | 'prompt'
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
  autoAttachAfterRender: true,
  creatingDemo: false,
  attachingClipId: '',
  clips: [],
  episodes: [],
  episodeScenes: [],
  loadingScenes: false,
  selectedAttachEp: '',
  selectedAttachScene: '',
  // Interactive Layer Editor state
  layerState: {}, // { [layerId]: { x, y, scale, hidden } }
  extraLayers: [], // [{ id, text, style }]
  discoveredLayers: [],
  selectedLayerId: '',
  newLayerText: '',
  newLayerStyle: 'pill',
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
  window.__msToastTimer = setTimeout(() => el.classList.add('hidden'), 4200);
}

async function msApi(url, opts = {}) {
  const r = await fetch(url, opts);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  return j;
}

function detectActiveEditorContext() {
  const activeSceneEl = document.querySelector('.scene-item.active[data-scene-id]')
    || document.querySelector('.tl-seg.active[data-scene-id]');
  const activeSceneId = activeSceneEl?.dataset?.sceneId || '';
  const activeSceneTitle = activeSceneEl?.querySelector('.scene-item-title')?.textContent?.trim() || '';
  const epTitleInput = document.getElementById('epTitleInput');
  const activeEpTitle = epTitleInput ? epTitleInput.value.trim() : '';
  const lastEpId = sessionStorage.getItem('ms_last_ep_id') || '';
  return {
    inEditor: Boolean(epTitleInput || activeSceneEl),
    activeEpId: lastEpId,
    activeEpTitle,
    activeSceneId,
    activeSceneTitle,
  };
}

function getSelectedSceneMeta() {
  const idx = msState.episodeScenes.findIndex(s => s.id === msState.selectedAttachScene);
  if (idx >= 0) {
    const sc = msState.episodeScenes[idx];
    const label = sc.sectionTag || sc.data?.title || sc.layout || `ซีน ${idx + 1}`;
    return { idx, sc, shortLabel: `ซีน ${idx + 1}`, fullLabel: `ซีน ${idx + 1}: ${label}` };
  }
  if (msState.episodeScenes.length > 0) {
    const sc = msState.episodeScenes[0];
    const label = sc.sectionTag || sc.data?.title || sc.layout || 'ซีน 1';
    return { idx: 0, sc, shortLabel: 'ซีน 1', fullLabel: `ซีน 1: ${label}` };
  }
  return { idx: -1, sc: null, shortLabel: 'ซีนที่เลือก', fullLabel: 'ยังไม่มีซีน' };
}

function postToPreview(msg) {
  const iframe = document.getElementById('msPreviewIframe');
  try { iframe?.contentWindow?.postMessage(msg, '*'); } catch {}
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
    .ms-scene-cta {
      background: linear-gradient(135deg, #f97316 0%, #ec4899 100%) !important;
      color: #fff !important; border: none !important; font-weight: 700 !important;
      display: inline-flex; align-items: center; gap: 6px;
      box-shadow: 0 3px 10px rgba(249, 115, 22, 0.3);
    }
    .ms-overlay {
      position: fixed; inset: 0; z-index: 9990;
      background: #0b1120; color: #f8fafc;
      display: flex; flex-direction: column;
      font-family: 'IBM Plex Sans Thai', 'Prompt', sans-serif;
    }
    .ms-overlay.hidden { display: none; }
    .ms-topbar {
      height: 54px; padding: 0 18px; background: #0f172a;
      border-bottom: 1px solid rgba(148,163,184,0.18);
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      flex-shrink: 0;
    }
    .ms-brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 16px; }
    .ms-pill {
      padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700;
      background: rgba(249,115,22,0.18); color: #fb923c; border: 1px solid rgba(249,115,22,0.4);
    }
    .ms-target-bar {
      padding: 9px 18px; background: linear-gradient(90deg, rgba(249,115,22,0.14), rgba(99,102,241,0.12));
      border-bottom: 1px solid rgba(249,115,22,0.32);
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      flex-shrink: 0;
    }
    .ms-target-group { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 13px; }
    .ms-target-label { font-weight: 700; color: #fdba74; white-space: nowrap; }
    .ms-target-select {
      background: #0f172a; color: #f8fafc; border: 1px solid rgba(251,146,60,0.45);
      border-radius: 8px; padding: 6px 10px; font-size: 13px; font-family: inherit; max-width: 260px;
    }
    .ms-body { flex: 1; display: grid; grid-template-columns: 340px 1fr 290px; min-height: 0; }
    .ms-sidebar {
      background: #0f172a; border-right: 1px solid rgba(148,163,184,0.16);
      overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 12px;
    }
    .ms-layers-rail {
      background: #0f172a; border-left: 1px solid rgba(148,163,184,0.16);
      overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 12px;
    }
    .ms-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #020617; padding: 4px; border-radius: 10px; }
    .ms-tab {
      border: none; padding: 8px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 12.5px;
      background: transparent; color: #94a3b8;
    }
    .ms-tab.active { background: #f97316; color: #fff; }
    .ms-label { font-size: 12px; font-weight: 600; color: #cbd5e1; margin-bottom: 4px; display: block; }
    .ms-input, .ms-select, .ms-textarea {
      width: 100%; background: #1e293b; color: #f8fafc; border: 1px solid rgba(148,163,184,0.25);
      border-radius: 8px; padding: 7px 10px; font-size: 13px; font-family: inherit;
    }
    .ms-tpl-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; max-height: 195px; overflow-y: auto; padding-right: 2px; }
    .ms-tpl-card {
      text-align: left; padding: 7px 9px; border-radius: 9px; cursor: pointer;
      background: #1e293b; border: 1.5px solid rgba(148,163,184,0.18); color: #e2e8f0;
    }
    .ms-tpl-card.active { border-color: #f97316; background: rgba(249,115,22,0.14); }
    .ms-tpl-cat { font-size: 9.5px; color: #fb923c; font-weight: 700; text-transform: uppercase; }
    .ms-tpl-name { font-size: 11.5px; font-weight: 700; margin-top: 2px; line-height: 1.25; }
    .ms-swatches { display: flex; gap: 8px; flex-wrap: wrap; }
    .ms-swatch {
      width: 28px; height: 28px; border-radius: 8px; cursor: pointer;
      border: 2px solid transparent; transition: transform .15s;
    }
    .ms-swatch.active { border-color: #fff; transform: scale(1.1); }
    .ms-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .ms-check-row { display: flex; gap: 12px; flex-wrap: wrap; font-size: 12px; color: #cbd5e1; }
    .ms-check-row label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
    .ms-main {
      display: flex; flex-direction: column; padding: 14px 18px; gap: 14px; overflow-y: auto; min-height: 0;
    }
    .ms-stage-wrap {
      background: #020617; border: 1px solid rgba(148,163,184,0.2); border-radius: 14px;
      padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 10px;
    }
    .ms-stage-hint {
      width: 100%; max-width: 920px; display: flex; justify-content: space-between; align-items: center;
      font-size: 12px; color: #94a3b8; gap: 8px; flex-wrap: wrap;
    }
    .ms-stage-box {
      position: relative; width: 100%; max-width: 920px; aspect-ratio: 16 / 9;
      background: repeating-conic-gradient(#1e293b 0% 25%, #0f172a 0% 50%) 50% / 20px 20px;
      border-radius: 10px; overflow: hidden; border: 1px solid rgba(148,163,184,0.25);
    }
    .ms-stage-box.is-vert { max-width: 320px; aspect-ratio: 9 / 16; }
    .ms-iframe {
      position: absolute; top: 0; left: 0; border: 0; transform-origin: top left;
      pointer-events: auto;
    }
    .ms-controls {
      width: 100%; max-width: 920px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    }
    .ms-btn {
      padding: 7px 12px; border-radius: 8px; border: 1px solid rgba(148,163,184,0.25);
      background: #1e293b; color: #f8fafc; font-size: 12.5px; font-weight: 600; cursor: pointer;
    }
    .ms-btn.primary { background: #f97316; border-color: #f97316; color: #fff; }
    .ms-btn.success { background: #10b981; border-color: #10b981; color: #022c22; font-weight: 700; }
    .ms-btn.accent { background: #6366f1; border-color: #6366f1; color: #fff; }
    .ms-btn.danger { background: rgba(239,68,68,0.18); border-color: rgba(239,68,68,0.5); color: #fca5a5; }
    .ms-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .ms-scrub { flex: 1; min-width: 120px; accent-color: #f97316; }
    .ms-status-bar {
      width: 100%; max-width: 920px; padding: 10px 14px; border-radius: 10px;
      background: rgba(249,115,22,0.14); border: 1px solid rgba(249,115,22,0.4);
      font-size: 13px; color: #fed7aa;
    }
    .ms-clips {
      background: #0f172a; border: 1px solid rgba(148,163,184,0.16); border-radius: 12px; padding: 14px;
    }
    .ms-clip-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; margin-top: 10px; }
    .ms-clip-card {
      background: #1e293b; border: 1px solid rgba(148,163,184,0.2); border-radius: 10px; overflow: hidden;
      display: flex; flex-direction: column;
    }
    .ms-clip-card video { width: 100%; aspect-ratio: 16/9; background: #020617; object-fit: cover; }
    .ms-clip-meta { padding: 9px; font-size: 12px; display: flex; flex-direction: column; gap: 6px; }
    .ms-recipe-chip {
      padding: 5px 9px; border-radius: 999px; font-size: 11.5px; cursor: pointer;
      background: #1e293b; border: 1px solid rgba(148,163,184,0.25); color: #e2e8f0;
    }
    .ms-recipe-chip:hover { border-color: #f97316; color: #fb923c; }
    .ms-layer-list { display: flex; flex-direction: column; gap: 6px; }
    .ms-layer-row {
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      padding: 7px 9px; border-radius: 9px; background: #1e293b;
      border: 1.5px solid rgba(148,163,184,0.16); cursor: pointer; font-size: 12px;
    }
    .ms-layer-row.active { border-color: #f97316; background: rgba(249,115,22,0.15); }
    .ms-layer-row.is-hidden { opacity: 0.48; }
    .ms-layer-name { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 600; }
    .ms-icon-btn {
      border: none; background: rgba(15,23,42,0.7); color: #cbd5e1; border-radius: 6px;
      padding: 3px 6px; cursor: pointer; font-size: 12px;
    }
    .ms-icon-btn:hover { background: #334155; color: #fff; }
    .ms-icon-btn.del:hover { background: #ef4444; color: #fff; }
    .ms-layer-box {
      background: #020617; border: 1px solid rgba(249,115,22,0.35); border-radius: 10px;
      padding: 10px; display: flex; flex-direction: column; gap: 8px;
    }
    @media (max-width: 1180px) { .ms-body { grid-template-columns: 320px 1fr; } .ms-layers-rail { grid-column: 1 / -1; border-left: none; border-top: 1px solid rgba(148,163,184,0.16); } }
    @media (max-width: 820px) { .ms-body { grid-template-columns: 1fr; } }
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
    layerState: msState.layerState,
    extraLayers: msState.extraLayers,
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
  iframe.srcdoc = renderMotionGraphicHtml(cfg, {
    autoPlay: msState.playing,
    interactive: true,
    selectedLayerId: msState.selectedLayerId,
  });
}

function scalePreviewOnly() {
  const box = document.getElementById('msStageBox');
  const iframe = document.getElementById('msPreviewIframe');
  if (!box || !iframe) return;
  const W = msState.aspectRatio === '9:16' ? 1080 : 1920;
  iframe.style.transform = `scale(${box.clientWidth / W})`;
}

function getLayerTransform(id) {
  const st = msState.layerState[id] || {};
  return {
    x: Number(st.x || 0),
    y: Number(st.y || 0),
    scale: Number(st.scale || 1),
    hidden: Boolean(st.hidden),
  };
}

function setLayerTransform(id, patch, syncIframe = true) {
  const cur = getLayerTransform(id);
  const next = { ...cur, ...patch };
  msState.layerState[id] = next;
  if (syncIframe) {
    postToPreview({ type: 'ms:apply-layer', id, ...next });
  }
  renderLayerRailOnly();
}

function renderLayerRailOnly() {
  const rail = document.getElementById('msLayersRail');
  if (!rail) return;

  const layers = msState.discoveredLayers;
  const selLayer = layers.find(l => l.id === msState.selectedLayerId);
  const selTr = selLayer ? getLayerTransform(selLayer.id) : null;
  const hiddenCount = layers.filter(l => getLayerTransform(l.id).hidden).length;

  rail.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
      <strong style="font-size:14px;">🧩 เลเยอร์ (${layers.length})</strong>
      <button id="msResetAllLayersBtn" class="ms-btn" style="padding:4px 8px; font-size:11px;" title="คืนค่าตำแหน่งและแสดงเลเยอร์ที่ลบทั้งหมด">↺ รีเซ็ตทั้งหมด</button>
    </div>

    <div style="background:#020617; border:1px solid rgba(148,163,184,0.2); border-radius:10px; padding:9px; display:flex; flex-direction:column; gap:6px;">
      <span class="ms-label" style="margin:0;">➕ เพิ่มเลเยอร์ข้อความใหม่</span>
      <input id="msNewLayerText" class="ms-input" placeholder="พิมพ์ข้อความ เช่น ปักหมุดเลย!" value="${esc(msState.newLayerText)}" />
      <div style="display:flex; gap:6px;">
        <select id="msNewLayerStyle" class="ms-select" style="flex:1; padding:5px 8px; font-size:12px;">
          <option value="pill" ${msState.newLayerStyle === 'pill' ? 'selected' : ''}>ป้ายสีเด่น (Pill)</option>
          <option value="title" ${msState.newLayerStyle === 'title' ? 'selected' : ''}>ตัวอักษรลอยใหญ่</option>
          <option value="glass" ${msState.newLayerStyle === 'glass' ? 'selected' : ''}>การ์ดกระจก</option>
        </select>
        <button id="msAddLayerBtn" class="ms-btn primary" style="padding:5px 10px; font-size:12px;">เพิ่ม</button>
      </div>
    </div>

    ${selLayer && selTr ? `
      <div class="ms-layer-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="font-size:12px; font-weight:700; color:#fdba74; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(selLayer.name)}</span>
          <button id="msSelResetBtn" class="ms-icon-btn" title="รีเซ็ตตำแหน่งนี้">↺ 0,0</button>
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; font-size:11.5px; color:#cbd5e1;">
            <span>ขนาด (Scale)</span>
            <span id="msSelScaleVal">${Math.round(selTr.scale * 100)}%</span>
          </div>
          <input id="msSelScaleRange" type="range" min="0.4" max="2.2" step="0.05" value="${selTr.scale}" style="width:100%; accent-color:#f97316;" />
        </div>
        <div class="ms-row">
          <div>
            <label class="ms-label" style="font-size:11px;">ตำแหน่ง X (px)</label>
            <input id="msSelXInput" class="ms-input" type="number" step="10" value="${Math.round(selTr.x)}" style="padding:5px 8px; font-size:12px;" />
          </div>
          <div>
            <label class="ms-label" style="font-size:11px;">ตำแหน่ง Y (px)</label>
            <input id="msSelYInput" class="ms-input" type="number" step="10" value="${Math.round(selTr.y)}" style="padding:5px 8px; font-size:12px;" />
          </div>
        </div>
        <div style="display:flex; gap:6px;">
          <button id="msSelToggleHideBtn" class="ms-btn" style="flex:1; padding:5px 8px; font-size:11.5px;">
            ${selTr.hidden ? '👁 แสดงเลเยอร์นี้' : '🙈 ซ่อนไว้ก่อน'}
          </button>
          <button id="msSelDeleteBtn" class="ms-btn danger" style="padding:5px 10px; font-size:11.5px;">🗑 ลบ</button>
        </div>
      </div>
    ` : `
      <div style="font-size:11.5px; color:#94a3b8; background:rgba(30,41,59,0.5); padding:8px 10px; border-radius:8px;">
        คลิกเลเยอร์ด้านล่าง หรือคลิกลากตัวหนังสือบนจอพรีวิวเพื่อปรับตำแหน่งและขนาด
      </div>
    `}

    <div class="ms-layer-list">
      ${layers.map(l => {
        const tr = getLayerTransform(l.id);
        const isSel = msState.selectedLayerId === l.id;
        const moved = tr.x !== 0 || tr.y !== 0 || tr.scale !== 1;
        return `
          <div class="ms-layer-row ${isSel ? 'active' : ''} ${tr.hidden ? 'is-hidden' : ''}" data-layer-pick="${esc(l.id)}">
            <div class="ms-layer-name" title="${esc(l.name)}">
              ${esc(l.name)}
              ${moved ? `<span style="color:#fb923c; font-size:10px; margin-left:4px;">(${Math.round(tr.x)},${Math.round(tr.y)})</span>` : ''}
            </div>
            <button type="button" class="ms-icon-btn" data-layer-eye="${esc(l.id)}" title="${tr.hidden ? 'แสดงเลเยอร์' : 'ซ่อนเลเยอร์'}">${tr.hidden ? '🙈' : '👁'}</button>
            <button type="button" class="ms-icon-btn del" data-layer-del="${esc(l.id)}" title="ลบเลเยอร์นี้">🗑</button>
          </div>
        `;
      }).join('')}
    </div>

    ${hiddenCount > 0 ? `
      <div style="font-size:11.5px; color:#94a3b8; text-align:center;">
        ซ่อน/ลบอยู่ ${hiddenCount} เลเยอร์ — กด 🙈 หรือ "↺ รีเซ็ตทั้งหมด" เพื่อกู้คืน
      </div>
    ` : ''}
  `;

  bindLayerRailEvents();
}

function bindLayerRailEvents() {
  const rail = document.getElementById('msLayersRail');
  if (!rail) return;

  document.getElementById('msNewLayerText')?.addEventListener('input', (e) => {
    msState.newLayerText = e.target.value;
  });
  document.getElementById('msNewLayerStyle')?.addEventListener('change', (e) => {
    msState.newLayerStyle = e.target.value;
  });
  document.getElementById('msAddLayerBtn')?.addEventListener('click', () => {
    const txt = (msState.newLayerText || '').trim();
    if (!txt) return showMsToast('กรุณาพิมพ์ข้อความก่อนกดเพิ่มเลเยอร์ครับ');
    const id = `extra_${Date.now().toString(36)}`;
    msState.extraLayers.push({ id, text: txt, style: msState.newLayerStyle });
    msState.selectedLayerId = id;
    msState.newLayerText = '';
    updatePreviewFrame();
    renderLayerRailOnly();
    showMsToast('เพิ่มเลเยอร์ข้อความใหม่แล้ว! ลากย้ายบนจอได้เลย');
  });

  document.getElementById('msResetAllLayersBtn')?.addEventListener('click', () => {
    msState.layerState = {};
    msState.selectedLayerId = '';
    updatePreviewFrame();
    showMsToast('รีเซ็ตตำแหน่งและกู้คืนเลเยอร์ทั้งหมดเรียบร้อย');
  });

  rail.querySelectorAll('[data-layer-pick]').forEach(row => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const id = row.dataset.layerPick;
      msState.selectedLayerId = id;
      postToPreview({ type: 'ms:select-layer', id });
      renderLayerRailOnly();
    });
  });

  rail.querySelectorAll('[data-layer-eye]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.layerEye;
      const cur = getLayerTransform(id);
      setLayerTransform(id, { hidden: !cur.hidden }, true);
    });
  });

  rail.querySelectorAll('[data-layer-del]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteLayerById(btn.dataset.layerDel);
    });
  });

  document.getElementById('msSelScaleRange')?.addEventListener('input', (e) => {
    const sc = Number(e.target.value || 1);
    const lbl = document.getElementById('msSelScaleVal');
    if (lbl) lbl.textContent = `${Math.round(sc * 100)}%`;
    if (msState.selectedLayerId) {
      const cur = getLayerTransform(msState.selectedLayerId);
      msState.layerState[msState.selectedLayerId] = { ...cur, scale: sc };
      postToPreview({ type: 'ms:apply-layer', id: msState.selectedLayerId, ...msState.layerState[msState.selectedLayerId] });
    }
  });

  document.getElementById('msSelXInput')?.addEventListener('input', (e) => {
    if (!msState.selectedLayerId) return;
    const x = Number(e.target.value || 0);
    const cur = getLayerTransform(msState.selectedLayerId);
    msState.layerState[msState.selectedLayerId] = { ...cur, x };
    postToPreview({ type: 'ms:apply-layer', id: msState.selectedLayerId, ...msState.layerState[msState.selectedLayerId] });
  });

  document.getElementById('msSelYInput')?.addEventListener('input', (e) => {
    if (!msState.selectedLayerId) return;
    const y = Number(e.target.value || 0);
    const cur = getLayerTransform(msState.selectedLayerId);
    msState.layerState[msState.selectedLayerId] = { ...cur, y };
    postToPreview({ type: 'ms:apply-layer', id: msState.selectedLayerId, ...msState.layerState[msState.selectedLayerId] });
  });

  document.getElementById('msSelResetBtn')?.addEventListener('click', () => {
    if (!msState.selectedLayerId) return;
    setLayerTransform(msState.selectedLayerId, { x: 0, y: 0, scale: 1, hidden: false }, true);
  });

  document.getElementById('msSelToggleHideBtn')?.addEventListener('click', () => {
    if (!msState.selectedLayerId) return;
    const cur = getLayerTransform(msState.selectedLayerId);
    setLayerTransform(msState.selectedLayerId, { hidden: !cur.hidden }, true);
  });

  document.getElementById('msSelDeleteBtn')?.addEventListener('click', () => {
    if (!msState.selectedLayerId) return;
    deleteLayerById(msState.selectedLayerId);
  });
}

function deleteLayerById(id) {
  const isExtra = msState.extraLayers.some(ex => ex.id === id);
  if (isExtra) {
    msState.extraLayers = msState.extraLayers.filter(ex => ex.id !== id);
    delete msState.layerState[id];
    if (msState.selectedLayerId === id) msState.selectedLayerId = '';
    updatePreviewFrame();
    showMsToast('ลบเลเยอร์ข้อความเสริมเรียบร้อย');
  } else {
    setLayerTransform(id, { hidden: true }, true);
    if (msState.selectedLayerId === id) {
      msState.selectedLayerId = '';
      postToPreview({ type: 'ms:select-layer', id: '' });
    }
    renderLayerRailOnly();
    showMsToast('ลบเลเยอร์ออกจากซีนแล้ว (กด 🙈 หรือ รีเซ็ตทั้งหมด เพื่อกู้คืนได้)');
  }
}

async function loadScenesForEpisode(episodeId, preferredSceneId = '') {
  if (!episodeId) {
    msState.episodeScenes = [];
    msState.selectedAttachScene = '';
    return;
  }
  msState.loadingScenes = true;
  try {
    const res = await msApi(`/api/episodes/${encodeURIComponent(episodeId)}`);
    const scenes = res?.episode?.scenes || [];
    msState.episodeScenes = scenes;
    if (preferredSceneId && scenes.some(s => s.id === preferredSceneId)) {
      msState.selectedAttachScene = preferredSceneId;
    } else if (msState.selectedAttachScene && scenes.some(s => s.id === msState.selectedAttachScene)) {
      // keep current selection
    } else {
      msState.selectedAttachScene = scenes[0]?.id || '';
    }
  } catch {
    msState.episodeScenes = [];
    msState.selectedAttachScene = '';
  } finally {
    msState.loadingScenes = false;
  }
}

async function loadMotionData(preferredContext = null) {
  try {
    const [cat, eps] = await Promise.all([
      msApi('/api/motion/catalog'),
      msApi('/api/episodes'),
    ]);
    msState.clips = cat.clips || [];
    msState.episodes = eps.episodes || [];

    const ctx = preferredContext || detectActiveEditorContext();
    let targetEpId = msState.selectedAttachEp;

    if (ctx.inEditor) {
      if (ctx.activeEpId && msState.episodes.some(e => e.id === ctx.activeEpId)) {
        targetEpId = ctx.activeEpId;
      } else if (ctx.activeEpTitle) {
        const byTitle = msState.episodes.find(e => (e.title || '').trim() === ctx.activeEpTitle);
        if (byTitle) targetEpId = byTitle.id;
      }
    }
    if (!targetEpId || !msState.episodes.some(e => e.id === targetEpId)) {
      targetEpId = msState.episodes[0]?.id || '';
    }
    msState.selectedAttachEp = targetEpId;
    await loadScenesForEpisode(targetEpId, ctx.inEditor ? ctx.activeSceneId : msState.selectedAttachScene);
    renderModal();
  } catch (err) {
    showMsToast(`โหลด Motion Studio ไม่สำเร็จ: ${err.message}`);
  }
}

async function attachClipAndJumpToEditor(clipId) {
  if (!msState.selectedAttachEp) {
    showMsToast('กรุณาเลือกตอน (Episode) หรือกดสร้างตอนทดลองก่อนครับ');
    return false;
  }
  const sceneMeta = getSelectedSceneMeta();
  const targetSceneId = msState.selectedAttachScene || sceneMeta.sc?.id || '';
  msState.attachingClipId = clipId;
  renderModal();
  try {
    const res = await msApi('/api/motion/attach-to-episode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clipId,
        episodeId: msState.selectedAttachEp,
        sceneId: targetSceneId || undefined,
        mode: 'overlay',
      }),
    });
    const finalSceneId = res.sceneId || targetSceneId;
    sessionStorage.setItem('ms_last_ep_id', msState.selectedAttachEp);
    sessionStorage.setItem('ms_reopen_target', JSON.stringify({
      episodeId: msState.selectedAttachEp,
      sceneId: finalSceneId,
      ts: Date.now(),
    }));
    showMsToast(`✅ ใส่โมชั่นเข้า ${sceneMeta.shortLabel} แล้ว! กำลังเปิดหน้าตัดต่อ...`);
    msState.open = false;
    msState.attachingClipId = '';
    setTimeout(() => window.location.reload(), 350);
    return true;
  } catch (err) {
    msState.attachingClipId = '';
    showMsToast(`แนบคลิปเข้าซีนไม่สำเร็จ: ${err.message}`);
    renderModal();
    return false;
  }
}

function pollMotionJob(jobId, shouldAutoAttach = false) {
  clearInterval(msState.renderTimer);
  msState.renderTimer = setInterval(async () => {
    try {
      const { status } = await msApi(`/api/motion/jobs/${encodeURIComponent(jobId)}`);
      msState.renderJob = status;
      if (status.state === 'done') {
        clearInterval(msState.renderTimer);
        msState.renderTimer = null;
        await loadMotionData();
        const newClipId = status.item?.id || status.clip?.id || msState.clips[0]?.id;
        if (shouldAutoAttach && newClipId && msState.selectedAttachEp) {
          await attachClipAndJumpToEditor(newClipId);
        } else {
          showMsToast('เรนเดอร์โมชั่นกราฟิกสำเร็จแล้ว! กดปุ่ม "➕ ใส่เข้าซีนที่เลือก" ได้เลย');
        }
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
  }, 1600);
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
  const hasTarget = Boolean(msState.selectedAttachEp && msState.episodeScenes.length > 0);
  const sceneMeta = getSelectedSceneMeta();

  const renderBtnLabel = isBusy
    ? '⏳ กำลังเรนเดอร์ 30fps...'
    : (hasTarget && msState.autoAttachAfterRender
      ? `🎬 เรนเดอร์ + ใส่เข้า "${sceneMeta.shortLabel}" ทันที`
      : (msState.transparent ? '🎬 เรนเดอร์ Overlay พื้นใส (.webm)' : '🎬 เรนเดอร์ MP4 1080p 30fps + SFX'));

  modalRoot.innerHTML = `
    <div class="ms-topbar">
      <div class="ms-brand">
        <span>✨ Motion Graphics Studio</span>
        <span class="ms-pill">PRO · ลากย้ายเลเยอร์ + 30fps + Auto SFX</span>
      </div>
      <div style="display:flex; gap:8px; align-items:center;">
        <button id="msCloseBtn" class="ms-btn">✕ กลับไปหน้าตัดต่อ</button>
      </div>
    </div>

    <div class="ms-target-bar">
      <div class="ms-target-group">
        <span class="ms-target-label">🎯 ปลายทางในตัวตัดต่อ:</span>
        ${msState.episodes.length ? `
          <select id="msAttachEpSelect" class="ms-target-select" title="เลือกตอน (Episode)">
            ${msState.episodes.map(ep => `<option value="${esc(ep.id)}" ${msState.selectedAttachEp === ep.id ? 'selected' : ''}>ตอน: ${esc(ep.title)}</option>`).join('')}
          </select>
          <select id="msAttachSceneSelect" class="ms-target-select" title="เลือกซีนที่จะใส่โมชั่นกราฟิก" ${msState.loadingScenes ? 'disabled' : ''}>
            ${msState.loadingScenes
              ? '<option>กำลังโหลดรายการซีน...</option>'
              : (msState.episodeScenes.length
                ? msState.episodeScenes.map((sc, i) => {
                    const scName = sc.sectionTag || sc.data?.title || sc.layout || `ซีน ${i + 1}`;
                    return `<option value="${esc(sc.id)}" ${msState.selectedAttachScene === sc.id ? 'selected' : ''}>ซีน ${i + 1}: ${esc(scName)}</option>`;
                  }).join('')
                : '<option value="">ตอนนี้ยังไม่มีซีน</option>')}
          </select>
        ` : `
          <span style="color:#cbd5e1;">ยังไม่มีตอน (Episode) ในตัวตัดต่อ</span>
          <button id="msCreateDemoEpBtn" class="ms-btn primary" style="padding:6px 12px; font-size:12.5px;" ${msState.creatingDemo ? 'disabled' : ''}>
            ${msState.creatingDemo ? '⏳ กำลังสร้างตอนทดลอง...' : '➕ สร้างตอนทดลอง (Demo) ทันที'}
          </button>
        `}
      </div>
      ${hasTarget ? `
        <label style="display:flex; align-items:center; gap:6px; font-size:12.5px; color:#e2e8f0; cursor:pointer;">
          <input id="msAutoAttachCheck" type="checkbox" ${msState.autoAttachAfterRender ? 'checked' : ''} />
          <span>⚡ เรนเดอร์เสร็จแล้วใส่เข้า <strong>${esc(sceneMeta.shortLabel)}</strong> และเปิดหน้าตัดต่อให้ทันที</span>
        </label>
      ` : ''}
    </div>

    <div class="ms-body">
      <aside class="ms-sidebar">
        <div class="ms-tabs">
          <button class="ms-tab ${msState.tab === 'templates' ? 'active' : ''}" data-ms-tab="templates">🎨 เทมเพลต (9)</button>
          <button class="ms-tab ${msState.tab === 'prompt' ? 'active' : ''}" data-ms-tab="prompt">⚡ Prompt AI</button>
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
            <div style="font-size:11px; color:#94a3b8; margin-top:5px;">${esc(curTpl.desc)}</div>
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
              <option value="16:9" ${msState.aspectRatio === '16:9' ? 'selected' : ''}>16:9 แนวนอน</option>
              <option value="9:16" ${msState.aspectRatio === '9:16' ? 'selected' : ''}>9:16 แนวตั้ง</option>
            </select>
          </div>
          <div>
            <label class="ms-label">ความยาว (วิ)</label>
            <input id="msDurInput" class="ms-input" type="number" min="2" max="15" step="0.5" value="${msState.duration}" />
          </div>
        </div>

        <div class="ms-check-row">
          <label><input id="msSfxCheck" type="checkbox" ${msState.sfxEnabled ? 'checked' : ''} /> 🔊 เสียง SFX อัตโนมัติ</label>
          <label><input id="msTransCheck" type="checkbox" ${msState.transparent ? 'checked' : ''} /> 🏁 พื้นใส (Overlay)</label>
        </div>

        <div style="display:flex; flex-direction:column; gap:8px; margin-top:4px;">
          <button id="msRenderMp4Btn" class="ms-btn primary" style="width:100%; padding:10px 12px; font-size:13.5px;" ${isBusy ? 'disabled' : ''}>
            ${esc(renderBtnLabel)}
          </button>
        </div>
      </aside>

      <section class="ms-main">
        <div class="ms-stage-wrap">
          <div class="ms-stage-hint">
            <span>🖱 <strong>คลิกลาก</strong> เพื่อย้ายตำแหน่ง · <strong>ดับเบิ้ลคลิก</strong> บนตัวอักษรเพื่อพิมพ์แก้ข้อความทันที · กด <strong>Delete</strong> เพื่อลบเลเยอร์</span>
          </div>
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
            <span style="font-size:12px; color:#94a3b8;">
              ${hasTarget ? `คลิก "➕ ใส่เข้า ${esc(sceneMeta.shortLabel)}" เพื่อส่งคลิปไปที่หน้าตัดต่อทันที` : 'สร้างหรือเลือกตอนด้านบน เพื่อส่งคลิปเข้าหน้าตัดต่อ'}
            </span>
          </div>
          ${msState.clips.length === 0 ? `
            <div style="padding:18px; text-align:center; color:#64748b; font-size:13px;">
              ยังไม่มีคลิปโมชั่น — จัดตำแหน่งเลเยอร์ให้ถูกใจแล้วกดปุ่มสีส้มด้านซ้ายล่างได้เลย
            </div>
          ` : `
            <div class="ms-clip-grid">
              ${msState.clips.map(c => `
                <div class="ms-clip-card">
                  <video src="${esc(c.url)}" controls muted loop playsinline></video>
                  <div class="ms-clip-meta">
                    <div style="font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(c.title || c.templateId)}</div>
                    <div style="color:#94a3b8; font-size:11px;">${c.transparent ? 'WebM Alpha พื้นใส' : 'MP4 1080p'} · ${c.duration}s ${c.sfxEnabled ? '· 🔊 SFX' : ''}</div>
                    <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:2px;">
                      <button class="ms-btn success ms-attach-btn" data-clip-id="${esc(c.id)}" style="padding:5px 10px; font-size:11.5px; flex:1;" ${!hasTarget || msState.attachingClipId === c.id ? 'disabled' : ''}>
                        ${msState.attachingClipId === c.id ? '⏳ กำลังใส่...' : `➕ ใส่เข้า ${esc(sceneMeta.shortLabel)}`}
                      </button>
                      <a class="ms-btn" style="padding:5px 8px; font-size:11.5px; text-decoration:none;" href="${esc(c.url)}" download="${esc(c.fileName)}">⬇ โหลด</a>
                      <button class="ms-btn ms-del-clip" data-clip-id="${esc(c.id)}" style="padding:5px 8px; font-size:11.5px;">ลบ</button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </section>

      <aside id="msLayersRail" class="ms-layers-rail"></aside>
    </div>
  `;

  bindModalEvents();
  renderLayerRailOnly();
  requestAnimationFrame(updatePreviewFrame);
}

function bindModalEvents() {
  document.getElementById('msCloseBtn')?.addEventListener('click', () => {
    msState.open = false;
    renderModal();
  });

  document.getElementById('msAttachEpSelect')?.addEventListener('change', async (e) => {
    msState.selectedAttachEp = e.target.value;
    msState.selectedAttachScene = '';
    renderModal();
    await loadScenesForEpisode(msState.selectedAttachEp);
    renderModal();
  });

  document.getElementById('msAttachSceneSelect')?.addEventListener('change', (e) => {
    msState.selectedAttachScene = e.target.value;
    renderModal();
  });

  document.getElementById('msAutoAttachCheck')?.addEventListener('change', (e) => {
    msState.autoAttachAfterRender = e.target.checked;
    renderModal();
  });

  document.getElementById('msCreateDemoEpBtn')?.addEventListener('click', async () => {
    msState.creatingDemo = true;
    renderModal();
    try {
      const res = await msApi('/api/episodes/demo', { method: 'POST' });
      const newEpId = res?.episode?.id || '';
      msState.selectedAttachEp = newEpId;
      msState.selectedAttachScene = '';
      if (newEpId) sessionStorage.setItem('ms_last_ep_id', newEpId);
      showMsToast('สร้างตอนทดลอง (Demo) เรียบร้อย! เลือกซีนแล้วใส่โมชั่นได้เลย');
      await loadMotionData();
    } catch (err) {
      showMsToast(`สร้างตอนทดลองไม่สำเร็จ: ${err.message}`);
    } finally {
      msState.creatingDemo = false;
      renderModal();
    }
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
      msState.layerState = {};
      msState.selectedLayerId = '';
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
    const shouldAutoAttach = Boolean(msState.autoAttachAfterRender && msState.selectedAttachEp && msState.episodeScenes.length);
    msState.renderJob = { state: 'running', percent: 5, stepLabel: 'กำลังส่งคำสั่งเรนเดอร์ 30fps...' };
    renderModal();
    try {
      const res = await msApi('/api/motion/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cfg),
      });
      pollMotionJob(res.jobId, shouldAutoAttach);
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
      await attachClipAndJumpToEditor(btn.dataset.clipId);
    });
  });
}

function openMotionStudio(prefillFromScene = false) {
  const ctx = detectActiveEditorContext();
  if (prefillFromScene && ctx.activeSceneTitle && ctx.activeSceneTitle.length > 1) {
    msState.title = ctx.activeSceneTitle;
  }
  msState.open = true;
  renderModal();
  loadMotionData(ctx);
}

function mountEditorButtons() {
  if (!document.getElementById('openMotionStudioBtn')) {
    const groups = document.querySelectorAll('.topbar .topbar-group');
    const target = groups[groups.length - 1];
    if (target) {
      const btn = document.createElement('button');
      btn.id = 'openMotionStudioBtn';
      btn.className = 'btn ms-launch-btn';
      btn.type = 'button';
      btn.innerHTML = '<span>✨ Motion Studio</span>';
      btn.addEventListener('click', () => openMotionStudio(false));
      target.prepend(btn);
    }
  }

  const replayBtn = document.getElementById('replayMotionBtn');
  if (replayBtn && !document.getElementById('msSceneTransportBtn')) {
    const btn = document.createElement('button');
    btn.id = 'msSceneTransportBtn';
    btn.className = 'btn btn-sm ms-scene-cta';
    btn.type = 'button';
    btn.title = 'เปิด Motion Studio เพื่อสร้างและใส่โมชั่นกราฟิกเข้าซีนที่กำลังเลือกอยู่ทันที';
    btn.innerHTML = '<span>✨ ใส่โมชั่นในซีนนี้</span>';
    btn.addEventListener('click', () => openMotionStudio(true));
    replayBtn.parentElement?.insertBefore(btn, replayBtn);
  }
}

function resumeEditorTargetIfNeeded() {
  const raw = sessionStorage.getItem('ms_reopen_target');
  if (!raw) return;
  let target = null;
  try { target = JSON.parse(raw); } catch { sessionStorage.removeItem('ms_reopen_target'); return; }
  if (!target?.episodeId || (Date.now() - (target.ts || 0)) > 15000) {
    sessionStorage.removeItem('ms_reopen_target');
    return;
  }

  let openedEp = false;
  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    if (tries > 40) {
      clearInterval(timer);
      sessionStorage.removeItem('ms_reopen_target');
      return;
    }
    if (!openedEp) {
      const epBtn = document.querySelector(`.open-ep-btn[data-ep-id="${CSS.escape(target.episodeId)}"]`);
      if (epBtn) {
        openedEp = true;
        epBtn.click();
      }
      return;
    }
    if (target.sceneId) {
      const scBtn = document.querySelector(`.scene-item[data-scene-id="${CSS.escape(target.sceneId)}"]`);
      if (scBtn) {
        scBtn.click();
        clearInterval(timer);
        sessionStorage.removeItem('ms_reopen_target');
        showMsToast('✅ ใส่โมชั่นกราฟิกเข้าซีนเรียบร้อย! กดปุ่ม "เล่น" เพื่อดูพรีวิวได้เลย');
      }
    } else if (document.getElementById('epTitleInput')) {
      clearInterval(timer);
      sessionStorage.removeItem('ms_reopen_target');
      showMsToast('✅ ใส่โมชั่นกราฟิกเข้าซีนเรียบร้อย!');
    }
  }, 200);
}

// Listen for interactive canvas layer events from preview iframe
window.addEventListener('message', (e) => {
  const msg = e.data || {};
  if (!msg || typeof msg.type !== 'string' || !msg.type.startsWith('ms:')) return;
  if (msg.type === 'ms:layers-discovered' && Array.isArray(msg.layers)) {
    msState.discoveredLayers = msg.layers;
    renderLayerRailOnly();
  } else if (msg.type === 'ms:layer-select') {
    msState.selectedLayerId = msg.id || '';
    renderLayerRailOnly();
  } else if (msg.type === 'ms:layer-move' && msg.id) {
    const cur = getLayerTransform(msg.id);
    msState.layerState[msg.id] = {
      ...cur,
      x: Number(msg.x ?? cur.x),
      y: Number(msg.y ?? cur.y),
      scale: Number(msg.scale ?? cur.scale),
    };
    const xEl = document.getElementById('msSelXInput');
    const yEl = document.getElementById('msSelYInput');
    if (msState.selectedLayerId === msg.id && xEl && yEl) {
      xEl.value = String(Math.round(msState.layerState[msg.id].x));
      yEl.value = String(Math.round(msState.layerState[msg.id].y));
    } else {
      renderLayerRailOnly();
    }
  } else if (msg.type === 'ms:layer-delete' && msg.id) {
    deleteLayerById(msg.id);
  } else if (msg.type === 'ms:layer-edit-text' && msg.id && typeof msg.text === 'string') {
    const id = msg.id;
    const text = msg.text.trim();
    if (!text) return;
    if (id === 'badge') {
      msState.badge = text;
      const inp = document.getElementById('msBadgeInput');
      if (inp) inp.value = text;
    } else if (id === 'title') {
      msState.title = text;
      const inp = document.getElementById('msTitleInput');
      if (inp) inp.value = text;
    } else if (id === 'highlight') {
      msState.highlight = text;
      const inp = document.getElementById('msHighlightInput');
      if (inp) inp.value = text;
    } else if (id === 'subtitle') {
      msState.subtitle = text;
      const inp = document.getElementById('msSubtitleInput');
      if (inp) inp.value = text;
    } else if (id.startsWith('item_')) {
      const idx = parseInt(id.slice(5), 10);
      const lines = msState.itemsText.split(/\r?\n/);
      if (Number.isFinite(idx) && idx >= 0) {
        lines[idx] = text;
        msState.itemsText = lines.join('\n');
        const ta = document.getElementById('msItemsInput');
        if (ta) ta.value = msState.itemsText;
      }
    } else {
      const ex = msState.extraLayers.find(x => x.id === id);
      if (ex) ex.text = text;
    }
    updatePreviewFrame();
    showMsToast('บันทึกข้อความที่แก้บนจอเรียบร้อย');
  }
});

// Track which Episode the user opens from the Starter screen
document.addEventListener('click', (e) => {
  const epBtn = e.target?.closest?.('.open-ep-btn[data-ep-id]');
  if (epBtn?.dataset?.epId) {
    sessionStorage.setItem('ms_last_ep_id', epBtn.dataset.epId);
  }
}, true);

injectStyles();
mountEditorButtons();
resumeEditorTargetIfNeeded();
const observer = new MutationObserver(() => mountEditorButtons());
observer.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
window.addEventListener('resize', scalePreviewOnly);
