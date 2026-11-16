import { Easing, interpolate } from 'remotion';

export const clampIv = (
  f: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = Easing.inOut(Easing.cubic),
) => interpolate(f, input, output, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

// A spring-like overshoot pop from 0 to 1 starting at `start`, lasting `dur` frames.
export const pop = (f: number, start: number, dur = 10) =>
  clampIv(f, [start, start + dur], [0, 1], Easing.out(Easing.back(2.2)));

// macOS dock bounce: icon height offset (0..1) for a loop of `period` frames.
export const dockBounce = (f: number, start: number, period = 18, end = Infinity) => {
  if (f < start || f >= end) return 0;
  const t = ((f - start) % period) / period;
  // up fast, down slower, small rest at the bottom
  if (t < 0.4) return Easing.out(Easing.quad)(t / 0.4);
  if (t < 0.85) return 1 - Easing.in(Easing.quad)((t - 0.4) / 0.45);
  return 0;
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
