import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { Pose } from './Character';
import { FILE_POS, LANDSCAPE, Layout, PORTRAIT, Rect, shots } from './layout';
import { NEW_CAMERA, OLD_CAMERA, T } from './timeline';
import { Caption, EndCard, SwipeCard, basePose, blink, camera, drumFingers, press, swipe, toLocal } from './shared';
import { Screen } from './Screen';
import { World } from './World';
import { clampIv } from './util';
import { Soundtrack } from './Soundtrack';

export type AdProps = { orientation: 'landscape' | 'portrait' };

const oldPose = (f: number, l: Layout): Pose => {
  const p = basePose();
  const onMouse = toLocal(l, l.mouse.x + 12, l.mouse.y - 22);
  const drum = toLocal(l, l.mouse.x + (l.name === 'landscape' ? 120 : 95), l.deskY - 18 - 30 * l.character.scale); // fingertips mid-way across the desk top
  const toDrum = clampIv(f, [T.drumStart - 6, T.drumStart + 2], [0, 1]);
  const back = clampIv(f, [T.drumEnd, T.drumEnd + 8], [0, 1]);
  const k = toDrum * (1 - back);
  p.hand = { x: onMouse.x + (drum.x - onMouse.x) * k, y: onMouse.y + (drum.y - onMouse.y) * k };
  p.handMode = f >= T.drumStart - 2 && f < T.drumEnd + 4 ? 'drum' : 'mouse';
  p.fingers = f >= T.drumStart + 2 && f < T.drumEnd ? drumFingers(f) : [0, 0, 0, 0];
  p.squeeze = press(f, [T.click1, T.click2]);
  p.eyeOpen = blink(f, [24, 96, 132, 178]);
  // impatience builds
  p.mouth = f < T.bounceStart + 20 ? 'smile' : f < 110 ? 'flat' : f < T.slumpStart ? 'wavy' : 'frown';
  p.brow = clampIv(f, [T.bounceStart + 20, 140], [0, 10]);
  if (f >= T.drumStart && f < T.clockSpinStart) {
    p.eyeOpen = Math.min(p.eyeOpen, 0.5);
    p.headTilt = clampIv(f, [T.drumStart, T.drumStart + 10], [0, 5]);
  }
  if (f >= T.clockSpinStart - 6 && f < T.slumpStart) {
    // glance up at the wall clock, eyes widening as it spins
    p.pupil = { x: 5, y: -7 };
    p.eyeOpen = f >= T.clockSpinStart + 18 ? 1 : 0.8;
    p.browLift = clampIv(f, [T.clockSpinStart + 10, T.clockSpinStart + 20], [0, 10]);
    p.mouth = f > T.clockSpinStart + 18 ? 'o' : 'wavy';
    p.headTilt = -6;
  }
  if (f >= T.slumpStart) {
    const s = clampIv(f, [T.slumpStart, T.slumpStart + 14], [0, 1]);
    p.lean = 10 * s;
    p.headDrop = 14 * s;
    p.headTilt = 10 * s;
    p.eyeOpen = 1 - 0.6 * s;
    p.pupil = { x: -5, y: 2 };
    p.brow = 14;
  }
  return p;
};

const newPose = (f: number, l: Layout): Pose => {
  const p = basePose();
  const onMouse = toLocal(l, l.mouse.x + 12, l.mouse.y - 22);
  // In the vertical room the monitor is closer, so the thumb stays nearer the body.
  const thumb = l.name === 'landscape' ? { x: -170, y: -255 } : { x: -125, y: -175 };
  const up = clampIv(f, [T.thumbsUp, T.thumbsUp + 8], [0, 1], Easing.out(Easing.back(1.6)));
  p.hand = { x: onMouse.x + (thumb.x - onMouse.x) * up, y: onMouse.y + (thumb.y - onMouse.y) * up };
  p.handMode = f >= T.thumbsUp + 4 ? 'thumb' : 'mouse';
  p.squeeze = press(f, [T.newClick1, T.newClick2]);
  p.mouth = 'flat';
  p.eyeOpen = Math.min(f < T.newOpen ? 0.6 : 1, blink(f, [T.newOpen + 50]));
  if (f >= T.newOpen) {
    const blow = clampIv(f, [T.newOpen, T.newOpen + 3], [0, 1], Easing.out(Easing.quad)) *
      (1 - clampIv(f, [T.newOpen + 30, T.newOpen + 44], [0, 1]));
    p.hairBlow = blow;
    p.lean = -8 * blow;
    p.browLift = 14 * clampIv(f, [T.newOpen, T.newOpen + 3], [0, 1]) * (1 - clampIv(f, [T.newOpen + 34, T.newOpen + 44], [0, 0.6]));
    p.mouth = f < T.newOpen + 26 ? 'o' : 'grin';
  }
  if (f >= T.thumbsUp) {
    p.pupil = { x: 3, y: 0 };
    p.headTilt = -4;
  }
  return p;
};

