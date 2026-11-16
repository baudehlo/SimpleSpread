export type Rect = { x: number; y: number; w: number; h: number };

export type Layout = {
  name: 'landscape' | 'portrait';
  // Monitor screen rectangle in world coordinates. The screen content is drawn at SCREEN_W x SCREEN_H
  // and scaled into this rectangle.
  screen: Rect;
  deskY: number;
  deskRight: number;
  floorY: number;
  character: { x: number; y: number; scale: number };
  mouse: { x: number; y: number };
  clock: { x: number; y: number; r: number };
  mug: { x: number; y: number };
  plant: { x: number; y: number };
  captionArea: 'top' | 'bands';
};

export const SCREEN_W = 1440;
export const SCREEN_H = 900;

export const LANDSCAPE: Layout = {
  name: 'landscape',
  screen: { x: 150, y: 150, w: 920, h: 575 },
  deskY: 820,
  deskRight: 1410,
  floorY: 1000,
  character: { x: 1480, y: 940, scale: 1.3 },
  mouse: { x: 1240, y: 802 },
  clock: { x: 1720, y: 180, r: 85 },
  mug: { x: 80, y: 820 },
  plant: { x: 1860, y: 1000 },
  captionArea: 'top',
};

export const PORTRAIT: Layout = {
  name: 'portrait',
  screen: { x: 40, y: 540, w: 700, h: 437.5 },
  deskY: 1080,
  deskRight: 800,
  floorY: 1400,
  character: { x: 900, y: 1190, scale: 1 },
  mouse: { x: 680, y: 1062 },
  clock: { x: 880, y: 400, r: 78 },
  mug: { x: 100, y: 1080 },
  plant: { x: 110, y: 1400 },
  captionArea: 'bands',
};

// Screen-space point -> world point.
export const screenToWorld = (l: Layout, x: number, y: number) => ({
  x: l.screen.x + (x / SCREEN_W) * l.screen.w,
  y: l.screen.y + (y / SCREEN_H) * l.screen.h,
});

const s = (l: Layout, x: number, y: number, w: number, h: number): Rect => {
  const a = screenToWorld(l, x, y);
  const b = screenToWorld(l, x + w, y + h);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
};

// Positions on the screen (screen coordinates). Shared by the screen drawing and the camera.
export const FILE_POS = { x: 740, y: 258 }; // centre of the sales.csv icon in the Finder window
export const DOCK = { y: 812, h: 76, icon: 60, gap: 12 };
export const DOCK_APPS_OLD = ['finder', 'safari', 'mail', 'messages', 'photos', 'calendar', 'notes', 'music', 'numbers', 'settings'];
export const DOCK_APPS_NEW = ['finder', 'safari', 'mail', 'messages', 'photos', 'calendar', 'notes', 'music', 'simplespread', 'settings'];

export const dockIconX = (i: number, count: number) => {
  const total = count * DOCK.icon + (count - 1) * DOCK.gap;
  return SCREEN_W / 2 - total / 2 + i * (DOCK.icon + DOCK.gap);
};

export const SS_WINDOW = { x: 250, y: 90, w: 940, h: 640 };

export const headWorld = (l: Layout) => ({
  x: l.character.x - 14 * l.character.scale,
  y: l.character.y - 330 * l.character.scale,
  r: 110 * l.character.scale,
});

export const shots = (l: Layout): Record<string, Rect> => {
  const land = l.name === 'landscape';
  const head = headWorld(l);
  const dockI = DOCK_APPS_OLD.indexOf('numbers');
  const dx = dockIconX(dockI, DOCK_APPS_OLD.length) + DOCK.icon / 2;
  const clockTop = l.clock.y - l.clock.r - 60;
  return {
    wide: land ? { x: 0, y: 0, w: 1920, h: 1080 } : { x: 0, y: 290, w: 1080, h: 1180 },
    screen: land ? s(l, 60, 60, 1320, 820) : s(l, 380, 60, 700, 960),
    dock: land ? s(l, dx - 330, DOCK.y - 230, 660, 330) : s(l, dx - 200, DOCK.y - 380, 400, 480),
    hand: land
      ? { x: l.mouse.x - 100, y: l.deskY - 200, w: 440, h: 260 }
      : { x: l.mouse.x - 40, y: l.deskY - 230, w: 300, h: 400 },
    face: { x: head.x - head.r * 1.8, y: head.y - head.r * 1.6, w: head.r * 3.6, h: head.r * 3.2 },
    faceClock: land
      ? { x: head.x - head.r * 1.6, y: clockTop, w: l.clock.x + l.clock.r + 60 - (head.x - head.r * 1.6), h: head.y + head.r * 1.6 - clockTop }
      : { x: head.x - head.r * 2.2, y: clockTop, w: head.r * 4.4, h: head.y + head.r * 1.8 - clockTop },
    window: land
      ? s(l, SS_WINDOW.x - 40, SS_WINDOW.y - 30, SS_WINDOW.w + 80, SS_WINDOW.h + 60)
      : s(l, SS_WINDOW.x - 30, SS_WINDOW.y - 120, SS_WINDOW.w + 60, 1000),
  };
};
