// Themes and drawn icons
var GN = window.GN = window.GN || {};

GN.themes = {
  hub:{bg:"#3a0716",ink:"#fff4e6",acc:"#2ee6d6",acc2:"#ff4f81",hf:"'Bungee'",pat:"repeating-linear-gradient(90deg,rgba(0,0,0,.22) 0 3.5vw,rgba(255,255,255,.03) 3.5vw 7vw)"},
  connect:{bg:"#053b42",ink:"#f5fff9",acc:"#ffd23f",acc2:"#ff6f59",hf:"'Bungee'",pat:"repeating-linear-gradient(90deg,transparent 0 3vw,rgba(0,0,0,.35) 3vw 3.2vw),linear-gradient(transparent 0 1.6em,rgba(0,0,0,.4) 1.6em 2.2em,transparent 2.2em calc(100% - 2.2em),rgba(0,0,0,.4) calc(100% - 2.2em) calc(100% - 1.6em),transparent 0)"},
  grid:{bg:"#12325c",ink:"#f2f6ff",acc:"#ff7f50",acc2:"#7fd1ff",hf:"'Bungee'",pat:"linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px) 0 0/3em 3em,linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px) 0 0/3em 3em"},
  jeop:{bg:"#06156e",ink:"#ffffff",acc:"#ffcc00",acc2:"#7fa8ff",hf:"'Oswald'",pat:"radial-gradient(circle at 50% -20%,rgba(120,160,255,.35),transparent 60%)"},
  nba:{bg:"#8a4a1c",ink:"#fff8f0",acc:"#ff3b30",acc2:"#ffd166",hf:"'Oswald'",pat:"repeating-linear-gradient(90deg,rgba(0,0,0,.08) 0 6vw,rgba(255,255,255,.05) 6vw 12vw),radial-gradient(circle at 50% 50%,transparent 22vh,rgba(255,255,255,.14) 22vh calc(22vh + 4px),transparent calc(22vh + 5px))"},
  horror:{bg:"#120406",ink:"#f3e9e9",acc:"#ff2a2a",acc2:"#a3ff9a",hf:"'Creepster'",pat:"radial-gradient(ellipse at 50% 110%,rgba(255,40,40,.25),transparent 60%),radial-gradient(ellipse at 20% 0,rgba(255,255,255,.06),transparent 40%)"},
  musical:{bg:"#4b0a2c",ink:"#fff1e0",acc:"#ffd166",acc2:"#ff6fa6",hf:"'Limelight'",pat:"repeating-linear-gradient(90deg,rgba(0,0,0,.25) 0 2.5vw,rgba(255,255,255,.04) 2.5vw 5vw),radial-gradient(circle,#ffd16640 10%,transparent 13%) 0 0/2.6em 2.6em"},
  country:{bg:"#3a2213",ink:"#fff3e2",acc:"#ff9f43",acc2:"#ffd9a0",hf:"'Rye'",pat:"linear-gradient(#ff8a3d55,transparent 35%),repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 2.6em)"},
  sims:{bg:"#0b5d3b",ink:"#f0fff4",acc:"#7dff6a",acc2:"#4ad7ff",hf:"'Fredoka'",pat:"radial-gradient(circle at 80% 20%,rgba(125,255,106,.25),transparent 40%)"},
  music:{bg:"#0b2a5b",ink:"#f4f6ff",acc:"#ff4fa3",acc2:"#3fe0ff",hf:"'Bungee'",pat:"repeating-radial-gradient(circle at 50% 120%,rgba(255,255,255,.06) 0 2px,transparent 2px 1.4em)"},
  emoji:{bg:"#ffd60a",ink:"#1b1b1b",acc:"#ff3d7f",acc2:"#3a86ff",hf:"'Fredoka'",pat:"radial-gradient(circle,rgba(0,0,0,.07) 2px,transparent 3px) 0 0/1.6em 1.6em",light:1},
  anime:{bg:"#fff7ea",ink:"#111111",acc:"#e63946",acc2:"#1d3557",hf:"'Bangers'",pat:"radial-gradient(circle,rgba(0,0,0,.12) 1.5px,transparent 2px) 0 0/.9em .9em,repeating-conic-gradient(from 0deg at 50% 50%,rgba(0,0,0,.05) 0 2deg,transparent 2deg 12deg)",light:1},
  roblox:{bg:"#dfe6ee",ink:"#111111",acc:"#e2231a",acc2:"#2b59ff",hf:"'Fredoka'",pat:"linear-gradient(45deg,rgba(0,0,0,.04) 25%,transparent 25% 75%,rgba(0,0,0,.04) 75%) 0 0/4em 4em",light:1},
  act:{bg:"#ff6b2c",ink:"#1a0b02",acc:"#1a0b02",acc2:"#fff",hf:"'Bungee'",pat:"repeating-linear-gradient(45deg,rgba(255,255,255,.08) 0 1em,transparent 1em 2em)",light:1,accInk:"#fff"},
  party:{bg:"#0e7c86",ink:"#fbfffe",acc:"#ffb3c7",acc2:"#ffe066",hf:"'Bungee'",pat:"radial-gradient(circle at 15% 85%,rgba(255,179,199,.25),transparent 30%),radial-gradient(circle at 85% 15%,rgba(255,224,102,.22),transparent 30%)"},
  feud:{bg:"#0d3a8a",ink:"#ffffff",acc:"#f5a623",acc2:"#9cc3ff",hf:"'Oswald'",pat:"conic-gradient(from 0deg at 50% 110%,rgba(255,255,255,.07) 0 10deg,transparent 10deg 20deg,rgba(255,255,255,.07) 20deg 30deg,transparent 30deg 40deg,rgba(255,255,255,.07) 40deg 50deg,transparent 50deg 360deg)"},
  liar:{bg:"#151515",ink:"#f6f6f6",acc:"#c6ff00",acc2:"#ff4fd8",hf:"'Bungee'",pat:"repeating-linear-gradient(-45deg,rgba(198,255,0,.05) 0 2px,transparent 2px 1.5em)"},
  critic:{bg:"#1d1a17",ink:"#f7efe6",acc:"#ff8a00",acc2:"#40bcf4",hf:"'Bungee'",pat:"radial-gradient(circle at 50% 0,rgba(255,138,0,.18),transparent 50%)"},
  karaoke:{bg:"#2d3142",ink:"#ffffff",acc:"#2b59ff",acc2:"#ff4f81",hf:"'Rubik'",pat:"radial-gradient(circle at 50% 50%,rgba(255,255,255,.08),transparent 60%)",accInk:"#fff"},
  grudge:{bg:"#1c1530",ink:"#ffffff",acc:"#ffcf4a",acc2:"#ffffff",hf:"'Bungee'",pat:"linear-gradient(100deg,#5b32c7 0 30%,#1c1530 30% 70%,#0f8a55 70%)"}
};

