import type { ReactNode } from 'react';
import { ELEMENT_PALETTE } from '../lib/constants';

type Palette = (typeof ELEMENT_PALETTE)[number];

const INK = '#3B2B2B';
const PINK = '#FFB6C1';
const CHEEK = '#FF8FA0';

// ---- 모든 캐릭터가 함께 쓰는 얼굴 ----
const Shadow = ({ rx = 54 }: { rx?: number }) => <ellipse cx="100" cy="189" rx={rx} ry="7" fill="#000" opacity="0.08" />;

function Eyes({ y = 98, dx = 16, dark = false }: { y?: number; dx?: number; dark?: boolean }) {
  return (
    <g>
      {[100 - dx, 100 + dx].map((x) => (
        <g key={x}>
          {dark && <circle cx={x} cy={y} r="8.5" fill="#fff" />}
          <circle cx={x} cy={y} r="6" fill="#2A2230" />
          <circle cx={x + 2} cy={y - 2} r="2" fill="#fff" />
        </g>
      ))}
    </g>
  );
}

const Cheeks = ({ y = 113, dx = 28 }: { y?: number; dx?: number }) => (
  <g fill={CHEEK} opacity="0.85">
    <ellipse cx={100 - dx} cy={y} rx="7" ry="4.5" />
    <ellipse cx={100 + dx} cy={y} rx="7" ry="4.5" />
  </g>
);

const Mouth = ({ y = 120, color = INK }: { y?: number; color?: string }) => (
  <path d={`M94 ${y} q3 4 6 0 q3 4 6 0`} stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" />
);

const outline = (p: Palette) => (p.main === '#FFFFFF' ? { stroke: p.shade, strokeWidth: 2 } : {});

function BodyBase({ p, belly = true }: { p: Palette; belly?: boolean }) {
  return (
    <g>
      <ellipse cx="80" cy="182" rx="12" ry="8" fill={p.shade} />
      <ellipse cx="120" cy="182" rx="12" ry="8" fill={p.shade} />
      <ellipse cx="100" cy="156" rx="38" ry="28" fill={p.main} {...outline(p)} />
      {belly && <ellipse cx="100" cy="163" rx="22" ry="16" fill={p.light} />}
    </g>
  );
}

const Head = ({ p, cy = 98, r = 46 }: { p: Palette; cy?: number; r?: number }) => (
  <circle cx="100" cy={cy} r={r} fill={p.main} {...outline(p)} />
);

const mirror = (node: ReactNode, key: string) => (
  <g key={key} transform="translate(200 0) scale(-1 1)">
    {node}
  </g>
);

// ---- 12지 동물 ----
function Rat({ p }: { p: Palette }) {
  const ear = <g><circle cx="58" cy="62" r="26" fill={p.main} {...outline(p)} /><circle cx="58" cy="62" r="16" fill={PINK} /></g>;
  return (
    <g>
      <path d="M132 170 q34 6 30 -22 q-2 -12 10 -14" stroke={p.shade} strokeWidth="6" fill="none" strokeLinecap="round" />
      <BodyBase p={p} />
      {ear}
      {mirror(ear, 'e')}
      <Head p={p} cy={104} />
      <Eyes y={100} dark={p.dark} />
      <Cheeks y={116} />
      <ellipse cx="100" cy="114" rx="5" ry="4" fill="#FF8FA3" />
      <path d="M66 114 L44 110 M66 121 L44 125 M134 114 L156 110 M134 121 L156 125" stroke={p.dark ? '#C9CCE0' : p.shade} strokeWidth="2" strokeLinecap="round" />
      <Mouth y={122} color={p.dark ? '#E6E7F2' : INK} />
    </g>
  );
}

function Ox({ p }: { p: Palette }) {
  const horn = <path d="M68 66 q-24 -6 -20 -32" stroke="#F2E2C4" strokeWidth="12" fill="none" strokeLinecap="round" />;
  const ear = <g><ellipse cx="50" cy="96" rx="18" ry="10" transform="rotate(-20 50 96)" fill={p.main} {...outline(p)} /><ellipse cx="52" cy="96" rx="10" ry="5" transform="rotate(-20 52 96)" fill={p.light} /></g>;
  return (
    <g>
      <path d="M136 160 q26 0 22 22" stroke={p.shade} strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="158" cy="184" r="6" fill={p.shade} />
      <BodyBase p={p} />
      {horn}
      {mirror(horn, 'h')}
      {ear}
      {mirror(ear, 'e')}
      <Head p={p} />
      <ellipse cx="122" cy="72" rx="14" ry="10" fill={p.shade} opacity="0.7" />
      <ellipse cx="100" cy="122" rx="30" ry="18" fill={p.light} />
      <ellipse cx="90" cy="122" rx="3.5" ry="3" fill={p.shade} />
      <ellipse cx="110" cy="122" rx="3.5" ry="3" fill={p.shade} />
      <Eyes y={94} dark={p.dark} />
      <Cheeks y={106} dx={34} />
    </g>
  );
}

