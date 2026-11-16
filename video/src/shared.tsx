import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Nunito';
import { Pose } from './Character';
import { Layout, Rect } from './layout';
import { clampIv, pop } from './util';

// Pieces shared by every ad: camera, pose helpers, captions, the swipe card and the end card.
export const { fontFamily } = loadFont('normal', { weights: ['800', '900'], subsets: ['latin'] });

export const BRAND = { primary: '#2F6B47', secondary: '#4E9A6B', accent: '#DFF1E6' };

// ---------- camera ----------
export const camera = (f: number, keys: [number, string][], rects: Record<string, Rect>, area: Rect) => {
  let a = keys[0];
  let b = keys[0];
  for (let i = 0; i < keys.length; i++) {
    if (keys[i][0] <= f) {
      a = keys[i];
      b = keys[i + 1] ?? keys[i];
    }
  }
  const ra = rects[a[1]];
  const rb = rects[b[1]];
  const t = b === a ? 0 : clampIv(f, [a[0], b[0]], [0, 1], Easing.inOut(Easing.cubic));
  const fit = (r: Rect) => Math.min(area.w / r.w, area.h / r.h);
  const sa = fit(ra);
  const sb = fit(rb);
  const s = Math.exp(Math.log(sa) + (Math.log(sb) - Math.log(sa)) * t);
  const cx = ra.x + ra.w / 2 + (rb.x + rb.w / 2 - (ra.x + ra.w / 2)) * t;
  const cy = ra.y + ra.h / 2 + (rb.y + rb.h / 2 - (ra.y + ra.h / 2)) * t;
  return { s, tx: area.x + area.w / 2 - cx * s, ty: area.y + area.h / 2 - cy * s };
};

// ---------- poses ----------
export const basePose = (): Pose => ({
  hand: { x: 0, y: 0 },
  handMode: 'mouse',
  fingers: [0, 0, 0, 0],
  squeeze: 0,
  eyeOpen: 1,
  pupil: { x: -4, y: -3 },
  brow: 0,
  browLift: 0,
  mouth: 'smile',
  headTilt: 0,
  headDrop: 0,
  lean: 0,
  hairBlow: 0,
});

export const toLocal = (l: Layout, x: number, y: number) => ({
  x: (x - l.character.x) / l.character.scale,
  y: (y - l.character.y) / l.character.scale,
});

export const blink = (f: number, at: number[]) => (at.some((b) => f >= b && f < b + 5) ? 0.08 : 1);
// The index finger lifts for the three frames before each click and comes down on the click.
export const press = (f: number, at: number[]) => (at.some((c) => f >= c - 3 && f < c) ? 1 : 0);

export const drumFingers = (f: number): [number, number, number, number] => {
  const period = 14;
  return [0, 1, 2, 3].map((i) => {
    // pinky lands first, index last
    const t = (((f - (3 - i) * 2) % period) + period) % period;
    return t < 5 ? 40 * Math.sin((t / 5) * Math.PI) : 0;
  }) as [number, number, number, number];
};

export const Caption: React.FC<{ text: string; from: number; to: number; f: number; portrait: boolean; size?: number; top?: number }> = ({
  text,
  from,
  to,
  f,
  portrait,
  size,
  top,
}) => {
  if (f < from || f > to) return null;
  const inT = pop(f, from, 9);
  const out = clampIv(f, [to - 6, to], [1, 0]);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: top ?? (portrait ? 150 : 60),
        display: 'flex',
        justifyContent: 'center',
        opacity: out,
        scale: String(0.7 + 0.3 * inT),
        translate: `0px ${(1 - inT) * 20}px`,
      }}
    >
      <div
        style={{
          fontFamily,
          fontWeight: 900,
          fontSize: size ?? (portrait ? 84 : 76),
          color: '#1d1d1f',
          background: '#fff',
          padding: portrait ? '18px 40px' : '14px 38px',
          borderRadius: 999,
          boxShadow: '0 10px 0 rgba(0,0,0,0.12)',
          letterSpacing: -1,
          textAlign: 'center',
          maxWidth: portrait ? 940 : undefined,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// ---------- swipe to the new era ----------
export type SwipeBeats = { start: number; hold: number; cardOut: number; end: number };

// Old world slides out left, the brand card slides in and holds, then both move on for the new world.
export const swipe = (f: number, b: SwipeBeats, width: number) => ({
  outOld: clampIv(f, [b.start, b.hold], [0, -width], Easing.in(Easing.cubic)),
  cardX:
    f < b.cardOut
      ? clampIv(f, [b.start, b.hold], [width, 0], Easing.in(Easing.cubic))
      : clampIv(f, [b.cardOut, b.end], [0, -width], Easing.inOut(Easing.cubic)),
  inNew: clampIv(f, [b.cardOut, b.end], [width, 0], Easing.inOut(Easing.cubic)),
});

export const SwipeCard: React.FC<{ x: number; portrait: boolean }> = ({ x, portrait }) => (
  <AbsoluteFill
    style={{
      translate: `${x}px 0px`,
      background: `linear-gradient(135deg, ${BRAND.secondary}, ${BRAND.primary})`,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: 30,
    }}
  >
    <div style={{ fontFamily, fontWeight: 900, fontSize: portrait ? 110 : 120, color: '#fff', letterSpacing: -2, textAlign: 'center', lineHeight: 1.05 }}>
      Meanwhile,{portrait ? <br /> : ' '}in the new era…
    </div>
  </AbsoluteFill>
);

export const EndCard: React.FC<{
  f: number;
  start: number;
  portrait: boolean;
  tagline: string;
  button: string;
  note?: string;
}> = ({ f, start, portrait, tagline, button, note }) => (
  <AbsoluteFill
    style={{
      opacity: clampIv(f, [start, start + 12], [0, 1], Easing.out(Easing.cubic)),
      background: `linear-gradient(135deg, ${BRAND.secondary}, ${BRAND.primary})`,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: portrait ? 40 : 28,
    }}
  >
    <Img
      src={staticFile('icons/simplespread.png')}
      style={{ width: portrait ? 300 : 240, height: portrait ? 300 : 240, scale: String(pop(f, start + 4, 14)) }}
    />
    <div style={{ fontFamily, fontWeight: 900, fontSize: portrait ? 130 : 120, color: '#fff', letterSpacing: -3 }}>SimpleSpread</div>
    <div style={{ fontFamily, fontWeight: 800, fontSize: portrait ? 54 : 50, color: BRAND.accent, textAlign: 'center', maxWidth: portrait ? 760 : undefined, opacity: clampIv(f, [start + 14, start + 24], [0, 1]) }}>
      {tagline}
    </div>
    <div
      style={{
        marginTop: 20,
        fontFamily,
        fontWeight: 900,
        fontSize: portrait ? 50 : 44,
        color: BRAND.primary,
        background: '#fff',
        borderRadius: 999,
        padding: '20px 48px',
        scale: String(pop(f, start + 26, 12)),
      }}
    >
      {button}
    </div>
    {note ? (
      <div style={{ fontFamily, fontWeight: 800, fontSize: portrait ? 30 : 26, color: BRAND.accent, opacity: 0.85 * clampIv(f, [start + 30, start + 40], [0, 1]) }}>
        {note}
      </div>
    ) : null}
  </AbsoluteFill>
);
