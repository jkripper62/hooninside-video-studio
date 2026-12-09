// Resizable, Collapsible & Customizable Workspace Layout Manager
// - Fixes .timeline-dock clipping/squishing so Waveform, Scene Track, and Motion Overlay Track are always usable
// - Drag-to-resize splitters for Left Rail, Right Inspector, and Bottom Timeline
// - 1-click Collapse/Expand toggles on each edge + Layout Preset bar (มาตรฐาน / เน้นไทม์ไลน์ / เน้นจอใหญ่ / รีเซ็ต)
// - Collapsible & Reorderable (↑ / ↓) cards inside Right Inspector (auto-supports any future sections added)
// - Auto-scales #previewFrameOuter & #previewIframe smoothly to fit available space
// - Persists all layout preferences in localStorage

const STORAGE_KEY = 'hooninside_ws_layout_v1';

const DEFAULT_LAYOUT = {
  leftWidth: 280,
  rightWidth: 350,
  timelineHeight: 255,
  leftCollapsed: false,
  rightCollapsed: false,
  timelineCollapsed: false,
  collapsedCards: {},
  cardOrder: [],
};

function loadLayout() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_LAYOUT, collapsedCards: {}, cardOrder: [] };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_LAYOUT,
      ...parsed,
      leftWidth: clamp(Number(parsed.leftWidth) || DEFAULT_LAYOUT.leftWidth, 190, 520),
      rightWidth: clamp(Number(parsed.rightWidth) || DEFAULT_LAYOUT.rightWidth, 240, 620),
      timelineHeight: clamp(Number(parsed.timelineHeight) || DEFAULT_LAYOUT.timelineHeight, 150, 560),
      collapsedCards: (parsed.collapsedCards && typeof parsed.collapsedCards === 'object') ? parsed.collapsedCards : {},
      cardOrder: Array.isArray(parsed.cardOrder) ? parsed.cardOrder : [],
    };
  } catch {
    return { ...DEFAULT_LAYOUT, collapsedCards: {}, cardOrder: [] };
  }
}

let wsLayout = loadLayout();

