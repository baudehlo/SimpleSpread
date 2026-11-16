import React from 'react';
import { Easing } from 'remotion';
import { Pose } from './Character';
import { Boss, BossPose } from './Boss';
import { LANDSCAPE, Layout, Rect } from './layout';
import { fontFamily, toLocal } from './shared';
import { clampIv, pop } from './util';

// The office used by the AI ads: the first ad's room with a keyboard, and the clock moved left so the
// boss has space to stand.
export const L: Layout = { ...LANDSCAPE, clock: { x: 1190, y: 190, r: 72 } };
export const KEYBOARD = { x: 1080, w: 135 };
export const BOSS_SCALE = 1.3;
export const BOSS_SPOT = 1790;
export const BUBBLE_Y = L.floorY - 650 * BOSS_SCALE;

export const rectAround = (x: number, y: number, w: number, h: number): Rect => ({ x: x - w / 2, y: y - h / 2, w, h });

// ---------- the guy ----------
export const typingFingers = (f: number): [number, number, number, number] =>
  [0, 3, 1, 4].map((o) => {
    const t = (((f + o) % 5) + 5) % 5;
    return t < 2 ? 40 * Math.sin((t / 2) * Math.PI) : 0;
  }) as [number, number, number, number];

export const handOnMouse = toLocal(L, L.mouse.x + 12, L.mouse.y - 22);
export const handOnKeys = toLocal(L, KEYBOARD.x + 95, L.deskY - 35 - 30 * L.character.scale);
export const handThumb = { x: -170, y: -255 };

export const lookAtBoss = (p: Pose) => {
  p.pupil = { x: 5, y: -3 };
  p.headTilt = -4;
};

// ---------- the boss ----------
export type BossState = { x: number; pose: BossPose; visible: boolean };

const walkTo = (f: number, from: number, to: number, x0: number, x1: number) => ({
  x: clampIv(f, [from, to], [x0, x1], Easing.inOut(Easing.sin)),
  walk: f > from && f < to ? (f - from) * 0.45 : 0,
});

// Where the boss is: walks in from the right, stands, walks out; `peekAt` brings him leaning back in.
export const bossVisit = (f: number, b: { inAt: number; stopAt: number; leaveAt: number; peekAt?: number }) => {
  if (b.peekAt !== undefined && f >= b.peekAt) {
    return { x: clampIv(f, [b.peekAt, b.peekAt + 8], [2120, 1810], Easing.out(Easing.back(1.4))), walk: 0, facing: 1 as const, phase: 'peek' as const };
  }
  if (f < b.stopAt) return { ...walkTo(f, b.inAt, b.stopAt, 2150, BOSS_SPOT), facing: 1 as const, phase: 'in' as const };
  if (f < b.leaveAt) return { x: BOSS_SPOT, walk: 0, facing: 1 as const, phase: 'here' as const };
  return { ...walkTo(f, b.leaveAt, b.leaveAt + 24, BOSS_SPOT, 2200), facing: -1 as const, phase: 'out' as const };
};

export const bossLayer = (b: BossState) =>
  b.visible ? (
    <g transform={`translate(${b.x} ${L.floorY}) scale(${BOSS_SCALE})`}>
      <Boss pose={b.pose} />
    </g>
  ) : null;

// ---------- speech bubbles, in world space ----------
export const Bubble: React.FC<{ f: number; from: number; to: number; x: number; y: number; lines: string[] }> = ({ f, from, to, x, y, lines }) => {
  if (f < from || f > to) return null;
  const s = pop(f, from, 8) * clampIv(f, [to - 5, to], [1, 0]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, translate: '-100% -100%', scale: String(s), transformOrigin: '100% 100%' }}>
      <div style={{ position: 'relative', background: '#fff', borderRadius: 28, padding: '16px 26px', fontFamily, fontWeight: 900, fontSize: 38, lineHeight: 1.15, color: '#1d1d1f', boxShadow: '0 8px 0 rgba(0,0,0,0.12)', whiteSpace: 'nowrap' }}>
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
        <div style={{ position: 'absolute', right: 34, bottom: -22, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: '24px solid #fff' }} />
      </div>
    </div>
  );
};