// Looks: whole-site styles you can switch in Settings. "current" keeps each game's own colors.
GN.looks = {
  prime: { bg: "#1a0d45", ink: "#fff7e8", acc: "#ffc83d", acc2: "#ff3d8b", accInk: "#2a1400", hf: "'Bungee'", bf: "'Rubik'",
    pat: "radial-gradient(ellipse 70% 55% at 50% 115%,#5b1fb3 0%,transparent 70%),radial-gradient(ellipse 35% 80% at 12% -15%,rgba(46,230,255,.16),transparent 60%),radial-gradient(ellipse 35% 80% at 88% -15%,rgba(255,61,139,.16),transparent 60%)" },
  table: { bg: "#14523b", ink: "#fdf6e3", acc: "#f4c430", acc2: "#e2523f", accInk: "#2c2118", hf: "'Caveat Brush'", bf: "'Fredoka'",
    pat: "radial-gradient(ellipse at 50% 40%,#1f6b4f 0%,#14523b 75%),radial-gradient(rgba(0,0,0,.18) 1px,transparent 1px) 0 0/4px 4px" },
  arcade: { bg: "#07021a", ink: "#e8fff5", acc: "#39ff14", acc2: "#ff2bd6", accInk: "#001a00", hf: "'Press Start 2P'", bf: "'VT323'",
    pat: "repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 2px,transparent 2px 4px),radial-gradient(ellipse at 50% 120%,rgba(255,43,214,.35),transparent 60%),linear-gradient(180deg,#07021a,#160640)" },
  comic: { bg: "#fff3c4", ink: "#111111", acc: "#ff2e2e", acc2: "#1e6bff", accInk: "#ffffff", hf: "'Bangers'", bf: "'Comic Neue'", light: true,
    pat: "radial-gradient(rgba(255,46,46,.16) 1.6px,transparent 2px) 0 0/14px 14px,radial-gradient(rgba(30,107,255,.12) 1.6px,transparent 2px) 7px 7px/14px 14px" },
  stream: { bg: "#f4f1ec", ink: "#16141a", acc: "#ff5a36", acc2: "#5a4bff", accInk: "#ffffff", hf: "'Space Grotesk'", bf: "'Inter'", light: true, pat: "none" }
};
GN.applyTheme = function(name){
  const look = GN.looks[GN.look], base = GN.themes[name] || GN.themes.hub, t = look ? Object.assign({}, base, look) : base, r = document.getElementById('app');
  document.documentElement.dataset.look = look ? GN.look : 'current';
  r.style.setProperty('--bf', look ? look.bf + ",'Rubik',system-ui,sans-serif" : "'Rubik',system-ui,sans-serif");
  r.dataset.t = name;
  const s = r.style;
  s.setProperty('--bg', t.bg); s.setProperty('--ink', t.ink); s.setProperty('--acc', t.acc); s.setProperty('--acc2', t.acc2);
  s.setProperty('--hf', t.hf + ",'Bungee',system-ui,sans-serif"); s.setProperty('--pat', t.pat || 'none'); s.setProperty('--accInk', t.accInk || '#111');
  s.setProperty('--panel', t.light ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.08)');
  s.setProperty('--line', t.light ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.18)');
  s.setProperty('--mut', t.light ? 'rgba(0,0,0,.65)' : 'rgba(255,255,255,.72)');
  r.style.color = t.ink;
  document.body.style.background = t.bg;
};

