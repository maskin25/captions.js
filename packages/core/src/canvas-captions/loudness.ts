import type { Caption } from "../entities/captions/captions.types";

/** Range in dB below the loud end of the clip that maps to loudness 1 → 0. */
const RANGE_DB = 24;

/**
 * Fills `Caption.loudness` (0–1) from the audio: the RMS level of each word's
 * time span, relative to the loud words of the same clip (the 90th
 * percentile counts as 1, 24 dB below it as 0). Words that already have a
 * `loudness` keep it. Returns new captions.
 *
 * `samples` is mono PCM in −1…1 at `sampleRate`, e.g. from
 * `AudioBuffer.getChannelData(0)` in the browser. The server does this on its
 * own for styles that use loudness (Impact Shake).
 *
 * @public
 */
export const measureLoudness = (
  samples: Float32Array,
  sampleRate: number,
  captions: Caption[],
): Caption[] => {
  const levels = captions.map((caption) => {
    const start = Math.max(0, Math.floor(caption.startTime * sampleRate));
    const end = Math.min(samples.length, Math.ceil(caption.endTime * sampleRate));
    if (end <= start) return undefined;
    let squares = 0;
    for (let i = start; i < end; i++) squares += samples[i] * samples[i];
    const rms = Math.sqrt(squares / (end - start));
    return rms > 0 ? 20 * Math.log10(rms) : undefined;
  });
  const known = levels.filter((db): db is number => db !== undefined).sort((a, b) => a - b);
  if (!known.length) return captions.map((caption) => ({ ...caption }));
  const loud = known[Math.min(known.length - 1, Math.floor(known.length * 0.9))];
  return captions.map((caption, i) => {
    if (caption.loudness !== undefined) return { ...caption };
    const db = levels[i];
    if (db === undefined) return { ...caption, loudness: 0 };
    const value = 1 - (loud - db) / RANGE_DB;
    return { ...caption, loudness: Math.round(Math.min(1, Math.max(0, value)) * 1000) / 1000 };
  });
};
