import React, { useId } from 'react';

export type Mouth = 'flat' | 'frown' | 'o' | 'smile' | 'grin' | 'wavy' | 'tongue' | 'talk';

export type Pose = {
  // Hand target in character-local coordinates (origin = hips on the seat, facing left).
  hand: { x: number; y: number };
  handMode: 'mouse' | 'drum' | 'thumb';
  fingers: [number, number, number, number]; // lift for drumming, 0..40
  squeeze: number; // 0..1, index finger press on the mouse
  eyeOpen: number; // 0..1
  pupil: { x: number; y: number };
  brow: number; // degrees, + = worried/inner up, - = angry/determined
  browLift: number; // px
  mouth: Mouth;
  headTilt: number; // degrees
  headDrop: number; // px
  lean: number; // degrees, torso rotation around hips (+ = forward/left)
  hairBlow: number; // 0..1
  sweat?: number; // 0..1, a drop on the temple
  steam?: number; // 0..1, steam out of the ear
  t?: number; // frame, for the steam and talking wobble
};

// Light comes from the upper left (the monitor), so shadows sit on the right and underneath.
const SKIN = '#F4C7A1';
const SKIN_SHADE = '#E2A57E';
const SKIN_DEEP = '#C98A64';
const SKIN_LIGHT = '#FBDCC0';
const BLUSH = '#F09A86';
const SHIRT = '#4174B0';
const SHIRT_SHADE = '#30598C';
const SHIRT_LIGHT = '#5A8CC6';
const PANTS = '#353C50';
const PANTS_SHADE = '#262B3A';
const HAIR = '#3E2C21';
const HAIR_SHADE = '#2A1D15';
const HAIR_LIGHT = '#6A4C3A';
const SHOE = '#24272E';
const CHAIR = '#4C515D';
const CHAIR_SHADE = '#383C46';
const CHAIR_LIGHT = '#5E6471';

const UPPER = 125;
const FORE = 125;

// Two-bone IK. Returns the elbow position, bending downward.
const elbowFor = (sx: number, sy: number, hx: number, hy: number) => {
  const dx = hx - sx;
  const dy = hy - sy;
  const d = Math.min(Math.hypot(dx, dy), UPPER + FORE - 0.01);
  const a = Math.acos((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d));
  const ang = Math.atan2(dy, dx) - a;
  return { x: sx + UPPER * Math.cos(ang), y: sy + UPPER * Math.sin(ang) };
};

// A rounded limb with a shadow along its lower/right edge: a full-width dark capsule,
// then a narrower base-colour capsule shifted toward the light.
export const Limb: React.FC<{ x1: number; y1: number; x2: number; y2: number; w: number; base: string; shade: string }> = ({
  x1,
  y1,
  x2,
  y2,
  w,
  base,
  shade,
}) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1;
  let nx = -(y2 - y1) / L;
  let ny = (x2 - x1) / L;
  if (nx + ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const o = w * 0.17;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={shade} strokeWidth={w} strokeLinecap="round" />
      <line x1={x1 + nx * o} y1={y1 + ny * o} x2={x2 + nx * o} y2={y2 + ny * o} stroke={base} strokeWidth={w * 0.66} strokeLinecap="round" />
    </g>
  );
};

