// Pro Timeline Editor Layer:
// 1. Direct Canvas Drag & Double-Click Inline Text Edit on #previewIframe
// 2. Talking Head (วิดีโอคนพูดหน้ากล้อง) Base Video Layer
// 3. Cut (ตัดแบ่งซีนที่ Playhead) & Ripple Join (ชนซีนติดกัน)
// 4. Separate Motion Overlay Track with Drag, Scale, Timing, Blend Mode & 1-Click Delete

const proState = {
  episodeId: '',
  episode: null,
  selectedOverlayId: '',
  showTalkingHead: true,
  uploadingTalkingHead: false,
  currentTimeSec: 0,
  isPlaying: false,
};

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showProToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__proToastTimer);
  window.__proToastTimer = setTimeout(() => el.classList.add('hidden'), 3800);
}

async function proApi(url, opts = {}) {
  const r = await fetch(url, opts);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  return j;
}

function parseTimecodeSeconds() {
  const el = document.getElementById('timecodeReadout');
  if (!el) return 0;
  const part = (el.textContent || '').split('/')[0].trim();
  const m = part.match(/(\d+):(\d+(?:\.\d+)?)/);
  if (!m) return 0;
  return parseInt(m[1], 10) * 60 + parseFloat(m[2]);
}

function getActiveSceneId() {
  const el = document.querySelector('.scene-item.active[data-scene-id]')
    || document.querySelector('.tl-seg.active[data-scene-id]');
  return el?.dataset?.sceneId || '';
}

function cssBlendMode(mode) {
  if (mode === 'addition') return 'plus-lighter';
  const valid = new Set(['normal', 'screen', 'multiply', 'overlay', 'lighten']);
  return valid.has(mode) ? mode : 'normal';
}

function reloadBackToEditor(epId, sceneId = '') {
  if (epId) {
    sessionStorage.setItem('ms_last_ep_id', epId);
    sessionStorage.setItem('ms_reopen_target', JSON.stringify({
      episodeId: epId,
      sceneId: sceneId || getActiveSceneId(),
      ts: Date.now(),
    }));
  }
  setTimeout(() => window.location.reload(), 220);
}

