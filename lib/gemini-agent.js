import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, createPartFromUri } from '@google/genai';
import { jsonrepair } from 'jsonrepair';
import { LAYOUT_CATALOG, MOTION_PRESETS, MOOD_PRESETS, ART_STYLES } from '../shared/scene-renderer.js';

export const AI_PROVIDERS = [
  {
    id: 'gemini',
    name: 'Google Gemini (รองรับไฟล์เสียงตรง — แนะนำ)',
    envKey: 'GEMINI_API_KEY',
    defaultModel: 'gemini-3.8-flash',
    supportsAudio: true,
    models: [
      { id: 'gemini-3.8-flash', label: 'gemini-3.8-flash (แนะนำ — รุ่นล่าสุดจาก Google AI Studio)' },
      { id: 'gemini-2.5-flash', label: 'gemini-2.5-flash (รุ่นสำรอง เร็ว แม่น ถอดเสียง+JSON เสถียร)' },
      { id: 'gemini-2.5-pro', label: 'gemini-2.5-pro (รุ่นใหญ่ วิเคราะห์ข่าวละเอียดมาก)' },
    ],
  },
  {
    id: 'openai',
    name: 'OpenAI (ChatGPT + Whisper ถอดเสียง)',
    envKey: 'OPENAI_API_KEY',
    defaultModel: 'gpt-4.1-mini',
    supportsAudio: true,
    models: [
      { id: 'gpt-4.1-mini', label: 'gpt-4.1-mini (เร็ว แม่น ประหยัด)' },
      { id: 'gpt-4.1', label: 'gpt-4.1 (รุ่นใหญ่ วิเคราะห์ละเอียด)' },
      { id: 'gpt-4o-mini', label: 'gpt-4o-mini (ประหยัดสุด)' },
      { id: 'gpt-4o', label: 'gpt-4o' },
    ],
  },
  {
    id: 'anthropic',
    name: 'Anthropic (Claude — เหมาะกับสคริปต์ & แก้ซีน)',
    envKey: 'ANTHROPIC_API_KEY',
    defaultModel: 'claude-sonnet-4-5',
    supportsAudio: false,
    models: [
      { id: 'claude-sonnet-4-5', label: 'claude-sonnet-4-5 (แนะนำ)' },
      { id: 'claude-3-7-sonnet-latest', label: 'claude-3-7-sonnet-latest' },
      { id: 'claude-3-5-haiku-latest', label: 'claude-3-5-haiku-latest (เร็ว ประหยัด)' },
    ],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter (รวมทุกค่ายในคีย์เดียว)',
    envKey: 'OPENROUTER_API_KEY',
    defaultModel: 'google/gemini-2.5-flash',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    supportsAudio: false,
    models: [
      { id: 'google/gemini-2.5-flash', label: 'google/gemini-2.5-flash' },
      { id: 'openai/gpt-4.1-mini', label: 'openai/gpt-4.1-mini' },
      { id: 'anthropic/claude-sonnet-4', label: 'anthropic/claude-sonnet-4' },
      { id: 'deepseek/deepseek-chat-v3-0324', label: 'deepseek/deepseek-chat-v3-0324' },
    ],
  },
  {
    id: 'openai_compat',
    name: 'Custom OpenAI-Compatible (DeepSeek / Groq / Ollama ในเครื่อง)',
    envKey: 'CUSTOM_API_KEY',
    defaultModel: 'qwen2.5:7b',
    defaultBaseUrl: 'http://localhost:11434/v1',
    supportsAudio: false,
    requiresBaseUrl: true,
    models: [
      { id: 'qwen2.5:7b', label: 'qwen2.5:7b (Ollama ในเครื่อง — ฟรี)' },
      { id: 'deepseek-chat', label: 'deepseek-chat (DeepSeek API)' },
      { id: 'llama-3.3-70b-versatile', label: 'llama-3.3-70b-versatile (Groq)' },
    ],
  },
];

function normalizeNumToken(val) {
  return String(val ?? '').replace(/[+\s,~%bps]/gi, '').trim();
}

