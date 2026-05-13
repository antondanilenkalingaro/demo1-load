import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp } from "../lib/animations";
import { PhaseCard } from "./PhaseCard";

export const PhasePair2Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = fadeIn(frame, fps, 3);
  const headline = fadeUp(frame, fps, 8);
  const card1 = fadeUp(frame, fps, 20);
  const card2 = fadeUp(frame, fps, 36);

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
          The Workflow · Phases 3 – 4
        </div>

        <h2
          style={{
            fontSize: 62,
            fontWeight: 800,
            color: C.purpleDeeper,
            marginBottom: 32,
            ...headline,
          }}
        >
          Implementation &amp; Testing
        </h2>

        <div style={{ display: "flex", gap: 36 }}>
          <PhaseCard
            phase={{
              num: "3",
              name: "Implementation",
              title: "AI Generates, D4I Scaffolds",
              d4i: "Pipeline Templates — Bronze / Silver / Gold",
              client: "Source Tables & Business Rules",
              output: "PySpark Pipelines — all medallion layers",
              stat: "Months of pipeline development → weeks",
            }}
            style={card1}
          />
          <PhaseCard
            phase={{
              num: "4",
              name: "Testing",
              title: "AI Covers, D4I Specifies",
              d4i: "Validation Rules & Known Edge Cases",
              client: "Actual Production Data",
              output: "Test Suite & Data Quality Checks",
              stat: "Dedicated QA sprint → a byproduct of implementation",
            }}
            style={card2}
          />
        </div>
      </div>
    </div>
  );
};