function saveLayout() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wsLayout));
  } catch {}
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function injectWorkspaceStyles() {
  if (document.getElementById('wsLayoutStyles')) return;
  const style = document.createElement('style');
  style.id = 'wsLayoutStyles';
  style.textContent = `
    /* ===== Studio Grid: CSS-variable driven resizable 3-zone workspace ===== */
    .studio-grid {
      position: relative !important;
      height: calc(100vh - 58px) !important;
      display: grid !important;
      grid-template-columns: var(--ws-left-col, 280px) minmax(0, 1fr) var(--ws-right-col, 350px) !important;
      overflow: hidden !important;
    }

    .studio-grid.ws-left-collapsed > .left-rail {
      width: 0 !important;
      min-width: 0 !important;
      overflow: hidden !important;
      border-right: none !important;
      padding: 0 !important;
      pointer-events: none !important;
    }

    .studio-grid.ws-right-collapsed > .right-inspector {
      width: 0 !important;
      min-width: 0 !important;
      overflow: hidden !important;
      border-left: none !important;
      padding: 0 !important;
      pointer-events: none !important;
    }

    .left-rail, .right-inspector {
      position: relative;
      min-width: 0;
    }

    /* ===== Center Stage & Responsive Preview Scaling ===== */
    .center-stage {
      position: relative !important;
      display: flex !important;
      flex-direction: column !important;
      min-width: 0 !important;
      min-height: 0 !important;
      overflow: hidden !important;
    }

    .preview-wrap {
      flex: 1 1 0 !important;
      min-height: 120px !important;
      padding: 8px 14px 8px 14px !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 8px !important;
      overflow: hidden !important;
      position: relative !important;
    }

    .preview-frame-outer {
      max-width: 100% !important;
      flex-shrink: 0 !important;
    }

    .preview-iframe {
      pointer-events: auto !important;
    }

    .transport-bar {
      max-width: 100% !important;
      flex-shrink: 0 !important;
      flex-wrap: wrap !important;
    }

    /* ===== Bottom Timeline Dock: Never Squished, Resizable & Scrollable ===== */
    .timeline-dock {
      position: relative !important;
      height: var(--ws-timeline-h, 255px) !important;
      min-height: 40px !important;
      max-height: 70vh !important;
      flex: 0 0 auto !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      padding: 10px 14px 12px 14px !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
      border-top: 2px solid var(--border-strong, #CBD5E1) !important;
      background: var(--bg-panel, #FFFFFF) !important;
    }

    .timeline-dock.ws-collapsed {
      height: 42px !important;
      overflow: hidden !important;
      padding-top: 6px !important;
      padding-bottom: 6px !important;
    }

    .timeline-dock.ws-collapsed > :not(.timeline-head):not(.ws-resizer-h) {
      display: none !important;
    }

    .timeline-dock > .timeline-head,
    .timeline-dock > .waveform-wrap,
    .timeline-dock > .scene-track,
    .timeline-dock > #proMotionDock {
      flex-shrink: 0 !important;
    }

    .timeline-dock > .timeline-head {
      flex-wrap: wrap !important;
      gap: 8px !important;
    }

    .timeline-dock > .waveform-wrap {
      height: 40px !important;
      min-height: 40px !important;
    }

    .timeline-dock > .scene-track {
      height: 68px !important;
      min-height: 68px !important;
    }

    /* ===== Splitter / Resizer Handles ===== */
    .ws-resizer-v {
      position: fixed;
      top: 58px;
      bottom: 0;
      width: 10px;
      z-index: 45;
      cursor: col-resize;
      display: flex;
      align-items: center;
      justify-content: center;
      user-select: none;
      touch-action: none;
    }
    .ws-resizer-v::before {
      content: '';
      width: 2px;
      height: 100%;
      background: transparent;
      transition: background 0.14s ease, width 0.14s ease;
    }
    .ws-resizer-v:hover::before,
    .ws-resizer-v.dragging::before {
      width: 3px;
      background: var(--accent, #EA580C);
    }

    .ws-resizer-toggle {
      position: absolute;
      width: 20px;
      height: 44px;
      border-radius: 999px;
      border: 1px solid var(--border-strong, #CBD5E1);
      background: #FFFFFF;
      color: var(--ink-secondary, #475569);
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
      transition: background 0.12s, color 0.12s, border-color 0.12s, transform 0.12s;
      padding: 0;
    }
    .ws-resizer-toggle:hover {
      background: var(--accent, #EA580C);
      color: #FFFFFF;
      border-color: var(--accent, #EA580C);
      transform: scale(1.06);
    }

    .ws-resizer-h {
      position: absolute;
      top: -5px;
      left: 0;
      right: 0;
      height: 10px;
      z-index: 30;
      cursor: row-resize;
      display: flex;
      align-items: center;
      justify-content: center;
      user-select: none;
      touch-action: none;
    }
    .ws-resizer-h::before {
      content: '';
      height: 3px;
      width: 56px;
      border-radius: 999px;
      background: #CBD5E1;
      transition: background 0.14s ease, width 0.14s ease;
    }
    .ws-resizer-h:hover::before,
    .ws-resizer-h.dragging::before {
      width: 110px;
      background: var(--accent, #EA580C);
    }

    /* ===== Floating Workspace Layout Toolbar ===== */
    .ws-layout-bar {
      position: absolute;
      top: 6px;
      right: 12px;
      z-index: 25;
      display: flex;
      align-items: center;
      gap: 4px;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(8px);
      border: 1px solid var(--border-strong, #CBD5E1);
      border-radius: 999px;
      padding: 3px 6px;
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08);
      font-size: 11px;
    }
    .ws-lb-btn {
      border: 1px solid transparent;
      background: transparent;
      color: var(--ink-secondary, #475569);
      border-radius: 999px;
      padding: 3px 8px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      white-space: nowrap;
      font-family: inherit;
      transition: background 0.12s, color 0.12s, border-color 0.12s;
    }
    .ws-lb-btn:hover {
      background: var(--bg-subtle, #F1F5F9);
      color: var(--ink-primary, #0F172A);
    }
    .ws-lb-btn.active {
      background: var(--accent-soft, #FFF7ED);
      color: var(--accent, #EA580C);
      border-color: var(--accent-border, #FDBA74);
    }
    .ws-lb-sep {
      width: 1px;
      height: 14px;
      background: var(--border, #E2E8F0);
      margin: 0 2px;
    }
    .ws-lb-select {
      border: 1px solid var(--border, #E2E8F0);
      background: #FFFFFF;
      color: var(--ink-primary, #0F172A);
      border-radius: 999px;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
      outline: none;
    }
    .ws-lb-select:hover { border-color: var(--accent, #EA580C); }

    /* ===== Right Inspector: Collapsible & Reorderable Cards ===== */
    .insp-section .insp-title {
      cursor: pointer;
      user-select: none;
    }
    .ws-card-actions {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      margin-left: auto;
      flex-shrink: 0;
    }
    .ws-card-btn {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      border: 1px solid var(--border, #E2E8F0);
      background: var(--bg-app, #F5F7FA);
      color: var(--ink-secondary, #475569);
      font-size: 11px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
      line-height: 1;
    }
    .ws-card-btn:hover {
      background: var(--accent-soft, #FFF7ED);
      color: var(--accent, #EA580C);
      border-color: var(--accent-border, #FDBA74);
    }
    .insp-section.ws-card-collapsed {
      padding-top: 10px !important;
      padding-bottom: 10px !important;
      gap: 0 !important;
    }
    .insp-section.ws-card-collapsed > :not(.insp-title) {
      display: none !important;
    }


    /* ===== MM:SS Scene Time Inputs ===== */
    .ws-mmss-group {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .ws-mmss-wrap {
      position: relative;
      flex: 1 1 0;
      min-width: 0;
    }
    .ws-mmss-box {
      width: 100%;
      border-radius: 8px;
      border: 1px solid var(--border-strong, #CBD5E1);
      background: #FFFFFF;
      padding: 6px 22px 6px 8px;
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--ink-primary, #0F172A);
      outline: none;
    }
    .ws-mmss-box:focus {
      border-color: var(--accent, #EA580C);
      box-shadow: 0 0 0 2px rgba(234, 88, 12, 0.14);
    }
    .ws-mmss-unit {
      position: absolute;
      right: 7px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 10px;
      font-weight: 600;
      color: var(--ink-muted, #64748B);
      pointer-events: none;
    }
    .ws-mmss-colon {
      font-weight: 700;
      font-size: 14px;
      color: var(--ink-secondary, #475569);
      flex-shrink: 0;
    }
    .ws-mmss-dur {
      margin-top: 4px;
      font-size: 11px;
      color: var(--ink-muted, #64748B);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    /* Drag overlay shield so iframes never swallow pointer events while resizing */
    body.ws-resizing-active iframe {
      pointer-events: none !important;
    }
    body.ws-resizing-active {
      user-select: none !important;
    }
  `;
  document.head.appendChild(style);
}

