import fs from 'node:fs';
import path from 'node:path';
import { buildStoryVisualPrompt } from './gemini-agent.js';

export const MAGNIFIC_VIDEO_MODELS = [
  {
    id: 'kling-v3-std',
    name: 'Kling 3 Standard (คุ้มค่า ภาพสวย 5–10 วิ)',
    t2vEndpoint: '/v1/ai/video/kling-v3-std',
    i2vEndpoint: '/v1/ai/video/kling-v3-std',
    pollEndpoint: '/v1/ai/video/kling-v3',
    durations: [5, 10],
    defaultDuration: 5,
    mode: 't2v_i2v',
  },
  {
    id: 'kling-v3-pro',
    name: 'Kling 3 Pro (คุณภาพสูงสุด 1080p · 5–10 วิ)',
    t2vEndpoint: '/v1/ai/video/kling-v3-pro',
    i2vEndpoint: '/v1/ai/video/kling-v3-pro',
    pollEndpoint: '/v1/ai/video/kling-v3',
    durations: [5, 10],
    defaultDuration: 5,
    mode: 't2v_i2v',
  },
  {
    id: 'wan-v2-6-1080p',
    name: 'WAN 2.6 1080p (คลิปยาวสุด 5–15 วิ)',
    t2vEndpoint: '/v1/ai/text-to-video/wan-v2-6-1080p',
    i2vEndpoint: '/v1/ai/image-to-video/wan-v2-6-1080p',
    pollEndpoint: '/v1/ai/text-to-video/wan-v2-6-1080p',
    durations: [5, 10, 15],
    defaultDuration: 5,
    mode: 't2v_i2v',
  },
  {
    id: 'wan-v2-6-720p',
    name: 'WAN 2.6 720p (เร็วขึ้น ประหยัดเครดิต 5–15 วิ)',
    t2vEndpoint: '/v1/ai/text-to-video/wan-v2-6-720p',
    i2vEndpoint: '/v1/ai/image-to-video/wan-v2-6-720p',
    pollEndpoint: '/v1/ai/text-to-video/wan-v2-6-720p',
    durations: [5, 10, 15],
    defaultDuration: 5,
    mode: 't2v_i2v',
  },
  {
    id: 'runway-gen-4-5',
    name: 'Runway Gen 4.5 (ภาพระดับภาพยนตร์ 5–10 วิ)',
    t2vEndpoint: '/v1/ai/text-to-video/runway-4-5',
    i2vEndpoint: '/v1/ai/image-to-video/runway-4-5',
    pollEndpoint: '/v1/ai/text-to-video/runway-4-5',
    durations: [5, 8, 10],
    defaultDuration: 5,
    mode: 't2v_i2v',
  },
  {
    id: 'runway-gen4-turbo',
    name: 'Runway Gen4 Turbo (เจนเร็ว I2V · 5–10 วิ)',
    t2vEndpoint: '/v1/ai/image-to-video/runway-gen4-turbo',
    i2vEndpoint: '/v1/ai/image-to-video/runway-gen4-turbo',
    pollEndpoint: '/v1/ai/image-to-video/runway-gen4-turbo',
    durations: [5, 10],
    defaultDuration: 5,
    mode: 'i2v',
  },
  {
    id: 'minimax-hailuo-2-3-1080p',
    name: 'MiniMax Hailuo 2.3 1080p (รุ่นใหม่สุด T2V/I2V · 6 วิ)',
    t2vEndpoint: '/v1/ai/image-to-video/minimax-hailuo-2-3-1080p',
    i2vEndpoint: '/v1/ai/image-to-video/minimax-hailuo-2-3-1080p',
    pollEndpoint: '/v1/ai/image-to-video/minimax-hailuo-2-3-1080p',
    durations: [6],
    defaultDuration: 6,
    mode: 't2v_i2v',
  },
  {
    id: 'minimax-hailuo-02-1080p',
    name: 'MiniMax Hailuo 02 1080p (T2V/I2V · 6 วิ)',
    t2vEndpoint: '/v1/ai/image-to-video/minimax-hailuo-02-1080p',
    i2vEndpoint: '/v1/ai/image-to-video/minimax-hailuo-02-1080p',
    pollEndpoint: '/v1/ai/image-to-video/minimax-hailuo-02-1080p',
    durations: [6],
    defaultDuration: 6,
    mode: 't2v_i2v',
  },
  {
    id: 'minimax-live',
    name: 'MiniMax Live (เจนเร็ว I2V ภาพประกอบ/อนิเมชั่น · 5 วิ)',
    t2vEndpoint: '/v1/ai/image-to-video/minimax-live',
    i2vEndpoint: '/v1/ai/image-to-video/minimax-live',
    pollEndpoint: '/v1/ai/image-to-video/minimax-live',
    durations: [5],
    defaultDuration: 5,
    mode: 'i2v',
  },
  {
    id: 'ltx-2-fast',
    name: 'LTX 2.0 Fast (เจนเร็วที่สุด ประหยัดเครดิต)',
    t2vEndpoint: '/v1/ai/text-to-video/ltx-2-fast',
    i2vEndpoint: '/v1/ai/image-to-video/ltx-2-fast',
    pollEndpoint: '/v1/ai/text-to-video/ltx-2-fast',
    durations: [6, 8],
    defaultDuration: 6,
    mode: 't2v_i2v',
  },
];