function Tiger({ p }: { p: Palette }) {
  const ear = <g><circle cx="62" cy="60" r="17" fill={p.main} {...outline(p)} /><circle cx="62" cy="60" r="9" fill={p.light} /></g>;
  return (
    <g>
      <path d="M136 162 q30 -2 26 -28" stroke={p.main} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M158 140 l-8 2 M160 150 l-8 0" stroke={p.shade} strokeWidth="4" strokeLinecap="round" />
      <BodyBase p={p} />
      <path d="M66 148 l10 4 M64 160 l10 2 M134 148 l-10 4 M136 160 l-10 2" stroke={p.shade} strokeWidth="4" strokeLinecap="round" />
      {ear}
      {mirror(ear, 'e')}
      <Head p={p} />
      <path d="M100 55 v14 M87 58 l3 11 M113 58 l-3 11" stroke={p.shade} strokeWidth="5" strokeLinecap="round" />
      <path d="M56 94 h12 M58 104 h10 M144 94 h-12 M142 104 h-10" stroke={p.shade} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="100" cy="116" rx="22" ry="15" fill={p.light} />
      <path d="M95 108 h10 l-5 6 z" fill={INK} strokeLinejoin="round" />
      <Eyes y={94} dark={p.dark} />
      <Cheeks y={110} dx={31} />
      <Mouth y={117} />
    </g>
  );
}

function Rabbit({ p }: { p: Palette }) {
  const ear = <g><ellipse cx="82" cy="42" rx="12" ry="34" transform="rotate(-8 82 42)" fill={p.main} {...outline(p)} /><ellipse cx="82" cy="45" rx="6" ry="24" transform="rotate(-8 82 45)" fill={PINK} /></g>;
  return (
    <g>
      <circle cx="140" cy="160" r="11" fill={p.light} />
      <BodyBase p={p} />
      {ear}
      {mirror(ear, 'e')}
      <Head p={p} cy={102} />
      <Eyes y={100} dark={p.dark} />
      <Cheeks y={116} />
      <ellipse cx="100" cy="113" rx="4.5" ry="3.5" fill="#FF8FA3" />
      <Mouth y={119} color={p.dark ? '#E6E7F2' : INK} />
    </g>
  );
}

function Dragon({ p }: { p: Palette }) {
  const horn = <path d="M76 60 L70 26 L86 48 Z" fill="#F5C04A" stroke="#F5C04A" strokeWidth="6" strokeLinejoin="round" />;
  const whisker = <path d="M72 120 q-20 -2 -26 -18" stroke={p.shade} strokeWidth="3" fill="none" strokeLinecap="round" />;
  return (
    <g>
      <path d="M134 166 q32 2 28 -28" stroke={p.main} strokeWidth="12" fill="none" strokeLinecap="round" />
      <path d="M160 132 l6 -10 l4 12 z" fill={p.shade} />
      <BodyBase p={p} />
      <path d="M88 156 h24 M86 164 h28 M88 172 h24" stroke={p.shade} strokeWidth="2" opacity="0.5" />
      {horn}
      {mirror(horn, 'h')}
      <path d="M90 56 L100 40 L110 56 Z" fill={p.shade} />
      <Head p={p} />
      <ellipse cx="100" cy="120" rx="30" ry="18" fill={p.light} />
      <circle cx="90" cy="116" r="3" fill={p.shade} />
      <circle cx="110" cy="116" r="3" fill={p.shade} />
      {whisker}
      {mirror(whisker, 'w')}
      <Eyes y={90} dark={p.dark} />
      <Cheeks y={103} dx={33} />
      <Mouth y={127} />
    </g>
  );
}

function Snake({ p }: { p: Palette }) {
  return (
    <g>
      <path d="M150 166 q18 -6 12 -22" stroke={p.main} strokeWidth="9" fill="none" strokeLinecap="round" />
      <ellipse cx="100" cy="172" rx="54" ry="17" fill={p.shade} />
      <ellipse cx="100" cy="166" rx="52" ry="16" fill={p.main} {...outline(p)} />
      <ellipse cx="100" cy="148" rx="40" ry="15" fill={p.shade} />
      <ellipse cx="100" cy="142" rx="38" ry="14" fill={p.main} {...outline(p)} />
      <g fill={p.light}>
        <circle cx="66" cy="168" r="4" /><circle cx="100" cy="174" r="4" /><circle cx="134" cy="168" r="4" />
        <circle cx="82" cy="144" r="4" /><circle cx="118" cy="144" r="4" />
      </g>
      <Head p={p} cy={94} r={44} />
      <path d="M100 58 l8 8 l-8 8 l-8 -8 z" fill={p.light} />
      <Eyes y={96} dark={p.dark} />
      <Cheeks y={112} />
      <path d="M100 124 v10 M100 134 l-4 5 M100 134 l4 5" stroke="#FF5A6E" strokeWidth="2.5" strokeLinecap="round" />
      <Mouth y={119} color={p.dark ? '#E6E7F2' : INK} />
    </g>
  );
}

