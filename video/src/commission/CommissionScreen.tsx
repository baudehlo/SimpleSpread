import React from 'react';
import { Easing } from 'remotion';
import { Cursor, Desktop, Ripples, Traffic, UI } from '../Screen';
import { Assistant } from '../Assistant';
import { clampIv } from '../util';
import { C, NEW_FORMULA, OLD_FORMULA, PROMPT, REPS, commission } from './timeline';

const MONO = 'Menlo, "SF Mono", monospace';

export type Box = { x: number; y: number; w: number; h: number };
export const OLD_SHEET: Box = { x: 250, y: 90, w: 940, h: 640 };
export const NEW_SHEET: Box = { x: 70, y: 80, w: 850, h: 640 };
export const ASSIST: Box = { x: 940, y: 80, w: 430, h: 700 };

const TITLE_H = 58;
const FX_H = 40;
const HEAD_H = 32;
const ROW_H = 34;
const COLS = [54, 170, 160, 230];
// Characters of the formula that fit in the old window's formula bar; the rest spills out of the screen.
export const FX_CHARS = 76;
export const fxBarRightEdge = (b: Box) => ({ x: b.x + b.w, y: b.y + TITLE_H + FX_H / 2 });
export const cellCentre = (b: Box, col: number, row: number) => ({
  x: b.x + COLS.slice(0, col + 1).reduce((s, w) => s + w, 0) + COLS[col + 1] / 2,
  y: b.y + TITLE_H + FX_H + HEAD_H + (row - 1) * ROW_H + ROW_H / 2,
});

const money = (n: number, cents: boolean) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });

// How many characters of the old formula are typed by frame f: it speeds up as he gets carried away.
export const typedChars = (f: number) =>
  Math.round(OLD_FORMULA.length * clampIv(f, [C.typeStart, C.typeEnd], [0, 1], Easing.in(Easing.poly(1.7))));

type Cell = { text: string; bold?: boolean; align?: 'left' | 'right'; color?: string; flash?: number; overflow?: boolean };

