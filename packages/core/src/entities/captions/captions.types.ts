import type { SafeAreaInsets, SafeAreaName } from "../../canvas-captions/safe-area";
/**
 * Size of a fully emphasized word at `expressiveness: 1`, relative to the
 * preset's font size.
 *
 * @public
 */
export const EMPHASIS_MAX_SCALE = 1.4;

/**
 * Full styling + animation configuration for a single captions track.
 *
 * @public
 */
export interface CaptionsSettings {
  /** Look of the text: font, colors and the preset's name. */
  style: {
    /** Preset name, e.g. "Karaoke". `getPreset` looks presets up by it. */
    name: string;
    /** Font and text outline. Sizes are px on a `REFERENCE_HEIGHT` (480 px) tall frame. */
    font: {
      /** Google Fonts family, e.g. "Rubik". Load it before drawing (`preloadGoogleFont`). */
      fontFamily: string;
      /** Font size in px on a 480 px tall frame; scaled with the frame (`frameScale`). */
      fontSize: number;
      /** Weight name, mapped to the font's 100–900 weights. */
      fontWeight: "thin" | "light" | "regular" | "medium" | "bold" | "black";
      /** Color of words that are not the active word, e.g. "#FFFFFFFF". */
      fontColor: string;
      /** Draw words in uppercase. The caption data keeps its case. */
      fontCapitalize: boolean;
      /** Italic style. */
      italic: boolean;
      /** Underline every word. Not the `"underline"` animation, which underlines the active word. */
      underline: boolean;
      /** Outline color. */
      fontStrokeColor: string;
      /** Outline width in tenths of a px on a 480 px tall frame (60 is a 6 px stroke). 0: none. */
      fontStrokeWidth: number;
      /** Drop shadow under the text. Unset: none. */
      shadow?: {
        /** Shadow color. */
        fontShadowColor: string;
        /** Blur radius in px on a 480 px tall frame. */
        fontShadowBlur: number;
        /** Horizontal offset in px on a 480 px tall frame. */
        fontShadowOffsetX: number;
        /** Vertical offset in px on a 480 px tall frame. */
        fontShadowOffsetY: number;
      };
    };
    /** URL of a still that shows the preset, for preset pickers. Not read by the renderer. */
    verticalCoverImg?: string;
    /**
     * Color of the active (spoken) word. A per-word `Caption.highlightColor`
     * overrides it.
     */
    highlightColor?: string;
    /**
     * Color of strongly emphasized words (emphasis × expressiveness ≥ 0.5)
     * while they are not the active word. Unset: emphasis changes size only.
     */
    emphasisColor?: string;
    /**
     * Color of boxes and plates behind words, in the styles that draw them
     * (Focus Box, Pill, Sticker Tape, Auto Contrast, …).
     */
    backgroundColor: string;
  };
  /**
   * How strongly the style reacts to word emphasis, 0–1. 0 (the default) is
   * the look without emphasis; at 1 a fully emphasized word is drawn
   * {@link EMPHASIS_MAX_SCALE} times larger. Words without `emphasis` never
   * change.
   */
  expressiveness?: number;
  /**
   * Size of a fully emphasized word at `expressiveness: 1`, relative to the
   * preset's font size. Defaults to {@link EMPHASIS_MAX_SCALE} (1.4).
   */
  emphasisMaxScale?: number;
  /**
   * Emphasis for words whose data has none (`Caption.emphasis` unset):
   * `true` marks numbers, amounts and the built-in `KEYWORDS`; an
   * array of words replaces the keywords (numbers still count). See
   * `keywordEmphasis`. Unset or `false`: only the data's emphasis is used.
   */
  autoEmphasis?: boolean | string[];
  /** Most lines on one screen. A screen also ends at a sentence, a speaker change or a pause. */
  linesPerPage: number;
  /** Gap between lines in px on a 480 px tall frame. Default 4. */
  lineSpacing?: number | null;
  /**
   * Where the captions sit: near the `"top"`, in the `"middle"`, or near the
   * `"bottom"` of the frame (or of the safe area, if set). `"auto"` places
   * them like `"bottom"`.
   */
  position: "auto" | "top" | "middle" | "bottom";
  /**
   * Moves the captions from their `position`, in px on a 480 px tall frame:
   * down from the top, up from the bottom, down from the middle. Default 0.
   */
  positionTopOffset?: number;
  /**
   * Keeps captions clear of a platform's interface: `"tiktok"`, `"reels"`,
   * `"shorts"`, `"none"`, or insets as fractions of the frame, e.g.
   * `{ top: 0.1, bottom: 0.3, left: 0.05, right: 0.15 }`. `position` then
   * places captions inside that area and lines wrap to its width. Unset, the
   * renderer keeps its fixed margin above the bottom of portrait video. See
   * {@link SAFE_AREAS} for the values and their sources.
   */
  safeArea?: SafeAreaName | SafeAreaInsets;
  /**
   * Effect name: a built-in one, or one added with `registerEffect`.
   */
  animation: BuiltInAnimation | (string & {});
  /**
   * Look per speaker, by `Caption.speaker` (0 is the first speaker). Each
   * speaker's `color` replaces the highlight color for their words in every
   * preset; Speaker Tags also shows their `label`. A word's own
   * `highlightColor` still wins.
   */
  speakers?: SpeakerStyle[];
  /**
   * Parameters for the effect, e.g. `{ bounceScale: 0.2 }` or
   * `{ underlineWidth: 6 }`. Each effect documents its keys and defaults;
   * unknown keys are ignored.
   */
  animationOptions?: Record<string, unknown>;
}

