import React from 'react';
import { Sequence, interpolate, staticFile, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { T } from './timeline';

const sfx = (name: string) => staticFile(`audio/${name}.wav`);

// Frames where a drumming finger lands (matches drumFingers in Ad.tsx: period 14, lift lasts 5).
const tapFrames: number[] = [];
for (let f = T.drumStart + 2; f < T.drumEnd; f++) {
  for (let i = 0; i < 4; i++) {
    if ((((f - (3 - i) * 2) % 14) + 14) % 14 === 5) tapFrames.push(f);
  }
}
const tickFrames: number[] = [];
for (let f = T.clockSpinStart; f < T.clockSpinEnd; f += 3) tickFrames.push(f);

const VO = [
  { name: 'vo-new-era', from: T.swipeHold - 4, frames: 81 },
  { name: 'vo-open', from: T.newOpen + 16, frames: 41 },
  { name: 'vo-tagline', from: T.endCard + 8, frames: 138 },
];
const ducked = (f: number) => VO.some((v) => f >= v.from - 4 && f < v.from + v.frames + 4);

export const Soundtrack: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Sequence name="Music: hold" from={0} durationInFrames={T.swipeStart + 12} premountFor={fps}>
        <Audio src={sfx('music-old')} volume={(f) => interpolate(f, [T.swipeStart - 6, T.swipeStart + 12], [0.9, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      </Sequence>
      <Sequence name="Music: new era" from={T.cardOut} premountFor={fps}>
        <Audio src={sfx('music-new')} volume={(f) => (ducked(f + T.cardOut) ? 0.4 : 1)} />
      </Sequence>

      <Sequence name="Click" from={T.click1 - 1} durationInFrames={10}><Audio src={sfx('click')} volume={0.7} /></Sequence>
      <Sequence name="Click" from={T.click2 - 1} durationInFrames={10}><Audio src={sfx('click')} volume={0.7} /></Sequence>
      {tapFrames.map((f) => (
        <Sequence key={`tap${f}`} name="Tap" from={f} durationInFrames={6}>
          <Audio src={sfx('tap')} volume={0.4} />
        </Sequence>
      ))}
      {tickFrames.map((f) => (
        <Sequence key={`tick${f}`} name="Tick" from={f} durationInFrames={3}>
          <Audio src={sfx('tick')} volume={0.6} />
        </Sequence>
      ))}
      <Sequence name="Sad trombone" from={T.slumpStart + 2} durationInFrames={70}><Audio src={sfx('sad-trombone')} volume={0.55} /></Sequence>
      <Sequence name="Whoosh in" from={T.swipeStart - 2} durationInFrames={20}><Audio src={sfx('whoosh')} volume={0.7} /></Sequence>
      <Sequence name="Whoosh out" from={T.cardOut - 2} durationInFrames={20}><Audio src={sfx('whoosh')} volume={0.7} /></Sequence>

      <Sequence name="Click" from={T.newClick1 - 1} durationInFrames={10}><Audio src={sfx('click')} volume={0.7} /></Sequence>
      <Sequence name="Click" from={T.newClick2 - 1} durationInFrames={10}><Audio src={sfx('click')} volume={0.7} /></Sequence>
      <Sequence name="Pop" from={T.newOpen} durationInFrames={8}><Audio src={sfx('pop')} volume={0.6} /></Sequence>
      <Sequence name="Ding" from={T.newOpen + 1} durationInFrames={36}><Audio src={sfx('ding')} volume={0.5} /></Sequence>
      <Sequence name="Pop" from={T.endCard + 4} durationInFrames={8}><Audio src={sfx('pop')} volume={0.5} /></Sequence>

      {VO.map((v) => (
        <Sequence key={v.name} name={v.name} from={v.from} durationInFrames={v.frames + 6} premountFor={fps}>
          <Audio src={sfx(v.name)} />
        </Sequence>
      ))}
    </>
  );
};