function Horse({ p }: { p: Palette }) {
  const ear = <g><path d="M70 72 L62 38 L90 58 Z" fill={p.main} stroke={p.main} strokeWidth="6" strokeLinejoin="round" /><path d="M71 63 L67 47 L82 58 Z" fill={p.light} /></g>;
  return (
    <g>
      <path d="M138 150 q30 4 22 34" stroke={p.shade} strokeWidth="10" fill="none" strokeLinecap="round" />
      <BodyBase p={p} belly={false} />
      {ear}
      {mirror(ear, 'e')}
      <ellipse cx="100" cy="98" rx="40" ry="44" fill={p.main} {...outline(p)} />
      <ellipse cx="100" cy="122" rx="28" ry="19" fill={p.light} />
      <g fill={p.shade}>
        <circle cx="100" cy="54" r="14" /><circle cx="86" cy="62" r="11" /><circle cx="114" cy="62" r="11" /><circle cx="100" cy="70" r="10" />
      </g>
      <ellipse cx="91" cy="120" rx="3" ry="2.5" fill={p.shade} />
      <ellipse cx="109" cy="120" rx="3" ry="2.5" fill={p.shade} />
      <Eyes y={94} dark={p.dark} />
      <Cheeks y={108} dx={30} />
      <Mouth y={130} />
    </g>
  );
}

function Sheep({ p }: { p: Palette }) {
  const shade = p.main === '#FFFFFF' ? '#DED7CB' : p.shade;
  return (
    <g>
      <rect x="70" y="150" width="16" height="34" rx="8" fill="#7A5048" />
      <rect x="114" y="150" width="16" height="34" rx="8" fill="#7A5048" />
      <g fill={shade}>
        <circle cx="58" cy="118" r="30" /><circle cx="142" cy="118" r="30" /><circle cx="100" cy="148" r="34" />
        <circle cx="68" cy="146" r="24" /><circle cx="132" cy="146" r="24" />
      </g>
      <g fill={p.main}>
        <circle cx="62" cy="112" r="28" /><circle cx="138" cy="112" r="28" /><circle cx="100" cy="140" r="32" />
        <circle cx="72" cy="140" r="22" /><circle cx="128" cy="140" r="22" /><circle cx="100" cy="100" r="40" />
      </g>
      <ellipse cx="52" cy="94" rx="18" ry="9" transform="rotate(-25 52 94)" fill="#F6D2BC" />
      <ellipse cx="148" cy="94" rx="18" ry="9" transform="rotate(25 148 94)" fill="#F6D2BC" />
      <ellipse cx="100" cy="106" rx="38" ry="34" fill="#FFEBDD" />
      <g fill={p.main}>
        <circle cx="80" cy="72" r="16" /><circle cx="100" cy="64" r="18" /><circle cx="120" cy="72" r="16" />
      </g>
      <path d="M70 68 q-20 -4 -20 13 q0 12 13 10" stroke="#D9A86C" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M130 68 q20 -4 20 13 q0 12 -13 10" stroke="#D9A86C" strokeWidth="7" fill="none" strokeLinecap="round" />
      <Eyes y={106} dx={14} />
      <Cheeks y={120} dx={25} />
      <Mouth y={120} />
    </g>
  );
}

function Monkey({ p }: { p: Palette }) {
  const ear = <g><circle cx="52" cy="100" r="17" fill={p.main} {...outline(p)} /><circle cx="52" cy="100" r="10" fill={p.light} /></g>;
  return (
    <g>
      <path d="M136 164 q34 4 28 -26 q-4 -14 -16 -6" stroke={p.shade} strokeWidth="7" fill="none" strokeLinecap="round" />
      <BodyBase p={p} />
      {ear}
      {mirror(ear, 'e')}
      <Head p={p} />
      <path d="M92 54 q8 -14 16 0" stroke={p.shade} strokeWidth="5" fill="none" strokeLinecap="round" />
      <g fill={p.dark ? '#F1E3D3' : p.light}>
        <circle cx="86" cy="96" r="18" /><circle cx="114" cy="96" r="18" /><ellipse cx="100" cy="116" rx="28" ry="20" />
      </g>
      <Eyes y={96} />
      <Cheeks y={114} dx={26} />
      <circle cx="96" cy="111" r="1.8" fill={INK} />
      <circle cx="104" cy="111" r="1.8" fill={INK} />
      <Mouth y={121} />
    </g>
  );
}

