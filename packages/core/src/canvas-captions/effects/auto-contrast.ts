import Konva from "konva";
import { DECORATION, numberOption, type Effect } from "./types";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Auto Contrast: captions that check the footage under them. Each screen
 * looks at the video behind its lines (the renderer's `backdrop`) and sets
 * a plate and an outline as strong as needed: none over a dark, calm shot,
 * a dark plate and a heavier outline over a bright or busy one. The answer
 * is averaged over the screen's time, so it does not flicker.
 *
 * The server samples the video on its own; the browser overlay samples the
 * `<video>` it is drawn over (same-origin or CORS-enabled video). Without a
 * backdrop the plate sits at `contrastDefault`.
 *
 * Colors: words are `fontColor`, the spoken word `highlightColor` (or the
 * word's own or its speaker's color); the plate is `backgroundColor`, its
 * strength chosen per screen.
 *
 * Options: `contrastDefault` (plate strength 0–1 without a backdrop, 0.5),
 * `contrastMax` (strongest plate, 0–1, 0.78), `contrastPadding` (plate
 * padding in em, 0.22), `contrastRadius` (plate corner radius in em, 0.28),
 * `contrastStroke` (largest outline width in em, 0.07), `contrastGap` (extra
 * space between words in em, 0.12).
 */
export const autoContrast: Effect = {
  needs: ["backdrop"],
  wordGap: (options) => numberOption(options, "contrastGap", 0.12),
  apply(context) {
    const { words, lines, options, settings, group, frameWidth, frameHeight } = context;
    const fallback = numberOption(options, "contrastDefault", 0.5);
    const max = numberOption(options, "contrastMax", 0.78);
    const padEm = numberOption(options, "contrastPadding", 0.22);
    const radiusEm = numberOption(options, "contrastRadius", 0.28);
    const strokeEm = numberOption(options, "contrastStroke", 0.07);
    const size = words[0]?.text.fontSize() ?? settings.style.font.fontSize;
    const pad = size * padEm;

    // the screen's box in frame pixels, with the plate's padding
    const left = group.x() - group.offsetX() - pad;
    const top = group.y() - group.offsetY() - pad;
    const stats = context.backdrop?.(
      {
        x: left / frameWidth,
        y: top / frameHeight,
        width: (context.width + pad * 2) / frameWidth,
        height: (context.height + pad * 2) / frameHeight,
      },
      context.screenStart,
      context.screenEnd,
    );
    // bright footage and busy footage both need help; dark, flat footage does not
    const need = stats
      ? clamp01((stats.luma - 0.28) * 1.6 + stats.spread * 0.9)
      : fallback;
    const plate = clamp01(need) * clamp01(max);

    for (const word of words) {
      const { text } = word;
      text.stroke("#000000");
      text.strokeWidth(text.fontSize() * strokeEm * (0.35 + 0.65 * need));
      text.fillAfterStrokeEnabled(true);
      text.shadowColor("#000000");
      text.shadowOpacity(0.35 + 0.4 * (1 - plate));
      text.shadowBlur(text.fontSize() * 0.14);
      text.shadowOffset({ x: 0, y: text.fontSize() * 0.04 });
    }

    if (plate < 0.02) return;
    for (const line of lines) {
      const box = line.getClientRect({ relativeTo: line, skipShadow: true, skipStroke: true });
      if (!box.width) continue;
      const rect = new Konva.Rect({
        name: DECORATION,
        x: box.x - pad,
        y: box.y - pad * 0.45,
        width: box.width + pad * 2,
        height: box.height + pad * 0.9,
        cornerRadius: size * radiusEm,
        fill: settings.style.backgroundColor,
        opacity: plate,
        listening: false,
      });
      line.add(rect);
      rect.moveToBottom();
    }
  },
};
