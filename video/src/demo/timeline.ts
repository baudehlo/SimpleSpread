// "Real demo": a screen recording of Claude Code driving SimpleSpread through its MCP server, recorded 2026-11-16
// (take 7). public/demo/sheet.mp4 and terminal.mp4 are the two windows, recorded separately and in sync, title bars
// cropped. Source times are seconds into those clips; segments play them back at the given speed.

export const FPS = 30;

export type Segment = { from: number; to: number; speed: number; caption?: string; zoom: 'both' | 'sheet' | 'terminal' };

export const SEGMENTS: Segment[] = [
  { from: 2.3, to: 6.0, speed: 1, zoom: 'terminal', caption: 'Ask your AI assistant' },
  { from: 6.0, to: 27.0, speed: 7, zoom: 'both', caption: 'It reads the spreadsheet open on your Mac…' },
  { from: 27.0, to: 42.5, speed: 2, zoom: 'sheet', caption: '…and builds it while you watch' },
  { from: 42.5, to: 49.2, speed: 6, zoom: 'both' },
  { from: 49.2, to: 54.0, speed: 1.5, zoom: 'terminal', caption: 'Then it tells you what it did' },
  { from: 54.0, to: 59.0, speed: 1, zoom: 'both', caption: 'Change your mind? Just ask.' },
  { from: 59.0, to: 65.0, speed: 2, zoom: 'sheet', caption: 'Change your mind? Just ask.' },
  { from: 65.0, to: 74.8, speed: 5, zoom: 'both' },
  { from: 74.8, to: 81.8, speed: 1, zoom: 'sheet', caption: 'Each agent edit is one Undo step' },
];

export const segFrames = (s: Segment) => Math.round(((s.to - s.from) / s.speed) * FPS);

export const D = (() => {
  const intro = 75;
  let t = intro;
  const starts = SEGMENTS.map((s) => {
    const at = t;
    t += segFrames(s);
    return at;
  });
  const endCard = t;
  return { intro, starts, endCard, total: endCard + 150 };
})();