// In-memory job tracker keyed by `${episodeId}:${sceneId}`
const videoJobs = new Map();

export function getVideoJobStatus(episodeId, sceneId) {
  return videoJobs.get(`${episodeId}:${sceneId}`) || { state: 'idle', stepLabel: '' };
}

export function getMagnificConfig() {
  const apiKey = process.env.MAGNIFIC_API_KEY || '';
  const baseUrl = (process.env.MAGNIFIC_BASE_URL || 'https://api.magnific.com').replace(/\/+$/, '');
  const defaultModel = process.env.MAGNIFIC_VIDEO_MODEL || 'kling-v3-std';
  return { apiKey, baseUrl, defaultModel, hasKey: Boolean(apiKey) };
}

export function buildMagnificVideoPrompt({ scene, moodId = 'auto', artStyleId = 'cinematic_editorial', customHint = '' }) {
  const base = buildStoryVisualPrompt({ scene, moodId, artStyleId, customHint });
  return `${base} Smooth slow cinematic camera movement, subtle atmospheric motion, broadcast B-roll quality.`;
}

function extractTaskId(json) {
  return json?.data?.task_id || json?.task_id || json?.data?.id || json?.id || null;
}

function extractPollState(json) {
  const raw = String(json?.data?.status || json?.status || '').toUpperCase();
  const videoUrl =
    (Array.isArray(json?.data?.generated) ? (typeof json.data.generated[0] === 'string' ? json.data.generated[0] : json.data.generated[0]?.url) : null) ||
    json?.data?.video_url ||
    json?.data?.video?.url ||
    json?.video_url ||
    (Array.isArray(json?.generated) ? json.generated[0] : null) ||
    null;

  if (videoUrl || ['COMPLETED', 'SUCCEEDED', 'DONE', 'SUCCESS'].includes(raw)) {
    return { done: true, failed: false, status: raw || 'COMPLETED', videoUrl };
  }
  if (['FAILED', 'ERROR', 'CANCELLED', 'REJECTED'].includes(raw)) {
    return { done: true, failed: true, status: raw, error: json?.data?.error || json?.message || `Task ${raw}` };
  }
  return { done: false, failed: false, status: raw || 'IN_PROGRESS', videoUrl: null };
}

function getModelMaxPromptChars(modelId) {
  if (String(modelId || '').startsWith('kling-v3')) return 2450;
  if (modelId === 'runway-gen4-turbo') return 980;
  return 1950;
}

function clampPrompt(prompt, maxChars) {
  const clean = String(prompt || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  // Cut cleanly at last sentence or word boundary within maxChars
  const slice = clean.slice(0, maxChars);
  const lastDot = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('.\n'), slice.lastIndexOf(', '));
  if (lastDot > maxChars * 0.65) return slice.slice(0, lastDot + 1).trim();
  const lastSpace = slice.lastIndexOf(' ');
  return (lastSpace > maxChars * 0.7 ? slice.slice(0, lastSpace) : slice).trim();
}

function formatMagnificError(json, status, endpoint) {
  const base = json?.message || json?.error?.message || `Magnific API HTTP ${status} (${endpoint})`;
  const invalid = json?.invalid_params || json?.error?.invalid_params || json?.details;
  if (Array.isArray(invalid) && invalid.length > 0) {
    const details = invalid.map(p => (typeof p === 'string' ? p : `${p.name || p.field || ''}${p.reason ? `: ${p.reason}` : ''}`)).filter(Boolean).join(', ');
    if (details) return `${base} — ${details}`;
  }
  return base;
}

