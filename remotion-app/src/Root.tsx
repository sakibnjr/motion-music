import React from 'react';
import { Composition } from 'remotion';
import { CodeLyricsVideo } from './CodeLyricsVideo';
import { CodeLyricsV2 } from './CodeLyricsV2';
import { FPS, TOTAL_DURATION_SEC } from './lyrics';
import { V2_FPS, V2_TOTAL_SEC } from './lyricsV2';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="YourEyes"
        component={CodeLyricsVideo}
        durationInFrames={Math.round(TOTAL_DURATION_SEC * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="YourEyesV2"
        component={CodeLyricsV2}
        durationInFrames={Math.round(V2_TOTAL_SEC * V2_FPS)}
        fps={V2_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
