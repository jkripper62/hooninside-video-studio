import fs from 'node:fs';
import path from 'node:path';
import { getMagnificConfig } from './magnific-video.js';

export const MAGNIFIC_IMAGE_MODELS = [
  {
    id: 'flux-2-pro',
    name: 'Flux 2 Pro (Image-to-Image & Text-to-Image คุณภาพสูง)',
    endpoint: '/v1/ai/text-to-image/flux-2-pro',
    supportsI2i: true,
    mode: 't2i_i2i',
  },
  {
    id: 'flux-kontext-pro',
    name: 'Flux Kontext Pro (แก้ภาพ/คุมสไตล์ต่อเนื่อง I2I)',
    endpoint: '/v1/ai/text-to-image/flux-kontext-pro',
    supportsI2i: true,
    mode: 't2i_i2i',
  },
  {
    id: 'seedream-v4-5-edit',
    name: 'Seedream 4.5 Edit (แก้ไขภาพตามคำสั่ง I2I)',
    endpoint: '/v1/ai/text-to-image/seedream-v4-5-edit',
    supportsI2i: true,
    mode: 'i2i',
  },
  {
    id: 'flux-2-turbo',
    name: 'Flux 2 Turbo (เจนภาพเร็วมาก ประหยัดเครดิต T2I)',
    endpoint: '/v1/ai/text-to-image/flux-2-turbo',
    supportsI2i: false,
    mode: 't2i',
  },
  {
    id: 'mystic',
    name: 'Magnific Mystic (สมจริงระดับภาพถ่าย Ultra-Realistic)',
    endpoint: '/v1/ai/mystic',
    supportsI2i: true,
    mode: 't2i_i2i',
  },
];

// In-memory job tracker for standalone AI Lab jobs (both image & video)
const labJobs = new Map();

export function getLabJobStatus(jobId) {
  return labJobs.get(jobId) || null;
}

export function setLabJobStatus(jobId, patch) {
  const prev = labJobs.get(jobId) || {};
  labJobs.set(jobId, { ...prev, ...patch, updatedAt: Date.now() });
}

function aspectToDimensions(aspectRatio) {
  if (aspectRatio === '9:16') return { width: 768, height: 1344, mysticRatio: 'social_story_9_16' };
  if (aspectRatio === '1:1') return { width: 1024, height: 1024, mysticRatio: 'square_1_1' };
  return { width: 1344, height: 768, mysticRatio: 'widescreen_16_9' };
}

function stripDataUriPrefix(dataUri) {
  const m = String(dataUri || '').match(/^data:[^;]+;base64,(.+)$/);
  return m ? m[1] : String(dataUri || '');
}

function buildImagePayload(modelMeta, { prompt, aspectRatio = '16:9', inputImageDataUri = '', strength = 50 }) {
  const dims = aspectToDimensions(aspectRatio);

  if (modelMeta.id === 'flux-2-pro') {
    const p = {
      prompt,
      width: dims.width,
      height: dims.height,
    };
    if (inputImageDataUri) {
      p.input_image = stripDataUriPrefix(inputImageDataUri);
    }
    return p;
  }

  if (modelMeta.id === 'flux-kontext-pro') {
    const p = {
      prompt,
      aspect_ratio: dims.mysticRatio,
      prompt_upsampling: false,
    };
    if (inputImageDataUri) {
      p.input_image = inputImageDataUri;
    }
    return p;
  }

  if (modelMeta.id === 'seedream-v4-5-edit') {
    if (!inputImageDataUri) {
      throw new Error('โมเดล Seedream 4.5 Edit ต้องอัปโหลดภาพต้นทางก่อนครับ');
    }
    return {
      prompt,
      reference_images: [inputImageDataUri],
      aspect_ratio: dims.mysticRatio,
    };
  }

  if (modelMeta.id === 'flux-2-turbo') {
    return {
      prompt,
      width: dims.width,
      height: dims.height,
      guidance_scale: 3.5,
    };
  }

  // Mystic (supports optional style_reference / structure_reference)
  const p = {
    prompt,
    resolution: '2k',
    aspect_ratio: dims.mysticRatio,
    model: 'realism',
  };
  if (inputImageDataUri) {
    p.structure_reference = stripDataUriPrefix(inputImageDataUri);
    p.structure_strength = Math.max(0, Math.min(100, Number(strength || 50)));
  }
  return p;
}

function extractImageUrl(json) {
  const g = json?.data?.generated || json?.generated;
  if (Array.isArray(g) && g.length > 0) {
    const first = g[0];
    if (typeof first === 'string') return first;
    if (first?.url) return first.url;
    if (first?.base64) return `data:image/png;base64,${first.base64}`;
  }
  return json?.data?.image_url || json?.image_url || json?.data?.url || null;
}

