import Konva from "konva";
import { REFERENCE_HEIGHT, frameScale } from "./reference";
import { resolveSafeArea } from "./safe-area";
import { RenderFrameFn } from "./types";

import { Caption, CaptionsSettings } from "../entities/captions/captions.types";
import { LayoutSettings } from "../entities/layout/layout.types";
import { boxWordMetrics, getEffect, type EffectWord } from "./effects";
import type { BackdropSampler } from "./backdrop";
import {
  alignLinesInGroup,
  detectAlphabetKind,
  fontWeightToFontStyle,
  getAlphabet,
  getCaptionsGroupY,
  getFillColor,
  withSpeakerColor,
  splitIntoPhrases,
} from "./utils";

import {
  LAYOUT_UNITS_PER_EM,
  baselineRatio,
  emphasisScale,
  emphasisStrength,
  withFontReadiness,
  layoutFont,
  measureUnits,
  packScreens,
} from "./layout";
import { Timeline } from "../entities/timeline/timeline.types";
import { fonts } from "./fonts.config";
import { StylePreset } from "../stylePresets/stylePresets.config";
import { loadGoogleFont2 } from "../fonts/googleFonts.helpers";
import { googleFontsList } from "../fonts/googleFonts.config";

type ChunkRange = {
  start: number;
  end: number;
  chunk: Caption[];
  lines: Caption[][];
  /** Per line: font scale that makes an over-wide line fit (1 = as is). */
  fits: number[];
};

type ChunkCacheEntry = {
  ranges: ChunkRange[];
};


const wordPriorityAnimations = new Set<CaptionsSettings["animation"]>([
  "bounce",
  "box-word",
]);

const chunkCache = new WeakMap<Caption[], Map<string, ChunkCacheEntry>>();

/**
 * Room kept free on each side of a line, in average letter widths of the
 * preset font. Box and bounce draw beyond the word (padding, overshoot), so
 * they keep more.
 */
const lineMarginLetters = (animation: CaptionsSettings["animation"]) =>
  animation === "box" || animation === "bounce" ? LINE_MARGIN_LETTERS + 1 : LINE_MARGIN_LETTERS;
const LINE_MARGIN_LETTERS = 2;

/**
 * Layout measures at this frame scale. Every part of the gap scales with the
 * font, so the choice does not change line breaks; it only fixes the units.
 */
const LAYOUT_REFERENCE_COEF = 960 / REFERENCE_HEIGHT;

/**
 * Gap between words in px. Pixel amounts in settings and options (word gaps
 * here, strokes, shadows, line spacing, effect sizes) are px on a
 * `REFERENCE_HEIGHT` (480) px tall frame, multiplied by `scale`, so a preset looks the same at every size.
 */
const getWordSpacing = (
  captionsSettings: CaptionsSettings,
  targetFontSize: number,
  scale: number,
) =>
  targetFontSize * 0.1 +
  ((captionsSettings.animation === "bounce" ? 8 : 0) +
    (captionsSettings.style.font.fontCapitalize ? 2 : 0)) *
    scale +
  // the box around the active word reaches into the gap on both sides
  (captionsSettings.animation === "box-word"
    ? 2 * boxWordMetrics(targetFontSize).paddingX
    : 0) +
  // room an effect asks for, e.g. a plate around every word
  targetFontSize *
    Math.max(0, getEffect(captionsSettings.animation).wordGap?.(captionsSettings.animationOptions ?? {}) ?? 0);