export function verifyFactsAgainstScript(facts, sourceScript) {
  const script = String(sourceScript || '').trim();
  return (facts || []).map((f, idx) => {
    let scriptMatch = 'none';
    if (script) {
      const rawVal = String(f.value || '').trim();
      const norm = normalizeNumToken(rawVal);
      if (rawVal && script.includes(rawVal)) {
        scriptMatch = 'exact';
      } else if (norm && script.includes(norm)) {
        scriptMatch = 'exact';
      } else {
        scriptMatch = 'check';
      }
    }
    return {
      id: f.id || `nf_${String(idx + 1).padStart(2, '0')}`,
      sceneId: f.sceneId,
      label: f.label || 'ตัวเลขสำคัญ',
      value: String(f.value ?? ''),
      spokenQuote: f.spokenQuote || '',
      timestamp: Number(f.timestamp || 0),
      scriptMatch,
      verified: Boolean(f.verified),
    };
  });
}

export function extractJsonFromAiText(rawText) {
  const str = String(rawText || '').trim();
  if (!str) throw new Error('กรุณาวาง JSON ที่ได้จาก AI');

  const fenceMatch = str.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : str;

  // 1. Fast path: valid strict JSON
  try {
    return JSON.parse(candidate);
  } catch {
    // continue to extraction & repair
  }

  // 2. Slice outermost { ... } (or from first { if truncated at the end)
  const firstBrace = candidate.indexOf('{');
  if (firstBrace === -1) {
    throw new Error('ไม่พบโครงสร้าง JSON { ... } ในข้อความที่วาง');
  }
  const lastBrace = candidate.lastIndexOf('}');
  const sliced = lastBrace > firstBrace
    ? candidate.slice(firstBrace, lastBrace + 1)
    : candidate.slice(firstBrace);

  try {
    return JSON.parse(sliced);
  } catch {
    // 3. Auto-repair common LLM JSON issues (missing commas between array items, trailing commas, unescaped quotes, comments, slight truncation)
    try {
      const repaired = jsonrepair(sliced);
      return JSON.parse(repaired);
    } catch (repairErr) {
      throw new Error(`รูปแบบ JSON ไม่ถูกต้อง (ซ่อมอัตโนมัติไม่สำเร็จ): ${repairErr.message}`);
    }
  }
}

export function buildAnalyzePrompt({ duration = 60, sourceScript = '', template, transcriptText = '', jsonOnly = false }) {
  const layoutGuide = LAYOUT_CATALOG.map(l => `- ${l.id}: ${l.name} (${l.desc})`).join('\n');
  const motionGuide = MOTION_PRESETS.map(m => m.id).join(', ');
  const sponsors = (template?.sponsors || ['NER', 'GUNKUL', 'PT']).join(', ');

  return `คุณคือโปรดิวเซอร์และบรรณาธิการข่าวการเงินรายการ "${template?.shortName || 'หุ้นร้อน INSIDE'}"
หน้าที่: วิเคราะห์เนื้อหาความยาวทั้งหมด ${duration} วินาที แล้วออกแบบโครงสร้างวิดีโออินโฟกราฟิกแบบไม่มีรูปคน พร้อมแยกตัวเลขทุกตัวให้ถูกต้อง 100%

${transcriptText ? `ข้อความถอดเสียงพร้อมเวลา (Timestamped Transcript):\n"""\n${transcriptText}\n"""\n` : ''}
${sourceScript ? `สคริปต์/เนื้อข่าวอ้างอิงจากกองบรรณาธิการ (ใช้เป็นเกณฑ์ตรวจทานตัวเลขให้ตรง 100%):\n"""\n${sourceScript}\n"""` : ''}

กฎสำคัญ:
1. ห้ามเดาหรือเปลี่ยนตัวเลข (%, bps, ราคา, ปี พ.ศ./ค.ศ., ชื่อย่อหุ้น) — ตัวเลขทุกตัวต้องตรงกับเสียงพูดและสคริปต์ 100%
2. แบ่งซีนให้ครอบคลุมช่วงเนื้อหาตั้งแต่ต้นจนจบ โดยเลือก layout จาก 10 แบบนี้ให้ตรงบริบทคำพูด:
${layoutGuide}
3. เลือก motionPreset จาก [${motionGuide}] และสลับ sponsor จาก [${sponsors}] (ซีนปิดท้ายใช้ "ALL")
4. ดึง Numeric Facts ทุกตัวที่ปรากฏในซีนออกมาใส่ในอาร์เรย์ numericFacts พร้อม spokenQuote และ timestamp (วินาที)
5. สร้าง subtitles ภาษาไทยสั้นกระชับ (บรรทัดละไม่เกิน ~75 ตัวอักษร) ตรงจังหวะเสียงพูด

${jsonOnly ? 'ส่งออกเป็น JSON ออบเจกต์ตรงๆ เท่านั้น ห้ามใส่ markdown code fence (```) และห้ามใส่ข้อความอธิบายอื่น:' : 'ส่งออกเป็น JSON ตามโครงสร้างนี้เท่านั้น (ตอบกลับเป็น ```json ... ``` เท่านั้น):'}
{
  "title": "ชื่อตอนสั้นกระชับ (เช่น ส่องเงินเฟ้อเดือน พ.ย. 69)",
  "transcript": "สรุปบทพูดทั้งหมด",
  "contentStartSec": 0,
  "contentEndSec": ${duration},
  "scenes": [
    {
      "id": "sc_01",
      "start": 0,
      "end": 12.5,
      "layout": "opening_title | kpi_bar_chart | dual_kpi_gauge | cost_flow | trend_line_forecast | three_col_cards | stock_picks | earnings_yoy_qoq | news_insert | closing_channels",
      "sectionTag": "ชื่อช่วงสั้นๆ",
      "sponsor": "NER",
      "backdrop": "skyline | commodities | macro_risk | dividend",
      "motionPreset": "broadcast_motion",
      "transition": "fade | smoothleft",
      "tickerText": "ข้อความสรุปสั้น 1 บรรทัดสำหรับแถบ Lower-Third",
      "data": { "...ฟิลด์ตาม layout ที่เลือก..." }
    }
  ],
  "numericFacts": [
    {
      "id": "nf_01",
      "sceneId": "sc_01",
      "label": "ชื่อตัวเลข",
      "value": "+3.13%",
      "spokenQuote": "คำพูดจริงในช่วงนั้น",
      "timestamp": 15.2
    }
  ],
  "subtitles": [
    { "id": "sub_01", "start": 0.5, "end": 5.2, "text": "ข้อความซับไตเติลภาษาไทย" }
  ]
}

