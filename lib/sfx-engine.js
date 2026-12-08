import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { getToolPaths } from './media-tools.js';

const ROOT = process.cwd();
const SFX_CACHE_DIR = path.join(ROOT, 'data', '_sfx_cache');

// Synthesize crisp, royalty-free broadcast SFX using FFmpeg lavfi filters (no external audio assets required)
const SFX_RECIPES = {
  whoosh: [
    '-f', 'lavfi', '-i', 'anoisesrc=d=0.45:c=pink:a=0.45',
    '-af', 'highpass=f=180,lowpass=f=2400,afade=t=in:st=0:d=0.14:curve=qsin,afade=t=out:st=0.18:d=0.27:curve=exp,volume=0.85',
  ],
  pop: [
    '-f', 'lavfi', '-i', "aevalsrc='sin(2*PI*(520-340*t/0.11)*t)*exp(-t*28)':d=0.12:s=48000",
    '-af', 'highpass=f=120,volume=0.75',
  ],
  slam: [
    '-f', 'lavfi', '-i', "aevalsrc='(sin(2*PI*(115-75*min(t/0.22,1))*t)*0.85 + sin(2*PI*55*t)*0.55)*exp(-t*7.5)':d=0.48:s=48000",
    '-af', 'lowpass=f=420,volume=0.95',
  ],
  ding: [
    '-f', 'lavfi', '-i', "aevalsrc='(sin(2*PI*1046.5*t)*0.55 + sin(2*PI*1567.98*t)*0.35 + sin(2*PI*2093*t)*0.15)*exp(-t*5.5)':d=0.65:s=48000",
    '-af', 'afade=t=in:st=0:d=0.008,volume=0.55',
  ],
  tick: [
    '-f', 'lavfi', '-i', "aevalsrc='sin(2*PI*1850*t)*exp(-t*95)':d=0.045:s=48000",
    '-af', 'highpass=f=600,volume=0.5',
  ],
  riser: [
    '-f', 'lavfi', '-i', "aevalsrc='sin(2*PI*(180+620*t*t)*t)*min(t/0.55,1)':d=0.65:s=48000",
    '-af', 'lowpass=f=2800,afade=t=out:st=0.52:d=0.13,volume=0.5',
  ],
};

export const SFX_NAMES = Object.keys(SFX_RECIPES);

export function ensureSfxPack() {
  const { ffmpeg } = getToolPaths();
  if (!ffmpeg) return {};
  fs.mkdirSync(SFX_CACHE_DIR, { recursive: true });
  const paths = {};
  for (const [name, args] of Object.entries(SFX_RECIPES)) {
    const outPath = path.join(SFX_CACHE_DIR, `${name}.wav`);
    if (!fs.existsSync(outPath)) {
      execFileSync(ffmpeg, [
        '-y', '-v', 'error',
        ...args,
        '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s16le',
        outPath,
      ]);
    }
    paths[name] = outPath;
  }
  return paths;
}

/**
 * Mixes timestamped SFX events [{ timeSec, sfx, gain }] into a single stereo 48kHz WAV track.
 * Returns outWavPath on success, or null if ffmpeg is unavailable or no valid events exist.
 */
export function mixSfxTrack({ events = [], totalDurationSec = 5, outWavPath, masterVolume = 0.85 }) {
  const { ffmpeg } = getToolPaths();
  if (!ffmpeg) return null;

  const sfxPaths = ensureSfxPack();
  const validEvents = (events || [])
    .filter(ev => ev && sfxPaths[ev.sfx] && Number.isFinite(Number(ev.timeSec)) && Number(ev.timeSec) >= 0 && Number(ev.timeSec) < totalDurationSec)
    .slice(0, 40);

  if (validEvents.length === 0) return null;

  fs.mkdirSync(path.dirname(outWavPath), { recursive: true });
  const args = [
    '-y', '-v', 'error',
    '-f', 'lavfi', '-t', String(Math.max(0.5, Number(totalDurationSec) || 5)), '-i', 'anullsrc=r=48000:cl=stereo',
  ];

  const filterParts = [];
  const mixInputs = ['[0:a]'];

  validEvents.forEach((ev, idx) => {
    const inputIdx = idx + 1;
    args.push('-i', sfxPaths[ev.sfx]);
    const delayMs = Math.max(0, Math.round(Number(ev.timeSec) * 1000));
    const gain = Math.max(0.1, Math.min(1.5, Number(ev.gain || 1.0) * masterVolume));
    filterParts.push(`[${inputIdx}:a]adelay=${delayMs}|${delayMs},volume=${gain.toFixed(2)}[s${idx}]`);
    mixInputs.push(`[s${idx}]`);
  });

  filterParts.push(`${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:normalize=0,alimiter=limit=0.92[out]`);

  args.push(
    '-filter_complex', filterParts.join(';'),
    '-map', '[out]',
    '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s16le',
    outWavPath
  );

  execFileSync(ffmpeg, args);
  return outWavPath;
}
