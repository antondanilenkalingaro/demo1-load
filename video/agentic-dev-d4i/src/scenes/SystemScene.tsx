import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp } from "../lib/animations";

const Column: React.FC<{
  label: string;
  labelColor: string;
  bgColor: string;
  items: string[];
  style?: React.CSSProperties;
}> = ({ label, labelColor, bgColor, items, style }) => (
  <div
    style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      gap: 10,
      ...style,
    }}
  >
    <div
      style={{
        fontSize: 14,
        fontWeight: 800,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: labelColor,
        textAlign: "center",
        marginBottom: 6,
      }}
    >
      {label}
    </div>
    {items.map((item, i) => (
      <div
        key={i}
        style={{
          background: bgColor,
          borderRadius: 8,
          padding: "11px 16px",
          fontSize: 18,
          fontWeight: 500,
          color: C.white,
          textAlign: "center",
          lineHeight: 1.3,
        }}
      >
        {item}
      </div>
    ))}
  </div>
);

export const SystemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = fadeIn(frame, fps, 3);
  const headline = fadeUp(frame, fps, 8);

  const colD4i = fadeUp(frame, fps, 18);
  const colAgents = fadeUp(frame, fps, 30);
  const colOut = fadeUp(frame, fps, 42);
  const arrows = fadeIn(frame, fps, 50);
  const footer = fadeIn(frame, fps, 65);

  const diagramTilt = interpolate(Math.min(frame, 35), [0, 35], [6, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: C.offWhite,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "70px 100px 50px",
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
          The System
        </div>

        <h2
          style={{
            fontSize: 62,
            fontWeight: 800,
            color: C.purpleDeeper,
            lineHeight: 1.1,
            marginBottom: 36,
            ...headline,
          }}
        >
          LingAIrian + D4I + Client Data
        </h2>

        {/* 3D perspective diagram */}
        <div
          style={{
            perspective: "1200px",
            perspectiveOrigin: "50% 40%",
          }}
        >
          <div
            style={{
              transform: `rotateX(${diagramTilt}deg)`,
              transformStyle: "preserve-3d",
              display: "flex",
              gap: 0,
              alignItems: "stretch",
              position: "relative",
            }}
          >
            {/* D4I Column */}
            <Column
              label="D4I Knowledge"
              labelColor={C.purpleDark}
              bgColor={C.purpleAccent}
              items={[
                "Source Catalog",
                "Use Case Glossary & KPIs",
                "Common Data Models",
                "Source-to-Target Mappings",
                "Pipeline Templates (B/S/G)",
                "Visualization Templates",
              ]}
              style={{
                ...colD4i,
                flex: "0 0 280px",
              }}
            />

            {/* Arrow D4I → Agents */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 20px",
                flex: "0 0 80px",
                ...arrows,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: 2,
                    height: 60,
                    background: `rgba(107,45,139,0.4)`,
                  }}
                />
                <div style={{ fontSize: 24, color: C.purpleAccent }}>→</div>
                <div
                  style={{
                    width: 2,
                    height: 60,
                    background: `rgba(107,45,139,0.4)`,
                  }}
                />
              </div>
            </div>

            {/* LingAIrian Agents Column */}
            <Column
              label="LingAIrian Agents"
              labelColor={C.purpleDeeper}
              bgColor={C.purpleDeep}
              items={[
                "Requirements Agent",
                "Architecture Agent",
                "Code Generation Agent",
                "Testing Agent",
                "Deployment Agent",
                "Maintenance Agent",
              ]}
              style={{
                ...colAgents,
                flex: "0 0 300px",
              }}
            />

            {/* Arrow Agents → Outputs */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 20px",
                flex: "0 0 80px",
                ...arrows,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: 2,
                    height: 60,
                    background: `rgba(107,45,139,0.4)`,
                  }}
                />
                <div style={{ fontSize: 24, color: C.purpleAccent }}>→</div>
                <div
                  style={{
                    width: 2,
                    height: 60,
                    background: `rgba(107,45,139,0.4)`,
                  }}
                />
              </div>
            </div>

            {/* Deliverables Column */}
            <Column
              label="Deliverables"
              labelColor={C.greenDark}
              bgColor={C.greenMid}
              items={[
                "User Stories & KPI Specs",
                "Data Models & Architecture",
                "PySpark Pipelines (B/S/G)",
                "Test Suites & Quality Checks",
                "IaC Configs & Deployment Plan",
                "Alerts & Optimizations",
              ]}
              style={{
                ...colOut,
                flex: 1,
              }}
            />

            {/* Client Data (bottom of D4I, separate) */}
          </div>
        </div>

        {/* Client data note */}
        <div
          style={{
            marginTop: 28,
            display: "flex",
            gap: 20,
            alignItems: "center",
            ...footer,
          }}
        >
          <div
            style={{
              background: C.teal,
              borderRadius: 8,
              padding: "10px 20px",
              fontSize: 18,
              fontWeight: 600,
              color: C.white,
            }}
          >
            + Client Data Sources
          </div>
          <div
            style={{
              fontSize: 20,
              color: C.textLight,
              fontStyle: "italic",
            }}
          >
            D4I tells LingAIrian <em style={{ color: C.purpleDark }}>how</em>{" "}
            to approach analytics engineering &nbsp;·&nbsp; Client data tells
            it <em style={{ color: C.purpleDark }}>what</em> to work with
          </div>
        </div>
      </div>
    </div>
  );
};
