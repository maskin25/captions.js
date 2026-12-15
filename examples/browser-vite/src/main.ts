import captionsjs, { customizePreset, getPreset, presetNames, toCaptions } from "captions.js";

const video = document.querySelector<HTMLVideoElement>("#video")!;
const style = document.querySelector<HTMLSelectElement>("#style")!;
const accent = document.querySelector<HTMLInputElement>("#accent")!;
const custom = document.querySelector<HTMLInputElement>("#custom")!;
const toggle = document.querySelector<HTMLButtonElement>("#toggle")!;

// A Whisper transcript as OpenAI's API returns it. toCaptions() also reads
// Deepgram, AssemblyAI, ElevenLabs, SRT, WebVTT and plain word arrays.
const transcript = await fetch("/sample.whisper.json").then((res) => res.json());
const captions = toCaptions(transcript);

// The chosen preset, with the accent color if the box is ticked.
const currentPreset = () =>
  custom.checked ? customizePreset(style.value, { accent: accent.value }) : getPreset(style.value);

for (const name of presetNames) style.add(new Option(name, name));
style.value = "Karaoke";

// The overlay sits on top of the video and redraws on every video frame.
const overlay = captionsjs({ video, preset: currentPreset(), captions });

// Changes apply in place: no new overlay, even while paused.
style.addEventListener("change", () => overlay.preset(currentPreset()));
accent.addEventListener("input", () => {
  custom.checked = true;
  overlay.preset(currentPreset());
});
custom.addEventListener("change", () => overlay.preset(currentPreset()));

toggle.addEventListener("click", () => {
  if (overlay.isEnabled()) overlay.disable();
  else overlay.enable();
  toggle.textContent = overlay.isEnabled() ? "Hide captions" : "Show captions";
});

// Remove the overlay when you no longer need it, e.g. on route change:
// overlay.destroy();
