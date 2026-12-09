import { frameScale } from "../canvas-captions/reference";
import Konva from "konva";
import { renderFrame } from "../canvas-captions";
import { effectFonts, effectNeeds } from "../canvas-captions/effects";
import {
  createBackdropSampler,
  type BackdropFrame,
  type BackdropSampler,
} from "../canvas-captions/backdrop";
import { loadGoogleFont2 } from "../fonts/googleFonts.helpers";
import { googleFontsList } from "../fonts/googleFonts.config";
import type { Caption } from "../entities/captions/captions.types";
import type { StylePreset } from "../stylePresets/stylePresets.config";

/**
 * What {@link captionsjs} and the {@link Captions} constructor take: the video,
 * the preset and the words.
 *
 * @public
 */
export type CaptionsOptions = {
  /** Video element that should receive overlays. */
  video: HTMLVideoElement;
  /** Optional custom container to host the Konva stage. */
  container?: HTMLDivElement;
  /** Initial preset controlling font, colors, animations. */
  preset: StylePreset;
  /** Initial caption track. */
  captions?: Caption[] | null;
  /** When false, caller must invoke {@link Captions.enable} manually. */
  autoEnable?: boolean;
  /**
   * Show debug bounding boxes around lines/blocks. For captions.js's own
   * tools; may change or go away in any release.
   *
   * @internal
   */
  debug?: boolean;
};

/** A frame callback older than this means the browser stopped sending them. */
const STALE_FRAME_MS = 250;
/** A frame's media time further than this from currentTime is not believed. */
const MAX_FRAME_DRIFT_S = 0.5;

/**
 * The captions overlay on one video: draws the current words on every video
 * frame, and takes new captions or a new preset without being re-created.
 * {@link captionsjs} makes one.
 *
 * @public
 */
export class Captions {
  private enabled = false;
  private readonly video: HTMLVideoElement;
  private readonly providedContainer?: HTMLDivElement;
  private presetState: StylePreset;
  private captionsState: Caption[] | null;
  private containerElement?: HTMLDivElement;
  private ownsContainer = false;
  private stage: Konva.Stage | null = null;
  private layer: Konva.Layer | null = null;
  private resizeObserver?: ResizeObserver;
  private animationFrameId: number | null = null;
  private videoFrameId: number | null = null;
  /** Media time of the last presented video frame, from requestVideoFrameCallback. */
  private videoFrameTime: number | null = null;
  /** When the last video frame callback arrived (performance.now()). */
  private videoFrameAt = 0;
  private videoWidth = 0;
  private videoHeight = 0;
  private readonly debug: boolean;
  /** Scene must be rebuilt on the next tick regardless of time. */
  private dirty = true;
  private lastRenderedTime = Number.NaN;
  private renderCount = 0;
  /** Thumbnails of frames seen so far, for styles that adapt to the footage. */
  private backdropFrames: BackdropFrame[] = [];
  private backdropSampler: BackdropSampler = createBackdropSampler(this.backdropFrames);
  private backdropCanvas: HTMLCanvasElement | null = null;
  /** False once the video turned out unreadable (cross-origin without CORS). */
  private backdropReadable = true;

  private readonly handleResize = () => {
    this.syncStageDimensions();
  };

  private readonly handleMetadata = () => {
    this.syncStageDimensions();
  };

  private readonly handleSeeked = () => {
    // Paused + seek: the time changes without the video playing. A loop is a
    // seek too: forget the last frame's time until the next frame arrives.
    this.dirty = true;
    this.videoFrameTime = null;
  };

