import React from 'react';
import { Layout, SCREEN_W } from './layout';
import { ChairAndLegs, Pose, Upper } from './Character';

const WALL = { old: '#E9E1D6', new: '#F4ECDD' };

const Clock: React.FC<{ x: number; y: number; r: number; minute: number; hour: number }> = ({ x, y, r, minute, hour }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 10} fill="#2B2F36" />
    <circle r={r} fill="#FFFDF8" />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={-3} y={-r + 8} width={6} height={i % 3 === 0 ? 18 : 10} rx={3} fill="#2B2F36" transform={`rotate(${i * 30})`} />
    ))}
    <rect x={-5} y={-r * 0.5} width={10} height={r * 0.55} rx={5} fill="#2B2F36" transform={`rotate(${hour})`} />
    <rect x={-3.5} y={-r * 0.8} width={7} height={r * 0.85} rx={3.5} fill="#2B2F36" transform={`rotate(${minute})`} />
    <circle r={8} fill="#D9534F" />
  </g>
);

export const World: React.FC<{
  layout: Layout;
  era: 'old' | 'new';
  pose: Pose;
  clock: { minute: number; hour: number };
  steam: number; // frame for steam wobble
  screen: React.ReactNode;
  keyboard?: { x: number; w: number }; // world x of the left edge, and width
  props?: React.ReactNode; // world-space SVG drawn behind the character (other people, things on the desk)
  front?: React.ReactNode; // world-space SVG drawn over everything, the screen included
}> = ({ layout: l, era, pose, clock, steam, screen, keyboard, props, front }) => {
  const W = l.name === 'landscape' ? 1920 : 1080;
  const H = l.name === 'landscape' ? 1080 : 1920;
  const s = l.screen;
  const bez = 22;
  const c = l.character;
  const charT = `translate(${c.x} ${c.y}) scale(${c.scale})`;
  
  const legs = (
    <g transform={charT}>
      <ChairAndLegs />
    </g>
  );
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
      <svg style={{ position: 'absolute', left: -3000, top: -3000, overflow: 'visible' }} width={W + 6000} height={H + 6000}>
        <g transform="translate(3000 3000)">
          {/* wall and floor */}
          <rect x={-3000} y={-3000} width={W + 6000} height={l.floorY + 3000} fill={WALL[era]} />
          <rect x={-3000} y={l.floorY} width={W + 6000} height={3000} fill="#CFC3B3" />
          <rect x={-3000} y={l.floorY - 10} width={W + 6000} height={16} fill="#BBAE9C" />
          {/* framed picture */}
          {l.name === 'landscape' ? (
            <g transform="translate(1300 120)">
              <rect width={150} height={190} rx={8} fill="#8C6B4F" />
              <rect x={14} y={14} width={122} height={162} fill={era === 'old' ? '#A9C2CF' : '#BFE3CB'} />
              <path d="M 14 140 l 40 -50 l 30 30 l 20 -20 l 32 40 v 26 h -122 z" fill={era === 'old' ? '#7E9AA8' : '#5FAE7E'} />
            </g>
          ) : null}
          <Clock x={l.clock.x} y={l.clock.y} r={l.clock.r} minute={clock.minute} hour={clock.hour} />

          {legs}

          {/* desk */}
          <rect x={-3000} y={l.deskY - 40} width={3000 + l.deskRight} height={44} fill="#D9A273" />
          <rect x={-3000} y={l.deskY} width={3000 + l.deskRight} height={30} fill="#B9814F" />
          <rect x={l.deskRight - 60} y={l.deskY + 30} width={40} height={l.floorY - l.deskY - 30} fill="#A9744A" />
          <rect x={40} y={l.deskY + 30} width={40} height={l.floorY - l.deskY - 30} fill="#A9744A" />

          {/* monitor */}
          <rect x={s.x + s.w / 2 - 40} y={s.y + s.h + bez} width={80} height={l.deskY - 40 - (s.y + s.h + bez) + 4} fill="#9BA1AB" />
          <rect x={s.x + s.w / 2 - 140} y={l.deskY - 52} width={280} height={16} rx={8} fill="#8A9099" />
          <rect x={s.x - bez} y={s.y - bez} width={s.w + bez * 2} height={s.h + bez * 2} rx={26} fill="#2B2F36" />

          {/* mug */}
          <g transform={`translate(${l.mug.x} ${l.mug.y - 40})`}>
            <path d="M -36 -70 h 72 v 62 q 0 22 -22 22 h -28 q -22 0 -22 -22 z" fill={era === 'old' ? '#D9534F' : '#2F6B47'} />
            <path d="M 36 -54 q 26 0 26 20 q 0 20 -26 20" stroke={era === 'old' ? '#D9534F' : '#2F6B47'} strokeWidth={10} fill="none" />
            {[0, 1].map((i) => (
              <path
                key={i}
                d={`M ${-10 + i * 18} -80 q ${10 * Math.sin((steam + i * 20) / 8)} -20 0 -40 q ${-10 * Math.sin((steam + i * 20) / 8)} -20 0 -40`}
                stroke="rgba(255,255,255,0.8)"
                strokeWidth={6}
                strokeLinecap="round"
                fill="none"
              />
            ))}
          </g>

          {/* plant */}
          <g transform={`translate(${l.plant.x} ${l.plant.y - 40})`}>
            {[-40, -15, 10, 35].map((a, i) => (
              <ellipse key={a} cx={0} cy={-90} rx={18} ry={70} fill={i % 2 ? '#4E9A6B' : '#3F8A5C'} transform={`rotate(${a} 0 -10)`} />
            ))}
            <path d="M -42 -20 h 84 l -10 60 h -64 z" fill="#C46A4A" />
          </g>

          {/* mouse and mat */}
          <ellipse cx={l.mouse.x} cy={l.deskY - 20} rx={120} ry={12} fill="#2B2F36" opacity={0.18} />
          <path
            d={`M ${l.mouse.x - 38} ${l.mouse.y + 14} q 0 -34 38 -34 q 38 0 38 34 z`}
            fill="#F2F3F5"
            stroke="#C9CDD3"
            strokeWidth={3}
          />

          {keyboard ? (
            <g>
              <path d={`M ${keyboard.x} ${l.deskY - 40} l 10 -16 h ${keyboard.w - 20} l 10 16 z`} fill="#C9CDD3" />
              <rect x={keyboard.x + 14} y={l.deskY - 54} width={keyboard.w - 28} height={5} rx={2} fill="#F2F3F5" />
            </g>
          ) : null}

          {props}

          <g transform={charT}>
            <Upper pose={pose} />
          </g>
        </g>
      </svg>

      {/* the screen content, scaled into the monitor */}
      <div style={{ position: 'absolute', left: s.x, top: s.y, width: s.w, height: s.h, overflow: 'hidden', borderRadius: 6 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', scale: String(s.w / SCREEN_W) }}>{screen}</div>
      </div>
      {front ? (
        <svg style={{ position: 'absolute', left: -3000, top: -3000, overflow: 'visible' }} width={W + 6000} height={H + 6000}>
          <g transform="translate(3000 3000)">{front}</g>
        </svg>
      ) : null}
    </div>
  );
};
