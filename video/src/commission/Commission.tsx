import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { Pose } from '../Character';
import { BossPose, StickyNote } from '../Boss';
import { Rect, screenToWorld, shots } from '../layout';
import { BOSS_SCALE, BUBBLE_Y, BossState, Bubble, KEYBOARD, L, bossLayer, bossVisit, handOnKeys, handOnMouse, handThumb, lookAtBoss, rectAround, typingFingers } from '../office';
import { World } from '../World';
import { Caption, EndCard, SwipeCard, basePose, blink, camera, press, swipe } from '../shared';
import { clampIv } from '../util';
import { C, NEW_CAMERA, OLD_CAMERA, OLD_FORMULA, oldMinute } from './timeline';
import { FX_CHARS, NewScreen, OLD_SHEET, OldScreen, cellCentre, fxBarRightEdge, typedChars } from './CommissionScreen';
import { CommissionSoundtrack } from './CommissionSoundtrack';

const NOTE_POS = { x: 1075, y: 730, rot: 8, scale: 0.9 };

const rects = (() => {
  const c2 = cellCentre(OLD_SHEET, 2, 2);
  const cw = screenToWorld(L, c2.x, c2.y);
  return { ...shots(L), note: rectAround(NOTE_POS.x, NOTE_POS.y, 440, 248), cell: rectAround(cw.x + 60, cw.y - 20, 560, 315) };
})();

// ---------- the guy ----------
const oldPose = (f: number): Pose => {
  const p = basePose();
  p.t = f;
  p.eyeOpen = blink(f, [20, 70, 104]);
  if (f >= C.bossStop && f < C.bossOut1) {
    lookAtBoss(p);
    p.mouth = f < C.toss1 ? 'flat' : 'smile';
  }
  p.squeeze = press(f, [C.clickCell]);
  const k = clampIv(f, [C.typeStart - 6, C.typeStart], [0, 1]);
  p.hand = { x: handOnMouse.x + (handOnKeys.x - handOnMouse.x) * k, y: handOnMouse.y + (handOnKeys.y - handOnMouse.y) * k };
  if (f >= C.typeStart - 3) p.handMode = 'drum';
  if (f >= C.typeStart && f < C.typeEnd) {
    // typing faster as the formula runs away with him
    const speed = clampIv(f, [C.typeStart, C.typeEnd], [0.5, 1.6]);
    p.fingers = typingFingers(Math.floor((f - C.typeStart) * speed));
    p.mouth = f < 172 ? 'tongue' : 'wavy';
    p.eyeOpen = f < 172 ? 0.6 : 1;
    p.sweat = clampIv(f, [172, C.typeEnd], [0, 1]);
    p.brow = f < 172 ? -6 : 10;
  }
  if (f >= C.typeEnd && f < C.steamStart) {
    p.eyeOpen = 1;
    p.mouth = f >= C.enter ? 'o' : 'wavy';
    p.browLift = f >= C.enter ? 10 : 0;
    p.sweat = 1;
  }
  if (f >= C.steamStart) {
    p.mouth = 'frown';
    p.brow = -14;
    p.eyeOpen = 0.7;
    p.steam = clampIv(f, [C.steamStart, C.steamStart + 6], [0, 1]);
    p.headDrop = 6;
  }
  return p;
};

const newPose = (f: number): Pose => {
  const p = basePose();
  p.t = f;
  p.eyeOpen = blink(f, [396, 500]);
  if (f >= C.bossStop2 && f < C.bossTurn) {
    lookAtBoss(p);
    p.mouth = 'smile';
  }
  p.squeeze = press(f, [C.clickInput]);
  const toKeys = clampIv(f, [C.promptStart - 4, C.promptStart], [0, 1]) * (1 - clampIv(f, [C.send, C.send + 6], [0, 1]));
  const toThumb = clampIv(f, [C.thumbsUp, C.thumbsUp + 8], [0, 1], Easing.out(Easing.back(1.6)));
  const rest = {
    x: handOnMouse.x + (handOnKeys.x - handOnMouse.x) * toKeys,
    y: handOnMouse.y + (handOnKeys.y - handOnMouse.y) * toKeys,
  };
  p.hand = { x: rest.x + (handThumb.x - rest.x) * toThumb, y: rest.y + (handThumb.y - rest.y) * toThumb };
  if (toKeys > 0.5) p.handMode = 'drum';
  if (f >= C.promptStart && f < C.promptEnd) p.fingers = typingFingers(f);
  if (f >= C.thumbsUp + 4) p.handMode = 'thumb';
  if (f >= C.send) {
    p.lean = -5 * clampIv(f, [C.send, C.send + 10], [0, 1]);
    p.mouth = f >= C.done ? 'grin' : 'smile';
  }
  if (f >= C.already) {
    lookAtBoss(p);
  }
  return p;
};

