import type { Task } from '../game/types';

// Образец соответствует сложности задачи, поэтому остаётся узнаваемым и в колбе.
const samples = [
  <g transform="translate(65, 65)">
    <path d="M0 32 C-2 10, 2 -10, 0 -30" stroke="#2E7D32" stroke-width="2.5" fill="none" />
    <path d="M0 16 C-18 12, -24 -2, -14 -10 C-5 -15, -1 4, 0 16 Z" fill="#43A047" stroke="#A5D6A7" stroke-width="0.9" />
    <path d="M0 10 C18 6, 24 -8, 14 -16 C5 -21, 1 -2, 0 10 Z" fill="#2E7D32" stroke="#A5D6A7" stroke-width="0.9" />
    <path d="M0 -8 C-16 -12, -21 -24, -12 -30 C-4 -34, -1 -18, 0 -8 Z" fill="#66BB6A" stroke="#C8E6C9" stroke-width="0.9" />
    <path d="M0 -15 C15 -19, 19 -30, 11 -35 C4 -38, 1 -23, 0 -15 Z" fill="#43A047" stroke="#C8E6C9" stroke-width="0.9" />
    <path d="M0 -30 C-7 -41, 7 -41, 0 -30 Z" fill="#81C784" />
  </g>,
  <g transform="translate(65, 65)">
    <path d="M-10 32 L4 -26 M0 32 L12 -22 M8 30 L18 -14" stroke="#689F38" stroke-width="2" />
    <ellipse cx="4" cy="-24" rx="4" ry="6" fill="#9575CD" />
    <ellipse cx="1" cy="-14" rx="4.5" ry="5.5" fill="#7E57C2" />
    <ellipse cx="12" cy="-20" rx="4" ry="5.5" fill="#B39DDB" />
    <ellipse cx="9" cy="-10" rx="4.5" ry="5.5" fill="#9575CD" />
    <ellipse cx="-2" cy="-4" rx="4" ry="5" fill="#673AB7" />
    <ellipse cx="17" cy="-12" rx="3.8" ry="5" fill="#7E57C2" />
    <rect x="-12" y="12" width="24" height="6" rx="2" fill="#C89D54" stroke="#4A3412" stroke-width="1" />
  </g>,
  <g transform="translate(65, 65)">
    <path d="M-12 32 C-12 16, -10 8, -10 2" stroke="#8D6E63" stroke-width="3" />
    <ellipse cx="-10" cy="-6" rx="11" ry="13" fill="#795548" stroke="#D7CCC8" stroke-width="1" />
    <path d="M-20 -16 L0 -16 L-4 -21 L-16 -21 Z" fill="#4E342E" />
    <circle cx="12" cy="18" r="2.2" fill="#CFD8DC" />
    <circle cx="18" cy="22" r="2.2" fill="#90A4AE" />
    <circle cx="7" cy="24" r="2.2" fill="#ECEFF1" />
    <circle cx="15" cy="12" r="2" fill="#B0BEC5" />
    <circle cx="22" cy="16" r="2" fill="#CFD8DC" />
    <circle cx="10" cy="16" r="1.8" fill="#78909C" />
  </g>,
  <g transform="translate(65, 65)">
    <rect x="-24" y="-22" width="48" height="6" rx="2" fill="#C89D54" />
    <rect x="-3" y="-32" width="6" height="16" fill="#E5C17B" />
    <circle cx="-10" cy="-2" r="9" fill="#E53935" />
    <circle cx="10" cy="0" r="9" fill="#C62828" />
    <circle cx="0" cy="11" r="9" fill="#EF5350" />
    <rect x="-26" y="21" width="52" height="5" rx="2" fill="#8C4A32" />
  </g>
];

export function SampleMark({ level }: { level: Task['level'] }) {
  return <svg class="sample-mark" aria-hidden="true" viewBox="20 20 90 90">{samples[level - 1]}</svg>;
}

