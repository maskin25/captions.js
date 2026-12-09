import { CaptionsSettings } from "../entities/captions/captions.types";

/**
 * Shared schema describing how a preset styles captions plus rough layout hints.
 *
 * @public
 */
export interface StylePreset {
  /** Optional id for apps that store presets; built-in presets have none. */
  id?: number;
  /** Everything the renderer reads: style, animation, layout. */
  captionsSettings: CaptionsSettings;
  /** Optional layout hints for apps that use them; not read by the renderer. */
  layoutSettings?: {
    /** Aspect ratio of the frame, e.g. "9:16". */
    aspectRatio: string;
    /** Layout modes an app may switch between. */
    aIAutoLayout: string[];
    /** Aspect ratio to fit the layout to. */
    fitLayoutAspectRatio: string;
  };
}

/**
 * Names of all available style presets.
 */

export type StylePresetName =
  | "Karaoke"
  | "Focus Box"
  | "Banger"
  | "Acid"
  | "Lovly"
  | "Marvel"
  | "Marker"
  | "Neon Pulse"
  | "Beasty"
  | "Crazy"
  | "Safari"
  | "Popline"
  | "Desert"
  | "Hook"
  | "Sky"
  | "Flamingo"
  | "Deep Diver B&W"
  | "New"
  | "Catchy"
  | "From"
  | "Classic"
  | "Classic Big"
  | "Old Money"
  | "Cinema"
  | "Midnight Serif"
  | "Aurora Ink"
  | "Spring Pop"
  | "Highlight Sweep"
  | "Neon Bloom"
  | "Hard Extrude"
  | "Karaoke Fill"
  | "Gradient Wave"
  | "Pill"
  | "Chroma Glitch"
  | "Typewriter"
  | "Sticker Tape"
  | "Slam"
  | "Speaker Tags"
  | "Keyword Blowup"
  | "Blur Focus"
  | "Emoji Beat"
  | "Impact Shake"
  | "Arc Baseline"
  | "Auto Contrast";

/**
 * Curated set of presets that ship with captions.js out of the box.
 *
 * @remarks
 * Downstream apps can reference them directly or clone/extend as needed.
 *
 * @public
 */
