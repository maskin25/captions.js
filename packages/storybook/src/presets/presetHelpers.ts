import { getPreset, presetNames, type CaptionsSettings } from "captions.js";
import { storyNameFromExport, toId } from "storybook/internal/csf";
import { FOOTAGE, type Footage } from "./PresetPlayer";

/** Same slugs as captionsjs.dev/styles/<slug>. */
export const presetSlug = (name: string) =>
  name.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Export name of a preset's story, as scripts/generate-preset-stories.mjs writes it. */
const storyExport = (name: string) =>
  name
    .replace(/&/g, " and ")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("")
    .replace(/^(\d)/, "Preset$1");

/** Storybook id of a preset's story, for links: `?path=/story/<id>`. */
export const presetStoryId = (name: string) => toId(`Presets/${name}`, storyNameFromExport(storyExport(name)));

/** Footage for a preset: a two-person shot for Speaker Tags, otherwise one per preset in turn. */
export const footageFor = (preset: string): Footage => {
  const settings = getPreset(preset).captionsSettings as CaptionsSettings;
  if (settings.animation === "speaker-tags") return "podcast";
  const people = FOOTAGE.filter((f) => f !== "none" && f !== "podcast");
  return people[Math.max(0, (presetNames as readonly string[]).indexOf(preset)) % people.length];
};
