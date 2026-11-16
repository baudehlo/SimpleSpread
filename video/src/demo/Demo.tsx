import React from 'react';
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { BRAND, Caption, EndCard, camera, fontFamily } from '../shared';
import { clampIv } from '../util';
import { D, SEGMENTS, segFrames } from './timeline';

// The stage: both windows side by side at 1:1, each with a drawn title bar (the recorded ones are cropped off).
const BAR = 30;
const GAP = 28;
const SHEET = { x: 0, y: 0, w: 1180, h: 1052 + BAR };
const TERM = { x: 1180 + GAP, y: 0, w: 740, h: 1052 + BAR };
const STAGE = { w: TERM.x + TERM.w, h: SHEET.h };

const RECTS = {
  both: { x: -30, y: -30, w: STAGE.w + 60, h: STAGE.h + 60 },
  sheet: { x: 0, y: 0, w: 1180, h: 680 },
  terminal: { x: TERM.x - 40, y: 0, w: 820, h: 560 },
};
const AREA = { x: 40, y: 120, w: 1840, h: 930 };
const MOVE = 20; // frames for each camera move

const KEYS: [number, string][] = [[0, SEGMENTS[0].zoom]];
SEGMENTS.forEach((s, i) => {
  if (i === 0) return;
  KEYS.push([D.starts[i], SEGMENTS[i - 1].zoom], [D.starts[i] + MOVE, s.zoom]);
});

// Consecutive segments with the same caption share one caption.
const CAPTIONS: { text: string; from: number; to: number }[] = [];
SEGMENTS.forEach((s, i) => {
  if (!s.caption) return;
  const last = CAPTIONS[CAPTIONS.length - 1];
  const to = D.starts[i] + segFrames(s);
  if (last && last.text === s.caption && last.to === D.starts[i]) last.to = to;
  else CAPTIONS.push({ text: s.caption, from: D.starts[i], to });
});

const Window: React.FC<{ r: typeof SHEET; title: string; dark?: boolean; children: React.ReactNode }> = ({ r, title, children }) => (
  <div
    style={{
      position: 'absolute',
      left: r.x,
      top: r.y,
      width: r.w,
      height: r.h,
      borderRadius: 12,
      overflow: 'hidden',
      background: '#fff',
      boxShadow: '0 30px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.25)',
    }}
  >
    <div style={{ height: BAR, background: '#ececec', borderBottom: '1px solid #d4d4d4', display: 'flex', alignItems: 'center', position: 'relative' }}>
      <div style={{ display: 'flex', gap: 8, marginLeft: 12 }}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', font: '600 13px -apple-system, Helvetica, sans-serif', color: '#4a4a4a' }}>{title}</div>
    </div>
    {children}
  </div>
);

const Clips: React.FC = () => (
  <>
    {SEGMENTS.map((s, i) => (
      <Sequence key={i} from={D.starts[i]} durationInFrames={segFrames(s)} layout="none">
        <Window r={SHEET} title="Sales 2026 — SimpleSpread">
          <OffthreadVideo src={staticFile('demo/sheet.mp4')} trimBefore={Math.round(s.from * 30)} playbackRate={s.speed} muted style={{ display: 'block', width: 1180, height: 1052 }} />
        </Window>
        <Window r={TERM} title="Terminal — Claude Code">
          <OffthreadVideo src={staticFile('demo/terminal.mp4')} trimBefore={Math.round(s.from * 30)} playbackRate={s.speed} muted style={{ display: 'block', width: 740, height: 1052 }} />
        </Window>
      </Sequence>
    ))}
  </>
);

const SpeedBadge: React.FC<{ f: number }> = ({ f }) => {
  const i = SEGMENTS.findIndex((s, k) => f >= D.starts[k] && f < D.starts[k] + segFrames(s));
  if (i < 0 || SEGMENTS[i].speed <= 1) return null;
  const s = SEGMENTS[i];
  const opacity = clampIv(f, [D.starts[i], D.starts[i] + 6], [0, 1]) * clampIv(f, [D.starts[i] + segFrames(s) - 6, D.starts[i] + segFrames(s)], [1, 0]);
  return (
    <div
      style={{
        position: 'absolute',
        right: 48,
        bottom: 40,
        opacity,
        fontFamily,
        fontWeight: 900,
        fontSize: 34,
        color: '#fff',
        background: 'rgba(0,0,0,0.55)',
        padding: '8px 22px',
        borderRadius: 999,
      }}
    >
      ▶▶ {s.speed}× speed
    </div>
  );
};

const Intro: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill
    style={{
      opacity: clampIv(f, [D.intro - 10, D.intro], [1, 0]),
      background: `linear-gradient(135deg, ${BRAND.secondary}, ${BRAND.primary})`,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: 26,
    }}
  >
    <div style={{ fontFamily, fontWeight: 900, fontSize: 96, color: '#fff', letterSpacing: -2, textAlign: 'center', lineHeight: 1.05 }}>
      Your AI assistant,
      <br />
      live in your spreadsheet
    </div>
    <div style={{ fontFamily, fontWeight: 800, fontSize: 38, color: BRAND.accent, opacity: clampIv(f, [10, 22], [0, 1]) }}>
      A real recording of SimpleSpread on a Mac. Sped up while the agent thinks.
    </div>
  </AbsoluteFill>
);

export const Demo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camera(f, KEYS, RECTS, AREA);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 30%, #3d5a48, #16241b)' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: STAGE.w, height: STAGE.h, transformOrigin: '0 0', transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})` }}>
        <Clips />
      </div>
      {CAPTIONS.map((c) => (
        <Caption key={c.from} f={f} from={c.from} to={c.to} text={c.text} portrait={false} size={52} top={28} />
      ))}
      <SpeedBadge f={f} />
      {f < D.intro ? <Intro f={f} /> : null}
      {f >= D.endCard ? (
        <EndCard
          f={f}
          start={D.endCard}
          portrait={false}
          tagline="Your AI assistant edits the sheet. You watch every change."
          button="Free to try on the Mac App Store"
          note="Works with AI assistants that support MCP. Open source."
        />
      ) : null}
      <Sequence name="Music" durationInFrames={D.total} premountFor={fps}>
        <Audio
          src={staticFile('audio/music-new-xl.wav')}
          loop
          volume={(t) => 0.22 * clampIv(t, [0, 15], [0, 1], Easing.linear) * clampIv(t, [D.total - 45, D.total], [1, 0], Easing.linear)}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