หมายเหตุโครงสร้าง data ต่อ layout:
- opening_title: { badgeText, title, accentTitle, subtitle, cardTitle, highlights:[], sources:[{label,name,tone}] }
- kpi_bar_chart: { badgeText, heroIcon, heroTone, heroLabel, heroValue, heroUnit, bullets:[{label,value,tone}], chartTitle, chartSub, bars:[{label,value:number,display,tone}] }
- dual_kpi_gauge: { title, left:{badge,label,value,desc,tone}, right:{badge,label,value,rangeMin:number,rangeMax:number,minScale:0,maxScale:4,rangeLabel,tone} }
- cost_flow: { title, cards:[{badge,value,unit,tone,icon}], flowTitle, steps:[{title,desc,tone}] }
- trend_line_forecast: { badge, title, xLabels:[], series:[{name,tone,values:[number],displays:[]}], summaryCards:[{title,tone,items:[{label,value,tone}]}] }
- three_col_cards: { badge, title, callout:{label,sub,value} | null, cards:[{title,metric,desc,tone,icon}] }
- stock_picks: { badge, title, stocks:[{symbol,desc,tone}] }
- earnings_yoy_qoq: { badge, title, period, metrics:[{label,value,yoy,qoq,tone}], highlightNote }
- news_insert: { badge, title, summary, metrics:[{label,value,tone}] }
- closing_channels: { badge, title, website, scheduleItems:[{icon,label,value}] }`;
}

export function parseAndNormalizeEpisodeJson(rawText, { duration = 60, sourceScript = '', template }) {
  let parsed = typeof rawText === 'string' ? extractJsonFromAiText(rawText) : rawText;
  if (Array.isArray(parsed)) {
    parsed = parsed.find(x => x && typeof x === 'object' && Array.isArray(x.scenes)) || { scenes: parsed };
  } else if (parsed && !Array.isArray(parsed.scenes) && parsed.episode && Array.isArray(parsed.episode.scenes)) {
    parsed = parsed.episode;
  }
  const scenes = Array.isArray(parsed?.scenes) ? parsed.scenes : [];
  if (!scenes.length) {
    throw new Error('JSON ไม่มีรายการ scenes อย่างน้อย 1 ซีน');
  }
  const normalizedScenes = scenes.map((sc, i) => ({
    id: sc.id || `sc_${String(i + 1).padStart(2, '0')}`,
    start: Number(sc.start ?? 0),
    end: Number(sc.end ?? duration),
    layout: sc.layout || 'opening_title',
    sectionTag: sc.sectionTag || 'ข่าวเศรษฐกิจ',
    sponsor: sc.sponsor || (i === scenes.length - 1 ? 'ALL' : (template?.sponsors?.[i % 3] || 'NER')),
    backdrop: sc.backdrop || 'skyline',
    motionPreset: sc.motionPreset || 'broadcast_motion',
    transition: sc.transition || (i % 2 === 0 ? 'fade' : 'smoothleft'),
    tickerText: sc.tickerText || '',
    data: sc.data || {},
    newsInsert: sc.newsInsert || { url: '', mode: 'split', credit: '', kenBurns: true },
  }));

  return {
    title: parsed.title || 'ตอนใหม่ - หุ้นร้อน INSIDE',
    transcript: parsed.transcript || '',
    contentStartSec: Number(parsed.contentStartSec ?? normalizedScenes[0]?.start ?? 0),
    contentEndSec: Number(parsed.contentEndSec ?? normalizedScenes[normalizedScenes.length - 1]?.end ?? duration),
    scenes: normalizedScenes,
    numericFacts: verifyFactsAgainstScript(parsed.numericFacts || [], sourceScript),
    subtitles: Array.isArray(parsed.subtitles) ? parsed.subtitles.map((s, i) => ({
      id: s.id || `sub_${String(i + 1).padStart(2, '0')}`,
      start: Number(s.start || 0),
      end: Number(s.end || 0),
      text: String(s.text || ''),
    })) : [],
  };
}

export function buildScopedEditPrompt({ scene, instruction, transcriptContext = '', sourceScript = '', jsonOnly = false }) {
  const layoutGuide = LAYOUT_CATALOG.map(l => `- ${l.id}: ${l.name}`).join('\n');
  return `คุณคือผู้ช่วยตัดต่อ AI ในระบบ Scoped AI Edit — แก้ไข **เฉพาะซีนนี้เท่านั้น** ห้ามเปลี่ยนช่วงเวลา start/end โดยไม่จำเป็น และต้องรักษาตัวเลขให้ถูกต้อง 100%

