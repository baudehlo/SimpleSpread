import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { Pose } from '../Character';
import { BossPose } from '../Boss';
import { Rect, shots } from '../layout';
import { World } from '../World';
import { Caption, EndCard, SwipeCard, basePose, blink, camera, fontFamily, press, swipe } from '../shared';
import { BUBBLE_Y, BossState, Bubble, KEYBOARD, L, bossLayer, bossVisit, handOnKeys, handOnMouse, handThumb, lookAtBoss, rectAround, typingFingers } from '../office';
import { clampIv } from '../util';
import { NEW_CAMERA, OLD_CAMERA, P, oldMinute } from './timeline';
import { NewScreen, OldScreen } from './PivotScreen';
import { PivotSoundtrack } from './PivotSoundtrack';

// 'sleep' frames the clock and his face together.
const rects = { ...shots(L), sleep: rectAround(1390, 430, 1050, 590) };

const glanceAtClock = (p: Pose) => {
  p.pupil = { x: -5, y: -8 };
  p.headTilt = -8;
};

// ---------- the guy ----------
const oldPose = (f: number): Pose => {
  const p = basePose();
  p.t = f;
  p.hand = handOnMouse;
  p.eyeOpen = blink(f, [20, 70, 130]);
  if (f >= P.bossStop && f < P.bossOut1) {
    lookAtBoss(p);
    p.mouth = 'flat';
    if (f >= P.point1 + 4 && f < P.point1 + 26) glanceAtClock(p);
  }
  p.squeeze = press(f, [P.videoOpen - 4]);
  if (f >= P.videoOpen && f < P.droop) {
    p.mouth = 'flat';
    p.headTilt = 2 * Math.sin(f / 6);
  }
  if (f >= P.droop && f < P.peek1 + 4) {
    const s = clampIv(f, [P.droop, P.asleep], [0, 1]);
    p.eyeOpen = f < P.asleep ? Math.max(0.05, 1 - 0.9 * s - (Math.floor(f / 7) % 3 === 0 ? 0 : 0.1)) : 0;
    p.headDrop = 18 * s;
    p.headTilt = 14 * s;
    p.lean = 8 * s;
    p.mouth = f < P.asleep ? 'flat' : 'o';
    p.pupil = { x: -4, y: 3 };
  }
  if (f >= P.well) {
    // jolted awake
    p.hairBlow = clampIv(f, [P.well, P.well + 2], [0, 1]) * (1 - clampIv(f, [P.well + 8, P.well + 20], [0, 1]));
    p.browLift = 16;
    p.eyeOpen = 1;
    p.lean = -6 * (1 - clampIv(f, [P.well + 4, P.well + 16], [0, 1]));
    p.mouth = f < P.well + 16 ? 'o' : 'wavy';
    p.sweat = clampIv(f, [P.well + 10, P.well + 24], [0, 1]);
    lookAtBoss(p);
  }
  return p;
};

const newPose = (f: number): Pose => {
  const p = basePose();
  p.t = f;
  p.eyeOpen = blink(f, [376, 500, 560]);
  if (f >= P.bossStop2 && f < P.bossTurn) {
    lookAtBoss(p);
    p.mouth = 'smile';
    if (f >= P.point2 + 4 && f < P.point2 + 20) glanceAtClock(p);
  }
  p.squeeze = press(f, [P.clickInput]);
  const typing1 = clampIv(f, [P.prompt1Start - 4, P.prompt1Start], [0, 1]) * (1 - clampIv(f, [P.send1, P.send1 + 6], [0, 1]));
  const typing2 = clampIv(f, [P.prompt2Start - 6, P.prompt2Start - 2], [0, 1]) * (1 - clampIv(f, [P.send2, P.send2 + 6], [0, 1]));
  const toKeys = Math.max(typing1, typing2);
  const toThumb = clampIv(f, [P.thumbsUp, P.thumbsUp + 8], [0, 1], Easing.out(Easing.back(1.6)));
  const rest = { x: handOnMouse.x + (handOnKeys.x - handOnMouse.x) * toKeys, y: handOnMouse.y + (handOnKeys.y - handOnMouse.y) * toKeys };
  p.hand = { x: rest.x + (handThumb.x - rest.x) * toThumb, y: rest.y + (handThumb.y - rest.y) * toThumb };
  if (toKeys > 0.5) p.handMode = 'drum';
  if ((f >= P.prompt1Start && f < P.prompt1End) || (f >= P.prompt2Start && f < P.prompt2End)) p.fingers = typingFingers(f);
  if (f >= P.thumbsUp + 4) p.handMode = 'thumb';
  if (f >= P.send1) {
    p.lean = -5 * clampIv(f, [P.send1, P.send1 + 10], [0, 1]);
    p.mouth = f >= P.done1 ? 'grin' : 'smile';
  }
  if (f >= P.peek2 && f < P.prompt2Start - 6) {
    lookAtBoss(p);
    p.mouth = 'smile';
  }
  if (f >= P.done2) p.mouth = 'grin';
  if (f >= P.thumbsUp) lookAtBoss(p);
  return p;
};

// ---------- the boss ----------
const pointing = (f: number, at: number) => clampIv(f, [at, at + 6], [0, 1]) * (1 - clampIv(f, [at + 22, at + 28], [0, 1]));

