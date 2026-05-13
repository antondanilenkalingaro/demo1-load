import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp } from "../lib/animations";
import { PhaseCard } from "./PhaseCard";

export const PhasePair3Scene: React.FC = () => {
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
          The Workflow · Phases 5 – 6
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
          Deployment &amp; Maintenance
        </h2>

        <div style={{ display: "flex", gap: 36 }}>
          <PhaseCard
            phase={{
              num: "5",
              name: "Deployment",
              title: "AI Configures, D4I Guides",
              d4i: "Reference Architectures — MS Fabric & Databricks",
              client: "Target Environment Configuration",
              output: "IaC Configs, Deployment Plan & Monitoring Setup",
              stat: "2–3 weeks of environment config → days",
            }}
            style={card1}
          />
          <PhaseCard
            phase={{
              num: "6",
              name: "Maintenance",
              title: "AI Monitors, D4I Evolves",
              d4i: "Known Operational Patterns & Baselines",
              client: "Live Pipeline Metrics & Logs",
              output: "Anomaly Alerts & Optimisation Recommendations",
              stat: "Confirmed resolutions feed back into D4I",
            }}
            style={card2}
          />
        </div>
      </div>
    </div>
  );
};
