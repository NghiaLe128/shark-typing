import React from 'react';

interface BeeSubmarineProps {
  isShooting: boolean;
}

export const BeeSubmarine: React.FC<BeeSubmarineProps> = ({ isShooting }) => {
  return (
    <div
      className={`relative select-none transition-transform duration-150 ${
        isShooting ? '-translate-x-1 scale-[0.98]' : 'animate-sub-bob'
      }`}
    >
      <svg
        width="124"
        height="88"
        viewBox="0 0 124 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]"
      >
        {/* Soft headlight cone */}
        <path
          d="M108 46 L124 34 L124 58 Z"
          fill="url(#headlightGrad)"
          opacity={isShooting ? 0.95 : 0.45}
        />

        {/* Periscope */}
        <path
          d="M52 22 V10 C52 7 54 5 57 5 H65"
          stroke="#9D5BD2"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="63" y="2" width="7" height="6" rx="2" fill="#FBBF24" />

        {/* Rear propeller mount & spinning blades */}
        <rect x="11" y="42" width="10" height="12" rx="3" fill="#7E3AF2" />
        <g className="animate-propeller">
          <ellipse cx="9" cy="40" rx="4" ry="10" fill="#FBBF24" />
          <ellipse cx="9" cy="56" rx="4" ry="10" fill="#F59E0B" />
        </g>
        <circle cx="11" cy="48" r="4" fill="#FDE68A" />

        {/* Top & Bottom Fins */}
        <path d="M40 24 L30 13 H49 L56 24 Z" fill="#8B5CF6" />
        <path d="M42 70 L32 80 H50 L57 70 Z" fill="#7C3AED" />

        {/* Main Submarine Hull */}
        <rect x="20" y="22" width="84" height="50" rx="25" fill="url(#subBodyGrad)" />
        {/* Hull Purple Trim Band */}
        <path
          d="M21 53 C38 59 84 59 103 53 C100 64 88 72 74 72 H46 C33 72 23 64 21 53 Z"
          fill="#7C3AED"
        />
        {/* Highlight stripe */}
        <path
          d="M36 28 H84"
          stroke="#FEF3C7"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Front Cannon Nozzle */}
        <rect x="100" y="42" width="12" height="11" rx="4" fill="#9333EA" />
        <circle
          cx="112"
          cy="47.5"
          r={isShooting ? 6 : 4}
          fill={isShooting ? '#FEF08A' : '#38BDF8'}
        />

        {/* Glass Cockpit Dome */}
        <circle cx="64" cy="44" r="18" fill="#BAE6FD" stroke="#8B5CF6" strokeWidth="4" />
        <circle cx="64" cy="44" r="15" fill="#0F2942" opacity="0.22" />

        {/* Cute Bee Pilot inside Cockpit */}
        <g>
          {/* Little wings */}
          <ellipse cx="56" cy="39" rx="4" ry="5.5" transform="rotate(-20 56 39)" fill="#E0F2FE" />
          <ellipse cx="72" cy="39" rx="4" ry="5.5" transform="rotate(20 72 39)" fill="#E0F2FE" />
          {/* Bee Body */}
          <ellipse cx="64" cy="47" rx="8.5" ry="7.5" fill="#FACC15" />
          <path d="M56.5 47 H71.5" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M58 51 H70" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Bee Head */}
          <circle cx="64" cy="39" r="6.5" fill="#FDE047" />
          {/* Antennae */}
          <path d="M61 33 L59 29" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M67 33 L69 29" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="59" cy="29" r="1.4" fill="#1E293B" />
          <circle cx="69" cy="29" r="1.4" fill="#1E293B" />
          {/* Happy Eyes & Smile */}
          <circle cx="61.5" cy="38.5" r="1.3" fill="#0F172A" />
          <circle cx="66.5" cy="38.5" r="1.3" fill="#0F172A" />
          <circle cx="59.8" cy="40.5" r="1.3" fill="#FB7185" opacity="0.7" />
          <circle cx="68.2" cy="40.5" r="1.3" fill="#FB7185" opacity="0.7" />
          <path
            d="M62 41 C63.2 42.3 64.8 42.3 66 41"
            stroke="#0F172A"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>

        {/* Glass reflection */}
        <path
          d="M52 34 C55 30 61 28 66 29"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />

        <defs>
          <linearGradient id="subBodyGrad" x1="62" y1="22" x2="62" y2="72" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FDE047" />
            <stop offset="1" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="headlightGrad" x1="108" y1="46" x2="124" y2="46" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FEF08A" stopOpacity="0.85" />
            <stop offset="1" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

interface SharkSpriteProps {
  isTargeted: boolean;
  isHit: boolean;
  variant: number;
}

export const SharkSprite: React.FC<SharkSpriteProps> = ({ isTargeted, isHit, variant }) => {
  const bodyColors = [
    { top: '#D8E3EC', belly: '#F1F5F9', fin: '#9FB4C7' },
    { top: '#C7DDF0', belly: '#EFF6FF', fin: '#89ACC9' },
    { top: '#D2E4E1', belly: '#F0FDFA', fin: '#8CB6B0' },
  ];
  const palette = bodyColors[variant % bodyColors.length];

  return (
    <div
      className={`relative transition-transform duration-150 ${
        isHit ? 'scale-105' : isTargeted ? 'scale-[1.03]' : 'scale-100'
      }`}
    >
      <svg
        width="116"
        height="62"
        viewBox="0 0 116 62"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_8px_16px_rgba(4,14,26,0.45)]"
      >
        {/* Dorsal Fin */}
        <path
          d="M46 21 C50 7 61 3 68 4 C64 11 63 17 65 21 Z"
          fill={palette.fin}
        />

        {/* Tail Fin */}
        <path
          d="M90 31 L111 16 C108 24 107 30 107 31 C107 32 108 38 111 46 L90 31 Z"
          fill={palette.fin}
        />

        {/* Small lower rear fin */}
        <path d="M72 41 L79 49 L66 43 Z" fill={palette.fin} />

        {/* Main Shark Body (facing left) */}
        <path
          d="M8 33 C11 21 30 15 56 17 C76 18 89 26 96 31 C89 37 74 44 52 45 C27 46 10 41 8 33 Z"
          fill={palette.top}
        />

        {/* White Belly */}
        <path
          d="M11 35 C20 42 42 45 58 43 C73 41 84 37 91 33 C76 37 56 38 35 37 C23 36 15 35 11 35 Z"
          fill={palette.belly}
        />

        {/* Side Pectoral Fin */}
        <path
          d="M45 36 C49 44 57 52 64 53 C60 46 58 40 57 35 Z"
          fill={palette.fin}
        />

        {/* Cute Friendly Eye */}
        <circle cx="25" cy="27" r="3.4" fill="#0F172A" />
        <circle cx="24" cy="26" r="1.2" fill="#FFFFFF" />

        {/* Friendly Little Smile / Cheek */}
        <path
          d="M14 35 C18 37 23 37 26 35"
          stroke="#475569"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Gills */}
        <path d="M37 26 C36 29 36 32 37 35" stroke="#7890A8" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M41 26 C40 29 40 32 41 35" stroke="#7890A8" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M45 27 C44 29 44 32 45 34" stroke="#7890A8" strokeWidth="1.7" strokeLinecap="round" />

        {/* Hit glow spot (matches screenshot orange hit flash!) */}
        {isHit && (
          <g>
            <circle cx="52" cy="31" r="10" fill="#F97316" opacity="0.45" />
            <circle cx="52" cy="31" r="5" fill="#FEF08A" opacity="0.95" />
          </g>
        )}
      </svg>
    </div>
  );
};