const layoutRanges = (
  captionsSettings: CaptionsSettings,
  captions: Caption[],
  font: string,
  layerWidth: number,
  targetFontSize: number,
): ChunkRange[] => {
  const { fontCapitalize } = captionsSettings.style.font;
  const { linesPerPage, animation } = captionsSettings;
  // Everything below is in whole layout units (1/1000 em), so the same words
  // break into the same lines at any resolution and in any canvas engine.
  const toUnits = LAYOUT_UNITS_PER_EM / targetFontSize;
  const display = (word: string) =>
    (fontCapitalize ? word.toUpperCase() : word).trim();

  const alphabet = display(
    getAlphabet(
      detectAlphabetKind(
        captions
          .slice(0, 10)
          .map((x) => x.word)
          .join(""),
      ),
    ),
  );
  const averageLetter = measureUnits(alphabet, font) / [...alphabet].length;
  const referenceFontSize =
    captionsSettings.style.font.fontSize * LAYOUT_REFERENCE_COEF;
  const spacing = Math.round(
    (getWordSpacing(captionsSettings, referenceFontSize, LAYOUT_REFERENCE_COEF) / referenceFontSize) *
      LAYOUT_UNITS_PER_EM,
  );
  const maxLineWidth =
    Math.floor(layerWidth * toUnits + 1e-6) -
    Math.round(2 * lineMarginLetters(animation) * averageLetter);

  const widthOf = (caption: Caption) =>
    Math.round(
      measureUnits(display(caption.word), font) *
        emphasisScale(caption, captionsSettings),
    );

  const ranges: ChunkRange[] = [];
  splitIntoPhrases(captions).forEach((phrase) => {
    packScreens(
      phrase,
      widthOf,
      spacing,
      Math.max(0, maxLineWidth),
      linesPerPage,
    ).forEach((lines) => {
      const chunk = lines.flat();
      ranges.push({
        start: chunk[0].startTime,
        end: chunk[chunk.length - 1].endTime,
        chunk,
        lines,
        // only a single word can be wider than the line; it shrinks to fit
        fits: lines.map((line) => {
          const width =
            line.reduce((sum, caption) => sum + widthOf(caption), 0) +
            spacing * (line.length - 1);
          return maxLineWidth > 0 && width > maxLineWidth
            ? maxLineWidth / width
            : 1;
        }),
      });
    });
  });

  return ranges;
};

/**
 * Splits captions into screens of lines. Line breaks use layout widths
 * (see layout.ts), so the browser and the server break lines identically.
 */
const getChunksCached = (
  captionsSettings: CaptionsSettings,
  captions: Caption[],
  layerWidth: number,
  targetFontSize: number,
): ChunkCacheEntry => {
  const { fontFamily, fontWeight, italic, fontCapitalize } =
    captionsSettings.style.font;
  const font = layoutFont(
    fontFamily,
    fontWeightToFontStyle(fontWeight, Boolean(italic)),
  );
  const { linesPerPage, animation } = captionsSettings;
  const cacheKey = [
    font,
    layerWidth,
    targetFontSize,
    // word gaps are taken at the preset's own size (see LAYOUT_REFERENCE_COEF)
    captionsSettings.style.font.fontSize,
    fontCapitalize ? 1 : 0,
    animation,
    linesPerPage,
    captionsSettings.expressiveness ?? 0,
    captionsSettings.emphasisMaxScale ?? "",
    JSON.stringify(captionsSettings.autoEmphasis ?? false),
  ].join("|");

  let cacheByKey = chunkCache.get(captions);
  if (!cacheByKey) {
    cacheByKey = new Map<string, ChunkCacheEntry>();
    chunkCache.set(captions, cacheByKey);
  }

  const cached = cacheByKey.get(cacheKey);
  if (cached) {
    return cached;
  }

  const { result: ranges, ready } = withFontReadiness(() =>
    layoutRanges(captionsSettings, captions, font, layerWidth, targetFontSize),
  );
  const next: ChunkCacheEntry = { ranges };
  // widths taken before the font loaded are a fallback font's: measure again
  if (ready) cacheByKey.set(cacheKey, next);
  return next;
};

/** How long a finished screen stays up during a silence, in seconds. */
const SCREEN_HOLD_SEC = 1;

const findChunkByTime = (
  ranges: ChunkRange[],
  currentTime: number,
): ChunkRange | undefined => {
  let low = 0;
  let high = ranges.length - 1;

  while (low <= high) {
    const mid = (low + high) >> 1;
    const range = ranges[mid];

    if (currentTime < range.start) {
      high = mid - 1;
      continue;
    }
    if (currentTime > range.end) {
      low = mid + 1;
      continue;
    }

    return range;
  }

  // In a silence between screens, keep the finished screen up for a moment
  // instead of blinking to an empty frame. `high` is the last screen that
  // started before `currentTime`.
  const previous = ranges[high];
  if (previous && currentTime - previous.end <= SCREEN_HOLD_SEC) {
    return previous;
  }

  return undefined;
};

