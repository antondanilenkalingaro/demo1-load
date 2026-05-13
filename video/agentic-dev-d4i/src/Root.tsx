import "./index.css";
import { Composition } from "remotion";
import { MainPromo } from "./MainPromo";

// 90 seconds × 30 fps = 2700 frames
// sum(scene_durations) - 9 transitions × 21 frames = 2889 - 189 = 2700
const DURATION = 2700;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainPromo"
        component={MainPromo}
        durationInFrames={DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
