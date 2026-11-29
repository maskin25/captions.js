import { bounce } from "./bounce";
import { box, boxWord } from "./box";
import { pop, scaleIn, slideDown, slideLeft, slideUp } from "./screen";
import type { Effect } from "./types";
import { underline } from "./underline";
import { spring } from "./spring";
import { sweep } from "./sweep";
import { neon } from "./neon";
import { extrude } from "./extrude";
import { karaokeFill } from "./karaoke-fill";
import { gradientWave } from "./gradient-wave";
import { pill } from "./pill";
import { glitch } from "./glitch";
import { typewriter } from "./typewriter";
import { sticker } from "./sticker";
import { slam } from "./slam";
import { speakerTags } from "./speaker-tags";
import { blowup } from "./blowup";
import { blurFocus } from "./blur";
import { emojiBeat } from "./emoji-beat";
import { impactShake } from "./shake";
import { arc } from "./arc";
import { autoContrast } from "./auto-contrast";

export type { Effect, EffectContext, EffectInput, EffectWord, WordState } from "./types";
export { EMOJI_FONT } from "./emoji-beat";
export { attack, numberOption, DECORATION } from "./types";
export { boxWordMetrics } from "./box";
export { springAt } from "./spring";

const none: Effect = { apply() {} };

const registry = new Map<string, Effect>([
  ["none", none],
  ["bounce", bounce],
  ["underline", underline],
  ["box", box],
  ["box-word", boxWord],
  ["pop", pop],
  ["scale", scaleIn],
  ["slide-down", slideDown],
  ["slide-up", slideUp],
  ["slide-left", slideLeft],
  ["spring", spring],
  ["highlight-sweep", sweep],
  ["neon", neon],
  ["extrude", extrude],
  ["karaoke-fill", karaokeFill],
  ["gradient-wave", gradientWave],
  ["pill", pill],
  ["chroma-glitch", glitch],
  ["typewriter", typewriter],
  ["sticker-tape", sticker],
  ["slam", slam],
  ["speaker-tags", speakerTags],
  ["keyword-blowup", blowup],
  ["blur-focus", blurFocus],
  ["emoji-beat", emojiBeat],
  ["impact-shake", impactShake],
  ["arc", arc],
  ["auto-contrast", autoContrast],
]);

/**
 * Adds an effect under a name that `animation` can then use, or replaces
 * one. Built-in names: none, bounce, underline, box, box-word, pop, scale,
 * slide-down, slide-up, slide-left, spring, highlight-sweep, neon, extrude,
 * karaoke-fill, gradient-wave, pill, chroma-glitch, typewriter, sticker-tape,
 * slam, speaker-tags, keyword-blowup, blur-focus, emoji-beat, impact-shake,
 * arc, auto-contrast.
 *
 * @public
 */
export const registerEffect = (name: string, effect: Effect) => {
  if (!name || typeof effect?.apply !== "function") {
    throw new Error("captions.js: registerEffect needs a name and an object with apply()");
  }
  registry.set(name, effect);
};

/** The effect for an `animation` name; unknown names draw no animation. @public */
export const getEffect = (name: string): Effect => registry.get(name) ?? none;

/**
 * Font families a preset's effect draws with besides the preset's own
 * (for example the emoji font of Emoji Beat). The overlay and the server
 * load these with the preset font.
 *
 * @public
 */
export const effectFonts = (settings: {
  animation: string;
  animationOptions?: Record<string, unknown>;
}): string[] => getEffect(settings.animation).fonts?.(settings.animationOptions ?? {}) ?? [];

/** Whether a preset's effect reads an input (see `Effect.needs`). @public */
export const effectNeeds = (
  settings: { animation: string },
  input: import("./types").EffectInput,
): boolean => getEffect(settings.animation).needs?.includes(input) ?? false;