function stripDataUri(str) {
  const m = String(str || '').match(/^data:[^;]+;base64,(.+)$/);
  return m ? m[1] : String(str || '');
}

function buildPayloadForModel(modelMeta, { prompt, duration, aspectRatio, startImageDataUri }) {
  const durNum = Number(duration || modelMeta.defaultDuration || 5);
  const neg = 'text, letters, numbers, watermark, logo, human face, people, blurry, low quality, distortion';

  if (modelMeta.id.startsWith('kling-v3')) {
    const p = {
      prompt,
      duration: String(durNum),
      aspect_ratio: aspectRatio || '16:9',
      cfg_scale: 0.5,
      generate_audio: false,
      negative_prompt: neg,
    };
    if (startImageDataUri) p.start_image_url = startImageDataUri;
    return p;
  }

  if (modelMeta.id.startsWith('wan-v2-6')) {
    const is720 = modelMeta.id.includes('720p');
    const size = aspectRatio === '9:16'
      ? (is720 ? '720*1280' : '1080*1920')
      : aspectRatio === '1:1'
        ? (is720 ? '960*960' : '1440*1440')
        : (is720 ? '1280*720' : '1920*1080');
    const p = {
      prompt,
      duration: String(durNum),
      negative_prompt: neg,
      enable_prompt_expansion: false,
      shot_type: 'single',
      size,
    };
    if (startImageDataUri) p.image = startImageDataUri;
    return p;
  }

  if (modelMeta.id === 'ltx-2-fast') {
    const p = {
      prompt,
      duration: Math.max(6, Math.min(10, durNum)),
      resolution: '1080p',
      fps: 25,
      generate_audio: false,
    };
    if (startImageDataUri) p.image_url = startImageDataUri;
    return p;
  }

  if (modelMeta.id === 'minimax-hailuo-2-3-1080p' || modelMeta.id === 'minimax-hailuo-02-1080p') {
    const p = {
      prompt,
      duration: 6,
      prompt_optimizer: true,
    };
    if (startImageDataUri) p.first_frame_image = startImageDataUri;
    return p;
  }

  if (modelMeta.id === 'minimax-live') {
    if (!startImageDataUri) {
      throw new Error('โมเดล MiniMax Live ต้องใช้ภาพต้นทาง (Image-to-Video) กรุณาอัปโหลดหรือสร้างภาพก่อนครับ');
    }
    return {
      prompt,
      image_url: startImageDataUri,
      prompt_optimizer: true,
    };
  }

  if (modelMeta.id === 'runway-gen4-turbo') {
    if (!startImageDataUri) {
      throw new Error('โมเดล Runway Gen4 Turbo ต้องใช้ภาพต้นทาง (Image-to-Video) กรุณาอัปโหลดหรือสร้างภาพก่อนครับ');
    }
    return {
      prompt,
      image: startImageDataUri,
      duration: durNum >= 10 ? 10 : 5,
      ratio: aspectRatio === '9:16' ? '720:1280' : (aspectRatio === '1:1' ? '960:960' : '1280:720'),
    };
  }

  // Runway Gen 4.5 (uses `image` and `ratio`, NOT `image_url` / `aspect_ratio`)
  const p = {
    prompt,
    duration: durNum === 8 ? 8 : (durNum >= 10 ? 10 : 5),
    ratio: aspectRatio === '9:16' ? '720:1280' : (aspectRatio === '1:1' ? '960:960' : '1280:720'),
  };
  if (startImageDataUri) p.image = startImageDataUri;
  return p;
}

