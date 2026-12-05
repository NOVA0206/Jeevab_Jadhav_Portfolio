/* Parallax anime backdrop: starry night in dark theme, sunny sakura day in light theme */

const rand = (i: number, k: number) => {
  const v = Math.sin(i * k) * 43758.5453;
  return v - Math.floor(v);
};
const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

const STARS = Array.from({ length: 70 }, (_, i) => ({
  left: pct(rand(i + 1, 12.9898)),
  top: pct(rand(i + 1, 78.233) * 0.75),
  size: 1 + (i % 3),
  delay: `${((i % 11) * 0.37).toFixed(2)}s`,
}));

const PETALS = Array.from({ length: 20 }, (_, i) => ({
  left: pct(rand(i + 3, 45.164) * 1.15),
  size: 8 + (i % 5) * 2,
  delay: `-${(rand(i + 5, 19.19) * 16).toFixed(2)}s`,
  duration: `${11 + (i % 6) * 2}s`,
}));

const FAR = "M0 220V150h60v-40h50v60h40V80h30V60h12v20h30v90h70v-60h60v40h50V50h55v100h45v-45h70v70h60V90h40V70h10v20h40v75h80v-55h65v45h50V75h70v95h55v-40h70v30h58v90Z";
const NEAR = "M0 220v-45h90v-35h70v50h80v-70h45v55h100v-30h60v45h90V90h65v90h85v-40h95v35h70V115h55v60h100v-45h70v40h65v-25h100v75Z";

export function AnimeSky() {
  return (
    <div className="anime-sky" aria-hidden="true">
      <div className="sky-rays" />
      <div className="sky-orb" />

      <div className="only-dark">
        {STARS.map((s, i) => (
          <span key={i} className="sky-star" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }} />
        ))}
        <span className="sky-comet" />
        <span className="sky-comet sky-comet-2" />
      </div>

      <div className="only-light">
        <span className="sky-cloud" style={{ top: "14%", animationDuration: "70s", animationDelay: "-20s" }} />
        <span className="sky-cloud" style={{ top: "38%", animationDuration: "95s", animationDelay: "-60s" }} />
        <span className="sky-cloud" style={{ top: "62%", animationDuration: "120s", animationDelay: "-90s" }} />
      </div>

      {PETALS.map((p, i) => (
        <span key={i} className="sky-petal" style={{ left: p.left, width: p.size, height: p.size, animationDelay: p.delay, animationDuration: p.duration }} />
      ))}

      <svg className="sky-city sky-city-far" viewBox="0 0 1200 220" preserveAspectRatio="none"><path d={FAR} /></svg>
      <svg className="sky-city sky-city-near" viewBox="0 0 1200 220" preserveAspectRatio="none"><path d={NEAR} /></svg>
      <div className="sky-halftone" />
      <div className="sky-veil" />
    </div>
  );
}
