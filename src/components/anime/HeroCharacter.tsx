/* Original anime avatar of Jeevan, drawn in SVG so every part can be animated */

export type Pose = "idle" | "wave" | "fly" | "point" | "cheer";

const ARMS: Record<Pose, [number, number]> = {
  idle: [14, -14],
  wave: [16, -148],
  fly: [62, -128],
  point: [18, -96],
  cheer: [146, -146],
};

const INK = "#1a1020";
const SKIN = "#d99a6c";
const SKIN_SHADE = "#b9774f";
const HAIR = "#1d1416";
const JACKET = "#3d4052";
const JACKET_SHADE = "#282a38";

function Arm({ x, angle, className }: { x: number; angle: number; className?: string }) {
  const origin = `${x}px 208px`;
  return (
    <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: origin, transition: "transform .45s cubic-bezier(.34,1.56,.64,1)" }}>
      <g className={className} style={{ transformOrigin: origin }}>
        <path d={`M${x - 13} 204 Q${x} 192 ${x + 13} 204 L${x + 10} 266 L${x - 10} 266 Z`} fill={JACKET} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d={`M${x - 10} 262 H${x + 10} V270 H${x - 10} Z`} fill="#fff" stroke={INK} strokeWidth="2.5" />
        <circle cx={x} cy="279" r="11" fill={SKIN} stroke={INK} strokeWidth="3" />
      </g>
    </g>
  );
}

function Eye({ cx }: { cx: number }) {
  return (
    <g className="anime-blink" style={{ transformOrigin: `${cx}px 121px` }}>
      <ellipse cx={cx} cy="121" rx="13" ry="14" fill="#fff" />
      <ellipse cx={cx} cy="122" rx="9.5" ry="12" fill="#6b3718" />
      <ellipse cx={cx} cy="124" rx="5" ry="7" fill={INK} />
      <circle cx={cx - 3.5} cy="116" r="3.8" fill="#fff" />
      <circle cx={cx + 4} cy="128" r="1.9" fill="#fff" />
      <path d={`M${cx - 15} 112 Q${cx} 102 ${cx + 15} 112`} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
    </g>
  );
}

export function HeroCharacter({
  pose = "idle",
  className = "",
}: {
  pose?: Pose;
  className?: string;
}) {
  const [left, right] = ARMS[pose];
  const flying = pose === "fly";
  const excited = pose === "cheer" || pose === "wave" || flying;

  return (
    <svg viewBox="-10 0 240 390" className={className} role="img" aria-label="Anime character of Jeevan">
      {/* Scarf tail */}
      <path className="anime-scarf" d="M92 188 C50 190 40 226 -4 214 C22 238 14 252 -2 262 C38 266 62 226 100 208 Z" fill="#ff7a1a" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />

      {/* Legs and shoes */}
      <g style={{ transform: flying ? "rotate(14deg)" : "none", transformOrigin: "110px 280px", transition: "transform .4s" }}>
        <path d="M82 276 H108 L104 346 H80 Z" fill={JACKET_SHADE} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M112 276 H138 L140 346 H116 Z" fill={JACKET_SHADE} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M80 342 H105 V358 Q104 364 96 364 H68 Q66 348 80 342 Z" fill="#fff" stroke={INK} strokeWidth="3.5" />
        <path d="M115 342 H140 Q154 348 152 364 H124 Q116 364 115 358 Z" fill="#fff" stroke={INK} strokeWidth="3.5" />
        <path d="M68 357 H104 M116 357 H152" stroke="#ff7a1a" strokeWidth="4" />
      </g>

      <Arm x={76} angle={left} />

      {/* Jacket, shirt and bow tie */}
      <path d="M78 190 Q110 180 142 190 L152 282 Q110 292 68 282 Z" fill={JACKET} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M94 187 L110 244 L126 187 Z" fill="#fdf8f2" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M94 187 L82 214 L108 246 Z M126 187 L138 214 L112 246 Z" fill={JACKET_SHADE} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="110" cy="262" r="4" fill="#ff7a1a" stroke={INK} strokeWidth="2" />

      <Arm x={144} angle={right} className={pose === "wave" ? "anime-wave" : undefined} />

      {/* Head */}
      <g className="anime-head" style={{ transformOrigin: "110px 180px" }}>
        <path d="M101 164 H119 V190 Q110 196 101 190 Z" fill={SKIN_SHADE} stroke={INK} strokeWidth="3" />
        <ellipse cx="56" cy="125" rx="11" ry="15" fill={SKIN} stroke={INK} strokeWidth="3.5" />
        <ellipse cx="164" cy="125" rx="11" ry="15" fill={SKIN} stroke={INK} strokeWidth="3.5" />
        <path d="M58 98 Q60 52 110 52 Q160 52 162 98 L159 130 Q154 158 128 173 Q110 182 92 173 Q66 158 61 130 Z" fill={SKIN} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />

        {/* Light beard and moustache */}
        <path d="M63 134 Q70 160 93 172 Q110 181 127 172 Q150 160 157 134 Q150 156 130 163 Q110 172 90 163 Q70 156 63 134 Z" fill={HAIR} opacity=".55" />
        <path d="M94 150 Q103 143 110 148 Q117 143 126 150 Q116 149 110 152 Q104 149 94 150 Z" fill={HAIR} />
        {excited ? (
          <path d="M97 154 Q110 175 123 154 Z" fill="#7a2230" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        ) : (
          <path d="M98 155 Q110 165 124 153" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        )}
        <path d="M110 132 L114 141 L108 142" fill="none" stroke={SKIN_SHADE} strokeWidth="2.5" strokeLinecap="round" />

        <Eye cx={86} />
        <Eye cx={134} />
        <path d="M68 103 Q84 91 102 100 L100 105 Q84 99 69 108 Z M152 103 Q136 91 118 100 L120 105 Q136 99 151 108 Z" fill={HAIR} stroke={HAIR} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M66 138 L76 138 M144 138 L154 138" stroke="#e8705f" strokeWidth="4" strokeLinecap="round" opacity=".6" />

        {/* Swept-up hair with side part */}
        <path className="anime-hair" style={{ transformOrigin: "110px 80px" }} d="M56 118 Q44 70 66 48 L58 42 Q76 36 80 38 Q96 8 138 16 L132 24 Q160 18 178 36 L166 38 Q184 58 170 92 L164 116 Q160 92 152 80 Q142 66 128 72 Q104 82 82 70 Q74 82 68 84 Q62 94 62 116 Z" fill={HAIR} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M84 40 Q108 24 134 30 M96 55 Q122 40 150 46" fill="none" stroke="#6d5560" strokeWidth="4" strokeLinecap="round" />
        <path d="M152 62 L162 84" stroke={SKIN} strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Scarf wrap and bow tie */}
      <path d="M88 177 Q110 192 132 177 L136 187 Q110 204 84 187 Z" fill="#ff7a1a" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M110 206 L93 197 V217 L110 210 L127 217 V197 Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}
