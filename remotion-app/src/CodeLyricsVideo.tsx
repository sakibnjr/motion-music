import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BEAT_DROP_SEC,
  CODE_LINES,
  CodeLine,
  TOTAL_DURATION_SEC,
  TokenType,
} from './lyrics';
import { EYE_ASCII_DARK, EYE_ASCII_LIGHT } from './eyeAscii';

const LINE_HEIGHT = 96;
const FONT_SIZE = 42;
const CHAR_WIDTH = 25.2;
const INDENT_PX = 42;
const GUTTER_WIDTH = 86;

// Act 1: Warm Cream Parchment + Burgundy / Plum / Burnt Amber
const CREAM_PALETTE: Record<TokenType, string> = {
  keyword: '#9f234b',
  func: '#6d3596',
  param: '#9c5a74',
  string: '#c95c1e',
  plain: '#241a18',
  comment: '#a08c84',
};

// Act 2: Obsidian Velvet + Neon Rose / Warm Amber / Lavender
const NOIR_PALETTE: Record<TokenType, string> = {
  keyword: '#ff4d8d',
  func: '#ffb86c',
  param: '#c490ff',
  string: '#fda4c8',
  plain: '#faf2f7',
  comment: '#7e6885',
};

function getLineFullText(line: CodeLine): string {
  return line.tokens.map((t) => t.text).join('');
}

function getVisibleCharsForLine(line: CodeLine, timeSec: number): number {
  const fullLen = getLineFullText(line).length;
  if (line.preTyped) return fullLen;
  if (line.isBlank) return 0;
  if (timeSec < line.startSec) return 0;
  if (timeSec >= line.endSec) return fullLen;

  const progress =
    (timeSec - line.startSec) / Math.max(0.01, line.endSec - line.startSec);
  const eased = Easing.bezier(0.22, 0.1, 0.25, 1)(progress);
  return Math.min(fullLen, Math.max(1, Math.floor(eased * fullLen + 0.5)));
}

function getActiveLineIndex(timeSec: number): number {
  let active = 1;
  for (let i = 0; i < CODE_LINES.length; i++) {
    const line = CODE_LINES[i];
    if (line.preTyped) continue;
    if (timeSec >= line.startSec) {
      active = i;
    }
  }
  return active;
}