const drawDebugBoundingBox = (
  parent: Konva.Group,
  width: number,
  height: number,
  stroke: string,
  dash: number[] = [6, 4],
) => {
  const rect = new Konva.Rect({
    x: 0,
    y: 0,
    width,
    height,
    stroke,
    strokeWidth: 4,
    dash,
    listening: false,
  });

  parent.add(rect);
  rect.moveToTop();
};

/**
 * What {@link renderFrame} draws.
 *
 * @public
 */
export interface RenderFrameOptions {
  /** The preset's `captionsSettings` (plus `expressiveness`, `animationOptions`). */
  settings: CaptionsSettings;
  /** Every word of the video. `renderFrame` picks the screen for `time`. */
  captions: Caption[];
  /** Media time in seconds. */
  time: number;
  /** Frame size in px, `[width, height]`. */
  size: [number, number];
  /** Konva layer to draw into; existing children are kept. */
  layer: Konva.Layer;
  /**
   * Font-size multiplier. Defaults to `frameScale(height)` (height / 480), the rule the browser
   * overlay and the server use, so preview and export match.
   */
  scale?: number;
  /** Draw screen and line bounding boxes. */
  debug?: boolean;
  /**
   * What the video under the captions looks like, for styles that adapt to
   * it (Auto Contrast): see `createBackdropSampler`. The server passes one
   * built from the video; without it those styles use their defaults.
   * Experimental: may change in a 2.x minor release.
   *
   * @beta
   */
  backdrop?: BackdropSampler;
}

/**
 * Draws the captions visible at `time` into `layer`: the same function runs in
 * the browser overlay and on the server.
 *
 * @public
 */
export function renderFrame(options: RenderFrameOptions): void;
/**
 * @deprecated Use the options object: `renderFrame({ settings, captions, time,
 * size, layer, scale })`. Here `toCoef` defaults to 1, not `frameScale(height)`.
 * `layoutSettings` is ignored.
 */
export function renderFrame(
  captionsSettings: CaptionsSettings,
  layoutSettings: LayoutSettings | undefined,
  captions: Caption[],
  currentTime: number,
  targetSize: [number, number],
  layer: Konva.Layer,
  toCoef?: number,
  debug?: boolean,
): void;
export function renderFrame(...args: unknown[]): void {
  if (args.length === 1 && args[0] && typeof args[0] === "object" && "settings" in args[0]) {
    const options = args[0] as RenderFrameOptions;
    drawFrame(
      options.settings,
      options.captions,
      options.time,
      options.size,
      options.layer,
      options.scale ?? frameScale(options.size[1]),
      options.debug,
      options.backdrop,
    );
    return;
  }
  const [captionsSettings, , captions, currentTime, targetSize, layer, toCoef, debug] =
    args as Parameters<RenderFrameFn>;
  drawFrame(captionsSettings, captions, currentTime, targetSize, layer, toCoef ?? 1, debug);
}

