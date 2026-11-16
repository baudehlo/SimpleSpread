// Beats for the pivot-table ad, in frames at 30 fps.
export const P = {
  // Old way
  bossIn: 6,
  bossStop: 28,
  ask1: 26,
  ask1End: 84,
  point1: 44, // the boss points at the clock
  bossOut1: 84,
  videoOpen: 114,
  droop: 160,
  asleep: 180,
  spinStart: 168,
  spinEnd: 228,
  upNext: 228,
  peek1: 232,
  well: 236,
  // Swipe
  swipeStart: 272,
  swipeHold: 286,
  cardOut: 348,
  swipeEnd: 364,
  // New way
  bossIn2: 366,
  bossStop2: 386,
  ask2: 384,
  ask2End: 428,
  point2: 402,
  bossTurn: 428,
  clickInput: 432,
  prompt1Start: 436,
  prompt1End: 468,
  send1: 470,
  call1: 478, // create_pivot_table
  call2: 494, // group_pivot_field Date -> months
  call3: 508, // insert_chart
  done1: 520,
  peek2: 542,
  byProduct: 546,
  prompt2Start: 582,
  prompt2End: 594,
  send2: 596,
  call4: 602, // update_pivot_table rows: Product
  call5: 614, // update_chart range
  done2: 624,
  thumbsUp: 642,
  tagline: 662,
  endCard: 682,
  total: 852,
};

export const PROMPT1 = 'Pivot table of sales by region and month, with a chart.';
export const PROMPT2 = 'Now by product.';

export const RECORD_COUNT = 1666;
export const FIRST_RECORDS: [string, string, string, string, number][] = [["1/1/2026", "West", "Doohickeys", "Dana", 321], ["1/1/2026", "North", "Doohickeys", "Blake", 384], ["1/1/2026", "North", "Doohickeys", "Gray", 340], ["1/1/2026", "East", "Widgets", "Gray", 202], ["1/1/2026", "South", "Widgets", "Harper", 180], ["1/1/2026", "South", "Thingamajigs", "Eli", 280], ["1/1/2026", "South", "Widgets", "Eli", 101], ["1/1/2026", "West", "Thingamajigs", "Casey", 473], ["1/1/2026", "East", "Doohickeys", "Casey", 460], ["1/1/2026", "South", "Thingamajigs", "Frankie", 270], ["1/1/2026", "West", "Gadgets", "Dana", 184], ["1/1/2026", "East", "Widgets", "Frankie", 274], ["1/1/2026", "East", "Gadgets", "Harper", 343], ["1/1/2026", "West", "Gadgets", "Avery", 222], ["1/1/2026", "South", "Gizmos", "Blake", 122], ["1/1/2026", "South", "Gadgets", "Eli", 270], ["1/1/2026", "East", "Widgets", "Gray", 266]];
export const MONTHS = ['Jan', 'Feb', 'Mar'];
export const BY_REGION: [string, number, number, number][] = [["East", 42705, 46462, 50401], ["North", 41217, 35822, 55637], ["South", 34334, 31345, 37066], ["West", 36637, 34622, 38148]];
export const BY_PRODUCT: [string, number, number, number][] = [["Doohickeys", 28935, 29593, 35235], ["Gadgets", 37335, 35611, 44800], ["Gizmos", 17971, 17253, 20513], ["Thingamajigs", 49037, 44584, 55848], ["Widgets", 21615, 21210, 24856]];
// Before grouping, the pivot has a column for every date; these are the first eight.
export const DATES: string[] = ["1/1/2026", "1/2/2026", "1/5/2026", "1/6/2026", "1/7/2026", "1/8/2026", "1/9/2026", "1/12/2026"];
export const BY_REGION_DAY: [string, ...(number | null)[]][] = [["East", 1545, 2319, 879, 2397, 1721, 4522, 2052, 1908], ["North", 1887, 1546, 3191, 3159, 3075, 1232, 1791, 1169], ["South", 1223, 2130, 1205, 1147, 1853, 1007, 1290, 2067], ["West", 1822, 1089, 614, 1132, 1934, 1730, 1745, 1170]];
export const DAY_TOTALS: number[] = [6477, 7084, 5889, 7835, 8583, 8491, 6878, 6314];

export const OLD_CAMERA: [number, string][] = [
  [0, 'wide'],
  [96, 'wide'],
  [112, 'screen'],
  [160, 'screen'],
  [178, 'sleep'],
  [230, 'sleep'],
  [238, 'wide'],
];

export const NEW_CAMERA: [number, string][] = [
  [P.swipeEnd, 'wide'],
  [422, 'wide'],
  [436, 'screen'],
  [530, 'screen'],
  [542, 'wide'],
  [566, 'wide'],
  [578, 'screen'],
  [628, 'screen'],
  [640, 'wide'],
];

// Wall clock in minutes past 2:00: 2:15, racing to 2:59 while he sleeps, 3:00 when the boss is back.
export const oldMinute = (f: number) =>
  f >= P.peek1 ? 60 : Math.round(15 + 44 * Math.min(1, Math.max(0, (f - P.spinStart) / (P.spinEnd - P.spinStart))));
