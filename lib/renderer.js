import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { renderSceneHtml } from '../shared/scene-renderer.js';
import { getToolPaths } from './media-tools.js';
import { getEpisodeDir, loadShowTemplates } from './storage.js';

const renderJobs = new Map();

export function getRenderStatus(episodeId) {
  return renderJobs.get(episodeId) || { state: 'idle', percent: 0, stepLabel: '' };
}

function toDataUri(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return '';
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg'
    : ext === '.webp' ? 'image/webp'
    : 'image/png';
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

function formatAssTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = Math.floor(s % 60);
  const cs = Math.min(99, Math.round((s - Math.floor(s)) * 100));
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  return `${hrs}:${pad(mins)}:${pad(secs)}.${pad(cs)}`;
}

// Build explicit 1920x1080 ASS subtitle file so MarginV=126 places captions cleanly above the lower-third bar
function buildAssContent(subtitles, offsetSec = 0) {
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,IBM Plex Sans Thai,40,&H00FFFFFF,&H0000FFFF,&H00121826,&H99070A10,-1,0,0,0,100,100,0,0,4,14,0,2,120,120,126,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const lines = (subtitles || [])
    .filter(s => String(s.text || '').trim())
    .map(s => {
      const st = Math.max(0, Number(s.start) - offsetSec);
      const en = Math.max(st + 0.4, Number(s.end) - offsetSec);
      const clean = String(s.text).trim().replace(/\r?\n/g, '\\N');
      return `Dialogue: 0,${formatAssTime(st)},${formatAssTime(en)},Default,,0,0,0,,${clean}`;
    });

  return header + lines.join('\n') + '\n';
}

