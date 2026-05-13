import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp, popIn } from "../lib/animations";

const PHASES = [
  { num: "1", name: "Requirements" },
  { num: "2", name: "Design" },
  { num: "3", name: "Implementation" },
  { num: "4", name: "Testing" },
  { num: "5", name: "Deployment" },
  { num: "6", name: "Maintenance" },
];

const HexTile: React.FC<{
  num: string;
  name: string;
  style?: React.CSSProperties;
}> = ({ num, name, style }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 0,
      ...style,
    }}
  >
    <svg width="148" height="128" viewBox="0 0 148 128">
      <polygon
        points="136,64 105,116 43,116 12,64 43,12 105,12"
        fill="rgba(155,89,182,0.2)"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="2.5"
      />
      <text
        x="74"
        y="58"
        textAnchor="middle"
        fontSize="30"
        fontWeight="800"
        fill="white"
        fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      >
        {num}
      </text>
      <text
        x="74"
        y="80"
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill="rgba(255,255,255,0.85)"
        fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        style={{ textTransform: "uppercase", letterSpacing: "0.06em" }}
      >
        {name}
      </text>
    </svg>
  </div>
);

export const SDLCScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = fadeIn(frame, fps, 3);
  const headline = fadeUp(frame, fps, 8);
  const sub = fadeUp(frame, fps, 20);
  const footer = fadeIn(frame, fps, 90);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: C.darkBg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 80px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle background grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 79px, rgba(255,255,255,0.03) 80px), repeating-linear-gradient(90deg, transparent, transparent 79px, rgba(255,255,255,0.03) 80px)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          fontSize: 18,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: C.purpleMid,
          marginBottom: 16,
          fontWeight: 600,
          ...label,
        }}
      >
        The Workflow
      </div>

      <h2
        style={{
          fontSize: 72,
          fontWeight: 800,
          color: C.white,
          textAlign: "center",
          marginBottom: 12,
          ...headline,
        }}
      >
        Six Phases, Six Agents
      </h2>

      <p
        style={{
          fontSize: 26,
          color: "rgba(255,255,255,0.65)",
          textAlign: "center",
          marginBottom: 48,
          maxWidth: 800,
          lineHeight: 1.5,
          ...sub,
        }}
      >
        D4I knowledge drives every phase — AI agents execute each one
      </p>

      {/* Hexagons row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 0,
        }}
      >
        {PHASES.map((phase, i) => (
          <React.Fragment key={phase.num}>
            <HexTile
              num={phase.num}
              name={phase.name}
              style={popIn(frame, fps, 28 + i * 14)}
            />
            {i < PHASES.length - 1 && (
              <div
                style={{
                  width: 36,
                  height: 3,
                  background: "rgba(255,255,255,0.25)",
                  flexShrink: 0,
                  ...fadeIn(frame, fps, 50 + i * 8),
                }}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      <div
        style={{
          marginTop: 40,
          fontSize: 20,
          color: "rgba(255,255,255,0.45)",
          letterSpacing: "0.06em",
          textAlign: "center",
          ...footer,
        }}
      >
        From requirements to maintenance — all driven by accumulated domain knowledge
      </div>
    </div>
  );
};
