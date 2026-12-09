/**
 * A small grayscale picture of one video frame, for styles that adapt to the
 * footage (Auto Contrast). `data[y * width + x]` is the luma of a pixel,
 * 0–255. A width of 48–96 px is plenty.
 *
 * Experimental: may change in a 2.x minor release.
 *
 * @beta
 */
export interface BackdropFrame {
  /** Media time of the frame in seconds. */
  time: number;
  /** Width in pixels. */
  width: number;
  /** Height in pixels. */
  height: number;
  /** Luma, one byte per pixel, row by row: `width * height` bytes. */
  data: Uint8Array | Uint8ClampedArray;
}

/**
 * How the footage under a part of the frame looks.
 *
 * Experimental: may change in a 2.x minor release.
 *
 * @beta
 */
export interface BackdropStats {
  /** Mean brightness, 0 (black) to 1 (white). */
  luma: number;
  /** How busy it is: the spread of brightness, 0 (flat) to about 1. */
  spread: number;
}

/**
 * A part of the frame, as fractions of its width and height.
 *
 * Experimental: may change in a 2.x minor release.
 *
 * @beta
 */
export interface BackdropRect {
  /** Left edge, 0–1 of the frame width. */
  x: number;
  /** Top edge, 0–1 of the frame height. */
  y: number;
  /** Width, 0–1 of the frame width. */
  width: number;
  /** Height, 0–1 of the frame height. */
  height: number;
}

/**
 * Answers what the footage looks like under `rect` between `from` and `to`
 * (seconds), or `undefined` when it has no frames for that. Pass one to
 * `renderFrame` as `backdrop`.
 *
 * Experimental: may change in a 2.x minor release.
 *
 * @beta
 */
export type BackdropSampler = (
  rect: BackdropRect,
  from: number,
  to: number,
) => BackdropStats | undefined;

const statsOf = (frame: BackdropFrame, rect: BackdropRect) => {
  const { width, height, data } = frame;
  const x0 = Math.max(0, Math.floor(rect.x * width));
  const y0 = Math.max(0, Math.floor(rect.y * height));
  const x1 = Math.min(width, Math.ceil((rect.x + rect.width) * width));
  const y1 = Math.min(height, Math.ceil((rect.y + rect.height) * height));
  let sum = 0;
  let squares = 0;
  let count = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const v = data[y * width + x] / 255;
      sum += v;
      squares += v * v;
      count++;
    }
  }
  if (!count) return undefined;
  const mean = sum / count;
  const variance = Math.max(0, squares / count - mean * mean);
  return { luma: mean, spread: Math.min(1, Math.sqrt(variance) * 2) };
};

/**
 * Makes a {@link BackdropSampler} from video thumbnails in time order. It
 * averages every frame between `from` and `to`, so a screen of captions gets
 * one steady answer instead of flickering with the footage; with no frame in
 * that range it uses the nearest one.
 *
 * The array is read on every call, not copied: a live preview may keep
 * pushing frames into it.
 *
 * Experimental: may change in a 2.x minor release.
 *
 * @beta
 */
export const createBackdropSampler =
  (frames: BackdropFrame[]): BackdropSampler =>
  (rect, from, to) => {
    if (!frames.length) return undefined;
    let luma = 0;
    let spread = 0;
    let count = 0;
    for (const frame of frames) {
      if (frame.time < from || frame.time > to) continue;
      const stats = statsOf(frame, rect);
      if (!stats) continue;
      luma += stats.luma;
      spread += stats.spread;
      count++;
    }
    if (count) return { luma: luma / count, spread: spread / count };
    const middle = (from + to) / 2;
    let nearest = frames[0];
    for (const frame of frames) {
      if (Math.abs(frame.time - middle) < Math.abs(nearest.time - middle)) nearest = frame;
    }
    return statsOf(nearest, rect);
  };