function injectProStyles() {
  if (document.getElementById('proEditorStyles')) return;
  const style = document.createElement('style');
  style.id = 'proEditorStyles';
  style.textContent = `
    .pro-tl-tools {
      display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
    }
    .pro-btn-th {
      background: linear-gradient(135deg, #0ea5e9, #6366f1) !important;
      color: #fff !important; border: none !important; font-weight: 700 !important;
    }
    .pro-btn-cut {
      background: rgba(245, 158, 11, 0.18) !important;
      color: #fbbf24 !important; border: 1px solid rgba(245, 158, 11, 0.45) !important;
      font-weight: 700 !important;
    }
    .pro-btn-join {
      background: rgba(16, 185, 129, 0.16) !important;
      color: #34d399 !important; border: 1px solid rgba(16, 185, 129, 0.45) !important;
      font-weight: 700 !important;
    }
    .pro-overlay-stage {
      position: absolute; inset: 0; z-index: 15; pointer-events: none; overflow: hidden;
    }
    .pro-th-video {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
      z-index: 1; pointer-events: none; opacity: 0.96;
    }
    .pro-ov-item {
      position: absolute; inset: 0; z-index: 10; pointer-events: auto; cursor: grab;
      transform-origin: center center;
    }
    .pro-ov-item.selected {
      outline: 3px solid #f97316;
      outline-offset: -3px;
      cursor: grabbing;
    }
    .pro-ov-item video {
      width: 100%; height: 100%; object-fit: contain; pointer-events: none; display: block;
    }
    .pro-ov-badge {
      position: absolute; top: 8px; left: 8px; z-index: 20;
      display: flex; align-items: center; gap: 6px;
      background: rgba(15, 23, 42, 0.92); color: #f8fafc;
      border: 1.5px solid #f97316; border-radius: 8px; padding: 4px 8px;
      font-size: 11px; font-weight: 700; pointer-events: auto;
    }
    .pro-ov-badge button {
      border: none; border-radius: 5px; padding: 2px 7px; cursor: pointer;
      background: #ef4444; color: #fff; font-size: 11px; font-weight: 700;
    }
    .pro-motion-dock {
      margin-top: 2px; padding-top: 8px;
      border-top: 1px dashed rgba(148, 163, 184, 0.45);
      display: flex; flex-direction: column; gap: 6px;
      flex-shrink: 0;
    }
    .pro-track-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      font-size: 12px;
    }
    .pro-track-lane {
      position: relative; height: 36px; min-height: 36px; flex-shrink: 0;
      background: #0f172a;
      border: 1px solid rgba(148, 163, 184, 0.35); border-radius: 8px; overflow: hidden;
    }
    .pro-track-bar {
      position: absolute; top: 3px; bottom: 3px; min-width: 48px;
      border-radius: 6px; padding: 0 8px;
      background: linear-gradient(90deg, rgba(249,115,22,0.85), rgba(236,72,153,0.85));
      color: #fff; font-size: 11px; font-weight: 700;
      display: flex; align-items: center; justify-content: space-between; gap: 4px;
      cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      border: 1.5px solid transparent;
    }
    .pro-track-bar.active { border-color: #fff; box-shadow: 0 0 0 2px rgba(249,115,22,0.55); }
    .pro-ov-inspector {
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
      background: rgba(15, 23, 42, 0.86); border: 1px solid rgba(249, 115, 22, 0.45);
      border-radius: 10px; padding: 8px 12px; font-size: 12px; color: #e2e8f0;
    }
    .pro-ov-inspector label {
      display: inline-flex; align-items: center; gap: 5px; font-weight: 600;
    }
    .pro-ov-inspector select, .pro-ov-inspector input[type="number"] {
      background: #1e293b; color: #f8fafc; border: 1px solid rgba(148,163,184,0.3);
      border-radius: 6px; padding: 3px 6px; font-size: 12px; font-family: inherit;
    }
    .pro-ov-inspector input[type="number"] { width: 62px; }
    .pro-preview-tip {
      font-size: 11.5px; color: #94a3b8; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
      padding: 4px 2px 0;
    }
  `;
  document.head.appendChild(style);
}

async function resolveCurrentEpisode() {
  const epTitleInput = document.getElementById('epTitleInput');
  if (!epTitleInput) return null;
  const lastId = sessionStorage.getItem('ms_last_ep_id') || '';
  if (proState.episodeId && proState.episode && (!lastId || proState.episodeId === lastId)) {
    return proState.episode;
  }
  try {
    const { episodes } = await proApi('/api/episodes');
    const title = epTitleInput.value.trim();
    let match = (episodes || []).find(e => e.id === lastId);
    if (!match && title) match = (episodes || []).find(e => (e.title || '').trim() === title);
    if (!match) match = (episodes || [])[0];
    if (!match) return null;
    const { episode } = await proApi(`/api/episodes/${encodeURIComponent(match.id)}`);
    proState.episodeId = episode.id;
    proState.episode = episode;
    sessionStorage.setItem('ms_last_ep_id', episode.id);
    return episode;
  } catch {
    return null;
  }
}

async function refreshEpisodeFromServer() {
  if (!proState.episodeId) return resolveCurrentEpisode();
  try {
    const { episode } = await proApi(`/api/episodes/${encodeURIComponent(proState.episodeId)}`);
    proState.episode = episode;
    renderOverlayStage();
    renderMotionTrackDock();
    return episode;
  } catch {
    return null;
  }
}

