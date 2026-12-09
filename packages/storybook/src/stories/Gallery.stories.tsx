import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { presetNames } from "captions.js";
import { PresetPlayer } from "../presets/PresetPlayer";
import { footageFor, presetStoryId } from "../presets/presetHelpers";

/** Every preset at a glance; hover one to play it, click it to open its story. */
const Gallery = () => {
  const [hovered, setHovered] = useState<string | null>(null);
  return (
    <div style={{ padding: 32, fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif" }}>
      <h1 style={{ margin: 0, color: "#f4f2fa", fontSize: 28 }}>All {presetNames.length} presets</h1>
      <p style={{ margin: "6px 0 24px", color: "#9a96ad", fontSize: 14 }}>
        Drawn live by the same <code>renderFrame</code> the overlay and the server use. Hover to play, click
        for details.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: 20,
        }}
      >
        {presetNames.map((name) => (
          <a
            key={name}
            href={`./?path=/story/${presetStoryId(name)}`}
            target="_top"
            onMouseEnter={() => setHovered(name)}
            onMouseLeave={() => setHovered((h) => (h === name ? null : h))}
            style={{ textDecoration: "none", display: "flex", flexDirection: "column", gap: 8 }}
          >
            <PresetPlayer
              preset={name}
              width={180}
              height={320}
              footage={footageFor(name)}
              playing={hovered === name}
              time={1.55}
            />
            <span style={{ color: hovered === name ? "#b794f6" : "#e6e4ef", fontSize: 14, fontWeight: 600 }}>
              {name}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};

const meta = {
  title: "Gallery",
  component: Gallery,
  parameters: { layout: "fullscreen", controls: { disable: true } },
} satisfies Meta<typeof Gallery>;

export default meta;

export const AllPresets: StoryObj<typeof meta> = { name: "Gallery" };
