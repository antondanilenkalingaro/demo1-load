import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp, popIn, countUp } from "../lib/animations";

const StatCard: React.FC<{
  value: number | string;
  suffix?: string;
  prefix?: string;
  label: string;
  style?: React.CSSProperties;
}> = ({ value, suffix = "", prefix = "", label, style }) => (
  <div
    style={{
      flex: 1,
      background: C.white,
      border: `1px solid ${C.border}`,
      borderRadius: 20,
      padding: "36px 24px",
      textAlign: "center",
      boxShadow: "0 6px 24px rgba(107,45,139,0.09)",
      borderTop: `5px solid ${C.purpleAccent}`,
      ...style,
    }}
  >
    <div
      style={{
        fontSize: 84,
        fontWeight: 800,
        color: C.purpleDark,
        lineHeight: 1,
        marginBottom: 12,
        letterSpacing: "-0.02em",
      }}
    >
      {prefix}
      {value}
      {suffix}
    </div>
    <div
      style={{
        fontSize: 22,
        color: C.textMid,
        fontWeight: 600,
        lineHeight: 1.4,
      }}
    >
      {label}
    </div>
  </div>
);

export const ImpactScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = fadeIn(frame, fps, 3);
  const headline = fadeUp(frame, fps, 8);

  const card1 = popIn(frame, fps, 22);
  const card2 = popIn(frame, fps, 36);
  const card3 = popIn(frame, fps, 50);
  const card4 = popIn(frame, fps, 64);
  const capacityBar = fadeUp(frame, fps, 80);

  // Count-up values (start 50 frames after their card appears)
  const v90 = countUp(frame, 72, 90, 50);
  const v95 = countUp(frame, 86, 95, 50);
  const v75 = countUp(frame, 100, 75, 50);
  const v76 = countUp(frame, 114, 76, 50);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: C.offWhite,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "70px 100px 60px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 8,
          background: `linear-gradient(to bottom, ${C.purpleDark}, ${C.purpleAccent})`,
        }}
      />

      <div style={{ maxWidth: 1640, width: "100%" }}>
        <div
          style={{
            fontSize: 18,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: C.purpleAccent,
            marginBottom: 14,
            fontWeight: 600,
            ...label,
          }}
        >
          Measured Impact
        </div>

        <h2
          style={{
            fontSize: 56,
            fontWeight: 800,
            color: C.purpleDeeper,
            marginBottom: 36,
            lineHeight: 1.1,
            ...headline,
          }}
        >
          This Is Measurable Now — Not Theoretical
        </h2>

        <div style={{ display: "flex", gap: 24, marginBottom: 28 }}>
          <StatCard
            value={v90}
            suffix="%"
            label={"Consulting &\nArchitecture"}
            style={card1}
          />
          <StatCard
            value={v95}
            suffix="%"
            label={"Business\nAnalysis"}
            style={card2}
          />
          <StatCard
            value={v75}
            suffix="%"
            label={"Data\nEngineering"}
            style={card3}
          />
          <StatCard
            value={v76}
            suffix="%"
            prefix="~"
            label={"Total Project\nCost Reduction"}
            style={card4}
          />
        </div>

        {/* Capacity bar */}
        <div
          style={{
            background: C.white,
            border: `1px solid ${C.border}`,
            borderRadius: 20,
            padding: "28px 36px",
            display: "flex",
            alignItems: "center",
            gap: 36,
            boxShadow: "0 6px 24px rgba(107,45,139,0.09)",
            ...capacityBar,
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: C.purpleDeep,
                marginBottom: 10,
              }}
            >
              Same Team · More Projects
            </div>
            <div
              style={{
                fontSize: 22,
                color: C.textMid,
                lineHeight: 1.5,
                marginBottom: 10,
              }}
            >
              The same team that previously completed{" "}
              <strong>1 engagement in 4 months</strong> can take on{" "}
              <strong>3× more</strong> comparable engagements in the same window.
            </div>
            <div
              style={{
                fontSize: 18,
                color: C.textLight,
                fontStyle: "italic",
              }}
            >
              ~$105,000 → ~$25,000 per engagement
            </div>
          </div>

          {/* Dot visualization */}
          <div
            style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                background: C.purpleDark,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: 800,
                color: C.white,
              }}
            >
              1×
            </div>
            <div style={{ fontSize: 28, color: C.textLight, fontWeight: 300 }}>→</div>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: C.purpleAccent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  fontWeight: 800,
                  color: C.white,
                }}
              >
                +
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
