import isChromatic from "chromatic/isChromatic";
import { FOOTAGE } from "./PresetPlayer";
import { PresetCard } from "./PresetCard";

/** What every generated preset story shares (src/stories/presets). */
export const presetMeta = {
  component: PresetCard,
  parameters: { layout: "centered" },
  args: {
    preset: "Karaoke",
    // Chromatic snapshots one fixed frame; everywhere else the phrase plays
    playing: !isChromatic(),
    time: 1.55,
    width: 315,
    height: 560,
  },
  argTypes: {
    preset: { control: false as const },
    playing: { description: "Play the phrase in a loop. Off: the frame at `time`." },
    time: {
      control: { type: "range" as const, min: 0, max: 5.4, step: 0.05 },
      description: "Seconds into the phrase, shown while not playing.",
    },
    footage: {
      control: { type: "select" as const },
      options: [...FOOTAGE],
      description: "Still frame behind the captions. Default: one per preset.",
    },
    width: { control: { type: "number" as const, min: 120, max: 1080, step: 10 } },
    height: { control: { type: "number" as const, min: 120, max: 1920, step: 10 } },
  },
};