/**
 * How one speaker looks: see {@link CaptionsSettings.speakers}.
 *
 * @public
 */
export interface SpeakerStyle {
  /** Highlight color for this speaker's words. */
  color?: string;
  /** Name shown by Speaker Tags, e.g. "Scott". */
  label?: string;
}

/**
 * The effects built into captions.js.
 *
 * @public
 */
export type BuiltInAnimation =
  | "none"
  | "bounce"
  | "underline"
  | "box"
  | "pop"
  | "scale"
  | "slide-left"
  | "slide-up"
  | "slide-down"
  | "box-word"
  | "spring"
  | "highlight-sweep"
  | "neon"
  | "extrude"
  | "karaoke-fill"
  | "gradient-wave"
  | "pill"
  | "chroma-glitch"
  | "typewriter"
  | "sticker-tape"
  | "slam"
  | "speaker-tags"
  | "keyword-blowup"
  | "blur-focus"
  | "emoji-beat"
  | "impact-shake"
  | "arc"
  | "auto-contrast";

/**
 * One timed word: what the overlay and the renderer draw. `toCaptions` makes
 * these from any supported transcript.
 *
 * @public
 */
export interface Caption {
  /** The word as drawn, punctuation included. */
  word: string;
  /** When the word starts, in seconds from the start of the video. */
  startTime: number;
  /** When the word ends, in seconds. */
  endTime: number;
  /** Color of this word while it is spoken; wins over the preset's and the speaker's color. */
  highlightColor?: string;
  /** Start of the sentence the word is in, in seconds. Screens end at sentence ends. */
  sentenceStartTime?: number;
  /** End of the sentence the word is in, in seconds. */
  sentenceEndTime?: number;
  /** Start of the paragraph the word is in, in seconds. */
  paragraphStartTime?: number;
  /** End of the paragraph the word is in, in seconds. */
  paragraphEndTime?: number;
  /** Who says the word: 0 is the first speaker. Indexes {@link CaptionsSettings.speakers}. */
  speaker?: number;
  /**
   * How strongly to stress the word, 0–1. Drawn larger as the preset's
   * `expressiveness` allows. Set it in the data, with `*word*` markup, or
   * from an annotations file (`applyAnnotations`).
   */
  emphasis?: number;
  /**
   * Emoji drawn with the word by styles that show emoji (Emoji Beat), e.g.
   * "🔥". Set it in the data or from an annotations file; Emoji Beat can also
   * pick one from the word (see `emojiFor`).
   */
  emoji?: string;
  /**
   * How loud the word was spoken, 0–1, relative to the rest of the clip.
   * Impact Shake shakes louder words harder. `measureLoudness` fills it from
   * the audio; the server does that on its own when the style needs it.
   */
  loudness?: number;
}