export const ChairAndLegs: React.FC = () => (
  <g>
    {/* chair back */}
    <rect x={40} y={-300} width={70} height={300} rx={30} fill={CHAIR_SHADE} />
    <rect x={40} y={-300} width={52} height={292} rx={26} fill={CHAIR} />
    <rect x={50} y={-284} width={12} height={240} rx={6} fill={CHAIR_LIGHT} opacity={0.6} />
    {/* seat, post, base, wheels */}
    <rect x={-110} y={-10} width={230} height={34} rx={16} fill={CHAIR_SHADE} />
    <rect x={-110} y={-10} width={230} height={14} rx={7} fill={CHAIR} />
    <rect x={10} y={20} width={24} height={150} fill={CHAIR_SHADE} />
    <rect x={10} y={20} width={9} height={150} fill={CHAIR} />
    <rect x={-80} y={165} width={200} height={16} rx={8} fill={CHAIR_SHADE} />
    <circle cx={-72} cy={190} r={12} fill={CHAIR} />
    <circle cx={110} cy={190} r={12} fill={CHAIR} />
    {/* thigh and shin */}
    <Limb x1={30} y1={-6} x2={-136} y2={-6} w={70} base={PANTS} shade={PANTS_SHADE} />
    <Limb x1={-137} y1={-4} x2={-137} y2={150} w={64} base={PANTS} shade={PANTS_SHADE} />
    {/* shoe */}
    <path d="M -198 172 q 0 -24 32 -24 h 58 q 16 0 16 16 v 26 h -106 z" fill={SHOE} />
    <rect x={-198} y={182} width={106} height={8} rx={3} fill="#3A3E47" />
    <path d="M -180 156 q 14 -6 30 -4" stroke="#41454F" strokeWidth={5} strokeLinecap="round" fill="none" />
  </g>
);

// ---------- hands ----------
const fingerLine = { stroke: SKIN_DEEP, strokeWidth: 2.2, strokeLinejoin: 'round' as const };

// All three hands are seen from the little-finger side: the pinky is nearest the viewer and the
// thumb is on the far side, hidden behind the hand. That holds for either hand, so it never reads as
// the wrong one. Fingers further away are drawn first, a shade darker and slightly higher.
const Finger: React.FC<{ d: string; fill: string; w?: number }> = ({ d, fill, w = 15 }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={SKIN_DEEP} strokeWidth={w + 4.4} />
    <path d={d} stroke={fill} strokeWidth={w} />
  </g>
);

const BackOfHand: React.FC = () => (
  <g>
    <path d="M 18 -22 C 4 -34 -22 -32 -30 -20 C -36 -10 -32 6 -22 10 L 14 12 C 26 6 28 -12 18 -22 Z" fill={SKIN} {...fingerLine} />
    <path d="M -24 -20 C -12 -28 6 -27 14 -20" stroke={SKIN_LIGHT} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M 16 10 C 24 4 26 -8 20 -16 L 14 12 Z" fill={SKIN_SHADE} />
  </g>
);

// index (far) -> pinky (near): knuckle, tip, width, colour
const FINGERS = [
  { k: [-20, -18], w: 14, fill: SKIN_SHADE },
  { k: [-20, -11], w: 15, fill: SKIN_SHADE },
  { k: [-19, -3], w: 14.5, fill: SKIN },
  { k: [-17, 5], w: 13, fill: SKIN },
] as const;

// Palm down on the mouse, fingers draped over its front. The index finger is the far one, on top;
// `squeeze` lifts it and it comes down on the click.
const MOUSE_TIPS = [[-60, -2], [-62, 6], [-56, 13], [-46, 18]];
const MouseHand: React.FC<{ squeeze: number }> = ({ squeeze }) => (
  <g>
    {FINGERS.map((f, i) => {
      const [kx, ky] = f.k;
      const [tx, ty] = MOUSE_TIPS[i];
      const lift = i === 0 ? squeeze * 18 : 0;
      return (
        <g key={i} transform={`rotate(${lift} ${kx} ${ky})`}>
          <Finger d={`M ${kx} ${ky} L ${tx + 10} ${ky + 1} Q ${tx - 1} ${ky + 2} ${tx} ${ty}`} fill={f.fill} w={f.w} />
        </g>
      );
    })}
    <BackOfHand />
  </g>
);

