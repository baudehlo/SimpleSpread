import React from 'react';
import { Sequence, interpolate, staticFile, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { C } from './timeline';

const sfx = (name: string) => staticFile(`audio/${name}.wav`);

// Key clacks: the old-era typing speeds up (every 3 frames, then every frame); the prompt is steady.
const keyFrames: number[] = [];
for (let f = C.typeStart; f < C.typeEnd; ) {
  keyFrames.push(f);
  f += Math.max(1, Math.round(3 - (2 * (f - C.typeStart)) / (C.typeEnd - C.typeStart)));
}
for (let f = C.promptStart; f < C.promptEnd; f += 2) keyFrames.push(f);

const stepFrames: number[] = [];
for (const [a, b] of [
  [C.bossIn, C.bossStop],
  [C.bossOut1, C.bossOut1 + 24],
  [C.bossIn2, C.bossStop2],
  [C.bossTurn, C.bossTurn + 24],
]) {
  for (let f = a + 3; f < b; f += 7) stepFrames.push(f);
}

const VO = [
  { name: 'vo-new-era', from: C.swipeHold - 4, frames: 81 },
  { name: 'vo-tagline-ai', from: C.endCard + 8, frames: 177 },
];
const ducked = (f: number) => VO.some((v) => f >= v.from - 4 && f < v.from + v.frames + 4);

export const CommissionSoundtrack: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Sequence name="Music: old" from={0} durationInFrames={C.swipeStart + 12} premountFor={fps}>
        <Audio src={sfx('music-old')} volume={(f) => interpolate(f, [C.swipeStart - 6, C.swipeStart + 12], [0.8, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      </Sequence>
      <Sequence name="Music: new era" from={C.cardOut} premountFor={fps}>
        <Audio src={sfx('music-new-long')} volume={(f) => (ducked(f + C.cardOut) ? 0.4 : 0.9)} />
      </Sequence>

      {stepFrames.map((f) => (
        <Sequence key={`step${f}`} name="Step" from={f} durationInFrames={5}>
          <Audio src={sfx('step')} volume={0.35} />
        </Sequence>
      ))}
      <Sequence name="Note lands" from={C.land1} durationInFrames={10}><Audio src={sfx('thwap')} volume={0.8} /></Sequence>
      <Sequence name="Note lands" from={C.land2} durationInFrames={10}><Audio src={sfx('thwap')} volume={0.8} /></Sequence>
      <Sequence name="Click" from={C.clickCell - 1} durationInFrames={5}><Audio src={sfx('click')} volume={0.7} /></Sequence>
      <Sequence name="Click" from={C.clickInput - 1} durationInFrames={5}><Audio src={sfx('click')} volume={0.7} /></Sequence>
      {keyFrames.map((f, i) => (
        <Sequence key={`key${f}`} name="Key" from={f} durationInFrames={3}>
          <Audio src={sfx(`key${i % 3}`)} volume={0.45} />
        </Sequence>
      ))}
      <Sequence name="Paper" from={160} durationInFrames={C.enter - 160} premountFor={fps}><Audio src={sfx('rustle')} volume={0.7} /></Sequence>
      <Sequence name="Buzzer" from={C.enter + 1} durationInFrames={18}><Audio src={sfx('buzzer')} volume={0.35} /></Sequence>
      <Sequence name="Steam" from={C.steamStart} durationInFrames={42}><Audio src={sfx('hiss')} volume={0.6} /></Sequence>
      <Sequence name="Sad trombone" from={C.steamStart + 8} durationInFrames={70}><Audio src={sfx('sad-trombone')} volume={0.5} /></Sequence>
      <Sequence name="Whoosh in" from={C.swipeStart - 2} durationInFrames={20}><Audio src={sfx('whoosh')} volume={0.7} /></Sequence>
      <Sequence name="Whoosh out" from={C.cardOut - 2} durationInFrames={20}><Audio src={sfx('whoosh')} volume={0.7} /></Sequence>

      <Sequence name="Send" from={C.send} durationInFrames={8}><Audio src={sfx('pop')} volume={0.5} /></Sequence>
      <Sequence name="Agent edit" from={C.call1} durationInFrames={3}><Audio src={sfx('tick')} volume={0.6} /></Sequence>
      <Sequence name="Agent edit" from={C.call2} durationInFrames={3}><Audio src={sfx('tick')} volume={0.6} /></Sequence>
      <Sequence name="Agent edit" from={C.call3} durationInFrames={3}><Audio src={sfx('tick')} volume={0.6} /></Sequence>
      <Sequence name="Done" from={C.done} durationInFrames={36}><Audio src={sfx('ding')} volume={0.45} /></Sequence>
      <Sequence name="Boss peeks in" from={C.bossStop3} durationInFrames={8}><Audio src={sfx('pop')} volume={0.5} /></Sequence>
      <Sequence name="End card" from={C.endCard + 4} durationInFrames={8}><Audio src={sfx('pop')} volume={0.5} /></Sequence>

      {VO.map((v) => (
        <Sequence key={v.name} name={v.name} from={v.from} durationInFrames={v.frames + 6} premountFor={fps}>
          <Audio src={sfx(v.name)} />
        </Sequence>
      ))}
    </>
  );
};
