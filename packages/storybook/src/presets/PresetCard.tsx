import { useState, type CSSProperties, type ReactNode } from "react";
import { getPreset, type CaptionsSettings } from "captions.js";
import { PresetPlayer, type PresetPlayerProps } from "./PresetPlayer";
import { footageFor, presetSlug } from "./presetHelpers";

const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const Code = ({ children }: { children: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <pre
        style={{
          margin: 0,
          padding: "10px 12px",
          paddingRight: 64,
          background: "#0d0e13",
          border: "1px solid #262833",
          borderRadius: 10,
          color: "#e6e4ef",
          fontFamily: mono,
          fontSize: 12,
          lineHeight: 1.5,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {children}
      </pre>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(children);
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        }}
        style={{
          position: "absolute",
          top: 6,
          right: 6,
          padding: "3px 8px",
          border: "1px solid #33354a",
          borderRadius: 6,
          background: "#1a1b24",
          color: "#c9c5dc",
          fontSize: 11,
          cursor: "pointer",
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
};

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 13 }}>
    <span style={{ width: 84, flex: "none", color: "#8f8ba3" }}>{label}</span>
    <span style={{ color: "#eceaf4", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      {children}
    </span>
  </div>
);

const Swatch = ({ color, title }: { color?: string; title: string }) =>
  color ? (
    <span title={`${title}: ${color}`} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 4,
          background: color,
          boxShadow: "0 0 0 1px rgba(255,255,255,0.18)",
        }}
      />
      <span style={{ color: "#b7b3c9", fontSize: 12 }}>{title}</span>
    </span>
  ) : null;

const chip: CSSProperties = {
  padding: "2px 8px",
  borderRadius: 999,
  background: "#22232e",
  border: "1px solid #30323f",
  fontFamily: mono,
  fontSize: 12,
};

/**
 * One preset as a card: the live preview on footage, what the preset is made
 * of, and the code to use it.
 */
export const PresetCard = ({ preset, footage, ...player }: PresetPlayerProps) => {
  const settings = getPreset(preset).captionsSettings as CaptionsSettings;
  const { font } = settings.style;
  const quoted = JSON.stringify(preset);
  return (
    <div
      style={{
        display: "flex",
        gap: 32,
        alignItems: "center",
        flexWrap: "wrap",
        justifyContent: "center",
        fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif",
      }}
    >
      <PresetPlayer preset={preset} footage={footage ?? footageFor(preset)} {...player} />
      <div style={{ width: 300, display: "flex", flexDirection: "column", gap: 18 }}>
        <div>
          <div style={{ color: "#b794f6", fontSize: 12, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase" }}>
            captions.js preset
          </div>
          <h1 style={{ margin: "4px 0 0", color: "#f4f2fa", fontSize: 30, fontWeight: 700 }}>{preset}</h1>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Row label="Animation">
            <span style={chip}>{settings.animation}</span>
          </Row>
          <Row label="Font">
            {font.fontFamily} · {font.fontWeight}
            {font.fontCapitalize ? " · uppercase" : ""}
            {font.italic ? " · italic" : ""}
          </Row>
          <Row label="Colors">
            <Swatch color={font.fontColor} title="text" />
            <Swatch color={settings.style.highlightColor} title="active" />
            {font.fontStrokeWidth ? <Swatch color={font.fontStrokeColor} title="outline" /> : null}
          </Row>
          <Row label="Layout">
            {settings.linesPerPage} {settings.linesPerPage === 1 ? "line" : "lines"} · {settings.position}
          </Row>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Code>{`captionsjs({ video, captions, preset: getPreset(${quoted}) });`}</Code>
          <Code>{`npx captions.js burn video.mp4 words.json --preset ${quoted}`}</Code>
        </div>
        <a
          href={`https://captionsjs.dev/styles/${presetSlug(preset)}`}
          target="_blank"
          rel="noreferrer"
          style={{ color: "#b794f6", fontSize: 13, textDecoration: "none" }}
        >
          See it on captionsjs.dev →
        </a>
      </div>
    </div>
  );
};