// 1. Direct Canvas Drag & Double-Click Inline Text Edit inside #previewIframe
function attachPreviewIframeInteractivity() {
  const iframe = document.getElementById('previewIframe');
  if (!iframe || iframe.dataset.proHooked === '1') return;
  iframe.dataset.proHooked = '1';

  const setupDoc = () => {
    let doc = null;
    try { doc = iframe.contentDocument; } catch { return; }
    if (!doc || !doc.body || doc.body.dataset.proEditReady === '1') return;
    doc.body.dataset.proEditReady = '1';

    const style = doc.createElement('style');
    style.textContent = `
      [data-pro-el] { cursor: grab; transition: outline-color 0.12s; }
      [data-pro-el]:hover { outline: 3px dashed rgba(56, 189, 248, 0.85); outline-offset: 6px; }
      [data-pro-el].pro-editing { outline: 4px solid #38bdf8 !important; cursor: text !important; background: rgba(15,23,42,0.75); border-radius: 8px; }
    `;
    doc.head.appendChild(style);

    // Tag editable/draggable text blocks in the scene
    const selectors = [
      '.section-pill span',
      'h1', 'h2', 'h3',
      '.hero-title', '.title', '.headline', '.main-title',
      '.subtitle', '.sub', '.lead', '.desc',
      '.kpi-num', '.kpi-val', '.big-num', '.metric-val',
      '.quote-text', '.card-title', '.bullet-text',
    ];
    const nodes = Array.from(doc.querySelectorAll(selectors.join(',')))
      .filter((el, i, arr) => el.textContent.trim().length > 0 && arr.indexOf(el) === i);

    const scId = getActiveSceneId();
    const sc = (proState.episode?.scenes || []).find(s => s.id === scId);
    const savedTransforms = sc?.customTransforms || {};

    nodes.forEach((el, idx) => {
      const key = `el_${idx}`;
      el.dataset.proEl = key;
      if (savedTransforms[key]) {
        const { x = 0, y = 0 } = savedTransforms[key];
        el.style.translate = `${x}px ${y}px`;
      }
    });

    let drag = null;
    let editing = null;

    const saveTransform = async (key, x, y) => {
      const epId = proState.episodeId;
      const curScId = getActiveSceneId();
      if (!epId || !curScId) return;
      try {
        const res = await proApi(`/api/episodes/${encodeURIComponent(epId)}/scenes/${encodeURIComponent(curScId)}/inline-edit`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ customTransforms: { [key]: { x, y } } }),
        });
        if (res.episode) proState.episode = res.episode;
      } catch {}
    };

    const commitTextEdit = async (el) => {
      if (!el) return;
      el.contentEditable = 'false';
      el.classList.remove('pro-editing');
      const newText = (el.innerText || '').trim();
      if (!newText) return;
      const epId = proState.episodeId;
      const curScId = getActiveSceneId();
      if (!epId || !curScId) return;

      // Map element to scene field
      const textPatch = {};
      if (el.closest('.section-pill')) {
        textPatch.sectionTag = newText;
      } else if (el.matches('h1, .hero-title, .title, .headline, .main-title')) {
        textPatch.title = newText;
        textPatch.headline = newText;
      } else if (el.matches('h2, h3, .subtitle, .sub, .lead, .desc')) {
        textPatch.subtitle = newText;
        textPatch.sub = newText;
      } else {
        textPatch.text = newText;
      }
      try {
        const res = await proApi(`/api/episodes/${encodeURIComponent(epId)}/scenes/${encodeURIComponent(curScId)}/inline-edit`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ textPatch }),
        });
        if (res.episode) proState.episode = res.episode;
        showProToast('✅ บันทึกข้อความที่แก้บนจอเรียบร้อย');
      } catch (err) {
        showProToast(`บันทึกข้อความไม่สำเร็จ: ${err.message}`);
      }
    };

    doc.addEventListener('dblclick', (e) => {
      const target = e.target.closest('[data-pro-el]');
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      if (editing && editing !== target) commitTextEdit(editing);
      editing = target;
      target.contentEditable = 'true';
      target.classList.add('pro-editing');
      target.focus();
      try {
        const r = doc.createRange();
        r.selectNodeContents(target);
        const s = doc.getSelection();
        s.removeAllRanges();
        s.addRange(r);
      } catch {}
    });

    doc.addEventListener('keydown', (e) => {
      if (!editing) return;
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const el = editing;
        editing = null;
        commitTextEdit(el);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        editing.contentEditable = 'false';
        editing.classList.remove('pro-editing');
        editing = null;
      }
    });

    doc.addEventListener('focusout', (e) => {
      if (editing && (e.target === editing || editing.contains(e.target))) {
        const el = editing;
        editing = null;
        commitTextEdit(el);
      }
    });

    doc.addEventListener('pointerdown', (e) => {
      if (editing && (e.target === editing || editing.contains(e.target))) return;
      const target = e.target.closest('[data-pro-el]');
      if (!target) return;
      e.preventDefault();
      const key = target.dataset.proEl;
      const curMatch = (target.style.translate || '0px 0px').match(/(-?\d+(?:\.\d+)?)px\s+(-?\d+(?:\.\d+)?)px/);
      const origX = curMatch ? parseFloat(curMatch[1]) : 0;
      const origY = curMatch ? parseFloat(curMatch[2]) : 0;
      drag = { el: target, key, startX: e.clientX, startY: e.clientY, origX, origY, x: origX, y: origY };
      try { target.setPointerCapture(e.pointerId); } catch {}
    });

    doc.addEventListener('pointermove', (e) => {
      if (!drag) return;
      drag.x = Math.round(drag.origX + (e.clientX - drag.startX));
      drag.y = Math.round(drag.origY + (e.clientY - drag.startY));
      drag.el.style.translate = `${drag.x}px ${drag.y}px`;
    });

    doc.addEventListener('pointerup', () => {
      if (!drag) return;
      const { key, x, y, origX, origY } = drag;
      drag = null;
      if (x !== origX || y !== origY) {
        saveTransform(key, x, y);
        showProToast(`ย้ายตำแหน่งข้อความ (${x}, ${y}) แล้ว`);
      }
    });
  };

  iframe.addEventListener('load', setupDoc);
  setupDoc();
}

