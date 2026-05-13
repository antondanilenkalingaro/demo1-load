import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { C } from "../lib/colors";
import { fadeIn, fadeUp, popIn } from "../lib/animations";

export const FlywheelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = fadeIn(frame, fps, 3);
  const headline = fadeUp(frame, fps, 8);

  const node1 = popIn(frame, fps, 18);
  const node2 = popIn(frame, fps, 32);
  const node3 = popIn(frame, fps, 46);
  const node4 = popIn(frame, fps, 60);

  // Arc draw animations: dashoffset from arcLen to 0
  const arcLen = 265;
  const arc1Offset = interpolate(
    Math.max(0, frame - 22),
    [0, 35],
    [arcLen, 0],
    { extrapolateRight: "clamp" }
  );
  const arc2Offset = interpolate(
    Math.max(0, frame - 38),
    [0, 35],
    [arcLen, 0],
    { extrapolateRight: "clamp" }
  );
  const arc3Offset = interpolate(
    Math.max(0, frame - 54),
    [0, 35],
    [arcLen, 0],
    { extrapolateRight: "clamp" }
  );
  const arc4Offset = interpolate(
    Math.max(0, frame - 70),
    [0, 35],
    [arcLen, 0],
    { extrapolateRight: "clamp" }
  );

  const bodyText = fadeIn(frame, fps, 90);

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
      <div
        style={{
          fontSize: 18,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: C.purpleMid,
          marginBottom: 14,
          fontWeight: 600,
          ...label,
        }}
      >
        The Flywheel
      </div>

      <h2
        style={{
          fontSize: 72,
          fontWeight: 800,
          color: C.white,
          textAlign: "center",
          marginBottom: 32,
          ...headline,
        }}
      >
        Knowledge That Compounds
      </h2>

      {/* Flywheel SVG */}
      <svg
        width="560"
        height="420"
        viewBox="0 0 560 420"
        style={{ marginBottom: 20 }}
      >
        <defs>
          <marker
            id="fw-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="3"
            orient="auto"
          >
            <path
              d="M0,0 L0,6 L8,3 z"
              fill="rgba(155,89,182,0.9)"
            />
          </marker>
        </defs>

        {/* Arcs */}
        <path
          d="M 370,75 C 430,75 455,130 455,200"
          fill="none"
          stroke="rgba(155,89,182,0.85)"
          strokeWidth="2.5"
          strokeDasharray={arcLen}
          strokeDashoffset={arc1Offset}
          markerEnd="url(#fw-arrow)"
        />
        <path
          d="M 455,250 C 455,320 400,365 335,370"
          fill="none"
          stroke="rgba(155,89,182,0.85)"
          strokeWidth="2.5"
          strokeDasharray={arcLen}
          strokeDashoffset={arc2Offset}
          markerEnd="url(#fw-arrow)"
        />
        <path
          d="M 225,370 C 155,365 105,320 105,250"
          fill="none"
          stroke="rgba(155,89,182,0.85)"
          strokeWidth="2.5"
          strokeDasharray={arcLen}
          strokeDashoffset={arc3Offset}
          markerEnd="url(#fw-arrow)"
        />
        <path
          d="M 105,150 C 105,80 165,42 240,38"
          fill="none"
          stroke="rgba(155,89,182,0.85)"
          strokeWidth="2.5"
          strokeDasharray={arcLen}
          strokeDashoffset={arc4Offset}
          markerEnd="url(#fw-arrow)"
        />

        {/* Node: Top */}
        <g style={node1}>
          <rect
            x="190"
            y="18"
            width="180"
            height="52"
            rx="12"
            fill="rgba(255,255,255,0.13)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
          />
          <text
            x="280"
            y="40"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="white"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          >
            New Project
          </text>
          <text
            x="280"
            y="58"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="white"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          >
            Begins
          </text>
        </g>

        {/* Node: Right */}
        <g style={node2}>
          <rect
            x="366"
            y="176"
            width="180"
            height="52"
            rx="12"
            fill="rgba(255,255,255,0.13)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
          />
          <text
            x="456"
            y="198"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="white"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          >
            LingAIrian Draws
          </text>
          <text
            x="456"
            y="216"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="white"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          >
            on D4I
          </text>
        </g>

        {/* Node: Bottom */}
        <g style={node3}>
          <rect
            x="150"
            y="350"
            width="260"
            height="52"
            rx="12"
            fill="rgba(255,255,255,0.13)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
          />
          <text
            x="280"
            y="372"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="white"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          >
            Faster Delivery
          </text>
          <text
            x="280"
            y="390"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="white"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          >
            Higher Quality
          </text>
        </g>

        {/* Node: Left */}
        <g style={node4}>
          <rect
            x="14"
            y="176"
            width="180"
            height="52"
            rx="12"
            fill="rgba(255,255,255,0.13)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
          />
          <text
            x="104"
            y="198"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="white"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          >
            D4I Expands
          </text>
          <text
            x="104"
            y="216"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="white"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          >
            &amp; Refines
          </text>
        </g>
      </svg>

      <p
        style={{
          fontSize: 24,
          color: "rgba(255,255,255,0.72)",
          textAlign: "center",
          maxWidth: 740,
          lineHeight: 1.6,
          ...bodyText,
        }}
      >
        Every engagement enriches D4I. New source mappings, KPI variants,
        pipeline edge cases — each addition accelerates every project that
        follows.
      </p>
    </div>
  );
};
