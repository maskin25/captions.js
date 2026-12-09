import Konva from "konva";
import { getHighlightColor } from "../utils";
import { emojiFor } from "../emoji";
import { inkWidth, seeded } from "./measure";
import { springAt } from "./spring";
import { DECORATION, numberOption, type Effect } from "./types";

/** Font Emoji Beat draws emoji with, so they look the same everywhere. @internal */
export const EMOJI_FONT = "Noto Color Emoji";

/**
 * Emoji Beat: an emoji pops above a word as it is spoken and stays there
 * for the rest of the screen, drawn in the same canvas as the captions
 * with Noto Color Emoji, so preview and export match. The emoji comes from
 * the word's `Caption.emoji`, or, with `emojiAuto` on, from
 * {@link EMOJI_KEYWORDS} (see `emojiFor`). Words with an emoji take the
 * accent color once spoken; the spoken word is accented too.
 *
 * Emoji sit above the first line of the screen, over their word, so they
 * never cover another line.
 *
 * Colors: words are `fontColor`, the spoken word and words with an emoji
 * are `highlightColor` (or the word's own or its speaker's color).
 *
 * Options: `emojiSize` (size over the word's font size, 1.7),
 * `emojiAuto` (1 to pick emoji from the words, 0 for data only; 1),
 * `emojiTilt` (largest tilt in degrees, 12), `emojiBeat` (how much the
 * newest emoji pulses while its word is spoken, 0–1, 0.08),
 * `emojiShadow` (text shadow strength 0–1, 0.6).
 */
export const emojiBeat: Effect = {
  fonts: () => [EMOJI_FONT],
  apply({ words, active, options, settings }) {
    const sizeOver = numberOption(options, "emojiSize", 1.7);
    const auto = numberOption(options, "emojiAuto", 1) > 0;
    const tilt = numberOption(options, "emojiTilt", 12);
    const beat = numberOption(options, "emojiBeat", 0.08);
    const shadow = numberOption(options, "emojiShadow", 0.6);
    const ink = settings.style.font.fontColor;
    const accent = getHighlightColor(settings);

    for (const word of words) {
      const { text, caption } = word;
      const size = text.fontSize();
      if (shadow > 0) {
        text.shadowColor("#000000");
        text.shadowOpacity(Math.min(1, shadow));
        text.shadowBlur(size * 0.16);
        text.shadowOffset({ x: 0, y: size * 0.05 });
      }
      const emoji = caption.emoji || (auto ? emojiFor(caption.word) : undefined);
      const spoken = word.elapsed >= 0;
      text.fill(
        spoken && (emoji || word.index === active?.index)
          ? caption.highlightColor || accent
          : ink,
      );
      if (!emoji || !spoken) continue;

      const pop = springAt(word.elapsed, 3.2, 0.4);
      const isActive = word.index === active?.index;
      const pulse = isActive ? 1 + beat * Math.sin(word.elapsed * Math.PI * 4) : 1;
      const emojiSize = size * sizeOver;
      const node = new Konva.Text({
        name: DECORATION,
        text: emoji,
        fontFamily: EMOJI_FONT,
        fontSize: emojiSize,
        // emoji glyphs carry their own colors; fill only matters for fallbacks
        fill: ink,
        listening: false,
      });
      const width = node.width();
      const height = node.height();
      const centerX = text.x() + inkWidth(text) / 2;
      // the top of the screen, in this word's line coordinates
      const bottom = -(text.parent?.y() ?? 0) + size * 0.08;
      node.offsetX(width / 2);
      node.offsetY(height);
      node.x(centerX);
      // rise from the word into place as it pops
      node.y(bottom - (size * 0.1 + emojiSize * 0.05) * pop);
      node.scale({ x: pop * pulse, y: pop * pulse });
      node.rotation(seeded(word.index, 5) * tilt * (2 - pop));
      node.opacity(Math.min(1, word.elapsed / 0.06));
      text.parent?.add(node);
    }
  },
};