// 2. Render Talking Head + Draggable Blend-Mode Motion Overlays on #previewFrameOuter
function renderOverlayStage() {
  const outer = document.getElementById('previewFrameOuter');
  if (!outer) return;

  let stage = document.getElementById('proOverlayStage');
  if (!stage) {
    stage = document.createElement('div');
    stage.id = 'proOverlayStage';
    stage.className = 'pro-overlay-stage';
    outer.appendChild(stage);
  }

  const ep = proState.episode;
  const th = ep?.talkingHead;
  const overlays = Array.isArray(ep?.motionOverlays) ? ep.motionOverlays : [];
  const tNow = parseTimecodeSeconds();

  const outerW = outer.clientWidth || 960;
  const scaleFactor = outerW / 1920;

  let html = '';
  if (th?.url && proState.showTalkingHead) {
    html += `<video id="proTalkingHeadVid" class="pro-th-video" src="${esc(th.url)}" playsinline muted loop></video>`;
  }

  overlays.forEach((ov) => {
    const start = Number(ov.startSec || 0);
    const dur = Number(ov.durationSec || 5);
    const isSel = proState.selectedOverlayId === ov.id;
    const inRange = tNow >= start - 0.1 && tNow <= start + dur + 0.1;
    const visible = isSel || inRange || overlays.length <= 3;
    if (!visible) return;
    const dx = Math.round(Number(ov.x || 0) * scaleFactor);
    const dy = Math.round(Number(ov.y || 0) * scaleFactor);
    const sc = Number(ov.scale || 1);
    const op = Number(ov.opacity ?? 1);
    const bm = cssBlendMode(ov.blendMode || 'normal');
    html += `
      <div class="pro-ov-item ${isSel ? 'selected' : ''}" data-pro-ov="${esc(ov.id)}"
           style="transform:translate(${dx}px, ${dy}px) scale(${sc}); opacity:${op}; mix-blend-mode:${bm};">
        <video src="${esc(ov.url)}" autoplay muted loop playsinline></video>
        ${isSel ? `
          <div class="pro-ov-badge">
            <span>✨ ${esc(ov.title || 'Motion Layer')} (${esc(ov.blendMode || 'normal')})</span>
            <button type="button" class="pro-ov-quick-del" data-ov-del="${esc(ov.id)}">🗑 ลบ</button>
          </div>
        ` : ''}
      </div>
    `;
  });

  stage.innerHTML = html;

  // Bind dragging & quick delete on overlay items
  stage.querySelectorAll('.pro-ov-quick-del').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await deleteOverlayLayer(btn.dataset.ovDel);
    });
  });

  stage.querySelectorAll('.pro-ov-item').forEach(item => {
    item.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.pro-ov-badge')) return;
      e.preventDefault();
      e.stopPropagation();
      const ovId = item.dataset.proOv;
      proState.selectedOverlayId = ovId;
      const ov = (proState.episode?.motionOverlays || []).find(o => o.id === ovId);
      if (!ov) return;

      const startX = e.clientX;
      const startY = e.clientY;
      const origX = Number(ov.x || 0);
      const origY = Number(ov.y || 0);
      const curScaleFactor = (outer.clientWidth || 960) / 1920;

      const onMove = (me) => {
        ov.x = Math.round(origX + (me.clientX - startX) / curScaleFactor);
        ov.y = Math.round(origY + (me.clientY - startY) / curScaleFactor);
        const dx = Math.round(ov.x * curScaleFactor);
        const dy = Math.round(ov.y * curScaleFactor);
        item.style.transform = `translate(${dx}px, ${dy}px) scale(${Number(ov.scale || 1)})`;
      };
      const onUp = async () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        renderOverlayStage();
        renderMotionTrackDock();
        await patchOverlayLayer(ovId, { x: ov.x, y: ov.y });
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  });
}

