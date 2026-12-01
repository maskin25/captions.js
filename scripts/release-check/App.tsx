import { useRef, useState } from "react";
import { Captions, useCaptions } from "@captionsjs/react";
import {
  customizePreset, getPreset, presetNames, toCaptions, toTrack, validate,
  type Caption, type CaptionsSettings,
} from "captions.js";

const words: Caption[] = toCaptions(
  "Captions follow the video frame by frame".split(" ")
    .map((word, i) => ({ word, start: 0.3 + i * 0.42, end: 0.7 + i * 0.42 })),
);
const track = toTrack("WEBVTT\n\n00:00.000 --> 00:01.000\n<v Maya>Hello there\n");
const ok: boolean = validate(track).ok;
const brand = customizePreset(getPreset("Karaoke"), { accent: "#FF4D8D" });
const settings: CaptionsSettings = brand.captionsSettings;

export function App() {
  const video = useRef<HTMLVideoElement>(null);
  const [preset, setPreset] = useState("Emoji Beat");
  void useCaptions; void settings; void ok;
  return (
    <main>
      <video ref={video} src="/clip.mp4" width={360} height={640} />
      <Captions video={video} captions={words} preset={preset} />
      <select value={preset} onChange={(e) => setPreset(e.target.value)}>
        {presetNames.map((n) => <option key={n}>{n}</option>)}
      </select>
    </main>
  );
}
export default App;