const BUBBLES = [
  { left: '8%', size: 10, delay: '0s', dur: '11s' },
  { left: '16%', size: 6, delay: '3s', dur: '14s' },
  { left: '28%', size: 14, delay: '1.5s', dur: '16s' },
  { left: '41%', size: 8, delay: '5s', dur: '12s' },
  { left: '55%', size: 12, delay: '2s', dur: '15s' },
  { left: '67%', size: 7, delay: '6s', dur: '10s' },
  { left: '78%', size: 16, delay: '0.8s', dur: '17s' },
  { left: '89%', size: 9, delay: '4s', dur: '13s' },
  { left: '94%', size: 11, delay: '7s', dur: '14s' },
];

export const OceanBackdrop: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Deep Ocean Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 58% 0%, #246794 0%, #154569 38%, #0c2c47 76%, #071b2e 100%)',
        }}
      />

      {/* Volumetric Sunbeams */}
      <div
        className="animate-beam absolute -top-20 left-[22%] w-28 h-[120%] bg-gradient-to-b from-sky-200/30 via-sky-300/10 to-transparent blur-xl"
        style={{ animationDelay: '0s' }}
      />
      <div
        className="animate-beam absolute -top-24 left-[39%] w-44 h-[125%] bg-gradient-to-b from-cyan-100/25 via-sky-200/8 to-transparent blur-2xl"
        style={{ animationDelay: '-3s' }}
      />
      <div
        className="animate-beam absolute -top-20 left-[56%] w-24 h-[115%] bg-gradient-to-b from-sky-200/20 via-sky-300/5 to-transparent blur-xl"
        style={{ animationDelay: '-6s' }}
      />

      {/* Subtle Seabed Silhouette */}
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-20 opacity-25"
      >
        <path
          d="M0 90 Q180 40 360 80 T720 75 T1080 85 T1440 65 L1440 120 L0 120 Z"
          fill="#04111E"
        />
      </svg>

      {/* Rising Bubbles */}
      {BUBBLES.map((b, idx) => (
        <div
          key={idx}
          className="animate-bubble absolute -bottom-8 rounded-full border border-sky-200/40 bg-sky-100/10"
          style={
            {
              left: b.left,
              width: `${b.size}px`,
              height: `${b.size}px`,
              animationDelay: b.delay,
              '--bubble-dur': b.dur,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
