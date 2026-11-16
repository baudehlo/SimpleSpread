import React from 'react';
import { Sequence, interpolate, staticFile, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { P } from './timeline';

const sfx = (name: string) => staticFile(`audio/${name}.wav`);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const keyFrames: number[] = [];
for (const [a, b] of [
  [P.prompt1Start, P.prompt1End],
  [P.prompt2Start, P.prompt2End],
]) {
  for (let f = a; f < b; f += 2) keyFrames.push(f);
}

const stepFrames: number[] = [];
for (const [a, b] of [
  [P.bossIn, P.bossStop],
  [P.bossOut1, P.bossOut1 + 24],
  [P.bossIn2, P.bossStop2],
  [P.bossTurn, P.bossTurn + 24],
]) {
  for (let f = a + 3; f < b; f += 7) stepFrames.push(f);
}

const tickFrames: number[] = [];
for (let f = P.spinStart; f < P.spinEnd; f += 3) tickFrames.push(f);

const VO = [
  { name: 'vo-new-era', from: P.swipeHold - 4, frames: 81 },
  { name: 'vo-tagline-pivot', from: P.tagline, frames: 180 },
];
const ducked = (f: number) => VO.some((v) => f >= v.from - 4 && f < v.from + v.frames + 4);

export const PivotSoundtrack: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Sequence name="Music: old" from={0} durationInFrames={P.swipeStart + 12} premountFor={fps}>
        <Audio
          src={sfx('music-old')}
          volume={(f) =>
            // quieter under the tutorial's voice, then gone for the swipe
            interpolate(f, [P.videoOpen, P.videoOpen + 6, P.asleep, P.asleep + 10], [0.8, 0.45, 0.45, 0.8], clamp) *
            interpolate(f, [P.swipeStart - 6, P.swipeStart + 12], [1, 0], clamp)
          }
        />
      </Sequence>
      <Sequence name="Music: new era" from={P.cardOut} premountFor={fps}>
        <Audio src={sfx('music-new-xl')} volume={(f) => (ducked(f + P.cardOut) ? 0.4 : 0.9)} />
      </Sequence>

      {stepFrames.map((f) => (
        <Sequence key={`step${f}`} name="Step" from={f} durationInFrames={5}>
          <Audio src={sfx('step')} volume={0.35} />
        </Sequence>
      ))}
      <Sequence name="Click" from={P.videoOpen - 5} durationInFrames={5}><Audio src={sfx('click')} volume={0.7} /></Sequence>
      <Sequence name="Video opens" from={P.videoOpen} durationInFrames={8}><Audio src={sfx('pop')} volume={0.4} /></Sequence>
      <Sequence name="Tutorial voice" from={P.videoOpen + 6} durationInFrames={P.asleep + 10 - P.videoOpen} premountFor={fps}>
        <Audio src={sfx('vo-tutorial')} volume={(f) => interpolate(f, [P.droop - P.videoOpen, P.asleep + 4 - P.videoOpen], [0.8, 0], clamp)} />
      </Sequence>
      {tickFrames.map((f) => (
        <Sequence key={`tick${f}`} name="Tick" from={f} durationInFrames={3}>
          <Audio src={sfx('tick')} volume={0.45} />
        </Sequence>
      ))}
      <Sequence name="Snore" from={P.asleep} durationInFrames={P.well - P.asleep} premountFor={fps}><Audio src={sfx('snore')} volume={0.8} /></Sequence>
      <Sequence name="Boss peeks in" from={P.peek1} durationInFrames={8}><Audio src={sfx('pop')} volume={0.5} /></Sequence>
      <Sequence name="Jolt" from={P.well} durationInFrames={20}><Audio src={sfx('whoosh')} volume={0.6} /></Sequence>
      <Sequence name="Sad trombone" from={P.well + 8} durationInFrames={70}><Audio src={sfx('sad-trombone')} volume={0.5} /></Sequence>
      <Sequence name="Whoosh in" from={P.swipeStart - 2} durationInFrames={20}><Audio src={sfx('whoosh')} volume={0.7} /></Sequence>
      <Sequence name="Whoosh out" from={P.cardOut - 2} durationInFrames={20}><Audio src={sfx('whoosh')} volume={0.7} /></Sequence>

      <Sequence name="Click" from={P.clickInput - 1} durationInFrames={5}><Audio src={sfx('click')} volume={0.7} /></Sequence>
      {keyFrames.map((f, i) => (
        <Sequence key={`key${f}`} name="Key" from={f} durationInFrames={3}>
          <Audio src={sfx(`key${i % 3}`)} volume={0.45} />
        </Sequence>
      ))}
      <Sequence name="Send" from={P.send1} durationInFrames={8}><Audio src={sfx('pop')} volume={0.5} /></Sequence>
      <Sequence name="Send" from={P.send2} durationInFrames={8}><Audio src={sfx('pop')} volume={0.5} /></Sequence>
      {[P.call1, P.call2, P.call3, P.call4, P.call5].map((f) => (
        <Sequence key={`call${f}`} name="Agent edit" from={f} durationInFrames={3}>
          <Audio src={sfx('tick')} volume={0.6} />
        </Sequence>
      ))}
      <Sequence name="Done" from={P.done1} durationInFrames={36}><Audio src={sfx('ding')} volume={0.45} /></Sequence>
      <Sequence name="Boss peeks in" from={P.peek2} durationInFrames={8}><Audio src={sfx('pop')} volume={0.5} /></Sequence>
      <Sequence name="Done" from={P.done2} durationInFrames={36}><Audio src={sfx('ding')} volume={0.45} /></Sequence>
      <Sequence name="End card" from={P.endCard + 4} durationInFrames={8}><Audio src={sfx('pop')} volume={0.5} /></Sequence>

      {VO.map((v) => (
        <Sequence key={v.name} name={v.name} from={v.from} durationInFrames={v.frames + 6} premountFor={fps}>
          <Audio src={sfx(v.name)} />
        </Sequence>
      ))}
    </>
  );
};
