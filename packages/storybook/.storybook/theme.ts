import { create } from "storybook/theming/create";

/** Dark, in the colors of captionsjs.dev. */
export default create({
  base: "dark",
  brandTitle: "captions.js",
  brandUrl: "https://captionsjs.dev",
  brandImage: "./logo-wordmark.svg",
  brandTarget: "_blank",

  colorPrimary: "#b794f6",
  colorSecondary: "#9b6ff0",

  appBg: "#121318",
  appContentBg: "#16171d",
  appPreviewBg: "#16171d",
  appBorderColor: "#262833",
  appBorderRadius: 10,

  textColor: "#eceaf4",
  textMutedColor: "#9a96ad",
  textInverseColor: "#15161c",

  barBg: "#121318",
  barTextColor: "#9a96ad",
  barSelectedColor: "#b794f6",
  barHoverColor: "#d2bcfb",

  inputBg: "#0d0e13",
  inputBorder: "#30323f",
  inputTextColor: "#eceaf4",
  inputBorderRadius: 8,

  fontBase: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
  fontCode: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
});
