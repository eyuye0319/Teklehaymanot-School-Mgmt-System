// src/components/SchoolScene.tsx
// A drawn school campus for the login page: no photo to download, sharp at any size.
import React from 'react';

function Window({ x, y }: { x: number; y: number; key?: React.Key }) {
  return (
    <g>
      <rect x={x - 1.5} y={y - 1.5} width="19" height="26" rx="2" fill="#fffaf0" />
      <rect x={x} y={y} width="16" height="23" rx="1.5" fill="url(#glass)" />
      <rect x={x + 7.3} y={y} width="1.4" height="23" fill="#fffaf0" opacity="0.9" />
      <rect x={x} y={y + 10.5} width="16" height="1.4" fill="#fffaf0" opacity="0.9" />
      <path d={`M${x + 2} ${y + 9} L${x + 6} ${y + 2}`} stroke="#ffffff" strokeWidth="1.2" opacity="0.55" />
      <rect x={x - 2.5} y={y + 23.5} width="21" height="2.5" rx="1" fill="#d9c8a2" />
    </g>
  );
}

function Tree({ x, base, size, tone = 0 }: { x: number; base: number; size: number; tone?: number }) {
  const dark = ['#1f6b34', '#246f2f', '#1b5e33'][tone];
  const light = ['#3f9a47', '#4aa54a', '#378f4a'][tone];
  return (
    <g>
      <rect x={x - size * 0.07} y={base - size * 0.9} width={size * 0.14} height={size * 0.9} fill="#5a3b22" />
      <circle cx={x} cy={base - size * 1.25} r={size * 0.62} fill={dark} />
      <circle cx={x - size * 0.45} cy={base - size * 0.95} r={size * 0.45} fill={dark} />
      <circle cx={x + size * 0.45} cy={base - size * 0.98} r={size * 0.46} fill={dark} />
      <circle cx={x - size * 0.18} cy={base - size * 1.45} r={size * 0.38} fill={light} />
      <circle cx={x - size * 0.55} cy={base - size * 1.05} r={size * 0.24} fill={light} />
      <circle cx={x + size * 0.32} cy={base - size * 1.12} r={size * 0.22} fill={light} opacity="0.85" />
    </g>
  );
}

function Cypress({ x, base, h }: { x: number; base: number; h: number }) {
  return (
    <g>
      <rect x={x - 2} y={base - 10} width="4" height="10" fill="#5a3b22" />
      <path d={`M${x} ${base - h} C${x + h * 0.2} ${base - h * 0.6}, ${x + h * 0.18} ${base - h * 0.15}, ${x} ${base - 6} C${x - h * 0.18} ${base - h * 0.15}, ${x - h * 0.2} ${base - h * 0.6}, ${x} ${base - h} Z`} fill="#1d5f35" />
      <path d={`M${x - 1} ${base - h + 8} C${x - h * 0.12} ${base - h * 0.55}, ${x - h * 0.1} ${base - h * 0.25}, ${x - 2} ${base - 12}`} stroke="#3a8d4c" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
    </g>
  );
}

