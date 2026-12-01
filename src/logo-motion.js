const clamp = value => Math.max(0, Math.min(1, value));
const smooth = (start, end, value) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

// Scroll progress at which the bullet reaches the glass.
export const IMPACT = .36;

// The glass logo holds still, a bullet crosses the frame and hits it, the glass
// bursts into shards that keep drifting apart, and the lime core survives and
// moves forward. Every value follows scroll, so scrolling back reassembles it.
export function logoPose(progress, paused = false) {
  const p = paused ? 0 : clamp(progress);
  const flight = clamp((p - .03) / (IMPACT - .03));
  const through = clamp((p - IMPACT) / .09);
  const travel = clamp((p - IMPACT) / (.93 - IMPACT));
  const shatter = p < IMPACT ? 0 : 1 - (1 - travel) ** 2.6;
  const resolve = smooth(.36, .92, p);
  return {
    broken: p >= IMPACT,
    bullet: p < .03 || through >= 1 ? null : p < IMPACT ? flight : 1 + through,
    shatter,
    flash: p < IMPACT - .012 ? 0 : (1 - smooth(IMPACT, IMPACT + .08, p)) * smooth(IMPACT - .012, IMPACT, p),
    resolve,
    coreZ: -.26 + smooth(IMPACT, .7, p) * 1.9 + smooth(.7, .95, p) * .6,
    coreSpin: smooth(IMPACT, .95, p),
    scale: 1 - resolve * .05,
    opacity: 1 - smooth(.94, 1, p),
  };
}

export function renderPixelRatio(width, height, dpr) {
  return Math.min(dpr, 1.25, Math.sqrt(1200000 / Math.max(1, width * height)));
}