  /**
   * Display-rate loop. While a playing video reports its frames through
   * requestVideoFrameCallback, this loop only applies edits (preset, captions,
   * resize) at the last presented frame's time; otherwise it follows
   * `video.currentTime`.
   */
  private readonly animationLoop = () => {
    // Frame callbacks can stop or report a stale time (Firefox, after a
    // looped video restarts): then follow currentTime, as when paused.
    const followsVideoFrames =
      this.videoFrameId !== null &&
      !this.video.paused &&
      this.videoFrameTime !== null &&
      performance.now() - this.videoFrameAt < STALE_FRAME_MS;
    if (followsVideoFrames) {
      if (this.dirty) this.updateFrame(this.videoFrameTime!);
    } else {
      this.updateFrame();
    }
    this.animationFrameId = requestAnimationFrame(this.animationLoop);
  };

  /**
   * Called for every video frame the browser presents, with that frame's
   * media time, so captions change on the same frame as the picture.
   */
  private readonly videoFrameLoop = (
    _now: number,
    metadata: { mediaTime: number },
  ) => {
    // Trust the frame's media time only near currentTime: some browsers keep
    // reporting the previous pass's time after a looped video restarts.
    const trusted =
      Math.abs(metadata.mediaTime - this.video.currentTime) < MAX_FRAME_DRIFT_S;
    this.videoFrameTime = trusted ? metadata.mediaTime : null;
    this.videoFrameAt = performance.now();
    if (trusted) this.updateFrame(metadata.mediaTime);
    this.requestVideoFrame();
  };

  private requestVideoFrame() {
    const video = this.video as HTMLVideoElement & {
      requestVideoFrameCallback?: (
        callback: (now: number, metadata: { mediaTime: number }) => void,
      ) => number;
    };
    this.videoFrameId =
      typeof video.requestVideoFrameCallback === "function"
        ? video.requestVideoFrameCallback(this.videoFrameLoop)
        : null;
  }

  /**
   * Create a controller bound to the provided video element and preset.
   *
   * @param options - Complete configuration for the controller.
   */
  constructor(options: CaptionsOptions) {
    if (!options.video) {
      throw new Error("captionsjs requires a video element");
    }

    this.video = options.video;
    this.providedContainer = options.container;
    this.presetState = options.preset;
    this.captionsState = options.captions ?? null;
    this.debug = options.debug ?? false;

    if (options.autoEnable ?? true) {
      this.enable();
    }
  }

  /**
   * Mount caption overlays onto the configured video if they are not active yet.
   */
  enable() {
    if (this.enabled) {
      return;
    }

    this.containerElement = this.providedContainer ?? this.createOverlay();
    this.ownsContainer = !this.providedContainer;

    this.stage = new Konva.Stage({
      container: this.containerElement,
    });

    this.layer = new Konva.Layer({ listening: false });
    this.stage.add(this.layer);

    this.videoWidth = this.video.videoWidth;
    this.videoHeight = this.video.videoHeight;

    window.addEventListener("resize", this.handleResize);

    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(this.handleResize);
      this.resizeObserver.observe(this.video);
    }

    this.video.addEventListener("loadedmetadata", this.handleMetadata);
    this.video.addEventListener("seeked", this.handleSeeked);

    this.dirty = true;
    this.syncStageDimensions();

    this.animationFrameId = requestAnimationFrame(this.animationLoop);
    this.requestVideoFrame();

    this.enabled = true;