const drawFrame = (
  captionsSettings: CaptionsSettings,
  captions: Caption[],
  currentTime: number,
  targetSize: [number, number],
  layer: Konva.Layer,
  toCoef: number,
  debug?: boolean,
  backdrop?: BackdropSampler,
) => {
  const [width, height] = targetSize;
  const targetFontSize = captionsSettings.style.font.fontSize * (toCoef ?? 1);
  const showDebugBoundingBoxes = Boolean(debug);
  const scale = toCoef ?? 1;
  const wordSpacing = getWordSpacing(captionsSettings, targetFontSize, scale);
  const safe = resolveSafeArea(captionsSettings.safeArea);
  const { ranges } = getChunksCached(
    captionsSettings,
    captions,
    safe ? layer.getWidth()! * (1 - safe.left - safe.right) : layer.getWidth()!,
    targetFontSize,
  );
  const currentRange = findChunkByTime(ranges, currentTime);
  const currentChunk = currentRange?.chunk;
  // index in currentChunk of the last word of each line, and each word's
  // shrink-to-fit scale
  const lineEnds = new Set<number>();
  const wordFits: number[] = [];
  currentRange?.lines.forEach((line, lineIndex) => {
    line.forEach(() => wordFits.push(currentRange.fits[lineIndex]));
    lineEnds.add(wordFits.length - 1);
  });
  const yOffset = (captionsSettings.lineSpacing ?? 4) * scale;

  if (currentChunk) {
    const group = new Konva.Group({
      drawBorder: true,
    });
    let x = 0;
    let y = 0;
    let maxGroupWidth = 0;
    let groupWidth = 0;
    let groupHeight = 0;
    let line: Konva.Group = new Konva.Group({
      drawBorder: true,
    });

    let lineTexts: Konva.Text[] = [];
    const layoutFontOf = (t: Konva.Text) => layoutFont(t.fontFamily(), t.fontStyle());

    const effectWords: EffectWord[] = [];
    const lineGroups: Konva.Group[] = [];
    let activeWord: EffectWord | undefined = undefined;
    let activeCaptionText: Konva.Text | null = null;

    const activeBoxWordCaptionIndex =
      captionsSettings.animation === "box-word"
        ? currentChunk.reduce((activeIndex, caption, index) => {
            if (
              caption.startTime > currentTime ||
              caption.endTime < currentTime
            ) {
              return activeIndex;
            }

            if (activeIndex === -1) {
              return index;
            }

            const activeCaption = currentChunk[activeIndex];
            return caption.startTime >= activeCaption.startTime
              ? index
              : activeIndex;
          }, -1)
        : -1;

    currentChunk.forEach((chunkCaption, index) => {
      const caption = withSpeakerColor(chunkCaption, captionsSettings);
      const isCaptionAtCurrentTime =
        caption.startTime <= currentTime && caption.endTime >= currentTime;

      const isCurrentCaption =
        captionsSettings.animation === "box-word"
          ? index === activeBoxWordCaptionIndex
          : isCaptionAtCurrentTime;

      const isPastCaption = caption.endTime < currentTime;

      const strength = emphasisStrength(caption, captionsSettings);
      const { emphasisColor } = captionsSettings.style;
      const fillColor =
        emphasisColor && strength >= 0.5 && !isCurrentCaption
          ? emphasisColor
          : getFillColor(
              caption,
              isCurrentCaption,
              isPastCaption,
              captionsSettings,
            );
      const wordFontSize =
        targetFontSize *
        emphasisScale(caption, captionsSettings) *
        (wordFits[index] ?? 1);

      const isLastWordInLine = lineEnds.has(index);

      let word = captionsSettings.style.font.fontCapitalize
        ? caption.word.toUpperCase()
        : caption.word;

      word = isLastWordInLine ? word.trim() : word;

      const createKonvaText = (
        word: string,
        x: number,
        targetFontSize: number,
        captionsSettings: CaptionsSettings,
        fillColor: string,
        trim: boolean,
      ) => {
        return new Konva.Text({
          text: trim ? word?.trim() : word,
          x,
          y: 0,
          drawBorder: true,
          fontSize: targetFontSize,
          fontFamily: captionsSettings.style.font.fontFamily,
          fontStyle: fontWeightToFontStyle(
            captionsSettings.style.font.fontWeight,
            captionsSettings.style.font.italic,
          ),
          stroke: captionsSettings.style.font.fontStrokeColor,
          strokeWidth: captionsSettings.style.font.fontStrokeWidth
            ? (captionsSettings.style.font.fontStrokeWidth / 10) * scale
            : 0,
          textDecoration: captionsSettings.style.font.underline
            ? "underline"
            : "",
          fill: fillColor,
          shadowColor: captionsSettings.style.font.shadow?.fontShadowColor,
          shadowBlur: (captionsSettings.style.font.shadow?.fontShadowBlur ?? 0) * scale,
          shadowOffset: captionsSettings.style.font.shadow
            ? {
                x: (captionsSettings.style.font.shadow?.fontShadowOffsetX ?? 0) * scale,
                y: (captionsSettings.style.font.shadow?.fontShadowOffsetY ?? 0) * scale,
              }
            : undefined,
          listening: false,
          perfectDrawEnabled: false,
        });
      };

      const text = createKonvaText(
        word,
        x,
        wordFontSize,
        captionsSettings,
        fillColor,
        false,
      );
      text.fillAfterStrokeEnabled(true);

      const textTrim =
        captionsSettings.animation === "box-word"
          ? createKonvaText(
              word,
              x,
              wordFontSize,
              captionsSettings,
              fillColor,
              true,
            )
          : null;

      const effectWord: EffectWord = {
        caption,
        text,
        trimmed: textTrim,
        index,
        line: lineGroups.length,
        state: isPastCaption
          ? "past"
          : caption.startTime > currentTime
            ? "future"
            : "active",
        progress:
          caption.endTime > caption.startTime
            ? Math.min(
                1,
                Math.max(
                  0,
                  (currentTime - caption.startTime) /
                    (caption.endTime - caption.startTime),
                ),
              )
            : currentTime >= caption.startTime
              ? 1
              : 0,
        elapsed: currentTime - caption.startTime,
      };
      effectWords.push(effectWord);
      if (isCurrentCaption) {
        activeWord = { ...effectWord, state: "active", elapsed: Math.max(0, effectWord.elapsed) };
        activeCaptionText = text;
      }

      x += text.width() + wordSpacing;
      groupWidth += text.width() + (isLastWordInLine ? 0 : wordSpacing);

      line.y(y);
      line.add(text);
      lineTexts.push(text);

      if (isLastWordInLine) {
        group.add(line);
        lineGroups.push(line);
        x = 0;

        // words of different sizes (emphasis) share one baseline
        const largest = Math.max(...lineTexts.map((t) => t.fontSize()));
        lineTexts.forEach((t) =>
          t.y((largest - t.fontSize()) * baselineRatio(layoutFontOf(t))),
        );
        const lineHeight = Math.max(...lineTexts.map((t) => t.y() + t.height()));
        lineTexts = [];

        const isLastLine = index + 1 === currentChunk.length;

        y += lineHeight + yOffset;

        groupHeight += lineHeight + (isLastLine ? 0 : yOffset);

        if (groupWidth > maxGroupWidth) {
          maxGroupWidth = groupWidth;
        }
        groupWidth = 0;
        line = new Konva.Group({
          drawBorder: true,
        });
      }
    });

    const lineMetrics = alignLinesInGroup(group, maxGroupWidth, wordSpacing);

    /*  const progress =
      (currentTime - currentChunk[0].start_time) /
      (currentChunk[currentChunk.length - 1].end_time -
        currentChunk[0].start_time); */

    const progress = Math.min(
      1,
      (currentTime - currentChunk[0].startTime) / 0.2,
    );

    group.offsetX(maxGroupWidth / 2);
    group.offsetY(groupHeight / 2);

    group.x(safe ? width * (safe.left + (1 - safe.left - safe.right) / 2) : width / 2);
    group.y(
      getCaptionsGroupY(
        groupHeight,
        width,
        height,
        captionsSettings.position,
        captionsSettings.positionTopOffset ?? 0,
        toCoef ?? 1,
        safe,
      ),
    );

    getEffect(captionsSettings.animation).apply({
      settings: captionsSettings,
      options: captionsSettings.animationOptions ?? {},
      group,
      width: maxGroupWidth,
      height: groupHeight,
      frameWidth: width,
      frameHeight: height,
      areaWidth: safe ? width * (1 - safe.left - safe.right) : width,
      lines: lineGroups,
      words: effectWords,
      active: activeWord,
      screenProgress: progress,
      time: currentTime,
      scale: toCoef ?? 1,
      screenStart: currentChunk[0].startTime,
      screenEnd: currentChunk[currentChunk.length - 1].endTime,
      backdrop,
    });

    if (showDebugBoundingBoxes) {
      drawDebugBoundingBox(group, maxGroupWidth, groupHeight, "#ff4081");
      lineMetrics.forEach(({ line, width, height }) => {
        drawDebugBoundingBox(line, width, height, "#2196f3", [4, 3]);
      });
    }

    const currentText = activeCaptionText as Konva.Text | null;
    if (currentText !== null && wordPriorityAnimations.has(captionsSettings.animation)) {
      currentText.parent?.moveToTop();
      currentText.moveToTop();
    }

    layer.add(group);
  }

  layer.draw();
};

