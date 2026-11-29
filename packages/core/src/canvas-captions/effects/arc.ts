import { inkWidth } from "./measure";
import { springAt } from "./spring";
import { numberOption, type Effect } from "./types";

/**
 * Arc Baseline: every line is set on a curve instead of a straight
 * baseline. Words keep their order and spacing along the arc and turn to
 * follow it; the spoken word takes the accent color and pops up on a
 * spring. All lines share one curvature, sized so the widest line spans
 * `arcAngle` degrees.
 *
 * Colors: words are `fontColor`, the spoken word `highlightColor` (or the
 * word's own or its speaker's color).
 *
 * Options: `arcAngle` (degrees the widest line spans, 0–150, 40),
 * `arcDirection` (1 bends like a rainbow, −1 like a smile; 1),
 * `arcPop` (extra scale of the spoken word, 0.14), `arcShadow` (text shadow
 * strength 0–1, 0.6).
 */
export const arc: Effect = {
  apply({ words, active, options, width }) {
    const degrees = Math.min(150, Math.max(0, numberOption(options, "arcAngle", 40)));
    const direction = numberOption(options, "arcDirection", 1) < 0 ? -1 : 1;
    const popScale = numberOption(options, "arcPop", 0.14);
    const shadow = numberOption(options, "arcShadow", 0.6);
    const angle = (degrees * Math.PI) / 180;
    const radius = angle > 0 ? Math.max(1, width) / angle : Infinity;

    for (const word of words) {
      const { text } = word;
      const size = text.fontSize();
      if (shadow > 0) {
        text.shadowColor("#000000");
        text.shadowOpacity(Math.min(1, shadow));
        text.shadowBlur(size * 0.16);
        text.shadowOffset({ x: 0, y: size * 0.05 });
      }
      const lineX = text.parent?.x() ?? 0;
      const ink = inkWidth(text);
      const height = text.height();
      // distance of the word's centre from the middle of the screen, along the line
      const along = lineX + text.x() + ink / 2 - width / 2;
      const theta = Number.isFinite(radius) ? along / radius : 0;
      const x = Number.isFinite(radius) ? radius * Math.sin(theta) : along;
      const drop = Number.isFinite(radius) ? radius * (1 - Math.cos(theta)) : 0;

      // turn around the bottom centre of the word, on the curve
      text.offsetX(ink / 2);
      text.offsetY(height);
      text.x(width / 2 + x - lineX);
      text.y(text.y() + height + direction * drop);
      text.rotation((direction * theta * 180) / Math.PI);

      if (word.index === active?.index) {
        const scale = 1 + popScale * springAt(word.elapsed, 3.6, 0.45);
        text.scale({ x: scale, y: scale });
        text.parent?.moveToTop();
        text.moveToTop();
      }
    }
  },
};