// Drawn icons, 64x64, stroke = currentColor
GN.icons = (function(){
  const S = (b, fill) => '<svg class="ico" viewBox="0 0 64 64" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + b + '</svg>';
  return {
    crown: S('<path d="M8 46 L12 18 L24 32 L32 12 L40 32 L52 18 L56 46 Z" fill="currentColor" stroke="none"/><rect x="8" y="48" width="48" height="6" rx="2" fill="currentColor" stroke="none"/>'),
    popcorn: S('<path d="M16 26 L20 58 H44 L48 26 Z" fill="currentColor" stroke="none"/><circle cx="20" cy="20" r="7" fill="currentColor" stroke="none"/><circle cx="32" cy="14" r="8" fill="currentColor" stroke="none"/><circle cx="44" cy="20" r="7" fill="currentColor" stroke="none"/><path d="M27 30 L28 56 M37 30 L36 56" stroke="#fff"/>'),
    hat: S('<path d="M4 40 C10 50 54 50 60 40 C56 44 48 44 46 40 L42 18 C40 12 34 16 32 18 C30 16 24 12 22 18 L18 40 C16 44 8 44 4 40 Z" fill="currentColor" stroke="none"/>'),
    ball: S('<circle cx="32" cy="32" r="24" fill="currentColor" stroke="none"/><path d="M8 32 H56 M32 8 V56 M14 15 C24 24 24 40 14 49 M50 15 C40 24 40 40 50 49" stroke="#fff" stroke-width="3"/>'),
    mic: S('<rect x="22" y="6" width="20" height="32" rx="10" fill="currentColor" stroke="none"/><path d="M14 30 C14 52 50 52 50 30 M32 48 V58 M22 58 H42"/>'),
    reel: S('<circle cx="32" cy="32" r="24"/><circle cx="32" cy="18" r="5" fill="currentColor"/><circle cx="32" cy="46" r="5" fill="currentColor"/><circle cx="18" cy="32" r="5" fill="currentColor"/><circle cx="46" cy="32" r="5" fill="currentColor"/>'),
    grid: S('<rect x="8" y="8" width="21" height="21" rx="3"/><rect x="35" y="8" width="21" height="21" rx="3" fill="currentColor"/><rect x="8" y="35" width="21" height="21" rx="3" fill="currentColor"/><rect x="35" y="35" width="21" height="21" rx="3"/>'),
    odd: S('<circle cx="14" cy="32" r="8" fill="currentColor"/><circle cx="32" cy="32" r="8" fill="currentColor"/><rect x="42" y="24" width="16" height="16" rx="2"/>'),
    squad: S('<circle cx="20" cy="22" r="8"/><circle cx="44" cy="22" r="8"/><path d="M6 54 C6 40 34 40 34 54 M30 54 C30 40 58 40 58 54"/>'),
    plus: S('<circle cx="24" cy="32" r="16"/><circle cx="40" cy="32" r="16"/>'),
    blend: S('<path d="M16 10 H48 L42 44 H22 Z"/><rect x="18" y="44" width="28" height="12" rx="3" fill="currentColor"/><path d="M26 22 L38 32"/>'),
    board: S('<rect x="6" y="10" width="52" height="40" rx="4"/><path d="M6 23 H58 M6 36 H58 M23 10 V50 M41 10 V50"/><path d="M26 58 H38"/>'),
    skull: S('<path d="M14 30 C14 12 50 12 50 30 V40 H42 V52 H22 V40 H14 Z" fill="currentColor" stroke="none"/><circle cx="24" cy="30" r="5" fill="#000" stroke="none"/><circle cx="40" cy="30" r="5" fill="#000" stroke="none"/>'),
    mask: S('<path d="M8 12 H34 V30 C34 44 8 44 8 30 Z"/><path d="M30 24 H56 V40 C56 54 30 54 30 40" fill="currentColor"/><path d="M14 24 H18 M24 24 H28 M15 34 C18 31 24 31 27 34"/>'),
    plumbob: S('<path d="M32 4 L46 26 L32 60 L18 26 Z" fill="currentColor" stroke="none"/><path d="M18 26 H46 M32 4 V60" stroke="#fff" stroke-width="2" opacity=".6"/>'),
    note: S('<path d="M24 46 V12 L52 6 V40" /><circle cx="18" cy="46" r="7" fill="currentColor"/><circle cx="46" cy="40" r="7" fill="currentColor"/>'),
    face: S('<circle cx="32" cy="32" r="25"/><circle cx="23" cy="26" r="3" fill="currentColor"/><circle cx="41" cy="26" r="3" fill="currentColor"/><path d="M20 38 C26 48 38 48 44 38"/>'),
    star: S('<path d="M32 4 L38 24 L60 24 L42 36 L49 58 L32 45 L15 58 L22 36 L4 24 L26 24 Z" fill="currentColor" stroke="none"/>'),
    cube: S('<path d="M32 6 L56 18 V46 L32 58 L8 46 V18 Z"/><path d="M8 18 L32 30 L56 18 M32 30 V58"/>'),
    card: S('<rect x="12" y="6" width="40" height="52" rx="5"/><path d="M22 20 H42 M22 30 H42 M22 40 H34"/>'),
    act: S('<circle cx="32" cy="12" r="6" fill="currentColor"/><path d="M32 18 V38 M32 24 L16 14 M32 24 L50 30 M32 38 L20 56 M32 38 L44 56"/>'),
    nose: S('<circle cx="22" cy="30" r="16"/><path d="M36 30 H60"/><circle cx="16" cy="26" r="2" fill="currentColor"/>'),
    three: S('<rect x="4" y="14" width="16" height="36" rx="3"/><rect x="24" y="14" width="16" height="36" rx="3" fill="currentColor"/><rect x="44" y="14" width="16" height="36" rx="3"/>'),
    podium: S('<rect x="6" y="30" width="16" height="26" fill="currentColor"/><rect x="24" y="16" width="16" height="40"/><rect x="42" y="36" width="16" height="20" fill="currentColor"/>'),
    eye: S('<path d="M4 32 C16 12 48 12 60 32 C48 52 16 52 4 32 Z"/><circle cx="32" cy="32" r="8" fill="currentColor"/>'),
  speed: S('<path d="M36 4 L14 36 H30 L26 60 L50 26 H34 Z" fill="currentColor"/>'),
  picture: S('<rect x="6" y="10" width="52" height="44" rx="6"/><path d="M6 44 L22 28 L34 40 L42 32 L58 46"/><circle cx="44" cy="22" r="5" fill="currentColor"/><path d="M24 10 V54 M40 10 V54 M6 26 H58" stroke-dasharray="3 4" opacity=".6"/>'),
    point: S('<path d="M10 32 H40 M40 32 L30 22 M40 32 L30 42"/><circle cx="50" cy="32" r="8" fill="currentColor"/>'),
    scale: S('<path d="M32 8 V56 M18 56 H46 M10 18 H54"/><path d="M10 18 L4 34 H16 Z M54 18 L48 34 H60 Z" fill="currentColor"/>'),
    rank: S('<rect x="8" y="10" width="48" height="10" rx="3" fill="currentColor"/><rect x="8" y="27" width="36" height="10" rx="3"/><rect x="8" y="44" width="24" height="10" rx="3"/>'),
    bracket: S('<path d="M4 10 H18 V26 H4 M4 38 H18 V54 H4 M18 18 H30 V46 H18 M30 32 H44"/><circle cx="52" cy="32" r="7" fill="currentColor"/>'),
    slides: S('<rect x="6" y="8" width="52" height="34" rx="3"/><path d="M32 42 V52 M20 58 L32 52 L44 58"/><path d="M14 34 V26 M24 34 V20 M34 34 V24 M44 34 V16"/>'),
    swords: S('<path d="M10 10 L44 44 M54 10 L20 44"/><path d="M40 50 L50 40 M14 40 L24 50 M44 44 L54 54 M20 44 L10 54"/>'),
    wheel: S('<circle cx="32" cy="32" r="25"/><path d="M32 7 V57 M7 32 H57 M14 14 L50 50 M50 14 L14 50"/><circle cx="32" cy="32" r="5" fill="currentColor"/>'),
    dice: S('<rect x="8" y="8" width="48" height="48" rx="9"/><circle cx="21" cy="21" r="4" fill="currentColor"/><circle cx="32" cy="32" r="4" fill="currentColor"/><circle cx="43" cy="43" r="4" fill="currentColor"/>'),
    gear: S('<circle cx="32" cy="32" r="9"/><path d="M32 6 V14 M32 50 V58 M6 32 H14 M50 32 H58 M13 13 L19 19 M45 45 L51 51 M51 13 L45 19 M19 45 L13 51"/>'),
    phone: S('<rect x="18" y="4" width="28" height="56" rx="5"/><path d="M28 52 H36"/>'),
    tv: S('<rect x="4" y="10" width="56" height="36" rx="4"/><path d="M22 56 H42 M32 46 V56"/>'),
    back: S('<path d="M40 12 L20 32 L40 52"/>'),
    full: S('<path d="M8 22 V8 H22 M42 8 H56 V22 M56 42 V56 H42 M22 56 H8 V42"/>'),
    trophy: S('<path d="M18 8 H46 V24 C46 40 18 40 18 24 Z" fill="currentColor"/><path d="M18 14 H8 C8 26 18 28 18 28 M46 14 H56 C56 26 46 28 46 28 M32 38 V48 M20 56 H44 L40 48 H24 Z"/>'),
    llama: S('<path d="M20 58 V36 C20 30 24 28 28 28 H40 V12 C40 8 44 6 48 8 L50 4 L52 10 C54 12 54 16 52 18 H46 V34 C46 40 44 44 44 44 V58 M28 44 V58" /><circle cx="47" cy="12" r="1.5" fill="currentColor"/>'),
    rocket: S('<path d="M32 4 C44 14 46 32 40 46 H24 C18 32 20 14 32 4 Z" fill="currentColor"/><path d="M24 46 L16 56 V40 M40 46 L48 56 V40 M28 54 L32 62 L36 54"/>'),
    ghost: S('<path d="M14 58 V28 C14 4 50 4 50 28 V58 L44 52 L38 58 L32 52 L26 58 L20 52 Z" fill="currentColor"/><circle cx="25" cy="28" r="4" fill="#fff" stroke="none"/><circle cx="39" cy="28" r="4" fill="#fff" stroke="none"/>'),
    pizza: S('<path d="M8 12 C24 4 40 4 56 12 L32 60 Z" fill="currentColor"/><circle cx="26" cy="20" r="4" fill="#fff" stroke="none"/><circle cx="38" cy="26" r="4" fill="#fff" stroke="none"/><circle cx="31" cy="38" r="4" fill="#fff" stroke="none"/>'),
    toaster: S('<rect x="8" y="22" width="48" height="32" rx="8" fill="currentColor"/><path d="M20 22 V10 H30 V22 M34 22 V10 H44 V22"/>'),
    cat: S('<path d="M12 56 V20 L20 8 L26 20 H38 L44 8 L52 20 V56 Z" fill="currentColor"/><circle cx="24" cy="32" r="3" fill="#fff" stroke="none"/><circle cx="40" cy="32" r="3" fill="#fff" stroke="none"/>'),
    money: S('<rect x="4" y="16" width="56" height="32" rx="4" fill="currentColor"/><circle cx="32" cy="32" r="8" stroke="#fff"/>')
  };
})();