function fitPreviewFrame() {
  const wrap = document.querySelector('.preview-wrap');
  const outer = document.getElementById('previewFrameOuter');
  const iframe = document.getElementById('previewIframe');
  const transport = document.querySelector('.transport-bar');
  if (!wrap || !outer || !iframe) return;

  const wrapRect = wrap.getBoundingClientRect();
  const transportH = transport ? transport.getBoundingClientRect().height + 10 : 48;
  const availW = Math.max(240, wrapRect.width - 28);
  const availH = Math.max(135, wrapRect.height - transportH - 36);

  // Fit 16:9 inside (availW, availH) cleanly, allowing large preview when sidebars are hidden
  let targetW = Math.min(availW, availH * (16 / 9), 1280);
  targetW = Math.max(240, Math.floor(targetW));

  outer.style.width = `${targetW}px`;
  if (transport) {
    transport.style.width = `${Math.max(targetW, Math.min(availW, 680))}px`;
  }

  const scale = targetW / 1920;
  iframe.style.transform = `scale(${scale})`;
}

function positionVerticalResizers() {
  const grid = document.querySelector('.studio-grid');
  const leftResizer = document.getElementById('wsResizerLeft');
  const rightResizer = document.getElementById('wsResizerRight');
  if (!grid) return;

  const rect = grid.getBoundingClientRect();
  const topPx = Math.max(0, Math.round(rect.top));

  if (leftResizer) {
    const leftX = wsLayout.leftCollapsed ? 0 : wsLayout.leftWidth;
    leftResizer.style.top = `${topPx}px`;
    leftResizer.style.left = `${Math.max(0, leftX - 5)}px`;
    const btn = leftResizer.querySelector('.ws-resizer-toggle');
    if (btn) {
      btn.textContent = wsLayout.leftCollapsed ? '▶' : '◀';
      btn.title = wsLayout.leftCollapsed ? 'กางแถบซ้าย (ซีน/ตัวเลข/ซับ)' : 'หุบแถบซ้ายเพื่อเพิ่มพื้นที่จอ';
      btn.style.left = wsLayout.leftCollapsed ? '6px' : '-5px';
    }
  }

  if (rightResizer) {
    const rightX = wsLayout.rightCollapsed ? window.innerWidth : (window.innerWidth - wsLayout.rightWidth);
    rightResizer.style.top = `${topPx}px`;
    rightResizer.style.left = `${Math.min(window.innerWidth - 10, rightX - 5)}px`;
    const btn = rightResizer.querySelector('.ws-resizer-toggle');
    if (btn) {
      btn.textContent = wsLayout.rightCollapsed ? '◀' : '▶';
      btn.title = wsLayout.rightCollapsed ? 'กางแถบขวา (ตั้งค่าซีน/AI/Layout)' : 'หุบแถบขวาเพื่อเพิ่มพื้นที่จอ';
      btn.style.left = wsLayout.rightCollapsed ? '-16px' : '-5px';
    }
  }
}