// ---------- the boss ----------
const bossAt = (f: number, era: 'old' | 'new'): BossState => {
  const stopAt = era === 'old' ? C.bossStop : C.bossStop2;
  const toss = era === 'old' ? C.toss1 : C.toss2;
  const askEnd = era === 'old' ? C.ask1End : C.ask2End;
  const v = bossVisit(f, {
    inAt: era === 'old' ? C.bossIn : C.bossIn2,
    stopAt,
    leaveAt: era === 'old' ? C.bossOut1 : C.bossTurn,
    peekAt: era === 'new' ? C.bossStop3 : undefined,
  });
  const talking = f >= stopAt - 2 && f < askEnd && f < toss + 30;
  const pose: BossPose = {
    walk: v.walk,
    facing: v.facing,
    hand: { x: -40, y: -300 },
    hold: f < toss ? 'note' : 'none',
    mouth: talking ? (Math.floor(f / 4) % 2 ? 'talk' : 'flat') : 'flat',
    browLift: 0,
    eyeOpen: blink(f, [40, 420]),
  };
  if (v.phase === 'in') pose.hand = { x: -60, y: -330 };
  if (v.phase === 'here') {
    // holds the note up while he talks, then flicks it at the monitor
    const up = clampIv(f, [stopAt, stopAt + 8], [0, 1]);
    const flick = clampIv(f, [toss - 4, toss], [0, 1]) * (1 - clampIv(f, [toss + 4, toss + 14], [0, 1]));
    pose.hand = { x: -60 - 50 * up - 50 * flick, y: -330 - 120 * up - 60 * flick };
    if (f > toss + 14) pose.hand = { x: -40, y: -300 };
  }
  if (v.phase === 'peek') {
    pose.mouth = f < C.thumbsUp + 10 ? 'o' : 'smile';
    pose.browLift = 14;
    pose.hand = f >= C.thumbsUp + 10 ? { x: -90, y: -460 } : { x: -40, y: -300 };
    pose.hold = f >= C.thumbsUp + 10 ? 'thumb' : 'none';
  }
  return { x: v.x, pose, visible: v.x < 2150 };
};

const bossHandWorld = (b: BossState) => ({
  x: b.x + b.pose.hand.x * BOSS_SCALE * b.pose.facing - 40 * BOSS_SCALE,
  y: L.floorY + (b.pose.hand.y - 50) * BOSS_SCALE,
});

const FlyingNote: React.FC<{ f: number; toss: number; land: number; era: 'old' | 'new' }> = ({ f, toss, land, era }) => {
  if (f < toss) return null;
  if (f >= land) {
    return (
      <g transform={`translate(${NOTE_POS.x} ${NOTE_POS.y}) rotate(${NOTE_POS.rot})`}>
        <StickyNote scale={NOTE_POS.scale} />
      </g>
    );
  }
  const start = bossHandWorld(bossAt(toss, era));
  const t = (f - toss) / (land - toss);
  const x = start.x + (NOTE_POS.x - start.x) * t;
  const y = start.y + (NOTE_POS.y - start.y) * t - 220 * Math.sin(Math.PI * t);
  return (
    <g transform={`translate(${x} ${y}) rotate(${-8 + (360 + NOTE_POS.rot + 8) * t})`}>
      <StickyNote scale={0.7 + (NOTE_POS.scale - 0.7) * t} />
    </g>
  );
};

// ---------- the runaway formula ----------
const RIBBON =
  'M 0 0 C 170 -12 340 -7 440 63 C 510 113 590 103 635 163 C 680 223 690 303 730 383 C 780 503 730 643 790 728 C 850 783 990 743 970 703 C 940 653 810 683 850 743 C 890 803 1040 803 1090 783';
const CHAR_W = 9.0;

