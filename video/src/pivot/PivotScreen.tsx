import React from 'react';
import { Easing } from 'remotion';
import { Assistant, Box } from '../Assistant';
import { Cursor, Desktop, Ripples, Traffic, UI } from '../Screen';
import { clampIv, pop } from '../util';
import { BY_PRODUCT, BY_REGION, BY_REGION_DAY, DATES, DAY_TOTALS, FIRST_RECORDS, MONTHS, P, PROMPT1, PROMPT2, RECORD_COUNT, oldMinute } from './timeline';

const PURPLE_FLASH = (k: number) => `rgba(139,92,246,${0.32 * k})`;

export const OLD_SHEET: Box = { x: 150, y: 70, w: 900, h: 660 };
export const VIDEO: Box = { x: 470, y: 120, w: 880, h: 600 };
export const NEW_SHEET: Box = { x: 70, y: 50, w: 850, h: 740 };
export const ASSIST: Box = { x: 940, y: 50, w: 430, h: 740 };

const TITLE_H = 58;
const FX_H = 40;
const HEAD_H = 28;
const ROW_H = 30;
const TABS_H = 34;
const LETTERS = 'ABCDEFGHIJ';

// `spill`: text runs on over the empty cells to its right, as it does in Excel.
type Cell = { text: string | number; bold?: boolean; align?: 'left' | 'right'; flash?: number; line?: 'top' | 'bottom'; tint?: boolean; spill?: boolean };