async function patchOverlayLayer(ovId, patch) {
  if (!proState.episodeId || !ovId) return;
  try {
    const res = await proApi(`/api/episodes/${encodeURIComponent(proState.episodeId)}/motion-overlays/${encodeURIComponent(ovId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.episode) proState.episode = res.episode;
  } catch (err) {
    showProToast(`อัปเดต Motion Layer ไม่สำเร็จ: ${err.message}`);
  }
}

async function deleteOverlayLayer(ovId) {
  if (!proState.episodeId || !ovId) return;
  try {
    const res = await proApi(`/api/episodes/${encodeURIComponent(proState.episodeId)}/motion-overlays/${encodeURIComponent(ovId)}`, {
      method: 'DELETE',
    });
    if (res.episode) proState.episode = res.episode;
    if (proState.selectedOverlayId === ovId) proState.selectedOverlayId = '';
    renderOverlayStage();
    renderMotionTrackDock();
    showProToast('🗑 ลบ Motion Layer ออกจากไทม์ไลน์แล้ว (ซีนเดิมยังอยู่ครบ)');
  } catch (err) {
    showProToast(`ลบ Motion Layer ไม่สำเร็จ: ${err.message}`);
  }
}

// 3. Separate Motion Overlay Track + Blend Mode Controls + Talking Head Status
function renderMotionTrackDock() {
  const dock = document.querySelector('.timeline-dock');
  if (!dock) return;

  let container = document.getElementById('proMotionDock');
  if (!container) {
    container = document.createElement('div');
    container.id = 'proMotionDock';
    container.className = 'pro-motion-dock';
    dock.appendChild(container);
  }

  const ep = proState.episode;
  const totalDur = Math.max(1, Number(ep?.duration || 30));
  const overlays = Array.isArray(ep?.motionOverlays) ? ep.motionOverlays : [];
  const th = ep?.talkingHead;
  const selOv = overlays.find(o => o.id === proState.selectedOverlayId) || null;

  container.innerHTML = `
    <div class="pro-track-head">
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <span style="font-weight:700; color:#fb923c;">✨ Motion Overlay Track (${overlays.length} เลเยอร์)</span>
        ${th?.url ? `
          <span class="pill" style="background:rgba(14,165,233,0.18); color:#38bdf8; border:1px solid rgba(14,165,233,0.4);">
            🎥 วิดีโอคนพูด: ${esc(th.originalName || th.fileName)}
          </span>
          <button id="proToggleThBtn" class="btn btn-sm" style="height:24px; font-size:11px;">
            ${proState.showTalkingHead ? '🙈 ซ่อนคนพูดชั่วคราว' : '👁 แสดงวิดีโอคนพูด'}
          </button>
          <button id="proDelThBtn" class="btn btn-sm btn-ghost" style="height:24px; font-size:11px; color:#f87171;">🗑 ลบวิดีโอคนพูด</button>
        ` : `<span style="color:#94a3b8; font-size:11.5px;">ยังไม่มีวิดีโอคนพูด (กดปุ่ม "🎥 ใส่วิดีโอคนพูด" ด้านบนได้เลย)</span>`}
      </div>
      <div style="font-size:11.5px; color:#94a3b8;">
        💡 ดับเบิ้ลคลิกข้อความบนจอพรีวิวเพื่อแก้คำ · ลากเพื่อย้ายตำแหน่ง
      </div>
    </div>

    <div class="pro-track-lane">
      ${overlays.length === 0 ? `
        <div style="height:100%; display:flex; align-items:center; justify-content:center; font-size:11.5px; color:#cbd5e1;">
          ยังไม่มี Motion Overlay Layer — กด "✨ ใส่โมชั่นในซีนนี้" เพื่อเพิ่มเลเยอร์โมชั่นแยกต่างหาก (ลบและขยับได้อิสระ)
        </div>
      ` : overlays.map((ov) => {
        const leftPct = Math.max(0, Math.min(95, (Number(ov.startSec || 0) / totalDur) * 100));
        const widthPct = Math.max(6, Math.min(100 - leftPct, (Number(ov.durationSec || 5) / totalDur) * 100));
        const active = proState.selectedOverlayId === ov.id;
        return `
          <div class="pro-track-bar ${active ? 'active' : ''}" data-track-ov="${esc(ov.id)}"
               style="left:${leftPct.toFixed(2)}%; width:${widthPct.toFixed(2)}%;"
               title="${esc(ov.title)} (${ov.startSec}s · ${ov.durationSec}s · Blend: ${ov.blendMode || 'normal'})">
            <span>✨ ${esc(ov.title || 'Motion')}</span>
            <span style="opacity:0.85; font-size:10px;">${Number(ov.startSec || 0).toFixed(1)}s</span>
          </div>
        `;
      }).join('')}
    </div>

    ${selOv ? `
      <div class="pro-ov-inspector">
        <strong style="color:#fdba74;">✨ ${esc(selOv.title || 'Motion Layer')}</strong>
        <label>
          Blend Mode:
          <select id="proOvBlend">
            <option value="normal" ${(selOv.blendMode || 'normal') === 'normal' ? 'selected' : ''}>Normal (ปกติ)</option>
            <option value="screen" ${selOv.blendMode === 'screen' ? 'selected' : ''}>Screen (ตัดพื้นดำ)</option>
            <option value="overlay" ${selOv.blendMode === 'overlay' ? 'selected' : ''}>Overlay (ซ้อนแสง)</option>
            <option value="multiply" ${selOv.blendMode === 'multiply' ? 'selected' : ''}>Multiply (ซ้อนเข้ม)</option>
            <option value="lighten" ${selOv.blendMode === 'lighten' ? 'selected' : ''}>Lighten (สว่าง)</option>
            <option value="addition" ${selOv.blendMode === 'addition' ? 'selected' : ''}>Add (เรืองแสง)</option>
          </select>
        </label>
        <label>
          โปร่งใส:
          <input id="proOvOpacity" type="range" min="0.1" max="1" step="0.05" value="${Number(selOv.opacity ?? 1)}" style="width:76px; accent-color:#f97316;" />
          <span>${Math.round(Number(selOv.opacity ?? 1) * 100)}%</span>
        </label>
        <label>
          ขนาด:
          <input id="proOvScale" type="range" min="0.3" max="2.0" step="0.05" value="${Number(selOv.scale || 1)}" style="width:76px; accent-color:#f97316;" />
          <span>${Math.round(Number(selOv.scale || 1) * 100)}%</span>
        </label>
        <label>
          เริ่ม(วิ):
          <input id="proOvStart" type="number" min="0" step="0.5" value="${Number(selOv.startSec || 0)}" />
        </label>
        <label>
          ยาว(วิ):
          <input id="proOvDur" type="number" min="0.5" step="0.5" value="${Number(selOv.durationSec || 5)}" />
        </label>
        <button id="proOvResetPos" class="btn btn-sm" style="height:26px; font-size:11px;">↺ กึ่งกลาง</button>
        <button id="proOvDelBtn" class="btn btn-sm" style="height:26px; font-size:11px; background:#ef4444; color:#fff; border:none;">🗑 ลบเลเยอร์นี้</button>
      </div>
    ` : ''}
  `;

  // Bind dock events
  document.getElementById('proToggleThBtn')?.addEventListener('click', () => {
    proState.showTalkingHead = !proState.showTalkingHead;
    renderOverlayStage();
    renderMotionTrackDock();
  });

  document.getElementById('proDelThBtn')?.addEventListener('click', async () => {
    if (!proState.episodeId) return;
    try {
      const res = await proApi(`/api/episodes/${encodeURIComponent(proState.episodeId)}/talking-head`, { method: 'DELETE' });
      if (res.episode) proState.episode = res.episode;
      renderOverlayStage();
      renderMotionTrackDock();
      showProToast('ลบวิดีโอคนพูดเรียบร้อย');
    } catch (err) {
      showProToast(`ลบไม่สำเร็จ: ${err.message}`);
    }
  });

  container.querySelectorAll('[data-track-ov]').forEach(bar => {
    bar.addEventListener('click', () => {
      const id = bar.dataset.trackOv;
      proState.selectedOverlayId = proState.selectedOverlayId === id ? '' : id;
      renderOverlayStage();
      renderMotionTrackDock();
    });
  });

  if (selOv) {
    const updateSel = async (patch, redrawDock = false) => {
      Object.assign(selOv, patch);
      renderOverlayStage();
      if (redrawDock) renderMotionTrackDock();
      await patchOverlayLayer(selOv.id, patch);
    };
    document.getElementById('proOvBlend')?.addEventListener('change', (e) => updateSel({ blendMode: e.target.value }, true));
    document.getElementById('proOvOpacity')?.addEventListener('input', (e) => updateSel({ opacity: Number(e.target.value) }, false));
    document.getElementById('proOvOpacity')?.addEventListener('change', () => renderMotionTrackDock());
    document.getElementById('proOvScale')?.addEventListener('input', (e) => updateSel({ scale: Number(e.target.value) }, false));
    document.getElementById('proOvScale')?.addEventListener('change', () => renderMotionTrackDock());
    document.getElementById('proOvStart')?.addEventListener('change', (e) => updateSel({ startSec: Math.max(0, Number(e.target.value) || 0) }, true));
    document.getElementById('proOvDur')?.addEventListener('change', (e) => updateSel({ durationSec: Math.max(0.5, Number(e.target.value) || 5) }, true));
    document.getElementById('proOvResetPos')?.addEventListener('click', () => updateSel({ x: 0, y: 0, scale: 1 }, true));
    document.getElementById('proOvDelBtn')?.addEventListener('click', () => deleteOverlayLayer(selOv.id));
  }
}

// 4. Mount Pro Timeline Buttons (Talking Head, Cut, Ripple Join)
function mountProTimelineToolbar() {
  const dupBtn = document.getElementById('dupSceneBtn');
  if (!dupBtn || document.getElementById('proCutSceneBtn')) return;
  const group = dupBtn.parentElement;
  if (!group) return;

  // Hidden file input for Talking Head upload
  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.id = 'proTalkingHeadInput';
  fileInp.accept = 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov';
  fileInp.style.display = 'none';
  fileInp.addEventListener('change', async () => {
    const file = fileInp.files?.[0];
    fileInp.value = '';
    if (!file) return;
    const ep = await resolveCurrentEpisode();
    if (!ep) return showProToast('กรุณาเปิดตอน (Episode) ก่อนครับ');
    showProToast('⏳ กำลังอัปโหลดวิดีโอคนพูดหน้ากล้อง...');
    try {
      const fd = new FormData();
      fd.append('video', file);
      const res = await proApi(`/api/episodes/${encodeURIComponent(ep.id)}/talking-head`, {
        method: 'POST',
        body: fd,
      });
      proState.episode = res.episode;
      proState.showTalkingHead = true;
      renderOverlayStage();
      renderMotionTrackDock();
      showProToast('✅ ใส่วิดีโอคนพูดหน้ากล้องเรียบร้อย! เพิ่มโมชั่นเลเยอร์วางทับได้เลย');
    } catch (err) {
      showProToast(`อัปโหลดวิดีโอไม่สำเร็จ: ${err.message}`);
    }
  });
  group.appendChild(fileInp);

  // Talking Head button
  const thBtn = document.createElement('button');
  thBtn.id = 'proTalkingHeadBtn';
  thBtn.type = 'button';
  thBtn.className = 'btn btn-sm pro-btn-th';
  thBtn.innerHTML = '<span>🎥 ใส่วิดีโอคนพูด</span>';
  thBtn.title = 'อัปโหลดวิดีโอคนพูดหน้ากล้อง (.mp4/.mov/.webm) เป็นพื้นหลัก แล้ววางโมชั่น/เอฟเฟกต์ทับได้';
  thBtn.addEventListener('click', () => fileInp.click());

  // Cut / Split scene at playhead button
  const cutBtn = document.createElement('button');
  cutBtn.id = 'proCutSceneBtn';
  cutBtn.type = 'button';
  cutBtn.className = 'btn btn-sm pro-btn-cut';
  cutBtn.innerHTML = '<span>✂️ ตัดแบ่ง (Cut)</span>';
  cutBtn.title = 'ตัดแบ่งซีนที่กำลังเลือกออกเป็น 2 ท่อนที่ตำแหน่ง Playhead';
  cutBtn.addEventListener('click', async () => {
    const ep = await resolveCurrentEpisode();
    const scId = getActiveSceneId();
    if (!ep || !scId) return showProToast('กรุณาคลิกเลือกซีนที่ต้องการตัดแบ่งก่อนครับ');
    const splitAtSec = parseTimecodeSeconds();
    try {
      const res = await proApi(`/api/episodes/${encodeURIComponent(ep.id)}/scenes/${encodeURIComponent(scId)}/split`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ splitAtSec }),
      });
      showProToast(`✂️ ตัดแบ่งซีนที่วินาทีที่ ${res.splitAt}s เรียบร้อย!`);
      reloadBackToEditor(ep.id, res.newSceneId || scId);
    } catch (err) {
      showProToast(`ตัดแบ่งไม่สำเร็จ: ${err.message}`);
    }
  });

  // Ripple Join button
  const joinBtn = document.createElement('button');
  joinBtn.id = 'proJoinSceneBtn';
  joinBtn.type = 'button';
  joinBtn.className = 'btn btn-sm pro-btn-join';
  joinBtn.innerHTML = '<span>🔗 ชนซีนติดกัน (Join)</span>';
  joinBtn.title = 'จัดเรียงและชนซีนทั้งหมดให้ติดกันสนิท ไม่มีช่องว่าง';
  joinBtn.addEventListener('click', async () => {
    const ep = await resolveCurrentEpisode();
    if (!ep) return showProToast('ไม่พบ Episode ที่เปิดอยู่');
    try {
      await proApi(`/api/episodes/${encodeURIComponent(ep.id)}/ripple-join`, { method: 'POST' });
      showProToast('🔗 ชนซีนทั้งหมดติดกันเรียบร้อย!');
      reloadBackToEditor(ep.id, getActiveSceneId());
    } catch (err) {
      showProToast(`ชนซีนไม่สำเร็จ: ${err.message}`);
    }
  });

  group.insertBefore(joinBtn, dupBtn);
  group.insertBefore(cutBtn, joinBtn);
  group.insertBefore(thBtn, cutBtn);
}

let bootPending = false;
async function syncProEditor() {
  if (!document.getElementById('previewIframe')) {
    proState.episodeId = '';
    proState.episode = null;
    return;
  }
  mountProTimelineToolbar();
  attachPreviewIframeInteractivity();
  if (bootPending) return;
  bootPending = true;
  try {
    const ep = await resolveCurrentEpisode();
    if (ep) {
      renderOverlayStage();
      renderMotionTrackDock();
    }
  } finally {
    bootPending = false;
  }
}

injectProStyles();
syncProEditor();

const proObserver = new MutationObserver(() => {
  if (document.getElementById('previewIframe')) {
    mountProTimelineToolbar();
    attachPreviewIframeInteractivity();
    if (!document.getElementById('proMotionDock') && proState.episode) {
      renderOverlayStage();
      renderMotionTrackDock();
    } else if (!proState.episode) {
      syncProEditor();
    }
  }
});
proObserver.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
window.addEventListener('resize', () => { if (proState.episode) renderOverlayStage(); });