    void this.refreshFrame();
  }

  /**
   * Tear down overlays, observers and animation loops to free resources.
   */
  disable() {
    if (!this.enabled) {
      return;
    }

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.videoFrameId !== null) {
      const video = this.video as HTMLVideoElement & {
        cancelVideoFrameCallback?: (handle: number) => void;
      };
      video.cancelVideoFrameCallback?.(this.videoFrameId);
      this.videoFrameId = null;
    }
    this.videoFrameTime = null;

    window.removeEventListener("resize", this.handleResize);
    this.video.removeEventListener("loadedmetadata", this.handleMetadata);
    this.video.removeEventListener("seeked", this.handleSeeked);
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;

    if (this.ownsContainer && this.containerElement?.parentElement) {
      this.containerElement.parentElement.removeChild(this.containerElement);
    }

    this.stage?.destroy();
    this.stage = null;
    this.layer = null;
    this.containerElement = undefined;
    this.ownsContainer = false;
    this.enabled = false;
  }

  /**
   * Alias for {@link Captions.disable | disable()} to match typical imperative controller APIs.
   */
  destroy() {
    this.disable();
  }

  /**
   * Swap the active preset and re-render with updated typography/colors.
   *
   * @param nextPreset - Preset that becomes the new render baseline.
   */
  preset(nextPreset: StylePreset) {
    this.presetState = nextPreset;
    if (!this.enabled) {
      return;
    }

    void this.refreshFrame();
  }

  /**
   * Replace the current caption track and repaint without reloading fonts.
   *
   * @param nextCaptions - Timed words that should drive the overlay.
   */
  captions(nextCaptions: Caption[] | null) {
    this.captionsState = nextCaptions;
    if (!this.enabled) {
      return;
    }

    void this.refreshFrame(false);
  }

  /**
   * Whether the Konva overlay is currently attached to the video element.
   *
   * @returns `true` when the overlay is mounted on top of the video.
   */
  isEnabled() {
    return this.enabled;
  }

  private async refreshFrame(loadFont = true) {
    if (!this.layer || !this.stage) {
      return;
    }

    this.dirty = true;
    if (loadFont) {
      await this.loadFontForCurrentPreset();
      // the font may have finished loading after a frame was drawn with a fallback
      this.dirty = true;
    }

    this.updateFrame();
  }

  private async loadFontForCurrentPreset() {
    const fontFamily = this.presetState.captionsSettings.style.font
      .fontFamily as (typeof googleFontsList)[number];

    await Promise.all([
      loadGoogleFont2(fontFamily),
      ...effectFonts(this.presetState.captionsSettings).map((family) =>
        loadGoogleFont2(family),
      ),
    ]);
  }

  /**
   * Keeps a small grayscale copy of the video frame at `time` for styles that
   * adapt to the footage. Skips silently when the video can't be read.
   */
  private sampleBackdrop(time: number) {
    if (!this.backdropReadable || !effectNeeds(this.presetState.captionsSettings, "backdrop")) {
      return undefined;
    }
    const frames = this.backdropFrames;
    const last = frames[frames.length - 1];
    // a seek backwards: the history no longer matches the timeline
    if (last && time < last.time - 0.25) frames.length = 0;
    if (!last || Math.abs(time - last.time) >= 0.1 || !frames.length) {
      try {
        const width = 64;
        const height = Math.max(
          1,
          Math.round((width * (this.videoHeight || 1)) / (this.videoWidth || 1)),
        );
        const canvas = (this.backdropCanvas ??= document.createElement("canvas"));
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context || this.video.readyState < 2) return this.backdropSampler;
        context.drawImage(this.video, 0, 0, width, height);
        const rgba = context.getImageData(0, 0, width, height).data;
        const data = new Uint8Array(width * height);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.round(
            0.2126 * rgba[i * 4] + 0.7152 * rgba[i * 4 + 1] + 0.0722 * rgba[i * 4 + 2],
          );
        }
        frames.push({ time, width, height, data });
        // keep about a minute of history
        while (frames.length > 600) frames.shift();
      } catch {
        // cross-origin video without CORS: the canvas is tainted
        this.backdropReadable = false;
        return undefined;
      }
    }
    return this.backdropSampler;
  }

  /**
   * Number of times the scene has been rebuilt. Useful for diagnostics and
   * tests — it stays flat while the video is paused. May change or go
   * away in any release.
   *
   * @internal
   */
  getRenderCount() {
    return this.renderCount;
  }

  private updateFrame(time: number = this.video.currentTime) {
    if (!this.layer || !this.stage) {
      return;
    }

    if (!this.videoWidth || !this.videoHeight) {
      return;
    }

    const currentTime = time;
    // Nothing changed since the last rebuild (paused video, or several
    // display frames per video frame): keep the existing scene.
    if (!this.dirty && currentTime === this.lastRenderedTime) {
      return;
    }
    this.dirty = false;
    this.lastRenderedTime = currentTime;
    this.renderCount++;

    this.layer.destroyChildren();
    const currentVideoHeight = this.video.videoHeight || this.videoHeight;
    const toCoef = frameScale(currentVideoHeight);

    renderFrame({
      settings: this.presetState.captionsSettings,
      captions: this.captionsState || [],
      time: currentTime,
      size: [this.videoWidth, this.videoHeight],
      layer: this.layer,
      scale: toCoef,
      debug: this.debug,
      backdrop: this.sampleBackdrop(currentTime),
    });
  }

  private syncStageDimensions() {
    if (!this.stage) {
      return;
    }

    const currentVideoWidth = this.video.videoWidth || this.videoWidth;
    const currentVideoHeight = this.video.videoHeight || this.videoHeight;

    if (!currentVideoWidth || !currentVideoHeight) {
      return;
    }

    this.videoWidth = currentVideoWidth;
    this.videoHeight = currentVideoHeight;
    this.dirty = true;

    const rect = this.video.getBoundingClientRect();
    const stageContainer = this.stage.container() as HTMLDivElement;
    const boxWidth = rect.width || stageContainer.offsetWidth || this.videoWidth;
    const boxHeight = rect.height || stageContainer.offsetHeight || this.videoHeight;

    // The stage covers the element's box; the captions are drawn in video
    // pixels and placed where the browser draws the picture inside that box.
    stageContainer.style.width = `${boxWidth}px`;
    stageContainer.style.height = `${boxHeight}px`;
    stageContainer.style.overflow = "hidden";
    this.stage.width(boxWidth);
    this.stage.height(boxHeight);
    const frame = videoContentBox(
      boxWidth,
      boxHeight,
      this.videoWidth,
      this.videoHeight,
      getComputedStyle(this.video).objectFit,
    );
    this.stage.scale({ x: frame.scaleX, y: frame.scaleY });
    this.stage.position({ x: frame.x, y: frame.y });

    this.stage.batchDraw();
  }

  private createOverlay() {
    const container = document.createElement("div");
    container.style.position = "absolute";
    container.style.top = "0";
    container.style.left = "0";
    container.style.width = "100%";
    container.style.height = "100%";
    container.style.pointerEvents = "none";
    const parent = this.video.parentElement;
    parent?.appendChild(container);
    if (parent) {
      parent.style.position = "relative";
    }
    return container;
  }
}

