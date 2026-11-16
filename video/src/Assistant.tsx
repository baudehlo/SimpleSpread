import React from 'react';
import { Easing } from 'remotion';
import { Sparkle, Traffic, UI } from './Screen';
import { clampIv } from './util';

// A generic AI assistant app (no brand): one window with a chat thread and an input box.
const MONO = 'Menlo, "SF Mono", monospace';
const PURPLE = '#8B5CF6';
const TITLE_H = 58;

export type Box = { x: number; y: number; w: number; h: number };

// One request and the reply to it. `chips` are the MCP tool calls, shown as they run.
export type Turn = {
  prompt: string;
  typeStart: number;
  typeEnd: number;
  send: number;
  working: string;
  chips: { at: number; text: string }[];
  doneAt: number;
  done: React.ReactNode;
};

const Chip: React.FC<{ text: string; done: boolean }> = ({ text, done }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#4B4F58', background: '#F3F1FB', border: '1px solid #E2DDF6', borderRadius: 10, padding: '6px 10px', fontFamily: MONO }}>
    <span style={{ color: done ? '#2F9E5B' : PURPLE, fontWeight: 700, fontFamily: UI }}>{done ? '✓' : '…'}</span>
    {text}
  </div>
);

export const Assistant: React.FC<{ frame: number; box: Box; focusAt: number; turns: Turn[] }> = ({ frame: f, box, focusAt, turns }) => {
  const sentTurns = turns.filter((t) => f >= t.send);
  const typing = turns.find((t) => f >= t.typeStart && f < t.send);
  const typed = typing
    ? typing.prompt.slice(0, Math.round(typing.prompt.length * clampIv(f, [typing.typeStart, typing.typeEnd], [0, 1], Easing.linear)))
    : '';
  const focused = f >= focusAt && (typing !== undefined || sentTurns.length === 0);
  const caret = focused && Math.floor(f / 8) % 2 === 0;
  const shimmer = 0.55 + 0.45 * Math.sin(f / 3);
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        borderRadius: 22,
        background: '#FCFCFE',
        boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
        overflow: 'hidden',
        fontFamily: UI,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ height: TITLE_H, display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', borderBottom: '1px solid #ECEAF3', boxSizing: 'border-box' }}>
        <Traffic />
        <Sparkle size={24} id="title-sparkle" />
        <div style={{ fontWeight: 700, fontSize: 19, color: '#1d1d1f' }}>Assistant</div>
      </div>
      <div style={{ flex: 1, padding: 22, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
        {sentTurns.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, color: '#8A8F98', fontSize: 22, fontWeight: 600 }}>
            <Sparkle size={64} id="empty-sparkle" />
            How can I help?
          </div>
        ) : (
          sentTurns.map((t, i) => {
            // An earlier turn folds away to its request and its last line once a newer one is sent.
            const folded = i < sentTurns.length - 1;
            return (
              <React.Fragment key={t.send}>
                <div style={{ alignSelf: 'flex-end', maxWidth: box.w - 100, background: '#E9EEF8', color: '#1d1d1f', borderRadius: 18, padding: '12px 16px', fontSize: 18, lineHeight: 1.35 }}>{t.prompt}</div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <Sparkle size={30} id={`msg-sparkle-${i}`} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 18, color: '#1d1d1f', lineHeight: 1.35, flex: 1 }}>
                    {f < t.doneAt ? <span style={{ opacity: shimmer, color: '#5B5F68' }}>{t.working}</span> : null}
                    {folded ? null : t.chips.map((c) => (f >= c.at ? <Chip key={c.at} text={c.text} done={f >= c.at + 6} /> : null))}
                    {f >= t.doneAt ? <span>{t.done}</span> : null}
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
      </div>
      <div style={{ margin: 18, minHeight: 64, borderRadius: 18, border: `2px solid ${focused ? '#C9BEF5' : '#E4E2EC'}`, display: 'flex', alignItems: 'flex-end', padding: '12px 12px 12px 16px', gap: 10, boxSizing: 'border-box' }}>
        <div style={{ flex: 1, fontSize: 18, lineHeight: 1.35, color: typed ? '#1d1d1f' : '#A3A7AF', alignSelf: 'center' }}>
          {typed || 'Ask anything…'}
          {caret ? <span style={{ color: PURPLE }}>|</span> : null}
        </div>
        <div style={{ width: 38, height: 38, borderRadius: 19, background: typed ? PURPLE : '#D9D6E4', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700 }}>↑</div>
      </div>
    </div>
  );
};