export async function startMagnificImageJob({
  jobId,
  modelId = 'flux-2-pro',
  prompt,
  aspectRatio = '16:9',
  inputImageDataUri = '',
  strength = 50,
  destFilePath,
  onComplete,
}) {
  const cfg = getMagnificConfig();
  if (!cfg.apiKey) {
    throw new Error('ยังไม่ได้ตั้งค่า MAGNIFIC_API_KEY กรุณาใส่คีย์ในหน้า "ตั้งค่า API"');
  }

  const modelMeta = MAGNIFIC_IMAGE_MODELS.find(m => m.id === modelId) || MAGNIFIC_IMAGE_MODELS[0];
  setLabJobStatus(jobId, {
    type: 'image',
    state: 'submitting',
    modelId: modelMeta.id,
    stepLabel: `กำลังส่งคำสั่งสร้างภาพไปยัง Magnific (${modelMeta.id})...`,
  });

  const payload = buildImagePayload(modelMeta, { prompt, aspectRatio, inputImageDataUri, strength });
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
    const invalid = submitJson?.invalid_params || submitJson?.error?.invalid_params;
    const detail = Array.isArray(invalid) && invalid.length
      ? ` — ${invalid.map(p => (typeof p === 'string' ? p : `${p.name || p.field || ''}${p.reason ? `: ${p.reason}` : ''}`)).filter(Boolean).join(', ')}`
      : '';
    const errMsg = (submitJson?.message || submitJson?.error?.message || `Magnific Image API HTTP ${submitRes.status}`) + detail;
    setLabJobStatus(jobId, { state: 'error', stepLabel: errMsg, error: errMsg });
    throw new Error(errMsg);
  }

  // Some endpoints may return image immediately, most return task_id
  const immediateUrl = extractImageUrl(submitJson);
  if (immediateUrl) {
    await saveImageFromUrlOrDataUri(immediateUrl, destFilePath);
    if (typeof onComplete === 'function') await onComplete({ taskId: 'sync', modelId: modelMeta.id });
    setLabJobStatus(jobId, { state: 'done', stepLabel: `สร้างภาพด้วย ${modelMeta.id} สำเร็จแล้ว` });
    return { started: true, taskId: 'sync', modelId: modelMeta.id };
  }

  const taskId = submitJson?.data?.task_id || submitJson?.task_id || submitJson?.data?.id || submitJson?.id;
  if (!taskId) {
    const errMsg = 'Magnific Image API ไม่ได้ส่ง task_id กลับมา';
    setLabJobStatus(jobId, { state: 'error', stepLabel: errMsg, error: errMsg });
    throw new Error(errMsg);
  }

  setLabJobStatus(jobId, {
    state: 'polling',
    taskId,
    stepLabel: `กำลังเจนภาพด้วย ${modelMeta.id} (task: ${String(taskId).slice(0, 8)}...)`,
  });

  (async () => {
    try {
      const pollUrl = `${cfg.baseUrl}${modelMeta.endpoint}/${encodeURIComponent(taskId)}`;
      for (let attempt = 1; attempt <= 60; attempt++) {
        await new Promise(r => setTimeout(r, 3000));
        const pRes = await fetch(pollUrl, { headers: { 'x-magnific-api-key': cfg.apiKey } });
        const pJson = await pRes.json().catch(() => ({}));
        if (!pRes.ok) throw new Error(pJson?.message || `Poll HTTP ${pRes.status}`);

        const rawStatus = String(pJson?.data?.status || pJson?.status || '').toUpperCase();
        const imgUrl = extractImageUrl(pJson);

        if (['FAILED', 'ERROR', 'CANCELLED', 'REJECTED'].includes(rawStatus)) {
          throw new Error(pJson?.data?.error || pJson?.message || `Image task ${rawStatus}`);
        }
        if (imgUrl || ['COMPLETED', 'SUCCEEDED', 'DONE', 'SUCCESS'].includes(rawStatus)) {
          if (!imgUrl) throw new Error('สร้างภาพเสร็จแล้วแต่ไม่พบ URL รูปภาพในคำตอบ');
          setLabJobStatus(jobId, { state: 'downloading', stepLabel: 'กำลังดาวน์โหลดภาพเข้า AI Lab...' });
          await saveImageFromUrlOrDataUri(imgUrl, destFilePath);
          if (typeof onComplete === 'function') await onComplete({ taskId, modelId: modelMeta.id, imageUrl: imgUrl });
          setLabJobStatus(jobId, { state: 'done', stepLabel: `สร้างภาพด้วย ${modelMeta.id} สำเร็จแล้ว` });
          return;
        }
        setLabJobStatus(jobId, {
          state: 'polling',
          stepLabel: `กำลังเจนภาพด้วย ${modelMeta.id} (${rawStatus || 'IN_PROGRESS'} · ${attempt * 3}s)...`,
        });
      }
      throw new Error('หมดเวลารอสร้างภาพ (เกิน 3 นาที)');
    } catch (err) {
      setLabJobStatus(jobId, { state: 'error', stepLabel: `เกิดข้อผิดพลาด: ${err.message}`, error: err.message });
    }
  })();

  return { started: true, taskId, modelId: modelMeta.id };
}

async function saveImageFromUrlOrDataUri(urlOrDataUri, destFilePath) {
  fs.mkdirSync(path.dirname(destFilePath), { recursive: true });
  if (urlOrDataUri.startsWith('data:')) {
    const b64 = stripDataUriPrefix(urlOrDataUri);
    fs.writeFileSync(destFilePath, Buffer.from(b64, 'base64'));
    return;
  }
  const dlRes = await fetch(urlOrDataUri);
  if (!dlRes.ok) throw new Error(`ดาวน์โหลดภาพไม่สำเร็จ (HTTP ${dlRes.status})`);
  fs.writeFileSync(destFilePath, Buffer.from(await dlRes.arrayBuffer()));
}