function applyLayoutToDom() {
  const grid = document.querySelector('.studio-grid');
  const dock = document.querySelector('.timeline-dock');
  if (!grid) return;

  const leftCol = wsLayout.leftCollapsed ? '0px' : `${wsLayout.leftWidth}px`;
  const rightCol = wsLayout.rightCollapsed ? '0px' : `${wsLayout.rightWidth}px`;
  grid.style.setProperty('--ws-left-col', leftCol);
  grid.style.setProperty('--ws-right-col', rightCol);
  grid.classList.toggle('ws-left-collapsed', Boolean(wsLayout.leftCollapsed));
  grid.classList.toggle('ws-right-collapsed', Boolean(wsLayout.rightCollapsed));

  if (dock) {
    dock.style.setProperty('--ws-timeline-h', `${wsLayout.timelineHeight}px`);
    dock.classList.toggle('ws-collapsed', Boolean(wsLayout.timelineCollapsed));
  }

  // Update layout toolbar active states
  const btnL = document.getElementById('wsToggleLeft');
  const btnB = document.getElementById('wsToggleBottom');
  const btnR = document.getElementById('wsToggleRight');
  if (btnL) btnL.classList.toggle('active', !wsLayout.leftCollapsed);
  if (btnB) btnB.classList.toggle('active', !wsLayout.timelineCollapsed);
  if (btnR) btnR.classList.toggle('active', !wsLayout.rightCollapsed);

  positionVerticalResizers();
  requestAnimationFrame(() => {
    fitPreviewFrame();
    window.dispatchEvent(new Event('resize'));
  });
}

function applyPreset(presetId) {
  if (presetId === 'default') {
    wsLayout.leftWidth = DEFAULT_LAYOUT.leftWidth;
    wsLayout.rightWidth = DEFAULT_LAYOUT.rightWidth;
    wsLayout.timelineHeight = DEFAULT_LAYOUT.timelineHeight;
    wsLayout.leftCollapsed = false;
    wsLayout.rightCollapsed = false;
    wsLayout.timelineCollapsed = false;
  } else if (presetId === 'timeline_focus') {
    wsLayout.leftCollapsed = true;
    wsLayout.rightCollapsed = false;
    wsLayout.rightWidth = 310;
    wsLayout.timelineCollapsed = false;
    wsLayout.timelineHeight = Math.min(420, Math.round(window.innerHeight * 0.44));
  } else if (presetId === 'preview_focus') {
    wsLayout.leftCollapsed = true;
    wsLayout.rightCollapsed = true;
    wsLayout.timelineCollapsed = false;
    wsLayout.timelineHeight = 200;
  } else if (presetId === 'reset_all') {
    wsLayout = { ...DEFAULT_LAYOUT, collapsedCards: {}, cardOrder: [] };
    saveLayout();
    applyLayoutToDom();
    enhanceRightInspectorCards();
    return;
  }
  saveLayout();
  applyLayoutToDom();
}

