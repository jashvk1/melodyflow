const fs = require('fs');
const path = require('path');

const dir = '/Users/jash/.gemini/antigravity-ide/scratch/MelodyFlow/assets/images';

const assets = {
  'pop.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="100%" height="100%">
    <defs>
      <linearGradient id="popGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0b0817"/>
        <stop offset="40%" stop-color="#3b0764"/>
        <stop offset="80%" stop-color="#ec005d"/>
        <stop offset="100%" stop-color="#06b6d4"/>
      </linearGradient>
      <radialGradient id="stageGlow" cx="50%" cy="40%" r="50%">
        <stop offset="0%" stop-color="#ec4899" stop-opacity="0.8"/>
        <stop offset="50%" stop-color="#8b5cf6" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="400" fill="url(#popGrad)"/>
    <circle cx="300" cy="180" r="160" fill="url(#stageGlow)"/>
    <!-- Laser beams -->
    <polygon points="120,400 300,100 320,100 180,400" fill="#06b6d4" opacity="0.35"/>
    <polygon points="480,400 300,100 280,100 420,400" fill="#ec4899" opacity="0.4"/>
    <polygon points="50,400 290,140 310,140 90,400" fill="#a855f7" opacity="0.3"/>
    <!-- Performer silhouette -->
    <path d="M290,170 C280,165 285,140 300,140 C315,140 320,165 310,170 C325,185 340,210 325,260 L310,340 L290,340 L275,260 C260,210 275,185 290,170 Z" fill="#0f0914"/>
    <path d="M310,190 L360,150 L370,160 L320,205 Z" fill="#0f0914"/>
    <!-- Crowd hands silhouette -->
    <path d="M0,400 L0,320 Q60,330 100,310 Q150,335 200,305 Q250,340 300,315 Q350,340 400,310 Q450,330 500,305 Q550,330 600,315 L600,400 Z" fill="#09050e"/>
    <circle cx="150" cy="305" r="7" fill="#09050e"/>
    <circle cx="280" cy="295" r="8" fill="#09050e"/>
    <circle cx="420" cy="300" r="7" fill="#09050e"/>
    <circle cx="530" cy="290" r="8" fill="#09050e"/>
  </svg>`,

  'rock.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <defs>
      <linearGradient id="rockGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#140707"/>
        <stop offset="50%" stop-color="#450a0a"/>
        <stop offset="100%" stop-color="#1c1917"/>
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#rockGrad)"/>
    <!-- Spotlight -->
    <circle cx="200" cy="120" r="110" fill="#f97316" opacity="0.25" filter="blur(20px)"/>
    <!-- Guitarist silhouette -->
    <circle cx="190" cy="90" r="22" fill="#0a0505"/>
    <path d="M170,120 L215,120 L230,220 L160,220 Z" fill="#0a0505"/>
    <path d="M140,160 L260,110 L270,120 L150,180 Z" fill="#0a0505"/>
    <polygon points="170,140 210,140 220,190 160,190" fill="#0a0505"/>
  </svg>`,

  'jazz.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <defs>
      <linearGradient id="jazzGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0a0907"/>
        <stop offset="60%" stop-color="#2d1b09"/>
        <stop offset="100%" stop-color="#120c08"/>
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#jazzGrad)"/>
    <!-- Warm amber glow -->
    <circle cx="240" cy="140" r="100" fill="#f59e0b" opacity="0.25"/>
    <!-- Saxophone silhouette stylized -->
    <path d="M220,70 C240,70 250,90 250,110 L250,180 C250,220 200,240 180,210 C165,190 170,160 190,150 L200,160 C185,170 185,190 195,200 C210,215 235,205 235,175 L235,110 C235,95 230,85 215,85 Z" fill="#d97706"/>
  </svg>`,

  'electronic.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <defs>
      <linearGradient id="elecGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#090514"/>
        <stop offset="100%" stop-color="#1f092b"/>
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#elecGrad)"/>
    <!-- Neon Waveform curves -->
    <path d="M0,150 Q50,70 100,150 T200,150 T300,150 T400,150" fill="none" stroke="#ec005d" stroke-width="4" opacity="0.9"/>
    <path d="M0,150 Q60,230 120,150 T240,150 T360,150 T400,150" fill="none" stroke="#a855f7" stroke-width="3" opacity="0.7"/>
    <path d="M0,150 Q40,100 80,150 T160,150 T240,150 T320,150 T400,150" fill="none" stroke="#06b6d4" stroke-width="2" opacity="0.6"/>
  </svg>`,

  'hiphop.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <defs>
      <linearGradient id="hipGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0c0a09"/>
        <stop offset="100%" stop-color="#1c1917"/>
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#hipGrad)"/>
    <!-- Studio Mic -->
    <rect x="185" y="70" width="30" height="70" rx="15" fill="#57534e"/>
    <rect x="190" y="75" width="20" height="30" rx="8" fill="#a8a29e"/>
    <path d="M175,120 C175,155 225,155 225,120" fill="none" stroke="#78716c" stroke-width="4"/>
    <line x1="200" y1="155" x2="200" y2="230" stroke="#78716c" stroke-width="5"/>
    <circle cx="120" cy="200" r="40" fill="#ef4444" opacity="0.15"/>
    <circle cx="280" cy="100" r="50" fill="#3b82f6" opacity="0.12"/>
  </svg>`,

  'classical.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <defs>
      <linearGradient id="classGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#080706"/>
        <stop offset="100%" stop-color="#241a15"/>
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#classGrad)"/>
    <!-- Cello / Violin strings and f-hole stylized -->
    <line x1="170" y1="20" x2="170" y2="280" stroke="#e5e7eb" stroke-width="1.5" opacity="0.6"/>
    <line x1="190" y1="20" x2="190" y2="280" stroke="#d1d5db" stroke-width="2" opacity="0.7"/>
    <line x1="210" y1="20" x2="210" y2="280" stroke="#9ca3af" stroke-width="2.5" opacity="0.7"/>
    <line x1="230" y1="20" x2="230" y2="280" stroke="#6b7280" stroke-width="3" opacity="0.8"/>
    <path d="M260,110 C250,130 250,150 265,165 C255,185 255,200 270,210" fill="none" stroke="#b45309" stroke-width="3"/>
  </svg>`,

  'midnight_rain.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="100%" height="100%">
    <defs>
      <linearGradient id="solitudeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0a0a14"/>
        <stop offset="70%" stop-color="#141829"/>
        <stop offset="100%" stop-color="#0f111a"/>
      </linearGradient>
    </defs>
    <rect width="300" height="300" fill="url(#solitudeGrad)"/>
    <circle cx="150" cy="90" r="30" fill="#f1f5f9" opacity="0.85"/>
    <!-- Fog & mountains -->
    <polygon points="30,230 150,140 270,230" fill="#0b0e17"/>
    <polygon points="100,240 210,160 300,240" fill="#181d2d"/>
    <text x="150" y="270" fill="#94a3b8" font-family="sans-serif" font-size="12" font-weight="700" letter-spacing="4" text-anchor="middle">SOLITUDE</text>
    <text x="150" y="285" fill="#475569" font-family="sans-serif" font-size="8" letter-spacing="2" text-anchor="middle">NOCTURNAL ECHO</text>
  </svg>`,

  'synthetic_beats.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="100%" height="100%">
    <rect width="300" height="300" fill="#0d0914"/>
    <!-- Geometric 3D Polyhedron -->
    <polygon points="150,60 220,110 220,190 150,240 80,190 80,110" fill="none" stroke="#ec005d" stroke-width="2"/>
    <line x1="150" y1="60" x2="150" y2="240" stroke="#ec005d" stroke-width="1.5" opacity="0.6"/>
    <line x1="80" y1="110" x2="220" y2="190" stroke="#06b6d4" stroke-width="1.5" opacity="0.6"/>
    <line x1="80" y1="190" x2="220" y2="110" stroke="#06b6d4" stroke-width="1.5" opacity="0.6"/>
    <circle cx="150" cy="150" r="14" fill="#ec005d"/>
    <text x="150" y="280" fill="#cbd5e1" font-family="sans-serif" font-size="9" letter-spacing="2" text-anchor="middle">SYMMETRY OF LIGHT</text>
  </svg>`,

  'classical_focus.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="100%" height="100%">
    <rect width="300" height="300" fill="#121212"/>
    <!-- Piano keys -->
    <g fill="#f8fafc">
      <rect x="20" y="140" width="22" height="120" rx="2"/>
      <rect x="44" y="140" width="22" height="120" rx="2"/>
      <rect x="68" y="140" width="22" height="120" rx="2"/>
      <rect x="92" y="140" width="22" height="120" rx="2"/>
      <rect x="116" y="140" width="22" height="120" rx="2"/>
      <rect x="140" y="140" width="22" height="120" rx="2"/>
      <rect x="164" y="140" width="22" height="120" rx="2"/>
      <rect x="188" y="140" width="22" height="120" rx="2"/>
      <rect x="212" y="140" width="22" height="120" rx="2"/>
      <rect x="236" y="140" width="22" height="120" rx="2"/>
      <rect x="260" y="140" width="20" height="120" rx="2"/>
    </g>
    <!-- Black keys -->
    <g fill="#0f172a">
      <rect x="36" y="140" width="14" height="75" rx="1"/>
      <rect x="60" y="140" width="14" height="75" rx="1"/>
      <rect x="108" y="140" width="14" height="75" rx="1"/>
      <rect x="132" y="140" width="14" height="75" rx="1"/>
      <rect x="156" y="140" width="14" height="75" rx="1"/>
      <rect x="204" y="140" width="14" height="75" rx="1"/>
      <rect x="228" y="140" width="14" height="75" rx="1"/>
    </g>
  </svg>`,

  'indie_anthems.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="100%" height="100%">
    <defs>
      <linearGradient id="indieGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2a0808"/>
        <stop offset="100%" stop-color="#0f0505"/>
      </linearGradient>
    </defs>
    <rect width="300" height="300" fill="url(#indieGrad)"/>
    <!-- Stage lighting -->
    <circle cx="150" cy="110" r="90" fill="#dc2626" opacity="0.35"/>
    <circle cx="90" cy="130" r="15" fill="#000"/>
    <rect x="75" y="150" width="30" height="90" fill="#000"/>
    <circle cx="210" cy="130" r="15" fill="#000"/>
    <rect x="195" y="150" width="30" height="90" fill="#000"/>
  </svg>`,

  'midnight_drive.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="100%" height="100%">
    <defs>
      <linearGradient id="mdGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#08070d"/>
        <stop offset="60%" stop-color="#280920"/>
        <stop offset="100%" stop-color="#ec005d"/>
      </linearGradient>
    </defs>
    <rect width="300" height="300" fill="url(#mdGrad)"/>
    <!-- Sun / wireframe -->
    <circle cx="150" cy="140" r="50" fill="#fbbf24"/>
    <polygon points="150,70 190,160 110,160" fill="none" stroke="#ec005d" stroke-width="4"/>
    <text x="150" y="240" fill="#fff" font-family="sans-serif" font-size="16" font-weight="800" text-anchor="middle">SYNTHESIS</text>
    <text x="150" y="260" fill="#f472b6" font-family="sans-serif" font-size="10" letter-spacing="2" text-anchor="middle">ECHOES IN THE VOID</text>
  </svg>`,

  'neon_skyline.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <defs>
      <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#080b1a"/>
        <stop offset="50%" stop-color="#19153a"/>
        <stop offset="100%" stop-color="#310c3b"/>
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#skyGrad)"/>
    <!-- Geometric skyline rings -->
    <circle cx="200" cy="150" r="70" fill="none" stroke="#06b6d4" stroke-width="2"/>
    <circle cx="200" cy="150" r="95" fill="none" stroke="#ec005d" stroke-width="1.5" stroke-dasharray="6,4"/>
    <circle cx="200" cy="150" r="120" fill="none" stroke="#8b5cf6" stroke-width="1"/>
    <polygon points="200,90 250,190 150,190" fill="none" stroke="#ec005d" stroke-width="2"/>
  </svg>`
};

for (const [name, content] of Object.entries(assets)) {
  fs.writeFileSync(path.join(dir, name), content.trim());
}
console.log('Successfully generated visual SVG assets!');
