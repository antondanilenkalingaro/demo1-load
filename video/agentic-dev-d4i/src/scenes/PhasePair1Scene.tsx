import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp } from "../lib/animations";
import { PhaseCard } from "./PhaseCard";

export const PhasePair1Scene: React.FC = () => {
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
          The Workflow · Phases 1 – 2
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
          Requirements &amp; Design
        </h2>

        <div style={{ display: "flex", gap: 36 }}>
          <PhaseCard
            phase={{
              num: "1",
              name: "Requirements",
              title: "AI Extracts, D4I Defines",
              d4i: "KPI Catalog & Business Glossary",
              client: "Stakeholder Briefs & Interview Transcripts",
              output: "User Stories & KPI Specifications",
              stat: "Week of definition workshops → a morning",
            }}
            style={card1}
          />
          <PhaseCard
            phase={{
              num: "2",
              name: "Design",
              title: "AI Proposes, D4I Validates",
              d4i: "Common Data Models + Source-to-Target Mappings",
              client: "Source Schemas & ERDs",
              output: "Data Model & Architecture Proposal",
              stat: "3–4 weeks of modelling → under 1 week",
            }}
            style={card2}
          />
        </div>
      </div>
    </div>
  );
};
