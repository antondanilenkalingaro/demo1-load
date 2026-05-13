import React from "react";
import { TransitionSeries } from "@remotion/transitions";
import { linearTiming } from "@remotion/transitions";
import { metallicSwoosh } from "./transitions/MetallicSwoosh";
import { zoomThrough } from "./transitions/ZoomThrough";
import { slideFromRight } from "./transitions/SlideFromRight";
import { HookScene } from "./scenes/HookScene";
import { ProblemScene } from "./scenes/ProblemScene";
import { SystemScene } from "./scenes/SystemScene";
import { SDLCScene } from "./scenes/SDLCScene";
import { PhasePair1Scene } from "./scenes/PhasePair1Scene";
import { PhasePair2Scene } from "./scenes/PhasePair2Scene";
import { PhasePair3Scene } from "./scenes/PhasePair3Scene";
import { FlywheelScene } from "./scenes/FlywheelScene";
import { ImpactScene } from "./scenes/ImpactScene";
import { CTAScene } from "./scenes/CTAScene";

// 0.7s transitions at 30fps
const T_MAIN = linearTiming({ durationInFrames: 21 });
const T_PHASE = linearTiming({ durationInFrames: 21 });
const T_CTA = linearTiming({ durationInFrames: 21 });

// Scene durations designed so total = 2700 frames (90s at 30fps)
// sum(durations) - 9 transitions × 21 = 2700
// sum = 2889

export const MainPromo: React.FC = () => {
  return (
    <TransitionSeries>
      {/* 1. Hook — 300 frames (10s) */}
      <TransitionSeries.Sequence durationInFrames={300}>
        <HookScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={zoomThrough()} timing={T_MAIN} />

      {/* 2. Problem — 360 frames (12s) */}
      <TransitionSeries.Sequence durationInFrames={360}>
        <ProblemScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={zoomThrough()} timing={T_MAIN} />

      {/* 3. System Architecture — 270 frames (9s) */}
      <TransitionSeries.Sequence durationInFrames={270}>
        <SystemScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={zoomThrough()} timing={T_MAIN} />

      {/* 4. SDLC Overview — 300 frames (10s) */}
      <TransitionSeries.Sequence durationInFrames={300}>
        <SDLCScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={slideFromRight()} timing={T_PHASE} />

      {/* 5. Phases 1-2 — 240 frames (8s) */}
      <TransitionSeries.Sequence durationInFrames={240}>
        <PhasePair1Scene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={slideFromRight()} timing={T_PHASE} />

      {/* 6. Phases 3-4 — 240 frames (8s) */}
      <TransitionSeries.Sequence durationInFrames={240}>
        <PhasePair2Scene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={slideFromRight()} timing={T_PHASE} />

      {/* 7. Phases 5-6 — 240 frames (8s) */}
      <TransitionSeries.Sequence durationInFrames={240}>
        <PhasePair3Scene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={zoomThrough()} timing={T_MAIN} />

      {/* 8. Flywheel — 270 frames (9s) */}
      <TransitionSeries.Sequence durationInFrames={270}>
        <FlywheelScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={slideFromRight()} timing={T_MAIN} />

      {/* 9. Impact Metrics — 390 frames (13s) */}
      <TransitionSeries.Sequence durationInFrames={390}>
        <ImpactScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={metallicSwoosh()} timing={T_CTA} />

      {/* 10. CTA — 279 frames (~9.3s) */}
      <TransitionSeries.Sequence durationInFrames={279}>
        <CTAScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
