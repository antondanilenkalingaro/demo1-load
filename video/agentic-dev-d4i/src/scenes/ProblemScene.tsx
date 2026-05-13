import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp } from "../lib/animations";

const ProblemCard: React.FC<{
  icon: string;
  title: string;
  body: string;
  style?: React.CSSProperties;
}> = ({ icon, title, body, style }) => (
  <div
    style={{
      flex: 1,
      background: C.white,
      border: `1px solid ${C.border}`,
      borderRadius: 20,
      padding: "36px 32px",
      boxShadow: "0 6px 24px rgba(107,45,139,0.10)",
      borderTop: `5px solid ${C.purpleAccent}`,
      ...style,
    }}
  >
    <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>
    <div
      style={{
        fontSize: 26,
        fontWeight: 700,
        color: C.purpleDeep,
        marginBottom: 14,
        lineHeight: 1.25,
      }}
    >
      {title}
    </div>
    <div
      style={{
        fontSize: 22,
        color: C.textMid,
        lineHeight: 1.6,
      }}
    >
      {body}
    </div>
  </div>
);

export const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = fadeIn(frame, fps, 3);
  const headline = fadeUp(frame, fps, 8);
  const sub = fadeUp(frame, fps, 18);
  const card1 = fadeUp(frame, fps, 30);
  const card2 = fadeUp(frame, fps, 48);
  const card3 = fadeUp(frame, fps, 66);
  const callout = fadeUp(frame, fps, 86);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: C.offWhite,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "80px 100px 60px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Left accent bar */}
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

      <div style={{ maxWidth: 1600, width: "100%" }}>
        <div
          style={{
            fontSize: 18,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: C.purpleAccent,
            marginBottom: 16,
            fontWeight: 600,
            ...label,
          }}
        >
          The Problem
        </div>

        <h2
          style={{
            fontSize: 68,
            fontWeight: 800,
            color: C.purpleDeeper,
            lineHeight: 1.1,
            marginBottom: 20,
            ...headline,
          }}
        >
          Knowledge That Never Compounds
        </h2>

        <p
          style={{
            fontSize: 26,
            color: C.textMid,
            lineHeight: 1.55,
            marginBottom: 40,
            maxWidth: 900,
            ...sub,
          }}
        >
          Every analytics engagement starts the same way — and the same weeks
          disappear into familiar territory.
        </p>

        <div style={{ display: "flex", gap: 28, marginBottom: 36 }}>
          <ProblemCard
            icon="🔒"
            title="Knowledge locked in heads"
            body="Domain expertise lives in engineers who built the last version, in documentation nobody updates, in retrospectives filed and forgotten."
            style={card1}
          />
          <ProblemCard
            icon="⏱"
            title="Every project starts from zero"
            body="KPI definitions exist in four spreadsheets contradicting each other in three. Transformation logic that someone already built gets rebuilt from scratch."
            style={card2}
          />
          <ProblemCard
            icon="💸"
            title="Real cost: time, budget, patience"
            body="Business stakeholders expected insights weeks ago. The medallion pipeline takes shape slowly, painstakingly — from scratch, again."
            style={card3}
          />
        </div>

        <div
          style={{
            fontSize: 26,
            fontWeight: 700,
            color: C.purpleDeep,
            padding: "22px 32px",
            background: C.purpleLight,
            borderRadius: 12,
            borderLeft: `5px solid ${C.purpleDark}`,
            ...callout,
          }}
        >
          The bottleneck isn't engineering effort — it's knowledge retrieval.
        </div>
      </div>
    </div>
  );
};