export const trimCaptions = (
  captions: Caption[],
  timeRange: [number, number],
  includeLast: boolean,
) => {
  const [startTime, endTime] = timeRange;
  return captions.filter((caption) => {
    return (
      (caption.startTime >= startTime && caption.endTime <= endTime) ||
      (includeLast &&
        caption.startTime <= endTime &&
        caption.endTime >= endTime)
    );
  });
};

export const trimLayoutsCaptions = (
  timeline: Timeline,
  captions: Caption[],
) => {
  return timeline.layouts
    .map((layout, index, arr) => {
      const timeRange = [layout.startTime, layout.endTime] as [number, number];

      const includeLast =
        Boolean(arr[index + 1]) && arr[index + 1].startTime === layout.endTime;

      const trimmedCaptions = trimCaptions(captions, timeRange, includeLast);
      return trimmedCaptions;
    })
    .flat();
};

export const fillWithGaps = (
  captions: Caption[],
  timeRange: [number, number],
) => {
  const [startTime, endTime] = timeRange;
  const filledCaptions = [];
  let lastEndTime = startTime;
  for (const caption of captions) {
    if (caption.startTime > lastEndTime) {
      filledCaptions.push({
        startTime: lastEndTime,
        endTime: caption.startTime,
        word: "",
      });
    }
    filledCaptions.push(caption);
    lastEndTime = caption.endTime;
  }
  if (lastEndTime < endTime) {
    filledCaptions.push({
      startTime: lastEndTime,
      endTime: endTime,
      word: "",
    });
  }
  return filledCaptions;
};