export default function SchoolScene() {
  const wingWindows: React.ReactNode[] = [];
  for (let floor = 0; floor < 3; floor++) {
    const y = 138 + floor * 42;
    for (let i = 0; i < 5; i++) {
      wingWindows.push(<Window key={`l${floor}${i}`} x={104 + i * 28} y={y} />);
      wingWindows.push(<Window key={`r${floor}${i}`} x={368 + i * 28} y={y} />);
    }
  }

  return (
    <svg viewBox="0 0 600 362" className="w-full h-auto block" aria-hidden="true">
      <defs>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fde68a" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#fcd34d" stopOpacity="0.12" />
          <stop offset="1" stopColor="#fcd34d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbf0" />
          <stop offset="1" stopColor="#eadcbc" />
        </linearGradient>
        <linearGradient id="wallShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.08" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#bfe3f5" />
          <stop offset="0.55" stopColor="#6fa8c7" />
          <stop offset="1" stopColor="#3f6f8c" />
        </linearGradient>
        <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a4a2f" />
          <stop offset="1" stopColor="#7a3622" />
        </linearGradient>
        <linearGradient id="lawnFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fae45" />
          <stop offset="1" stopColor="#2f7a33" />
        </linearGradient>
        <linearGradient id="path" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe4c8" />
          <stop offset="1" stopColor="#d8c79f" />
        </linearGradient>
      </defs>

      {/* warm light behind the school */}
      <circle cx="300" cy="120" r="190" fill="url(#sun)" />

      {/* birds */}
      <path d="M120 52 q6 -6 12 0 q6 -6 12 0" stroke="#e6f4ea" strokeWidth="1.6" fill="none" opacity="0.7" />
      <path d="M150 34 q4 -4 8 0 q4 -4 8 0" stroke="#e6f4ea" strokeWidth="1.3" fill="none" opacity="0.55" />
      <path d="M455 44 q5 -5 10 0 q5 -5 10 0" stroke="#e6f4ea" strokeWidth="1.4" fill="none" opacity="0.6" />

      {/* hills */}
      <path d="M0 210 C90 170 170 185 250 200 C340 215 430 160 600 185 L600 340 L0 340 Z" fill="#1e6a3c" opacity="0.55" />
      <path d="M0 235 C120 205 220 225 320 228 C420 231 500 205 600 220 L600 340 L0 340 Z" fill="#23773f" opacity="0.8" />

      {/* trees behind the building */}
      <Cypress x={82} base={270} h={120} />
      <Cypress x={520} base={270} h={128} />
      <Tree x={545} base={272} size={44} tone={2} />
      <Tree x={56} base={272} size={40} tone={2} />

      {/* wings */}
      <rect x="92" y="122" width="158" height="150" fill="url(#wall)" />
      <rect x="350" y="122" width="158" height="150" fill="url(#wall)" />
      <rect x="92" y="122" width="158" height="150" fill="url(#wallShade)" />
      <rect x="350" y="122" width="158" height="150" fill="url(#wallShade)" />
      <path d="M84 124 L100 106 L250 106 L250 124 Z" fill="url(#roof)" />
      <path d="M516 124 L500 106 L350 106 L350 124 Z" fill="url(#roof)" />
      <rect x="86" y="122" width="168" height="6" fill="#d9c8a2" />
      <rect x="346" y="122" width="168" height="6" fill="#d9c8a2" />
      <rect x="92" y="172" width="158" height="3" fill="#e0d1ad" />
      <rect x="350" y="172" width="158" height="3" fill="#e0d1ad" />
      <rect x="92" y="214" width="158" height="3" fill="#e0d1ad" />
      <rect x="350" y="214" width="158" height="3" fill="#e0d1ad" />
      {wingWindows}

      {/* central block with pediment, clock and bell tower */}
      <rect x="286" y="28" width="28" height="40" fill="url(#wall)" />
      <path d="M282 30 L300 12 L318 30 Z" fill="url(#roof)" />
      <rect x="293" y="38" width="14" height="20" rx="7" fill="#3f6f8c" />
      <rect x="250" y="92" width="100" height="180" fill="url(#wall)" />
      <path d="M240 96 L300 56 L360 96 Z" fill="#f6eedb" stroke="#d9c8a2" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="300" cy="80" r="11" fill="#fffdf6" stroke="#b08d4a" strokeWidth="2" />
      <path d="M300 80 L300 73 M300 80 L305 83" stroke="#5b4a2a" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="244" y="94" width="112" height="6" fill="#d9c8a2" />
      <Window x={262} y={112} />
      <Window x={292} y={112} />
      <Window x={322} y={112} />
      <Window x={262} y={156} />
      <Window x={292} y={156} />
      <Window x={322} y={156} />

      {/* portico */}
      <rect x="252" y="198" width="96" height="7" fill="#e0d1ad" />
      {[260, 281, 302, 323, 340].slice(0, 4).map((x, i) => (
        <g key={i}>
          <rect x={x + (i > 1 ? 14 : 0)} y="205" width="8" height="62" fill="#fffaf0" />
          <rect x={x + (i > 1 ? 14 : 0) - 2} y="205" width="12" height="4" fill="#e6d8b6" />
        </g>
      ))}
      <path d="M285 267 L285 228 Q300 212 315 228 L315 267 Z" fill="#6b4226" />
      <path d="M300 222 L300 267" stroke="#4d2f1b" strokeWidth="1.5" />
      <rect x="246" y="266" width="108" height="6" fill="#d9c8a2" />
      <rect x="240" y="271" width="120" height="5" fill="#cbb98f" />

      {/* flag of Ethiopia */}
      <rect x="196" y="150" width="3" height="128" fill="#cbd5e1" />
      <circle cx="197.5" cy="149" r="3" fill="#f5c518" />
      <g>
        <path d="M199 154 q16 -5 34 0 v10 q-18 -5 -34 0 Z" fill="#078930" />
        <path d="M199 164 q16 -5 34 0 v10 q-18 -5 -34 0 Z" fill="#fcdd09" />
        <path d="M199 174 q16 -5 34 0 v10 q-18 -5 -34 0 Z" fill="#da121a" />
        <circle cx="216" cy="168" r="5" fill="#0f47af" />
        <circle cx="216" cy="168" r="1.8" fill="#fcdd09" />
      </g>

      {/* front lawn, hedges and the path to the door */}
      <path d="M0 272 C150 262 450 262 600 272 L600 340 L0 340 Z" fill="url(#lawnFront)" />
      <path d="M284 276 L316 276 L372 340 L228 340 Z" fill="url(#path)" />
      {[100, 130, 160, 190, 220, 380, 410, 440, 470, 500].map(x => (
        <ellipse key={x} cx={x} cy="274" rx="17" ry="9" fill="#2f8038" />
      ))}
      {[100, 160, 220, 380, 440, 500].map(x => (
        <circle key={x} cx={x - 4} cy="270" r="1.8" fill="#f5c518" />
      ))}

      {/* front trees */}
      <Tree x={24} base={318} size={58} tone={0} />
      <Tree x={585} base={318} size={62} tone={1} />
      <Tree x={150} base={306} size={24} tone={1} />
      <Tree x={452} base={306} size={26} tone={0} />

      {/* gold ribbon and the dark band for the motto */}
      <path d="M0 300 Q280 326 600 272 L600 288 Q290 344 0 318 Z" fill="#f5c518" />
      <path d="M0 318 Q290 344 600 288 L600 362 L0 362 Z" fill="#0f4d2c" />
    </svg>
  );
}
