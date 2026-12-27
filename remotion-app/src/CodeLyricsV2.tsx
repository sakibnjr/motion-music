import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BURST_EVENTS,
  V2_BEAT_DROP_SEC,
  V2_LINES,
  V2_TOTAL_SEC,
  V2Line,
  V2TokenType,
} from './lyricsV2';

const LINE_HEIGHT = 76;
const FONT_SIZE = 44;
const CHAR_WIDTH = 26.4;
const INDENT_PX = 48;
const GUTTER_WIDTH = 92;

// Vibrant Neon-Prism Cosmic Syntax Palette
const PALETTE: Record<V2TokenType, string> = {
  keyword: '#c084fc', // Electric Violet
  func: '#5ce1e6',    // Glowing Ice Cyan
  method: '#60a5fa',  // Luminous Sky Blue
  param: '#ffd166',   // Warm Golden Amber
  string: '#fde68a',  // Soft Cream Gold
  pink: '#ff5ea8',    // Hot Rose Magenta
  plain: '#e2e8f0',   // Crisp Snow White
  comment: '#64748b', // Cosmic Slate
};

function getLineText(line: V2Line): string {
  return line.tokens.map((t) => t.text).join('');
}

function getVisibleChars(line: V2Line, timeSec: number): number {
  const len = getLineText(line).length;
  if (line.preTyped) return len;
  if (line.isBlank) return 0;
  if (timeSec < line.startSec) return 0;
  if (timeSec >= line.endSec) return len;
  const p = (timeSec - line.startSec) / Math.max(0.01, line.endSec - line.startSec);
  const eased = Easing.bezier(0.2, 0.08, 0.25, 1)(p);
  return Math.min(len, Math.max(1, Math.floor(eased * len + 0.5)));
}

function getActiveIndex(timeSec: number): number {
  let idx = 1;
  for (let i = 0; i < V2_LINES.length; i++) {
    if (V2_LINES[i].preTyped) continue;
    if (timeSec >= V2_LINES[i].startSec) idx = i;
  }
  return idx;
}

// Deterministic pseudo-random generator so every frame is 100% consistent
function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Pre-generated cosmic starfield particles
const STARS = Array.from({ length: 85 }, (_, i) => ({
  x: seeded(i * 3 + 1) * 1080,
  y: seeded(i * 3 + 2) * 1920,
  size: 1.5 + seeded(i * 3 + 3) * 3.8,
  speedY: 14 + seeded(i * 3 + 4) * 34,
  speedX: (seeded(i * 3 + 5) - 0.5) * 14,
  phase: seeded(i * 3 + 6) * Math.PI * 2,
  color:
    i % 4 === 0
      ? '#ff85c0'
      : i % 4 === 1
      ? '#7dd3fc'
      : i % 4 === 2
      ? '#fde68a'
      : '#ffffff',
}));

