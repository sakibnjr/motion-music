import React from 'react';
import { Composition } from 'remotion';
import { CodeLyricsVideo } from './CodeLyricsVideo';
import { FPS, TOTAL_DURATION_SEC } from './lyrics';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="YourEyes"
      component={CodeLyricsVideo}
      durationInFrames={Math.round(TOTAL_DURATION_SEC * FPS)}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
