import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp } from "../lib/animations";

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badge = fadeIn(frame, fps, 0);
  const tag = fadeIn(frame, fps, 5);
  const title = fadeUp(frame, fps, 12, 40);
  const subtitle = fadeUp(frame, fps, 25, 30);
  const accent = fadeUp(frame, fps, 38, 30);
  const meta = fadeIn(frame, fps, 55);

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
        position: "relative",
        overflow: "hidden",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      {/* Decorative dot grid */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.12,
        }}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="hook-dots"
            x="0"
            y="0"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r="3" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hook-dots)" />
      </svg>

      {/* Decorative large circles */}
      <div
        style={{
          position: "absolute",
          top: "-200px",
          right: "-200px",
          width: "700px",
          height: "700px",
          borderRadius: "50%",
          border: `2px solid rgba(155,89,182,0.2)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "-100px",
          right: "-100px",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          border: `2px solid rgba(155,89,182,0.15)`,
          pointerEvents: "none",
        }}
      />

      {/* Lingaro badge */}
      <div
        style={{
          position: "absolute",
          top: 44,
          left: 80,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: "0.16em",
          color: "rgba(255,255,255,0.55)",
          textTransform: "uppercase",
          ...badge,
        }}
      >
        Lingaro
      </div>

      {/* Content stack */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 0,
          zIndex: 1,
          maxWidth: 1100,
          padding: "0 80px",
        }}
      >
        <div
          style={{
            fontSize: 18,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: C.purpleMid,
            marginBottom: 28,
            ...tag,
          }}
        >
          A Whitepaper by Lingaro Group&nbsp;·&nbsp;February 2026
        </div>

        <h1
          style={{
            fontSize: 96,
            fontWeight: 800,
            lineHeight: 1.05,
            color: "#FFFFFF",
            marginBottom: 32,
            ...title,
          }}
        >
          Agentic Analytics
          <br />
          Development
        </h1>

        <p
          style={{
            fontSize: 38,
            color: C.purpleLight,
            fontWeight: 400,
            lineHeight: 1.45,
            marginBottom: 24,
            ...subtitle,
          }}
        >
          How LingAIrian and D4I Deliver
        </p>

        <div
          style={{
            fontSize: 52,
            fontWeight: 800,
            color: C.purpleMid,
            letterSpacing: "-0.01em",
            marginBottom: 40,
            ...accent,
          }}
        >
          4× Value, 4× Speed
        </div>

        <div
          style={{
            fontSize: 22,
            color: "rgba(255,255,255,0.45)",
            letterSpacing: "0.07em",
            ...meta,
          }}
        >
          AI-Accelerated Analytics · From Requirements to Maintenance
        </div>
      </div>
    </div>
  );
};
