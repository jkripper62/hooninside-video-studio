import fs from 'node:fs';
import path from 'node:path';
import { buildStoryVisualPrompt } from './gemini-agent.js';

export const MAGNIFIC_VIDEO_MODELS = [
  {
    id: 'kling-v3-std',
    name: 'Kling 3 Standard (คุ้มค่า ภาพสวย 5–10 วิ)',
    endpoint: '/v1/ai/video/kling-v3-std',
    durations: [5, 10],
    defaultDuration: 5,
    mode: 't2v_i2v',
  },
  {
    id: 'kling-v3-pro',
    name: 'Kling 3 Pro (คุณภาพสูงสุด 1080p · 5–10 วิ)',
    endpoint: '/v1/ai/video/kling-v3-pro',
    durations: [5, 10],
    defaultDuration: 5,
    mode: 't2v_i2v',
  },
  {
    id: 'wan-v2-6-1080p',
    name: 'WAN 2.6 1080p (คลิปยาวสุด 5–15 วิ)',
    endpoint: '/v1/ai/text-to-video/wan-v2-6-1080p',
    durations: [5, 10, 15],
    defaultDuration: 5,
    mode: 't2v',
  },
  {
    id: 'wan-v2-6-720p',
    name: 'WAN 2.6 720p (เร็วขึ้น ประหยัดเครดิต 5–15 วิ)',
    endpoint: '/v1/ai/text-to-video/wan-v2-6-720p',
    durations: [5, 10, 15],
    defaultDuration: 5,
    mode: 't2v',
  },
  {
    id: 'runway-gen-4-5',
    name: 'Runway Gen 4.5 (ภาพระดับภาพยนตร์ 5–10 วิ)',
    endpoint: '/v1/ai/video/runway-gen-4-5',
    durations: [5, 10],
    defaultDuration: 5,
    mode: 't2v_i2v',
  },
  {
    id: 'ltx-2-fast',
    name: 'LTX 2.0 Fast (เจนเร็วที่สุด ประหยัดเครดิต)',
    endpoint: '/v1/ai/image-to-video/ltx-2-fast',
    durations: [5, 8],
    defaultDuration: 5,
    mode: 'i2v',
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
    throw new Error('ยังไม่ได้ตั้งค่า MAGNIFIC_API_KEY กรุณาใส่คีย์ในหน้า "ตั้งค่า API" (แท็บ Magnific Video)');
  }

  const modelMeta = MAGNIFIC_VIDEO_MODELS.find(m => m.id === modelId) || MAGNIFIC_VIDEO_MODELS[0];
  const jobKey = `${episodeId}:${scene.id}`;
  const setJob = (patch) => {
    const prev = videoJobs.get(jobKey) || {};
    videoJobs.set(jobKey, { ...prev, ...patch, updatedAt: Date.now() });
  };

  setJob({ state: 'submitting', modelId: modelMeta.id, stepLabel: `กำลังส่งคำสั่งไปยัง Magnific (${modelMeta.id})...`, prompt });

  const payload = {
    prompt,
    duration: String(duration || modelMeta.defaultDuration || 5),
    aspect_ratio: aspectRatio || '16:9',
    negative_prompt: 'text, letters, numbers, watermark, logo, human face, people, blurry, low quality, distortion',
  };
  if (startImageDataUri) {
    payload.start_image_url = startImageDataUri;
    payload.image_url = startImageDataUri;
  }

  const submitUrl = `${cfg.baseUrl}${modelMeta.endpoint}`;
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
    const errMsg = submitJson?.message || submitJson?.error?.message || `Magnific API HTTP ${submitRes.status}`;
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
      const pollUrl = `${cfg.baseUrl}${modelMeta.endpoint}/${encodeURIComponent(taskId)}`;
      for (let attempt = 1; attempt <= 72; attempt++) {
        await new Promise(r => setTimeout(r, 5000));
        const pRes = await fetch(pollUrl, {
          headers: { 'x-magnific-api-key': cfg.apiKey },
        });
        const pJson = await pRes.json().catch(() => ({}));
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
          setJob({ state: 'done', stepLabel: `เจนวิดีโอ ${modelMeta.id} สำเร็จและแนบเข้าซีนแล้ว` });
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
