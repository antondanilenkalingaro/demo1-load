import React from "react";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import { interpolate } from "remotion";

const SlideFromRightPresentation: React.FC<
  TransitionPresentationComponentProps<Record<string, never>>
> = ({ children, presentationDirection, presentationProgress }) => {
  const isEntering = presentationDirection === "entering";

  const translateX = isEntering
    ? interpolate(presentationProgress, [0, 1], [100, 0])
    : interpolate(presentationProgress, [0, 1], [0, -30]);

  const opacity = isEntering
    ? interpolate(presentationProgress, [0, 0.25, 1], [0, 1, 1])
    : interpolate(presentationProgress, [0, 0.75, 1], [1, 1, 0]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translateX(${translateX}%)`,
        opacity,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};

export const slideFromRight = (): TransitionPresentation<
  Record<string, never>
> => {
  return { component: SlideFromRightPresentation, props: {} };
};