export function Apparatus({ level, active, receiver }: { level: Task['level']; active: boolean; receiver?: string }) {
  return active ? (
    <svg class="extractor" aria-hidden="true" viewBox={receiver ? "0 0 218 280" : "0 0 165 280"}>
      <defs>
        <linearGradient id="spCopperPipe" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#4A1F10" />
          <stop offset="45%" stop-color="#C86D44" />
          <stop offset="100%" stop-color="#3B170B" />
        </linearGradient>
        <linearGradient id="spIronCap" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#171512" />
          <stop offset="50%" stop-color="#453E35" />
          <stop offset="100%" stop-color="#12100E" />
        </linearGradient>
        <linearGradient id="spEtherFluid" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#99F6FF" stop-opacity="0.92" />
          <stop offset="45%" stop-color="#22C3D6" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#00687A" stop-opacity="0.96" />
        </linearGradient>
        <linearGradient id="spBrassMetal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F7DF9E" />
          <stop offset="55%" stop-color="#B8893D" />
          <stop offset="100%" stop-color="#5E4216" />
        </linearGradient>
      </defs>
      <g transform="translate(26, 72)" class="gear-cw" opacity="0.55">
        <circle cx="0" cy="0" r="22" fill="none" stroke="#8C6A34" stroke-width="5" stroke-dasharray="6 4" />
        <circle cx="0" cy="0" r="14" fill="#1C1813" stroke="#B88B3E" stroke-width="2" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke="#B88B3E" stroke-width="2" />
        <line x1="0" y1="-14" x2="0" y2="14" stroke="#B88B3E" stroke-width="2" />
      </g>
      <path d="M-4 14 H36 C44 14 44 22 36 22 H26 C18 22 18 30 26 30 H58 V42" fill="none" stroke="url(#spCopperPipe)" stroke-width="7.5" stroke-linecap="round" />
      <rect x="49" y="32" width="18" height="6" rx="2" fill="url(#spBrassMetal)" />
      <g transform="translate(18, 48)">
        <line x1="8" y1="0" x2="18" y2="0" stroke="url(#spCopperPipe)" stroke-width="4" />
        <circle cx="0" cy="0" r="11" fill="#F2E6CE" stroke="url(#spBrassMetal)" stroke-width="2.5" />
        <path d="M-6 4 A7 7 0 1 1 6 4" fill="none" stroke="#5E4216" stroke-width="1" />
        <line x1="0" y1="0" x2="0" y2="-7" stroke="#96281B" stroke-width="1.8" stroke-linecap="round" class="needle-tremble" />
        <circle cx="0" cy="0" r="2" fill="#2B1D0A" />
      </g>
      <rect x="26" y="40" width="76" height="14" rx="4" fill="url(#spIronCap)" stroke="#0D0B09" stroke-width="1.5" />
      <rect x="22" y="52" width="84" height="7" rx="2" fill="url(#spBrassMetal)" />
      <circle cx="33" cy="47" r="1.8" fill="#E5BE6B" />
      <circle cx="64" cy="47" r="1.8" fill="#E5BE6B" />
      <circle cx="95" cy="47" r="1.8" fill="#E5BE6B" />
      <rect x="26" y="59" width="4.5" height="136" fill="url(#spBrassMetal)" />
      <rect x="97.5" y="59" width="4.5" height="136" fill="url(#spBrassMetal)" />
      <rect x="24" y="102" width="80" height="4" rx="1.5" fill="url(#spBrassMetal)" opacity="0.85" />
      <rect x="24" y="152" width="80" height="4" rx="1.5" fill="url(#spBrassMetal)" opacity="0.85" />
      <rect x="30.5" y="59" width="67" height="136" rx="4" fill="rgba(22, 38, 44, 0.5)" stroke="#9AB8C2" stroke-width="1.6" />
      <g class="ether-glow">
        <rect x="32.5" y="84" width="63" height="109" rx="2" fill="url(#spEtherFluid)" />
        <path d="M32.5 84 Q48 79 64 84 T95.5 84 L95.5 90 L32.5 90 Z" fill="#CCF9FF" opacity="0.8" />
      </g>
      <g transform="translate(12 84) scale(.8)">{samples[level - 1]}</g>
      <circle cx="48" cy="176" r="2.5" fill="#E0F7FA" class="bubble-1" />
      <circle cx="76" cy="172" r="2" fill="#E0F7FA" class="bubble-2" />
      <circle cx="62" cy="180" r="3" fill="#B2EBF2" class="bubble-3" />
      <rect x="36" y="64" width="4.5" height="124" rx="2" fill="rgba(255,255,255,0.24)" />
      <rect x="22" y="195" width="84" height="7" rx="2" fill="url(#spBrassMetal)" />
      <rect x="16" y="202" width="96" height="22" rx="4" fill="url(#spIronCap)" stroke="#0D0B09" stroke-width="1.5" />
      <circle cx="64" cy="213" r="6.5" fill="#0C1214" stroke="url(#spBrassMetal)" stroke-width="2" />
      <circle cx="64" cy="213" r="3.5" fill="#5CE1E6" class="ether-glow" />
      <path d="M26 224 L20 264 M102 224 L108 264" stroke="url(#spCopperPipe)" stroke-width="5.5" stroke-linecap="round" />
      <rect x="14" y="262" width="100" height="6" rx="2" fill="#4A3316" />
      <rect x="52" y="250" width="24" height="12" rx="2" fill="#2A231B" stroke="url(#spBrassMetal)" stroke-width="1.2" />
      <path d="M64 226 C55 236, 55 247, 64 250 C73 247, 73 236, 64 226 Z" fill="#FF8F00" class="burner-flame" />
      <path d="M64 233 C59 239, 59 246, 64 248 C69 246, 69 239, 64 233 Z" fill="#FFF59D" class="burner-flame" />
      <path d="M112 213 H168" stroke="url(#spCopperPipe)" stroke-width="10" />
      <rect x="122" y="204" width="22" height="18" rx="3" fill="url(#spBrassMetal)" stroke="#3B260A" stroke-width="1" />
      <g class="valve">
        <rect x="131" y="191" width="4" height="13" fill="#B8893D" />
        <rect x="119" y="188" width="28" height="5" rx="2.5" fill="url(#spBrassMetal)" stroke="#3B260A" stroke-width="0.9" />
      </g>
      {receiver && <g>
        <path d="M163 213h20v9" fill="none" stroke="#bb7445" stroke-width="5" />
        <path d="M175 224h18v10l9 8v14q0 5-5 5h-27q-5 0-5-5v-14l10-8z" fill="#223234" stroke="#d5ad65" stroke-width="2.5" />
        <path d="M168 246q8-3 15 0t16 0v11h-31z" fill={receiver}/>
        <circle class="ether-drop" cx="115" cy="213" r="4" fill="#99f6ff" opacity="0" />
      </g>}
    </svg>
  ) : (
    <svg class="lens" aria-hidden="true" viewBox="0 0 130 130">
      <defs>
        <radialGradient id="spLensGlass" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#3C4C54" stop-opacity="0.72" />
          <stop offset="65%" stop-color="#192024" stop-opacity="0.93" />
          <stop offset="100%" stop-color="#0D1012" stop-opacity="0.98" />
        </radialGradient>
        <linearGradient id="spBrassBezel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F7DF9E" />
          <stop offset="50%" stop-color="#B8893D" />
          <stop offset="100%" stop-color="#5E4216" />
        </linearGradient>
      </defs>
      <rect x="1" y="56" width="13" height="18" rx="3" fill="url(#spBrassBezel)" stroke="#38250A" stroke-width="1.2" />
      <rect x="116" y="56" width="13" height="18" rx="3" fill="url(#spBrassBezel)" stroke="#38250A" stroke-width="1.2" />
      <rect x="56" y="1" width="18" height="13" rx="3" fill="url(#spBrassBezel)" stroke="#38250A" stroke-width="1.2" />
      <rect x="56" y="116" width="18" height="13" rx="3" fill="url(#spBrassBezel)" stroke="#38250A" stroke-width="1.2" />
      <circle cx="65" cy="65" r="54" fill="url(#spBrassBezel)" stroke="#2E1E08" stroke-width="1.8" />
      <circle cx="65" cy="65" r="44" fill="url(#spLensGlass)" stroke="#261907" stroke-width="2.2" />
      <circle cx="65" cy="15.5" r="2.3" fill="#FFF3CC" />
      <circle cx="65" cy="114.5" r="2.3" fill="#FFF3CC" />
      <circle cx="15.5" cy="65" r="2.3" fill="#FFF3CC" />
      <circle cx="114.5" cy="65" r="2.3" fill="#FFF3CC" />
      <circle cx="30" cy="30" r="2" fill="#E8C478" />
      <circle cx="100" cy="30" r="2" fill="#E8C478" />
      <circle cx="30" cy="100" r="2" fill="#E8C478" />
      <circle cx="100" cy="100" r="2" fill="#E8C478" />
      {samples[level - 1]}
      <path d="M33 43 A36 36 0 0 1 78 26" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
