import fs from 'node:fs';
import { GoogleGenAI, createPartFromUri } from '@google/genai';
import { LAYOUT_CATALOG, MOTION_PRESETS } from '../shared/scene-renderer.js';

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

// Safely extract JSON object even when pasted from an AI chat window with ```json fences or prose around it
export function extractJsonFromAiText(rawText) {
  const str = String(rawText || '').trim();
  if (!str) throw new Error('กรุณาวาง JSON ที่ได้จากหน้าต่าง AI');

  // 1. Try fenced ```json ... ``` block first
  const fenceMatch = str.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : str;

  try {
    return JSON.parse(candidate);
  } catch {
    // 2. Try slicing between outermost { and }
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
      } catch (innerErr) {
        throw new Error(`รูปแบบ JSON ไม่ถูกต้อง: ${innerErr.message}`);
      }
    }
    throw new Error('ไม่พบโครงสร้าง JSON { ... } ในข้อความที่วาง');
  }
}

export function buildAnalyzePrompt({ duration = 60, sourceScript = '', template }) {
  const layoutGuide = LAYOUT_CATALOG.map(l => `- ${l.id}: ${l.name} (${l.desc})`).join('\n');
  const motionGuide = MOTION_PRESETS.map(m => m.id).join(', ');
  const sponsors = (template?.sponsors || ['NER', 'GUNKUL', 'PT']).join(', ');

  return `คุณคือโปรดิวเซอร์และบรรณาธิการข่าวการเงินรายการ "${template?.shortName || 'หุ้นร้อน INSIDE'}"
หน้าที่: ฟังไฟล์เสียงความยาวทั้งหมด ${duration} วินาที แล้วออกแบบโครงสร้างวิดีโออินโฟกราฟิกแบบไม่มีรูปคน พร้อมแยกตัวเลขทุกตัวให้ถูกต้อง 100%

${sourceScript ? `สคริปต์/เนื้อข่าวอ้างอิงจากกองบรรณาธิการ (ใช้เป็นเกณฑ์ตรวจทานตัวเลขให้ตรง 100%):\n"""\n${sourceScript}\n"""` : ''}

กฎสำคัญ:
1. ห้ามเดาหรือเปลี่ยนตัวเลข (%, bps, ราคา, ปี พ.ศ./ค.ศ., ชื่อย่อหุ้น) — ตัวเลขทุกตัวต้องตรงกับเสียงพูดและสคริปต์ 100%
2. แบ่งซีนให้ครอบคลุมช่วงเนื้อหาในไฟล์เสียงตั้งแต่ต้นจนจบ โดยเลือก layout จาก 10 แบบนี้ให้ตรงบริบทคำพูด:
${layoutGuide}
3. เลือก motionPreset จาก [${motionGuide}] และสลับ sponsor จาก [${sponsors}] (ซีนปิดท้ายใช้ "ALL")
4. ดึง Numeric Facts ทุกตัวที่ปรากฏในซีนออกมาใส่ในอาร์เรย์ numericFacts พร้อม spokenQuote และ timestamp (วินาที)
5. สร้าง subtitles ภาษาไทยสั้นกระชับ (บรรทัดละไม่เกิน ~75 ตัวอักษร) ตรงจังหวะเสียงพูด

ส่งออกเป็น JSON ตามโครงสร้างนี้เท่านั้น (ตอบกลับเป็น \`\`\`json ... \`\`\` เท่านั้น):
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
  const parsed = typeof rawText === 'string' ? extractJsonFromAiText(rawText) : rawText;
  const scenes = Array.isArray(parsed.scenes) ? parsed.scenes : [];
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

export function buildScopedEditPrompt({ scene, instruction, transcriptContext = '', sourceScript = '' }) {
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

ส่งออกเป็น \`\`\`json ... \`\`\` ตามโครงสร้างนี้เท่านั้น:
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

function getClient(apiKey) {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error('ยังไม่ได้ตั้งค่า GEMINI_API_KEY — สามารถใส่คีย์ในหน้า "ตั้งค่า API" หรือเลือกใช้ "โหมดหน้าต่าง AI (ไม่ใช้ API Key)" แทนได้ครับ');
  }
  return new GoogleGenAI({ vertexai: false, apiKey: key });
}

export async function analyzeAudioToEpisode({ audioPath, mimeType, sourceScript = '', duration = 60, template, apiKey, model }) {
  const ai = getClient(apiKey);
  const modelName = model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  const fileSize = fs.statSync(audioPath).size;
  let audioPart;
  let uploadedFileName = null;

  if (fileSize <= 8 * 1024 * 1024) {
    const b64 = fs.readFileSync(audioPath).toString('base64');
    audioPart = { inlineData: { data: b64, mimeType: mimeType || 'audio/mpeg' } };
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
    audioPart = createPartFromUri(status.uri, status.mimeType || mimeType || 'audio/mpeg');
  }

  const prompt = buildAnalyzePrompt({ duration, sourceScript, template });

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: [audioPart, prompt],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    });
    return parseAndNormalizeEpisodeJson(response.text || '{}', { duration, sourceScript, template });
  } finally {
    if (uploadedFileName) {
      try { await ai.files.delete({ name: uploadedFileName }); } catch {}
    }
  }
}

export async function scopedAiEditScene({ scene, instruction, transcriptContext = '', sourceScript = '', apiKey, model }) {
  const ai = getClient(apiKey);
  const modelName = model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const prompt = buildScopedEditPrompt({ scene, instruction, transcriptContext, sourceScript });

  const response = await ai.models.generateContent({
    model: modelName,
    contents: [prompt],
    config: {
      responseMimeType: 'application/json',
      temperature: 0.15,
    },
  });

  return parseAndNormalizeScopedEditJson(response.text || '{}', { scene, sourceScript });
}