const SheetWindow: React.FC<{ box: Box; frame: number; title: string; cells: Record<string, Cell>; fx: string; fxOverflow?: boolean }> = ({
  box,
  frame,
  title,
  cells,
  fx,
}) => {
  const widths = [...COLS, box.w - COLS.reduce((s, w) => s + w, 0)];
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        borderRadius: 22,
        background: '#fff',
        boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
        overflow: 'hidden',
        fontFamily: UI,
      }}
    >
      <div style={{ height: TITLE_H, display: 'flex', alignItems: 'center', gap: 20, padding: '0 20px', background: '#F6F7F8', borderBottom: '1px solid #E4E6EA', boxSizing: 'border-box' }}>
        <Traffic />
        <div style={{ fontWeight: 700, fontSize: 19, color: '#1d1d1f' }}>{title}</div>
        <div style={{ flex: 1 }} />
        {[44, 30, 30, 60, 30].map((w, i) => (
          <div key={i} style={{ width: w, height: 18, borderRadius: 6, background: '#E3E6EA' }} />
        ))}
      </div>
      <div style={{ height: FX_H, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', borderBottom: '1px solid #E4E6EA', fontSize: 16, boxSizing: 'border-box', whiteSpace: 'nowrap', overflow: 'hidden' }}>
        <span style={{ fontWeight: 700, width: 28 }}>C2</span>
        <span style={{ color: '#9AA0A8', fontStyle: 'italic' }}>f(x)</span>
        <span style={{ fontFamily: MONO, fontSize: 17 }}>{fx}</span>
      </div>
      <div style={{ display: 'flex', background: '#F1F3F5', borderBottom: '1px solid #D9DDE2' }}>
        {['', 'A', 'B', 'C', 'D'].map((c, i) => (
          <div key={i} style={{ width: widths[i], height: HEAD_H, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, color: '#6B717A', borderRight: '1px solid #D9DDE2', background: c === 'C' ? '#DFF1E6' : undefined, boxSizing: 'border-box' }}>
            {c}
          </div>
        ))}
      </div>
      <div style={{ position: 'relative' }}>
        {Array.from({ length: 14 }).map((_, r) => (
          <div key={r} style={{ display: 'flex', borderBottom: '1px solid #E7E9EC', height: ROW_H, boxSizing: 'border-box' }}>
            <div style={{ width: widths[0], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, color: '#6B717A', background: '#F1F3F5', borderRight: '1px solid #D9DDE2' }}>
              {r + 1}
            </div>
            {['A', 'B', 'C', 'D'].map((col, i) => {
              const cell = cells[`${col}${r + 1}`];
              const flash = cell?.flash !== undefined ? clampIv(frame, [cell.flash, cell.flash + 14], [1, 0]) * (frame >= cell.flash ? 1 : 0) : 0;
              return (
                <div
                  key={col}
                  style={{
                    width: widths[i + 1],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: cell?.align === 'right' ? 'flex-end' : 'flex-start',
                    padding: '0 12px',
                    boxSizing: 'border-box',
                    fontSize: 17,
                    fontWeight: cell?.bold ? 700 : 400,
                    color: cell?.color ?? '#1d1d1f',
                    borderRight: '1px solid #E7E9EC',
                    background: flash > 0 ? `rgba(139,92,246,${0.32 * flash})` : undefined,
                    whiteSpace: 'nowrap',
                    overflow: cell?.overflow ? 'visible' : 'hidden',
                    position: 'relative',
                    zIndex: cell?.overflow ? 2 : undefined,
                    fontFamily: cell?.overflow ? MONO : undefined,
                  }}
                >
                  {cell?.overflow ? <span style={{ background: '#fff' }}>{cell.text}</span> : cell?.text}
                </div>
              );
            })}
          </div>
        ))}
        {/* the selected cell, C2 */}
        <div
          style={{
            position: 'absolute',
            left: COLS[0] + COLS[1] + COLS[2] - 1,
            top: ROW_H - 1,
            width: COLS[3] + 1,
            height: ROW_H + 1,
            border: '3px solid #2F6B47',
            boxSizing: 'border-box',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

const baseCells = (): Record<string, Cell> => {
  const cells: Record<string, Cell> = {
    A1: { text: 'Rep', bold: true },
    B1: { text: 'Sales', bold: true, align: 'right' },
  };
  REPS.forEach(([name, sales], i) => {
    cells[`A${i + 2}`] = { text: name };
    cells[`B${i + 2}`] = { text: money(sales, false), align: 'right' };
  });
  return cells;
};

// ---------- the two screens ----------
export const OldScreen: React.FC<{ frame: number }> = ({ frame: f }) => {
  const n = typedChars(f);
  const text = OLD_FORMULA.slice(0, n);
  const cells = baseCells();
  cells.C1 = { text: 'Commission', bold: true, align: 'right' };
  if (f >= C.enter) cells.C2 = { text: '#NAME?', align: 'right', color: '#D0342C', bold: true };
  else if (n > 0) cells.C2 = { text, overflow: true };
  const c2 = cellCentre(OLD_SHEET, 2, 2);
  const cursor = {
    x: clampIv(f, [C.bossOut1 + 8, C.clickCell - 4], [1060, c2.x], Easing.inOut(Easing.cubic)),
    y: clampIv(f, [C.bossOut1 + 8, C.clickCell - 4], [640, c2.y], Easing.inOut(Easing.cubic)),
  };
  return (
    <Desktop
      era="old"
      frame={f}
      app="SimpleSpread"
      menus={['File', 'Edit', 'Insert', 'Format', 'Data', 'Window']}
      menuTime="Wed 4:12 PM"
      apps={['finder', 'safari', 'mail', 'messages', 'photos', 'calendar', 'notes', 'music', 'simplespread', 'settings']}
      running={['finder', 'simplespread']}
      overlay={
        <>
          <Ripples frame={f} at={c2} clicks={[C.clickCell]} />
          {f < C.typeStart ? <Cursor x={cursor.x} y={cursor.y} /> : null}
        </>
      }
    >
      <SheetWindow box={OLD_SHEET} frame={f} title="commissions.xlsx" cells={cells} fx={f >= C.enter ? OLD_FORMULA.slice(0, FX_CHARS) : text.slice(0, FX_CHARS)} />
    </Desktop>
  );
};

export const NewScreen: React.FC<{ frame: number }> = ({ frame: f }) => {
  const cells = baseCells();
  const formatted = f >= C.call3;
  if (f >= C.call1) {
    cells.C1 = { text: 'Commission', bold: true, align: 'right', flash: C.call1 };
    REPS.forEach(([, sales], i) => {
      const v = commission(sales);
      cells[`C${i + 2}`] = {
        text: formatted ? money(v, true) : String(Math.round(v * 100) / 100),
        align: 'right',
        flash: formatted ? C.call3 + i : C.call1 + 1 + i,
      };
    });
    // the cascade: each row shows up a frame after the one above
    REPS.forEach((_, i) => {
      if (f < C.call1 + 1 + i) delete cells[`C${i + 2}`];
    });
  }
  if (f >= C.call2) {
    const total = REPS.reduce((s, [, v]) => s + commission(v), 0);
    cells.A14 = { text: 'Total', bold: formatted, flash: C.call2 };
    cells.C14 = { text: formatted ? money(total, true) : String(Math.round(total * 100) / 100), align: 'right', bold: formatted, flash: formatted ? C.call3 + 12 : C.call2 };
  }
  const input = { x: ASSIST.x + 140, y: ASSIST.y + ASSIST.h - 50 };
  const cursor = {
    x: clampIv(f, [C.clickInput - 14, C.clickInput - 2], [700, input.x], Easing.inOut(Easing.cubic)),
    y: clampIv(f, [C.clickInput - 14, C.clickInput - 2], [600, input.y], Easing.inOut(Easing.cubic)),
  };
  return (
    <Desktop
      era="new"
      frame={f}
      app="Assistant"
      menus={['File', 'Edit', 'View', 'Window']}
      menuTime="Wed 4:12 PM"
      apps={['finder', 'safari', 'mail', 'messages', 'calendar', 'notes', 'simplespread', 'assistant', 'settings']}
      running={['finder', 'simplespread', 'assistant']}
      overlay={
        <>
          <Ripples frame={f} at={input} clicks={[C.clickInput]} />
          {f < C.promptStart ? <Cursor x={cursor.x} y={cursor.y} /> : null}
        </>
      }
    >
      <SheetWindow box={NEW_SHEET} frame={f} title="commissions.xlsx" cells={cells} fx={f >= C.call1 + 1 ? NEW_FORMULA : ''} />
      <Assistant
        frame={f}
        box={ASSIST}
        focusAt={C.clickInput}
        turns={[
          {
            prompt: PROMPT,
            typeStart: C.promptStart,
            typeEnd: C.promptEnd,
            send: C.send,
            working: 'Working in commissions.xlsx…',
            chips: [
              { at: C.call1, text: 'write_cells  C1:C13' },
              { at: C.call2, text: 'write_cells  A14:C14' },
              { at: C.call3, text: 'format_range  C2:C14' },
            ],
            doneAt: C.done,
            done: (
              <>
                Done. Column C has each rep’s commission, with a total in C14. <b>⌘Z</b> undoes any step.
              </>
            ),
          },
        ]}
      />
    </Desktop>
  );
};