// ---------- the ad ----------
export const Ad: React.FC<AdProps> = ({ orientation }) => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const portrait = orientation === 'portrait';
  const l = portrait ? PORTRAIT : LANDSCAPE;
  const rects = shots(l);
  const area: Rect = portrait ? { x: 0, y: 330, w: 1080, h: 1330 } : { x: 0, y: 0, w: 1920, h: 1080 };

  const { outOld, cardX, inNew } = swipe(f, { start: T.swipeStart, hold: T.swipeHold, cardOut: T.cardOut, end: T.swipeEnd }, width);

  // Old-era screen state
  const cursorOld = {
    x: clampIv(f, [T.cursorStart, T.click1 - 6], [1060, FILE_POS.x], Easing.inOut(Easing.cubic)),
    y: clampIv(f, [T.cursorStart, T.click1 - 6], [640, FILE_POS.y], Easing.inOut(Easing.cubic)),
  };
  const oldCam = camera(Math.min(f, T.swipeStart), OLD_CAMERA, rects, area);
  const spin = clampIv(f, [T.clockSpinStart, T.clockSpinEnd], [0, 1], Easing.inOut(Easing.quad));
  const oldClock = { minute: 246 + f * 0.6 + spin * 1080, hour: 300 + spin * 90 };

  // New-era screen state
  // After the window opens the cursor drifts off so it does not cover the data.
  const away = clampIv(f, [T.newOpen + 3, T.newOpen + 15], [0, 1], Easing.inOut(Easing.cubic));
  const cursorNew = {
    x: clampIv(f, [T.swipeEnd, T.newClick1 - 6], [1060, FILE_POS.x], Easing.inOut(Easing.cubic)) + away * 470,
    y: clampIv(f, [T.swipeEnd, T.newClick1 - 6], [640, FILE_POS.y], Easing.inOut(Easing.cubic)) + away * 520,
  };
  const newCam = camera(Math.max(f, T.swipeEnd), NEW_CAMERA, rects, area);
  const windowOpen = clampIv(f, [T.newOpen, T.newOpen + 5], [0, 1], Easing.out(Easing.back(1.8)));
  const newClock = { minute: 246 + 50 + (f - T.swipeEnd) * 0.6, hour: 300 + 95 };


  return (
    <AbsoluteFill style={{ background: '#E9E1D6', overflow: 'hidden' }}>
      {f < T.swipeHold ? (
        <AbsoluteFill style={{ translate: `${outOld}px 0px` }}>
          <div style={{ position: 'absolute', left: oldCam.tx, top: oldCam.ty, transformOrigin: '0 0', scale: String(oldCam.s) }}>
            <World
              layout={l}
              era="old"
              pose={oldPose(f, l)}
              clock={oldClock}
              steam={f}
              screen={
                <Screen
                  era="old"
                  frame={f}
                  cursor={f >= T.click1 ? FILE_POS : cursorOld}
                  clicks={[T.click1, T.click2]}
                  bounce={{ start: T.bounceStart }}
                  fileSelected={f >= T.click1}
                  cobweb={clampIv(f, [T.slumpStart - 10, T.slumpStart + 30], [0, 1])}
                  windowOpen={0}
                  menuTime="Wed 9:41 AM"
                />
              }
            />
          </div>
          <Caption f={f} from={4} to={48} text="Double-click a CSV…" portrait={portrait} />
          <Caption f={f} from={62} to={146} text="Opening…" portrait={portrait} />
          <Caption f={f} from={152} to={244} text="Still opening…" portrait={portrait} />
          <Caption f={f} from={250} to={300} text="Any minute now…" portrait={portrait} />
        </AbsoluteFill>
      ) : null}

      {f >= T.cardOut ? (
        <AbsoluteFill style={{ translate: `${inNew}px 0px` }}>
          <div style={{ position: 'absolute', left: newCam.tx, top: newCam.ty, transformOrigin: '0 0', scale: String(newCam.s) }}>
            <World
              layout={l}
              era="new"
              pose={newPose(f, l)}
              clock={newClock}
              steam={f}
              screen={
                <Screen
                  era="new"
                  frame={f}
                  cursor={cursorNew}
                  clicks={[T.newClick1, T.newClick2]}
                  bounce={null}
                  fileSelected={f >= T.newClick1}
                  cobweb={0}
                  windowOpen={windowOpen}
                  menuTime="Wed 9:41 AM"
                />
              }
            />
          </div>
          <Caption f={f} from={T.swipeEnd + 2} to={T.newClick2 + 1} text="Double-click a CSV…" portrait={portrait} />
          <Caption f={f} from={T.newOpen} to={T.endCard + 4} text="It’s already open." portrait={portrait} />
        </AbsoluteFill>
      ) : null}

      {f >= T.swipeStart && f < T.swipeEnd ? <SwipeCard x={cardX} portrait={portrait} /> : null}
      {f >= T.endCard ? (
        <EndCard
          f={f}
          start={T.endCard}
          portrait={portrait}
          tagline="Fast, native spreadsheets for Mac and iPad."
          button="Get it on the App Store"
        />
      ) : null}

      <Soundtrack />
    </AbsoluteFill>
  );
};