export const warmUpKonvaFonts = (layer: Konva.Layer) => {
  const texts: Konva.Text[] = [];
  fonts.forEach((font) => {
    const text = new Konva.Text({
      text: "w",
      x: -100,
      y: 0,
      fontSize: 1,
      fontFamily: font,
      fill: "black",
    });
    layer.add(text);
    texts.push(text);
  });
  const timeout = setTimeout(() => {
    texts.forEach((x) => x.destroy());
    clearTimeout(timeout);
  }, 2000);
};

/**
 * Renders a preset on a two-word sample into data URLs, one per time in
 * `frames`. Browser only: it needs `document` for an offscreen Konva stage.
 * On the server, call {@link renderFrame} on a skia-canvas layer instead.
 */
export const renderStylePreset = async (
  stylePreset: StylePreset,
  size: [number, number],
  frames: number[],
  text: string = "Hello World",
) => {
  const [width, height] = size;
  const containerElement = document.createElement("div");

  const stage = new Konva.Stage({
    container: containerElement,
    width,
    height,
  });

  const layer = new Konva.Layer({ listening: false });
  stage.add(layer);

  const fontSettings = stylePreset.captionsSettings.style.font;
  const fontFamily = stylePreset.captionsSettings.style.font
    .fontFamily as (typeof googleFontsList)[number];
  await loadGoogleFont2(fontFamily);

  const [firstWord, secondWord = ""] = text.split(" ");
  const previewCaptions: Caption[] = [
    {
      startTime: 0,
      endTime: 1,
      word: "",
    },
    {
      startTime: 1,
      endTime: 2,
      word: firstWord,
    },
    {
      startTime: 2,
      endTime: 3,
      word: secondWord,
    },
  ];

  const renderAtTime = (currentTime: number) => {
    layer.destroyChildren();
    renderFrame({
      settings: stylePreset.captionsSettings,
      captions: previewCaptions,
      time: currentTime,
      size,
      layer,
      scale: 1.3,
    });
    return stage.toDataURL({ pixelRatio: devicePixelRatio });
  };

  const images = frames.map((time) => renderAtTime(time));

  stage.destroy();

  return images;
};