// A SimpleSpread window showing one sheet: title bar, formula bar, grid and sheet tabs.
const SheetWindow: React.FC<{
  box: Box;
  frame: number;
  tabs: string[];
  activeTab: number;
  colW: number[]; // first entry is the row-number column
  firstRow?: number;
  cells: Record<string, Cell>;
  fxCell: string;
  fx: string;
  overlay?: React.ReactNode; // drawn over the grid, in grid coordinates
}> = ({ box, frame, tabs, activeTab, colW, firstRow = 1, cells, fxCell, fx, overlay }) => {
  const rows = Math.ceil((box.h - TITLE_H - FX_H - HEAD_H - TABS_H) / ROW_H);
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 22, background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,0.35)', overflow: 'hidden', fontFamily: UI }}>
      <div style={{ height: TITLE_H, display: 'flex', alignItems: 'center', gap: 20, padding: '0 20px', background: '#F6F7F8', borderBottom: '1px solid #E4E6EA', boxSizing: 'border-box' }}>
        <Traffic />
        <div style={{ fontWeight: 700, fontSize: 19, color: '#1d1d1f' }}>sales.xlsx</div>
        <div style={{ flex: 1 }} />
        {[44, 30, 30, 60, 30].map((w, i) => (
          <div key={i} style={{ width: w, height: 18, borderRadius: 6, background: '#E3E6EA' }} />
        ))}
      </div>
      <div style={{ height: FX_H, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', borderBottom: '1px solid #E4E6EA', fontSize: 16, boxSizing: 'border-box', whiteSpace: 'nowrap' }}>
        <span style={{ fontWeight: 700, width: 28 }}>{fxCell}</span>
        <span style={{ color: '#9AA0A8', fontStyle: 'italic' }}>f(x)</span>
        <span>{fx}</span>
      </div>
      <div style={{ position: 'relative' }}>
        <div style={{ display: 'flex', background: '#F1F3F5', borderBottom: '1px solid #D9DDE2' }}>
          {colW.map((w, i) => (
            <div key={i} style={{ width: w, flexShrink: 0, height: HEAD_H, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#6B717A', borderRight: '1px solid #D9DDE2', boxSizing: 'border-box' }}>
              {i === 0 ? '' : LETTERS[i - 1]}
            </div>
          ))}
        </div>
        {Array.from({ length: rows }).map((_, r) => {
          const row = firstRow + r;
          return (
            <div key={r} style={{ display: 'flex', borderBottom: '1px solid #E7E9EC', height: ROW_H, boxSizing: 'border-box' }}>
              <div style={{ width: colW[0], flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#6B717A', background: '#F1F3F5', borderRight: '1px solid #D9DDE2' }}>
                {row.toLocaleString('en-US')}
              </div>
              {colW.slice(1).map((w, i) => {
                const cell = cells[`${LETTERS[i]}${row}`];
                const flash = cell?.flash !== undefined && frame >= cell.flash ? clampIv(frame, [cell.flash, cell.flash + 14], [1, 0]) : 0;
                const numeric = typeof cell?.text === 'number';
                return (
                  <div
                    key={i}
                    style={{
                      width: w,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: (cell?.align ?? (numeric ? 'right' : 'left')) === 'right' ? 'flex-end' : 'flex-start',
                      padding: '0 10px',
                      boxSizing: 'border-box',
                      fontSize: 16,
                      fontWeight: cell?.bold ? 700 : 400,
                      color: '#1d1d1f',
                      borderRight: '1px solid #E7E9EC',
                      borderTop: cell?.line === 'top' ? '2px solid #8DB4E2' : undefined,
                      borderBottom: cell?.line === 'bottom' ? '2px solid #8DB4E2' : undefined,
                      background: flash > 0 ? PURPLE_FLASH(flash) : cell?.tint ? '#EAF2FB' : undefined,
                      whiteSpace: 'nowrap',
                      overflow: cell?.spill ? 'visible' : 'hidden',
                      position: 'relative',
                      zIndex: cell?.spill ? 1 : undefined,
                    }}
                  >
                    {cell?.text}
                  </div>
                );
              })}
            </div>
          );
        })}
        {overlay}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: TABS_H, background: '#F6F7F8', borderTop: '1px solid #E4E6EA', display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 16, fontSize: 15 }}>
        <span style={{ color: '#8A8F98', fontSize: 20, marginRight: 8 }}>+</span>
        {tabs.map((t, i) => (
          <div key={t} style={{ padding: '4px 14px', borderRadius: 8, background: i === activeTab ? '#fff' : 'transparent', boxShadow: i === activeTab ? '0 1px 3px rgba(0,0,0,0.15)' : undefined, fontWeight: i === activeTab ? 700 : 400 }}>
            {t}
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- the Data sheet ----------
const DATA_W = [62, 110, 90, 130, 90, 90, 100, 100];
const dataCells = (): Record<string, Cell> => {
  const cells: Record<string, Cell> = {};
  ['Date', 'Region', 'Product', 'Rep', 'Sales'].forEach((h, i) => (cells[`${LETTERS[i]}1`] = { text: h, bold: true, align: i === 4 ? 'right' : 'left' }));
  FIRST_RECORDS.forEach((r, i) => r.forEach((v, j) => (cells[`${LETTERS[j]}${i + 2}`] = { text: v, align: j === 0 || j === 4 ? 'right' : 'left' })));
  return cells;
};

// ---------- the pivot sheet ----------
const PIVOT_W = [46, 150, 110, 110, 110, 110, 110, 110, 110, 110];
const DAY_W = [46, 150, 100, 100, 100, 100, 100, 100, 100, 100];
type PivotRows = [string, ...(number | null)[]][];

const pivotCells = (rows: PivotRows, colHeads: string[], flashAt: number | undefined, frame: number, totals?: number[]) => {
  const cells: Record<string, Cell> = {
    A3: { text: 'Sum of Sales', bold: true },
    B3: { text: 'Column Labels ▾', bold: true, spill: true },
    A4: { text: 'Row Labels ▾', bold: true, line: 'bottom', tint: true },
  };
  colHeads.forEach((h, i) => (cells[`${LETTERS[i + 1]}4`] = { text: h, bold: true, align: 'right', line: 'bottom', tint: true }));
  rows.forEach((r, i) => {
    r.forEach((v, j) => {
      cells[`${LETTERS[j]}${5 + i}`] = { text: v ?? '', align: j === 0 ? 'left' : 'right' };
    });
  });
  const gt = 5 + rows.length;
  cells[`A${gt}`] = { text: 'Grand Total', bold: true, line: 'top', tint: true };
  const colTotals = totals ?? colHeads.map((_, j) => rows.reduce((s, r) => s + ((r[j + 1] as number) ?? 0), 0));
  colTotals.forEach((v, j) => (cells[`${LETTERS[j + 1]}${gt}`] = { text: v, bold: true, line: 'top', tint: true }));
  if (flashAt !== undefined) {
    // the block appears a row at a time, a frame apart
    Object.keys(cells).forEach((k) => {
      const row = Number(k.slice(1));
      const at = flashAt + (row - 3);
      if (frame < at) delete cells[k];
      else cells[k].flash = at;
    });
  }
  return cells;
};

const withGrandTotal = (rows: [string, number, number, number][]): PivotRows => rows.map((r) => [...r, r[1] + r[2] + r[3]]);

// A column chart drawn the way SimpleSpread draws one: months as series, the row labels as categories.
const SERIES = ['#4E9A6B', '#3E6FA8', '#E0A63B'];
const ColumnChart: React.FC<{ rows: [string, number, number, number][]; x: number; y: number; w: number; h: number; grow: number; title: string }> = ({ rows, x, y, w, h, grow, title }) => {
  const max = 60000;
  const plot = { x: 70, y: 56, w: w - 100, h: h - 110 };
  const group = plot.w / rows.length;
  const bw = Math.min(30, (group - 16) / 3);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff', border: '1px solid #D9DDE2', borderRadius: 6, boxShadow: '0 4px 14px rgba(0,0,0,0.10)', scale: String(0.6 + 0.4 * Math.min(1, grow * 1.2)), opacity: Math.min(1, grow * 3), transformOrigin: '30% 30%' }}>
      <svg width={w} height={h}>
        <text x={w / 2} y={32} textAnchor="middle" fontFamily={UI} fontWeight={700} fontSize={18} fill="#1d1d1f">{title}</text>
        {[0, 20000, 40000, 60000].map((v) => {
          const yy = plot.y + plot.h - (v / max) * plot.h;
          return (
            <g key={v}>
              <line x1={plot.x} x2={plot.x + plot.w} y1={yy} y2={yy} stroke="#E7E9EC" />
              <text x={plot.x - 8} y={yy + 5} textAnchor="end" fontFamily={UI} fontSize={12} fill="#6B717A">{v / 1000}k</text>
            </g>
          );
        })}
        {rows.map((r, i) => (
          <g key={r[0]}>
            {[1, 2, 3].map((m) => {
              const bh = ((r[m] as number) / max) * plot.h * Math.min(1, Math.max(0, grow * 1.6 - i * 0.08));
              const bx = plot.x + i * group + (group - 3 * bw) / 2 + (m - 1) * bw;
              return <rect key={m} x={bx} y={plot.y + plot.h - bh} width={bw - 3} height={bh} fill={SERIES[m - 1]} rx={2} />;
            })}
            <text x={plot.x + i * group + group / 2} y={plot.y + plot.h + 20} textAnchor="middle" fontFamily={UI} fontSize={13} fill="#1d1d1f">{r[0]}</text>
          </g>
        ))}
        {MONTHS.map((m, i) => (
          <g key={m} transform={`translate(${w / 2 - 90 + i * 64} ${h - 18})`}>
            <rect width={12} height={12} y={-10} rx={2} fill={SERIES[i]} />
            <text x={18} fontFamily={UI} fontSize={13} fill="#1d1d1f">{m}</text>
          </g>
        ))}
      </svg>
    </div>
  );
};

// ---------- the tutorial video (old era) ----------
const clockText = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const videoSeconds = (f: number) =>
  f < P.spinStart ? clampIv(f, [P.videoOpen, P.spinStart], [12, 41], Easing.linear) : clampIv(f, [P.spinStart, P.spinEnd], [41, 47 * 60 + 12], Easing.inOut(Easing.quad));

const Presenter: React.FC<{ f: number }> = ({ f }) => (
  <svg width={300} height={360} viewBox="-150 -200 300 360">
    <path d="M -110 160 q 0 -120 110 -120 q 110 0 110 120 z" fill="#7A5BA6" />
    <circle cy={-80} r={80} fill="#F2C29B" />
    <path d="M -80 -100 q 0 -70 80 -70 q 80 0 80 70 q -30 -30 -80 -30 q -50 0 -80 30 z" fill="#B0563A" />
    <circle cx={-28} cy={-80} r={20} fill="none" stroke="#2B2F36" strokeWidth={5} />
    <circle cx={28} cy={-80} r={20} fill="none" stroke="#2B2F36" strokeWidth={5} />
    <circle cx={-28} cy={-80} r={5} fill="#2B2F36" />
    <circle cx={28} cy={-80} r={5} fill="#2B2F36" />
    <ellipse cy={-30} rx={18} ry={Math.floor(f / 3) % 2 ? 10 : 3} fill="#7A3B2E" />
  </svg>
);

const VideoWindow: React.FC<{ f: number }> = ({ f }) => {
  const s = videoSeconds(f);
  const open = pop(f, P.videoOpen, 10);
  const subtitle = s < 26 ? 'Hi everyone, and welcome to part 1 of 12!' : s < 40 * 60 ? 'To understand pivot tables, we first need to go back to 1979…' : '…and that brings us to 1985.';
  return (
    <div style={{ position: 'absolute', left: VIDEO.x, top: VIDEO.y, width: VIDEO.w, height: VIDEO.h, borderRadius: 22, background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,0.4)', overflow: 'hidden', fontFamily: UI, scale: String(0.7 + 0.3 * open), opacity: Math.min(1, open * 2) }}>
      <div style={{ height: 52, display: 'flex', alignItems: 'center', gap: 18, padding: '0 18px', background: '#F1F2F4', borderBottom: '1px solid #E1E3E7' }}>
        <Traffic />
        <div style={{ flex: 1, height: 30, borderRadius: 8, background: '#fff', border: '1px solid #DADDE2', display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 15, color: '#6B717A' }}>
          videos.example/pivot-tables-for-beginners-part-1
        </div>
      </div>
      <div style={{ position: 'relative', height: 430, background: '#20232A', overflow: 'hidden' }}>
        {f < P.upNext ? (
          <>
            <div style={{ position: 'absolute', left: 40, top: 30, width: 470, height: 300, background: '#F7F7F2', borderRadius: 8, padding: 24, boxSizing: 'border-box', fontFamily: '"Marker Felt", "Chalkboard SE", sans-serif', color: '#2B2F36' }}>
              <div style={{ fontSize: 40 }}>PIVOT TABLES</div>
              <div style={{ fontSize: 24, marginTop: 6, color: '#7A5BA6' }}>Lesson 1: a brief history</div>
              <div style={{ fontSize: 34, marginTop: 30 }}>1979 → 1985 → …</div>
            </div>
            <div style={{ position: 'absolute', right: 40, bottom: 0 }}>
              <Presenter f={f} />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, textAlign: 'center' }}>
              <span style={{ background: 'rgba(0,0,0,0.75)', color: '#fff', fontSize: 22, padding: '4px 12px', borderRadius: 6 }}>{subtitle}</span>
            </div>
          </>
        ) : (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: '#fff' }}>
            <div style={{ fontSize: 22, color: '#AEB3BD' }}>Up next</div>
            <div style={{ fontSize: 34, fontWeight: 700 }}>Pivot Tables for Beginners, Part 2 of 12</div>
            <div style={{ fontSize: 24, color: '#AEB3BD' }}>What is a row? · 52:08</div>
          </div>
        )}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 6, background: 'rgba(255,255,255,0.25)' }}>
          <div style={{ width: `${(s / (47 * 60 + 12)) * 100}%`, height: 6, background: '#E5484D' }} />
        </div>
      </div>
      <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#1d1d1f' }}>Pivot Tables for Beginners (Part 1 of 12)</div>
        <div style={{ fontSize: 17, color: '#6B717A', fontVariantNumeric: 'tabular-nums' }}>
          {clockText(s)} / 47:12 · 12 parts · 9 hours 40 minutes in total
        </div>
      </div>
    </div>
  );
};

// ---------- the two screens ----------
const menuTime = (m: number) => `Wed ${m >= 60 ? '3:00' : `2:${String(m).padStart(2, '0')}`} PM`;

export const OldScreen: React.FC<{ frame: number }> = ({ frame: f }) => (
  <Desktop
    era="old"
    frame={f}
    app={f >= P.videoOpen ? 'Safari' : 'SimpleSpread'}
    menus={['File', 'Edit', 'View', 'Window']}
    menuTime={menuTime(oldMinute(f))}
    apps={['finder', 'safari', 'mail', 'messages', 'photos', 'calendar', 'notes', 'music', 'simplespread', 'settings']}
    running={['finder', 'simplespread', ...(f >= P.videoOpen ? ['safari'] : [])]}
  >
    <SheetWindow box={OLD_SHEET} frame={f} tabs={['Data']} activeTab={0} colW={DATA_W} cells={dataCells()} fxCell="A1" fx="Date" />
    {f >= P.videoOpen ? <VideoWindow f={f} /> : null}
  </Desktop>
);

export const NewScreen: React.FC<{ frame: number }> = ({ frame: f }) => {
  const onPivot = f >= P.call1;
  const grouped = f >= P.call2;
  const byProduct = f >= P.call4;
  const rows = byProduct ? BY_PRODUCT : BY_REGION;
  let cells: Record<string, Cell>;
  let colW = PIVOT_W;
  if (!onPivot) {
    cells = dataCells();
    colW = DATA_W;
  } else if (!grouped) {
    cells = pivotCells(BY_REGION_DAY, DATES, P.call1, f, DAY_TOTALS);
    colW = DAY_W;
  } else {
    const flashAt = byProduct ? (f < P.call4 + 20 ? P.call4 : undefined) : f < P.call2 + 20 ? P.call2 : undefined;
    cells = pivotCells(withGrandTotal(rows), [...MONTHS, 'Grand Total'], flashAt, f);
  }
  // The chart sits under the pivot table, where the assistant put it.
  const chartTop = HEAD_H + 11 * ROW_H + 6;
  const chart =
    f >= P.call3 ? (
      <ColumnChart
        rows={f >= P.call5 ? BY_PRODUCT : BY_REGION}
        x={PIVOT_W[0] + 6}
        y={chartTop}
        w={600}
        h={NEW_SHEET.h - TITLE_H - FX_H - TABS_H - chartTop - 10}
        grow={f >= P.call5 ? clampIv(f, [P.call5, P.call5 + 12], [0.62, 1]) : clampIv(f, [P.call3, P.call3 + 16], [0, 1], Easing.out(Easing.cubic))}
        title="Sales by month"
      />
    ) : null;
  const input = { x: ASSIST.x + 140, y: ASSIST.y + ASSIST.h - 50 };
  const cursor = {
    x: clampIv(f, [P.clickInput - 14, P.clickInput - 2], [700, input.x], Easing.inOut(Easing.cubic)),
    y: clampIv(f, [P.clickInput - 14, P.clickInput - 2], [600, input.y], Easing.inOut(Easing.cubic)),
  };
  return (
    <Desktop
      era="new"
      frame={f}
      app="Assistant"
      menus={['File', 'Edit', 'View', 'Window']}
      menuTime="Wed 2:15 PM"
      apps={['finder', 'safari', 'mail', 'messages', 'calendar', 'notes', 'simplespread', 'assistant', 'settings']}
      running={['finder', 'simplespread', 'assistant']}
      overlay={
        <>
          <Ripples frame={f} at={input} clicks={[P.clickInput]} />
          {f < P.prompt1Start ? <Cursor x={cursor.x} y={cursor.y} /> : null}
        </>
      }
    >
      <SheetWindow
        box={NEW_SHEET}
        frame={f}
        tabs={onPivot ? ['Data', 'Sheet2'] : ['Data']}
        activeTab={onPivot ? 1 : 0}
        colW={colW}
        cells={cells}
        fxCell={onPivot ? 'A3' : 'A1'}
        fx={onPivot ? 'Sum of Sales' : 'Date'}
        overlay={chart}
      />
      <Assistant
        frame={f}
        box={ASSIST}
        focusAt={P.clickInput}
        turns={[
          {
            prompt: PROMPT1,
            typeStart: P.prompt1Start,
            typeEnd: P.prompt1End,
            send: P.send1,
            working: `Reading sales.xlsx (${RECORD_COUNT.toLocaleString('en-US')} rows)…`,
            chips: [
              { at: P.call1, text: 'create_pivot_table  Data!A:E' },
              { at: P.call2, text: 'group_pivot_field  Date · months' },
              { at: P.call3, text: 'insert_chart  column · A4:D8' },
            ],
            doneAt: P.done1,
            done: 'Done. Sheet2 has the pivot table, with a column chart under it.',
          },
          {
            prompt: PROMPT2,
            typeStart: P.prompt2Start,
            typeEnd: P.prompt2End,
            send: P.send2,
            working: 'Updating the pivot table…',
            chips: [
              { at: P.call4, text: 'update_pivot_table  rows: Product' },
              { at: P.call5, text: 'update_chart  A4:D9' },
            ],
            doneAt: P.done2,
            done: 'Done. The rows are products now, and the chart follows.',
          },
        ]}
      />
    </Desktop>
  );
};