function mountResizersAndToolbar() {
  const grid = document.querySelector('.studio-grid');
  const dock = document.querySelector('.timeline-dock');
  const previewWrap = document.querySelector('.preview-wrap');
  if (!grid) {
    // Clean up fixed vertical resizers when leaving Studio view (e.g. Starter / Template / AI Lab)
    document.getElementById('wsResizerLeft')?.remove();
    document.getElementById('wsResizerRight')?.remove();
    return;
  }

  // 1. Left vertical resizer
  if (!document.getElementById('wsResizerLeft')) {
    const el = document.createElement('div');
    el.id = 'wsResizerLeft';
    el.className = 'ws-resizer-v';
    el.title = 'ลากซ้าย-ขวาเพื่อปรับขนาดแถบซ้าย (ดับเบิ้ลคลิกเพื่อรีเซ็ต)';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'ws-resizer-toggle';
    toggle.addEventListener('pointerdown', (e) => e.stopPropagation());
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      wsLayout.leftCollapsed = !wsLayout.leftCollapsed;
      saveLayout();
      applyLayoutToDom();
    });
    el.appendChild(toggle);

    el.addEventListener('dblclick', (e) => {
      if (e.target === toggle) return;
      wsLayout.leftCollapsed = false;
      wsLayout.leftWidth = DEFAULT_LAYOUT.leftWidth;
      saveLayout();
      applyLayoutToDom();
    });

    el.addEventListener('pointerdown', (e) => {
      if (e.target === toggle) return;
      e.preventDefault();
      el.classList.add('dragging');
      document.body.classList.add('ws-resizing-active');
      const startX = e.clientX;
      const origW = wsLayout.leftCollapsed ? 0 : wsLayout.leftWidth;
      const onMove = (me) => {
        const nextW = origW + (me.clientX - startX);
        if (nextW < 95) {
          wsLayout.leftCollapsed = true;
        } else {
          wsLayout.leftCollapsed = false;
          wsLayout.leftWidth = clamp(Math.round(nextW), 190, Math.min(540, Math.floor(window.innerWidth * 0.42)));
        }
        applyLayoutToDom();
      };
      const onUp = () => {
        el.classList.remove('dragging');
        document.body.classList.remove('ws-resizing-active');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        saveLayout();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
    document.body.appendChild(el);
  }

  // 2. Right vertical resizer
  if (!document.getElementById('wsResizerRight')) {
    const el = document.createElement('div');
    el.id = 'wsResizerRight';
    el.className = 'ws-resizer-v';
    el.title = 'ลากซ้าย-ขวาเพื่อปรับขนาดแถบขวา (ดับเบิ้ลคลิกเพื่อรีเซ็ต)';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'ws-resizer-toggle';
    toggle.addEventListener('pointerdown', (e) => e.stopPropagation());
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      wsLayout.rightCollapsed = !wsLayout.rightCollapsed;
      saveLayout();
      applyLayoutToDom();
    });
    el.appendChild(toggle);

    el.addEventListener('dblclick', (e) => {
      if (e.target === toggle) return;
      wsLayout.rightCollapsed = false;
      wsLayout.rightWidth = DEFAULT_LAYOUT.rightWidth;
      saveLayout();
      applyLayoutToDom();
    });

    el.addEventListener('pointerdown', (e) => {
      if (e.target === toggle) return;
      e.preventDefault();
      el.classList.add('dragging');
      document.body.classList.add('ws-resizing-active');
      const startX = e.clientX;
      const origW = wsLayout.rightCollapsed ? 0 : wsLayout.rightWidth;
      const onMove = (me) => {
        const nextW = origW - (me.clientX - startX);
        if (nextW < 110) {
          wsLayout.rightCollapsed = true;
        } else {
          wsLayout.rightCollapsed = false;
          wsLayout.rightWidth = clamp(Math.round(nextW), 240, Math.min(620, Math.floor(window.innerWidth * 0.45)));
        }
        applyLayoutToDom();
      };
      const onUp = () => {
        el.classList.remove('dragging');
        document.body.classList.remove('ws-resizing-active');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        saveLayout();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
    document.body.appendChild(el);
  }

  // 3. Horizontal resizer at top of .timeline-dock
  if (dock && !document.getElementById('wsResizerBottom')) {
    const el = document.createElement('div');
    el.id = 'wsResizerBottom';
    el.className = 'ws-resizer-h';
    el.title = 'ลากขึ้น-ลงเพื่อขยาย/ย่อพื้นที่ไทม์ไลน์ด้านล่าง (ดับเบิ้ลคลิกเพื่อรีเซ็ต)';

    el.addEventListener('dblclick', () => {
      wsLayout.timelineCollapsed = false;
      wsLayout.timelineHeight = DEFAULT_LAYOUT.timelineHeight;
      saveLayout();
      applyLayoutToDom();
    });

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.classList.add('dragging');
      document.body.classList.add('ws-resizing-active');
      const startY = e.clientY;
      const origH = wsLayout.timelineCollapsed ? 42 : wsLayout.timelineHeight;
      const maxH = Math.max(280, Math.floor(window.innerHeight * 0.68));
      const onMove = (me) => {
        const nextH = origH - (me.clientY - startY);
        if (nextH < 90) {
          wsLayout.timelineCollapsed = true;
        } else {
          wsLayout.timelineCollapsed = false;
          wsLayout.timelineHeight = clamp(Math.round(nextH), 150, maxH);
        }
        applyLayoutToDom();
      };
      const onUp = () => {
        el.classList.remove('dragging');
        document.body.classList.remove('ws-resizing-active');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        saveLayout();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
    dock.insertBefore(el, dock.firstChild);
  }

  // 4. Floating Workspace Layout Bar in .preview-wrap
  if (previewWrap && !document.getElementById('wsLayoutBar')) {
    const bar = document.createElement('div');
    bar.id = 'wsLayoutBar';
    bar.className = 'ws-layout-bar';
    bar.innerHTML = `
      <button type="button" id="wsToggleLeft" class="ws-lb-btn" title="ซ่อน/แสดงแถบซ้าย">◧ ซ้าย</button>
      <button type="button" id="wsToggleBottom" class="ws-lb-btn" title="หุบ/กางไทม์ไลน์ด้านล่าง">⬓ ล่าง</button>
      <button type="button" id="wsToggleRight" class="ws-lb-btn" title="ซ่อน/แสดงแถบขวา">◨ ขวา</button>
      <span class="ws-lb-sep"></span>
      <select id="wsPresetSelect" class="ws-lb-select" title="เลือกโหมดการจัดหน้าจอ">
        <option value="" selected disabled>📐 จัดหน้าจอ...</option>
        <option value="default">มาตรฐาน (3 ช่องสมดุล)</option>
        <option value="timeline_focus">เน้นตัดต่อไทม์ไลน์ (ล่างกว้าง)</option>
        <option value="preview_focus">เน้นจอพรีวิวใหญ่เต็มตา</option>
        <option value="reset_all">↺ รีเซ็ตเลย์เอาต์ทั้งหมด</option>
      </select>
    `;
    previewWrap.appendChild(bar);

    bar.querySelector('#wsToggleLeft')?.addEventListener('click', () => {
      wsLayout.leftCollapsed = !wsLayout.leftCollapsed;
      saveLayout();
      applyLayoutToDom();
    });
    bar.querySelector('#wsToggleBottom')?.addEventListener('click', () => {
      wsLayout.timelineCollapsed = !wsLayout.timelineCollapsed;
      saveLayout();
      applyLayoutToDom();
    });
    bar.querySelector('#wsToggleRight')?.addEventListener('click', () => {
      wsLayout.rightCollapsed = !wsLayout.rightCollapsed;
      saveLayout();
      applyLayoutToDom();
    });
    bar.querySelector('#wsPresetSelect')?.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val) applyPreset(val);
      e.target.selectedIndex = 0;
    });
  }
}