/**
 * Where a `<video>` draws its picture inside its box, by CSS `object-fit`
 * (centered, as with the default `object-position`). A video letterboxes by
 * default (`contain`), so a vertical clip in a wide box has bars at the sides
 * and the captions must stay on the picture, at the picture's scale.
 *
 * @internal
 */
export function videoContentBox(
  boxWidth: number,
  boxHeight: number,
  videoWidth: number,
  videoHeight: number,
  objectFit: string = "contain",
) {
  const sx = boxWidth / videoWidth;
  const sy = boxHeight / videoHeight;
  if (objectFit === "fill") return { x: 0, y: 0, scaleX: sx, scaleY: sy };
  let scale =
    objectFit === "cover" ? Math.max(sx, sy) : objectFit === "none" ? 1 : Math.min(sx, sy);
  if (objectFit === "scale-down") scale = Math.min(1, scale);
  return {
    x: (boxWidth - videoWidth * scale) / 2,
    y: (boxHeight - videoHeight * scale) / 2,
    scaleX: scale,
    scaleY: scale,
  };
}

/**
 * Puts animated captions over a video and returns the overlay. Also the
 * default export.
 *
 * ```ts
 * const overlay = captionsjs({ video, preset: getPreset("Karaoke"), captions });
 * overlay.captions(edited); // update live
 * overlay.destroy();
 * ```
 *
 * @param options - The video, the preset and the words.
 * @returns The overlay; call `destroy()` to remove it.
 */
export function captionsjs(options: CaptionsOptions) {
  return new Captions(options);
}

export default captionsjs;
