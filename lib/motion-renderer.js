import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { getToolPaths } from './media-tools.js';
import { getActiveProviderConfig } from './gemini-agent.js';
import { mixSfxTrack } from './sfx-engine.js';
import { renderMotionGraphicHtml, getMotionSfxEvents } from '../shared/motion-presets.js';

const ROOT = process.cwd();
const MOTION_DIR = path.join(ROOT, 'data', 'motion-studio');
const MOTION_FILES_DIR = path.join(MOTION_DIR, 'files');
const MOTION_HISTORY_PATH = path.join(MOTION_DIR, 'history.json');

const motionJobs = new Map();

export function ensureMotionDirs() {
  fs.mkdirSync(MOTION_FILES_DIR, { recursive: true });
}

export function getMotionFilesDir() {
  ensureMotionDirs();
  return MOTION_FILES_DIR;
}

export function readMotionHistory() {
  try {
    if (!fs.existsSync(MOTION_HISTORY_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(MOTION_HISTORY_PATH, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMotionHistory(items) {
  ensureMotionDirs();
  fs.writeFileSync(MOTION_HISTORY_PATH, JSON.stringify(items.slice(0, 100), null, 2), 'utf8');
}

export function prependMotionClip(item) {
  const list = readMotionHistory();
  list.unshift(item);
  saveMotionHistory(list);
  return item;
}

export function deleteMotionClip(clipId) {
  const list = readMotionHistory();
  const idx = list.findIndex(it => it.id === clipId);
  if (idx === -1) return false;
  const [removed] = list.splice(idx, 1);
  saveMotionHistory(list);
  if (removed?.fileName) {
    const full = path.join(MOTION_FILES_DIR, path.basename(removed.fileName));
    if (fs.existsSync(full)) {
      try { fs.unlinkSync(full); } catch {}
    }
  }
  return true;
}

export function getMotionJobStatus(jobId) {
  return motionJobs.get(jobId) || { state: 'idle', percent: 0, stepLabel: '' };
}

/**
 * AI Prompt-to-Motion generator (inspired by prompt-motion.com).
 * Generates self-contained deterministic HTML/CSS/SVG/JS implementing window.__setMotionTime(sec).
 */
export async function generatePromptMotionCode({
  prompt,
  aspectRatio = '16:9',
  duration = 6,
  transparent = false,
}) {
  const cleanPrompt = String(prompt || '').trim();
  if (!cleanPrompt) throw new Error('กรุณาใส่คำสั่ง (Prompt) สำหรับสร้างโมชั่นกราฟิก');

  const cfg = getActiveProviderConfig();
  if (!cfg.apiKey && cfg.provider !== 'openai_compat') {
    throw new Error('ยังไม่ได้ตั้งค่า AI API Key กรุณาใส่คีย์ในหน้า "ตั้งค่า API" ก่อนใช้โหมด Prompt-to-Motion');
  }

  const isVert = aspectRatio === '9:16';
  const W = isVert ? 1080 : 1920;
  const H = isVert ? 1920 : 1080;
  const dur = Math.max(2, Math.min(15, Number(duration) || 6));

  const systemPrompt = `You are a world-class broadcast motion designer (like prompt-motion.com showreels, Apple Keynote, Vox explainers, and high-energy YouTube tech reviews).
Output ONLY a single complete, self-contained HTML5 document (<!DOCTYPE html>...</html>) with zero markdown fences or explanation.
Strict technical rules:
1. Exact viewport: width: ${W}px; height: ${H}px; overflow: hidden; margin: 0; padding: 0;${transparent ? ' background: transparent;' : ''}
2. Load Google Fonts 'Prompt' and 'IBM Plex Sans Thai' for crisp Thai & English typography.
3. Implement deterministic frame-accurate motion via:
   - window.__MOTION_DURATION__ = ${dur};
   - window.__setMotionTime = function(sec) { ... } — MUST drive ALL animations purely from \`sec\` (0 to ${dur}) using smooth spring/expo easing (NO CSS @keyframes or setTimeout for main motion, so Playwright frame capture at 30fps matches live preview 100%).
   - Include entrance (0–1.5s), mid-scene dynamic motion/emphasis, and clean exit (${Math.max(1.5, dur - 0.5).toFixed(2)}s–${dur}s).
   - Auto-loop via requestAnimationFrame when window.__AUTO_PLAY__ !== false, and expose window.__playMotion(fromSec) and window.__pauseMotion().
4. Never use external image URLs that might 404; use crisp inline SVG, gradients, kinetic typography, glass cards, animated charts, and geometric shapes.`;

  const userMsg = `Design a ${dur}-second ${aspectRatio} (${W}x${H}) professional motion graphics piece for:\n${cleanPrompt}`;

  let rawHtml = '';
  if (cfg.provider === 'gemini') {
    const models = Array.from(new Set([cfg.model || 'gemini-2.5-flash', 'gemini-2.5-flash']));
    let lastErr = '';
    for (const m of models) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userMsg }] }],
          generationConfig: { temperature: 0.7 },
        }),
      });
      const j = await r.json().catch(() => ({}));
      const out = j?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
      if (r.ok && out) {
        rawHtml = out;
        break;
      }
      lastErr = j?.error?.message || `Gemini HTTP ${r.status}`;
    }
    if (!rawHtml) throw new Error(lastErr || 'AI ไม่สามารถสร้างโค้ดโมชั่นได้');
  } else if (cfg.provider === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': cfg.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: cfg.model || 'claude-3-7-sonnet-latest',
        max_tokens: 8192,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMsg }],
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j?.error?.message || `Anthropic HTTP ${r.status}`);
    rawHtml = (j?.content || []).map(c => c.text || '').join('').trim();
  } else {
    const base = (cfg.baseUrl || (cfg.provider === 'openrouter' ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1')).replace(/\/+$/, '');
    const r = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}),
      },
      body: JSON.stringify({
        model: cfg.model || 'gpt-4.1-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMsg },
        ],
        temperature: 0.7,
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j?.error?.message || `AI HTTP ${r.status}`);
    rawHtml = j?.choices?.[0]?.message?.content?.trim() || '';
  }

  const cleaned = rawHtml.replace(/^```(?:html)?\s*/i, '').replace(/\s*```$/i, '').trim();
  if (!cleaned.includes('<') || !cleaned.includes('__setMotionTime')) {
    throw new Error('โค้ดโมชั่นที่ AI สร้างไม่สมบูรณ์ กรุณาลองกดสร้างใหม่อีกครั้ง');
  }
  return cleaned;
}

