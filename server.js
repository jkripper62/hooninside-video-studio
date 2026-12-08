import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';

import { getToolPaths, probeAudio, extractWaveformPeaks } from './lib/media-tools.js';
import {
  ensureDataDirs,
  loadShowTemplates,
  upsertShowTemplate,
  deleteShowTemplate,
  listEpisodes,
  loadEpisode,
  saveEpisode,
  deleteEpisode,
  createEpisodeShell,
  createDemoEpisode,
  getEpisodeDir,
} from './lib/storage.js';
import {
  AI_PROVIDERS,
  getActiveProviderConfig,
  analyzeAudioToEpisode,
  scopedAiEditScene,
  verifyFactsAgainstScript,
  buildAnalyzePrompt,
  parseAndNormalizeEpisodeJson,
  buildScopedEditPrompt,
  parseAndNormalizeScopedEditJson,
  buildStoryVisualPrompt,
  generateSceneIllustration,
} from './lib/gemini-agent.js';
import { renderEpisodeMp4, getRenderStatus } from './lib/renderer.js';
import {
  MAGNIFIC_VIDEO_MODELS,
  getMagnificConfig,
  getVideoJobStatus,
  buildMagnificVideoPrompt,
  startMagnificVideoJob,
} from './lib/magnific-video.js';
import {
  MAGNIFIC_IMAGE_MODELS,
  getLabJobStatus,
  setLabJobStatus,
  startMagnificImageJob,
} from './lib/magnific-image.js';

const ROOT = process.cwd();
const ENV_LOCAL = path.join(ROOT, '.env.local');
if (fs.existsSync(ENV_LOCAL)) {
  dotenv.config({ path: ENV_LOCAL });
} else {
  dotenv.config();
}

ensureDataDirs();

const app = express();
const PORT = Number(process.env.PORT || 4321);

app.use(cors());
app.use(express.json({ limit: '15mb' }));

// Static assets & shared WYSIWYG scene renderer
app.use('/shared', express.static(path.join(ROOT, 'shared')));
app.use('/template-media', express.static(path.join(ROOT, 'data', 'templates', 'uploads')));
const AI_LAB_DIR = path.join(ROOT, 'data', 'ai-lab');
const AI_LAB_FILES_DIR = path.join(AI_LAB_DIR, 'files');
const AI_LAB_HISTORY_PATH = path.join(AI_LAB_DIR, 'history.json');
fs.mkdirSync(AI_LAB_FILES_DIR, { recursive: true });
app.use('/ai-lab-media', express.static(AI_LAB_FILES_DIR));
app.use(express.static(path.join(ROOT, 'public')));

// Serve episode audio & News Insert images safely
app.use('/media/:episodeId', (req, res, next) => {
  try {
    const dir = getEpisodeDir(req.params.episodeId);
    return express.static(dir)(req, res, next);
  } catch {
    return res.status(404).end();
  }
});

// Temporary multer upload staging
const uploadStage = path.join(ROOT, 'data', '_uploads');
fs.mkdirSync(uploadStage, { recursive: true });
const upload = multer({
  dest: uploadStage,
  limits: { fileSize: 200 * 1024 * 1024 },
});

function maskKey(k) {
  if (!k || k.length < 10) return k ? '****' : '';
  return `${k.slice(0, 6)}••••••${k.slice(-4)}`;
}

