import { useEffect, useRef, useState } from "react";
import Konva from "konva";
import { getPreset, preloadGoogleFont, presetFonts, renderFrame, type Caption, type CaptionsSettings } from "captions.js";

/** The phrase every preset story plays: the one the site's previews use. */
const PHRASE: Caption[] = (
  [
    ["Same", 0.15, 0.4], ["captions", 0.4, 0.85], ["in", 0.85, 0.95], ["your", 0.95, 1.15],
    ["browser", 1.15, 1.6], ["preview", 1.6, 2.1], ["and", 2.35, 2.5], ["in", 2.5, 2.6],
    ["your", 2.6, 2.8], ["final", 2.8, 3.15], ["export", 3.15, 3.7], ["pixel", 3.85, 4.2],
    ["for", 4.2, 4.35], ["pixel", 4.35, 4.85],
  ] as const
).map(([word, startTime, endTime]) => ({ word, startTime, endTime }));

/** Words that presets with key words (autoEmphasis) pick out. */
const KEY_WORDS = [
  "Same", "captions", "in", "2", "places:", "your", "browser", "preview",
  "and", "final", "export,", "100%", "pixel", "perfect.",
];
const EMOJI: Record<number, string> = { 1: "🎬", 5: "👀", 10: "🚀", 13: "💯" };
const LOUD: Record<number, number> = { 1: 1, 4: 0.8, 10: 1, 13: 1 };

/** The phrase as a preset shows it best (as in the site's previews). */
const phraseFor = (settings: CaptionsSettings): Caption[] => {
  switch (settings.animation) {
    case "speaker-tags":
      return PHRASE.map((caption, i) => ({ ...caption, speaker: i < 6 ? 0 : 1 }));
    case "emoji-beat":
      return PHRASE.map((caption, i) => (EMOJI[i] ? { ...caption, emoji: EMOJI[i] } : caption));
    case "impact-shake":
      return PHRASE.map((caption, i) => ({ ...caption, loudness: LOUD[i] ?? 0.35 }));
    default:
      return settings.autoEmphasis
        ? PHRASE.map((caption, i) => ({ ...caption, word: KEY_WORDS[i] }))
        : PHRASE;
  }
};

/** Loop length: the phrase plus a short rest. */
const LOOP = 5.4;

export interface PresetPlayerProps {
  /** Preset name, e.g. "Karaoke". */
  preset: string;
  /** Frame width in px (portrait 9:16 by default). */
  width?: number;
  height?: number;
  /** Play the phrase in a loop; off, the frame at `time` is shown. */
  playing?: boolean;
  /** Time in seconds shown while not playing. */
  time?: number;
  /** Still frame behind the captions (public/footage), or "none" for a plain gradient. */
  footage?: Footage;
}

/** Stills from AI-generated talking-head clips, so captions sit on real-looking video. */
export const FOOTAGE = ["rooftop", "desk", "kitchen", "gym", "car", "classroom", "podcast", "none"] as const;
export type Footage = (typeof FOOTAGE)[number];

const backgroundFor = (footage: Footage) =>
  footage === "none"
    ? "linear-gradient(160deg, #1d2433 0%, #3a3550 55%, #24343a 100%)"
    : `center / cover no-repeat url(${import.meta.env.BASE_URL}footage/${footage}.jpg), #15161c`;

/**
 * A preset playing the reference phrase, drawn by the same `renderFrame`
 * the overlay and the server use.
 */
export const PresetPlayer = ({
  preset,
  width = 360,
  height = 640,
  playing = true,
  time = 1.55,
  footage = "rooftop",
}: PresetPlayerProps) => {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const settings = getPreset(preset).captionsSettings as CaptionsSettings;

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    Promise.all(presetFonts(settings).map((family) => preloadGoogleFont(family))).finally(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
    };
  }, [preset]);

  useEffect(() => {
    if (!ready || !container.current) return;
    const stage = new Konva.Stage({ container: container.current, width, height });
    const layer = new Konva.Layer({ listening: false });
    stage.add(layer);
    const captions = phraseFor(settings);
    const speakerSettings: CaptionsSettings =
      settings.animation === "speaker-tags"
        ? { ...settings, speakers: [{ label: "Maya" }, { label: "Leo" }] }
        : settings;
    const draw = (t: number) => {
      layer.destroyChildren();
      renderFrame({ settings: speakerSettings, captions, time: t, size: [width, height], layer });
      layer.draw();
    };

    let frame = 0;
    if (playing) {
      const start = performance.now();
      const tick = () => {
        draw(((performance.now() - start) / 1000) % LOOP);
        frame = requestAnimationFrame(tick);
      };
      tick();
    } else {
      draw(time);
    }
    return () => {
      cancelAnimationFrame(frame);
      stage.destroy();
    };
  }, [ready, preset, width, height, playing, time]);

  return (
    <div
      style={{
        width,
        height,
        background: backgroundFor(footage),
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 18px 50px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.06)",
        flex: "none",
      }}
      aria-label={`${preset} preset`}
    >
      <div ref={container} />
    </div>
  );
};