export async function renderEpisodeMp4(episode, { renderMode = 'motion' } = {}) {
  const episodeId = episode.id;
  const epDir = getEpisodeDir(episodeId);
  const workDir = path.join(epDir, '_render_tmp');
  fs.rmSync(workDir, { recursive: true, force: true });
  fs.mkdirSync(workDir, { recursive: true });

  const updateStatus = (percent, stepLabel, state = 'running', extra = {}) => {
    renderJobs.set(episodeId, { state, percent, stepLabel, renderMode, ...extra });
  };

  try {
    const { ffmpeg, browser: chromeExe } = getToolPaths();
    if (!ffmpeg) throw new Error('ไม่พบ FFmpeg ในเครื่อง');
    if (!chromeExe) throw new Error('ไม่พบ Google Chrome หรือ Microsoft Edge');

    const scenes = episode.scenes || [];
    if (!scenes.length) throw new Error('ไม่มีซีนสำหรับเรนเดอร์');

    const templates = loadShowTemplates();
    const tpl = templates.find(t => t.id === episode.templateId) || templates[0];
    const sponsorsDir = path.join(process.cwd(), 'public', 'assets', 'sponsors');
    const sponsorLogos = {
      NER: toDataUri(path.join(sponsorsDir, 'logo_ner.png')),
      GUNKUL: toDataUri(path.join(sponsorsDir, 'logo_gunkul.png')),
      PT: toDataUri(path.join(sponsorsDir, 'logo_pt.png')),
    };
    for (const sp of (tpl?.sponsors || [])) {
      if (sp && typeof sp === 'object' && sp.id && sp.url) {
        if (sp.url.startsWith('/template-media/')) {
          const p = path.join(process.cwd(), 'data', 'templates', 'uploads', path.basename(sp.url));
          if (fs.existsSync(p)) sponsorLogos[sp.id] = toDataUri(p);
        } else if (sp.url.startsWith('/assets/sponsors/')) {
          const p = path.join(sponsorsDir, path.basename(sp.url));
          if (fs.existsSync(p)) sponsorLogos[sp.id] = toDataUri(p);
        }
      }
    }

    const totalBodyDur = scenes.reduce((acc, sc) => acc + Math.max(1, Number(sc.end) - Number(sc.start)), 0);
    const fps = 25;
    const T = scenes.length > 1 ? 0.5 : 0;

    updateStatus(5, 'กำลังเปิดเอนจินกราฟิก Chromium 1080p...');
    const browser = await chromium.launch({ executablePath: chromeExe, headless: true });
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

    const sceneClips = [];
    let elapsedAccum = 0;

    try {
      for (let i = 0; i < scenes.length; i++) {
        const sc = scenes[i];
        const baseDur = Math.max(1.2, +(Number(sc.end) - Number(sc.start)).toFixed(3));
        const isLast = i === scenes.length - 1;
        const clipDur = isLast ? baseDur : +(baseDur + T).toFixed(3);
        elapsedAccum += baseDur;
        const progressPct = Math.round((elapsedAccum / Math.max(0.1, totalBodyDur)) * 100);

        updateStatus(
          Math.round(8 + (i / scenes.length) * 58),
          `กำลังสร้างซีน ${i + 1}/${scenes.length}: ${sc.sectionTag || sc.layout} (${renderMode === 'motion' ? 'Motion 25fps' : 'Fast'})`
        );

        let newsImageSrc = '';
        if (sc.newsInsert?.url) {
          const fileName = path.basename(sc.newsInsert.url);
          const localImg = path.join(epDir, 'inserts', fileName);
          if (fs.existsSync(localImg)) newsImageSrc = toDataUri(localImg);
        }

        let localVideoClip = '';
        if (sc.videoClip?.url && sc.layout === 'story_scene') {
          const vPath = path.join(epDir, 'videos', path.basename(sc.videoClip.url));
          if (fs.existsSync(vPath)) localVideoClip = vPath;
        }

        const scTmpDir = path.join(workDir, `sc_${i}`);
        fs.mkdirSync(scTmpDir, { recursive: true });
        const clipOut = path.join(workDir, `clip_${i}.mp4`);

        if (localVideoClip) {
          // Composite real AI/uploaded MP4 video underneath crisp transparent 1080p broadcast overlay!
          const overlayHtml = renderSceneHtml(sc, episode, {
            autoPlay: false,
            renderMode: 'fast',
            progressPct,
            sponsorLogos,
            newsImageSrc,
            subtitlePreviewText: '',
            template: tpl,
            transparentVideoOverlay: true,
          });
          await page.setContent(overlayHtml, { waitUntil: 'networkidle' });
          await page.evaluate(() => document.fonts.ready);
          await page.evaluate(() => window.__setMotionTime && window.__setMotionTime(10));
          const ovPng = path.join(scTmpDir, 'overlay.png');
          await page.screenshot({ path: ovPng, type: 'png', omitBackground: true });

          execFileSync(ffmpeg, [
            '-y', '-v', 'error',
            '-stream_loop', '-1', '-t', String(clipDur), '-i', localVideoClip,
            '-loop', '1', '-t', String(clipDur), '-i', ovPng,
            '-filter_complex', `[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=${fps},setpts=PTS-STARTPTS[bg];[1:v]fps=${fps},format=rgba[ov];[bg][ov]overlay=0:0:shortest=1:format=auto,format=yuv420p[out]`,
            '-map', '[out]',
            '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps),
            clipOut,
          ]);
          sceneClips.push({ clipOut, duration: baseDur, transition: sc.transition || 'fade' });
          continue;
        }

        const html = renderSceneHtml(sc, episode, {
          autoPlay: false,
          renderMode,
          progressPct,
          sponsorLogos,
          newsImageSrc,
          subtitlePreviewText: '',
          template: tpl,
        });

        await page.setContent(html, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);

        const useMotion = renderMode === 'motion' && sc.motionPreset !== 'minimal';
        if (useMotion) {
          const motionDur = Math.min(clipDur, 2.0);
          const totalMotionFrames = Math.max(1, Math.round(motionDur * fps));

          for (let f = 0; f < totalMotionFrames; f++) {
            const tSec = +(f / fps).toFixed(4);
            await page.evaluate((t) => window.__setMotionTime && window.__setMotionTime(t), tSec);
            const frameFile = path.join(scTmpDir, `f_${String(f).padStart(4, '0')}.jpg`);
            await page.screenshot({ path: frameFile, type: 'jpeg', quality: 92 });
          }

          await page.evaluate(() => window.__setMotionTime && window.__setMotionTime(10));
          const settledFile = path.join(scTmpDir, 'settled.png');
          await page.screenshot({ path: settledFile, type: 'png' });

          const holdDur = +(clipDur - motionDur).toFixed(3);
          if (holdDur > 0.08) {
            const holdFrames = Math.max(2, Math.round(holdDur * fps));
            const holdFilter = sc.newsInsert?.url && sc.newsInsert?.kenBurns
              ? `[1:v]zoompan=z='min(zoom+0.0005,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${holdFrames}:s=1920x1080:fps=${fps},setpts=PTS-STARTPTS[hold]`
              : `[1:v]fps=${fps},setpts=PTS-STARTPTS[hold]`;

            execFileSync(ffmpeg, [
              '-y', '-v', 'error',
              '-framerate', String(fps), '-i', path.join(scTmpDir, 'f_%04d.jpg'),
              '-loop', '1', '-t', String(holdDur), '-framerate', String(fps), '-i', settledFile,
              '-filter_complex', `[0:v]fps=${fps},setpts=PTS-STARTPTS[intro];${holdFilter};[intro][hold]concat=n=2:v=1:a=0,format=yuv420p[out]`,
              '-map', '[out]',
              '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps),
              clipOut,
            ]);
          } else {
            execFileSync(ffmpeg, [
              '-y', '-v', 'error',
              '-framerate', String(fps), '-i', path.join(scTmpDir, 'f_%04d.jpg'),
              '-vf', `fps=${fps},format=yuv420p`,
              '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps),
              clipOut,
            ]);
          }
        } else {
          await page.evaluate(() => window.__setMotionTime && window.__setMotionTime(10));
          const stillFile = path.join(scTmpDir, 'still.png');
          await page.screenshot({ path: stillFile, type: 'png' });
          const framesCount = Math.max(2, Math.round(clipDur * fps));
          const vf = sc.newsInsert?.url && sc.newsInsert?.kenBurns
            ? `zoompan=z='min(zoom+0.0006,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${framesCount}:s=1920x1080:fps=${fps},format=yuv420p`
            : `fps=${fps},format=yuv420p`;
          execFileSync(ffmpeg, [
            '-y', '-v', 'error',
            '-loop', '1', '-t', String(clipDur), '-framerate', String(fps),
            '-i', stillFile,
            '-vf', vf,
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps),
            clipOut,
          ]);
        }

        sceneClips.push({ clipOut, duration: baseDur, transition: sc.transition || 'fade' });
      }
    } finally {
      await browser.close();
    }

    updateStatus(72, 'กำลังรวมซีนและใส่ Transition...');
    const bodyRawOut = path.join(workDir, 'body_raw.mp4');
    if (sceneClips.length === 1) {
      fs.copyFileSync(sceneClips[0].clipOut, bodyRawOut);
    } else {
      const ffArgs = ['-y', '-v', 'error'];
      const filters = [];
      for (let i = 0; i < sceneClips.length; i++) {
        ffArgs.push('-i', sceneClips[i].clipOut);
        filters.push(`[${i}:v]fps=${fps},settb=1/${fps},setpts=PTS-STARTPTS,format=yuv420p[v${i}]`);
      }
      let prev = 'v0';
      let offset = 0;
      for (let i = 1; i < sceneClips.length; i++) {
        offset = +(offset + sceneClips[i - 1].duration).toFixed(3);
        const outLbl = i === sceneClips.length - 1 ? 'vbody' : `vx${i}`;
        const ALLOWED_XFADES = new Set(['fade', 'smoothleft', 'smoothright', 'wipeleft', 'wiperight', 'slideleft', 'slideright', 'circleopen', 'fadewhite', 'diagtl']);
        const tr = ALLOWED_XFADES.has(sceneClips[i].transition) ? sceneClips[i].transition : 'fade';
        filters.push(`[${prev}][v${i}]xfade=transition=${tr}:duration=${T}:offset=${offset}[${outLbl}]`);
        prev = outLbl;
      }
      ffArgs.push(
        '-filter_complex', filters.join(';'),
        '-map', '[vbody]',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps),
        bodyRawOut
      );
      execFileSync(ffmpeg, ffArgs);
    }

    // Optional Talking Head base video override
    let activeBodyVideo = bodyRawOut;
    if (episode.talkingHead?.url) {
      const thPath = path.join(epDir, 'videos', path.basename(episode.talkingHead.url));
      if (fs.existsSync(thPath)) {
        updateStatus(75, 'กำลังเตรียมวิดีโอคนพูดหน้ากล้อง (Talking Head)...');
        const thNormOut = path.join(workDir, 'body_talking_head.mp4');
        const totalDur = Math.max(1, Number(episode.duration || 30));
        execFileSync(ffmpeg, [
          '-y', '-v', 'error',
          '-i', thPath,
          '-t', String(totalDur),
          '-vf', `scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=${fps},format=yuv420p`,
          '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps),
          thNormOut,
        ]);
        activeBodyVideo = thNormOut;
      }
    }

    // Composite separate Motion Overlay Layers with Position, Scale, Timing & Blend Modes
    const motionOverlays = Array.isArray(episode.motionOverlays) ? episode.motionOverlays : [];
    const ALLOWED_FF_BLENDS = new Set(['screen', 'multiply', 'overlay', 'lighten', 'addition']);
    if (motionOverlays.length > 0) {
      updateStatus(78, `กำลังซ้อน Motion Overlay Layers (${motionOverlays.length} เลเยอร์)...`);
      for (let oi = 0; oi < motionOverlays.length; oi++) {
        const ov = motionOverlays[oi];
        if (!ov?.url) continue;
        const ovPath = path.join(epDir, 'videos', path.basename(ov.url));
        if (!fs.existsSync(ovPath)) continue;
        const st = Math.max(0, Number(ov.startSec || 0));
        const dur = Math.max(0.5, Number(ov.durationSec || 5));
        const en = +(st + dur).toFixed(3);
        const sc = Math.max(0.2, Math.min(2.5, Number(ov.scale || 1)));
        const ow = Math.max(64, Math.round(1920 * sc));
        const oh = Math.max(36, Math.round(1080 * sc));
        const ox = Math.round((1920 - ow) / 2 + Number(ov.x || 0));
        const oy = Math.round((1080 - oh) / 2 + Number(ov.y || 0));
        const op = Math.max(0.05, Math.min(1, Number(ov.opacity ?? 1)));
        const mode = String(ov.blendMode || 'normal');
        const nextOut = path.join(workDir, `body_ov_${oi}.mp4`);

        let fc = '';
        if (ALLOWED_FF_BLENDS.has(mode)) {
          fc = `[0:v]format=rgba[bg];`
            + `[1:v]scale=${ow}:${oh},format=rgba,setpts=PTS-STARTPTS+${st}/TB[ov];`
            + `color=c=black:s=1920x1080:r=${fps}[blk];`
            + `[blk][ov]overlay=x=${ox}:y=${oy}:enable='between(t,${st},${en})':eof_action=pass,format=rgba[ov_full];`
            + `[bg][ov_full]blend=all_mode=${mode}:all_opacity=${op}:enable='between(t,${st},${en})',format=yuv420p[out]`;
        } else {
          fc = `[0:v]format=rgba[bg];`
            + `[1:v]scale=${ow}:${oh},format=rgba,colorchannelmixer=aa=${op},setpts=PTS-STARTPTS+${st}/TB[ov];`
            + `[bg][ov]overlay=x=${ox}:y=${oy}:enable='between(t,${st},${en})':eof_action=pass,format=yuv420p[out]`;
        }

        execFileSync(ffmpeg, [
          '-y', '-v', 'error',
          '-i', activeBodyVideo,
          '-i', ovPath,
          '-filter_complex', fc,
          '-map', '[out]',
          '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps),
          nextOut,
        ]);
        activeBodyVideo = nextOut;
      }
    }

    // Optional Subtitle burn-in via ASS (PlayResX=1920 PlayResY=1080)
    let bodyFinalOut = activeBodyVideo;
    if (episode.subtitlesEnabled && Array.isArray(episode.subtitles) && episode.subtitles.length > 0) {
      updateStatus(82, 'กำลังฝังซับไตเติลภาษาไทย...');
      const firstStart = Number(scenes[0]?.start || 0);
      const assText = buildAssContent(episode.subtitles, firstStart);
      fs.writeFileSync(path.join(workDir, 'subs.ass'), assText, 'utf8');
      const bodySubOut = path.join(workDir, 'body_sub.mp4');
      execFileSync(ffmpeg, [
        '-y', '-v', 'error',
        '-i', path.basename(activeBodyVideo),
        '-vf', 'ass=subs.ass',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p',
        'body_sub.mp4',
      ], { cwd: workDir });
      bodyFinalOut = bodySubOut;
    }

    // Optional Show Intro & Outro
    updateStatus(90, 'กำลังประกอบ Intro / Outro และรวมเสียงพากย์ต้นฉบับ...');
    const concatFiles = [];
    const introAbs = tpl?.introPath ? path.join(process.cwd(), tpl.introPath) : null;
    const outroAbs = tpl?.outroPath ? path.join(process.cwd(), tpl.outroPath) : null;

    if (episode.useShowIntroOutro && introAbs && fs.existsSync(introAbs) && Number(scenes[0]?.start || 0) >= 10) {
      concatFiles.push(introAbs.replace(/\\/g, '/'));
    }
    concatFiles.push(bodyFinalOut.replace(/\\/g, '/'));
    if (episode.useShowIntroOutro && outroAbs && fs.existsSync(outroAbs)) {
      concatFiles.push(outroAbs.replace(/\\/g, '/'));
    }

    const joinedVideo = path.join(workDir, 'joined_video.mp4');
    if (concatFiles.length === 1) {
      fs.copyFileSync(bodyFinalOut, joinedVideo);
    } else {
      const concatListPath = path.join(workDir, 'final_concat.txt');
      fs.writeFileSync(concatListPath, concatFiles.map(f => `file '${f}'`).join('\n'), 'utf8');
      execFileSync(ffmpeg, [
        '-y', '-v', 'error',
        '-f', 'concat', '-safe', '0', '-i', concatListPath,
        '-c', 'copy',
        joinedVideo,
      ]);
    }

    // Mux original audio if available
    const finalMp4 = path.join(epDir, 'output.mp4');
    const audioPath = episode.audioFileName ? path.join(epDir, episode.audioFileName) : null;
    if (audioPath && fs.existsSync(audioPath)) {
      execFileSync(ffmpeg, [
        '-y', '-v', 'error',
        '-i', joinedVideo,
        '-i', audioPath,
        '-map', '0:v:0', '-map', '1:a:0',
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
        '-movflags', '+faststart',
        '-shortest',
        finalMp4,
      ]);
    } else {
      fs.copyFileSync(joinedVideo, finalMp4);
    }

    fs.rmSync(workDir, { recursive: true, force: true });
    updateStatus(100, 'เรนเดอร์ไฟล์ 1080p สำเร็จพร้อมดาวน์โหลด', 'done', { outputFile: 'output.mp4' });
    return finalMp4;
  } catch (err) {
    updateStatus(0, `เกิดข้อผิดพลาด: ${err.message}`, 'error', { error: err.message });
    throw err;
  }
}