function formatTimer(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const CodeLyricsVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const timeSec = frame / fps;

  const isDark = timeSec >= BEAT_DROP_SEC;
  const darkDropFrame = Math.round(BEAT_DROP_SEC * fps);
  const sinceDrop = Math.max(0, frame - darkDropFrame);

  // Smooth elastic swing when beat drops (0 -> 1)
  const dropSpring = isDark
    ? spring({
        frame: sinceDrop,
        fps,
        config: { damping: 12, stiffness: 130, mass: 0.9 },
      })
    : 0;

  // Expanding shockwave ring right on beat drop
  const ringProgress = isDark
    ? interpolate(sinceDrop, [0, 26], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 0;
  const ringOpacity = isDark
    ? interpolate(sinceDrop, [0, 5, 26], [0.75, 0.45, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Subtle rhythmic beat pulse after 14.60s (~96 BPM => ~0.625s per beat)
  const beatPhase = isDark ? ((timeSec - BEAT_DROP_SEC) % 0.625) / 0.625 : 0;
  const beatKick = isDark ? Math.pow(Math.max(0, 1 - beatPhase * 2.8), 2) : 0;

  // Smooth active line vertical tracking
  const rawActiveIdx = getActiveLineIndex(timeSec);
  let smoothLineIdx = 1;
  for (let i = 1; i < CODE_LINES.length; i++) {
    const line = CODE_LINES[i];
    const transitionDur = 0.36;
    if (timeSec >= line.startSec) {
      const t = Math.min(1, (timeSec - line.startSec) / transitionDur);
      smoothLineIdx = i - 1 + Easing.out(Easing.cubic)(t);
    }
  }

  // Horizontal caret position for subtle parallax pan
  const activeLine = CODE_LINES[rawActiveIdx];
  const activeChars = getVisibleCharsForLine(activeLine, timeSec);
  const caretX =
    GUTTER_WIDTH + activeLine.indent * INDENT_PX + activeChars * CHAR_WIDTH;

  // Keep lines centered nicely inside 1080px vertical Reels frame
  const camTargetX = Math.min(48, Math.max(-120, -(caretX - width * 0.56) * 0.28));
  const camTargetY = -(smoothLineIdx * LINE_HEIGHT - height * 0.48);

  // Multi-angle cinematic camera choreography — smoothly shifts 3D angle every 2-3 lyric lines
  const CAMERA_SHOTS = [
    { sec: 0.0, dur: 0.01, rx: 7.0, ry: 8.5, rz: 2.5, zoom: 1.0 },       // Opening hook
    { sec: 3.65, dur: 1.05, rx: 11.5, ry: -8.0, rz: -2.4, zoom: 1.05 },  // "messing with my heart"
    { sec: 7.7, dur: 1.1, rx: 4.5, ry: 6.5, rz: 1.8, zoom: 0.99 },       // "spend my life / drowning"
    { sec: 14.6, dur: 0.55, rx: 12.5, ry: -11.5, rz: -3.2, zoom: 1.08 }, // BEAT DROP whip-swing
    { sec: 18.2, dur: 1.0, rx: 8.5, ry: 9.5, rz: 2.6, zoom: 1.03 },      // "while you.mess_with" + LoopError
    { sec: 22.25, dur: 1.1, rx: 10.5, ry: -6.5, rz: -1.8, zoom: 1.05 },  // "for life in forever"
    { sec: 25.9, dur: 1.2, rx: 6.0, ry: -1.8, rz: -0.4, zoom: 1.02 },    // Finale settle on "return"
  ];

  let baseRx = CAMERA_SHOTS[0].rx;
  let baseRy = CAMERA_SHOTS[0].ry;
  let baseRz = CAMERA_SHOTS[0].rz;
  let baseZoom = CAMERA_SHOTS[0].zoom;

  for (let i = 1; i < CAMERA_SHOTS.length; i++) {
    const shot = CAMERA_SHOTS[i];
    if (timeSec >= shot.sec) {
      const progress = Math.min(1, (timeSec - shot.sec) / shot.dur);
      const ease = Easing.inOut(Easing.cubic)(progress);
      baseRx = baseRx + (shot.rx - baseRx) * ease;
      baseRy = baseRy + (shot.ry - baseRy) * ease;
      baseRz = baseRz + (shot.rz - baseRz) * ease;
      baseZoom = baseZoom + (shot.zoom - baseZoom) * ease;
    }
  }

  const rotX = baseRx + Math.sin(timeSec * 0.65) * 0.9;
  const rotY = baseRy + Math.cos(timeSec * 0.52) * 1.1;
  const rotZ = baseRz + Math.sin(timeSec * 0.45) * 0.4;
  const stageScale =
    baseZoom + (isDark ? beatKick * 0.015 : 0) + (isDark ? (1 - dropSpring) * 0.06 : 0);

  // Final terminal output card after "return 'my only prayer'"
  const showOutputCard = timeSec >= 27.6;
  const outputSpring = showOutputCard
    ? spring({
        frame: frame - Math.round(27.6 * fps),
        fps,
        config: { damping: 14, stiffness: 170, mass: 0.8 },
      })
    : 0;

  // Audio volume fade out on last 1.2s
  const audioVolume = interpolate(
    timeSec,
    [0, 0.15, TOTAL_DURATION_SEC - 1.3, TOTAL_DURATION_SEC],
    [0.85, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Final visual fade out on last 0.6s
  const endFade = interpolate(
    timeSec,
    [TOTAL_DURATION_SEC - 0.6, TOTAL_DURATION_SEC],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const palette = isDark ? NOIR_PALETTE : CREAM_PALETTE;
  const caretOpacity = 0.72 + 0.28 * Math.sin(timeSec * 12);
  const progressPct = Math.min(100, (timeSec / TOTAL_DURATION_SEC) * 100);

  // Mini equalizer bars for top HUD
  const eqBars = [0.45, 0.8, 0.6, 0.95, 0.5, 0.72];

  return (
    <AbsoluteFill
      style={{
        background: isDark
          ? 'radial-gradient(ellipse at 50% 45%, #1d0c24 0%, #0d0612 52%, #050208 100%)'
          : 'radial-gradient(ellipse at 50% 42%, #fdf9f4 0%, #f5ece2 56%, #eadccf 100%)',
        overflow: 'hidden',
        fontFamily:
          "'JetBrains Mono', 'Cascadia Code', 'Cascadia Mono', 'Consolas', monospace",
        opacity: endFade,
      }}
    >
      {/* Synced Audio */}
      <Audio src={staticFile('your_eyes.mp3')} volume={audioVolume} />

      {/* Subtle Architectural Dot-Grid Background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: isDark
            ? 'radial-gradient(rgba(255, 110, 168, 0.14) 1.5px, transparent 1.5px)'
            : 'radial-gradient(rgba(159, 35, 75, 0.1) 1.5px, transparent 1.5px)',
          backgroundSize: '42px 42px',
          backgroundPosition: `${Math.sin(timeSec * 0.2) * 12}px ${-timeSec * 16}px`,
          opacity: isDark ? 0.65 : 0.7,
          pointerEvents: 'none',
        }}
      />

      {/* Ambient Floating Bokeh Orbs */}
      <div
        style={{
          position: 'absolute',
          width: '720px',
          height: '720px',
          borderRadius: '50%',
          left: `${180 + Math.sin(timeSec * 0.4) * 90}px`,
          top: `${360 + Math.cos(timeSec * 0.35) * 110}px`,
          background: isDark
            ? `radial-gradient(circle, rgba(255, 61, 127, ${0.22 + beatKick * 0.14}) 0%, transparent 68%)`
            : 'radial-gradient(circle, rgba(224, 122, 95, 0.14) 0%, transparent 68%)',
          filter: 'blur(40px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '680px',
          height: '680px',
          borderRadius: '50%',
          right: `${-100 + Math.cos(timeSec * 0.3) * 80}px`,
          bottom: `${280 + Math.sin(timeSec * 0.42) * 90}px`,
          background: isDark
            ? `radial-gradient(circle, rgba(139, 92, 246, ${0.2 + beatKick * 0.1}) 0%, transparent 68%)`
            : 'radial-gradient(circle, rgba(159, 35, 75, 0.09) 0%, transparent 68%)',
          filter: 'blur(50px)',
          pointerEvents: 'none',
        }}
      />

      {/* Background ASCII Art of eye.jpeg (replaces YOUR EYES watermark) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          opacity: isDark ? 0.27 + beatKick * 0.08 : 0.21,
          transform: `translateY(${Math.sin(timeSec * 0.35) * 14}px) scale(${1.02 + (isDark ? beatKick * 0.025 : 0)})`,
          WebkitMaskImage:
            'radial-gradient(ellipse 78% 58% at 50% 50%, black 48%, transparent 94%)',
          maskImage:
            'radial-gradient(ellipse 78% 58% at 50% 50%, black 48%, transparent 94%)',
        }}
      >
        <pre
          style={{
            margin: 0,
            fontFamily:
              "'JetBrains Mono', 'Cascadia Mono', 'Consolas', monospace",
            fontSize: '16px',
            lineHeight: 0.96,
            letterSpacing: '0.06em',
            fontWeight: 600,
            color: isDark ? '#ff79b0' : '#7a2542',
            textShadow: isDark
              ? '0 0 12px rgba(255, 77, 141, 0.45)'
              : 'none',
            whiteSpace: 'pre',
            userSelect: 'none',
          }}
        >
          {isDark ? EYE_ASCII_DARK : EYE_ASCII_LIGHT}
        </pre>
      </div>

      {/* Beat Drop Shockwave Ring */}
      {ringOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: `${180 + ringProgress * 1500}px`,
            height: `${180 + ringProgress * 1500}px`,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: `4px solid rgba(255, 77, 141, ${ringOpacity})`,
            boxShadow: `0 0 60px rgba(255, 77, 141, ${ringOpacity * 0.7})`,
            pointerEvents: 'none',
            zIndex: 15,
          }}
        />
      )}

      {/* Top Glassmorphic Reels HUD (Inside IG Top Safe Zone: 130px from top) */}
      <div
        style={{
          position: 'absolute',
          top: '128px',
          left: '64px',
          right: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 28px',
          borderRadius: '24px',
          background: isDark
            ? 'rgba(28, 14, 36, 0.62)'
            : 'rgba(255, 250, 245, 0.72)',
          border: isDark
            ? '1px solid rgba(255, 77, 141, 0.25)'
            : '1px solid rgba(159, 35, 75, 0.14)',
          boxShadow: isDark
            ? '0 12px 40px rgba(0, 0, 0, 0.45)'
            : '0 10px 30px rgba(120, 70, 60, 0.08)',
          backdropFilter: 'blur(14px)',
          zIndex: 25,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Pulsing Live Dot */}
          <span
            style={{
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              backgroundColor: isDark ? '#ff4d8d' : '#b8325a',
              boxShadow: isDark
                ? `0 0 ${12 + beatKick * 14}px #ff4d8d`
                : '0 0 8px rgba(184, 50, 90, 0.45)',
              display: 'inline-block',
            }}
          />
          <span
            style={{
              fontSize: '26px',
              fontWeight: 600,
              color: isDark ? '#f8e7f1' : '#3a2422',
              letterSpacing: '0.01em',
            }}
          >
            your_eyes.py
          </span>
        </div>

        {/* Mini Animated Equalizer + Timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '5px',
              height: '26px',
            }}
          >
            {eqBars.map((base, idx) => {
              const wave = Math.abs(
                Math.sin(timeSec * (isDark ? 9.5 : 4.2) + idx * 1.3)
              );
              const h = 6 + (base * 14 + (isDark ? beatKick * 8 : 0)) * (0.4 + 0.6 * wave);
              return (
                <div
                  key={idx}
                  style={{
                    width: '4.5px',
                    height: `${Math.min(26, h)}px`,
                    borderRadius: '3px',
                    backgroundColor: isDark ? '#ff6aa2' : '#a8365b',
                    opacity: isDark ? 0.9 : 0.7,
                  }}
                />
              );
            })}
          </div>
          <span
            style={{
              fontSize: '22px',
              fontWeight: 500,
              color: isDark ? '#b89ec4' : '#8a6f68',
            }}
          >
            {formatTimer(timeSec)}
          </span>
        </div>
      </div>

      {/* 3D Kinetic Code Stage */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          perspective: '1250px',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'flex-start',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '1800px',
            height: '2800px',
            transformOrigin: '540px 960px',
            transform: `
              scale(${stageScale})
              rotateX(${rotX}deg)
              rotateY(${rotY}deg)
              rotateZ(${rotZ}deg)
              translate3d(${camTargetX}px, ${camTargetY}px, 0px)
            `,
          }}
        >
          {CODE_LINES.map((line, idx) => {
            const visibleChars = getVisibleCharsForLine(line, timeSec);
            const hasStarted = line.preTyped || timeSec >= line.startSec;
            if (!hasStarted && !line.isBlank) {
              return null;
            }

            const dist = Math.abs(idx - smoothLineIdx);
            const isActive = idx === rawActiveIdx;

            const blurPx =
              dist < 0.35
                ? 0
                : interpolate(dist, [0.35, 1.3, 2.8, 5.0], [0, 1.1, 2.8, 5.4], {
                    extrapolateRight: 'clamp',
                  });

            const lineOpacity =
              dist < 0.35
                ? 1
                : interpolate(dist, [0.35, 1.3, 2.8, 5.0], [1, 0.74, 0.42, 0.16], {
                    extrapolateRight: 'clamp',
                  });

            let remaining = visibleChars;
            const renderedTokens: Array<{
              text: string;
              type: TokenType;
              tokenIdx: number;
            }> = [];

            for (let tIdx = 0; tIdx < line.tokens.length; tIdx++) {
              const tok = line.tokens[tIdx];
              if (remaining <= 0) break;
              const slice = tok.text.slice(0, remaining);
              renderedTokens.push({
                text: slice,
                type: tok.type,
                tokenIdx: tIdx,
              });
              remaining -= slice.length;
            }

            const showPill = line.pill && timeSec >= line.pill.appearSec;
            const pillSpring = showPill
              ? spring({
                  frame: frame - Math.round(line.pill!.appearSec * fps),
                  fps,
                  config: { damping: 13, stiffness: 200, mass: 0.65 },
                })
              : 0;

            return (
              <div
                key={line.lineNumber}
                style={{
                  position: 'absolute',
                  top: idx * LINE_HEIGHT,
                  left: -260,
                  width: '2200px',
                  height: LINE_HEIGHT,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: '310px',
                  background: isActive
                    ? isDark
                      ? 'linear-gradient(90deg, rgba(255, 77, 141, 0.04) 0%, rgba(255, 77, 141, 0.18) 38%, rgba(139, 92, 246, 0.12) 72%, transparent 100%)'
                      : 'linear-gradient(90deg, rgba(159, 35, 75, 0.03) 0%, rgba(180, 60, 95, 0.11) 38%, rgba(201, 92, 30, 0.06) 72%, transparent 100%)'
                    : 'transparent',
                  borderLeft: isActive
                    ? isDark
                      ? '5px solid #ff4d8d'
                      : '5px solid #a82952'
                    : '5px solid transparent',
                  filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                  opacity: lineOpacity,
                }}
              >
                {/* Gutter Line Number */}
                <span
                  style={{
                    width: GUTTER_WIDTH,
                    paddingRight: '26px',
                    textAlign: 'right',
                    fontSize: '26px',
                    fontStyle: 'italic',
                    color: isDark
                      ? isActive
                        ? '#ff7aa8'
                        : '#5a4466'
                      : isActive
                      ? '#a82952'
                      : '#b8a298',
                    flexShrink: 0,
                  }}
                >
                  {String(line.lineNumber).padStart(2, '0')}
                </span>

                {/* Code Text + Caret + Inline Pill */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginLeft: line.indent * INDENT_PX,
                    fontSize: `${FONT_SIZE}px`,
                    lineHeight: 1,
                    whiteSpace: 'pre',
                    letterSpacing: '-0.015em',
                  }}
                >
                  {renderedTokens.map((rt, i) => {
                    const isUnderlined =
                      showPill && line.pill?.underlineTokenIndex === rt.tokenIdx;
                    return (
                      <span
                        key={i}
                        style={{
                          color: palette[rt.type],
                          fontWeight: rt.type === 'keyword' ? 700 : 500,
                          fontStyle:
                            rt.type === 'param' || rt.type === 'comment'
                              ? 'italic'
                              : 'normal',
                          textShadow: isDark
                            ? rt.type === 'keyword'
                              ? '0 0 20px rgba(255, 77, 141, 0.45)'
                              : rt.type === 'func'
                              ? '0 0 18px rgba(255, 184, 108, 0.35)'
                              : '0 0 10px rgba(255, 220, 240, 0.12)'
                            : 'none',
                          textDecoration: isUnderlined
                            ? 'underline wavy #ff4d6d'
                            : 'none',
                          textUnderlineOffset: isUnderlined ? '8px' : undefined,
                          textDecorationThickness: isUnderlined ? '3px' : undefined,
                        }}
                      >
                        {rt.text}
                      </span>
                    );
                  })}

                  {/* Glowing Caret */}
                  {isActive && !line.isBlank && (
                    <span
                      style={{
                        display: 'inline-block',
                        width: '4px',
                        height: '52px',
                        marginLeft: '4px',
                        borderRadius: '2px',
                        backgroundColor: isDark ? '#ff4d8d' : '#a82952',
                        opacity: caretOpacity,
                        boxShadow: isDark
                          ? '0 0 14px #ff4d8d, 0 0 28px rgba(255, 77, 141, 0.8)'
                          : '0 0 8px rgba(168, 41, 82, 0.4)',
                      }}
                    />
                  )}

                  {/* Inline Floating Pill (Heart / Warn / Spark) */}
                  {showPill && line.pill && (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginLeft: '20px',
                        padding: '8px 18px',
                        borderRadius: '999px',
                        fontSize: '22px',
                        fontWeight: 600,
                        background:
                          line.pill.icon === 'warn'
                            ? 'rgba(185, 28, 72, 0.38)'
                            : line.pill.icon === 'spark'
                            ? 'rgba(255, 184, 108, 0.22)'
                            : 'rgba(159, 35, 75, 0.1)',
                        border:
                          line.pill.icon === 'warn'
                            ? '1px solid rgba(255, 92, 138, 0.5)'
                            : line.pill.icon === 'spark'
                            ? '1px solid rgba(255, 184, 108, 0.45)'
                            : '1px solid rgba(159, 35, 75, 0.24)',
                        color:
                          line.pill.icon === 'warn'
                            ? '#ffb3c6'
                            : line.pill.icon === 'spark'
                            ? '#ffd199'
                            : '#9f234b',
                        transform: `translateX(${(1 - pillSpring) * 20}px) scale(${0.9 + pillSpring * 0.1})`,
                        opacity: pillSpring,
                      }}
                    >
                      <span>
                        {line.pill.icon === 'heart'
                          ? '♥'
                          : line.pill.icon === 'warn'
                          ? '⚠'
                          : '✦'}
                      </span>
                      <span>{line.pill.text}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Terminal Output Card that rises cleanly at the finale (27.6s+) */}
      {showOutputCard && (
        <div
          style={{
            position: 'absolute',
            bottom: '340px',
            left: '80px',
            right: '80px',
            padding: '24px 32px',
            borderRadius: '22px',
            background: 'rgba(30, 12, 38, 0.78)',
            border: '1px solid rgba(255, 184, 108, 0.38)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
            backdropFilter: 'blur(16px)',
            transform: `translateY(${(1 - outputSpring) * 40}px)`,
            opacity: outputSpring,
            zIndex: 25,
          }}
        >
          <div
            style={{
              fontSize: '20px',
              textTransform: 'uppercase',
              letterSpacing: '0.14em',
              color: '#ffb86c',
              marginBottom: '8px',
              fontWeight: 700,
            }}
          >
            ▶ Output
          </div>
          <div
            style={{
              fontSize: '30px',
              color: '#fce7f3',
              fontStyle: 'italic',
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            “drowning in your eyes — it’s my only prayer”
          </div>
        </div>
      )}

      {/* Bottom Reels Song Bar (Above IG bottom safe zone: 195px from bottom) */}
      <div
        style={{
          position: 'absolute',
          bottom: '190px',
          left: '76px',
          right: '76px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          zIndex: 25,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '24px',
            fontWeight: 500,
            color: isDark ? 'rgba(248, 225, 240, 0.78)' : 'rgba(72, 42, 40, 0.72)',
          }}
        >
          <span>♪ Barney Sku — Your Eyes</span>
          <span
            style={{
              fontSize: '20px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: isDark ? '#ff7aa8' : '#9f234b',
              fontWeight: 700,
            }}
          >
            {isDark ? 'DARK // BEAT' : 'INTRO'}
          </span>
        </div>

        {/* Sleek Progress Track */}
        <div
          style={{
            width: '100%',
            height: '5px',
            borderRadius: '999px',
            background: isDark
              ? 'rgba(255, 255, 255, 0.12)'
              : 'rgba(120, 60, 70, 0.14)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              borderRadius: '999px',
              background: isDark
                ? 'linear-gradient(90deg, #ff4d8d 0%, #ffb86c 100%)'
                : 'linear-gradient(90deg, #9f234b 0%, #c95c1e 100%)',
              boxShadow: isDark ? '0 0 14px rgba(255, 77, 141, 0.7)' : 'none',
            }}
          />
        </div>
      </div>

      {/* Soft Cinematic Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'radial-gradient(circle at 50% 48%, transparent 45%, rgba(4, 1, 8, 0.72) 100%)'
            : 'radial-gradient(circle at 50% 45%, transparent 55%, rgba(190, 160, 145, 0.28) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