// 5. Right Inspector: Auto-make every .insp-section collapsible & reorderable (↑/↓)
function getCardKey(section, fallbackIdx) {
  if (section.dataset.wsCardKey) return section.dataset.wsCardKey;
  const titleEl = section.querySelector('.insp-title');
  const rawText = (titleEl?.textContent || '').replace(/[↑↓▾▸]/g, '').trim().slice(0, 40);
  const key = rawText || `card_${fallbackIdx}`;
  section.dataset.wsCardKey = key;
  return key;
}

function enhanceRightInspectorCards() {
  const inspector = document.querySelector('.right-inspector');
  if (!inspector) return;

  const sections = Array.from(inspector.querySelectorAll(':scope > .insp-section'));
  if (!sections.length) return;

  // Assign stable keys
  sections.forEach((sec, idx) => getCardKey(sec, idx));

  // Apply saved card order (any new future cards stay cleanly at the end in DOM order)
  if (Array.isArray(wsLayout.cardOrder) && wsLayout.cardOrder.length > 0) {
    const map = new Map(sections.map(s => [s.dataset.wsCardKey, s]));
    const ordered = [];
    wsLayout.cardOrder.forEach(k => {
      if (map.has(k)) {
        ordered.push(map.get(k));
        map.delete(k);
      }
    });
    map.forEach(s => ordered.push(s));
    const alreadyInOrder = ordered.every((el, i) => inspector.children[i] === el);
    if (!alreadyInOrder) {
      ordered.forEach(el => inspector.appendChild(el));
    }
  }

  // Inject collapse + move up/down buttons on each .insp-title
  const currentSections = Array.from(inspector.querySelectorAll(':scope > .insp-section'));
  currentSections.forEach((sec) => {
    const key = sec.dataset.wsCardKey;
    const titleEl = sec.querySelector(':scope > .insp-title');
    if (!titleEl) return;

    const isCollapsed = Boolean(wsLayout.collapsedCards[key]);
    sec.classList.toggle('ws-card-collapsed', isCollapsed);

    let actions = titleEl.querySelector('.ws-card-actions');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'ws-card-actions';
      actions.innerHTML = `
        <button type="button" class="ws-card-btn ws-btn-up" title="เลื่อนกล่องนี้ขึ้น">↑</button>
        <button type="button" class="ws-card-btn ws-btn-down" title="เลื่อนกล่องนี้ลง">↓</button>
        <button type="button" class="ws-card-btn ws-btn-fold" title="พับ/กางกล่องนี้">${isCollapsed ? '▸' : '▾'}</button>
      `;
      titleEl.appendChild(actions);

      const toggleFold = () => {
        wsLayout.collapsedCards[key] = !wsLayout.collapsedCards[key];
        sec.classList.toggle('ws-card-collapsed', Boolean(wsLayout.collapsedCards[key]));
        const foldBtn = actions.querySelector('.ws-btn-fold');
        if (foldBtn) foldBtn.textContent = wsLayout.collapsedCards[key] ? '▸' : '▾';
        saveLayout();
      };

      titleEl.addEventListener('click', (e) => {
        if (e.target.closest('.ws-card-actions') || e.target.closest('button, select, input, a')) return;
        toggleFold();
      });

      actions.querySelector('.ws-btn-fold')?.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFold();
      });

      actions.querySelector('.ws-btn-up')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const prev = sec.previousElementSibling;
        if (prev && prev.classList.contains('insp-section')) {
          inspector.insertBefore(sec, prev);
          wsLayout.cardOrder = Array.from(inspector.querySelectorAll(':scope > .insp-section')).map(s => s.dataset.wsCardKey);
          saveLayout();
        }
      });

      actions.querySelector('.ws-btn-down')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = sec.nextElementSibling;
        if (next && next.classList.contains('insp-section')) {
          inspector.insertBefore(next, sec);
          wsLayout.cardOrder = Array.from(inspector.querySelectorAll(':scope > .insp-section')).map(s => s.dataset.wsCardKey);
          saveLayout();
        }
      });
    } else {
      const foldBtn = actions.querySelector('.ws-btn-fold');
      if (foldBtn) foldBtn.textContent = isCollapsed ? '▸' : '▾';
    }
  });
}