/**
 * Full-scene 30fps Playwright + FFmpeg Motion Graphic Renderer
 * Supports both MP4 (H.264 + Auto-SFX) and Transparent WebM Overlay (VP9 Alpha + Auto-SFX).
 */
export async function startMotionRenderJob(config = {}) {
  const { ffmpeg, browser: browserExe } = getToolPaths();
  if (!ffmpeg) throw new Error('ไม่พบ FFmpeg ในระบบ');
  if (!browserExe) throw new Error('ไม่พบ Chrome / Chromium / Edge สำหรับเรนเดอร์');

  ensureMotionDirs();
  const jobId = `mot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const isTransparent = Boolean(config.transparent || config.format === 'webm_alpha');
  const ext = isTransparent ? '.webm' : '.mp4';
  const fileName = `${jobId}${ext}`;
  const outPath = path.join(MOTION_FILES_DIR, fileName);

  const isVert = config.aspectRatio === '9:16';
  const W = isVert ? 1080 : 1920;
  const H = isVert ? 1920 : 1080;
  const fps = 30;
  const dur = Math.max(2, Math.min(20, Number(config.duration) || 6));

  const setStatus = (patch) => {
    const prev = motionJobs.get(jobId) || {};
    motionJobs.set(jobId, { ...prev, ...patch, updatedAt: Date.now() });
  };

  setStatus({ state: 'running', percent: 5, stepLabel: 'กำลังเปิด Chromium เรนเดอร์โมชั่นกราฟิก 30fps...' });

  (async () => {
    const workDir = path.join(MOTION_DIR, '_work', jobId);
    fs.mkdirSync(workDir, { recursive: true });
    let browser = null;
    try {
      const html = renderMotionGraphicHtml({ ...config, transparent: isTransparent }, { autoPlay: false });
      browser = await chromium.launch({
        executablePath: browserExe,
        headless: true,
        args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
      });
      const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
      await page.setContent(html, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);

      const totalFrames = Math.max(15, Math.round(dur * fps));
      const frameExt = isTransparent ? 'png' : 'jpg';

      for (let f = 0; f < totalFrames; f++) {
        const tSec = +(f / fps).toFixed(4);
        await page.evaluate((t) => window.__setMotionTime && window.__setMotionTime(t), tSec);
        const frameFile = path.join(workDir, `f_${String(f).padStart(5, '0')}.${frameExt}`);
        await page.screenshot({
          path: frameFile,
          type: isTransparent ? 'png' : 'jpeg',
          ...(isTransparent ? { omitBackground: true } : { quality: 93 }),
        });
        if (f % 15 === 0 || f === totalFrames - 1) {
          const pct = Math.round(10 + (f / totalFrames) * 68);
          setStatus({ state: 'running', percent: pct, stepLabel: `กำลังจับเฟรมโมชั่น ${f + 1}/${totalFrames} (${fps}fps)...` });
        }
      }

      await browser.close();
      browser = null;

      let sfxWav = null;
      if (config.sfxEnabled !== false) {
        setStatus({ state: 'running', percent: 82, stepLabel: 'กำลังสังเคราะห์เสียงเอฟเฟกต์ (Whoosh / Pop / Slam)...' });
        const events = Array.isArray(config.sfxEvents) && config.sfxEvents.length
          ? config.sfxEvents
          : getMotionSfxEvents(config.templateId, dur, (config.items || []).length);
        sfxWav = mixSfxTrack({
          events,
          totalDurationSec: dur,
          outWavPath: path.join(workDir, 'sfx.wav'),
          masterVolume: 0.85,
        });
      }

      setStatus({ state: 'running', percent: 90, stepLabel: isTransparent ? 'กำลังเข้ารหัส WebM พื้นใส (VP9 Alpha)...' : 'กำลังเข้ารหัส MP4 1080p 30fps...' });
      const ffArgs = ['-y', '-v', 'error', '-framerate', String(fps), '-i', path.join(workDir, `f_%05d.${frameExt}`)];
      if (sfxWav && fs.existsSync(sfxWav)) {
        ffArgs.push('-i', sfxWav);
      }

      if (isTransparent) {
        ffArgs.push(
          '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '4M', '-auto-alt-ref', '0',
          ...(sfxWav ? ['-c:a', 'libopus', '-b:a', '128k', '-shortest'] : ['-an']),
          outPath
        );
      } else {
        ffArgs.push(
          '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps),
          ...(sfxWav ? ['-c:a', 'aac', '-b:a', '192k', '-shortest'] : ['-an']),
          '-movflags', '+faststart',
          outPath
        );
      }

      execFileSync(ffmpeg, ffArgs);

      const item = prependMotionClip({
        id: jobId,
        templateId: config.templateId || 'kinetic_title_slam',
        title: config.title || 'Motion Graphic',
        themeId: config.themeId || 'hooninside_gold',
        typoStyle: config.typoStyle || 'mask_slide',
        aspectRatio: config.aspectRatio || '16:9',
        duration: dur,
        transparent: isTransparent,
        sfxEnabled: config.sfxEnabled !== false,
        fileName,
        url: `/motion-media/${fileName}`,
        createdAt: new Date().toISOString(),
      });

      setStatus({ state: 'done', percent: 100, stepLabel: 'เรนเดอร์โมชั่นกราฟิกสำเร็จแล้ว!', item });
    } catch (err) {
      if (browser) { try { await browser.close(); } catch {} }
      setStatus({ state: 'error', percent: 0, stepLabel: `เรนเดอร์ไม่สำเร็จ: ${err.message}`, error: err.message });
    } finally {
      try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}
    }
  })();

  return { started: true, jobId };
}