const bossAt = (f: number, era: 'old' | 'new'): BossState => {
  const stopAt = era === 'old' ? P.bossStop : P.bossStop2;
  const askEnd = era === 'old' ? P.ask1End : P.ask2End;
  const point = era === 'old' ? P.point1 : P.point2;
  const v = bossVisit(f, {
    inAt: era === 'old' ? P.bossIn : P.bossIn2,
    stopAt,
    leaveAt: era === 'old' ? P.bossOut1 : P.bossTurn,
    peekAt: era === 'old' ? P.peek1 : P.peek2,
  });
  const talking = f >= stopAt - 2 && f < askEnd;
  const pose: BossPose = {
    walk: v.walk,
    facing: v.facing,
    hand: { x: -40, y: -300 },
    hold: 'none',
    mouth: talking ? (Math.floor(f / 4) % 2 ? 'talk' : 'flat') : 'flat',
    browLift: 0,
    eyeOpen: blink(f, [40, 400]),
  };
  if (v.phase === 'here') {
    // points at the clock: "for the 3 o'clock"
    const k = pointing(f, point);
    pose.hand = { x: -40 - 120 * k, y: -300 - 290 * k };
  }
  if (v.phase === 'peek') {
    if (era === 'old') {
      pose.mouth = f >= P.well && f < P.well + 10 ? 'talk' : 'flat';
      pose.eyeOpen = 0.6;
      pose.hand = { x: -10, y: -290 };
    } else {
      const talk = f >= P.byProduct && f < P.byProduct + 22;
      pose.mouth = talk ? (Math.floor(f / 4) % 2 ? 'talk' : 'flat') : f >= P.done2 ? 'smile' : 'flat';
      pose.browLift = f >= P.done2 ? 14 : 4;
      if (f >= P.thumbsUp + 6) {
        pose.hand = { x: -90, y: -460 };
        pose.hold = 'thumb';
      }
    }
  }
  return { x: v.x, pose, visible: v.x < 2150 };
};

// ---------- Zzz ----------
const Zzz: React.FC<{ f: number }> = ({ f }) => {
  if (f < P.asleep + 4 || f >= P.well) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const k = (((f - P.asleep) + i * 12) % 36) / 36;
        return (
          <text
            key={i}
            x={1440 + k * 120}
            y={420 - k * 170}
            fontFamily={fontFamily}
            fontWeight={900}
            fontSize={34 + k * 40}
            fill="#3E6FA8"
            opacity={Math.sin(Math.PI * k)}
          >
            Z
          </text>
        );
      })}
    </>
  );
};

// ---------- the ad ----------
export const Pivot: React.FC = () => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const area: Rect = { x: 0, y: 0, w: 1920, h: 1080 };
  const { outOld, cardX, inNew } = swipe(f, { start: P.swipeStart, hold: P.swipeHold, cardOut: P.cardOut, end: P.swipeEnd }, width);
  const oldCam = camera(Math.min(f, P.swipeStart), OLD_CAMERA, rects, area);
  const newCam = camera(Math.max(f, P.swipeEnd), NEW_CAMERA, rects, area);
  const m = oldMinute(f);
  const bOld = bossAt(f, 'old');
  const bNew = bossAt(f, 'new');
  const ask = ["Sales by region, by month.", "For the 3 o'clock!"];

  return (
    <AbsoluteFill style={{ background: '#E9E1D6', overflow: 'hidden' }}>
      {f < P.swipeHold ? (
        <AbsoluteFill style={{ translate: `${outOld}px 0px` }}>
          <div style={{ position: 'absolute', left: oldCam.tx, top: oldCam.ty, transformOrigin: '0 0', scale: String(oldCam.s) }}>
            <World
              layout={L}
              era="old"
              pose={oldPose(f)}
              clock={{ minute: m * 6, hour: 60 + m * 0.5 }}
              steam={f}
              keyboard={KEYBOARD}
              props={bossLayer(bOld)}
              front={<Zzz f={f} />}
              screen={<OldScreen frame={f} />}
            />
            <Bubble f={f} from={P.ask1} to={P.ask1End} x={bOld.x + 40} y={BUBBLE_Y} lines={ask} />
            <Bubble f={f} from={P.well} to={P.swipeStart + 4} x={bOld.x + 40} y={BUBBLE_Y} lines={['Well?']} />
          </div>
          <Caption f={f} from={P.videoOpen + 4} to={P.droop + 4} text="Step 1: watch the tutorial." portrait={false} top={900} />
        </AbsoluteFill>
      ) : null}

      {f >= P.cardOut ? (
        <AbsoluteFill style={{ translate: `${inNew}px 0px` }}>
          <div style={{ position: 'absolute', left: newCam.tx, top: newCam.ty, transformOrigin: '0 0', scale: String(newCam.s) }}>
            <World
              layout={L}
              era="new"
              pose={newPose(f)}
              clock={{ minute: 90 + (f - P.swipeEnd) * 0.02, hour: 67 }}
              steam={f}
              keyboard={KEYBOARD}
              props={bossLayer(bNew)}
              screen={<NewScreen frame={f} />}
            />
            <Bubble f={f} from={P.ask2} to={P.ask2End} x={bNew.x + 40} y={BUBBLE_Y} lines={ask} />
            <Bubble f={f} from={P.byProduct} to={P.prompt2Start + 4} x={bNew.x + 40} y={BUBBLE_Y} lines={['By product too?']} />
          </div>
          <Caption f={f} from={P.done1} to={P.peek2 - 2} text="A pivot table and a chart, while you watch." portrait={false} size={60} top={900} />
        </AbsoluteFill>
      ) : null}

      {f >= P.swipeStart && f < P.swipeEnd ? <SwipeCard x={cardX} portrait={false} /> : null}
      {f >= P.endCard ? (
        <EndCard
          f={f}
          start={P.endCard}
          portrait={false}
          tagline="Ask your AI assistant for a pivot table. Watch it build one."
          button="Get it on the Mac App Store"
          note="For Mac. Works with AI assistants that support MCP."
        />
      ) : null}
      <PivotSoundtrack />
    </AbsoluteFill>
  );
};