คำสั่งจากทีมงาน:
"${instruction || 'ปรับปรุงการจัดวางและข้อความในซีนนี้ให้ชัดเจนและน่าสนใจขึ้น'}"

ข้อมูลซีนปัจจุบัน (JSON):
${JSON.stringify(scene, null, 2)}

${sourceScript ? `สคริปต์อ้างอิง:\n${sourceScript}\n` : ''}
${transcriptContext ? `บริบทเสียงพูด:\n${transcriptContext}\n` : ''}

ตัวเลือก layout ที่ใช้ได้:
${layoutGuide}

${jsonOnly ? 'ส่งออกเป็น JSON ออบเจกต์ตรงๆ เท่านั้น ห้ามใส่ markdown code fence (```):' : 'ส่งออกเป็น ```json ... ``` ตามโครงสร้างนี้เท่านั้น:'}
{
  "summary": "สรุปสั้นๆ ว่าแก้อะไรไปบ้าง (ภาษาไทย)",
  "scene": { ...ออบเจกต์ซีนที่ปรับแล้วโดยยังคง id="${scene.id}", start=${scene.start}, end=${scene.end}... },
  "numericFacts": [
    { "label": "ชื่อตัวเลข", "value": "ค่าตัวเลขเป๊ะ", "spokenQuote": "", "timestamp": ${scene.start} }
  ]
}`;
}

export function parseAndNormalizeScopedEditJson(rawText, { scene, sourceScript = '' }) {
  const parsed = typeof rawText === 'string' ? extractJsonFromAiText(rawText) : rawText;
  const candidateScene = parsed.scene || (parsed.layout && parsed.data ? parsed : null);
  if (!candidateScene) {
    throw new Error('ไม่พบออบเจกต์ scene ใน JSON ที่วาง');
  }
  const updatedScene = {
    ...scene,
    ...candidateScene,
    id: scene.id,
    start: Number(candidateScene.start ?? scene.start),
    end: Number(candidateScene.end ?? scene.end),
  };
  return {
    summary: parsed.summary || 'นำเข้าการแก้ไขเฉพาะซีนนี้เรียบร้อย',
    scene: updatedScene,
    numericFacts: verifyFactsAgainstScript(parsed.numericFacts || [], sourceScript).map(f => ({
      ...f,
      sceneId: scene.id,
      verified: false,
    })),
  };
}

export function getActiveProviderConfig() {
  const provider = process.env.AI_PROVIDER || 'gemini';
  const meta = AI_PROVIDERS.find(p => p.id === provider) || AI_PROVIDERS[0];
  let model = process.env.AI_MODEL || process.env.GEMINI_MODEL || meta.defaultModel;
  // Auto-migrate retired/legacy model names to current gemini-3.8-flash
  const RETIRED_GEMINI_MODELS = new Set(['gemini-2.0-flash', 'gemini-2.0-flash-exp', 'gemini-1.5-flash', 'gemini-1.5-pro']);
  if (provider === 'gemini' && (!model || RETIRED_GEMINI_MODELS.has(model))) {
    model = 'gemini-3.8-flash';
  }
  const apiKey = process.env[meta.envKey] || (provider === 'gemini' ? process.env.GEMINI_API_KEY : '') || '';
  const baseUrl = process.env.AI_BASE_URL || meta.defaultBaseUrl || '';
  return { provider: meta.id, meta, model, apiKey, baseUrl };
}

async function callOpenAiCompatibleChat({ baseUrl, apiKey, model, prompt, isOpenRouter = false }) {
  const endpoint = `${String(baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '')}/chat/completions`;
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  if (isOpenRouter) {
    headers['HTTP-Referer'] = 'http://localhost:4321';
    headers['X-Title'] = 'Hooninside Video Studio';
  }

  const body = {
    model,
    temperature: 0.15,
    messages: [
      { role: 'system', content: 'You are a precise Thai financial broadcast editor. Return ONLY valid JSON.' },
      { role: 'user', content: prompt },
    ],
  };
  if (!endpoint.includes('11434')) {
    body.response_format = { type: 'json_object' };
  }

  const res = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error?.message || `AI API error HTTP ${res.status}`);
  }
  return data.choices?.[0]?.message?.content || '';
}

async function callAnthropicMessages({ apiKey, model, prompt }) {
  if (!apiKey) throw new Error('ยังไม่ได้ตั้งค่า ANTHROPIC_API_KEY ในหน้า ตั้งค่า API');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      temperature: 0.15,
      system: 'You are a precise Thai financial broadcast editor. Return ONLY valid JSON.',
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error?.message || `Anthropic API error HTTP ${res.status}`);
  }
  return (data.content || []).map(c => c.text || '').join('\n');
}

async function transcribeWithOpenAiWhisper({ apiKey, audioPath, mimeType }) {
  const fd = new FormData();
  const buf = fs.readFileSync(audioPath);
  const fileName = path.basename(audioPath);
  fd.append('file', new Blob([buf], { type: mimeType || 'audio/mpeg' }), fileName);
  fd.append('model', 'whisper-1');
  fd.append('language', 'th');
  fd.append('response_format', 'verbose_json');

  const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: fd,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error?.message || `OpenAI Whisper error HTTP ${res.status}`);
  }
  if (Array.isArray(data.segments) && data.segments.length > 0) {
    return data.segments.map(s => `[${s.start.toFixed(1)}s - ${s.end.toFixed(1)}s] ${s.text.trim()}`).join('\n');
  }
  return data.text || '';
}

async function callGeminiTextOrAudio({ apiKey, model, prompt, audioPath, mimeType }) {
  if (!apiKey) {
    throw new Error('ยังไม่ได้ตั้งค่า GEMINI_API_KEY — กรุณาใส่คีย์ในหน้า "ตั้งค่า API" หรือเลือก "ใช้หน้าต่าง AI (ไม่ใช้ API Key)"');
  }
  const ai = new GoogleGenAI({ vertexai: false, apiKey });
  const contents = [];
  let uploadedFileName = null;

  if (audioPath && fs.existsSync(audioPath)) {
    const fileSize = fs.statSync(audioPath).size;
    if (fileSize <= 8 * 1024 * 1024) {
      const b64 = fs.readFileSync(audioPath).toString('base64');
      contents.push({ inlineData: { data: b64, mimeType: mimeType || 'audio/mpeg' } });
    } else {
      const uploaded = await ai.files.upload({
        file: audioPath,
        config: { mimeType: mimeType || 'audio/mpeg', displayName: 'episode_audio' },
      });
      uploadedFileName = uploaded.name;
      let status = await ai.files.get({ name: uploaded.name });
      while (status.state === 'PROCESSING') {
        await new Promise(r => setTimeout(r, 2500));
        status = await ai.files.get({ name: uploaded.name });
      }
      if (status.state === 'FAILED') throw new Error('Gemini File processing failed');
      contents.push(createPartFromUri(status.uri, status.mimeType || mimeType || 'audio/mpeg'));
    }
  }
  contents.push(prompt);

  const RETIRED_GEMINI_MODELS = new Set(['gemini-2.0-flash', 'gemini-2.0-flash-exp', 'gemini-1.5-flash', 'gemini-1.5-pro']);
  const primaryModel = (!model || RETIRED_GEMINI_MODELS.has(model)) ? 'gemini-3.8-flash' : model;
  const fallbackChain = Array.from(new Set([primaryModel, 'gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-2.5-pro']));

  function extractResponseText(response) {
    const parts = response?.candidates?.[0]?.content?.parts || [];
    const nonThoughtText = parts
      .filter(p => !p.thought && typeof p.text === 'string' && p.text.trim())
      .map(p => p.text)
      .join('\n')
      .trim();
    if (nonThoughtText) return nonThoughtText;
    return String(response?.text || '').trim();
  }

  try {
    let lastErr = null;
    const modelErrors = [];
    for (let i = 0; i < fallbackChain.length; i++) {
      const m = fallbackChain[i];
      const baseConfig = {
        responseMimeType: 'application/json',
        temperature: 0.1,
        maxOutputTokens: 65536,
      };
      const withThinking = m.startsWith('gemini-2.5-flash')
        ? { ...baseConfig, thinkingConfig: { thinkingBudget: 1024 } }
        : baseConfig;

      try {
        let response;
        try {
          response = await ai.models.generateContent({
            model: m,
            contents,
            config: withThinking,
          });
        } catch (thinkErr) {
          const tMsg = String(thinkErr?.message || '');
          if (withThinking.thinkingConfig && (tMsg.includes('thinking') || tMsg.includes('400') || tMsg.includes('INVALID_ARGUMENT'))) {
            response = await ai.models.generateContent({
              model: m,
              contents,
              config: baseConfig,
            });
          } else {
            throw thinkErr;
          }
        }

        const finishReason = response?.candidates?.[0]?.finishReason || '';
        const blockReason = response?.promptFeedback?.blockReason || '';
        const text = extractResponseText(response);
        if (!text || !text.includes('{')) {
          throw new Error(`Gemini (${m}) ไม่ส่งโครงสร้าง JSON กลับมา (finishReason=${finishReason || 'none'}, block=${blockReason || 'none'})`);
        }
        return text;
      } catch (err) {
        lastErr = err;
        const msg = String(err?.message || '');
        modelErrors.push(`[${m}] ${msg}`);
        const isRetryable = msg.includes('503') || msg.includes('500') || msg.includes('UNAVAILABLE') || msg.includes('INTERNAL') || msg.includes('high demand') || msg.includes('429') || msg.includes('404') || msg.includes('NOT_FOUND') || msg.includes('no longer available') || msg.includes('ไม่ส่งโครงสร้าง JSON');
        if (!isRetryable || i === fallbackChain.length - 1) {
          if (modelErrors.length > 1) {
            throw new Error(`ลองเรียกโมเดล Gemini หลายรุ่นแล้วไม่สำเร็จ: ${modelErrors.join(' | ')}`);
          }
          throw err;
        }
        await new Promise(r => setTimeout(r, 1200));
      }
    }
    throw lastErr;
  } finally {
    if (uploadedFileName) {
      try { await ai.files.delete({ name: uploadedFileName }); } catch {}
    }
  }
}

export function buildStoryVisualPrompt({ scene, moodId = 'auto', artStyleId = 'cinematic_editorial', customHint = '' }) {
  const styleObj = ART_STYLES.find(a => a.id === artStyleId) || ART_STYLES[0];
  const moodObj = MOOD_PRESETS.find(m => m.id === moodId) || MOOD_PRESETS[0];
  const topic = [
    scene?.sectionTag,
    scene?.data?.title,
    scene?.data?.subtitle || scene?.data?.summary,
    scene?.tickerText,
  ].filter(Boolean).join(' — ');

  const moodToneMap = {
    urgent_risk: 'dramatic high-tension crimson and amber storm lighting, urgent financial breaking news atmosphere',
    bullish_growth: 'vibrant emerald green and warm golden upward light rays, optimistic economic growth atmosphere',
    executive_deep: 'deep midnight navy blue and cool cyan architectural studio lighting, calm analytical financial mood',
    warm_story: 'warm golden hour bronze and soft cinematic documentary lighting, inviting business storytelling mood',
    auto: 'sleek dark financial broadcast palette with subtle warm amber and blue rim lighting',
  };

  return [
    `16:9 widescreen visual storytelling illustration for a Thai business and stock market news segment.`,
    `Scene topic context: ${customHint ? customHint : topic || 'modern Thai economy and stock market'}.`,
    `Art style: ${styleObj.promptHint}.`,
    `Mood and lighting: ${moodToneMap[moodObj.id] || moodToneMap.auto}.`,
    `Composition: leave subtle dark breathing room in the lower-left and upper corners for crisp broadcast overlays.`,
    `STRICT RULES: NO people, NO human faces, NO hands, NO text, NO letters, NO numbers, NO watermarks, NO logos.`,
  ].join(' ');
}

export async function generateSceneIllustration({ prompt, outputPath }) {
  const cfg = getActiveProviderConfig();

  // Prefer OpenAI Images if active provider is OpenAI and key exists
  if (cfg.provider === 'openai' && cfg.apiKey) {
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-image-1',
        prompt,
        size: '1536x1024',
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error?.message || `OpenAI Image error HTTP ${res.status}`);
    const b64 = data.data?.[0]?.b64_json;
    if (b64) {
      fs.writeFileSync(outputPath, Buffer.from(b64, 'base64'));
      return { provider: 'openai', model: 'gpt-image-1' };
    }
    const url = data.data?.[0]?.url;
    if (url) {
      const imgRes = await fetch(url);
      fs.writeFileSync(outputPath, Buffer.from(await imgRes.arrayBuffer()));
      return { provider: 'openai', model: 'gpt-image-1' };
    }
    throw new Error('OpenAI Image ไม่ได้ส่งข้อมูลภาพกลับมา');
  }

  // Otherwise use Google Gemini Image if GEMINI_API_KEY is available
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    throw new Error('กรุณาตั้งค่า GEMINI_API_KEY หรือ OPENAI_API_KEY เพื่อเจนภาพอัตโนมัติ (หรือกดปุ่ม "คัดลอก Prompt เจนภาพ" เพื่อนำไปเจนฟรีในหน้าต่าง AI)');
  }
  const ai = new GoogleGenAI({ vertexai: false, apiKey: geminiKey });
  const envImgModel = (process.env.GEMINI_IMAGE_MODEL || '').trim();
  const imgModels = Array.from(new Set([
    ...(envImgModel ? [envImgModel] : []),
    'gemini-3.1-flash-image',
    'gemini-nano-banana-2.1',
    'gemini-2.5-flash-image',
    'gemini-3.1-flash-lite-image',
  ]));
  const modelErrors = [];
  for (const m of imgModels) {
    try {
      let response;
      try {
        response = await ai.models.generateContent({
          model: m,
          contents: [prompt],
          config: {
            responseModalities: ['TEXT', 'IMAGE'],
            imageConfig: { aspectRatio: '16:9' },
          },
        });
      } catch (cfgErr) {
        // Retry with minimal config if imageConfig/TEXT modality is unsupported by this model
        if (String(cfgErr?.message || '').match(/imageConfig|aspectRatio|responseModalities/i)) {
          response = await ai.models.generateContent({
            model: m,
            contents: [prompt],
            config: { responseModalities: ['IMAGE'] },
          });
        } else {
          throw cfgErr;
        }
      }
      const parts = response.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find(p => p.inlineData?.data);
      if (imgPart?.inlineData?.data) {
        fs.writeFileSync(outputPath, Buffer.from(imgPart.inlineData.data, 'base64'));
        return { provider: 'gemini', model: m };
      }
      modelErrors.push(`[${m}] โมเดลไม่ได้ส่งข้อมูลภาพกลับมา`);
    } catch (err) {
      modelErrors.push(`[${m}] ${err?.message || err}`);
    }
  }
  throw new Error(`เจนภาพด้วย Gemini ไม่สำเร็จ (${modelErrors.join(' | ') || 'ไม่พบข้อมูลภาพ'}) — แนะนำกด "คัดลอก Prompt เจนภาพ" ไปเจนในหน้าต่าง AI แล้วอัปโหลดรูปเข้าซีนนี้ครับ`);
}

export async function analyzeAudioToEpisode({ audioPath, mimeType, sourceScript = '', duration = 60, template }) {
  const cfg = getActiveProviderConfig();

  if (cfg.provider === 'gemini') {
    const prompt = buildAnalyzePrompt({ duration, sourceScript, template, jsonOnly: true });
    const raw = await callGeminiTextOrAudio({ apiKey: cfg.apiKey, model: cfg.model, prompt, audioPath, mimeType });
    return parseAndNormalizeEpisodeJson(raw, { duration, sourceScript, template });
  }

  if (cfg.provider === 'openai') {
    if (!cfg.apiKey) throw new Error('ยังไม่ได้ตั้งค่า OPENAI_API_KEY ในหน้า ตั้งค่า API');
    let transcriptText = '';
    if (audioPath && fs.existsSync(audioPath)) {
      transcriptText = await transcribeWithOpenAiWhisper({ apiKey: cfg.apiKey, audioPath, mimeType });
    }
    const prompt = buildAnalyzePrompt({ duration, sourceScript, template, transcriptText });
    const raw = await callOpenAiCompatibleChat({
      baseUrl: 'https://api.openai.com/v1',
      apiKey: cfg.apiKey,
      model: cfg.model,
      prompt,
    });
    return parseAndNormalizeEpisodeJson(raw, { duration, sourceScript, template });
  }

  // Anthropic / OpenRouter / Custom OpenAI-Compatible (require Source Script for full episode analysis)
  if (!String(sourceScript || '').trim()) {
    throw new Error(`ค่าย ${cfg.meta.name} ไม่รองรับการส่งไฟล์เสียงตรง กรุณาวาง "เนื้อข่าว/สคริปต์อ้างอิง" ควบคู่ด้วย หรือสลับเป็น Google Gemini / OpenAI / โหมดหน้าต่าง AI`);
  }
  const prompt = buildAnalyzePrompt({ duration, sourceScript, template });
  let raw = '';
  if (cfg.provider === 'anthropic') {
    raw = await callAnthropicMessages({ apiKey: cfg.apiKey, model: cfg.model, prompt });
  } else {
    raw = await callOpenAiCompatibleChat({
      baseUrl: cfg.baseUrl,
      apiKey: cfg.apiKey,
      model: cfg.model,
      prompt,
      isOpenRouter: cfg.provider === 'openrouter',
    });
  }
  return parseAndNormalizeEpisodeJson(raw, { duration, sourceScript, template });
}

export async function scopedAiEditScene({ scene, instruction, transcriptContext = '', sourceScript = '' }) {
  const cfg = getActiveProviderConfig();
  const prompt = buildScopedEditPrompt({ scene, instruction, transcriptContext, sourceScript, jsonOnly: cfg.provider === 'gemini' });

  let raw = '';
  if (cfg.provider === 'gemini') {
    raw = await callGeminiTextOrAudio({ apiKey: cfg.apiKey, model: cfg.model, prompt });
  } else if (cfg.provider === 'anthropic') {
    raw = await callAnthropicMessages({ apiKey: cfg.apiKey, model: cfg.model, prompt });
  } else {
    if (cfg.provider !== 'openai_compat' && !cfg.apiKey) {
      throw new Error(`ยังไม่ได้ตั้งค่า ${cfg.meta.envKey} ในหน้า ตั้งค่า API`);
    }
    raw = await callOpenAiCompatibleChat({
      baseUrl: cfg.provider === 'openai' ? 'https://api.openai.com/v1' : cfg.baseUrl,
      apiKey: cfg.apiKey,
      model: cfg.model,
      prompt,
      isOpenRouter: cfg.provider === 'openrouter',
    });
  }

  return parseAndNormalizeScopedEditJson(raw, { scene, sourceScript });
}
