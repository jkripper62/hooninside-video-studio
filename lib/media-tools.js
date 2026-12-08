import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function findInWinGet(exeName) {
  const localAppData = process.env.LOCALAPPDATA || '';
  if (!localAppData) return null;
  const pkgs = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');
  if (!fs.existsSync(pkgs)) return null;
  const dirs = fs.readdirSync(pkgs).filter(d => d.toLowerCase().includes('ffmpeg'));
  for (const d of dirs) {
    const base = path.join(pkgs, d);
    const subDirs = fs.readdirSync(base, { withFileTypes: true });
    for (const entry of subDirs) {
      if (entry.isDirectory()) {
        const candidate = path.join(base, entry.name, 'bin', exeName);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
    const direct = path.join(base, 'bin', exeName);
    if (fs.existsSync(direct)) return direct;
  }
  return null;
}

function findExe(names, extraPaths = []) {
  for (const p of extraPaths) {
    if (p && fs.existsSync(p)) return p;
  }
  try {
    const cmd = process.platform === 'win32' ? 'where.exe' : 'which';
    for (const n of names) {
      const out = execFileSync(cmd, [n], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      const first = out.split(/\r?\n/)[0]?.trim();
      if (first && fs.existsSync(first)) return first;
    }
  } catch {
    // ignore
  }
  return null;
}

export function getToolPaths() {
  const ffmpeg = findExe(['ffmpeg', 'ffmpeg.exe'], [
    findInWinGet('ffmpeg.exe'),
    'C:/ffmpeg/bin/ffmpeg.exe',
  ]);
  const ffprobe = findExe(['ffprobe', 'ffprobe.exe'], [
    findInWinGet('ffprobe.exe'),
    'C:/ffmpeg/bin/ffprobe.exe',
  ]);
  const browser = findExe(
    process.platform === 'win32' ? [] : ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable'],
    [
      process.env.CHROME_PATH,
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/usr/bin/google-chrome',
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    ]
  );
  return { ffmpeg, ffprobe, browser };
}

export function probeAudio(filePath) {
  const { ffprobe } = getToolPaths();
  if (!ffprobe) throw new Error('FFprobe not found on this machine');
  const raw = execFileSync(ffprobe, [
    '-v', 'error',
    '-show_entries', 'format=duration,size',
    '-show_entries', 'stream=codec_type,codec_name,sample_rate,channels',
    '-of', 'json',
    filePath,
  ], { encoding: 'utf8' });
  const parsed = JSON.parse(raw);
  const duration = Number(parsed.format?.duration || 0);
  const audioStream = (parsed.streams || []).find(s => s.codec_type === 'audio') || {};
  return {
    duration: Number.isFinite(duration) ? +duration.toFixed(2) : 0,
    sampleRate: Number(audioStream.sample_rate || 48000),
    channels: Number(audioStream.channels || 2),
    codec: audioStream.codec_name || 'unknown',
  };
}

export function probeVideo(filePath) {
  const { ffprobe } = getToolPaths();
  if (!ffprobe) throw new Error('FFprobe not found on this machine');
  const raw = execFileSync(ffprobe, [
    '-v', 'error',
    '-show_entries', 'format=duration,size,bit_rate',
    '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels',
    '-of', 'json',
    filePath,
  ], { encoding: 'utf8' });
  return JSON.parse(raw);
}

export function extractWaveformPeaks(filePath, bars = 160) {
  const { ffmpeg } = getToolPaths();
  if (!ffmpeg || !fs.existsSync(filePath)) {
    return Array.from({ length: bars }, () => 0.25);
  }
  try {
    // Downsample to 2000Hz mono 16-bit PCM in memory to compute fast accurate waveform peaks
    const pcm = execFileSync(ffmpeg, [
      '-v', 'error',
      '-i', filePath,
      '-ac', '1',
      '-ar', '2000',
      '-f', 's16le',
      'pipe:1',
    ], { maxBuffer: 24 * 1024 * 1024 });

    const totalSamples = Math.floor(pcm.length / 2);
    if (totalSamples === 0) return Array.from({ length: bars }, () => 0.2);

    const samplesPerBar = Math.max(1, Math.floor(totalSamples / bars));
    const peaks = [];
    let maxPeak = 1;
    for (let b = 0; b < bars; b++) {
      const start = b * samplesPerBar;
      const end = Math.min(totalSamples, start + samplesPerBar);
      let peak = 0;
      for (let i = start; i < end; i++) {
        const val = Math.abs(pcm.readInt16LE(i * 2));
        if (val > peak) peak = val;
      }
      if (peak > maxPeak) maxPeak = peak;
      peaks.push(peak);
    }
    return peaks.map(p => +Math.max(0.06, Math.min(1, p / maxPeak)).toFixed(3));
  } catch {
    return Array.from({ length: bars }, () => 0.25);
  }
}
