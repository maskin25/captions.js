import { addons } from "storybook/manager-api";
import theme from "./theme";

addons.setConfig({
  theme,
  sidebar: { showRoots: true },
  // previews are tall (9:16): controls beside them, not under them
  panelPosition: "right",
});
