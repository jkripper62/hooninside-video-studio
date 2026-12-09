// Pro Timeline Audio-Sync & Direct Drag Editor
// - Aligns .scene-track blocks 1:1 horizontally with #waveformWrap above it
// - Mirrors live Playhead line across both Waveform and Scene Track
// - Drag left/right edge of any scene block to trim (with smart rolling edit on touching neighbor; hold Alt to trim solo)
// - Drag middle of any scene block left/right to slide scene timing to match spoken audio
// - 1-click "📍 เริ่มซีนที่เสียงตอนนี้" & "🏁 จบซีนที่เสียงตอนนี้" buttons to snap active scene to audio playhead
// - Syncs changes directly into app.js live state (no page reload, preserves audio & auto-saves)

let tsEpisode = null;
let tsEpisodeId = '';
let tsFetching = false;
let tsDragging = false;
let playheadObs = null;

function fmtMMSS(sec, showTenths = false) {
  const s = Math.max(0, Number(sec) || 0);
  let m = Math.floor(s / 60);
  let rem = showTenths ? +(s - m * 60).toFixed(1) : Math.floor(s - m * 60);
  if (rem >= 60) {
    m += 1;
    rem = 0;
  }
  const remStr = showTenths
    ? (Number.isInteger(rem) ? `${String(rem).padStart(2, '0')}.0` : rem.toFixed(1).padStart(4, '0'))
    : String(rem).padStart(2, '0');
  return `${String(m).padStart(2, '0')}:${remStr}`;
}

function showTsToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__tsToastTimer);
  window.__tsToastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}

function parsePlayheadSec() {
  const tc = document.getElementById('timecodeReadout');
  if (tc) {
    const left = (tc.textContent || '').split('/')[0].trim();
    const m = left.match(/(\d+):(\d+(?:\.\d+)?)/);
    if (m) return +(parseInt(m[1], 10) * 60 + parseFloat(m[2])).toFixed(1);
  }
  const ph = document.getElementById('playheadLine');
  const totalDur = Math.max(1, Number(tsEpisode?.duration || 60));
  if (ph && ph.style.left) {
    const pct = parseFloat(ph.style.left) || 0;
    return +((pct / 100) * totalDur).toFixed(1);
  }
  return 0;
}

function getSelectedSceneId() {
  const active = document.querySelector('.tl-seg.active[data-scene-id]')
    || document.querySelector('.left-rail .scene-item.active[data-scene-id]');
  return active?.dataset?.sceneId || '';
}

function injectTimelineSyncStyles() {
  if (document.getElementById('tsSyncStyles')) return;
  const style = document.createElement('style');
  style.id = 'tsSyncStyles';
  style.textContent = `
    /* 1:1 Time-aligned Scene Track matching #waveformWrap width */
    .scene-track.ts-aligned {
      position: relative !important;
      display: block !important;
      overflow: hidden !important;
      padding: 0 !important;
      user-select: none !important;
    }

    .scene-track.ts-aligned .tl-seg {
      position: absolute !important;
      top: 5px !important;
      bottom: 5px !important;
      min-width: 14px !important;
      padding: 5px 10px !important;
      margin: 0 !important;
      cursor: grab !important;
      box-sizing: border-box !important;
      touch-action: none !important;
      transition: border-color 100ms ease, background-color 100ms ease !important;
    }

    .scene-track.ts-aligned .tl-seg.ts-dragging {
      cursor: grabbing !important;
      z-index: 20 !important;
      border-color: #EA580C !important;
      background: #FFF7ED !important;
      box-shadow: 0 4px 14px rgba(234, 88, 12, 0.25) !important;
    }

    /* Left & Right Trim Handles */
    .ts-handle {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 9px;
      cursor: ew-resize;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: center;
      touch-action: none;
    }
    .ts-handle-l { left: 0; border-radius: 6px 0 0 6px; }
    .ts-handle-r { right: 0; border-radius: 0 6px 6px 0; }
    .ts-handle::after {
      content: '';
      width: 3px;
      height: 22px;
      border-radius: 99px;
      background: rgba(148, 163, 184, 0.45);
      transition: background 0.12s, height 0.12s;
    }
    .tl-seg:hover .ts-handle::after,
    .ts-handle:hover::after,
    .tl-seg.ts-dragging .ts-handle::after {
      background: #EA580C;
      height: 30px;
    }

    /* Synchronized Playhead Line on Scene Track */
    .ts-playhead-line {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      background: #EA580C;
      pointer-events: none;
      z-index: 25;
      box-shadow: 0 0 6px rgba(234, 88, 12, 0.55);
    }
    .ts-playhead-line::before {
      content: '';
      position: absolute;
      top: 0;
      left: -4px;
      width: 10px;
      height: 6px;
      background: #EA580C;
      clip-path: polygon(0 0, 100% 0, 50% 100%);
    }

    /* Floating Drag Timecode Tooltip */
    .ts-drag-tip {
      position: fixed;
      z-index: 9999;
      pointer-events: none;
      background: #0F172A;
      color: #F8FAFC;
      border: 1px solid #EA580C;
      border-radius: 8px;
      padding: 4px 10px;
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.28);
      white-space: nowrap;
      transform: translate(-50%, -115%);
    }

    /* Snap-to-Playhead Toolbar Buttons */
    .ts-btn-snap {
      background: #FFF7ED !important;
      color: #C2410C !important;
      border: 1px solid #FDBA74 !important;
      font-weight: 700 !important;
    }
    .ts-btn-snap:hover {
      background: #FFEDD5 !important;
      border-color: #EA580C !important;
    }
  `;
  document.head.appendChild(style);
}

