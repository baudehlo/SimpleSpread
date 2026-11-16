import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ChairAndLegs, Hand, Pose, Upper } from './Character';

const base: Pose = {
  hand: { x: -230, y: -110 },
  handMode: 'mouse',
  fingers: [0, 0, 0, 0],
  squeeze: 0,
  eyeOpen: 1,
  pupil: { x: -4, y: -3 },
  brow: 0,
  browLift: 0,
  mouth: 'smile',
  headTilt: 0,
  headDrop: 0,
  lean: 0,
  hairBlow: 0,
};

// Dev-only still for judging the character and hands up close.
export const CharacterSheet: React.FC = () => (
  <AbsoluteFill style={{ background: '#EFE7DC' }}>
    <svg width={1920} height={1080}>
      <g transform="translate(480 700) scale(1.5)">
        <ChairAndLegs />
        <Upper pose={base} />
      </g>
      <g transform="translate(1000 300) scale(4)">
        <Hand pose={base} />
      </g>
      <g transform="translate(1500 300) scale(4)">
        <Hand pose={{ ...base, squeeze: 1 }} />
      </g>
      <g transform="translate(1100 780) scale(4)">
        <Hand pose={{ ...base, handMode: 'drum', fingers: [0, 0, 40, 0] }} />
      </g>
      <g transform="translate(1600 820) scale(4)">
        <Hand pose={{ ...base, handMode: 'thumb' }} />
      </g>
    </svg>
  </AbsoluteFill>
);
