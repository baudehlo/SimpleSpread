// Beats for the commission ad, in frames at 30 fps.
export const C = {
  // Old way
  bossIn: 6,
  bossStop: 28,
  ask1: 26,
  ask1End: 92,
  toss1: 52,
  land1: 64,
  bossOut1: 90,
  clickCell: 118,
  typeStart: 124,
  typeEnd: 230,
  enter: 233,
  steamStart: 250,
  // Swipe
  swipeStart: 290,
  swipeHold: 304,
  cardOut: 366,
  swipeEnd: 382,
  // New way
  bossIn2: 384,
  bossStop2: 404,
  ask2: 402,
  ask2End: 446,
  toss2: 418,
  land2: 430,
  bossTurn: 446,
  clickInput: 450,
  promptStart: 454,
  promptEnd: 482,
  send: 484,
  call1: 492, // write_cells C1:C13
  call2: 508, // write_cells A14:C14 (the total)
  call3: 518, // format_range C2:C14 (currency, bold total)
  done: 528,
  bossStop3: 548,
  already: 552,
  thumbsUp: 562,
  endCard: 606,
  total: 800,
};

export const OLD_FORMULA = "=IF(B2<=10000,B2*5%,IF(AND(B2>10000,B2<=50000),B2*7%,IF(B2>50000,B2*10%,IF(B2=\"\",0,IF(AND(B2>10000,OR(B2<50000,B2=50000)),B2*7%,IF(B2>=50000.01,B2*10%,IF(ISNUMBER(B2),IF(B2<=10000,B2*0.05,IF(B2<=50000,B2*0.07,B2*0.1)),IFF(AND(B2>10000,B2<50000),B2*7%,IF(OR(B2>50000,B2=50000.01),B2*10%,IF(B2<0,0,IF(B2>99999,B2*10%,B2*5%)))))))))))";
export const NEW_FORMULA = "=B2*IFS(B2<=10000,5%,B2<=50000,7%,TRUE,10%)";
export const PROMPT = 'Add a commission column: 5% up to $10k, 7% up to $50k, 10% above.';

export const REPS: [string, number][] = [["Avery", 8400], ["Blake", 23750], ["Casey", 61200], ["Dana", 9950], ["Eli", 47300], ["Frankie", 12800], ["Gray", 54900], ["Harper", 31450], ["Indy", 6700], ["Jordan", 50000], ["Kai", 18600], ["Logan", 72450]];

// Flat tiers, as the boss's note says: the rate for a rep's whole total depends on the bracket.
export const commission = (sales: number) => sales * (sales <= 10000 ? 0.05 : sales <= 50000 ? 0.07 : 0.1);

export const OLD_CAMERA: [number, string][] = [
  [0, 'wide'],
  [62, 'wide'],
  [68, 'note'],
  [88, 'note'],
  [100, 'wide'],
  [102, 'wide'],
  [116, 'screen'],
  [160, 'screen'],
  [186, 'wide'],
  [231, 'wide'],
  [233, 'cell'],
  [248, 'cell'],
  [250, 'wide'],
];

export const NEW_CAMERA: [number, string][] = [
  [C.swipeEnd, 'wide'],
  [440, 'wide'],
  [454, 'screen'],
  [538, 'screen'],
  [552, 'wide'],
];

// The wall clock and menu bar creep from 4:12 toward five while he types.
export const oldMinute = (f: number) => Math.round(12 + 46 * Math.min(1, Math.max(0, (f - C.typeStart) / (C.enter - C.typeStart))));
