import React from "react";
import { C } from "../lib/colors";

export interface PhaseData {
  num: string;
  name: string;
  title: string;
  d4i: string;
  client: string;
  output: string;
  stat: string;
}

export const PhaseCard: React.FC<{
  phase: PhaseData;
  style?: React.CSSProperties;
}> = ({ phase, style }) => (
  <div
    style={{
      flex: 1,
      background: C.white,
      border: `1px solid ${C.border}`,
      borderRadius: 20,
      padding: "32px 28px",
      boxShadow: "0 6px 24px rgba(107,45,139,0.09)",
      display: "flex",
      flexDirection: "column",
      gap: 18,
      ...style,
    }}
  >
    {/* Phase badge */}
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div
        style={{
          background: C.purpleDark,
          color: C.white,
          borderRadius: 24,
          padding: "5px 18px 5px 6px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 18,
          fontWeight: 700,
        }}
      >
        <div
          style={{
            background: "rgba(255,255,255,0.2)",
            borderRadius: "50%",
            width: 28,
            height: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            fontWeight: 800,
          }}
        >
          {phase.num}
        </div>
        {phase.name}
      </div>
    </div>

    <div
      style={{
        fontSize: 28,
        fontWeight: 700,
        color: C.purpleDeep,
        lineHeight: 1.2,
      }}
    >
      {phase.title}
    </div>

    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div>
        <div
          style={{
            fontSize: 13,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: C.textLight,
            marginBottom: 6,
            fontWeight: 600,
          }}
        >
          D4I Input
        </div>
        <span
          style={{
            background: C.purpleLight,
            color: C.purpleDeep,
            borderRadius: 20,
            padding: "6px 16px",
            fontSize: 20,
            fontWeight: 600,
            display: "inline-block",
          }}
        >
          {phase.d4i}
        </span>
      </div>

      <div>
        <div
          style={{
            fontSize: 13,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: C.textLight,
            marginBottom: 6,
            fontWeight: 600,
          }}
        >
          Client Input
        </div>
        <span
          style={{
            background: C.greyBg,
            color: C.textMid,
            border: `1px solid ${C.greyBorder}`,
            borderRadius: 20,
            padding: "6px 16px",
            fontSize: 20,
            fontWeight: 600,
            display: "inline-block",
          }}
        >
          {phase.client}
        </span>
      </div>

      <div>
        <div
          style={{
            fontSize: 13,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: C.textLight,
            marginBottom: 6,
            fontWeight: 600,
          }}
        >
          Output
        </div>
        <span
          style={{
            background: C.greenLight,
            color: C.greenDark,
            borderRadius: 20,
            padding: "6px 16px",
            fontSize: 20,
            fontWeight: 600,
            display: "inline-block",
          }}
        >
          {phase.output}
        </span>
      </div>
    </div>

    <div
      style={{
        marginTop: "auto",
        padding: "12px 18px",
        background: C.purpleLight,
        borderRadius: 10,
        borderLeft: `4px solid ${C.purpleAccent}`,
        fontSize: 20,
        fontWeight: 600,
        color: C.purpleDeep,
      }}
    >
      {phase.stat}
    </div>
  </div>
);