// Palm down on the desk with the fingertips on the wood (local y = 30). `fingers` lifts each one
// about its knuckle, pinky first, index last.
const DRUM_TIPS = [[-58, 22], [-62, 25], [-56, 28], [-46, 30]];
const DrumHand: React.FC<{ fingers: Pose['fingers'] }> = ({ fingers }) => (
  <g>
    {FINGERS.map((f, i) => {
      const [kx, ky] = f.k;
      const [tx, ty] = DRUM_TIPS[i];
      return (
        <g key={i} transform={`rotate(${fingers[i] * 0.6} ${kx} ${ky})`}>
          <Finger d={`M ${kx} ${ky} L ${tx + 12} ${ky + 3} Q ${tx - 2} ${ky + 5} ${tx} ${ty}`} fill={f.fill} w={f.w} />
        </g>
      );
    })}
    <BackOfHand />
  </g>
);

// A fist raised in front of the chest, seen from the back of the hand: the curled fingers face
// forward (left) and the thumb rises from the far side above the index finger.
export const ThumbHand: React.FC = () => (
  <g>
    <path d="M -16 -14 C -20 -40 -16 -62 -4 -66 C 8 -70 12 -58 10 -40 L 8 -10 Z" fill={SKIN} {...fingerLine} />
    <path d="M 8 -10 L 10 -40 C 11 -52 10 -62 4 -66 C 10 -60 8 -40 2 -12 Z" fill={SKIN_SHADE} />
    <path d="M -12 -56 q 5 -7 12 -4" stroke={SKIN_DEEP} strokeWidth={2.2} fill="none" strokeLinecap="round" />
    <rect x={-24} y={-22} width={54} height={56} rx={18} fill={SKIN} {...fingerLine} />
    <path d="M 30 -4 V 16 C 30 26 24 34 14 34 H 6 C 20 28 24 16 24 -4 Z" fill={SKIN_SHADE} />
    <path d="M -10 -14 C 2 -20 14 -20 22 -14" stroke={SKIN_LIGHT} strokeWidth={5} fill="none" strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-34 + i * 1.5} y={-20 + i * 13} width={30 - i * 2} height={13} rx={6.5} fill={SKIN} {...fingerLine} />
    ))}
  </g>
);

export const Hand: React.FC<{ pose: Pose }> = ({ pose }) => {
  if (pose.handMode === 'thumb') return <ThumbHand />;
  if (pose.handMode === 'drum') return <DrumHand fingers={pose.fingers} />;
  return <MouseHand squeeze={pose.squeeze} />;
};

// ---------- head ----------
const HAIR_TOP =
  'M -86 -12 q -6 -80 70 -86 q 60 -6 90 40 q 8 20 -2 44 q -20 -40 -60 -40 q -40 2 -60 24 q -20 0 -38 18 z';