export const stylePresets: StylePreset[] = [
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 20,
          fontColor: "#ffffffFF",
          underline: false,
          fontFamily: "Rubik",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 60,
        },
        name: "Karaoke",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/karaoke.jpg",
        highlightColor: "#24deff",
      },
      position: "bottom",
      animation: "bounce",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 28,
          fontColor: "#F8FAFCFF",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Focus Box",
        backgroundColor: "#C7FF2EFF",
        verticalCoverImg: "https://captionsjs.dev/presets/focus-box.jpg",
        highlightColor: "#101318FF",
      },
      position: "bottom",
      animation: "box-word",
      linesPerPage: 1,
      lineSpacing: 6,
      positionTopOffset: 0,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 30,
          fontColor: "#ffffffFF",
          underline: false,
          fontFamily: "Oswald",
          fontWeight: "bold",
          fontCapitalize: true,
          fontStrokeColor: "#000000ff",
          fontStrokeWidth: 60,
        },
        name: "Banger",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/banger.jpg",
        highlightColor: "#fdfa14ff",
      },
      position: "bottom",
      animation: "pop",
      linesPerPage: 1,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 28,
          fontColor: "#817B81FF",
          underline: false,
          fontFamily: "PT Sans",
          fontWeight: "black",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Acid",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/acid.jpg",
        highlightColor: "#6BF5C7FF",
      },
      position: "bottom",
      animation: "none",
      linesPerPage: 1,
      positionTopOffset: 42,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          shadow: {
            fontShadowBlur: 1,
            fontShadowColor: "0",
            fontShadowOffsetX: 2,
            fontShadowOffsetY: 2,
          },
          fontSize: 25,
          fontColor: "#ffffffff",
          underline: false,
          fontFamily: "Pacifico",
          fontWeight: "medium",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Lovly",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/lovly.jpg",
        highlightColor: "#f866cfff",
      },
      position: "bottom",
      animation: "scale",
      linesPerPage: 2,
      positionTopOffset: 0,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 20,
          fontColor: "#ffffffff",
          underline: false,
          fontFamily: "Oswald",
          fontWeight: "medium",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 40,
        },
        name: "Marvel",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/marvel.jpg",
        highlightColor: "#a76dffff",
      },
      position: "bottom",
      animation: "scale",
      linesPerPage: 2,
      positionTopOffset: 0,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          shadow: {
            fontShadowBlur: 10,
            fontShadowColor: "#000000ff",
            fontShadowOffsetX: 2,
            fontShadowOffsetY: 2,
          },
          fontSize: 20,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Raleway",
          fontWeight: "black",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Marker",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/marker.jpg",
        highlightColor: "#6f0eecff",
      },
      position: "bottom",
      animation: "underline",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          shadow: {
            fontShadowBlur: 6,
            fontShadowColor: "#001c2fff",
            fontShadowOffsetX: 0,
            fontShadowOffsetY: 2,
          },
          fontSize: 30,
          fontColor: "#d7fbffff",
          underline: false,
          fontFamily: "Amatic SC",
          fontWeight: "black",
          fontCapitalize: false,
          fontStrokeColor: "#091319ff",
          fontStrokeWidth: 10,
        },
        name: "Neon Pulse",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/neon-pulse.jpg",
        highlightColor: "#5fffb0ff",
      },
      position: "bottom",
      animation: "slide-up",
      linesPerPage: 2,
      positionTopOffset: 0,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 25,
          fontColor: "#ffffffFF",
          underline: false,
          fontFamily: "Permanent Marker",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Beasty",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/beasty.jpg",
        highlightColor: "#ff0000ff",
      },
      position: "bottom",
      animation: "pop",
      linesPerPage: 1,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 25,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 80,
        },
        name: "Crazy",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/crazy.jpg",
        highlightColor: "#ebf901ff",
      },
      position: "bottom",
      animation: "none",
      linesPerPage: 2,
      positionTopOffset: 0,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 23,
          fontColor: "#C6C6C6FF",
          underline: false,
          fontFamily: "Poppins",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Safari",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/safari.jpg",
        highlightColor: "#000000FF",
      },
      position: "bottom",
      animation: "box",
      linesPerPage: 1,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 26,
          fontColor: "#F43FE0FF",
          underline: false,
          fontFamily: "Raleway",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 8,
        },
        name: "Popline",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/popline.jpg",
        highlightColor: "#F43FE0FF",
      },
      position: "bottom",
      animation: "none",
      linesPerPage: 1,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 20,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Desert",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/desert.jpg",
        highlightColor: "#8F2EEDFF",
      },
      position: "bottom",
      animation: "bounce",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 26,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Lato",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Hook",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/hook.jpg",
        highlightColor: "#8F2EEDFF",
      },
      position: "bottom",
      animation: "underline",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 20,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Sky",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/sky.jpg",
        highlightColor: "#FFFFFFFF",
      },
      position: "bottom",
      animation: "slide-left",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 20,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Flamingo",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/flamingo.jpg",
        highlightColor: "#ff0000ff",
      },
      position: "bottom",
      animation: "scale",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 26,
          fontColor: "#8a8a8aff",
          underline: false,
          fontFamily: "Raleway",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Deep Diver B&W",
        backgroundColor: "#000000ff",
        verticalCoverImg: "https://captionsjs.dev/presets/deep-diver-bw.jpg",
        highlightColor: "#ffffffff",
      },
      position: "bottom",
      animation: "box",
      linesPerPage: 1,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 20,
          fontColor: "#b0b0b0ff",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "bold",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "New",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/new.jpg",
        highlightColor: "#dbff00ff",
      },
      position: "middle",
      animation: "pop",
      linesPerPage: 3,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 20,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 30,
        },
        name: "Catchy",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/catchy.jpg",
        highlightColor: "#ff5700ff",
      },
      position: "bottom",
      animation: "bounce",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          shadow: {
            fontShadowBlur: 0,
            fontShadowColor: "#000000ff",
            fontShadowOffsetX: 2,
            fontShadowOffsetY: 2,
          },
          fontSize: 25,
          fontColor: "#ffffffFF",
          underline: false,
          fontFamily: "Kanit",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 40,
        },
        name: "From",
        backgroundColor: "#E4E4E4FF",
        verticalCoverImg: "https://captionsjs.dev/presets/from.jpg",
        highlightColor: "#ffdd03ff",
      },
      position: "bottom",
      animation: "pop",
      linesPerPage: 1,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 15,
          fontColor: "#ffffffff",
          underline: false,
          fontFamily: "Roboto",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 20,
        },
        name: "Classic",
        backgroundColor: "#000000ff",
        verticalCoverImg: "https://captionsjs.dev/presets/classic.jpg",
        highlightColor: "#ffffffff",
      },
      position: "bottom",
      animation: "none",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 30,
          fontColor: "#ffffffff",
          underline: false,
          fontFamily: "Roboto",
          fontWeight: "medium",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 40,
        },
        name: "Classic Big",
        backgroundColor: "#000000ff",
        verticalCoverImg: "https://captionsjs.dev/presets/classic-big.jpg",
        highlightColor: "#ffffffff",
      },
      position: "bottom",
      animation: "none",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          shadow: {
            fontShadowBlur: 0,
            fontShadowColor: "#023210ff",
            fontShadowOffsetX: 2,
            fontShadowOffsetY: 2,
          },
          fontSize: 25,
          fontColor: "#ffffffff",
          underline: false,
          fontFamily: "Playfair Display",
          fontWeight: "regular",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Old Money",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/old-money.jpg",
        highlightColor: "#ffffffff",
      },
      position: "bottom",
      animation: "slide-up",
      linesPerPage: 3,
      positionTopOffset: 0,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 14,
          fontColor: "#e4e900ff",
          underline: false,
          fontFamily: "Lato",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 20,
        },
        name: "Cinema",
        backgroundColor: "#000000ff",
        verticalCoverImg: "https://captionsjs.dev/presets/cinema.jpg",
        highlightColor: "#e4e900ff",
      },
      position: "bottom",
      animation: "none",
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          shadow: {
            fontShadowBlur: 0,
            fontShadowColor: "#0f1324ff",
            fontShadowOffsetX: 1,
            fontShadowOffsetY: 1,
          },
          fontSize: 23,
          fontColor: "#f7f4edff",
          underline: false,
          fontFamily: "Playfair Display",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#0f1324ff",
          fontStrokeWidth: 6,
        },
        name: "Midnight Serif",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/midnight-serif.jpg",
        highlightColor: "#f3ca72ff",
      },
      position: "bottom",
      animation: "box",
      linesPerPage: 2,
      positionTopOffset: 0,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          shadow: {
            fontShadowBlur: 12,
            fontShadowColor: "#2a0834ff",
            fontShadowOffsetX: 0,
            fontShadowOffsetY: 3,
          },
          fontSize: 26,
          fontColor: "#fff6d9ff",
          underline: false,
          fontFamily: "Oswald",
          fontWeight: "bold",
          fontCapitalize: true,
          fontStrokeColor: "#3a1240ff",
          fontStrokeWidth: 18,
        },
        name: "Aurora Ink",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/aurora-ink.jpg",
        highlightColor: "#ff7b00",
      },
      position: "bottom",
      animation: "underline",
      linesPerPage: 2,
      positionTopOffset: 0,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 26,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Spring Pop",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/spring-pop.jpg",
        highlightColor: "#FFD43BFF",
      },
      position: "bottom",
      animation: "spring",
      lineSpacing: 2,
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 24,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Rubik",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Highlight Sweep",
        backgroundColor: "#7C3AEDFF",
        verticalCoverImg: "https://captionsjs.dev/presets/highlight-sweep.jpg",
        highlightColor: "#FFFFFFFF",
      },
      position: "bottom",
      animation: "highlight-sweep",
      linesPerPage: 2,
      lineSpacing: 4,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 26,
          fontColor: "#3DE8FFFF",
          underline: false,
          fontFamily: "Comfortaa",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Neon Bloom",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/neon-bloom.jpg",
        highlightColor: "#FF3DF2FF",
      },
      position: "bottom",
      animation: "neon",
      linesPerPage: 2,
      lineSpacing: 5,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 28,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Rubik",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Hard Extrude",
        backgroundColor: "#E0245EFF",
        verticalCoverImg: "https://captionsjs.dev/presets/hard-extrude.jpg",
        highlightColor: "#FFE14DFF",
      },
      position: "bottom",
      animation: "extrude",
      linesPerPage: 2,
      lineSpacing: 5,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 26,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 0,
        },
        name: "Karaoke Fill",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/karaoke-fill.jpg",
        highlightColor: "#2BEA7CFF",
      },
      position: "bottom",
      animation: "karaoke-fill",
      linesPerPage: 2,
      lineSpacing: 3,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 28,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Fira Sans",
          fontWeight: "black",
          fontCapitalize: false,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Gradient Wave",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/gradient-wave.jpg",
        highlightColor: "#FFFFFFFF",
      },
      position: "bottom",
      animation: "gradient-wave",
      linesPerPage: 2,
      lineSpacing: 3,
      animationOptions: { gradientColors: ["#FF4D8D", "#FFA62B", "#8C6BFF"] },
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 22,
          fontColor: "#A6A6A6FF",
          underline: false,
          fontFamily: "Nunito",
          fontWeight: "black",
          fontCapitalize: false,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Pill",
        backgroundColor: "#E7E5E7FF",
        verticalCoverImg: "https://captionsjs.dev/presets/pill.jpg",
        highlightColor: "#1C1E1DFF",
      },
      position: "bottom",
      animation: "pill",
      linesPerPage: 2,
      lineSpacing: 8,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 26,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Onest",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Chroma Glitch",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/chroma-glitch.jpg",
        highlightColor: "#FFFFFFFF",
      },
      position: "bottom",
      animation: "chroma-glitch",
      linesPerPage: 2,
      lineSpacing: 4,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 24,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Fira Sans",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Typewriter",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/typewriter.jpg",
        highlightColor: "#FFC94DFF",
      },
      position: "bottom",
      animation: "typewriter",
      linesPerPage: 2,
      lineSpacing: 3,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 24,
          fontColor: "#141414FF",
          underline: false,
          fontFamily: "Balsamiq Sans",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Sticker Tape",
        backgroundColor: "#FFFFFFFF",
        verticalCoverImg: "https://captionsjs.dev/presets/sticker-tape.jpg",
        highlightColor: "#FFE03AFF",
      },
      position: "bottom",
      animation: "sticker-tape",
      linesPerPage: 2,
      lineSpacing: 7,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 26,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Oswald",
          fontWeight: "bold",
          fontCapitalize: true,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Slam",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/slam.jpg",
        highlightColor: "#FFFFFFFF",
      },
      position: "bottom",
      animation: "slam",
      lineSpacing: 2,
      linesPerPage: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 24,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Onest",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Speaker Tags",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/speaker-tags.jpg",
        highlightColor: "#FFD43BFF",
      },
      position: "bottom",
      animation: "speaker-tags",
      linesPerPage: 2,
      lineSpacing: 3,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 24,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Anton",
          fontWeight: "regular",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 40,
        },
        name: "Keyword Blowup",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/keyword-blowup.jpg",
        highlightColor: "#FFD60AFF",
      },
      position: "bottom",
      animation: "keyword-blowup",
      expressiveness: 1,
      emphasisMaxScale: 1.8,
      autoEmphasis: true,
      linesPerPage: 2,
      lineSpacing: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 30,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Crimson Pro",
          fontWeight: "medium",
          fontCapitalize: false,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Blur Focus",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/blur-focus.jpg",
        highlightColor: "#FFE9C7FF",
      },
      position: "bottom",
      animation: "blur-focus",
      linesPerPage: 2,
      lineSpacing: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 22,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Poppins",
          fontWeight: "black",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 40,
        },
        name: "Emoji Beat",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/emoji-beat.jpg",
        highlightColor: "#FF4D8DFF",
      },
      position: "bottom",
      animation: "emoji-beat",
      linesPerPage: 2,
      lineSpacing: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 26,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Anton",
          fontWeight: "regular",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 50,
        },
        name: "Impact Shake",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/impact-shake.jpg",
        highlightColor: "#FF3B30FF",
      },
      position: "bottom",
      animation: "impact-shake",
      linesPerPage: 2,
      lineSpacing: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 20,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Righteous",
          fontWeight: "regular",
          fontCapitalize: true,
          fontStrokeColor: "#000000FF",
          fontStrokeWidth: 40,
        },
        name: "Arc Baseline",
        backgroundColor: "#00000000",
        verticalCoverImg: "https://captionsjs.dev/presets/arc-baseline.jpg",
        highlightColor: "#7CF5FFFF",
      },
      position: "bottom",
      animation: "arc",
      linesPerPage: 1,
      lineSpacing: 2,
    },
  },
  {
    captionsSettings: {
      style: {
        font: {
          italic: false,
          fontSize: 23,
          fontColor: "#FFFFFFFF",
          underline: false,
          fontFamily: "Montserrat",
          fontWeight: "bold",
          fontCapitalize: false,
          fontStrokeColor: "#00000000",
          fontStrokeWidth: 0,
        },
        name: "Auto Contrast",
        backgroundColor: "#000000FF",
        verticalCoverImg: "https://captionsjs.dev/presets/auto-contrast.jpg",
        highlightColor: "#9BE7FFFF",
      },
      position: "bottom",
      animation: "auto-contrast",
      linesPerPage: 2,
      lineSpacing: 3,
    },
  },
];

/**
 * Names of all built-in presets, in display order.
 *
 * @public
 */
export const presetNames = stylePresets.map(
  (preset) => preset.captionsSettings.style.name,
) as StylePresetName[];

const normalizePresetName = (name: string) =>
  name.trim().toLowerCase().replace(/[\s_-]+/g, " ");

/**
 * Looks up a built-in preset by name.
 *
 * @remarks
 * Matching is case-insensitive and treats spaces, `-` and `_` the same, so
 * `"focus-box"` resolves to `"Focus Box"` (handy for CLI flags).
 *
 * @example
 * ```ts
 * const preset = getPreset("Karaoke");
 * ```
 *
 * @throws Error listing the available names when nothing matches.
 * @public
 */
export function getPreset(name: StylePresetName): StylePreset;
export function getPreset(name: string): StylePreset;
export function getPreset(name: string): StylePreset {
  const wanted = normalizePresetName(name);
  const preset = stylePresets.find(
    (item) => normalizePresetName(item.captionsSettings.style.name) === wanted,
  );
  if (!preset) {
    throw new Error(
      `Unknown captions preset "${name}". Available: ${presetNames.join(", ")}`,
    );
  }
  return preset;
}
