import React from 'react';
import { Img, staticFile } from 'remotion';
import {
  DOCK,
  DOCK_APPS_NEW,
  DOCK_APPS_OLD,
  SCREEN_H,
  SCREEN_W,
  SS_WINDOW,
  dockIconX,
} from './layout';
import { clampIv, dockBounce } from './util';
import { Easing } from 'remotion';

export const UI = '-apple-system, "SF Pro Text", "Helvetica Neue", sans-serif';

type Props = {
  era: 'old' | 'new';
  frame: number; // frame relative to the start of this era's timeline (global frame)
  cursor: { x: number; y: number };
  clicks: number[]; // frames of clicks, for the ripple
  bounce: { start: number; end?: number } | null;
  fileSelected: boolean;
  cobweb: number; // 0..1
  windowOpen: number; // 0..1 (new era)
  menuTime: string;
};

const FileIcon: React.FC<{ label: string; kind: 'csv' | 'xlsx' | 'txt' | 'pdf'; selected?: boolean }> = ({
  label,
  kind,
  selected,
}) => {
  const band = { csv: '#2F9E5B', xlsx: '#1F7A4A', txt: '#8A93A3', pdf: '#D9534F' }[kind];
  return (
    <div style={{ width: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: 14,
          background: selected ? 'rgba(0,0,0,0.12)' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={64} height={82} viewBox="0 0 64 82">
          <path d="M4 0 h40 l20 20 v58 a4 4 0 0 1 -4 4 h-56 a4 4 0 0 1 -4 -4 v-74 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#D5D9E0" strokeWidth={2} />
          <path d="M44 0 v16 a4 4 0 0 0 4 4 h16 z" fill="#E6E9EE" />
          {[30, 38, 46, 54].map((y) => (
            <rect key={y} x={10} y={y} width={44} height={3} rx={1.5} fill="#E1E4EA" />
          ))}
          <rect x={6} y={60} width={52} height={16} rx={4} fill={band} />
          <text x={32} y={72.5} textAnchor="middle" fontFamily={UI} fontWeight={800} fontSize={11} fill="#fff">
            {kind.toUpperCase()}
          </text>
        </svg>
      </div>
      <div
        style={{
          fontFamily: UI,
          fontSize: 17,
          color: selected ? '#fff' : '#1d1d1f',
          background: selected ? '#2F6FEB' : 'transparent',
          borderRadius: 6,
          padding: '1px 8px',
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const Traffic: React.FC = () => (
  <div style={{ display: 'flex', gap: 9 }}>
    {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
      <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />
    ))}
  </div>
);

const Finder: React.FC<{ selected: boolean }> = ({ selected }) => (
  <div
    style={{
      position: 'absolute',
      left: 300,
      top: 110,
      width: 860,
      height: 560,
      borderRadius: 22,
      background: '#fff',
      boxShadow: '0 24px 60px rgba(0,0,0,0.28)',
      overflow: 'hidden',
      display: 'flex',
    }}
  >
    <div style={{ width: 200, background: '#EEF0F3', padding: '22px 18px', fontFamily: UI }}>
      <Traffic />
      <div style={{ marginTop: 34, fontSize: 13, color: '#8A8F98', fontWeight: 700 }}>Favourites</div>
      {['Desktop', 'Documents', 'Downloads'].map((n) => (
        <div
          key={n}
          style={{
            marginTop: 10,
            fontSize: 17,
            color: '#1d1d1f',
            padding: '6px 10px',
            borderRadius: 8,
            background: n === 'Downloads' ? 'rgba(0,0,0,0.08)' : 'transparent',
          }}
        >
          {n}
        </div>
      ))}
    </div>
    <div style={{ flex: 1, position: 'relative' }}>
      <div style={{ height: 64, borderBottom: '1px solid #EBEDF0', display: 'flex', alignItems: 'center', paddingLeft: 26, fontFamily: UI, fontWeight: 700, fontSize: 20, color: '#1d1d1f' }}>
        Downloads
      </div>
      <div style={{ position: 'absolute', left: 40, top: 100, display: 'grid', gridTemplateColumns: 'repeat(4, 140px)', rowGap: 34 }}>
        <FileIcon label="invoices.pdf" kind="pdf" />
        <FileIcon label="sales.csv" kind="csv" selected={selected} />
        <FileIcon label="budget.xlsx" kind="xlsx" />
        <FileIcon label="notes.txt" kind="txt" />
        <FileIcon label="leads.csv" kind="csv" />
        <FileIcon label="q3.xlsx" kind="xlsx" />
      </div>
    </div>
  </div>
);

const SALES = [
  ['Region', 'Month', 'Units', 'Revenue'],
  ['North', 'Jan', '1,204', '$48,160'],
  ['South', 'Jan', '986', '$39,440'],
  ['East', 'Jan', '1,512', '$60,480'],
  ['West', 'Jan', '877', '$35,080'],
  ['North', 'Feb', '1,318', '$52,720'],
  ['South', 'Feb', '1,043', '$41,720'],
  ['East', 'Feb', '1,601', '$64,040'],
  ['West', 'Feb', '932', '$37,280'],
  ['North', 'Mar', '1,440', '$57,600'],
  ['South', 'Mar', '1,120', '$44,800'],
  ['East', 'Mar', '1,688', '$67,520'],
];

const SimpleSpreadWindow: React.FC<{ open: number }> = ({ open }) => {
  const cols = ['', 'A', 'B', 'C', 'D', 'E'];
  const colW = [54, 190, 150, 150, 190, 160];
  return (
    <div
      style={{
        position: 'absolute',
        left: SS_WINDOW.x,
        top: SS_WINDOW.y,
        width: SS_WINDOW.w,
        height: SS_WINDOW.h,
        borderRadius: 22,
        background: '#fff',
        boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
        overflow: 'hidden',
        opacity: Math.min(1, open * 3),
        scale: String(0.6 + 0.4 * open),
        transformOrigin: '50% 60%',
        fontFamily: UI,
      }}
    >
      <div style={{ height: 58, display: 'flex', alignItems: 'center', gap: 20, padding: '0 20px', background: '#F6F7F8', borderBottom: '1px solid #E4E6EA' }}>
        <Traffic />
        <div style={{ fontWeight: 700, fontSize: 19, color: '#1d1d1f' }}>sales.csv</div>
        <div style={{ flex: 1 }} />
        {[44, 30, 30, 60, 30].map((w, i) => (
          <div key={i} style={{ width: w, height: 18, borderRadius: 6, background: '#E3E6EA' }} />
        ))}
      </div>
      <div style={{ height: 40, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', borderBottom: '1px solid #E4E6EA', fontSize: 16 }}>
        <span style={{ fontWeight: 700 }}>A1</span>
        <span style={{ color: '#9AA0A8', fontStyle: 'italic' }}>f(x)</span>
        <span>Region</span>
      </div>
      <div>
        <div style={{ display: 'flex', background: '#F1F3F5', borderBottom: '1px solid #D9DDE2' }}>
          {cols.map((c, i) => (
            <div key={i} style={{ width: colW[i], height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, color: '#6B717A', borderRight: '1px solid #D9DDE2', background: c === 'A' ? '#DFF1E6' : undefined }}>
              {c}
            </div>
          ))}
        </div>
        {SALES.map((row, r) => (
          <div key={r} style={{ display: 'flex', borderBottom: '1px solid #E7E9EC' }}>
            <div style={{ width: colW[0], height: 37, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, color: '#6B717A', background: '#F1F3F5', borderRight: '1px solid #D9DDE2' }}>
              {r + 1}
            </div>
            {[...row, ''].map((v, i) => (
              <div
                key={i}
                style={{
                  width: colW[i + 1],
                  height: 37,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: i >= 2 ? 'flex-end' : 'flex-start',
                  padding: '0 12px',
                  boxSizing: 'border-box',
                  fontSize: 17,
                  fontWeight: r === 0 ? 700 : 400,
                  color: '#1d1d1f',
                  borderRight: '1px solid #E7E9EC',
                  outline: r === 0 && i === 0 ? '3px solid #2F6B47' : undefined,
                  outlineOffset: -2,
                }}
              >
                {v}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const Sparkle: React.FC<{ size: number; id: string }> = ({ size, id }) => (
  // The AI "sparkle": a four-point star with a small twin.
  <svg width={size} height={size} viewBox="0 0 24 24">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#4F8BFF" />
        <stop offset="0.55" stopColor="#8B5CF6" />
        <stop offset="1" stopColor="#EC6FB0" />
      </linearGradient>
    </defs>
    <path d="M10 2 C10.8 7.2 12.8 9.2 18 10 C12.8 10.8 10.8 12.8 10 18 C9.2 12.8 7.2 10.8 2 10 C7.2 9.2 9.2 7.2 10 2 Z" fill={`url(#${id})`} />
    <path d="M19 14 C19.4 16.4 20.1 17.1 22.5 17.5 C20.1 17.9 19.4 18.6 19 21 C18.6 18.6 17.9 17.9 15.5 17.5 C17.9 17.1 18.6 16.4 19 14 Z" fill={`url(#${id})`} />
  </svg>
);

const AssistantIcon: React.FC<{ left: number; top: number }> = ({ left, top }) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width: DOCK.icon,
      height: DOCK.icon,
      borderRadius: 14,
      background: 'linear-gradient(160deg, #FFFFFF, #ECE9F8)',
      boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Sparkle size={44} id="dock-sparkle" />
  </div>
);

export const Cursor: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: x - 3, top: y - 3 }} width={40} height={52} viewBox="0 0 20 26">
    <path d="M2 1 L2 20 L7 15.5 L10.5 23.5 L13.5 22.2 L10 14.4 L16.5 14.4 Z" fill="#111" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

// The Mac desktop: wallpaper, menu bar and dock around whatever windows are passed in.
export const Desktop: React.FC<{
  era: 'old' | 'new';
  frame: number;
  app: string;
  menus?: string[];
  menuTime: string;
  apps: string[];
  running: string[];
  bounce?: { app: string; start: number; end?: number } | null;
  children: React.ReactNode; // windows, under the dock
  overlay?: React.ReactNode; // cursor and effects, over the dock
}> = ({ era, frame, app, menus = ['File', 'Edit', 'View', 'Go', 'Window'], menuTime, apps, running, bounce, children, overlay }) => (
  <div
    style={{
      position: 'absolute',
      width: SCREEN_W,
      height: SCREEN_H,
      overflow: 'hidden',
      background:
        era === 'old'
          ? 'linear-gradient(160deg, #8EA6C4 0%, #6F86A6 55%, #5C6F8E 100%)'
          : 'linear-gradient(160deg, #9ED8B3 0%, #4E9A6B 55%, #2F6B47 100%)',
    }}
  >
    {/* soft wallpaper shapes */}
    <div style={{ position: 'absolute', left: -200, top: 380, width: 900, height: 900, borderRadius: 450, background: 'rgba(255,255,255,0.10)' }} />
    <div style={{ position: 'absolute', left: 900, top: -300, width: 800, height: 800, borderRadius: 400, background: 'rgba(255,255,255,0.08)' }} />

    {/* menu bar */}
    <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 34, background: 'rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 26, fontFamily: UI, fontSize: 16, color: '#1d1d1f' }}>
      <svg width={16} height={19} viewBox="0 0 16 19"><path d="M13 10c0-2 2-3 2-3-1-2-3-2-3-2-1 0-2 1-3 1s-2-1-3-1C3 5 1 7 1 10c0 4 3 9 5 9 1 0 2-1 3-1s2 1 3 1c2 0 3-3 4-5 0 0-3-1-3-4zM10 3c1-1 1-2 1-3-1 0-2 1-3 2-1 1-1 2-1 3 1 0 2-1 3-2z" fill="#1d1d1f" /></svg>
      <b>{app}</b>
      {menus.map((m) => (
        <span key={m}>{m}</span>
      ))}
      <div style={{ flex: 1 }} />
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{menuTime}</span>
    </div>

    {children}

    {/* dock */}
    <div
      style={{
        position: 'absolute',
        left: dockIconX(0, apps.length) - 14,
        top: DOCK.y,
        width: apps.length * DOCK.icon + (apps.length - 1) * DOCK.gap + 28,
        height: DOCK.h,
        borderRadius: 26,
        background: 'rgba(255,255,255,0.38)',
        border: '1px solid rgba(255,255,255,0.5)',
      }}
    />
    {apps.map((a, i) => {
      const b = bounce && a === bounce.app ? dockBounce(frame, bounce.start, 18, bounce.end) : 0;
      const left = dockIconX(i, apps.length);
      const top = DOCK.y + (DOCK.h - DOCK.icon) / 2 - b * 44;
      return (
        <React.Fragment key={a}>
          {a === 'assistant' ? (
            <AssistantIcon left={left} top={top} />
          ) : (
            <Img src={staticFile(`icons/${a}.png`)} style={{ position: 'absolute', left, top, width: DOCK.icon, height: DOCK.icon }} />
          )}
          {running.includes(a) ? (
            <div style={{ position: 'absolute', left: left + DOCK.icon / 2 - 3, top: DOCK.y + DOCK.h - 8, width: 6, height: 6, borderRadius: 3, background: '#1d1d1f', opacity: 0.7 }} />
          ) : null}
        </React.Fragment>
      );
    })}
    {overlay}
  </div>
);

export const Ripples: React.FC<{ frame: number; at: { x: number; y: number }; clicks: number[] }> = ({ frame, at, clicks }) => (
  <>
    {clicks.map((c) => {
      if (frame < c || frame > c + 12) return null;
      const t = clampIv(frame, [c, c + 12], [0, 1], Easing.out(Easing.quad));
      return (
        <div
          key={c}
          style={{
            position: 'absolute',
            left: at.x - 30 * t - 4,
            top: at.y - 30 * t - 4,
            width: 60 * t + 8,
            height: 60 * t + 8,
            borderRadius: '50%',
            border: '4px solid rgba(255,255,255,0.95)',
            opacity: 1 - t,
          }}
        />
      );
    })}
  </>
);

const Cobweb: React.FC<{ amount: number }> = ({ amount }) => (
  <svg style={{ position: 'absolute', right: 0, top: 34, opacity: amount }} width={220} height={220} viewBox="0 0 220 220">
    <g stroke="rgba(255,255,255,0.85)" strokeWidth={2.5} fill="none">
      {[0, 18, 36, 54, 72, 90].map((a) => {
        const r = (a * Math.PI) / 180;
        return <line key={a} x1={220} y1={0} x2={220 - 220 * Math.cos(r)} y2={220 * Math.sin(r)} />;
      })}
      {[50, 95, 140, 185].map((r) => (
        <path key={r} d={`M ${220 - r} 0 Q ${220 - r * 0.62} ${r * 0.4} ${220 - r * 0.72} ${r * 0.72} Q ${220 - r * 0.4} ${r * 0.62} 220 ${r}`} />
      ))}
    </g>
    <line x1={150} y1={0} x2={150} y2={120 * amount} stroke="rgba(255,255,255,0.8)" strokeWidth={2} />
    <circle cx={150} cy={120 * amount + 10} r={9} fill="#1d1d1f" />
  </svg>
);

export const Screen: React.FC<Props> = ({ era, frame, cursor, clicks, bounce, fileSelected, cobweb, windowOpen, menuTime }) => {
  const launching = era === 'old' ? 'numbers' : 'simplespread';
  return (
    <Desktop
      era={era}
      frame={frame}
      app="Finder"
      menuTime={menuTime}
      apps={era === 'old' ? DOCK_APPS_OLD : DOCK_APPS_NEW}
      running={bounce && frame >= bounce.start ? ['finder', launching] : ['finder']}
      bounce={bounce ? { app: launching, ...bounce } : null}
      overlay={
        <>
          {cobweb > 0 ? <Cobweb amount={cobweb} /> : null}
          <Ripples frame={frame} at={cursor} clicks={clicks} />
          <Cursor x={cursor.x} y={cursor.y} />
        </>
      }
    >
      <Finder selected={fileSelected} />
      {era === 'new' && windowOpen > 0 ? <SimpleSpreadWindow open={windowOpen} /> : null}
    </Desktop>
  );
};
