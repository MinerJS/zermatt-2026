/**
 * CLOCK — an analogue station clock inspired by classic Swiss railway clocks:
 * bold bar indices, black tapered hands and a slim red seconds hand that
 * sweeps the dial in ~58.5 s, pauses at twelve, then the minute hand jumps.
 * (Original drawing — not a copy of any trademarked clock face.)
 */
import { raw } from '../core/html.js';
import { now, offsetMinutes, CH } from '../core/time.js';

export function clockSVG({ size = 132, label = 'Zermatt time' } = {}) {
  let ticks = '';
  for (let i = 0; i < 60; i += 1) {
    const major = i % 5 === 0;
    ticks += major
      ? `<rect x="-3.4" y="-92" width="6.8" height="23" transform="rotate(${i * 6})"/>`
      : `<rect x="-1.2" y="-92" width="2.4" height="7.5" transform="rotate(${i * 6})"/>`;
  }
  return raw(`<svg class="clock" width="${size}" height="${size}" viewBox="-100 -100 200 200" role="img" aria-label="${label}">
    <circle class="clock-face" r="97"/>
    <g class="clock-ticks">${ticks}</g>
    <polygon class="clock-hand" data-hand="h" points="-5.2,18 5.2,18 3.8,-54 -3.8,-54"/>
    <polygon class="clock-hand" data-hand="m" points="-4.2,20 4.2,20 2.6,-84 -2.6,-84"/>
    <g class="clock-sec" data-hand="s"><rect x="-1.25" y="-70" width="2.5" height="96" rx="1"/></g>
    <circle class="clock-cap" r="3.2"/>
  </svg>`);
}

/** Animate every clock inside root. Returns a cleanup function. */
export function startClocks(root) {
  const clocks = [...root.querySelectorAll('svg.clock')].map((svg) => ({
    h: svg.querySelector('[data-hand="h"]'),
    m: svg.querySelector('[data-hand="m"]'),
    s: svg.querySelector('[data-hand="s"]'),
  }));
  if (!clocks.length) return () => {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let offset = offsetMinutes(now(), CH);
  let lastOffsetCheck = Date.now();
  let raf = 0;
  let timer = 0;

  const draw = () => {
    if (Date.now() - lastOffsetCheck > 60000) { offset = offsetMinutes(now(), CH); lastOffsetCheck = Date.now(); }
    const local = new Date(now().getTime() + offset * 60000);
    const sec = local.getUTCSeconds() + local.getUTCMilliseconds() / 1000;
    const min = local.getUTCMinutes();
    const hr = local.getUTCHours() % 12;
    const sAngle = reduce ? Math.floor(sec) * 6 : Math.min(sec / 58.5, 1) * 360;
    for (const c of clocks) {
      c.s.setAttribute('transform', `rotate(${sAngle})`);
      c.m.setAttribute('transform', `rotate(${min * 6})`);
      c.h.setAttribute('transform', `rotate(${hr * 30 + min * 0.5})`);
    }
  };
  const loop = () => { draw(); raf = requestAnimationFrame(loop); };
  draw();
  if (reduce) timer = setInterval(draw, 1000);
  else raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); clearInterval(timer); };
}
