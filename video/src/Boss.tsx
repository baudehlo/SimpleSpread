import React from 'react';
import { Limb, Mouth, ThumbHand } from './Character';

export type BossPose = {
  walk: number; // walk-cycle phase in radians; 0 = standing
  facing: 1 | -1; // 1 faces left (toward the desk), -1 faces right (leaving)
  hand: { x: number; y: number }; // near hand, local coordinates (origin = between the feet)
  hold: 'none' | 'note' | 'thumb';
  mouth: Mouth;
  browLift: number;
  eyeOpen: number;
};

const SKIN = '#EBB48E';
const SKIN_SHADE = '#D69A73';
const SKIN_DEEP = '#B97D58';
const SHIRT = '#F7F7F4';
const SHIRT_SHADE = '#D9DCE3';
const TIE = '#C9443B';
const TIE_SHADE = '#A3352E';
const PANTS = '#5A5F6E';
const PANTS_SHADE = '#444856';
const GREY = '#B9BCC4';
const GREY_SHADE = '#9599A3';

export const NOTE_TEXT = ['5% up to $10k', '7% up to $50k', '10% above'];

export const StickyNote: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    <rect x={-62} y={-58} width={124} height={116} fill="#000" opacity={0.12} transform="translate(4 5)" />
    <rect x={-62} y={-58} width={124} height={116} fill="#FFE27A" />
    <rect x={-62} y={-58} width={124} height={22} fill="#F7D35A" />
    {NOTE_TEXT.map((t, i) => (
      <text
        key={t}
        x={-52}
        y={-14 + i * 26}
        fontFamily="'Marker Felt', 'Chalkboard SE', 'Comic Sans MS', sans-serif"
        fontSize={17}
        fill="#2B2F36"
      >
        {t}
      </text>
    ))}
  </g>
);