async function fetchEpisodeData(force = false) {
  if (!document.getElementById('previewIframe')) {
    tsEpisode = null;
    tsEpisodeId = '';
    return null;
  }
  const lastId = sessionStorage.getItem('ms_last_ep_id') || '';
  if (!force && tsEpisode && tsEpisodeId && (!lastId || tsEpisodeId === lastId)) {
    return tsEpisode;
  }
  if (tsFetching) return tsEpisode;
  tsFetching = true;
  try {
    const r = await fetch('/api/episodes');
    const j = await r.json().catch(() => ({}));
    const list = j.episodes || [];
    const titleVal = (document.getElementById('epTitleInput')?.value || '').trim();
    let match = list.find(e => e.id === lastId);
    if (!match && titleVal) match = list.find(e => (e.title || '').trim() === titleVal);
    if (!match) match = list[0];
    if (!match) return null;
    const r2 = await fetch(`/api/episodes/${encodeURIComponent(match.id)}`);
    const j2 = await r2.json().catch(() => ({}));
    if (j2.episode) {
      tsEpisode = j2.episode;
      tsEpisodeId = j2.episode.id;
      sessionStorage.setItem('ms_last_ep_id', tsEpisodeId);
    }
    return tsEpisode;
  } catch {
    return tsEpisode;
  } finally {
    tsFetching = false;
  }
}

