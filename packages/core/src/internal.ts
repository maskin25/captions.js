/**
 * Helpers that `@captionsjs/server` and the captions.js tooling share with the
 * renderer. They are not part of the public API: anything here can change or
 * go away in any release, without a major version. Import from `captions.js`
 * instead; open an issue if you need something from here.
 *
 * @packageDocumentation
 */
export {
  DECORATION,
  EMOJI_FONT,
  effectFonts,
  effectNeeds,
  getEffect,
} from "./canvas-captions/effects";
export { getHighlightColor } from "./canvas-captions/utils";
export { detectFormat } from "./track/adapters";
export { speakersFromTrack } from "./track/track.helpers";
