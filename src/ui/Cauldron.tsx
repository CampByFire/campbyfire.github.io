import { useId } from 'preact/hooks';
import { BREW_CAPACITY } from '../game/rules';
import type { QuestIcon } from '../game/words';

export function Cauldron({ color, portions, icon }: { color: string; portions: number; icon?: QuestIcon | null }) {
  const metal = useId();
  const liquid = useId();
  const fraction = portions / BREW_CAPACITY;
  const height = 60 * fraction;
  const angle = fraction * 3 - 2.5;
  return (
    <svg class="cauldron" aria-hidden="true" viewBox="4 4 130 165">
      <defs>
        <linearGradient id={metal} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#1A1612" />
          <stop offset="45%" stop-color="#4A3F33" />
          <stop offset="100%" stop-color="#14110E" />
        </linearGradient>
        <linearGradient id={liquid} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color={color}/>
          <stop offset="100%" stop-color={color} stop-opacity=".55" />
        </linearGradient>
      </defs>

      <path d="M104 44 H119 V33" fill="none" stroke="#964B2E" stroke-width="4.5" />
      <circle cx="119" cy="24" r="10.5" fill="#F4E8CE" stroke="#D4A552" stroke-width="2.5" />
      <line x1="119" y1="24" x2={119 + Math.cos(angle) * 6.5} y2={24 + Math.sin(angle) * 6.5} stroke="#8C2D19" stroke-width="2" stroke-linecap="round" />
      <path d="M26 32 H104 L109 43 C115 70, 111 106, 88 118 H42 C19 106, 15 70, 21 43 Z" fill={`url(#${metal})`} stroke="#0D0B09" stroke-width="1.6" />
      <path d="M21 44 H109 V52 H21 Z" fill="#964B2E" stroke="#3B170B" stroke-width="1" />
      <circle cx="29" cy="48" r="1.5" fill="#F7DF9E" />
      <circle cx="101" cy="48" r="1.5" fill="#F7DF9E" />
      <rect x="22" y="27" width="86" height="7" rx="3" fill="#C89D54" stroke="#4A3210" stroke-width="1.2" />
      <rect x="44" y="42" width="42" height="64" rx="8" fill="#0D0B09" stroke="#D4A552" stroke-width="2.2" />
      <rect class="brew-level" x="46" y={104 - height} width="38" height={height} rx="6" fill={`url(#${liquid})`} opacity="0.92" />
      <g stroke="rgba(255,255,255,0.5)" stroke-width="1">
        <line x1="76" y1="52" x2="83" y2="52" />
        <line x1="78" y1="64" x2="83" y2="64" />
        <line x1="76" y1="76" x2="83" y2="76" />
        <line x1="78" y1="88" x2="83" y2="88" />
      </g>
      <circle cx="65" cy="74" r="15" fill="#161310" stroke="#E5BE6B" stroke-width="2" />
      <g transform="translate(55, 64)">
        {icon && <svg width="20" height="20" viewBox="0 0 64 64"><use href={`#${icon}`} /></svg>}
      </g>
      <path d="M36 117 L25 158 M94 117 L105 158 M65 118 V158" stroke="#964B2E" stroke-width="5.5" stroke-linecap="round" />
      <rect x="17" y="156" width="96" height="6" rx="2" fill="#5E4216" />
      <rect x="53" y="143" width="24" height="13" rx="2" fill="#261F18" stroke="#D4A552" stroke-width="1.2" />
      <path d="M65 120 C56 130, 56 141, 65 144 C74 141, 74 130, 65 120 Z" fill="#FF8F00" class="brew-fire" />
      <path d="M65 127 C60 133, 60 139, 65 141 C70 139, 70 133, 65 127 Z" fill="#FFF59D" class="brew-fire" />
    </svg>
  );
}