export async function startMagnificVideoJob({
  episodeId,
  scene,
  modelId,
  duration = 5,
  aspectRatio = '16:9',
  prompt,
  startImageDataUri = '',
  destFilePath,
  onComplete,
}) {
  const cfg = getMagnificConfig();
  if (!cfg.apiKey) {
    throw new Error('ยังไม่ได้ตั้งค่า MAGNIFIC_API_KEY กรุณาใส่คีย์ในหน้า "ตั้งค่า API"');
  }

  const modelMeta = MAGNIFIC_VIDEO_MODELS.find(m => m.id === modelId) || MAGNIFIC_VIDEO_MODELS[0];
  const jobKey = `${episodeId}:${scene.id}`;
  const setJob = (patch) => {
    const prev = videoJobs.get(jobKey) || {};
    videoJobs.set(jobKey, { ...prev, ...patch, updatedAt: Date.now() });
  };

  const useI2v = Boolean(startImageDataUri);
  const submitEndpoint = useI2v ? modelMeta.i2vEndpoint : modelMeta.t2vEndpoint;
  const pollBaseEndpoint = modelMeta.id.startsWith('kling-v3') ? modelMeta.pollEndpoint : submitEndpoint;

  setJob({ state: 'submitting', modelId: modelMeta.id, stepLabel: `กำลังส่งคำสั่งไปยัง Magnific (${modelMeta.id})...`, prompt });

  const maxChars = getModelMaxPromptChars(modelMeta.id);
  const safePrompt = clampPrompt(prompt, maxChars);
  const payload = buildPayloadForModel(modelMeta, { prompt: safePrompt, duration, aspectRatio, startImageDataUri });
  const submitUrl = `${cfg.baseUrl}${submitEndpoint}`;
  const submitRes = await fetch(submitUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-magnific-api-key': cfg.apiKey,
    },
    body: JSON.stringify(payload),
  });
  const submitJson = await submitRes.json().catch(() => ({}));
  if (!submitRes.ok) {
    const errMsg = formatMagnificError(submitJson, submitRes.status, submitEndpoint);
    setJob({ state: 'error', stepLabel: errMsg, error: errMsg });
    throw new Error(errMsg);
  }

  const taskId = extractTaskId(submitJson);
  if (!taskId) {
    const errMsg = 'Magnific API ไม่ได้ส่ง task_id กลับมา';
    setJob({ state: 'error', stepLabel: errMsg, error: errMsg });
    throw new Error(errMsg);
  }

  setJob({ state: 'polling', taskId, stepLabel: `กำลังเจนวิดีโอด้วย ${modelMeta.id} (task: ${taskId.slice(0, 8)}...)` });

  // Background polling loop (up to 6 minutes, every 5s)
  (async () => {
    try {
      const pollCandidates = Array.from(new Set([
        `${cfg.baseUrl}${pollBaseEndpoint}/${encodeURIComponent(taskId)}`,
        `${cfg.baseUrl}${submitEndpoint}/${encodeURIComponent(taskId)}`,
      ]));

      for (let attempt = 1; attempt <= 72; attempt++) {
        await new Promise(r => setTimeout(r, 5000));
        let pRes = null;
        let pJson = {};
        for (const pollUrl of pollCandidates) {
          pRes = await fetch(pollUrl, { headers: { 'x-magnific-api-key': cfg.apiKey } });
          pJson = await pRes.json().catch(() => ({}));
          if (pRes.status !== 404) break;
        }
        if (!pRes.ok) {
          throw new Error(pJson?.message || `Poll HTTP ${pRes.status}`);
        }
        const st = extractPollState(pJson);
        if (st.failed) {
          throw new Error(st.error || 'Magnific video generation failed');
        }
        if (st.done && st.videoUrl) {
          setJob({ state: 'downloading', stepLabel: 'กำลังดาวน์โหลดคลิปวิดีโอเข้าสตูดิโอ...' });
          const dlRes = await fetch(st.videoUrl);
          if (!dlRes.ok) throw new Error(`ดาวน์โหลดวิดีโอไม่สำเร็จ (HTTP ${dlRes.status})`);
          fs.mkdirSync(path.dirname(destFilePath), { recursive: true });
          fs.writeFileSync(destFilePath, Buffer.from(await dlRes.arrayBuffer()));
          if (typeof onComplete === 'function') await onComplete({ taskId, modelId: modelMeta.id, videoUrl: st.videoUrl });
          setJob({
            state: 'done',
            stepLabel: episodeId === 'ai-lab'
              ? `เจนวิดีโอ ${modelMeta.id} สำเร็จแล้ว`
              : `เจนวิดีโอ ${modelMeta.id} สำเร็จและแนบเข้าซีนแล้ว`,
          });
          return;
        }
        setJob({ state: 'polling', stepLabel: `กำลังเจนวิดีโอด้วย ${modelMeta.id} (${st.status} · ${attempt * 5}s)...` });
      }
      throw new Error('หมดเวลารอ Magnific API (เกิน 6 นาที)');
    } catch (err) {
      setJob({ state: 'error', stepLabel: `เกิดข้อผิดพลาด: ${err.message}`, error: err.message });
    }
  })();

  return { started: true, taskId, modelId: modelMeta.id };
}
