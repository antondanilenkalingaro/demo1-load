import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp, popIn } from "../lib/animations";

export const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = fadeIn(frame, fps, 3);
  const quote = fadeUp(frame, fps, 12, 40);
  const body = fadeUp(frame, fps, 28);
  const button = popIn(frame, fps, 44);
  const footer = fadeIn(frame, fps, 60);

  // Pulse animation on button (after it appears)
  const pulseFrame = Math.max(0, frame - 80);
  const pulseCycle = pulseFrame % 75; // 2.5s cycle at 30fps
  const glowOpacity = interpolate(pulseCycle, [0, 37, 75], [0.2, 0.55, 0.2]);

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
        padding: "80px 140px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        position: "relative",
        overflow: "hidden",
        textAlign: "center",
      }}
    >
      {/* Decorative circles */}
      <div
        style={{
          position: "absolute",
          bottom: "-300px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "900px",
          height: "900px",
          borderRadius: "50%",
          border: `2px solid rgba(155,89,182,0.15)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-200px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          border: `1px solid rgba(155,89,182,0.1)`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          fontSize: 18,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: C.purpleMid,
          marginBottom: 20,
          fontWeight: 600,
          ...label,
        }}
      >
        Ready to Start?
      </div>

      <h2
        style={{
          fontSize: 76,
          fontWeight: 800,
          color: C.white,
          maxWidth: 1000,
          lineHeight: 1.15,
          marginBottom: 28,
          ...quote,
        }}
      >
        "The era of starting from scratch is ending."
      </h2>

      <p
        style={{
          fontSize: 26,
          color: "rgba(255,255,255,0.70)",
          maxWidth: 820,
          lineHeight: 1.65,
          marginBottom: 52,
          ...body,
        }}
      >
        For organisations willing to work with partners who have built the
        knowledge infrastructure to support a different delivery model, the
        advantage is already measurable — and it grows with every project.
      </p>

      {/* CTA Button */}
      <div
        style={{
          position: "relative",
          display: "inline-block",
          ...button,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -8,
            borderRadius: 48,
            background: `rgba(155,89,182,${glowOpacity})`,
            filter: "blur(12px)",
          }}
        />
        <div
          style={{
            position: "relative",
            background: C.white,
            color: C.purpleDark,
            borderRadius: 40,
            padding: "20px 52px",
            fontSize: 26,
            fontWeight: 800,
            boxShadow: "0 6px 28px rgba(0,0,0,0.2)",
            letterSpacing: "0.01em",
          }}
        >
          Learn How LingAIrian &amp; D4I Can Help
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 48,
          fontSize: 18,
          color: "rgba(255,255,255,0.3)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          ...footer,
        }}
      >
        © 2026 Lingaro Group · lingaro.com
      </div>
    </div>
  );
};