const Head: React.FC<{ pose: Pose; clipId: string }> = ({ pose, clipId }) => {
  const eyeRy = Math.max(2, 15 * pose.eyeOpen);
  const blow = pose.hairBlow;
  // Wind from the screen: the hair pivots at the back of the head so the front lifts away.
  const hairT = `rotate(${blow * 16} 60 -10) translate(${blow * 6} 0)`;
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <circle cx={0} cy={0} r={86} />
        </clipPath>
      </defs>
      {/* hair at the back of the head */}
      <path d="M -40 -88 q 70 -30 120 20 q 20 40 4 70 l -30 4 q -6 -40 -40 -50 z" fill={HAIR_SHADE} />
      {/* face: shadow everywhere, lit circle shifted toward the light */}
      <circle cx={0} cy={0} r={86} fill={SKIN_SHADE} />
      <g clipPath={`url(#${clipId})`}>
        <circle cx={-16} cy={-12} r={84} fill={SKIN} />
        {/* hair casts a soft shadow on the forehead */}
        <path d={HAIR_TOP} fill={SKIN_SHADE} opacity={0.7} transform={`translate(4 10) ${hairT}`} />
        <ellipse cx={-44} cy={-36} rx={22} ry={12} fill={SKIN_LIGHT} opacity={0.75} transform="rotate(-25 -44 -36)" />
        {/* jaw shadow */}
        <ellipse cx={14} cy={92} rx={74} ry={22} fill={SKIN_DEEP} opacity={0.22} />
      </g>
      {/* ear */}
      <ellipse cx={30} cy={6} rx={16} ry={22} fill={SKIN_SHADE} />
      <path d="M 26 -6 q 10 6 4 20" stroke={SKIN_DEEP} strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* hair top: blows back (to the right) when hairBlow > 0 */}
      <g transform={hairT}>
        <path d={HAIR_TOP} fill={HAIR} />
        <path d="M 74 -58 q 18 22 8 50 q -14 -28 -40 -38 z" fill={HAIR_SHADE} />
        <path d="M -60 -66 q 10 -40 50 -36 q -30 14 -34 40 z" fill={HAIR_LIGHT} />
        <path d="M -20 -84 q 30 -6 54 6" stroke={HAIR_LIGHT} strokeWidth={6} strokeLinecap="round" fill="none" />
      </g>
      {/* cheek */}
      <ellipse cx={-30} cy={20} rx={15} ry={9} fill={BLUSH} opacity={0.45} />
      {/* eyebrow */}
      <rect
        x={-74}
        y={-44 - pose.browLift}
        width={38}
        height={9}
        rx={4.5}
        fill={HAIR}
        transform={`rotate(${pose.brow} -55 ${-40 - pose.browLift})`}
      />
      {/* eye */}
      <ellipse cx={-52} cy={-14} rx={13} ry={eyeRy} fill="#fff" />
      {pose.eyeOpen > 0.15 ? (
        <g>
          <circle cx={-56 + pose.pupil.x} cy={-14 + pose.pupil.y} r={6.5} fill="#22252B" />
          <circle cx={-58 + pose.pupil.x} cy={-17 + pose.pupil.y} r={2.2} fill="#fff" />
        </g>
      ) : null}
      {pose.eyeOpen < 0.55 ? (
        <>
          <rect x={-67} y={-14 - eyeRy - 3} width={30} height={eyeRy + 3} fill={SKIN} />
          <rect x={-67} y={-16} width={30} height={4} rx={2} fill={SKIN_DEEP} />
        </>
      ) : null}
      {/* nose */}
      <path d="M -82 -6 q -18 14 -4 22 q 6 2 10 -2 z" fill={SKIN_SHADE} />
      <path d="M -84 -2 q -8 8 -3 13" stroke={SKIN_LIGHT} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Mouth type={pose.mouth} />
      {pose.sweat ? (
        <path
          d={`M -24 ${-60 + pose.sweat * 30} q -10 14 0 20 q 10 -6 0 -20 z`}
          fill="#9CD3F5"
          stroke="#5BA7D9"
          strokeWidth={2.5}
          opacity={Math.min(1, pose.sweat * 3)}
        />
      ) : null}
      {pose.steam
        ? [0, 1, 2, 3].map((i) => {
            const k = (((pose.t ?? 0) + i * 7) % 28) / 28;
            return (
              <circle
                key={i}
                cx={40 + k * 60 + Math.sin(k * 8 + i) * 10}
                cy={-20 - k * 120}
                r={(14 + k * 30) * pose.steam!}
                fill="#FFFFFF"
                stroke="#CFC8BE"
                strokeWidth={3}
                opacity={0.95 * (1 - k * k)}
              />
            );
          })
        : null}
      {blow > 0.05
        ? [-60, -20, 25].map((y, i) => (
            <path
              key={y}
              d={`M ${-150 - i * 14} ${y} h ${-60 * blow}`}
              stroke="#fff"
              strokeWidth={7}
              strokeLinecap="round"
              opacity={0.9 * blow}
            />
          ))
        : null}
    </g>
  );
};