// Push updated scene timings directly into app.js live state via its native inputs (zero page reload!)
function commitSceneTimingsToApp(updates, keepSceneId) {
  const prevAudio = document.querySelector('audio');
  const savedTime = prevAudio ? prevAudio.currentTime : null;
  const wasPlaying = prevAudio ? !prevAudio.paused : false;

  for (const u of updates) {
    // Update local cache immediately
    const cached = (tsEpisode?.scenes || []).find(s => s.id === u.sceneId);
    const oldStart = cached ? Number(cached.start || 0) : 0;
    if (cached) {
      if (u.start !== undefined) cached.start = u.start;
      if (u.end !== undefined) cached.end = u.end;
    }

    const selItem = document.querySelector(`.left-rail .scene-item[data-scene-id="${CSS.escape(u.sceneId)}"]`);
    if (selItem) selItem.click();

    const applyStart = () => {
      if (u.start === undefined) return;
      const inp = document.getElementById('scStartInput');
      if (inp) {
        inp.value = String(u.start);
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };
    const applyEnd = () => {
      if (u.end === undefined) return;
      const inp = document.getElementById('scEndInput');
      if (inp) {
        inp.value = String(u.end);
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };

    // Apply in safe order so app.js's Math.max(sc.start + 1, end) clamp never distorts values
    if (u.start !== undefined && u.start > oldStart) {
      applyEnd();
      applyStart();
    } else {
      applyStart();
      applyEnd();
    }
  }

  if (keepSceneId) {
    const keepEl = document.querySelector(`.left-rail .scene-item[data-scene-id="${CSS.escape(keepSceneId)}"]`);
    if (keepEl) keepEl.click();
  }

  // Restore playhead position if user was scrubbing/listening
  if (prevAudio && savedTime !== null && Number.isFinite(savedTime)) {
    try {
      prevAudio.currentTime = savedTime;
      if (wasPlaying && prevAudio.paused) prevAudio.play().catch(() => {});
    } catch {}
  }
}

function getScenesFromDomOrCache() {
  const domSegs = Array.from(document.querySelectorAll('.scene-track .tl-seg'));
  if (!tsEpisode?.scenes?.length) return [];
  // Sync order with DOM
  const map = new Map(tsEpisode.scenes.map(s => [s.id, s]));
  const ordered = domSegs.map(el => map.get(el.dataset.sceneId)).filter(Boolean);
  return ordered.length === domSegs.length ? ordered : tsEpisode.scenes;
}

function syncPlayheadMirror() {
  const srcPh = document.getElementById('playheadLine');
  const track = document.querySelector('.scene-track');
  if (!srcPh || !track) return;

  let mirror = document.getElementById('tsPlayheadLine');
  if (!mirror) {
    mirror = document.createElement('div');
    mirror.id = 'tsPlayheadLine';
    mirror.className = 'ts-playhead-line';
    track.appendChild(mirror);
  }
  mirror.style.left = srcPh.style.left || '0%';

  if (playheadObs) playheadObs.disconnect();
  playheadObs = new MutationObserver(() => {
    const m = document.getElementById('tsPlayheadLine');
    if (m && srcPh) m.style.left = srcPh.style.left || '0%';
  });
  playheadObs.observe(srcPh, { attributes: true, attributeFilter: ['style'] });
}

function layoutAndBindSceneTrack() {
  if (tsDragging) return;
  const track = document.querySelector('.scene-track');
  if (!track || !tsEpisode?.scenes?.length) return;

  const totalDur = Math.max(1, Number(tsEpisode.duration || 1));
  const segs = Array.from(track.querySelectorAll('.tl-seg'));
  if (!segs.length) return;

  track.classList.add('ts-aligned');

  const sceneMap = new Map(tsEpisode.scenes.map(s => [s.id, s]));
  const hasUnknownSeg = segs.some(seg => !sceneMap.has(seg.dataset.sceneId));
  if (hasUnknownSeg || segs.length !== tsEpisode.scenes.length) {
    if (!tsFetching) {
      fetchEpisodeData(true).then(() => layoutAndBindSceneTrack());
    }
    return;
  }

  // Also refresh cached start/end of currently selected scene from #scStartInput / #scEndInput if present
  const selId = getSelectedSceneId();
  if (selId && sceneMap.has(selId)) {
    const sInp = document.getElementById('scStartInput');
    const eInp = document.getElementById('scEndInput');
    if (sInp && eInp) {
      const sv = Number(sInp.value);
      const ev = Number(eInp.value);
      if (Number.isFinite(sv)) sceneMap.get(selId).start = sv;
      if (Number.isFinite(ev)) sceneMap.get(selId).end = ev;
    }
  }

  segs.forEach((seg) => {
    const sc = sceneMap.get(seg.dataset.sceneId);
    if (!sc) return;

    const start = Math.max(0, Number(sc.start || 0));
    const end = Math.max(start + 0.5, Number(sc.end || start + 5));
    const dur = +(end - start).toFixed(1);
    const leftPct = Math.max(0, Math.min(99, (start / totalDur) * 100));
    const widthPct = Math.max(1.2, Math.min(100 - leftPct, (dur / totalDur) * 100));

    seg.style.left = `${leftPct.toFixed(3)}%`;
    seg.style.width = `${widthPct.toFixed(3)}%`;
    seg.title = `${sc.sectionTag || sc.layout}\nช่วงเวลา: ${fmtMMSS(start, true)} – ${fmtMMSS(end, true)} (${dur} วิ)\n💡 ลากซ้าย-ขวาเพื่อเลื่อนตำแหน่ง · ลากขอบซ้าย/ขวาเพื่อยืด-หดให้ตรงเสียง`;

    const timeEl = seg.querySelector('.tl-seg-time');
    if (timeEl) {
      timeEl.textContent = `${fmtMMSS(start)}–${fmtMMSS(end)} (${dur}วิ)`;
    }

    if (seg.dataset.tsBound === '1') return;
    seg.dataset.tsBound = '1';

    // Add Left & Right trim handles
    const hLeft = document.createElement('div');
    hLeft.className = 'ts-handle ts-handle-l';
    hLeft.title = 'ลากขอบซ้ายเพื่อปรับจุดเริ่มซีน (กด Alt ค้างถ้าไม่อยากขยับซีนก่อนหน้า)';
    const hRight = document.createElement('div');
    hRight.className = 'ts-handle ts-handle-r';
    hRight.title = 'ลากขอบขวาเพื่อปรับจุดจบซีน (กด Alt ค้างถ้าไม่อยากขยับซีนถัดไป)';
    seg.appendChild(hLeft);
    seg.appendChild(hRight);

    const startDrag = (e, mode) => {
      if (e.button !== 0) return;
      e.stopPropagation();

      const allScenes = getScenesFromDomOrCache();
      const idx = allScenes.findIndex(s => s.id === sc.id);
      if (idx === -1) return;

      const curSc = allScenes[idx];
      const prevSc = idx > 0 ? allScenes[idx - 1] : null;
      const nextSc = idx < allScenes.length - 1 ? allScenes[idx + 1] : null;

      const origStart = Number(curSc.start || 0);
      const origEnd = Number(curSc.end || origStart + 5);
      const origDur = Math.max(1, origEnd - origStart);
      const origPrevEnd = prevSc ? Number(prevSc.end || 0) : null;
      const origNextStart = nextSc ? Number(nextSc.start || 0) : null;

      const prevTouching = prevSc && Math.abs(origPrevEnd - origStart) <= 0.6;
      const nextTouching = nextSc && Math.abs(origNextStart - origEnd) <= 0.6;

      const trackRect = track.getBoundingClientRect();
      const pxPerSec = Math.max(1, trackRect.width / totalDur);
      const startClientX = e.clientX;

      let moved = false;
      let nextStart = origStart;
      let nextEnd = origEnd;
      let nextPrevEnd = origPrevEnd;
      let nextNextStart = origNextStart;

      let tip = null;

      const ensureTip = () => {
        if (!tip) {
          tip = document.createElement('div');
          tip.className = 'ts-drag-tip';
          document.body.appendChild(tip);
        }
        return tip;
      };

      const prevSegEl = prevSc ? track.querySelector(`.tl-seg[data-scene-id="${CSS.escape(prevSc.id)}"]`) : null;
      const nextSegEl = nextSc ? track.querySelector(`.tl-seg[data-scene-id="${CSS.escape(nextSc.id)}"]`) : null;

      const updateVisualSeg = (el, sVal, eVal) => {
        if (!el) return;
        const d = Math.max(0.5, +(eVal - sVal).toFixed(1));
        const lp = Math.max(0, Math.min(99, (sVal / totalDur) * 100));
        const wp = Math.max(1.2, Math.min(100 - lp, (d / totalDur) * 100));
        el.style.left = `${lp.toFixed(3)}%`;
        el.style.width = `${wp.toFixed(3)}%`;
        const te = el.querySelector('.tl-seg-time');
        if (te) te.textContent = `${fmtMMSS(sVal)}–${fmtMMSS(eVal)} (${d}วิ)`;
      };

      const onMove = (me) => {
        const dx = me.clientX - startClientX;
        if (!moved && Math.abs(dx) < 4) return;
        if (!moved) {
          moved = true;
          tsDragging = true;
          seg.classList.add('ts-dragging');
          document.body.style.userSelect = 'none';
        }

        const dt = +(dx / pxPerSec).toFixed(1);
        const solo = me.altKey;

        if (mode === 'left') {
          const minBound = (!solo && prevTouching && prevSc) ? Number(prevSc.start || 0) + 1 : 0;
          const maxBound = origEnd - 1;
          nextStart = Math.max(minBound, Math.min(maxBound, +(origStart + dt).toFixed(1)));
          nextEnd = origEnd;
          if (!solo && prevTouching && prevSc) {
            nextPrevEnd = nextStart;
            updateVisualSeg(prevSegEl, Number(prevSc.start || 0), nextPrevEnd);
          }
        } else if (mode === 'right') {
          const minBound = origStart + 1;
          const maxBound = (!solo && nextTouching && nextSc) ? Number(nextSc.end || totalDur) - 1 : totalDur;
          nextStart = origStart;
          nextEnd = Math.max(minBound, Math.min(maxBound, +(origEnd + dt).toFixed(1)));
          if (!solo && nextTouching && nextSc) {
            nextNextStart = nextEnd;
            updateVisualSeg(nextSegEl, nextNextStart, Number(nextSc.end || totalDur));
          }
        } else {
          // Move entire scene block left/right
          const minBound = (!solo && prevTouching && prevSc) ? Number(prevSc.start || 0) + 1 : 0;
          const maxEnd = (!solo && nextTouching && nextSc) ? Number(nextSc.end || totalDur) - 1 : totalDur;
          const maxStart = Math.max(minBound, maxEnd - origDur);
          nextStart = Math.max(minBound, Math.min(maxStart, +(origStart + dt).toFixed(1)));
          nextEnd = +(nextStart + origDur).toFixed(1);
          if (!solo && prevTouching && prevSc) {
            nextPrevEnd = nextStart;
            updateVisualSeg(prevSegEl, Number(prevSc.start || 0), nextPrevEnd);
          }
          if (!solo && nextTouching && nextSc) {
            nextNextStart = nextEnd;
            updateVisualSeg(nextSegEl, nextNextStart, Number(nextSc.end || totalDur));
          }
        }

        updateVisualSeg(seg, nextStart, nextEnd);

        const tEl = ensureTip();
        const delta = +(mode === 'right' ? (nextEnd - origEnd) : (nextStart - origStart)).toFixed(1);
        const sign = delta > 0 ? `+${delta}` : `${delta}`;
        const durNow = +(nextEnd - nextStart).toFixed(1);
        tEl.textContent = `${fmtMMSS(nextStart, true)} – ${fmtMMSS(nextEnd, true)} (${durNow} วิ | ${sign} วิ)`;
        tEl.style.left = `${me.clientX}px`;
        tEl.style.top = `${trackRect.top}px`;
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        if (tip) tip.remove();
        seg.classList.remove('ts-dragging');
        document.body.style.userSelect = '';

        if (!moved) return;

        // Prevent the subsequent click event from overriding our drag
        const swallowClick = (ce) => {
          ce.stopPropagation();
          ce.preventDefault();
        };
        seg.addEventListener('click', swallowClick, { capture: true, once: true });
        setTimeout(() => seg.removeEventListener('click', swallowClick, { capture: true }), 80);

        const updates = [];
        if (prevSc && nextPrevEnd !== null && nextPrevEnd !== origPrevEnd) {
          updates.push({ sceneId: prevSc.id, end: nextPrevEnd });
        }
        if (nextSc && nextNextStart !== null && nextNextStart !== origNextStart) {
          updates.push({ sceneId: nextSc.id, start: nextNextStart });
        }
        if (nextStart !== origStart || nextEnd !== origEnd) {
          updates.push({ sceneId: curSc.id, start: nextStart, end: nextEnd });
        }

        tsDragging = false;
        if (updates.length > 0) {
          commitSceneTimingsToApp(updates, curSc.id);
          showTsToast(`✅ ปรับเวลา "${curSc.sectionTag || curSc.layout}" เป็น ${fmtMMSS(nextStart, true)} – ${fmtMMSS(nextEnd, true)}`);
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    };

    hLeft.addEventListener('pointerdown', (e) => startDrag(e, 'left'));
    hRight.addEventListener('pointerdown', (e) => startDrag(e, 'right'));
    seg.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.ts-handle')) return;
      startDrag(e, 'move');
    });
  });

  syncPlayheadMirror();
}

function mountSnapButtons() {
  const cutBtn = document.getElementById('proCutSceneBtn') || document.getElementById('dupSceneBtn');
  if (!cutBtn || document.getElementById('tsSnapStartBtn')) return;
  const group = cutBtn.parentElement;
  if (!group) return;

  const snapStartBtn = document.createElement('button');
  snapStartBtn.id = 'tsSnapStartBtn';
  snapStartBtn.type = 'button';
  snapStartBtn.className = 'btn btn-sm ts-btn-snap';
  snapStartBtn.innerHTML = '<span>📍 เริ่มตรงเสียงนี้</span>';
  snapStartBtn.title = 'ตั้งจุดเริ่มของซีนที่เลือกให้ตรงกับตำแหน่งเส้น Playhead เสียงตอนนี้ทันที';
  snapStartBtn.addEventListener('click', () => {
    const scenes = getScenesFromDomOrCache();
    const selId = getSelectedSceneId();
    const idx = scenes.findIndex(s => s.id === selId);
    if (idx === -1) return showTsToast('กรุณาคลิกเลือกซีนก่อนครับ');
    const sc = scenes[idx];
    const prevSc = idx > 0 ? scenes[idx - 1] : null;
    const t = parsePlayheadSec();
    const minT = prevSc ? Number(prevSc.start || 0) + 1 : 0;
    const maxT = Number(sc.end || 0) - 1;
    if (t < minT || t > maxT) {
      return showTsToast(`ตำแหน่งเสียง (${fmtMMSS(t, true)}) อยู่นอกช่วงที่ปรับจุดเริ่มของซีนนี้ได้`);
    }
    const updates = [];
    if (prevSc && Math.abs(Number(prevSc.end || 0) - Number(sc.start || 0)) <= 0.6) {
      updates.push({ sceneId: prevSc.id, end: t });
    }
    updates.push({ sceneId: sc.id, start: t });
    commitSceneTimingsToApp(updates, sc.id);
    showTsToast(`📍 ตั้งจุดเริ่ม "${sc.sectionTag || sc.layout}" เป็น ${fmtMMSS(t, true)} เรียบร้อย`);
  });

  const snapEndBtn = document.createElement('button');
  snapEndBtn.id = 'tsSnapEndBtn';
  snapEndBtn.type = 'button';
  snapEndBtn.className = 'btn btn-sm ts-btn-snap';
  snapEndBtn.innerHTML = '<span>🏁 จบตรงเสียงนี้</span>';
  snapEndBtn.title = 'ตั้งจุดจบของซีนที่เลือกให้ตรงกับตำแหน่งเส้น Playhead เสียงตอนนี้ทันที';
  snapEndBtn.addEventListener('click', () => {
    const scenes = getScenesFromDomOrCache();
    const selId = getSelectedSceneId();
    const idx = scenes.findIndex(s => s.id === selId);
    if (idx === -1) return showTsToast('กรุณาคลิกเลือกซีนก่อนครับ');
    const sc = scenes[idx];
    const nextSc = idx < scenes.length - 1 ? scenes[idx + 1] : null;
    const totalDur = Math.max(1, Number(tsEpisode?.duration || 60));
    const t = parsePlayheadSec();
    const minT = Number(sc.start || 0) + 1;
    const maxT = nextSc ? Number(nextSc.end || totalDur) - 1 : totalDur;
    if (t < minT || t > maxT) {
      return showTsToast(`ตำแหน่งเสียง (${fmtMMSS(t, true)}) อยู่นอกช่วงที่ปรับจุดจบของซีนนี้ได้`);
    }
    const updates = [];
    if (nextSc && Math.abs(Number(nextSc.start || 0) - Number(sc.end || 0)) <= 0.6) {
      updates.push({ sceneId: nextSc.id, start: t });
    }
    updates.push({ sceneId: sc.id, end: t });
    commitSceneTimingsToApp(updates, sc.id);
    showTsToast(`🏁 ตั้งจุดจบ "${sc.sectionTag || sc.layout}" เป็น ${fmtMMSS(t, true)} เรียบร้อย`);
  });

  group.insertBefore(snapEndBtn, cutBtn);
  group.insertBefore(snapStartBtn, snapEndBtn);
}

async function syncTimelineModule() {
  if (!document.getElementById('previewIframe')) {
    tsEpisode = null;
    tsEpisodeId = '';
    return;
  }
  mountSnapButtons();
  await fetchEpisodeData(false);
  layoutAndBindSceneTrack();
}

injectTimelineSyncStyles();
syncTimelineModule();

let tsRaf = 0;
const tsObserver = new MutationObserver(() => {
  if (tsDragging || tsRaf) return;
  tsRaf = requestAnimationFrame(() => {
    tsRaf = 0;
    if (document.getElementById('previewIframe')) {
      mountSnapButtons();
      if (!tsEpisode) {
        syncTimelineModule();
      } else {
        layoutAndBindSceneTrack();
      }
    } else if (tsEpisode) {
      tsEpisode = null;
      tsEpisodeId = '';
    }
  });
});
tsObserver.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
