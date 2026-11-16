// All beats in frames at 30 fps. Change a number here and every layer follows.
export const FPS = 30;

export const T = {
  // Old way
  cursorStart: 6,
  click1: 40,
  click2: 47,
  bounceStart: 52,
  drumStart: 150,
  drumEnd: 228,
  clockSpinStart: 196,
  clockSpinEnd: 246,
  slumpStart: 246,
  // Swipe to the new era
  swipeStart: 290,
  swipeHold: 304, // brand card fully in
  cardOut: 366, // brand card starts leaving (the trailer voice needs the time)
  swipeEnd: 382,
  // New way
  newClick1: 396,
  newClick2: 403,
  newOpen: 405,
  thumbsUp: 446,
  // End card
  endCard: 490,
  total: 650,
};

// Camera keyframes: [frame, shot]. The camera eases between consecutive different shots.
export type ShotName = 'wide' | 'screen' | 'dock' | 'hand' | 'face' | 'faceClock' | 'window';

export const OLD_CAMERA: [number, ShotName][] = [
  [0, 'wide'],
  [30, 'screen'],
  [50, 'screen'],
  [72, 'dock'],
  [140, 'dock'],
  [156, 'hand'],
  [190, 'hand'],
  [204, 'faceClock'],
  [240, 'faceClock'],
  [256, 'wide'],
];

export const NEW_CAMERA: [number, ShotName][] = [
  [T.swipeEnd, 'wide'],
  [T.swipeEnd + 8, 'screen'],
  [T.newOpen + 12, 'screen'],
  [T.newOpen + 14, 'face'],
  [T.newOpen + 34, 'face'],
  [T.thumbsUp - 8, 'wide'],
];