function Rooster({ p }: { p: Palette }) {
  return (
    <g>
      <path d="M134 150 q30 -30 26 -54" stroke={p.shade} strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M138 158 q36 -16 40 -40" stroke={p.main} strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M136 166 q34 -2 46 -20" stroke={p.shade} strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M88 178 v9 M112 178 v9" stroke="#F5A623" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="100" cy="152" rx="40" ry="32" fill={p.main} {...outline(p)} />
      <ellipse cx="100" cy="160" rx="22" ry="16" fill={p.light} />
      <ellipse cx="66" cy="150" rx="12" ry="18" transform="rotate(20 66 150)" fill={p.shade} />
      <ellipse cx="134" cy="150" rx="12" ry="18" transform="rotate(-20 134 150)" fill={p.shade} />
      <g fill="#E8453C">
        <circle cx="90" cy="58" r="10" /><circle cx="101" cy="53" r="11" /><circle cx="112" cy="59" r="9" />
      </g>
      <Head p={p} cy={98} r={40} />
      <Eyes y={94} dark={p.dark} />
      <Cheeks y={108} dx={26} />
      <path d="M92 105 L108 105 L100 117 Z" fill="#FFB13B" stroke="#FFB13B" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="100" cy="124" rx="5" ry="7" fill="#E8453C" />
    </g>
  );
}

function Dog({ p }: { p: Palette }) {
  const ear = <ellipse cx="60" cy="96" rx="14" ry="27" transform="rotate(18 60 96)" fill={p.shade} />;
  return (
    <g>
      <path d="M136 156 q24 -4 22 -26" stroke={p.main} strokeWidth="10" fill="none" strokeLinecap="round" />
      <BodyBase p={p} />
      <Head p={p} />
      {ear}
      {mirror(ear, 'e')}
      <ellipse cx="116" cy="92" rx="13" ry="12" fill={p.shade} opacity="0.8" />
      <ellipse cx="100" cy="118" rx="24" ry="16" fill={p.light} />
      <ellipse cx="100" cy="110" rx="7" ry="5" fill={INK} />
      <Eyes y={94} dark={p.dark} />
      <Cheeks y={110} dx={30} />
      <Mouth y={118} />
      <ellipse cx="100" cy="127" rx="5" ry="6" fill="#FF8FA3" />
    </g>
  );
}

function Pig({ p, boar }: { p: Palette; boar: boolean }) {
  const ear = <g><path d="M66 64 L60 40 L86 56 Z" fill={p.main} stroke={p.main} strokeWidth="6" strokeLinejoin="round" /><path d="M68 58 L65 46 L78 55 Z" fill={PINK} /></g>;
  const tusk = (
    <g>
      <path d="M86 124 q-6 -8 0 -16" stroke="#CDBFA5" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M86 124 q-6 -8 0 -16" stroke="#FFFDF5" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <path d="M136 156 q14 -6 10 6 q-4 10 8 6" stroke={p.shade} strokeWidth="4" fill="none" strokeLinecap="round" />
      <BodyBase p={p} />
      {ear}
      {mirror(ear, 'e')}
      <Head p={p} />
      {boar && <path d="M88 56 l4 -14 l4 11 l4 -13 l4 11 l4 -12 l4 14 z" fill={p.shade} />}
      {boar && <path d="M70 150 q30 -8 60 0" stroke={p.shade} strokeWidth="4" fill="none" opacity="0.6" />}
      <ellipse cx="100" cy="116" rx="18" ry="13" fill={p.light} />
      <ellipse cx="94" cy="116" rx="3" ry="4" fill={p.shade} />
      <ellipse cx="106" cy="116" rx="3" ry="4" fill={p.shade} />
      {boar && tusk}
      {boar && mirror(tusk, 't')}
      <Eyes y={94} dark={p.dark} />
      <Cheeks y={110} dx={31} />
    </g>
  );
}

const ANIMALS = [Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Sheep, Monkey, Rooster, Dog];

export function Character({
  branch,
  element,
  boar = false,
  size = 160,
  label,
}: {
  branch: number;
  element: number;
  boar?: boolean;
  size?: number;
  label: string;
}) {
  const p = ELEMENT_PALETTE[element];
  const Animal = ANIMALS[branch];
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={label} className="character">
      <Shadow />
      {branch === 11 ? <Pig p={p} boar={boar} /> : <Animal p={p} />}
    </svg>
  );
}
