import React from "react";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import { interpolate } from "remotion";

const ZoomThroughPresentation: React.FC<
  TransitionPresentationComponentProps<Record<string, never>>
> = ({ children, presentationDirection, presentationProgress }) => {
  const isEntering = presentationDirection === "entering";

  const scale = isEntering
    ? interpolate(presentationProgress, [0, 1], [1.5, 1])
    : interpolate(presentationProgress, [0, 1], [1, 1.5]);

  const opacity = isEntering
    ? interpolate(presentationProgress, [0, 0.35, 1], [0, 1, 1])
    : interpolate(presentationProgress, [0, 0.65, 1], [1, 1, 0]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        transform: `scale(${scale})`,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};

export const zoomThrough = (): TransitionPresentation<
  Record<string, never>
> => {
  return { component: ZoomThroughPresentation, props: {} };
};
