import React from 'react';
import { Action, Paint, progress, runFrac } from './engine';
import { Fx, ID, fxAt } from './loops';

/** Dash that shows the first `f` of a path (pathLength is normalised to 1). */
const part = (f: number) => ({ pathLength: 1, strokeDasharray: `${f} 2` });

const paintOf = (a: Action, p: Paint) => (typeof p === 'string' ? p : `url(#g-${a.id})`);

const Gradient: React.FC<{ id: string; p: Paint }> = ({ id, p }) => {
  if (typeof p === 'string') return null;
  const stops = p.stops.map(([o, c, op], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />);
  return p.kind === 'lin' ? (
    <linearGradient id={id} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2}>
      {stops}
    </linearGradient>
  ) : (
    <radialGradient id={id} cx={p.cx} cy={p.cy} r={p.r}>
      {stops}
    </radialGradient>
  );
};

const ActionView: React.FC<{ a: Action; frame: number }> = ({ a, frame }) => {
  const p = progress(a, frame);
  if (p <= 0) return null;
  const done = p >= 1;

  if (a.kind === 'stroke') {
    return (
      <path
        d={a.runs[0].d}
        fill="none"
        stroke={a.color}
        strokeOpacity={a.opacity}
        strokeWidth={a.width}
        strokeLinecap={a.cap}
        strokeLinejoin="round"
        {...(done ? {} : part(runFrac(a, 0, p)))}
      />
    );
  }

  if (a.kind === 'hatch') {
    return (
      <g fill="none" stroke={a.color} strokeOpacity={a.opacity} strokeWidth={a.width} strokeLinecap="round" strokeLinejoin="round">
        {a.runs.map((r, i) => {
          const f = runFrac(a, i, p);
          return f > 0 ? <path key={i} d={r.d} {...(f < 1 ? part(f) : {})} /> : null;
        })}
      </g>
    );
  }

  if (a.kind === 'fill') {
    const mask = `m-${a.id}`;
    return (
      <>
        <Gradient id={`g-${a.id}`} p={a.paint} />
        {done ? null : (
          <mask id={mask}>
            <path
              d={a.runs[0].d}
              fill="none"
              stroke="#fff"
              strokeWidth={a.maskW}
              strokeLinecap="round"
              strokeLinejoin="round"
              {...part(runFrac(a, 0, p))}
            />
          </mask>
        )}
        <path
          d={a.d}
          fill={paintOf(a, a.paint)}
          fillOpacity={a.opacity}
          fillRule={a.evenOdd ? 'evenodd' : 'nonzero'}
          mask={done ? undefined : `url(#${mask})`}
        />
      </>
    );
  }

  // text: glyph outlines revealed by a mask that grows along the letter strokes
  const mask = `m-${a.id}`;
  const m = done ? undefined : `url(#${mask})`;
  return (
    <g transform={a.m ? `matrix(${a.m.join(' ')} ${a.ox} ${a.oy})` : `translate(${a.ox} ${a.oy})`}>
      <Gradient id={`g-${a.id}`} p={a.paint} />
      {done ? null : (
        <mask id={mask}>
          {a.runs.map((r, i) => {
            if (a.ink[i]) return null;
            const f = runFrac(a, i, p);
            return f > 0 ? (
              <path
                key={i}
                d={r.d}
                fill="none"
                stroke="#fff"
                strokeWidth={a.maskW[i]}
                strokeLinecap="round"
                strokeLinejoin="round"
                {...(f < 1 ? part(f) : {})}
              />
            ) : null;
          })}
        </mask>
      )}
      {a.shadow ? (
        <g transform={`translate(${a.shadow.dx} ${a.shadow.dy})`}>
          <path d={a.d} fill={a.shadow.color} mask={m} />
          {a.runs.map((r, i) => {
            const f = a.ink[i] ? runFrac(a, i, p) : 0;
            return f > 0 ? (
              <path
                key={i}
                d={r.d}
                fill="none"
                stroke={a.shadow?.color}
                strokeWidth={a.maskW[i]}
                strokeLinecap="round"
                {...(f < 1 ? part(f) : {})}
              />
            ) : null;
          })}
        </g>
      ) : null}
      <path d={a.d} fill={paintOf(a, a.paint)} mask={m} />
      {a.runs.map((r, i) => {
        const f = a.ink[i] ? runFrac(a, i, p) : 0;
        return f > 0 ? (
          <path
            key={i}
            d={r.d}
            fill="none"
            stroke={a.inkColor}
            strokeWidth={a.maskW[i]}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...(f < 1 ? part(f) : {})}
          />
        ) : null;
      })}
    </g>
  );
};

const r4 = (v: number) => Math.round(v * 10000) / 10000;

/** The whole board in world coordinates; `order` = actions in paint order. Everything drawn so far stays,
 *  and finished objects keep moving in their loops (`fx`, from wb/loops). */
export const Board: React.FC<{
  order: Action[];
  fx: Map<string, Fx>;
  frame: number;
  width: number;
  height: number;
}> = ({ order, fx, frame, width, height }) => (
  <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block', overflow: 'visible' }}>
    {order.map((a) => {
      if (frame < a.start) return null;
      const f = fxAt(fx.get(a.id), frame);
      if (!f || f.op <= 0.004) return null;
      if (f.m === ID && f.op >= 1) return <ActionView key={a.id} a={a} frame={frame} />;
      return (
        <g key={a.id} transform={f.m === ID ? undefined : `matrix(${f.m.map(r4).join(' ')})`} opacity={f.op < 1 ? r4(f.op) : undefined}>
          <ActionView a={a} frame={frame} />
        </g>
      );
    })}
  </svg>
);