function readEnvLocalObj() {
  const obj = {};
  if (fs.existsSync(ENV_LOCAL)) {
    for (const line of fs.readFileSync(ENV_LOCAL, 'utf8').split(/\r?\n/)) {
      const idx = line.indexOf('=');
      if (idx > 0 && !line.trim().startsWith('#')) {
        obj[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
      }
    }
  }
  return obj;
}

function buildSettingsPayload() {
  const cfg = getActiveProviderConfig();
  const providerKeyStatus = {};
  for (const p of AI_PROVIDERS) {
    const val = process.env[p.envKey] || '';
    providerKeyStatus[p.id] = { hasKey: Boolean(val), maskedKey: maskKey(val) };
  }
  const magCfg = getMagnificConfig();
  return {
    provider: cfg.provider,
    model: cfg.model,
    baseUrl: cfg.baseUrl,
    hasApiKey: Boolean(cfg.apiKey) || cfg.provider === 'openai_compat',
    maskedKey: maskKey(cfg.apiKey),
    providers: AI_PROVIDERS,
    providerKeyStatus,
    magnific: {
      hasKey: magCfg.hasKey,
      maskedKey: maskKey(magCfg.apiKey),
      defaultModel: magCfg.defaultModel,
      baseUrl: magCfg.baseUrl,
      models: MAGNIFIC_VIDEO_MODELS,
      imageModels: MAGNIFIC_IMAGE_MODELS,
    },
  };
}

app.get('/api/health', (_req, res) => {
  const tools = getToolPaths();
  const s = buildSettingsPayload();
  res.json({
    ok: true,
    ffmpegReady: Boolean(tools.ffmpeg && tools.ffprobe),
    browserReady: Boolean(tools.browser),
    provider: s.provider,
    hasApiKey: s.hasApiKey,
    model: s.model,
  });
});

app.get('/api/templates', (_req, res) => {
  res.json({ templates: loadShowTemplates() });
});

app.post('/api/templates', (req, res) => {
  try {
    const out = upsertShowTemplate(req.body || {});
    res.json(out);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/templates/:id', (req, res) => {
  try {
    const out = upsertShowTemplate({ ...(req.body || {}), id: req.params.id });
    res.json(out);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/templates/:id', (req, res) => {
  try {
    const templates = deleteShowTemplate(req.params.id);
    res.json({ ok: true, templates });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/templates/:id/sponsor-logo', upload.single('logo'), (req, res) => {
  try {
    const list = loadShowTemplates();
    const tpl = list.find(t => t.id === req.params.id);
    if (!tpl) return res.status(404).json({ error: 'ไม่พบเทมเพลตนี้' });
    if (!req.file) return res.status(400).json({ error: 'กรุณาเลือกไฟล์โลโก้' });

    const ext = (path.extname(req.file.originalname || '.png') || '.png').toLowerCase();
    const sponsorName = String(req.body?.name || path.basename(req.file.originalname || 'SPONSOR', ext)).trim().slice(0, 30);
    const spId = sponsorName.toUpperCase().replace(/[^A-Z0-9ก-๙_-]/g, '').slice(0, 18) || ('SP_' + Date.now().toString(36));
    const fileName = `sp_${tpl.id}_${Date.now()}${ext}`;
    const uploadsDir = path.join(ROOT, 'data', 'templates', 'uploads');
    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.renameSync(req.file.path, path.join(uploadsDir, fileName));

    const sponsors = Array.isArray(tpl.sponsors) ? tpl.sponsors.map(s => (typeof s === 'string' ? { id: s, name: s, url: `/assets/sponsors/logo_${s.toLowerCase()}.png` } : s)) : [];
    sponsors.push({ id: spId, name: sponsorName, url: `/template-media/${fileName}` });
    tpl.sponsors = sponsors;

    const out = upsertShowTemplate(tpl);
    res.json(out);
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) { try { fs.unlinkSync(req.file.path); } catch {} }
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/templates/:id/media', upload.single('video'), (req, res) => {
  try {
    const list = loadShowTemplates();
    const tpl = list.find(t => t.id === req.params.id);
    if (!tpl) return res.status(404).json({ error: 'ไม่พบเทมเพลตนี้' });
    if (!req.file) return res.status(400).json({ error: 'กรุณาเลือกไฟล์วิดีโอ (.mp4)' });

    const kind = req.body?.kind === 'outro' ? 'outro' : 'intro';
    const tplDir = path.join(ROOT, 'data', 'templates', tpl.id);
    fs.mkdirSync(tplDir, { recursive: true });
    const dest = path.join(tplDir, `${kind}.mp4`);
    fs.renameSync(req.file.path, dest);

    if (kind === 'intro') tpl.introPath = `data/templates/${tpl.id}/intro.mp4`;
    else tpl.outroPath = `data/templates/${tpl.id}/outro.mp4`;

    const out = upsertShowTemplate(tpl);
    res.json(out);
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) { try { fs.unlinkSync(req.file.path); } catch {} }
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/settings', (_req, res) => {
  res.json(buildSettingsPayload());
});

app.post('/api/settings', (req, res) => {
  const { provider, apiKey, model, baseUrl, magnificApiKey, magnificModel, magnificBaseUrl } = req.body || {};
  const existing = readEnvLocalObj();

  if (provider) {
    const targetProvider = AI_PROVIDERS.find(p => p.id === provider) || AI_PROVIDERS.find(p => p.id === (process.env.AI_PROVIDER || 'gemini')) || AI_PROVIDERS[0];
    existing.AI_PROVIDER = targetProvider.id;
    process.env.AI_PROVIDER = targetProvider.id;

    if (typeof apiKey === 'string' && apiKey.trim()) {
      existing[targetProvider.envKey] = apiKey.trim();
      process.env[targetProvider.envKey] = apiKey.trim();
    }
    if (typeof model === 'string' && model.trim()) {
      existing.AI_MODEL = model.trim();
      process.env.AI_MODEL = model.trim();
      if (targetProvider.id === 'gemini') {
        existing.GEMINI_MODEL = model.trim();
        process.env.GEMINI_MODEL = model.trim();
      }
    }
    if (typeof baseUrl === 'string') {
      existing.AI_BASE_URL = baseUrl.trim();
      process.env.AI_BASE_URL = baseUrl.trim();
    }
  }

  if (typeof magnificApiKey === 'string' && magnificApiKey.trim()) {
    existing.MAGNIFIC_API_KEY = magnificApiKey.trim();
    process.env.MAGNIFIC_API_KEY = magnificApiKey.trim();
  }
  if (typeof magnificModel === 'string' && magnificModel.trim()) {
    existing.MAGNIFIC_VIDEO_MODEL = magnificModel.trim();
    process.env.MAGNIFIC_VIDEO_MODEL = magnificModel.trim();
  }
  if (typeof magnificBaseUrl === 'string' && magnificBaseUrl.trim()) {
    existing.MAGNIFIC_BASE_URL = magnificBaseUrl.trim();
    process.env.MAGNIFIC_BASE_URL = magnificBaseUrl.trim();
  }

  existing.PORT = existing.PORT || String(PORT);
  const content = Object.entries(existing).map(([k, v]) => `${k}=${v}`).join('\n') + '\n';
  fs.writeFileSync(ENV_LOCAL, content, 'utf8');
  res.json({ ok: true, ...buildSettingsPayload() });
});

app.get('/api/episodes', (_req, res) => {
  res.json({ episodes: listEpisodes() });
});

app.post('/api/episodes/demo', (_req, res) => {
  try {
    const ep = createDemoEpisode();
    res.json({ episode: ep });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/episodes', upload.single('audio'), (req, res) => {
  try {
    const { title, templateId, sourceScript, allowNoAudio } = req.body || {};
    if (!req.file && allowNoAudio !== 'true') {
      return res.status(400).json({ error: 'กรุณาอัปโหลดไฟล์เสียง (.m4a, .mp3, .wav)' });
    }
    const origExt = req.file ? (path.extname(req.file.originalname || '.mp3') || '.mp3') : '';
    const audioFileName = req.file ? `audio${origExt.toLowerCase()}` : null;
    const shell = createEpisodeShell({
      title: title || (req.file ? path.basename(req.file.originalname, origExt) : 'ตอนใหม่ - หุ้นร้อน INSIDE'),
      templateId: templateId || 'hoon-ron-inside',
      audioFileName,
      sourceScript: sourceScript || '',
    });

    const epDir = getEpisodeDir(shell.id);
    fs.mkdirSync(path.join(epDir, 'inserts'), { recursive: true });

    let duration = 60;
    let waveform = shell.waveform;
    if (req.file && audioFileName) {
      const destAudio = path.join(epDir, audioFileName);
      fs.renameSync(req.file.path, destAudio);
      try {
        const info = probeAudio(destAudio);
        if (info.duration > 0) duration = info.duration;
        waveform = extractWaveformPeaks(destAudio, 160);
      } catch {
        // fallback duration
      }
    }

    shell.duration = duration;
    shell.contentEndSec = duration;
    shell.waveform = waveform;
    const saved = saveEpisode(shell);
    res.json({ episode: saved });
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch {}
    }
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/episodes/:id', (req, res) => {
  const ep = loadEpisode(req.params.id);
  if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
  res.json({ episode: ep });
});

app.put('/api/episodes/:id', (req, res) => {
  const existing = loadEpisode(req.params.id);
  if (!existing) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
  const incoming = req.body || {};
  const merged = {
    ...existing,
    ...incoming,
    id: existing.id,
    numericFacts: verifyFactsAgainstScript(
      incoming.numericFacts ?? existing.numericFacts,
      incoming.sourceScript ?? existing.sourceScript
    ),
  };
  const saved = saveEpisode(merged);
  res.json({ episode: saved });
});

app.delete('/api/episodes/:id', (req, res) => {
  deleteEpisode(req.params.id);
  res.json({ ok: true });
});

app.post('/api/episodes/:id/analyze', async (req, res) => {
  try {
    const ep = loadEpisode(req.params.id);
    if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
    if (!ep.audioFileName) return res.status(400).json({ error: 'ไม่พบไฟล์เสียงของ Episode นี้' });

    const audioPath = path.join(getEpisodeDir(ep.id), ep.audioFileName);
    if (!fs.existsSync(audioPath)) return res.status(404).json({ error: 'ไฟล์เสียงไม่อยู่ในโฟลเดอร์งาน' });

    const ext = path.extname(ep.audioFileName).toLowerCase();
    const mimeType = ext === '.m4a' ? 'audio/mp4' : ext === '.wav' ? 'audio/wav' : 'audio/mpeg';
    const templates = loadShowTemplates();
    const tpl = templates.find(t => t.id === ep.templateId) || templates[0];

    const result = await analyzeAudioToEpisode({
      audioPath,
      mimeType,
      sourceScript: req.body?.sourceScript ?? ep.sourceScript,
      duration: ep.duration,
      template: tpl,
    });

    ep.title = ep.title.startsWith('ตอนใหม่') && result.title ? result.title : ep.title;
    ep.transcript = result.transcript;
    ep.contentStartSec = result.contentStartSec;
    ep.contentEndSec = result.contentEndSec;
    ep.scenes = result.scenes;
    ep.numericFacts = result.numericFacts;
    ep.subtitles = result.subtitles;

    const saved = saveEpisode(ep);
    res.json({ episode: saved });
  } catch (err) {
    res.status(500).json({ error: err.message || 'AI วิเคราะห์เสียงไม่สำเร็จ' });
  }
});

app.post('/api/episodes/:id/scenes/:sceneId/ai-edit', async (req, res) => {
  try {
    const ep = loadEpisode(req.params.id);
    if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
    const sceneIdx = (ep.scenes || []).findIndex(s => s.id === req.params.sceneId);
    if (sceneIdx === -1) return res.status(404).json({ error: 'ไม่พบซีนที่เลือก' });

    const instruction = String(req.body?.instruction || '').trim();
    if (!instruction) return res.status(400).json({ error: 'กรุณาพิมพ์คำสั่งแก้ไขซีน' });

    const targetScene = ep.scenes[sceneIdx];
    const transcriptContext = (ep.subtitles || [])
      .filter(sub => sub.end >= targetScene.start && sub.start <= targetScene.end)
      .map(sub => sub.text)
      .join(' ');

    const editResult = await scopedAiEditScene({
      scene: targetScene,
      instruction,
      transcriptContext,
      sourceScript: ep.sourceScript,
    });

    ep.scenes[sceneIdx] = editResult.scene;
    if (editResult.numericFacts.length > 0) {
      const others = (ep.numericFacts || []).filter(f => f.sceneId !== targetScene.id);
      ep.numericFacts = [...others, ...editResult.numericFacts];
    }

    const saved = saveEpisode(ep);
    res.json({ episode: saved, summary: editResult.summary });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Scoped AI Edit ไม่สำเร็จ' });
  }
});

// === Zero-API-Key AI Window Mode (Copy Prompt -> Paste JSON from any AI chat window) ===
app.post('/api/episodes/:id/ai-window-prompt', (req, res) => {
  const ep = loadEpisode(req.params.id);
  if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
  const templates = loadShowTemplates();
  const tpl = templates.find(t => t.id === ep.templateId) || templates[0];
  const prompt = buildAnalyzePrompt({
    duration: ep.duration,
    sourceScript: req.body?.sourceScript ?? ep.sourceScript,
    template: tpl,
  });
  res.json({ prompt, duration: ep.duration });
});

app.post('/api/episodes/:id/import-json', (req, res) => {
  try {
    const ep = loadEpisode(req.params.id);
    if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
    const rawJson = req.body?.rawJson;
    const templates = loadShowTemplates();
    const tpl = templates.find(t => t.id === ep.templateId) || templates[0];
    const result = parseAndNormalizeEpisodeJson(rawJson, {
      duration: ep.duration,
      sourceScript: req.body?.sourceScript ?? ep.sourceScript,
      template: tpl,
    });
    ep.title = ep.title.startsWith('ตอนใหม่') && result.title ? result.title : ep.title;
    ep.transcript = result.transcript;
    ep.contentStartSec = result.contentStartSec;
    ep.contentEndSec = result.contentEndSec;
    ep.scenes = result.scenes;
    ep.numericFacts = result.numericFacts;
    ep.subtitles = result.subtitles;
    if (result.contentEndSec > ep.duration) ep.duration = result.contentEndSec;

    const saved = saveEpisode(ep);
    res.json({ episode: saved });
  } catch (err) {
    res.status(400).json({ error: err.message || 'นำเข้า JSON ไม่สำเร็จ' });
  }
});

app.post('/api/episodes/:id/scenes/:sceneId/ai-window-prompt', (req, res) => {
  const ep = loadEpisode(req.params.id);
  if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
  const targetScene = (ep.scenes || []).find(s => s.id === req.params.sceneId);
  if (!targetScene) return res.status(404).json({ error: 'ไม่พบซีนที่เลือก' });

  const transcriptContext = (ep.subtitles || [])
    .filter(sub => sub.end >= targetScene.start && sub.start <= targetScene.end)
    .map(sub => sub.text)
    .join(' ');

  const prompt = buildScopedEditPrompt({
    scene: targetScene,
    instruction: String(req.body?.instruction || '').trim(),
    transcriptContext,
    sourceScript: ep.sourceScript,
  });
  res.json({ prompt });
});

app.post('/api/episodes/:id/scenes/:sceneId/import-json', (req, res) => {
  try {
    const ep = loadEpisode(req.params.id);
    if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
    const sceneIdx = (ep.scenes || []).findIndex(s => s.id === req.params.sceneId);
    if (sceneIdx === -1) return res.status(404).json({ error: 'ไม่พบซีนที่เลือก' });

    const targetScene = ep.scenes[sceneIdx];
    const editResult = parseAndNormalizeScopedEditJson(req.body?.rawJson, {
      scene: targetScene,
      sourceScript: ep.sourceScript,
    });

    ep.scenes[sceneIdx] = editResult.scene;
    if (editResult.numericFacts.length > 0) {
      const others = (ep.numericFacts || []).filter(f => f.sceneId !== targetScene.id);
      ep.numericFacts = [...others, ...editResult.numericFacts];
    }

    const saved = saveEpisode(ep);
    res.json({ episode: saved, summary: editResult.summary });
  } catch (err) {
    res.status(400).json({ error: err.message || 'นำเข้า JSON ซีนนี้ไม่สำเร็จ' });
  }
});

app.post('/api/episodes/:id/scenes/:sceneId/visual-prompt', (req, res) => {
  const ep = loadEpisode(req.params.id);
  if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
  const sc = (ep.scenes || []).find(s => s.id === req.params.sceneId);
  if (!sc) return res.status(404).json({ error: 'ไม่พบซีนที่เลือก' });

  const prompt = buildStoryVisualPrompt({
    scene: sc,
    moodId: req.body?.mood || sc.mood || ep.mood || 'auto',
    artStyleId: req.body?.artStyle || sc.artStyle || 'cinematic_editorial',
    customHint: String(req.body?.customHint || '').trim(),
  });
  res.json({ prompt });
});

app.post('/api/episodes/:id/scenes/:sceneId/generate-visual', async (req, res) => {
  try {
    const ep = loadEpisode(req.params.id);
    if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
    const sceneIdx = (ep.scenes || []).findIndex(s => s.id === req.params.sceneId);
    if (sceneIdx === -1) return res.status(404).json({ error: 'ไม่พบซีนที่เลือก' });

    const sc = ep.scenes[sceneIdx];
    const artStyle = req.body?.artStyle || sc.artStyle || 'cinematic_editorial';
    const mood = req.body?.mood || sc.mood || ep.mood || 'auto';
    const prompt = buildStoryVisualPrompt({
      scene: sc,
      moodId: mood,
      artStyleId: artStyle,
      customHint: String(req.body?.customHint || '').trim(),
    });

    const imgName = `${sc.id}_ai_${Date.now()}.png`;
    const insertsDir = path.join(getEpisodeDir(ep.id), 'inserts');
    fs.mkdirSync(insertsDir, { recursive: true });
    const outPath = path.join(insertsDir, imgName);

    const genMeta = await generateSceneIllustration({ prompt, outputPath: outPath });

    sc.artStyle = artStyle;
    sc.newsInsert = {
      url: `/media/${ep.id}/inserts/${imgName}`,
      mode: sc.newsInsert?.mode || 'split',
      credit: sc.newsInsert?.credit || 'AI Visual Story',
      kenBurns: true,
    };
    if (req.body?.switchToStory !== false) {
      sc.layout = 'story_scene';
    }
    const saved = saveEpisode(ep);
    res.json({ episode: saved, prompt, meta: genMeta });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// === Magnific AI Video Generation (Kling 3 / WAN 2.6 / Runway Gen 4.5 / LTX 2.0) ===
app.post('/api/episodes/:id/scenes/:sceneId/generate-video', async (req, res) => {
  try {
    const ep = loadEpisode(req.params.id);
    if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
    const sc = (ep.scenes || []).find(s => s.id === req.params.sceneId);
    if (!sc) return res.status(404).json({ error: 'ไม่พบซีนที่เลือก' });

    const { modelId, duration, customHint, useStartImage } = req.body || {};
    const templates = loadShowTemplates();
    const tpl = templates.find(t => t.id === ep.templateId) || templates[0];
    const prompt = buildMagnificVideoPrompt({
      scene: sc,
      moodId: sc.mood || ep.mood || 'auto',
      artStyleId: sc.artStyle || 'cinematic_editorial',
      customHint: String(customHint || '').trim(),
    });

    let startImageDataUri = '';
    if (useStartImage && sc.newsInsert?.url) {
      const localImg = path.join(getEpisodeDir(ep.id), 'inserts', path.basename(sc.newsInsert.url));
      if (fs.existsSync(localImg)) {
        const ext = path.extname(localImg).toLowerCase();
        const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
        startImageDataUri = `data:${mime};base64,${fs.readFileSync(localImg).toString('base64')}`;
      }
    }

    const vidName = `${sc.id}_ai_${Date.now()}.mp4`;
    const destPath = path.join(getEpisodeDir(ep.id), 'videos', vidName);

    const started = await startMagnificVideoJob({
      episodeId: ep.id,
      scene: sc,
      modelId: modelId || getMagnificConfig().defaultModel,
      duration: Number(duration || 5),
      aspectRatio: tpl?.aspectRatio || '16:9',
      prompt,
      startImageDataUri,
      destFilePath: destPath,
      onComplete: async ({ taskId, modelId: usedModel }) => {
        const latest = loadEpisode(ep.id);
        if (!latest) return;
        const idx = (latest.scenes || []).findIndex(s => s.id === sc.id);
        if (idx === -1) return;
        latest.scenes[idx].videoClip = {
          url: `/media/${ep.id}/videos/${vidName}`,
          modelId: usedModel,
          taskId,
          prompt,
        };
        latest.scenes[idx].layout = 'story_scene';
        saveEpisode(latest);
      },
    });

    res.json({ ...started, prompt });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/episodes/:id/scenes/:sceneId/video-status', (req, res) => {
  res.json({ status: getVideoJobStatus(req.params.id, req.params.sceneId) });
});

app.post('/api/episodes/:id/scenes/:sceneId/video-upload', upload.single('video'), (req, res) => {
  try {
    const ep = loadEpisode(req.params.id);
    if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
    const idx = (ep.scenes || []).findIndex(s => s.id === req.params.sceneId);
    if (idx === -1) return res.status(404).json({ error: 'ไม่พบซีนที่เลือก' });
    if (!req.file) return res.status(400).json({ error: 'กรุณาเลือกไฟล์วิดีโอ (.mp4)' });

    const vidName = `${req.params.sceneId}_up_${Date.now()}.mp4`;
    const videosDir = path.join(getEpisodeDir(ep.id), 'videos');
    fs.mkdirSync(videosDir, { recursive: true });
    fs.renameSync(req.file.path, path.join(videosDir, vidName));

    ep.scenes[idx].videoClip = {
      url: `/media/${ep.id}/videos/${vidName}`,
      modelId: 'uploaded',
    };
    ep.scenes[idx].layout = 'story_scene';
    const saved = saveEpisode(ep);
    res.json({ episode: saved });
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) { try { fs.unlinkSync(req.file.path); } catch {} }
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/episodes/:id/scenes/:sceneId/image', upload.single('image'), (req, res) => {
  try {
    const ep = loadEpisode(req.params.id);
    if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
    const sceneIdx = (ep.scenes || []).findIndex(s => s.id === req.params.sceneId);
    if (sceneIdx === -1) return res.status(404).json({ error: 'ไม่พบซีนที่เลือก' });
    if (!req.file) return res.status(400).json({ error: 'กรุณาเลือกไฟล์รูปภาพ' });

    const ext = (path.extname(req.file.originalname || '.png') || '.png').toLowerCase();
    const imgName = `${req.params.sceneId}_${Date.now()}${ext}`;
    const insertsDir = path.join(getEpisodeDir(ep.id), 'inserts');
    fs.mkdirSync(insertsDir, { recursive: true });
    fs.renameSync(req.file.path, path.join(insertsDir, imgName));

    const prevNi = ep.scenes[sceneIdx].newsInsert || {};
    ep.scenes[sceneIdx].newsInsert = {
      url: `/media/${ep.id}/inserts/${imgName}`,
      mode: prevNi.mode || 'split',
      credit: prevNi.credit || '',
      kenBurns: prevNi.kenBurns !== undefined ? prevNi.kenBurns : true,
    };
    if (req.body?.switchLayout === 'true') {
      ep.scenes[sceneIdx].layout = 'news_insert';
    }

    const saved = saveEpisode(ep);
    res.json({ episode: saved });
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch {}
    }
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/episodes/:id/render', (req, res) => {
  const ep = loadEpisode(req.params.id);
  if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });

  // Strict Number Audit Gate
  const facts = ep.numericFacts || [];
  const unverified = facts.filter(f => !f.verified);
  if (unverified.length > 0) {
    return res.status(400).json({
      error: `กรุณาตรวจและยืนยันตัวเลขให้ครบก่อนเรนเดอร์ (เหลืออีก ${unverified.length} รายการ)`,
      code: 'NUMBER_AUDIT_REQUIRED',
      unverifiedIds: unverified.map(f => f.id),
      unverifiedCount: unverified.length,
    });
  }

  const current = getRenderStatus(ep.id);
  if (current.state === 'running') {
    return res.json({ status: current });
  }

  const renderMode = req.body?.renderMode === 'fast' ? 'fast' : 'motion';
  renderEpisodeMp4(ep, { renderMode }).catch((err) => {
    console.error('Render error:', err);
  });

  res.json({ started: true, renderMode });
});

app.get('/api/episodes/:id/render-status', (req, res) => {
  res.json({ status: getRenderStatus(req.params.id) });
});

app.get('/api/episodes/:id/download', (req, res) => {
  const ep = loadEpisode(req.params.id);
  if (!ep) return res.status(404).json({ error: 'ไม่พบ Episode นี้' });
  const filePath = path.join(getEpisodeDir(ep.id), 'output.mp4');
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'ยังไม่มีไฟล์ MP4 ที่เรนเดอร์ไว้' });
  const safeName = (ep.title || 'hooninside_video').replace(/[\\/:*?"<>|]/g, '_') + '.mp4';
  res.download(filePath, safeName);
});

// =========================================================================
// Standalone AI Lab (Image-to-Image -> Image-to-Video, independent of Studio)
// =========================================================================
function readAiLabHistory() {
  try {
    if (!fs.existsSync(AI_LAB_HISTORY_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(AI_LAB_HISTORY_PATH, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAiLabHistory(items) {
  fs.mkdirSync(AI_LAB_DIR, { recursive: true });
  fs.writeFileSync(AI_LAB_HISTORY_PATH, JSON.stringify(items.slice(0, 120), null, 2), 'utf8');
}

function prependAiLabItem(item) {
  const list = readAiLabHistory();
  list.unshift(item);
  saveAiLabHistory(list);
  return item;
}

function readLabImageInput(sourceImageId, { preferRemoteUrl = true } = {}) {
  if (!sourceImageId) return '';
  const list = readAiLabHistory();
  const item = list.find(it => it.id === sourceImageId && it.type === 'image');
  if (!item) return '';
  if (preferRemoteUrl && item.remoteUrl && /^https?:\/\//i.test(item.remoteUrl)) {
    return item.remoteUrl;
  }
  if (!item.fileName) return '';
  const fullPath = path.join(AI_LAB_FILES_DIR, path.basename(item.fileName));
  if (!fs.existsSync(fullPath)) return '';
  const ext = path.extname(fullPath).toLowerCase();
  const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : (ext === '.webp' ? 'image/webp' : 'image/png');
  return `data:${mime};base64,${fs.readFileSync(fullPath).toString('base64')}`;
}

app.get('/api/ai-lab/items', (req, res) => {
  res.json({
    items: readAiLabHistory(),
    imageModels: MAGNIFIC_IMAGE_MODELS,
    videoModels: MAGNIFIC_VIDEO_MODELS,
    hasMagnificKey: getMagnificConfig().hasKey,
  });
});

app.post('/api/ai-lab/upload-image', upload.single('image'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'กรุณาเลือกไฟล์รูปภาพ' });
    const ext = (path.extname(req.file.originalname || '') || '.png').toLowerCase();
    const id = `lab_img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const fileName = `${id}${ext}`;
    const dest = path.join(AI_LAB_FILES_DIR, fileName);
    fs.copyFileSync(req.file.path, dest);
    try { fs.unlinkSync(req.file.path); } catch {}
    const item = prependAiLabItem({
      id,
      type: 'image',
      source: 'upload',
      modelId: 'upload',
      prompt: req.file.originalname || 'Uploaded Image',
      fileName,
      url: `/ai-lab-media/${fileName}`,
      createdAt: new Date().toISOString(),
    });
    res.json({ item });
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch {}
    }
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai-lab/generate-image', async (req, res) => {
  try {
    const { modelId = 'flux-2-pro', prompt = '', aspectRatio = '16:9', sourceImageId = '', strength = 50 } = req.body || {};
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) return res.status(400).json({ error: 'กรุณาใส่คำสั่ง (Prompt) สำหรับสร้างหรือปรับภาพ' });

    const inputImageDataUri = sourceImageId ? readLabImageInput(sourceImageId, { preferRemoteUrl: modelId !== 'flux-2-pro' && modelId !== 'mystic' }) : '';
    const jobId = `lab_img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const fileName = `${jobId}.png`;
    const destFilePath = path.join(AI_LAB_FILES_DIR, fileName);

    const result = await startMagnificImageJob({
      jobId,
      modelId,
      prompt: cleanPrompt,
      aspectRatio,
      inputImageDataUri,
      strength,
      destFilePath,
      onComplete: async ({ taskId, modelId: usedModel, imageUrl }) => {
        const item = prependAiLabItem({
          id: jobId,
          type: 'image',
          source: inputImageDataUri ? 'i2i' : 't2i',
          modelId: usedModel,
          prompt: cleanPrompt,
          aspectRatio,
          sourceImageId: sourceImageId || null,
          taskId,
          remoteUrl: imageUrl && /^https?:\/\//i.test(imageUrl) ? imageUrl : null,
          fileName,
          url: `/ai-lab-media/${fileName}`,
          createdAt: new Date().toISOString(),
        });
        setLabJobStatus(jobId, { item });
      },
    });

    res.json({ jobId, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai-lab/generate-video', async (req, res) => {
  try {
    const {
      modelId = 'kling-v3-std',
      prompt = '',
      duration = 5,
      aspectRatio = '16:9',
      sourceImageId = '',
    } = req.body || {};
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) return res.status(400).json({ error: 'กรุณาใส่คำสั่ง (Prompt) สำหรับเจนวิดีโอ' });

    const startImageDataUri = sourceImageId ? readLabImageInput(sourceImageId, { preferRemoteUrl: true }) : '';
    const jobId = `lab_vid_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const fileName = `${jobId}.mp4`;
    const destFilePath = path.join(AI_LAB_FILES_DIR, fileName);

    setLabJobStatus(jobId, {
      type: 'video',
      state: 'submitting',
      modelId,
      stepLabel: `กำลังส่งคำสั่งเจนวิดีโอ (${modelId})...`,
    });

    const result = await startMagnificVideoJob({
      episodeId: 'ai-lab',
      scene: { id: jobId },
      modelId,
      duration: Number(duration || 5),
      aspectRatio,
      prompt: cleanPrompt,
      startImageDataUri,
      destFilePath,
      onComplete: async ({ taskId, modelId: usedModel }) => {
        const item = prependAiLabItem({
          id: jobId,
          type: 'video',
          source: startImageDataUri ? 'i2v' : 't2v',
          modelId: usedModel,
          prompt: cleanPrompt,
          duration: Number(duration || 5),
          aspectRatio,
          sourceImageId: sourceImageId || null,
          taskId,
          fileName,
          url: `/ai-lab-media/${fileName}`,
          createdAt: new Date().toISOString(),
        });
        setLabJobStatus(jobId, { state: 'done', stepLabel: `เจนวิดีโอ ${usedModel} สำเร็จแล้ว`, item });
      },
    });

    res.json({ jobId, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai-lab/condense-prompt', async (req, res) => {
  try {
    const { prompt = '', maxChars = 1900, kind = 'video' } = req.body || {};
    const raw = String(prompt || '').trim();
    const limit = Math.max(400, Math.min(2450, Number(maxChars || 1900)));
    if (!raw) return res.status(400).json({ error: 'กรุณาใส่ Prompt ก่อนครับ' });
    if (raw.length <= limit) return res.json({ prompt: raw, condensed: false });

    const cfg = getActiveProviderConfig();
    if (cfg.provider === 'gemini' && cfg.apiKey) {
      const instruction = `Rewrite and condense the following AI ${kind} generation prompt into a single tight, vivid English prompt under ${limit - 80} characters. Preserve ALL key visual elements, subjects, camera motion, lighting, looping rules, and constraints. Output ONLY the condensed prompt text with no markdown or explanation.\n\nORIGINAL PROMPT:\n${raw}`;
      const models = Array.from(new Set([cfg.model || 'gemini-3.8-flash', 'gemini-2.5-flash']));
      for (const m of models) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: instruction }] }] }),
        });
        const j = await r.json().catch(() => ({}));
        const out = j?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
        if (r.ok && out) {
          return res.json({ prompt: out.slice(0, limit).trim(), condensed: true });
        }
      }
    }

    // Fallback smart trim
    const trimmed = raw.replace(/\s+/g, ' ').slice(0, limit).trim();
    res.json({ prompt: trimmed, condensed: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/ai-lab/jobs/:jobId', (req, res) => {
  const jobId = req.params.jobId;
  const labSt = getLabJobStatus(jobId);
  if (jobId.startsWith('lab_vid_')) {
    const vidSt = getVideoJobStatus('ai-lab', jobId);
    const merged = {
      ...(labSt || {}),
      ...(vidSt && vidSt.state !== 'idle' ? vidSt : {}),
      item: labSt?.item || null,
    };
    return res.json({ status: merged });
  }
  res.json({ status: labSt || { state: 'idle', stepLabel: '' } });
});

app.delete('/api/ai-lab/items/:itemId', (req, res) => {
  const list = readAiLabHistory();
  const idx = list.findIndex(it => it.id === req.params.itemId);
  if (idx === -1) return res.status(404).json({ error: 'ไม่พบรายการนี้' });
  const [removed] = list.splice(idx, 1);
  saveAiLabHistory(list);
  if (removed?.fileName) {
    const full = path.join(AI_LAB_FILES_DIR, path.basename(removed.fileName));
    if (fs.existsSync(full)) {
      try { fs.unlinkSync(full); } catch {}
    }
  }
  res.json({ deleted: true });
});

app.listen(PORT, () => {
  console.log(`Hooninside Video Studio listening on http://localhost:${PORT}`);
});
