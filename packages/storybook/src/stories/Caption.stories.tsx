import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { getPreset, renderStylePreset } from "captions.js";

/** A preset drawn to a still image with `renderStylePreset`, e.g. for preset pickers. */
const StaticImage = () => {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    renderStylePreset(getPreset("Karaoke"), [640, 360], [1.1], "Storybook captions").then(([image]) =>
      setSrc(image),
    );
  }, []);
  return (
    <div
      style={{
        width: 640,
        height: 360,
        borderRadius: 16,
        overflow: "hidden",
        background: `center / cover no-repeat url(${import.meta.env.BASE_URL}footage/desk.jpg)`,
        boxShadow: "0 18px 50px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.06)",
      }}
    >
      {src && <img src={src} width={640} height={360} alt="Karaoke preset" style={{ display: "block" }} />}
    </div>
  );
};

const meta = {
  title: "API/renderStylePreset",
  component: StaticImage,
  parameters: { layout: "centered" },
} satisfies Meta<typeof StaticImage>;

export default meta;

export const RenderStylePreset: StoryObj<typeof meta> = { name: "renderStylePreset" };
