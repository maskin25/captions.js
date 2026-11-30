/** Collection of Google Fonts that captions.js knows how to load on demand. */
export { googleFontsList } from "./fonts/googleFonts.config";
export {
  preloadGoogleFont,
  type LoadGoogleFontOptions,
} from "./fonts/googleFonts.helpers";

/** Predefined caption appearance presets and their strong typings. */
export {
  type StylePreset,
  stylePresets,
  type StylePresetName,
  getPreset,
  presetNames,
} from "./stylePresets/stylePresets.config";
export {
  customizePreset,
  type PresetCustomization,
} from "./stylePresets/customize";

/** Platform safe areas: where TikTok, Reels and Shorts cover the video. */
export {
  SAFE_AREAS,
  resolveSafeArea,
  type SafeAreaInsets,
  type SafeAreaName,
} from "./canvas-captions/safe-area";


/** Frame height presets are written for, and the scale for other sizes. */
export { REFERENCE_HEIGHT, frameScale } from "./canvas-captions/reference";

/** Strong typing for caption entries (word timing, styling etc). */
export type { Caption } from "./entities/captions/captions.types";

import { captionsjs } from "./captions/Captions";

/** Public captions engine along with the convenience factory + typings. */
export {
  Captions,
  captionsjs,
  type CaptionsOptions,
  type CaptionsInstance,
} from "./captions/Captions";

export {
  renderFrame,
  renderStylePreset,
  type RenderFrameOptions,
} from "./canvas-captions";

/** Effects: one module per animation; add your own with registerEffect. */
export {
  attack,
  DECORATION,
  getEffect,
  numberOption,
  registerEffect,
  effectFonts,
  effectNeeds,
  EMOJI_FONT,
  type Effect,
  type EffectContext,
  type EffectInput,
  type EffectWord,
  type WordState,
} from "./canvas-captions/effects";
export { getHighlightColor } from "./canvas-captions/utils";
export { KEYWORDS, keywordEmphasis } from "./canvas-captions/keywords";
export { EMOJI_KEYWORDS, emojiFor } from "./canvas-captions/emoji";
export { measureLoudness } from "./canvas-captions/loudness";
export {
  createBackdropSampler,
  type BackdropFrame,
  type BackdropRect,
  type BackdropSampler,
  type BackdropStats,
} from "./canvas-captions/backdrop";

export {
  toCaptions,
  getParagraphs,
  type CaptionsInput,
} from "./captions-adapters";

export type {
  BuiltInAnimation,
  CaptionsSettings,
  SpeakerStyle,
} from "./entities/captions/captions.types";

/** Normalized caption track, its input adapters and validation. */
export type {
  CaptionTrack,
  TrackWord,
  TrackSegment,
  TrackSpeaker,
  TrackEvent,
  TrackMeta,
  TrackSource,
  EmphasisSource,
} from "./track/track.types";
export {
  toTrack,
  detectFormat,
  fromAssemblyAI,
  fromCaptions,
  fromDeepgram,
  fromElevenLabs,
  fromSrt,
  fromVtt,
  fromWhisper,
  fromWhisperCpp,
  fromWords,
  type AssemblyAITranscript,
  type ElevenLabsTranscript,
  type WhisperVerboseJson,
  type WhisperCppJson,
} from "./track/adapters";
export {
  trackToCaptions,
  speakersFromTrack,
  validate,
  type TrackIssue,
  type TrackValidation,
} from "./track/track.helpers";
/** Emphasis annotations (e.g. written by an LLM): prompt, parse, apply. */
export {
  ANNOTATIONS_SCHEMA,
  annotationPrompt,
  applyAnnotations,
  parseAnnotations,
  type AnnotationIssue,
  type AnnotationResult,
  type CaptionAnnotations,
  type EmphasisAnnotation,
} from "./track/annotations";
export { EMPHASIS_MAX_SCALE } from "./entities/captions/captions.types";
export type { DeepgramResponse } from "./captions-adapters/deepgram";

/** Default export is the `captionsjs()` factory for ergonomic imports. */
export default captionsjs;
