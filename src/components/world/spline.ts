/*
 * Monotone cubic interpolation (PCHIP). Values and speed are continuous through every knot,
 * and the curve never overshoots, so neither scrolling nor the camera can stall, jerk or bounce.
 */
export function spline(xs: number[], ys: number[]) {
  const n = xs.length;
  const slopes = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / Math.max(1e-6, x - xs[i]));
  const tangents = ys.map((_, i) => {
    if (i === 0) return slopes[0] ?? 0;
    if (i === n - 1) return slopes[n - 2] ?? 0;
    const a = slopes[i - 1], b = slopes[i];
    if (a * b <= 0) return 0;
    const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i];
    const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / a + w2 / b);
  });
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (xs[mid] <= x) lo = mid;
      else hi = mid;
    }
    const h = xs[hi] - xs[lo], t = (x - xs[lo]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[lo] + (t3 - 2 * t2 + t) * h * tangents[lo] + (-2 * t3 + 3 * t2) * ys[hi] + (t3 - t2) * h * tangents[hi];
  };
}