export const CodeLyricsV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const timeSec = frame / fps;

  const isBeat = timeSec >= V2_BEAT_DROP_SEC;
  const beatPhase = isBeat ? ((timeSec - V2_BEAT_DROP_SEC) % 0.625) / 0.625 : 0;
  const beatKick = isBeat ? Math.pow(Math.max(0, 1 - beatPhase * 2.8), 2) : 0;

  // Smooth active line vertical index
  const activeIdx = getActiveIndex(timeSec);
  let smoothLineIdx = 1;
  for (let i = 1; i < V2_LINES.length; i++) {
    const l = V2_LINES[i];
    if (l.preTyped) continue;
    if (timeSec >= l.startSec) {
      const t = Math.min(1, (timeSec - l.startSec) / 0.34);
      smoothLineIdx = i - 1 + Easing.out(Easing.cubic)(t);
    }
  }

  // Active caret coordinates in code-sheet space
  const activeLine = V2_LINES[activeIdx];
  const visibleChars = getVisibleChars(activeLine, timeSec);
  const caretXRaw =
    GUTTER_WIDTH + activeLine.indent * INDENT_PX + visibleChars * CHAR_WIDTH;

  let caretX = caretXRaw;
  if (activeIdx > 0) {
    const prev = V2_LINES[activeIdx - 1];
    const prevX =
      GUTTER_WIDTH + prev.indent * INDENT_PX + getLineText(prev).length * CHAR_WIDTH;
    const dt = timeSec - activeLine.startSec;
    if (dt >= 0 && dt < 0.32) {
      caretX = prevX + (caretXRaw - prevX) * Easing.out(Easing.cubic)(dt / 0.32);
    }
  }
  const caretY = smoothLineIdx * LINE_HEIGHT;

  // Dramatic Macro-Zoom + Wide-Pullback + Multi-Angle 3D Camera Rig (Snowman-inspired!)
  // Alternates between intimate close-up macro shots & dramatic wide tilted reveals!
  const SHOTS = [
    { sec: 0.0, dur: 0.01, rx: 10, ry: -10, rz: -2.5, zoom: 1.38, focusBias: 0.56 },   // Close-up opening hook
    { sec: 2.9, dur: 0.85, rx: 14, ry: -15, rz: -4.2, zoom: 0.92, focusBias: 0.36 },   // Wide reveal on "falling for you"
    { sec: 3.7, dur: 0.75, rx: 8, ry: -6, rz: -1.4, zoom: 1.42, focusBias: 0.54 },     // Macro zoom on "messWith"
    { sec: 6.4, dur: 0.95, rx: 12, ry: -13, rz: -3.5, zoom: 1.05, focusBias: 0.44 },   // Mid-wide "stillWannaLove"
    { sec: 7.7, dur: 0.65, rx: 6, ry: -4, rz: -0.8, zoom: 1.52, focusBias: 0.55 },     // Deep macro "i.spend('my life')"
    { sec: 11.2, dur: 1.1, rx: 14, ry: -14, rz: -3.8, zoom: 0.95, focusBias: 0.38 },   // Wide dreamy pull-back on "prayer"
    { sec: 14.6, dur: 0.45, rx: 11, ry: -9, rz: -2.2, zoom: 1.48, focusBias: 0.54 },   // BEAT DROP snap zoom + burst!
    { sec: 17.5, dur: 0.85, rx: 16, ry: -16, rz: -4.8, zoom: 0.9, focusBias: 0.36 },    // Dramatic wide tilt before while-loop
    { sec: 18.3, dur: 0.75, rx: 9, ry: -7, rz: -1.6, zoom: 1.36, focusBias: 0.52 },    // Punch-in on "while (you.messWith)"
    { sec: 20.35, dur: 0.7, rx: 6, ry: -3, rz: -0.6, zoom: 1.58, focusBias: 0.55 },    // Ultra-intimate macro on "i.stillLove(you)"
    { sec: 22.25, dur: 0.95, rx: 13, ry: -12, rz: -3.2, zoom: 1.15, focusBias: 0.46 }, // Sweeping glide "spend('my whole life')"
    { sec: 25.9, dur: 0.9, rx: 7, ry: -5, rz: -1.2, zoom: 1.32, focusBias: 0.56 },     // Hero focus on "return my.onlyPrayer"
    { sec: 27.95, dur: 1.0, rx: 12, ry: -10, rz: -2.6, zoom: 0.92, focusBias: 0.72 },  // Finale grand wide pullback + starburst!
  ];

  let rx = SHOTS[0].rx;
  let ry = SHOTS[0].ry;
  let rz = SHOTS[0].rz;
  let zoom = SHOTS[0].zoom;
  let focusBias = SHOTS[0].focusBias;

  for (let i = 1; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    if (timeSec >= s.sec) {
      const p = Math.min(1, (timeSec - s.sec) / s.dur);
      const e = Easing.inOut(Easing.cubic)(p);
      rx += (s.rx - rx) * e;
      ry += (s.ry - ry) * e;
      rz += (s.rz - rz) * e;
      zoom += (s.zoom - zoom) * e;
      focusBias += (s.focusBias - focusBias) * e;
    }
  }

  // Organic handheld camera float
  const rotX = rx + Math.sin(timeSec * 0.7) * 0.9;
  const rotY = ry + Math.cos(timeSec * 0.55) * 1.1;
  const rotZ = rz + Math.sin(timeSec * 0.48) * 0.45;
  const finalScale = zoom + (isBeat ? beatKick * 0.025 : 0);

  // Camera tracks the caret smoothly (clamped neatly when zoomed out)
  const targetScreenX = width * focusBias;
  const targetScreenY = height * 0.5;
  const panX = targetScreenX - caretX;
  const panY = targetScreenY - caretY;

  // Audio volume fade-out on last 1.2s
  const audioVolume = interpolate(
    timeSec,
    [0, 0.15, V2_TOTAL_SEC - 1.3, V2_TOTAL_SEC],
    [0.85, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Visual fade-out on last 0.7s
  const endFade = interpolate(
    timeSec,
    [V2_TOTAL_SEC - 0.75, V2_TOTAL_SEC],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Typing micro-sparks radiating off the active caret
  const isTypingNow =
    !activeLine.isBlank &&
    timeSec >= activeLine.startSec &&
    timeSec <= activeLine.endSec + 0.2;

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse at 52% 46%, #131632 0%, #090b1a 48%, #03040a 100%)',
        overflow: 'hidden',
        fontFamily:
          "'JetBrains Mono', 'Cascadia Code', 'Cascadia Mono', 'Consolas', monospace",
        opacity: endFade,
      }}
    >
      {/* Synced Audio */}
      <Audio src={staticFile('your_eyes.mp3')} volume={audioVolume} />

      {/* Cosmic Ambient Nebula Glows */}
      <div
        style={{
          position: 'absolute',
          width: '900px',
          height: '900px',
          borderRadius: '50%',
          left: `${120 + Math.sin(timeSec * 0.35) * 120}px`,
          top: `${320 + Math.cos(timeSec * 0.3) * 140}px`,
          background: `radial-gradient(circle, rgba(92, 225, 230, ${0.12 + beatKick * 0.1}) 0%, transparent 66%)`,
          filter: 'blur(60px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '860px',
          height: '860px',
          borderRadius: '50%',
          right: `${-160 + Math.cos(timeSec * 0.28) * 100}px`,
          bottom: `${220 + Math.sin(timeSec * 0.38) * 120}px`,
          background: `radial-gradient(circle, rgba(255, 94, 168, ${0.14 + beatKick * 0.12}) 0%, rgba(139, 92, 246, 0.08) 42%, transparent 70%)`,
          filter: 'blur(65px)',
          pointerEvents: 'none',
        }}
      />

      {/* Drifting Cosmic Stardust / Snow-like Bokeh Field */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}>
        {STARS.map((s, i) => {
          const y = (s.y + timeSec * s.speedY) % (height + 40) - 20;
          const x =
            ((s.x + timeSec * s.speedX + Math.sin(timeSec * 0.8 + s.phase) * 18) %
              (width + 40) +
              (width + 40)) %
              (width + 40) -
            20;
          const twinkle = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(timeSec * 2.8 + s.phase));
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: `${s.size}px`,
                height: `${s.size}px`,
                borderRadius: '50%',
                backgroundColor: s.color,
                opacity: twinkle * (isBeat ? 0.95 : 0.72),
                boxShadow:
                  s.size > 3.2
                    ? `0 0 ${s.size * 3.5}px ${s.color}`
                    : 'none',
              }}
            />
          );
        })}
      </div>

      {/* 3D Perspective Stage containing REAL VS Code Chrome + Code Lines */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          perspective: '1100px',
          zIndex: 5,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '2400px',
            height: '2600px',
            transformOrigin: `${targetScreenX}px ${targetScreenY}px`,
            transform: `
              scale(${finalScale})
              rotateX(${rotX}deg)
              rotateY(${rotY}deg)
              rotateZ(${rotZ}deg)
              translate3d(${panX}px, ${panY}px, 0px)
            `,
          }}
        >
          {/* In-World 3D VS Code Tab Bar & Breadcrumbs (just above Line 1, Snowman style!) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: -215,
              width: '1700px',
              opacity: Math.max(0.18, 1 - smoothLineIdx * 0.12),
              filter: `blur(${Math.min(5, Math.max(0, (smoothLineIdx - 1.5) * 1.1))}px)`,
            }}
          >
            {/* Window Title */}
            <div
              style={{
                fontSize: '19px',
                color: 'rgba(148, 163, 184, 0.55)',
                paddingLeft: '260px',
                marginBottom: '18px',
                letterSpacing: '0.03em',
              }}
            >
              your_eyes.ts — Barney Sku
            </div>

            {/* Editor Tabs */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
                paddingLeft: '84px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '14px 26px',
                  background: 'rgba(30, 41, 72, 0.55)',
                  borderTop: '2.5px solid #5ce1e6',
                  borderRight: '1px solid rgba(148, 163, 184, 0.14)',
                  color: '#e2e8f0',
                  fontSize: '23px',
                  fontWeight: 600,
                }}
              >
                <span style={{ color: '#5ce1e6', fontWeight: 700 }}>TS</span>
                <span>your_eyes.ts</span>
                <span style={{ opacity: 0.45, marginLeft: '10px' }}>×</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 26px',
                  color: 'rgba(148, 163, 184, 0.55)',
                  fontSize: '23px',
                }}
              >
                <span style={{ color: '#ffd166' }}>{'{}'}</span>
                <span>heart.json</span>
              </div>
            </div>

            {/* Breadcrumb Path */}
            <div
              style={{
                padding: '14px 0 0 92px',
                fontSize: '21px',
                color: 'rgba(148, 163, 184, 0.6)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <span>your_eyes.ts</span>
              <span>›</span>
              <span style={{ color: '#c084fc', fontStyle: 'italic' }}>ƒ</span>
              <span style={{ color: 'rgba(226, 232, 240, 0.78)' }}>yourEyes</span>
            </div>
          </div>

          {/* Code Lines */}
          {V2_LINES.map((line, idx) => {
            const vis = getVisibleChars(line, timeSec);
            const started = line.preTyped || timeSec >= line.startSec;
            if (!started && !line.isBlank) return null;

            const dist = Math.abs(idx - smoothLineIdx);
            const isActive = idx === activeIdx;

            const blurPx =
              dist < 0.4
                ? 0
                : interpolate(dist, [0.4, 1.5, 3.2, 6.0], [0, 0.9, 2.5, 4.8], {
                    extrapolateRight: 'clamp',
                  });

            const lineOpacity =
              dist < 0.4
                ? 1
                : interpolate(dist, [0.4, 1.5, 3.5, 6.5], [1, 0.78, 0.46, 0.18], {
                    extrapolateRight: 'clamp',
                  });

            let rem = vis;
            const slices: Array<{ text: string; type: V2TokenType }> = [];
            for (const tok of line.tokens) {
              if (rem <= 0) break;
              const s = tok.text.slice(0, rem);
              slices.push({ text: s, type: tok.type });
              rem -= s.length;
            }

            return (
              <div
                key={line.lineNumber}
                style={{
                  position: 'absolute',
                  top: idx * LINE_HEIGHT,
                  left: -300,
                  width: '2600px',
                  height: LINE_HEIGHT,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: '300px',
                  background: isActive
                    ? 'linear-gradient(90deg, rgba(92, 225, 230, 0.04) 0%, rgba(92, 225, 230, 0.15) 35%, rgba(192, 132, 252, 0.12) 70%, transparent 100%)'
                    : 'transparent',
                  borderTop: isActive
                    ? '1px solid rgba(148, 225, 255, 0.16)'
                    : '1px solid transparent',
                  borderBottom: isActive
                    ? '1px solid rgba(148, 225, 255, 0.16)'
                    : '1px solid transparent',
                  filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                  opacity: lineOpacity,
                }}
              >
                {/* Line Number Gutter */}
                <span
                  style={{
                    width: GUTTER_WIDTH,
                    paddingRight: '28px',
                    textAlign: 'right',
                    fontSize: '24px',
                    color: isActive
                      ? 'rgba(148, 225, 255, 0.82)'
                      : 'rgba(100, 116, 139, 0.45)',
                    flexShrink: 0,
                  }}
                >
                  {line.lineNumber}
                </span>

                {/* Syntax-Highlighted Tokens */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginLeft: line.indent * INDENT_PX,
                    fontSize: `${FONT_SIZE}px`,
                    lineHeight: 1,
                    whiteSpace: 'pre',
                    position: 'relative',
                  }}
                >
                  {slices.map((rt, tIdx) => (
                    <span
                      key={tIdx}
                      style={{
                        color: PALETTE[rt.type],
                        fontWeight: rt.type === 'keyword' || rt.type === 'pink' ? 700 : 500,
                        fontStyle: rt.type === 'comment' ? 'italic' : 'normal',
                        textShadow:
                          rt.type === 'pink'
                            ? '0 0 22px rgba(255, 94, 168, 0.55)'
                            : rt.type === 'func'
                            ? '0 0 22px rgba(92, 225, 230, 0.5)'
                            : rt.type === 'keyword'
                            ? '0 0 20px rgba(192, 132, 252, 0.5)'
                            : rt.type === 'param' || rt.type === 'string'
                            ? '0 0 18px rgba(255, 209, 102, 0.38)'
                            : '0 0 12px rgba(226, 232, 240, 0.25)',
                      }}
                    >
                      {rt.text}
                    </span>
                  ))}

                  {/* Glowing White-Cyan Caret + Micro Typing Sparkles */}
                  {isActive && !line.isBlank && (
                    <span
                      style={{
                        position: 'relative',
                        display: 'inline-block',
                        width: '4px',
                        height: '54px',
                        marginLeft: '3px',
                        borderRadius: '2px',
                        backgroundColor: '#ffffff',
                        boxShadow:
                          '0 0 12px #ffffff, 0 0 26px #5ce1e6, 0 0 46px rgba(92, 225, 230, 0.85)',
                      }}
                    >
                      {isTypingNow &&
                        Array.from({ length: 10 }, (_, sIdx) => {
                          const angle =
                            seeded(frame * 13 + sIdx * 7) * Math.PI * 2;
                          const distPx =
                            10 + seeded(frame * 19 + sIdx * 11) * 44;
                          const dx = Math.cos(angle) * distPx;
                          const dy = Math.sin(angle) * distPx;
                          const sz = 2 + seeded(frame * 5 + sIdx) * 3.5;
                          return (
                            <span
                              key={sIdx}
                              style={{
                                position: 'absolute',
                                left: `${dx}px`,
                                top: `${26 + dy}px`,
                                width: `${sz}px`,
                                height: `${sz}px`,
                                borderRadius: '50%',
                                backgroundColor:
                                  sIdx % 2 === 0 ? '#7dd3fc' : '#ffd166',
                                boxShadow: '0 0 8px #7dd3fc',
                                opacity: 0.75,
                              }}
                            />
                          );
                        })}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explosive Starburst / Firework Ray Overlays on Musical Peaks! */}
      {BURST_EVENTS.map((b, bIdx) => {
        const dt = timeSec - b.sec;
        if (dt < 0 || dt > 1.15) return null;
        const p = dt / 1.15;
        const easeOut = Easing.out(Easing.cubic)(p);
        const burstOpacity = interpolate(p, [0, 0.12, 0.55, 1], [0, 1, 0.75, 0]);

        return (
          <div
            key={bIdx}
            style={{
              position: 'absolute',
              left: `${targetScreenX}px`,
              top: `${targetScreenY}px`,
              width: 0,
              height: 0,
              pointerEvents: 'none',
              zIndex: 20,
              opacity: burstOpacity,
            }}
          >
            {/* Central Star Flash */}
            <div
              style={{
                position: 'absolute',
                left: -140 * b.scale,
                top: -140 * b.scale,
                width: `${280 * b.scale}px`,
                height: `${280 * b.scale}px`,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${b.color} 0%, transparent 65%)`,
                transform: `scale(${0.4 + easeOut * 1.4})`,
                opacity: (1 - p) * 0.7,
              }}
            />

            {/* Radiating Firework Streak Rays */}
            {Array.from({ length: b.rays }, (_, rIdx) => {
              const angleDeg =
                (360 / b.rays) * rIdx + (seeded(bIdx * 100 + rIdx) - 0.5) * 10;
              const speed = 0.55 + seeded(bIdx * 200 + rIdx) * 0.85;
              const rayLen = (36 + seeded(bIdx * 300 + rIdx) * 110) * b.scale * (1 - p * 0.45);
              const travel = (40 + easeOut * 420 * speed) * b.scale;
              const col = rIdx % 2 === 0 ? b.color : b.secondaryColor;
              return (
                <div
                  key={rIdx}
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: `${rayLen}px`,
                    height: '2.6px',
                    borderRadius: '2px',
                    background: `linear-gradient(90deg, transparent 0%, ${col} 60%, #ffffff 100%)`,
                    boxShadow: `0 0 10px ${col}`,
                    transformOrigin: '0% 50%',
                    transform: `rotate(${angleDeg}deg) translateX(${travel}px)`,
                  }}
                />
              );
            })}
          </div>
        );
      })}

      {/* Soft Cosmic Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 50%, transparent 45%, rgba(2, 3, 8, 0.78) 100%)',
          pointerEvents: 'none',
          zIndex: 25,
        }}
      />
    </AbsoluteFill>
  );
};
