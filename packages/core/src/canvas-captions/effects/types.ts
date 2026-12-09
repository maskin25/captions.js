import type Konva from "konva";
import type { Caption, CaptionsSettings } from "../../entities/captions/captions.types";
import type { BackdropSampler } from "../backdrop";

/** Where a word is relative to the current time. Experimental: may change in a 2.x minor release. @beta */
export type WordState = "past" | "active" | "future";

/** One word on the current screen, as an effect sees it. Experimental: may change in a 2.x minor release. @beta */
export interface EffectWord {
  /** The word's data: text, times, speaker, emphasis. */
  caption: Caption;
  /** The drawn text node. Effects may move, scale or recolor it. */
  text: Konva.Text;
  /** The same word without surrounding spaces, for measuring (box-word). */
  trimmed?: Konva.Text | null;
  /** Position on the screen, from 0. */
  index: number;
  /** Line on the screen, from 0. */
  line: number;
  /** Whether the word was spoken, is being spoken, or comes later. */
  state: WordState;
  /** 0–1 through the word's own time: 0 before it starts, 1 after it ends. */
  progress: number;
  /** Seconds since the word started; negative before it starts. */
  elapsed: number;
}

/** Everything an effect can see when it runs for one frame. Experimental: may change in a 2.x minor release. @beta */
export interface EffectContext {
  /** The preset's settings. */
  settings: CaptionsSettings;
  /** `settings.animationOptions`, or `{}`. Each effect documents its keys. */
  options: Record<string, unknown>;
  /** The screen: a group holding one group per line. */
  group: Konva.Group;
  /** Screen width before effects, in px. */
  width: number;
  /** Screen height before effects, in px. */
  height: number;
  /** Width of the whole frame (the layer), in px. */
  frameWidth: number;
  /** Height of the whole frame, in px. */
  frameHeight: number;
  /**
   * Width of the part of the frame captions may use: the frame, or the
   * `safeArea` inside it. Effects that size words to fit use this.
   */
  areaWidth: number;
  /** Line groups, top to bottom. */
  lines: Konva.Group[];
  /** Every word on the screen, in reading order. */
  words: EffectWord[];
  /** The word being spoken, if any (for box-word, the latest that started). */
  active?: EffectWord;
  /** 0–1 over the first 0.2 s of the screen, for screen entrances. */
  screenProgress: number;
  /** Current time in seconds. */
  time: number;
  /** When the screen's first word starts, in seconds. */
  screenStart: number;
  /** When the screen's last word ends, in seconds. */
  screenEnd: number;
  /**
   * What the footage under the captions looks like, when the renderer has
   * video frames (`renderFrame`'s `backdrop`). Effects that list
   * `"backdrop"` in `needs` use it.
   */
  backdrop?: BackdropSampler;
  /** Frame scale: font size in px divided by the preset's font size. */
  scale: number;
}

/**
 * An animation. `apply` runs once per frame after layout, on freshly built
 * nodes, so it never has to undo the previous frame.
 *
 * Experimental: may change in a 2.x minor release.
 *
 * @beta
 */
export interface Effect {
  /** Changes the screen's nodes for the current frame. */
  apply(context: EffectContext): void;
  /**
   * Extra space between words this effect needs, in em, for example for a
   * plate around every word. Layout adds it to the gap, so lines break with
   * room for it. Gets `animationOptions` (or `{}`).
   */
  wordGap?(options: Record<string, unknown>): number;
  /**
   * Puts an accent color where this effect keeps it, for `customizePreset`.
   * Returns new settings; never changes `settings`. Without it the accent
   * becomes `style.highlightColor`.
   */
  accent?(settings: CaptionsSettings, color: string): CaptionsSettings;
  /**
   * Font families the effect draws with besides the preset's, such as an
   * emoji font. The browser overlay and the server load them with the
   * preset's font.
   */
  fonts?(options: Record<string, unknown>): string[];
  /**
   * Inputs the effect reads beyond the words: `"loudness"` (each word's
   * `Caption.loudness`, which the server measures from the audio) and
   * `"backdrop"` (video frames under the captions, see `EffectContext.backdrop`).
   * Without them the effect still draws, with its defaults.
   */
  needs?: readonly EffectInput[];
}

/** An input an effect can ask for in `Effect.needs`. Experimental: may change in a 2.x minor release. @beta */
export type EffectInput = "loudness" | "backdrop";

/**
 * Konva name for nodes an effect adds only for looks (glow or depth copies of
 * a word, plates). Give extra `Text` nodes this name so code that reads the
 * words from a layer, such as tests and tools, can skip them.
 *
 * @internal
 */
export const DECORATION = "decoration";

/** Reads a number from `options`, or `fallback`. For custom effects. Experimental: may change in a 2.x minor release. @beta */
export const numberOption = (
  options: Record<string, unknown>,
  key: string,
  fallback: number,
) => {
  const value = options[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
};

const clamp01 = (value: number) =>
  Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 1;

/** 0–1 progress of a word's entry animation that lasts `durationSec`. For custom effects. Experimental: may change in a 2.x minor release. @beta */
export const attack = (word: EffectWord, durationSec: number) =>
  durationSec > 0 ? clamp01(word.elapsed / durationSec) : 1;