// The boss, standing. Drawn facing left; `facing: -1` mirrors him to walk out.
export const Boss: React.FC<{ pose: BossPose }> = ({ pose }) => {
  // legs stand a little apart; walking swings them
  const sw = 14 + Math.sin(pose.walk) * 22;
  const swFar = -14 + Math.sin(pose.walk) * 22;
  const bob = Math.abs(Math.sin(pose.walk)) * -6;
  const hip = { x: 6, y: -250 };
  const sh = { x: -4, y: -440 };
  const e = { x: (sh.x + pose.hand.x) / 2 + 26, y: (sh.y + pose.hand.y) / 2 + 30 };
  return (
    <g transform={`scale(${pose.facing} 1)`}>
      <g transform={`translate(0 ${bob})`}>
        {/* far leg, far arm */}
        <Limb x1={hip.x + 10} y1={hip.y} x2={hip.x - swFar} y2={-14} w={58} base={PANTS_SHADE} shade="#3A3D49" />
        <path d={`M ${hip.x - swFar - 40} 0 q 0 -22 26 -22 h 30 q 12 0 12 12 v 10 z`} fill="#1E2127" />
        <Limb x1={sh.x + 24} y1={sh.y + 10} x2={sh.x + 30 - sw * 0.6} y2={-280} w={36} base={SHIRT_SHADE} shade="#BFC3CC" />

        {/* near leg */}
        <Limb x1={hip.x - 10} y1={hip.y} x2={hip.x + sw - 28} y2={-14} w={60} base={PANTS} shade={PANTS_SHADE} />
        <path d={`M ${hip.x + sw - 28 - 42} 0 q 0 -24 28 -24 h 30 q 14 0 14 14 v 10 z`} fill="#262A31" />

        {/* torso with a bit of a belly */}
        <path d="M -48 -262 C -78 -330 -66 -420 -36 -458 C -6 -480 34 -472 50 -440 C 66 -400 66 -300 52 -262 Z" fill={SHIRT} />
        <path d="M 30 -452 C 58 -420 62 -320 52 -262 H 20 C 34 -320 36 -400 30 -452 Z" fill={SHIRT_SHADE} />
        <rect x={-50} y={-276} width={104} height={22} rx={8} fill="#3B3F4B" />
        <rect x={-18} y={-274} width={20} height={18} rx={3} fill="#C9A34A" />
        {/* tie */}
        <path d="M -20 -452 l 16 0 l 4 14 l -6 6 l 8 130 l -14 18 l -14 -18 l 8 -130 l -6 -6 z" fill={TIE} />
        <path d="M -4 -438 l -6 6 l 8 130 l -6 8 l 4 -10 l -8 -130 z" fill={TIE_SHADE} />
        {/* collar */}
        <path d="M -30 -462 l 16 22 l 8 -20 z" fill="#fff" stroke={SHIRT_SHADE} strokeWidth={2} />
        <path d="M 14 -464 l -14 26 l -4 -18 z" fill="#fff" stroke={SHIRT_SHADE} strokeWidth={2} />

        {/* head */}
        <g transform="translate(-8 -548)">
          <rect x={-20} y={50} width={36} height={30} rx={10} fill={SKIN_SHADE} />
          <circle r={80} fill={SKIN_SHADE} />
          <circle cx={-12} cy={-10} r={76} fill={SKIN} />
          <ellipse cx={-30} cy={-50} rx={24} ry={12} fill="#F6CDAE" transform="rotate(-25 -30 -50)" />
          {/* grey hair round the back and sides; bald on top */}
          <path d="M 20 -56 C 64 -54 86 -10 76 30 C 70 46 56 52 44 44 C 58 18 52 -20 22 -38 Z" fill={GREY} />
          <path d="M 66 -24 C 80 0 76 26 64 40 C 70 14 70 -6 60 -26 Z" fill={GREY_SHADE} />
          <ellipse cx={32} cy={6} rx={14} ry={20} fill={SKIN_SHADE} />
          {/* eyebrow, glasses, eye */}
          <rect x={-70} y={-40 - pose.browLift} width={36} height={9} rx={4.5} fill={GREY_SHADE} />
          <ellipse cx={-50} cy={-12} rx={10} ry={Math.max(2, 11 * pose.eyeOpen)} fill="#fff" />
          {pose.eyeOpen > 0.2 ? <circle cx={-54} cy={-12} r={5.5} fill="#22252B" /> : null}
          <circle cx={-50} cy={-12} r={20} fill="none" stroke="#2B2F36" strokeWidth={5} />
          <path d="M -30 -14 L 24 -6" stroke="#2B2F36" strokeWidth={5} strokeLinecap="round" />
          {/* nose and moustache */}
          <path d="M -76 -2 q -20 16 -2 26 q 8 2 12 -4 z" fill={SKIN_SHADE} />
          <path d="M -80 26 q 14 -10 34 -2 q -2 10 -16 10 q -12 0 -18 -8 z" fill={GREY_SHADE} />
          <g transform="translate(4 8)">
            <Mouth type={pose.mouth} />
          </g>
          <path d="M 10 70 q -30 10 -60 -4" stroke={SKIN_DEEP} strokeWidth={4} fill="none" opacity={0.4} />
        </g>

        {/* near arm */}
        <Limb x1={sh.x} y1={sh.y} x2={e.x} y2={e.y} w={42} base={SHIRT} shade={SHIRT_SHADE} />
        <Limb x1={e.x} y1={e.y} x2={pose.hand.x} y2={pose.hand.y} w={36} base={SHIRT} shade={SHIRT_SHADE} />
        <g transform={`translate(${pose.hand.x} ${pose.hand.y})`}>
          {pose.hold === 'thumb' ? (
            <ThumbHand />
          ) : (
            <g>
              {pose.hold === 'note' ? (
                <g transform="translate(-40 -50) rotate(-8)">
                  <StickyNote scale={0.7} />
                </g>
              ) : null}
              <circle r={20} fill={SKIN_SHADE} />
              <circle cx={-3} cy={-3} r={16} fill={SKIN} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
