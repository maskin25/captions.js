import type { Preview } from "@storybook/react-vite";
import theme from "./theme";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: { theme },
    backgrounds: {
      options: {
        dark: { name: "Dark", value: "#16171d" },
        light: { name: "Light", value: "#f6f5fa" },
      },
    },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Gallery",
          "Presets",
          [
          // <preset-order>
          "Karaoke",
          "Focus Box",
          "Banger",
          "Acid",
          "Lovly",
          "Marvel",
          "Marker",
          "Neon Pulse",
          "Beasty",
          "Crazy",
          "Safari",
          "Popline",
          "Desert",
          "Hook",
          "Sky",
          "Flamingo",
          "Deep Diver B&W",
          "New",
          "Catchy",
          "From",
          "Classic",
          "Classic Big",
          "Old Money",
          "Cinema",
          "Midnight Serif",
          "Aurora Ink",
          "Spring Pop",
          "Highlight Sweep",
          "Neon Bloom",
          "Hard Extrude",
          "Karaoke Fill",
          "Gradient Wave",
          "Pill",
          "Chroma Glitch",
          "Typewriter",
          "Sticker Tape",
          "Slam",
          "Speaker Tags",
          "Keyword Blowup",
          "Blur Focus",
          "Emoji Beat",
          "Impact Shake",
          "Arc Baseline",
          "Auto Contrast",          // </preset-order>
          ],
          "API",
        ],
      },
    },
    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
  },
  initialGlobals: {
    backgrounds: { value: "dark" },
  },
};

export default preview;