const Ribbon: React.FC<{ f: number }> = ({ f }) => {
  const n = typedChars(f);
  if (n <= FX_CHARS) return null;
  const spill = OLD_FORMULA.slice(FX_CHARS, n);
  const start = fxBarRightEdge(OLD_SHEET);
  const w = screenToWorld(L, start.x, start.y);
  const len = spill.length * CHAR_W + 16;
  return (
    <g transform={`translate(${w.x} ${w.y})`}>
      <path id="ribbon-path" d={RIBBON} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={26} strokeDasharray={`${len} 100000`} transform="translate(3 5)" />
      <path d={RIBBON} fill="none" stroke="#FFFFFF" strokeWidth={26} strokeDasharray={`${len} 100000`} />
      <text fontFamily="Menlo, monospace" fontSize={15} fill="#1d1d1f" dy={5}>
        <textPath href="#ribbon-path" startOffset={4}>
          {spill}
        </textPath>
      </text>
    </g>
  );
};

// ---------- the ad ----------
export const Commission: React.FC = () => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const area: Rect = { x: 0, y: 0, w: 1920, h: 1080 };
  const { outOld, cardX, inNew } = swipe(f, { start: C.swipeStart, hold: C.swipeHold, cardOut: C.cardOut, end: C.swipeEnd }, width);

  const oldCam = camera(Math.min(f, C.swipeStart), OLD_CAMERA, rects, area);
  const newCam = camera(Math.max(f, C.swipeEnd), NEW_CAMERA, rects, area);
  const mOld = oldMinute(f);
  const bOld = bossAt(f, 'old');
  const bNew = bossAt(f, 'new');
  
  return (
    <AbsoluteFill style={{ background: '#E9E1D6', overflow: 'hidden' }}>
      {f < C.swipeHold ? (
        <AbsoluteFill style={{ translate: `${outOld}px 0px` }}>
          <div style={{ position: 'absolute', left: oldCam.tx, top: oldCam.ty, transformOrigin: '0 0', scale: String(oldCam.s) }}>
            <World
              layout={L}
              era="old"
              pose={oldPose(f)}
              clock={{ minute: mOld * 6, hour: 120 + mOld * 0.5 }}
              steam={f}
              keyboard={KEYBOARD}
              props={bossLayer(bOld)}
              front={
                <>
                  <FlyingNote f={f} toss={C.toss1} land={C.land1} era="old" />
                  <Ribbon f={Math.min(f, C.enter)} />
                </>
              }
              screen={<OldScreen frame={f} />}
            />
            <Bubble f={f} from={C.ask1} to={C.ask1End} x={bOld.x + 40} y={BUBBLE_Y} lines={['Commission for every rep.', 'By five!']} />
          </div>
          <Caption f={f} from={C.typeStart} to={176} text="How hard can it be?" portrait={false} top={900} />
        </AbsoluteFill>
      ) : null}

      {f >= C.cardOut ? (
        <AbsoluteFill style={{ translate: `${inNew}px 0px` }}>
          <div style={{ position: 'absolute', left: newCam.tx, top: newCam.ty, transformOrigin: '0 0', scale: String(newCam.s) }}>
            <World
              layout={L}
              era="new"
              pose={newPose(f)}
              clock={{ minute: 72 + (f - C.swipeEnd) * 0.02, hour: 126 }}
              steam={f}
              keyboard={KEYBOARD}
              props={bossLayer(bNew)}
              front={<FlyingNote f={f} toss={C.toss2} land={C.land2} era="new" />}
              screen={<NewScreen frame={f} />}
            />
            <Bubble f={f} from={C.ask2} to={C.ask2End} x={bNew.x + 40} y={BUBBLE_Y} lines={['Commission for every rep.', 'By five!']} />
            <Bubble f={f} from={C.already} to={C.endCard} x={bNew.x + 40} y={BUBBLE_Y} lines={['…Already?']} />
          </div>
          <Caption f={f} from={C.done} to={C.already - 2} text="Watch every edit. Undo any of it with ⌘Z." portrait={false} size={60} top={900} />
        </AbsoluteFill>
      ) : null}

      {f >= C.swipeStart && f < C.swipeEnd ? <SwipeCard x={cardX} portrait={false} /> : null}
      {f >= C.endCard ? (
        <EndCard
          f={f}
          start={C.endCard}
          portrait={false}
          tagline="Your AI assistant edits the sheet. You watch every change."
          button="Get it on the Mac App Store"
          note="For Mac. Works with AI assistants that support MCP."
        />
      ) : null}
      <CommissionSoundtrack />
    </AbsoluteFill>
  );
};