let previewResizeObserver = null;
function attachPreviewResizeObserver() {
  const wrap = document.querySelector('.preview-wrap');
  if (!wrap || wrap.dataset.wsResizeObs === '1') return;
  wrap.dataset.wsResizeObs = '1';
  if (previewResizeObserver) previewResizeObserver.disconnect();
  previewResizeObserver = new ResizeObserver(() => {
    fitPreviewFrame();
    positionVerticalResizers();
  });
  previewResizeObserver.observe(wrap);
}


// 6. Convert raw seconds inputs (#scStartInput, #scEndInput) to intuitive นาที : วินาที (MM:SS)
function splitMinSec(totalSec) {
  const s = Math.max(0, Number(totalSec) || 0);
  let m = Math.floor(s / 60);
  let rem = +(s - m * 60).toFixed(1);
  if (rem >= 60) {
    m += 1;
    rem = 0;
  }
  return { m, rem };
}

function fmtMinSecText(totalSec) {
  const { m, rem } = splitMinSec(totalSec);
  const remStr = Number.isInteger(rem) ? String(rem).padStart(2, '0') : rem.toFixed(1).padStart(4, '0');
  return `${String(m).padStart(2, '0')}:${remStr}`;
}

function enhanceSceneTimeInputs() {
  const startRaw = document.getElementById('scStartInput');
  const endRaw = document.getElementById('scEndInput');
  if (!startRaw || !endRaw) return;

  const setupPair = (rawInput, labelText) => {
    const col = rawInput.parentElement;
    if (!col) return;
    const labelEl = col.querySelector('.field-label');
    if (labelEl && labelEl.textContent !== labelText) {
      labelEl.textContent = labelText;
    }

    if (rawInput.dataset.wsMmssReady === '1') {
      // Sync displayed values if raw input changed externally
      const group = col.querySelector('.ws-mmss-group');
      if (group && document.activeElement !== group.querySelector('.ws-mmss-min') && document.activeElement !== group.querySelector('.ws-mmss-sec')) {
        const { m, rem } = splitMinSec(rawInput.value);
        group.querySelector('.ws-mmss-min').value = m;
        group.querySelector('.ws-mmss-sec').value = rem;
      }
      return;
    }

    rawInput.dataset.wsMmssReady = '1';
    rawInput.style.display = 'none';

    const { m, rem } = splitMinSec(rawInput.value);
    const group = document.createElement('div');
    group.className = 'ws-mmss-group';
    group.innerHTML = `
      <div class="ws-mmss-wrap">
        <input type="number" min="0" step="1" class="ws-mmss-box ws-mmss-min" value="${m}" aria-label="${labelText} นาที" />
        <span class="ws-mmss-unit">น.</span>
      </div>
      <span class="ws-mmss-colon">:</span>
      <div class="ws-mmss-wrap">
        <input type="number" min="-0.5" max="60" step="0.5" class="ws-mmss-box ws-mmss-sec" value="${rem}" aria-label="${labelText} วินาที" />
        <span class="ws-mmss-unit">วิ</span>
      </div>
    `;
    col.appendChild(group);

    const minInp = group.querySelector('.ws-mmss-min');
    const secInp = group.querySelector('.ws-mmss-sec');

    const commit = () => {
      let mins = Math.max(0, Math.floor(Number(minInp.value) || 0));
      let secs = Number(secInp.value);
      if (!Number.isFinite(secs)) secs = 0;

      // Carry / borrow between seconds and minutes cleanly
      if (secs >= 60) {
        mins += Math.floor(secs / 60);
        secs = +(secs % 60).toFixed(1);
      } else if (secs < 0) {
        if (mins > 0) {
          mins -= 1;
          secs = +(60 + secs).toFixed(1);
        } else {
          secs = 0;
        }
      } else {
        secs = +secs.toFixed(1);
      }

      minInp.value = mins;
      secInp.value = secs;
      const total = +(mins * 60 + secs).toFixed(1);
      rawInput.value = String(total);
      rawInput.dispatchEvent(new Event('change', { bubbles: true }));
    };

    minInp.addEventListener('change', commit);
    secInp.addEventListener('change', commit);
    [minInp, secInp].forEach(inp => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit();
          inp.blur();
        }
      });
    });
  };

  setupPair(startRaw, 'เริ่ม (นาที : วินาที)');
  setupPair(endRaw, 'จบ (นาที : วินาที)');

  // Show scene duration summary right under the two-col grid
  const twoCol = startRaw.closest('.two-col');
  if (twoCol) {
    let durEl = twoCol.nextElementSibling;
    if (!durEl || !durEl.classList.contains('ws-mmss-dur')) {
      durEl = document.createElement('div');
      durEl.className = 'ws-mmss-dur tabular';
      twoCol.insertAdjacentElement('afterend', durEl);
    }
    const s = Number(startRaw.value) || 0;
    const e = Number(endRaw.value) || 0;
    const dur = Math.max(0, +(e - s).toFixed(1));
    durEl.innerHTML = `<span>ช่วงเวลา: ${fmtMinSecText(s)} – ${fmtMinSecText(e)}</span><span>ความยาวซีน: <b>${dur} วิ</b></span>`;
  }
}

function syncWorkspaceLayout() {
  mountResizersAndToolbar();
  if (document.querySelector('.studio-grid')) {
    applyLayoutToDom();
    enhanceRightInspectorCards();
    attachPreviewResizeObserver();
    enhanceSceneTimeInputs();
  }
}

injectWorkspaceStyles();
syncWorkspaceLayout();

let syncRaf = 0;
const wsObserver = new MutationObserver(() => {
  if (syncRaf) return;
  syncRaf = requestAnimationFrame(() => {
    syncRaf = 0;
    syncWorkspaceLayout();
  });
});
wsObserver.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });

window.addEventListener('resize', () => {
  positionVerticalResizers();
  fitPreviewFrame();
});
