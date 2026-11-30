import { getHighlightColor } from "../utils";
import { emphasisStrength } from "../layout";
import { inkWidth } from "./measure";
import { numberOption, type Effect } from "./types";

/** Smooth noise in [-1, 1] for a time and a seed: a few sines, no state. */
const wobble = (t: number, seed: number) =>
  (Math.sin(t * 61 + seed * 7.1) * 0.5 +
    Math.sin(t * 97 + seed * 3.7) * 0.3 +
    Math.sin(t * 149 + seed * 1.3) * 0.2);

/**
 * Impact Shake: the spoken word punches in and shakes, harder the louder it
 * was said. Loudness comes from `Caption.loudness` (0–1); the server
 * measures it from the audio, `measureLoudness` does it in the browser.
 * Without it every word counts as `shakeDefault`. Emphasized words
 * (emphasis × expressiveness) shake as if spoken at full voice. The shake is
 * strongest at the word's start and settles while it is spoken; past words
 * stay still.
 *
 * Colors: words are `fontColor`, the spoken word `highlightColor` (or the
 * word's own or its speaker's color).
 *
 * Options: `shakeAmount` (largest offset in em, 0.09), `shakeTilt` (largest
 * tilt in degrees, 6), `shakePunch` (extra scale at the hit, 0.22),
 * `shakeDecay` (seconds for the shake to fall to a third, 0.22),
 * `shakeHold` (share of the shake left while the word is still spoken,
 * 0.25), `shakeDefault` (loudness for words without one, 0.6),
 * `shakeShadow` (text shadow strength 0–1, 0.6).
 */
export const impactShake: Effect = {
  needs: ["loudness"],
  apply({ words, active, options, settings }) {
    const amount = numberOption(options, "shakeAmount", 0.09);
    const tilt = numberOption(options, "shakeTilt", 6);
    const punch = numberOption(options, "shakePunch", 0.22);
    const decay = Math.max(0.01, numberOption(options, "shakeDecay", 0.22));
    const hold = numberOption(options, "shakeHold", 0.25);
    const fallback = numberOption(options, "shakeDefault", 0.6);
    const shadow = numberOption(options, "shakeShadow", 0.6);
    const ink = settings.style.font.fontColor;

    for (const word of words) {
      const { text, caption } = word;
      const size = text.fontSize();
      if (shadow > 0) {
        text.shadowColor("#000000");
        text.shadowOpacity(Math.min(1, shadow));
        text.shadowBlur(size * 0.16);
        text.shadowOffset({ x: 0, y: size * 0.05 });
      }
      if (word.index !== active?.index) {
        text.fill(ink);
        continue;
      }
      text.fill(caption.highlightColor || getHighlightColor(settings));

      const voice = Math.min(
        1,
        Math.max(caption.loudness ?? fallback, emphasisStrength(caption, settings)),
      );
      // loud words shake much harder than quiet ones
      const force = voice * voice;
      const envelope = hold + (1 - hold) * Math.exp(-word.elapsed / decay);
      const strength = force * envelope;
      const t = word.elapsed;
      const width = inkWidth(text);
      const height = text.height();
      text.offsetX(width / 2);
      text.offsetY(height / 2);
      text.x(text.x() + width / 2 + wobble(t, word.index) * amount * size * strength);
      text.y(text.y() + height / 2 + wobble(t, word.index + 31) * amount * size * strength);
      text.rotation(wobble(t, word.index + 57) * tilt * strength);
      const scale = 1 + punch * force * Math.exp(-word.elapsed / (decay * 0.8));
      text.scale({ x: scale, y: scale });
      // the shaking word draws over its neighbours, which make room for it
      text.parent?.moveToTop();
      text.moveToTop();
      const grow = ((scale - 1) * width) / 2;
      for (const other of words) {
        if (other.line !== word.line || other.index === word.index) continue;
        other.text.x(other.text.x() + (other.index < word.index ? -grow : grow));
      }
    }
  },
};