export const Upper: React.FC<{ pose: Pose }> = ({ pose }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const sx = -20;
  const sy = -210;
  const e = elbowFor(sx, sy, pose.hand.x, pose.hand.y);
  const torso = 'M -70 -10 q -14 -150 10 -215 q 30 -40 80 -10 q 40 30 40 120 q 0 70 -10 105 z';

  return (
    <g transform={`rotate(${-pose.lean} 0 0)`}>
      <defs>
        <clipPath id={`torso${id}`}>
          <path d={torso} />
        </clipPath>
      </defs>
      {/* torso */}
      <path d={torso} fill={SHIRT} />
      <g clipPath={`url(#torso${id})`}>
        <path d="M 12 -250 q 34 120 4 250 h 120 v -250 z" fill={SHIRT_SHADE} />
        <path d="M -76 -150 q 4 -60 30 -84" stroke={SHIRT_LIGHT} strokeWidth={18} strokeLinecap="round" fill="none" />
        <ellipse cx={-16} cy={-226} rx={46} ry={16} fill={SHIRT_SHADE} />
        <rect x={-90} y={-26} width={200} height={20} fill={SHIRT_SHADE} opacity={0.6} />
      </g>
      {/* neck */}
      <rect x={-34} y={-264} width={40} height={50} rx={12} fill={SKIN_SHADE} />
      <rect x={-34} y={-244} width={40} height={18} fill={SKIN_DEEP} opacity={0.35} />
      {/* collar */}
      <path d="M -42 -230 l 18 24 l 8 -26 z" fill={SHIRT_LIGHT} />
      <path d="M 10 -234 l -14 28 l 24 -18 z" fill={SHIRT_SHADE} />

      {/* head */}
      <g transform={`translate(-14 ${-330 + pose.headDrop}) rotate(${-pose.headTilt})`}>
        <Head pose={pose} clipId={`head${id}`} />
      </g>

      {/* arm: sleeve, then forearm */}
      <Limb x1={sx} y1={sy} x2={e.x} y2={e.y} w={46} base={SHIRT} shade={SHIRT_SHADE} />
      <Limb x1={e.x} y1={e.y} x2={pose.hand.x} y2={pose.hand.y} w={28} base={SKIN} shade={SKIN_SHADE} />
      <g transform={`translate(${pose.hand.x} ${pose.hand.y})`}>
        <Hand pose={pose} />
      </g>
    </g>
  );
};

export const Mouth: React.FC<{ type: Mouth }> = ({ type }) => {
  const stroke = { stroke: '#7A3B2E', strokeWidth: 6, strokeLinecap: 'round' as const, fill: 'none' };
  switch (type) {
    case 'flat':
      return <path d="M -70 34 h 26" {...stroke} />;
    case 'frown':
      return <path d="M -72 40 q 14 -12 28 0" {...stroke} />;
    case 'wavy':
      return <path d="M -74 36 q 6 -6 12 0 q 6 6 12 0 q 6 -6 10 0" {...stroke} />;
    case 'o':
      return <ellipse cx={-58} cy={36} rx={10} ry={13} fill="#7A3B2E" />;
    case 'talk':
      return <ellipse cx={-58} cy={36} rx={11} ry={7} fill="#7A3B2E" />;
    case 'tongue':
      // concentrating: the tongue pokes out of the corner of the mouth
      return (
        <g>
          <ellipse cx={-48} cy={40} rx={8} ry={10} fill="#E77F86" stroke="#7A3B2E" strokeWidth={3} />
          <path d="M -72 34 h 30" {...stroke} />
        </g>
      );
    case 'smile':
      return <path d="M -74 30 q 16 16 32 0" {...stroke} />;
    case 'grin':
      return (
        <g>
          <path d="M -78 28 q 20 26 42 0 z" fill="#7A3B2E" stroke="#7A3B2E" strokeWidth={4} strokeLinejoin="round" />
          <path d="M -74 30 h 34 l -3 5 h -28 z" fill="#fff" />
        </g>
      );
  }
};
