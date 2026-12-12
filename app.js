{
// ============ Game Night Hub ============
const D = window.GN, IC = D.icons;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NOP = { id: '?', name: 'Someone', color: '#888', icon: 'star', tag: '', good: [] };
const P = id => ((S && S.players) || []).find(p => p.id === id) || D.players.find(p => p.id === id) || Object.assign({}, NOP, { id });
const clone = o => JSON.parse(JSON.stringify(o));
const app = $('#app');
// only swap the parts of the screen that changed, so animations don't replay and typing isn't interrupted
(function () {
  const desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  const same = (a, b) => a.outerHTML === b.outerHTML;
  function patchKids(oldP, newP, depth) {
    const o = [...oldP.children], n = [...newP.children];
    if (o.length !== n.length || depth > 2) { desc.set.call(oldP, desc.get.call(newP)); return; }
    for (let i = 0; i < n.length; i++) {
      if (same(o[i], n[i])) continue;
      if (o[i].tagName === n[i].tagName && o[i].className === n[i].className && /^(stage|stage top0|stage sdstage|stage pstage|phone|pbody|remote|bar)$/.test(o[i].className) && o[i].attributes.length === n[i].attributes.length) patchKids(o[i], n[i], depth + 1);
      else o[i].replaceWith(n[i]);
    }
  }
  Object.defineProperty(app, 'innerHTML', {
    get() { return desc.get.call(this); },
    set(html) { const t = document.createElement('div'); desc.set.call(t, html); if (!this.children.length) { desc.set.call(this, html); return; } patchKids(this, t, 0); }
  });
})();

// ---------- saved state ----------
const KEY = 'gn-save-v1';
const fresh = () => ({ ts: 0, present: ['D','K','S','H','M'], mode: 'ffa', teams: {D:'A',K:'B',S:'A',H:'B',M:'B'}, teamCount: 2, teamDefs: {}, teamPresets: [], players: null, history: [], parties: [], party: null, lastEnd: {}, lastTurn: {}, zoom: 1, music: true, showHidden: false, diff: 'mix', used: {}, rule: null, feud: {}, songMode: 'title' });
let S = fresh();
// family profiles become editable copies; new players can be added
function ensurePlayers() {
  if (!Array.isArray(S.players) || !S.players.length) S.players = clone(D.players).map((p, i) => Object.assign(p, { jingle: i % D.jingles.length, guest: false, hidden: false }));
  D.players.forEach((p, i) => { if (!S.players.find(x => x.id === p.id)) S.players.push(Object.assign(clone(p), { jingle: i % D.jingles.length })); });
  ['history','parties','teamPresets'].forEach(k => { if (!Array.isArray(S[k])) S[k] = []; });
  ['teamDefs','lastEnd','lastTurn','used','feud'].forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
}
try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j) S = Object.assign(fresh(), j); } catch (e) {}
ensurePlayers();
const visPlayers = () => S.players.filter(p => !p.hidden);
const applyZoom = () => { try { document.documentElement.style.setProperty('--z', S.zoom || 1); } catch (e) {} };
applyZoom();
let db = null, saveT = 0;
// ---------- practice mode ----------
let PRACTICE = false, REAL = null;
const PQ = (n, i) => 'Practice ' + n + ' #' + i;
const PRAC = {
  jeopardy: [{ name: 'Practice Board', cats: ['Category 1','Category 2','Category 3','Category 4','Category 5'].map((n, ci) => ({ n: 'Practice ' + n, c: [1,2,3,4,5].map(r => ['Practice clue for ' + n + ', $' + r * 100, 'Practice answer ' + (ci + 1) + '-' + r]) })) }],
  grids: [{ d: 1, g: [{ n: 'Colors', w: ['Red','Blue','Green','Yellow'] }, { n: 'Numbers', w: ['One','Two','Three','Four'] }, { n: 'Animals', w: ['Dog','Cat','Horse','Cow'] }, { n: 'Fruits', w: ['Apple','Grape','Lemon','Peach'] }] }],
  rank: [{ t: 'Practice: best color', i: ['Red','Blue','Green','Yellow','Purple'] }],
  brackets: [{ t: 'Practice: best color', i: ['Red','Blue','Green','Yellow','Purple','Orange','Pink','Black'] }],
  words: { Practice: Array.from({ length: 30 }, (_, i) => 'Practice word ' + (i + 1)) },
  songs: [['Happy','Pharrell Williams'],['Bohemian Rhapsody','Queen'],['Shake It Off','Taylor Swift'],['Old MacDonald Had a Farm','Kids song']]
};
const J = () => PRACTICE ? PRAC.jeopardy : D.jeopardy;
const GRIDS = () => PRACTICE ? PRAC.grids : D.grids;
const RANKS = () => PRACTICE ? PRAC.rank : D.rank;
const BRACKETS = () => PRACTICE ? PRAC.brackets : D.brackets;
function demoItem(g, n) {
  const a = 'Practice answer ' + n;
  const song = () => { const x = PRAC.songs[n % PRAC.songs.length]; return { t: x[0], ar: x[1], links: playLinks(x[0], x[1]), st: x[0], sa: x[1] }; };
  switch (g.id) {
    case 'connections': return { q: 'What connects these? (practice)', s: [1,2,3,4,5].map(k => 'Practice clue ' + k), a };
    case 'odd': return { q: 'Which one does not belong? (practice)', c: ['Practice A','Practice B','Practice C','Practice D'], a: 'Practice C', n: 'This is where the reason shows up.' };
    case 'more': return { q: 'Which is more? (practice)', c: ['Practice left','Practice right'], a: 'Practice right', n: 'The numbers show up here.' };
    case 'rating': return { q: 'Who gave this rating? (practice)', big: 'Practice Movie  →  7/10', c: ['Klo','Skie'], a: 'Klo' };
    case 'roblox': return { q: 'Real popular Roblox game, or made up? (practice)', big: 'Practice Game Simulator', c: ['Real game','Made up'], a: 'Made up' };
    case 'emoji': return { q: 'Decode the practice emojis', emoji: '🧪🎮✅', tag: 'Practice', a };
    case 'song': { const x = song(); return { q: 'Song', song: true, tag: 'Practice', a: x.t + ' by ' + x.ar, links: x.links, st: x.st, sa: x.sa }; }
    case 'whose': { const x = song(); return { q: 'Whose playlist is this song from? (practice)', song: true, c: ['Dallas','Klo','Skie','Khai\'l'], a: 'Dallas and Skie', multi: ['Dallas','Skie'], ans2: x.t + ' by ' + x.ar, n: 'Practice: pretend it\'s on two playlists.', links: x.links, st: x.st, sa: x.sa }; }
    case 'liar': return { q: 'Write a FAKE answer that sounds real', big: 'Practice fact: a group of practice things is called a ___.', a, n: 'Host reads every fake plus the real one. Fool someone: +1. Find the truth: +2.', timer: 60 };
    case 'numbers': return { q: 'Practice: how many practice things are there?', a: '42', n: 'Everyone says a number. Closest wins!' };
    case 'picreveal': return { q: 'What is it? (practice)', a, pr: true };
    default: return { q: PQ(g.name + ' question', n), big: ['squad','badplot','mashup','beforeafter','neverseen'].includes(g.id) ? 'Practice clue text goes here' : '', a };
  }
}
function startPractice() {
  if (PRACTICE) return;
  REAL = JSON.parse(JSON.stringify(S)); PRACTICE = true;
  S = Object.assign(fresh(), { present: REAL.present.slice(), mode: REAL.mode, teams: Object.assign({}, REAL.teams), teamCount: REAL.teamCount, teamDefs: clone(REAL.teamDefs), players: clone(REAL.players), diff: REAL.diff, songMode: REAL.songMode, music: REAL.music });
  ensurePlayers(); armed = {}; M = null; stopTimer(); G = null; V = 'home';
  toast('Practice mode on. Nothing you do here is saved.');
}
function endPractice() {
  if (!PRACTICE) return;
  PRACTICE = false; S = REAL; REAL = null; armed = {}; M = null; stopTimer(); G = null; V = 'home';
  toast('Back to the real game. Everything is how you left it.');
}
function save() {
  if (PRACTICE || ROLE === 'player') return;
  S.ts = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  clearTimeout(saveT);
  saveT = setTimeout(() => { if (db) db.doc('saves/main').set(JSON.parse(JSON.stringify(S))).catch(() => {}); }, 800);
}

// ---------- sides (who scores) ----------
const TEAMS = ['A','B','C','D'], TCOL = { A: '#ff7a45', B: '#4ad7ff', C: '#a3e635', D: '#f472b6' };
const tdef = t => Object.assign({ name: '', color: TCOL[t] }, S.teamDefs[t] || {});
const teamOf = pid => { const t = S.teams[pid]; return TEAMS.indexOf(t) >= 0 && TEAMS.indexOf(t) < (S.teamCount || 2) ? t : 'A'; };
function liveSides() {
  if (S.mode === 'teams') {
    return TEAMS.slice(0, S.teamCount || 2).map(t => {
      const m = S.present.filter(p => teamOf(p) === t), d = tdef(t);
      return { id: t, name: d.name || (m.length ? m.map(p => P(p).name).join(' + ') : 'Team ' + t), color: d.color, members: m };
    }).filter(s => s.members.length);
  }
  return S.present.map(p => ({ id: p, name: P(p).name, color: P(p).color, members: [p] }));
}
// while a game is running, the sides are locked in for that game
function sides() { return M ? M.sides : (inParty() ? partySides() : liveSides()); }
const sideOf = pid => (sides().find(s => s.members.includes(pid)) || {}).id || null;
const sideById = id => sides().find(s => s.id === id) || { id, name: '', color: '#888', members: [] };
const inParty = () => !!(S.party && S.party.phase);
let armed = {};

// ---------- match: each game is its own match with its own scores ----------
let M = null;
function newMatch(g, end) {
  let sd = inParty() ? partySides() : liveSides();
  if (g.duel && g.duel.length > 1) sd = g.duel.map(p => ({ id: p, name: P(p).name, color: P(p).color, members: [p] }));
  M = { gid: g.id, sides: clone(sd), score: {}, pw: {}, end: end || { type: 'none', n: 0 }, rounds: 0, stats: {}, ts: Date.now(), party: inParty(), lead: null, bump: null, turnMode: !!(HT && HT.turn === 'turns' && TURN_OK(g)), ti: 0, ctrl: null };
  armed = {};
}
const mScore = id => (M && M.score[id]) || 0;
// whose turn: in "take turns" games each question goes to the next player or team
const TURN_OK = g => (g.engine === 'qa' && !['liar','numbers','price'].includes(g.id)) || g.engine === 'missing';
function curSide() { if (!M || !M.turnMode || !M.sides.length) return null; return M.sides[(M.ti || 0) % M.sides.length]; }
const sname = s => s.members.length > 1 ? s.name : P(s.members[0]).name;
function turnBanner(s, sub) { return s ? '<div class="turnbn" style="--c:' + s.color + '">' + sav(s, '2.2em', 'cheer') + '<b>' + esc(sname(s)) + (/s$/i.test(sname(s)) ? "'" : "'s") + ' turn</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>' : ''; }
// points the game hands out by itself (no flash spam)
function awardQuiet(sid, pts) { if (!M || !sid || !pts) return; M.score[sid] = (M.score[sid] || 0) + pts; stat(sid, 'pts', pts); M.bump = sid; setTimeout(() => { if (M) M.bump = null; }, 700); }
const stat = (sid, k, n) => { if (!M) return; const o = M.stats[sid] = M.stats[sid] || {}; o[k] = (o[k] || 0) + (n || 1); };
function leaderOf() { if (!M) return null; const r = M.sides.map(s => [s.id, mScore(s.id)]).sort((a, b) => b[1] - a[1]); return r.length && r[0][1] > 0 && (r.length < 2 || r[0][1] > r[1][1]) ? r[0][0] : null; }
function roundDone(key) { if (!M || !G || M.sd) return; key = key || 1; if (G.st._c === key) return; G.st._c = key; M.rounds++; }
function turnsTotal() { return (M.end.n || 1) * M.sides.length; }
function matchOver() {
  if (!M) return false;
  if (M.end.type === 'rounds') return M.rounds >= M.end.n;
  if (M.end.type === 'turns') return M.rounds >= turnsTotal();
  return false;
}
function roundsLeft() { if (!M) return 99; if (M.end.type === 'rounds') return M.end.n - M.rounds; if (M.end.type === 'turns') return turnsTotal() - M.rounds; return 99; }
function endLabel(e) {
  e = e || (M && M.end) || {};
  if (e.type === 'rounds') return e.n + ' question' + (e.n === 1 ? '' : 's');
  if (e.type === 'target') return 'First to ' + e.n;
  if (e.type === 'turns') return e.n === 1 ? 'Everyone gets a turn' : 'Everyone gets ' + e.n + ' turns';
  if (e.type === 'grudge') return 'First to 3';
  return 'No limit';
}
function progressText() {
  if (!M) return '';
  if (M.sd) return 'SUDDEN DEATH';
  if (M.end.type === 'rounds') return 'Round ' + Math.min(M.end.n, M.rounds + 1) + ' of ' + M.end.n;
  if (M.end.type === 'turns') return 'Turn ' + Math.min(turnsTotal(), M.rounds + 1) + ' of ' + turnsTotal();
  if (M.end.type === 'target') return 'First to ' + M.end.n;
  if (M.end.type === 'grudge') return 'First to 3';
  return 'No limit';
}

// power-ups: fresh each game outside a party; in a party they come from the party's stash
function pw(id) {
  if (M && M.party && S.party) { const inv = S.party.inv[id] = S.party.inv[id] || {}; return inv; }
  if (M) return (M.pw[id] = M.pw[id] || { double: 1, steal: 1, skip: 1 });
  return { double: 0, steal: 0, skip: 0 };
}
const PWK = () => M && M.party ? ['double','steal','skip','shield','freeze'] : ['double','steal','skip'];

function award(sid, pts) {
  if (!sid || !pts || !M) return;
  let to = sid, note = '';
  if (pts > 0 && armed.frozen === sid) { flash('FROZEN!', sideById(sid).name + " can't score on this one"); sfx.buzz(); return; }
  if (pts > 0 && armed.steal && armed.steal !== sid) {
    if (armed.shield === sid) { note = 'SHIELD BLOCKED THE STEAL!'; stat(sid, 'blocks'); armed.steal = null; armed.shield = null; }
    else { to = armed.steal; note = sideById(to).name + ' STOLE IT!'; stat(to, 'steals'); armed.steal = null; }
  }
  if (pts > 0) M.ctrl = to;
  if (pts > 0 && armed.double === to) { pts *= 2; note = (note ? note + ' ' : '') + 'DOUBLE POINTS!'; stat(to, 'doubles'); armed.double = null; }
  const before = leaderOf();
  M.score[to] = (M.score[to] || 0) + pts;
  if (pts > 0) stat(to, 'pts', pts);
  const sd = sideById(to);
  flash((pts > 0 ? '+' : '') + pts + ' ' + (sd ? sd.name : ''), note);
  pts > 0 ? sfx.ding() : sfx.buzz();
  if (pts > 0) { M.bump = to; setTimeout(() => { if (M) M.bump = null; }, 900); }
  const after = leaderOf();
  if (pts > 0 && after && before && after !== before && M.sides.length > 1) setTimeout(() => { if (M && V === 'game' && leaderOf() === after) { announce('NEW LEADER!', sideById(after).name); } }, 1100);
  if (M.end.type === 'target' && pts > 0) {
    if (M.score[to] >= M.end.n) setTimeout(() => { if (M && V === 'game') finishMatch(); }, 1500);
    else if (M.score[to] === M.end.n - 1) setTimeout(() => { if (M && V === 'game') announce('MATCH POINT!', sd.name); }, 1100);
  }
  render();
}
// unused power-ups only last for the current question; give them back when it ends
function refundArmed() {
  const back = [];
  ['double','steal','shield'].forEach(k => { const sid = armed[k]; if (sid) { const w = pw(sid); w[k] = (w[k] || 0) + 1; armed[k] = null; back.push(sideById(sid).name + "'s " + D.powerups[k].name); } });
  armed.frozen = null;
  if (back.length) toast('Not used, so given back: ' + back.join(', '));
}
function usePw(sid, kind) {
  const w = pw(sid), nm = sideById(sid).name;
  if (armed[kind] === sid) { armed[kind] = null; w[kind] = (w[kind] || 0) + 1; if (kind === 'freeze') armed.frozen = null; render(); return; }
  if (!w[kind]) return;
  if (kind === 'skip') { w.skip--; stat(sid, 'skips'); stat(sid, 'used'); toast(nm + ' used a Skip'); if (G && G.eng.next) { stopTimer(); G.eng.next(G); } render(); return; }
  if (armed[kind]) return toast('Someone already has a ' + D.powerups[kind].name + ' going on this question');
  if (kind === 'freeze') return pickFreeze(sid);
  w[kind]--; armed[kind] = sid; stat(sid, 'used'); sfx.whoosh();
  toast(nm + ': ' + D.powerups[kind].desc + '. Tap it again to cancel.');
  render();
}
function pickFreeze(sid) {
  const others = sides().filter(s => s.id !== sid);
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = '<div class="ovb"><h2>Freeze who?</h2><p>They can\'t score on this question.</p><div class="row" style="justify-content:center">' + others.map(s => '<button class="btn" style="border-color:' + s.color + '" data-fz="' + s.id + '">' + esc(s.name) + '</button>').join('') + '</div><button class="btn sm" data-fz="">Cancel</button></div>';
  document.body.appendChild(o);
  o.onclick = ev => { const b = ev.target.closest('[data-fz]'); if (!b) return; o.remove(); const t = b.dataset.fz; if (!t) return;
    pw(sid).freeze--; armed.freeze = sid; armed.frozen = t; stat(sid, 'used'); sfx.buzz(); flash('FROZEN!', sideById(t).name + ' is frozen this question'); render(); };
}

// ---------- sound ----------
let AC = null, FXG = null, NOISE = null;
const SND0 = () => ({ menu: 'r_hep', party: 'r_funk', game: 'r_elevator', sd: 'r_invest', musv: 2, mv: .7, sv: .8, fxv: 2, fx: { ding: 'studio', buzz: 'classic', tick: 'classic', reveal: 'classic', fanfare: 'studio', whoosh: 'classic', star: 'studio' } });
const SND = () => { if (!S.snd || !S.snd.fx) S.snd = Object.assign(SND0(), S.snd || {}); if (S.snd.musv !== 2) Object.assign(S.snd, { menu: 'r_hep', party: 'r_funk', game: 'r_elevator', sd: 'r_invest', musv: 2 }); if (S.snd.fxv !== 2) { S.snd.fx = Object.assign({}, S.snd.fx, { ding: 'studio', fanfare: 'studio', star: 'studio' }); S.snd.fxv = 2; } const D0 = { menu: 'r_hep', party: 'r_funk', game: 'r_elevator', sd: 'r_invest' }; for (const k in D0) if (S.snd[k] && S.snd[k] !== 'off' && !TRACKS[S.snd[k]]) S.snd[k] = D0[k]; delete S.snd.crowdStyle; S.snd.fx = Object.assign(SND0().fx, S.snd.fx); return S.snd; };
const tone = (f, d, type, vol, when, dest) => {
  if (!AC) return; const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol || .15, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g); g.connect(dest || FXG || AC.destination); o.start(t); o.stop(t + d + .02);
};
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
const bell = (f, d, vol, when) => { tone(f, d, 'sine', vol, when); tone(f * 2.76, d * .5, 'sine', vol * .35, when); tone(f * 5.4, d * .25, 'sine', vol * .15, when); };
// three styles for every sound effect; the player picks one per sound in Sound settings
const FX = {
  ding: {
    classic: () => { tone(880, .25, 'triangle', .2); tone(1320, .4, 'triangle', .18, .12); },
    arcade: () => { [988, 1319, 1976].forEach((f, i) => tone(f, .09, 'square', .07, i * .06)); },
    show: () => { bell(1047, .9, .16); bell(1568, 1.1, .12, .14); }
  },
  buzz: {
    classic: () => { tone(110, .5, 'sawtooth', .12); tone(116, .5, 'square', .06); },
    arcade: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, .1, 'square', .07, i * .08)); },
    show: () => { tone(82, .9, 'sawtooth', .16); tone(87, .9, 'sawtooth', .12); tone(165, .9, 'square', .04); }
  },
  tick: {
    classic: () => tone(1200, .05, 'square', .05),
    arcade: () => tone(1800, .03, 'square', .05),
    show: () => { tone(2400, .02, 'triangle', .12); tone(900, .03, 'sine', .08); }
  },
  reveal: {
    classic: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .35, 'triangle', .12, i * .09)),
    arcade: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .08, 'square', .06, i * .05)),
    show: () => { [392, 523, 659, 784].forEach((f, i) => bell(f, .8, .1, i * .07)); }
  },
  fanfare: {
    classic: () => [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => tone(f, .3, 'square', .06, i * .13)),
    arcade: () => [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .1, 'square', .07, i * .07)),
    show: () => { [[392, 494, 587], [440, 554, 659], [523, 659, 784]].forEach((c, i) => c.forEach(f => { tone(f, .5, 'sawtooth', .04, i * .22); tone(f / 2, .5, 'triangle', .06, i * .22); })); bell(1047, 1.4, .12, .66); }
  },
  whoosh: {
    classic: () => { for (let i = 0; i < 8; i++) tone(300 + i * 90, .08, 'sine', .05, i * .03); },
    arcade: () => { for (let i = 0; i < 6; i++) tone(400 + i * 200, .04, 'square', .04, i * .025); },
    show: () => noiseHit(.35, 800, .12, 0, 'bandpass', 2400)
  },
  star: {
    classic: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, .18, 'triangle', .08, i * .05)),
    arcade: () => [1568, 2093, 2637].forEach((f, i) => tone(f, .06, 'square', .05, i * .04)),
    show: () => [1319, 1760, 2637].forEach((f, i) => bell(f, .5, .07, i * .06))
  }
};
const FX_NAMES = { ding: 'Right answer', buzz: 'Wrong / time up', tick: 'Timer and wheel tick', reveal: 'Reveal answer', fanfare: 'Big moment', whoosh: 'Next / swoosh', star: 'Stars' };
const FX_STYLES = { studio: 'TV studio', classic: 'Classic', arcade: 'Arcade', show: 'Game show', rec: 'Old recorded' };
// real recorded sounds (Kenney, CC0) loaded from the sounds folder
const REC = { ding: 'confirmation_002', buzz: 'error_006', tick: 'tick_001', reveal: 'maximize_006', fanfare: 'confirmation_004', whoosh: 'open_002', star: 'glass_002' }, RECBUF = {};
function recLoad() { if (!AC) return; Object.values(REC).concat(Object.values(STUDIO)).forEach(n => { if (RECBUF[n]) return; RECBUF[n] = 'loading'; fetch('sounds/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(buf => RECBUF[n] = buf).catch(() => { RECBUF[n] = null; }); }); }
function recPlay(n, vol) { const b = RECBUF[n]; if (!AC || !b || b === 'loading') return false; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = vol || 1; s.connect(g); g.connect(FXG || AC.destination); s.start(); return true; }
Object.keys(REC).forEach(k => { FX[k].rec = () => { if (!recPlay(REC[k])) FX[k].classic(); }; });
// "TV studio" set: real bells, real instruments (CC0, see CREDITS.md). Buzzer and tick use the game show versions.
const STUDIO = { ding: 'show/ding_bell', reveal: 'show/reveal_arp', fanfare: 'show/fanfare_lick', whoosh: 'show/whoosh_air', star: 'show/win_jingle' };
let studioStarAt = 0;
Object.keys(FX).forEach(k => { FX[k].studio = STUDIO[k] ? () => { if (k === 'star') { const n = Date.now(); if (n - studioStarAt < 4000) return; studioStarAt = n; } if (!recPlay(STUDIO[k], .9)) FX[k].show(); } : () => FX[k].show(); });
// crowd reactions: real recordings. Each situation has a few takes so the same one doesn't repeat back to back.
// All files are saved in sounds/crowd (Freesound ones in sounds/crowd/fs), so they work without internet.
const CROWD = {
  cheer: ['win_q1', 'win_q2', 'win_q3'],          // winner screen after each game
  applause: ['correct_clap1', 'correct_clap2'],   // Party Mode results, when stars are handed out
  podium: ['podium_q1']                           // Party Mode podium
};
const CROWD_VOL = { cheer: .9, podium: .95, applause: .7 };
const CROWDBUF = {}, CROWDLAST = {};
let crowdAt = 0;
const crowdUrl = n => /^https?:/.test(n) ? n : 'sounds/crowd/' + n + '.mp3';
// every recording is level-matched when it loads and starts where the sound starts (no dead air), so a quiet take isn't drowned out by a loud one
function crowdPrep(buf, off) {
  const c = buf.getChannelData(0), w = Math.floor(buf.sampleRate / 20), rms = [];
  for (let i = 0; i + w <= c.length; i += w) { let q = 0; for (let j = i; j < i + w; j += 4) q += c[j] * c[j]; rms.push(Math.sqrt(q / (w / 4))); }
  const peak = Math.max(...rms, 1e-6), from = Math.floor((off || 0) * 20);
  let st = rms.findIndex((v, i) => i >= from && v > peak * .2); if (st < 0) st = from;
  return { buf, start: Math.max(0, st / 20 - .04), gain: Math.min(8, .16 / peak) };
}
const cKey = n => Array.isArray(n) ? n[0] + '@' + n[1] : n;
function crowdLoad() {
  if (!AC) return;
  Object.values(CROWD).flat().forEach(n => {
    const k = cKey(n), url = Array.isArray(n) ? n[0] : n, off = Array.isArray(n) ? n[1] : 0;
    if (CROWDBUF[k]) return; CROWDBUF[k] = 'loading';
    fetch(crowdUrl(url)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(buf => CROWDBUF[k] = crowdPrep(buf, off)).catch(() => { CROWDBUF[k] = null; });
  });
}
function crowd(kind) {
  const s = SND();
  if (!AC || s.crowd === false) return;
  const takes = (CROWD[kind] || []).map(cKey).filter(k => CROWDBUF[k] && CROWDBUF[k] !== 'loading');
  if (!takes.length) { crowdLoad(); return; } // not loaded yet (or offline): stay quiet instead of playing a robot noise
  let pick = takes[rnd(takes.length)];
  if (takes.length > 1 && pick === CROWDLAST[kind]) pick = takes[(takes.indexOf(pick) + 1) % takes.length];
  CROWDLAST[kind] = pick; crowdAt = AC.currentTime;
  const it = CROWDBUF[pick], src = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime;
  src.buffer = it.buf; const v = it.gain * (CROWD_VOL[kind] || .8) * (s.cv == null ? 1 : s.cv); g.gain.value = v;
  // long recordings get faded out so they never drag on
  const maxLen = { applause: 3 }[kind];
  src.connect(g); g.connect(FXG || AC.destination); src.start(t, it.start);
  if (maxLen && it.buf.duration - it.start > maxLen) { g.gain.setValueAtTime(v, t + maxLen - .8); g.gain.linearRampToValueAtTime(.0001, t + maxLen); src.stop(t + maxLen + .05); }
}
const playFx = k => { try { (FX[k][SND().fx[k]] || FX[k].classic)(); } catch (e) {} };
const sfx = {
  ding: () => playFx('ding'), buzz: () => playFx('buzz'), tick: () => playFx('tick'), reveal: () => playFx('reveal'),
  fanfare: () => playFx('fanfare'), whoosh: () => { if (AC) playFx('whoosh'); }, star: () => playFx('star'),
  drum(n) { for (let i = 0; i < (n || 12); i++) { const w = i * .07; noiseHit(.08, 300, .25, w, 'lowpass', 900); tone(90 + rnd(30), .09, 'triangle', .1, w); } },
  boom() { tone(70, .8, 'sine', .3); tone(140, .5, 'triangle', .12); noiseHit(.5, 200, .2, 0, 'lowpass', 400); },
  sad() { [392, 370, 349, 330].forEach((f, i) => tone(f, .4, 'triangle', .1, i * .25)); },
  jingle(k) { const j = D.jingles[k || 0] || D.jingles[0]; j.n.forEach((f, i) => { tone(f, .3, 'square', .07, i * .14); tone(f / 2, .3, 'triangle', .08, i * .14); }); }
};
function noiseHit(dur, hp, vol, when, ftype, freq, dest, at) {
  if (!AC || !NOISE) return;
  const t = at != null ? at : AC.currentTime + (when || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NOISE; f.type = ftype || 'highpass'; f.frequency.value = freq || hp; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || FXG || AC.destination); s.start(t); s.stop(t + dur + .02);
}
function unlockAudio() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const ch = NOISE.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      FXG = AC.createGain(); FXG.connect(AC.destination);
      const comp = AC.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; comp.connect(AC.destination);
      MUS.g = AC.createGain(); MUS.g.gain.value = 0; MUS.g.connect(comp);
    }
    AC.resume(); FXG.gain.value = SND().sv; recLoad(); crowdLoad(); musSync();
  } catch (e) {}
}

// ---------- background music: real little songs made with code (drums, bass, chords, melody) ----------
const MUS = { g: null, h: null, next: 0, step: 0, track: null, preview: null };
// chords are MIDI notes, root first. lead: 32 steps (2 bars) of chord-tone numbers (0-3, +4 = up an octave) or null
const TRACKS = {}; // real songs only (added below). The old made-in-code songs were removed.
// real recorded songs by Kevin MacLeod (incompetech.com), CC BY 4.0, in the music folder
const RMUS = { r_hep: ['Hep Cats', 'hep_cats'], r_monkeys: ['Monkeys Spinning Monkeys', 'monkeys_spinning_monkeys'], r_carefree: ['Carefree', 'carefree'], r_polka: ['Pixel Peeker Polka', 'pixel_peeker_polka_faster'], r_duck: ['Fluffing a Duck', 'fluffing_a_duck'],
  r_funk: ['Funkorama', 'funkorama'], r_disco: ['Disco con Tutti', 'disco_con_tutti'], r_chunk: ['Funky Chunk', 'funky_chunk'],
  r_elevator: ['Local Forecast (elevator)', 'local_forecast_elevator'], r_wall: ['Wallpaper', 'wallpaper'], r_lemon: ['Easy Lemon', 'easy_lemon'], r_bossa: ['Bossa Antigua', 'bossa_antigua'], r_lobby: ['Lobby Time', 'lobby_time'],
  r_invest: ['Investigations (tense)', 'investigations'], r_snitch: ['Sneaky Snitch (sneaky)', 'sneaky_snitch'] };
Object.entries(RMUS).forEach(([k, v]) => TRACKS[k] = { name: v[0], file: v[1], real: true });
// music that fits each game (Sound settings > Music > During games > Match each game)
const CATMUS = { connect: 'r_wall', trivia: 'r_elevator', guess: 'r_lemon', social: 'r_bossa', all: 'r_carefree', phone: 'r_monkeys' };
const GAMEMUS = { speed: 'r_polka', imposter: 'r_snitch', liar: 'r_snitch', twotruths: 'r_snitch', potato: 'r_invest', grudge: 'r_funk', jeop: 'r_hep', price: 'r_polka', feud: 'r_hep' };
const PICKABLE = Object.keys(RMUS);
function musTrack() {
  if (MUS.preview) return MUS.preview;
  if (!S.music || ROLE !== 'tv') return null;
  const s = SND();
  if (V === 'game' && G && ['song','whose','charades','karaoke'].includes(G.g.id)) return null; // songs come from the phone
  if (V === 'sd') return s.sd && TRACKS[s.sd] ? s.sd : 'r_invest';
  if (V === 'win') return 'r_disco';
  if (V === 'party') { const ph = S.party && S.party.phase; return ph === 'podium' || ph === 'awards' || ph === 'recap' ? 'r_disco' : s.party; }
  if (V === 'game') { if (s.game === 'off') return null; if (s.gameAuto !== false && G && G.g) { const t = GAMEMUS[G.g.id] || CATMUS[G.g.cat]; if (t && TRACKS[t]) return t; } return s.game; }
  if (V === 'howto' && inParty()) return s.party;
  return s.menu === 'off' ? null : s.menu;
}
function musSync() {
  if (!AC || !MUS.g) return;
  const tr = musTrack(), t = AC.currentTime, vol = (tr ? (V === 'game' && !MUS.preview ? .45 : 1) : 0) * SND().mv * .55;
  MUS.g.gain.cancelScheduledValues(t); MUS.g.gain.setTargetAtTime(vol, t, .35);
  if (tr === MUS.track) return;
  MUS.track = tr;
  const RT = tr && TRACKS[tr] && TRACKS[tr].real;
  if (!MUS.el) { MUS.el = new Audio(); MUS.el.loop = true; MUS.el.preload = 'auto'; try { AC.createMediaElementSource(MUS.el).connect(MUS.g); } catch (e) {} }
  if (RT) { const f = 'music/' + TRACKS[tr].file + '.mp3'; if (!MUS.el.src.endsWith(f)) { MUS.el.src = f; MUS.el.currentTime = 0; } MUS.el.volume = .8; MUS.el.play().catch(() => {}); if (MUS.h) { clearInterval(MUS.h); MUS.h = null; } return; }
  if (MUS.el && !MUS.el.paused) MUS.el.pause();
  if (tr && !MUS.h) { MUS.next = AC.currentTime + .1; MUS.step = 0; MUS.h = setInterval(musTick, 50); }
  else if (tr) MUS.step = 0;
  if (!tr && MUS.h) setTimeout(() => { if (!MUS.track && MUS.h) { clearInterval(MUS.h); MUS.h = null; } }, 1500);
}
function musVoice(type, f, t, dur, vol, cutoff, q) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  let node = o;
  if (cutoff) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(cutoff, t); fl.Q.value = q || 1; o.connect(fl); node = fl; }
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  node.connect(g); g.connect(MUS.g); o.start(t); o.stop(t + dur + .05);
}
function musTick() {
  if (!AC || !MUS.track || !TRACKS[MUS.track] || TRACKS[MUS.track].real) return;
  const T = TRACKS[MUS.track], sp = 60 / T.bpm / 4;
  while (MUS.next < AC.currentTime + .25) {
    const st = MUS.step % 16, bar = Math.floor(MUS.step / 16) % T.prog.length, ch = T.prog[bar];
    const t = MUS.next + (st % 2 ? T.swing * sp : 0), bv = T.soft ? .6 : 1;
    if (T.kick[st] === 'x') { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.9 * bv, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g); g.connect(MUS.g); o.start(t); o.stop(t + .3); }
    if (T.snare[st] === 'x') { noiseHit(T.soft ? .12 : .16, 0, .32 * bv, 0, 'highpass', T.soft ? 2200 : 1400, MUS.g, t); musVoice('triangle', 190, t, .08, .18 * bv); }
    if (T.hat[st] === 'x' || T.hat[st] === 'o') noiseHit(T.hat[st] === 'o' ? .14 : .035, 0, (T.hat[st] === 'o' ? .1 : .07) * bv, 0, 'highpass', 7500, MUS.g, t);
    const b = T.bass[st]; if (b != null) musVoice('sawtooth', mf(ch[0] - 24 + b), t, sp * 1.8, .32 * bv, T.soft ? 500 : 800, 6);
    if (T.pad && st === 0) ch.forEach(n => { musVoice('sawtooth', mf(n) * 1.004, t, sp * 15, T.pad, 1100); musVoice('sawtooth', mf(n) * .996, t, sp * 15, T.pad, 1100); });
    if (T.keys && (st === 0 || st === 6 || st === 10)) ch.slice(1).forEach(n => { musVoice('sine', mf(n + 12), t, sp * 5, T.keys); musVoice('triangle', mf(n + 24), t, sp * 2, T.keys * .25); });
    if (T.arp && st % 2 === 0) musVoice('square', mf(ch[(st / 2) % 4] + 12), t, sp * 1.2, T.arp, 2500);
    if (T.lead) { const L = T.lead[MUS.step % 32]; if (L != null) { const n = ch[L % 4] + 12 * Math.floor(L / 4); musVoice(T.leadWave || 'square', mf(n), t, sp * 1.7, T.leadVol || .05, 3500); } }
    MUS.next += sp; MUS.step++;
  }
}

// ---------- UI helpers ----------
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
function flash(t, sub) {
  const d = document.createElement('div'); d.className = 'flash';
  d.innerHTML = '<div style="text-align:center">' + esc(t) + (sub ? '<div style="font-size:.45em">' + esc(sub) + '</div>' : '') + '</div>';
  document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
}
// big announcer banner ("ROUND 3!", "NEW LEADER!")
// a newer announcement replaces an older one, so nothing shows up late
let annEl = null, annT = 0;
function announce(t, sub) {
  if (ROLE !== 'tv') return;
  if (annEl) annEl.remove(); clearTimeout(annT);
  const d = annEl = document.createElement('div'); d.className = 'announce';
  d.innerHTML = '<div><b>' + esc(t) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>';
  document.body.appendChild(d); sfx.whoosh(); tone(220, .3, 'sawtooth', .05, .05);
  annT = setTimeout(() => { d.remove(); if (annEl === d) annEl = null; }, 1700);
}
// crowd demo: a pretend run through the 3 moments the crowd plays (winner screen, party results, podium), on top of the real screen. It never touches scores or saves.
let CDT = [], cdEl = null;
function crowdDemo() {
  CDT.forEach(clearTimeout); CDT = []; if (cdEl) cdEl.remove();
  const ids = S.players.slice(0, 3).map(p => p.id), pl = ids.map(P), sc = ids.map(() => 0);
  const d = cdEl = document.createElement('div'); d.className = 'cdemo';
  d.innerHTML = '<div class="cdbox"><div class="cdtop"><b>Crowd demo</b><span>Pretend game · nothing saves</span><button class="btn sm" data-cd="close">Close</button></div>' +
    '<div class="cdq">Sample question goes here</div><div class="cdlab"></div><div class="cdcap"></div>' +
    '<div class="cdsc">' + pl.map((p, i) => '<div class="cdp" style="--c:' + p.color + '">' + av(p, '2.6em') + '<b>' + esc(p.name) + '</b><span id="cds' + i + '">0</span></div>').join('') + '</div>' +
    '<div class="cdend"><button class="btn main" data-cd="again">▶ Watch again</button><button class="btn" data-cd="close">Close</button></div></div>';
  document.body.appendChild(d);
  d.onclick = e => { const b = e.target.closest('[data-cd]'); if (!b) return; if (b.dataset.cd === 'again') crowdDemo(); else { CDT.forEach(clearTimeout); CDT = []; d.remove(); cdEl = null; } };
  const nm = i => pl[i] ? pl[i].name : 'Player ' + (i + 1);
  const step = (t, lab, cap, fn) => CDT.push(setTimeout(() => { if (cdEl !== d) return; d.querySelector('.cdlab').textContent = lab; const c = d.querySelector('.cdcap'); c.textContent = cap; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); fn && fn(); }, t));
  const pts = (i, n) => { sc[i] += n; const e = d.querySelector('#cds' + i); if (e) { e.textContent = sc[i]; e.parentNode.classList.remove('bump'); void e.offsetWidth; e.parentNode.classList.add('bump'); } };
  const c = k => { crowdAt = 0; crowd(k); };
  sfx.whoosh();
  step(1500, 'DURING A GAME', 'No crowd during play. Right answers just ding.', () => { pts(0, 1); sfx.ding(); });
  step(5000, 'WINNER SCREEN', nm(0) + ' wins the game!', () => { sfx.fanfare(); c('cheer'); confetti(120); });
  step(13500, 'PARTY MODE RESULTS', 'Stars get handed out between games', () => { c('applause'); sfx.star(); });
  step(19500, 'PARTY MODE PODIUM', nm(0) + ' wins the whole night!', () => { sfx.drum(28); setTimeout(() => { if (cdEl === d) { c('podium'); confetti(160); } }, 3000); });
  CDT.push(setTimeout(() => { if (cdEl === d) d.classList.add('done'); }, 34000));
}
// confetti burst on a canvas over everything
function confetti(n, colors) {
  if (ROLE !== 'tv' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), cols = colors || ['#ff4f81','#2ee6d6','#ffcf4a','#8a5cff','#19c37d','#ff7a45','#fff'];
  const ps = Array.from({ length: n || 160 }, () => ({ x: c.width * (.2 + Math.random() * .6), y: c.height * .55, vx: (Math.random() - .5) * 16, vy: -8 - Math.random() * 14, r: 5 + Math.random() * 7, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[rnd(cols.length)] }));
  let f = 0;
  const step = () => { x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
    if (++f < 200) requestAnimationFrame(step); else c.remove(); };
  step();
}
// numbers that count up after a render
function countUps() {
  document.querySelectorAll('[data-cu]').forEach(el => {
    const to = +el.dataset.cu, from = +(el.dataset.from || 0); if (el._done) return; el._done = 1;
    const t0 = performance.now(), dur = 900;
    const f = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });
}
// ticks that follow the wheel: one per slice it passes, so they slow down and stop with it (same curve as the CSS spin)
const EASE = (() => { const b = (a, c, u) => 3 * a * u * (1 - u) * (1 - u) + 3 * c * u * u * (1 - u) + u * u * u, T = []; for (let i = 0; i <= 400; i++) { const u = i / 400; T.push([b(.12, .2, u), b(.75, 1, u)]); } return T; })();
function wheelTicks(totalDeg, slices) {
  const seg = 360 / slices, dur = 4200; let last = -99, j = 0;
  for (let d = seg; d < totalDeg; d += seg) {
    const y = d / totalDeg; while (j < EASE.length - 1 && EASE[j][1] < y) j++;
    const t = EASE[j][0] * dur;
    if (t - last < 40) continue; last = t;
    setTimeout(() => sfx.tick(), t);
  }
}
const avbg = p => p.bg === 'grad' && p.color2 ? 'linear-gradient(135deg,' + p.color + ',' + p.color2 + ')' : p.color;
const avInner = p => p.avt === 'photo' && p.photo ? '<img src="' + p.photo + '" alt="">' : p.avt === 'emoji' && p.emoji ? '<span class="emo">' + esc(p.emoji) + '</span>' : (IC[p.icon] || IC.star);
const av = (p, size, cls) => '<div class="av ring-' + (p.ring || 'solid') + (cls ? ' ' + cls : '') + '" style="--c:' + p.color + ';--avbg:' + avbg(p) + (size ? ';width:' + size + ';height:' + size : '') + '">' + avInner(p) + '</div>';
const NFONTS = { def: ['Normal', ''], bungee: ['Bungee', "'Bungee'"], fredoka: ['Fredoka', "'Fredoka'"], bangers: ['Bangers', "'Bangers'"], creep: ['Creepster', "'Creepster'"], lime: ['Limelight', "'Limelight'"], rye: ['Rye', "'Rye'"], oswald: ['Oswald', "'Oswald'"] };
const nf = p => p && p.font && NFONTS[p.font] && NFONTS[p.font][1] ? ' style="font-family:' + NFONTS[p.font][1] + ',sans-serif"' : '';
const pname = id => { const p = P(id); return '<span class="pn"' + nf(p) + '>' + esc(p.name) + '</span>'; };
// a side's picture: the player's avatar, or a stack of avatars for a team
const sav = (s, size, cls) => s.members.length === 1 ? av(P(s.members[0]), size, cls) : '<div class="stack' + (cls ? ' ' + cls : '') + '" style="--c:' + s.color + '">' + s.members.slice(0, 4).map(m => av(P(m), size ? 'calc(' + size + ' * .7)' : '2.2em')).join('') + '</div>';
const icon = n => IC[n] || IC.star;

// ---------- difficulty + item picking ----------
function pickIdx(key, list, useDiff) {
  if (PRACTICE) return rnd(list.length);
  let pool = list.map((x, i) => i);
  if (useDiff && S.diff !== 'mix') { const f = pool.filter(i => (list[i].d || 2) == S.diff); if (f.length) pool = f; }
  const used = S.used[key] || [];
  let open = pool.filter(i => !used.includes(i));
  if (!open.length) { S.used[key] = used.filter(i => !pool.includes(i)); open = pool; toast("You've played every one of these! Starting over."); }
  const i = open[rnd(open.length)];
  (S.used[key] = S.used[key] || []).push(i); save();
  return i;
}
const diffName = d => ({1:'Easy',2:'Medium',3:'Hard'})[d] || '';
const playLinks = (t, a) => { const q = encodeURIComponent(t + ' ' + a); return [
  { l: 'Apple Music', u: 'https://music.apple.com/us/search?term=' + q },
  { l: 'YouTube', u: 'https://www.youtube.com/results?search_query=' + q },
  { l: 'Spotify', u: 'https://open.spotify.com/search/' + q }]; };
const money = n => n >= 1000 ? '$' + n.toLocaleString('en-US') : n < 1 ? Math.round(n * 100) + '¢' : '$' + (Number.isInteger(n) ? n : n.toFixed(2));
const whoNames = o => o.split('').map(c => P(c).name).join(' and ');

// Whose Song: balanced pick so Skie's 1,300 songs don't drown out Khai'l's 46
function pickWhose(g) {
  const L = g.list, used = S.used.whose = S.used.whose || [];
  if (!g._b) { g._b = { shared: [], D: [], K: [], S: [], H: [] }; L.forEach((x, i) => (x[2].length > 1 ? g._b.shared : g._b[x[2]]).push(i)); }
  const r = Math.random(), b = g._b;
  const order = r < .28 ? ['shared'] : [['D','K','S','H'][rnd(4)]];
  for (const k of order.concat(['shared','D','K','S','H'])) {
    const open = b[k].filter(i => !used.includes(i));
    if (open.length) { const i = open[rnd(open.length)]; used.push(i); save(); return i; }
  }
  S.used.whose = []; save(); return rnd(L.length);
}
// ---------- game list ----------
// qa games: norm(item) returns {q, big, s, c, a, n, tag, links, pts, emoji}
const QA = (id, list, norm, opts) => Object.assign({ id, engine: 'qa', list, norm }, opts || {});
const GAMES = [
  // Connect
  QA('connections', D.connections, x => ({ q: 'What connects these movies?', s: x.s, a: x.a }), { name: 'Movie Connections', cat: 'connect', theme: 'connect', icon: 'reel', blurb: 'Movies show up one at a time. Fewer clues, more points.', steps: true }),
  { id: 'grid', engine: 'grid', name: 'Connections Grid', cat: 'connect', theme: 'grid', icon: 'grid', blurb: 'Sort 16 things into 4 secret groups.' },
  QA('odd', D.odd, x => ({ q: 'Which one does not belong?', c: x.c, a: x.a, n: x.n }), { name: 'Odd One Out', cat: 'connect', theme: 'grid', icon: 'odd', blurb: 'Four things. One is not like the others.' }),
  QA('squad', D.squad, x => ({ q: 'Name the movie this squad was in', big: x.q, a: x.a }), { name: 'Original Squad', cat: 'connect', theme: 'connect', icon: 'squad', blurb: 'Here is the cast. Name the movie.' }),
  QA('beforeafter', D.beforeafter, x => ({ q: 'Before & After', big: x.q, a: x.a, n: 'Smash the two titles together on the word they share' }), { name: 'Before & After', cat: 'connect', theme: 'grid', icon: 'plus', blurb: 'Two titles share a word. Smash them together.' }),
  QA('mashup', D.mashup, x => ({ q: 'Name BOTH movies', big: x.q, a: x.a }), { name: 'Movie Mashup', cat: 'connect', theme: 'connect', icon: 'blend', blurb: 'One plot made of two movies. Name both.' }),
  // Trivia
  { id: 'jeop', engine: 'jeop', name: 'Jeopardy', cat: 'trivia', theme: 'jeop', icon: 'board', blurb: '4 boards, including one all about your family.' },
  QA('nba', D.nba, x => ({ q: x.q, a: x.a }), { name: 'NBA Showdown', cat: 'trivia', theme: 'nba', icon: 'ball', blurb: 'Dallas vs Khai\'l. All eras, plus 2K.', duel: ['D','H'] }),
  QA('horror', D.horror, x => ({ q: x.q, a: x.a }), { name: 'Scream Queens', cat: 'trivia', theme: 'horror', icon: 'skull', blurb: 'Horror 1v1: Klo vs Skie.', duel: ['K','S'] }),
  QA('musicals', D.musicals, x => ({ q: x.q, a: x.a }), { name: 'Musicals', cat: 'trivia', theme: 'musical', icon: 'mask', blurb: 'Broadway and Disney Channel musicals.' }),
  QA('country', D.country, x => ({ q: x.q, a: x.a }), { name: 'Country Corner', cat: 'trivia', theme: 'country', icon: 'hat', blurb: 'Skie\'s solo challenge. Everyone else can try to steal.', duel: ['S'] }),
  QA('sims', D.sims, x => ({ q: x.q, a: x.a }), { name: 'Sims Trivia', cat: 'trivia', theme: 'sims', icon: 'plumbob', blurb: 'Sul sul! Everybody plays.' }),
  QA('more', D.more, x => ({ q: x.q, c: x.c, a: x.a, n: x.n }), { name: 'Which Is More?', cat: 'trivia', theme: 'grid', icon: 'scale', blurb: 'Two choices. Pick the bigger, older, or taller one.' }),
  QA('numbers', D.numbers, x => ({ q: x.q, a: x.a, n: 'Everyone says a number. Closest wins!' }), { name: 'Name a Number', cat: 'trivia', theme: 'grid', icon: 'dice', blurb: 'Closest guess wins.' }),
  // Guess
  QA('song', D.songs, x => ({ q: 'Song', song: true, tag: x[2], a: x[0] + ' by ' + x[1], links: playLinks(x[0], x[1]), st: x[0], sa: x[1] }), { name: 'Guess the Song', cat: 'guess', theme: 'music', icon: 'note', blurb: 'The host plays it from their phone. Race to name it.', nodiff: true }),
  QA('whose', D.whoseAll, x => ({ q: 'Whose playlist is this song from?', song: true, c: ['D','K','S','H'].map(c => P(c).name), a: whoNames(x[2]), ans2: x[0] + ' by ' + x[1], n: x[2].length > 1 ? 'Bonus: it\'s on TWO playlists!' : '', links: playLinks(x[0], x[1]), st: x[0], sa: x[1], multi: x[2].split('').map(c => P(c).name) }), { name: 'Whose Song Is It?', cat: 'guess', theme: 'music', icon: 'note', blurb: 'Every song from your real playlists (2,246 of them). Guess whose.', nodiff: true, pick: pickWhose }),
  QA('rating', D.ratings, x => x.q ? ({ q: x.q, big: x.m, c: ['Klo','Skie'], a: x.a, n: x.r }) : ({ q: 'Who gave this rating?', big: x.m + '  →  ' + x.r, c: ['Klo','Skie'], a: x.w === 'K' ? 'Klo' : 'Skie' }), { name: 'Whose Rating Is It?', cat: 'guess', theme: 'critic', icon: 'star', blurb: 'Klo\'s movie list vs Skie\'s ratings. Who said it?', nodiff: true }),
  QA('emoji', D.emoji, x => ({ q: 'Decode the ' + x.t.toLowerCase(), emoji: x.e, tag: x.t, a: x.a }), { name: 'Emoji Decode', cat: 'guess', theme: 'emoji', icon: 'face', blurb: 'Movies, songs, shows, and games in emojis.' }),
  QA('badplot', D.badplot, x => ({ q: 'Name the movie (or show)', big: x.q, a: x.a }), { name: 'Plot Explained Badly', cat: 'guess', theme: 'critic', icon: 'card', blurb: 'The worst possible summary. Name it.' }),
  QA('neverseen', D.neverseen, x => ({ q: 'Never Seen It', big: x.q, a: x.a }), { name: 'Never Seen It', cat: 'guess', theme: 'anime', icon: 'star', blurb: 'Anime and video games for people who know nothing about them.' }),
  QA('roblox', D.roblox, x => ({ q: 'Real popular Roblox game, or did we make it up?', big: x[0], c: ['Real game','Made up'], a: x[1] ? 'Real game' : 'Made up' }), { name: 'Real or Fake Roblox', cat: 'guess', theme: 'roblox', icon: 'cube', blurb: 'Is it a top Roblox game or totally made up?', nodiff: true }),
  { id: 'headsup', engine: 'words', name: 'Heads Up', cat: 'guess', theme: 'act', icon: 'card', blurb: 'Back to the TV. Your team gives clues. 60 seconds.', bank: () => D.headsup },
  { id: 'charades', engine: 'words', name: 'Song Charades', cat: 'guess', theme: 'act', icon: 'act', blurb: 'Act out the song title. No talking!', charades: true, bank: () => ({ Songs: D.charades }) },
  // Bluff & Social
  QA('liar', D.liar, x => ({ q: 'Write a FAKE answer that sounds real', big: x.q, a: x.a, n: 'Host reads every fake plus the real one. Fool someone: +1. Find the truth: +2.', timer: 60 }), { name: 'Big Fat Liar', cat: 'social', theme: 'liar', icon: 'nose', blurb: 'Make up fake answers. Spot the real one.', nodiff: true }),
  { id: 'twotruths', engine: 'prompt', name: 'Two Truths and a Lie', cat: 'social', theme: 'liar', icon: 'three', blurb: 'Tell 2 truths and 1 lie. Can they catch you?', list: D.twotruths, fmt: t => ({ top: 'Topic', big: t, n: 'Hot seat tells three things. Everyone votes on the lie. Fool the room: +2.' }), hot: true },
  { id: 'feud', engine: 'feud', name: 'Family Feud: Our House', cat: 'social', theme: 'feud', icon: 'podium', blurb: 'Everyone answers a survey first. Then guess the family\'s answers.' },
  { id: 'whoknows', engine: 'prompt', name: 'Who Knows Who', cat: 'social', theme: 'party', icon: 'eye', blurb: 'Guess how the person in the hot seat answers.', list: D.whoknows, whoknows: true },
  { id: 'mostlikely', engine: 'prompt', name: 'Most Likely To', cat: 'social', theme: 'party', icon: 'point', blurb: '3, 2, 1, point at someone!', list: D.mostlikely, fmt: t => ({ top: 'Who is...', big: t, n: 'On 3, everybody points. Most votes "wins".' }), count: true },
  { id: 'wyr', engine: 'prompt', name: 'Would You Rather / Hot Takes', cat: 'social', theme: 'party', icon: 'scale', blurb: 'Pick a side and defend it.', list: D.wyr.map(t => ['wyr', t]).concat(D.hottakes.map(t => ['hot', t])), fmt: t => t[0] === 'wyr' ? ({ top: 'Would you rather...', big: t[1].replace(/^Would you rather /, ''), n: 'Everyone picks. The loudest argument gets a point.' }) : ({ top: 'Hot take', big: t[1], n: 'Thumbs up or thumbs down. The lone dissenter has to defend it.' }) },
  { id: 'rank', engine: 'rank', name: 'Rank It', cat: 'social', theme: 'party', icon: 'rank', blurb: 'Everyone ranks 5 things. Closest to the family wins.' },
  { id: 'bracket', engine: 'bracket', name: 'Bracket Battles', cat: 'social', theme: 'party', icon: 'bracket', blurb: '8 picks, head to head, until one is left.' },
  { id: 'karaoke', engine: 'karaoke', name: 'Presentation Karaoke', cat: 'social', theme: 'karaoke', icon: 'slides', blurb: 'Present slides you have never seen. Sell it.' },
  // All-around (fair for everybody)
  QA('price', D.prices, x => ({ q: 'How much does it cost?', big: x.i, a: money(x.a), n: x.n, pre: 'Everyone guess! Closest without going over wins.' }), { name: 'Price Is Right', cat: 'all', theme: 'feud', icon: 'money', blurb: 'Guess the price. Closest without going over.', nodiff: true }),
  QA('picreveal', D.picreveal || [], x => ({ q: 'What is it? (' + x[2] + ')', a: x[1], pic: x[0], pr: true }), { name: 'Picture Reveal', cat: 'all', theme: 'emoji', icon: 'picture', blurb: 'A photo uncovers tile by tile. Name it fast for more points!', nodiff: true, pick: g => prPick(g) }),
  { id: 'speed', engine: 'speed', name: 'Speed Round', cat: 'all', theme: 'party', icon: 'speed', blurb: '60 seconds. Answer as many as you can. Streaks multiply your points!' },
  QA('factcap', D.factcap, x => ({ q: 'Fact or Cap?', big: x[0], c: ['Fact','Cap'], a: x[1] ? 'Fact' : 'Cap', n: x[2], pic: x[3] }), { name: 'Fact or Cap', cat: 'all', theme: 'critic', icon: 'scale', blurb: 'True or made up? Weird facts anyone can guess.', nodiff: true }),
  { id: 'potato', engine: 'potato', name: 'Hot Potato', cat: 'all', theme: 'party', icon: 'dice', blurb: 'Name one, pass it on. Don\'t be holding it when it blows.' },
  { id: 'missing', engine: 'missing', name: 'What\'s Missing?', cat: 'all', theme: 'emoji', icon: 'eye', blurb: 'Memorize the screen. Spot what disappeared.' },
  { id: 'taboo', engine: 'words', taboo: true, name: 'Taboo', cat: 'all', theme: 'act', icon: 'nose', blurb: 'Describe the word without the banned words.', bank: () => ({ Taboo: D.taboo }) },
  QA('riddles', D.riddles, x => ({ q: 'Riddle', big: x[0], a: x[1] }), { name: 'Riddles', cat: 'all', theme: 'anime', icon: 'card', blurb: 'Brain teasers anyone can solve.', nodiff: true }),
  { id: 'scatt', engine: 'scatt', name: 'Scattergories', cat: 'all', theme: 'karaoke', icon: 'board', blurb: 'One letter, six categories, 90 seconds.' },
  // Phone games (everyone on their phones)
  { id: 'quip', engine: 'quip', name: 'Quip Clash', cat: 'phone', theme: 'karaoke', icon: 'mic', blurb: 'Write the funniest answer. Everyone votes.' },
  { id: 'drawg', engine: 'drawg', name: 'Draw & Guess', cat: 'phone', theme: 'emoji', icon: 'slides', blurb: 'Draw on your phone. Fake out the guessers.' },
  { id: 'imposter', engine: 'imposter', name: 'Secret Imposter', cat: 'phone', theme: 'horror', icon: 'eye', blurb: 'Everyone knows the word but one. Find the faker.' },
  { id: 'meter', engine: 'meter', name: 'Family Meter', cat: 'phone', theme: 'party', icon: 'scale', blurb: 'Rate it 1-10. Guess the family average.' },
  { id: 'grudge', engine: 'grudge', name: 'Grudge Match', cat: 'social', theme: 'grudge', icon: 'swords', blurb: 'Skie vs Khai\'l. First to 3. Settle it.', duel: ['S','H'] }
];
const CATS = [
  { id: 'all', name: 'All-Around', icon: 'star', blurb: 'Fair for everybody, great for parties' },
  { id: 'phone', name: 'Phone Games', icon: 'phone', blurb: 'Everyone plays on their own phone' },
  { id: 'connect', name: 'Connections', icon: 'reel', blurb: 'Find what links them' },
  { id: 'trivia', name: 'Trivia', icon: 'board', blurb: 'Jeopardy, NBA, horror, Sims and more' },
  { id: 'guess', name: 'Guessing Games', icon: 'note', blurb: 'Songs, emojis, plots, charades' },
  { id: 'social', name: 'Bluffing & Social', icon: 'nose', blurb: 'Lies, feuds, brackets, grudges' }
];
const gameById = id => GAMES.find(g => g.id === id);

// ---------- views ----------
let V = 'home', VC = null, G = null, ROLE = 'tv', timer = null, HT = null, W = null, SDI = null, EP = null, HALL = 'board';

const SCR = {}; let scrKey = null;
const LOOKS = [['current', 'Current'], ['prime', 'Prime Time'], ['table', 'Tabletop'], ['stream', 'Streamline'], ['arcade', 'Arcade'], ['comic', 'Comic Book']];
function render() {
  if (ROLE !== 'player') D.look = S.look && S.look !== 'current' ? S.look : null;
  if (ROLE === 'player') return renderPlayer();
  const st0 = app.querySelector('.stage, .remote'); if (st0 && scrKey) SCR[scrKey] = st0.scrollTop;
  if (ROLE === 'remote') { renderRemote(); const r = app.querySelector('.remote'); if (r && SCR.remote) r.scrollTop = SCR.remote; scrKey = 'remote'; return; }
  renderInner();
  const key = V + '|' + (VC || '') + '|' + (V === 'hall' ? HALL : '') + '|' + (V === 'party' && S.party ? S.party.phase : '') + '|' + (V === 'game' && G ? G.g.id + ':' + (G.st && G.st.n) : '');
  const st1 = app.querySelector('.stage'); if (st1 && SCR[key] && (key === scrKey || V === 'setup' || V === 'pick' || V === 'hall')) st1.scrollTop = SCR[key];
  scrKey = key;
  if (V !== 'game' && V !== 'sd') stopClip();
  countUps(); musSync();
  pub();
}
function renderInner() {
  if (V === 'game' && G) renderGame();
  else if (V === 'howto' && HT) renderHowto();
  else if (V === 'sd' && M && SDI) renderSD();
  else if (V === 'win' && W) renderWin();
  else if (V === 'pick') renderPick();
  else if (V === 'setup') renderSetup();
  else if (V === 'editp' && EP) renderEditPlayer();
  else if (V === 'hall') renderHall();
  else if (V === 'sound') renderSound();
  else if (V === 'party' && inParty()) renderParty();
  else if (V === 'psetup') renderPartySetup();
  else { V = 'home'; renderHome(); }
}

function topBar(title, back, extra) {
  return (PRACTICE ? '<div class="pracbar"><b>PRACTICE MODE</b><span>Practice questions only. Nothing is saved.</span><button class="btn sm" data-a="endprac">Exit practice</button></div>' : '') + '<div class="top">' + (back ? '<button class="btn sm" data-a="home" aria-label="Back">' + IC.back + '</button>' : '') +
    '<h2>' + esc(title) + '</h2>' + (extra || '') + ruleBanner() +
    '<button class="btn sm' + (S.music ? '' : ' off') + '" data-a="music" title="' + (S.music ? 'Mute music' : 'Turn music on') + '" aria-label="Music">' + IC.note + (S.music ? '' : '<s class="mute"></s>') + '</button>' +
    '<button class="btn sm" data-a="rulette" title="Rulette wheel" aria-label="Rulette">' + IC.wheel + '</button>' +
    '<button class="btn sm" data-a="setup" title="Players and settings" aria-label="Players and settings">' + IC.gear + '</button>' +
    '<button class="btn sm" data-a="full" title="Full screen" aria-label="Full screen">' + IC.full + '</button></div>';
}
const ruleBanner = () => S.rule ? '<span class="rulebn">RULE: ' + esc(S.rule) + ' <button class="btn sm" data-a="clearrule" aria-label="Clear rule" style="min-height:auto;padding:0 .5em">x</button></span>' : '';

// ---------- look-specific home screens. Every look uses the same buttons (data-a), just laid out completely differently ----------
// shrink a look's home screen to fit the TV without scrolling
function fitHome() {
  requestAnimationFrame(() => { const st = document.querySelector('.lstage'), lh = st && st.firstElementChild; if (!lh) return;
    lh.style.zoom = 1; const cs = getComputedStyle(st), avail = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 4;
    const r = Math.min(1, avail / lh.scrollHeight); if (r < 1) lh.style.zoom = Math.max(.55, r).toFixed(3); });
}
window.addEventListener('resize', () => { if (document.querySelector('.lstage')) fitHome(); });
function homeBits() {
  const sd = liveSides(), lb = leaderboard().filter(r => r.games).slice(0, 5), p = S.party;
  return {
    sd, lb, p,
    party: p ? { a: 'presume', t: 'Resume the party', s: 'Game ' + Math.min(p.list.length, p.idx + 1) + ' of ' + p.list.length + ' · ' + partyLeaderText() } : { a: 'psetup', t: 'Party Mode', s: 'A bunch of games in a row. Win games, earn stars, crazy events in between.' },
    cats: CATS.map(c => ({ c, n: GAMES.filter(g => g.cat === c.id).length })),
    btns: [['spin', IC.dice, 'Spin for a game'], ['hall', IC.trophy, 'Hall of Fame'], ['setup', IC.gear, 'Players & teams'], ['rulette', IC.wheel, 'Rulette']].concat(PRACTICE ? [] : [['prac', IC.dice, 'Practice mode']])
  };
}
const hbBtns = (b, cls) => b.btns.map((x, i) => '<button class="btn' + (i === 0 ? ' main' : '') + (cls ? ' ' + cls : '') + '" data-a="' + x[0] + '">' + x[1] + ' ' + x[2] + '</button>').join('');
function homeLook(look) {
  const b = homeBits(), J = joinBox();
  if (look === 'prime') return '<div class="lh lh-prime">' +
    '<div class="pt-logo"><span class="pt-tonight">TONIGHT ON</span><h1>Living Room<br>Live</h1></div>' +
    '<div class="pt-cast">' + b.sd.map((s, i) => '<div class="pt-star" style="--c:' + s.color + ';animation-delay:' + i * .08 + 's">' + sav(s, '3.4em') + '<b>' + esc(s.name) + '</b></div>').join('') + '</div>' +
    '<button class="pt-party" data-a="' + b.party.a + '">' + IC.star + '<b>' + esc(b.party.t) + '</b><span>' + esc(b.party.s) + '</span></button>' +
    '<div class="pt-tiles">' + b.cats.map((x, i) => '<button class="pt-tile" style="animation-delay:' + i * .05 + 's" data-a="cat" data-v="' + x.c.id + '">' + icon(x.c.icon) + '<b>' + esc(x.c.name) + '</b><span>' + x.n + ' games</span></button>').join('') + '</div>' +
    '<div class="pt-foot">' + hbBtns(b) + '</div>' + (J ? '<div class="pt-join">' + J + '</div>' : '') + '</div>';
  if (look === 'table') {
    const n = b.cats.length;
    return '<div class="lh lh-table">' +
      '<div class="tt-head"><h1>Living Room <span>Live</span></h1><div class="tt-tokens">' + b.sd.map(s => '<div class="tt-tok" style="--c:' + s.color + '" title="' + esc(s.name) + '">' + sav(s, '2.6em') + '<small>' + esc(s.name) + '</small></div>').join('') + '</div></div>' +
      '<button class="tt-box" data-a="' + b.party.a + '"><i>' + IC.star + '</i><b>' + esc(b.party.t) + '</b><span>' + esc(b.party.s) + '</span></button>' +
      '<div class="tt-board"><h3>Wins so far</h3>' + (b.lb.length ? b.lb.map((r, i) => '<button data-a="hall"><span>' + (i + 1) + '.</span><b>' + esc(P(r.id).name) + '</b><em>' + '|'.repeat(Math.min(r.wins, 20)) + ' ' + r.wins + '</em></button>').join('') : '<p>No games yet. Go play one!</p>') + '</div>' +
      '<div class="tt-tags">' + hbBtns(b, 'tt-tag') + '</div>' +
      '<div class="tt-hand">' + b.cats.map((x, i) => { const r = (i - (n - 1) / 2) * 6, y = Math.abs(i - (n - 1) / 2) * 10; return '<button class="tt-card" style="--r:' + r + 'deg;--y:' + y + 'px" data-a="cat" data-v="' + x.c.id + '"><i></i>' + icon(x.c.icon) + '<b>' + esc(x.c.name) + '</b><span>' + x.n + ' games</span></button>'; }).join('') + '</div>' +
      (J ? '<div class="tt-note">' + J + '</div>' : '') + '</div>';
  }
  if (look === 'stream') return '<div class="lh lh-stream">' +
    '<div class="sl-hero"><button class="sl-feat" data-a="' + b.party.a + '"><small>TONIGHT\'S PICK</small><b>' + esc(b.party.t) + '</b><span>' + esc(b.party.s) + '</span><em>Start ▶</em></button>' +
    '<div class="sl-side"><h3>Watching tonight</h3><div class="sl-cast">' + b.sd.map(s => '<div style="--c:' + s.color + '">' + sav(s, '2.4em') + '<b>' + esc(s.name) + '</b></div>').join('') + '</div>' + (J ? J : '') + '</div></div>' +
    '<h3 class="sl-h">Browse</h3><div class="sl-row">' + b.cats.map((x, i) => '<button class="sl-card" data-a="cat" data-v="' + x.c.id + '" style="animation-delay:' + i * .04 + 's"><div class="sl-art">' + icon(x.c.icon) + '</div><b>' + esc(x.c.name) + '</b><span>' + x.n + ' games · ' + esc(x.c.blurb) + '</span></button>').join('') + '</div>' +
    (b.lb.length ? '<h3 class="sl-h">Top 5 all-time</h3><div class="sl-top">' + b.lb.map((r, i) => '<button data-a="hall"><i>' + (i + 1) + '</i>' + av(P(r.id), '2.2em') + '<span><b>' + esc(P(r.id).name) + '</b>' + r.wins + ' wins</span></button>').join('') + '</div>' : '') +
    '<div class="sl-chips">' + hbBtns(b) + '</div></div>';
  if (look === 'arcade') return '<div class="lh lh-arcade">' +
    '<div class="ac-title"><h1>LIVING ROOM<br>LIVE</h1><p class="ac-blink">PRESS START</p></div>' +
    '<div class="ac-cols"><div class="ac-menu"><h3>SELECT GAME</h3>' +
    '<button class="ac-item ac-story" data-a="' + b.party.a + '"><i>▶</i>' + esc(b.party.t.toUpperCase()) + '<span>STORY MODE</span></button>' +
    b.cats.map(x => '<button class="ac-item" data-a="cat" data-v="' + x.c.id + '"><i>▶</i>' + esc(x.c.name.toUpperCase()) + '<span>' + x.n + ' GAMES</span></button>').join('') +
    '<button class="ac-item" data-a="spin"><i>▶</i>RANDOM SELECT<span>?</span></button></div>' +
    '<div class="ac-right"><h3>PLAYER SELECT</h3><div class="ac-players">' + b.sd.map((s, i) => '<div class="ac-p" style="--c:' + s.color + '"><small>' + (i + 1) + 'P</small>' + sav(s, '2.6em') + '<b>' + esc(s.name.toUpperCase()) + '</b></div>').join('') + '</div>' +
    '<h3>HIGH SCORES</h3><div class="ac-hs">' + (b.lb.length ? b.lb.map((r, i) => '<button data-a="hall"><span>' + ['1ST','2ND','3RD','4TH','5TH'][i] + '</span><b>' + esc(P(r.id).name.toUpperCase().slice(0, 8)) + '</b><em>' + String(r.wins * 100).padStart(6, '0') + '</em></button>').join('') : '<p>NO SCORES YET</p>') + '</div>' +
    '<div class="ac-btns">' + b.btns.slice(1).map(x => '<button class="btn" data-a="' + x[0] + '">' + esc(x[2].toUpperCase()) + '</button>').join('') + '</div>' + (J ? '<div class="ac-join">' + J + '</div>' : '') + '</div></div>' +
    '<p class="ac-coin">CREDITS 99 · INSERT COIN</p></div>';
  if (look === 'comic') return '<div class="lh lh-comic">' +
    '<div class="cm-panel cm-title"><span class="cm-burst">WOW!</span><h1>Living Room Live!</h1><p class="cm-cap">Issue #1 · The Family Game Night</p></div>' +
    '<button class="cm-panel cm-party" data-a="' + b.party.a + '"><span class="cm-bubble">' + esc(b.party.s) + '</span><b>' + esc(b.party.t) + '!</b></button>' +
    '<div class="cm-panel cm-heroes"><p class="cm-cap">Our heroes</p><div class="cm-cast">' + b.sd.map((s, i) => '<div style="--c:' + s.color + ';--r:' + ((i % 2) * 2 - 1) * 3 + 'deg">' + sav(s, '2.8em') + '<b>' + esc(s.name) + '</b></div>').join('') + '</div></div>' +
    b.cats.map((x, i) => '<button class="cm-panel cm-cat" style="--r:' + ((i % 3) - 1) * 1.2 + 'deg" data-a="cat" data-v="' + x.c.id + '"><p class="cm-cap">' + x.n + ' games</p>' + icon(x.c.icon) + '<b>' + esc(x.c.name) + '</b><span class="cm-pow">' + ['POW!', 'ZAP!', 'BAM!', 'BOOM!', 'WHAM!', 'KAPOW!'][i % 6] + '</span></button>').join('') +
    '<div class="cm-panel cm-hall"><p class="cm-cap">Hall of heroes</p>' + (b.lb.length ? b.lb.map((r, i) => '<button data-a="hall"><i>' + (i + 1) + '</i><b>' + esc(P(r.id).name) + '</b><em>' + r.wins + ' wins</em></button>').join('') : '<span>No games yet!</span>') + '</div>' +
    '<div class="cm-panel cm-acts">' + hbBtns(b) + (J ? J : '') + '</div></div>';
  return '';
}
function renderHome() {
  D.applyTheme('hub');
  const LK = D.look && homeLook(D.look);
  if (LK) { app.innerHTML = topBar('', false) + '<div class="stage lstage">' + LK + '</div>'; fitHome(); return; }
  const sd = liveSides(), lb = leaderboard().filter(r => r.games).slice(0, 5), p = S.party;
  app.innerHTML = topBar('', false) +
    '<div class="stage"><div class="home"><div class="homeL">' +
    '<div class="marq"><h1>Living Room Live</h1><small>THE FAMILY GAME NIGHT</small></div>' +
    (p ? '<button class="partybtn" data-a="presume">' + IC.star + '<div><b>Resume the party</b><span>Game ' + Math.min(p.list.length, p.idx + 1) + ' of ' + p.list.length + ' · ' + esc(partyLeaderText()) + '</span></div></button>'
       : '<button class="partybtn" data-a="psetup">' + IC.star + '<div><b>Party Mode</b><span>A bunch of games in a row. Win games, earn stars, crazy events in between.</span></div></button>') +
    '<div class="cats">' + CATS.map((c, i) => '<button class="cat" style="animation-delay:' + i * .06 + 's" data-a="cat" data-v="' + c.id + '">' + icon(c.icon) + '<div><b>' + esc(c.name) + '</b><span>' + esc(c.blurb) + ' (' + GAMES.filter(g => g.cat === c.id).length + ')</span></div></button>').join('') + '</div>' +
    '<div class="row"><button class="btn main" data-a="spin">' + IC.dice + ' Spin for a game</button><button class="btn" data-a="hall">' + IC.trophy + ' Hall of Fame</button><button class="btn" data-a="setup">' + IC.gear + ' Players & teams</button><button class="btn" data-a="rulette">' + IC.wheel + ' Rulette</button>' + (PRACTICE ? '' : '<button class="btn" data-a="prac">' + IC.dice + ' Practice mode</button>') + '</div>' +
    '</div><div class="homeR"><div class="spot"></div><h3 style="font-size:1.1em">' + (S.mode === 'teams' ? 'Teams tonight' : 'Playing tonight') + '</h3>' +
    '<div class="players">' + sd.map((s, i) => '<div class="pl" style="animation-delay:' + i * .07 + 's;border:3px solid ' + s.color + '">' + sav(s, '3.2em') + '<b>' + esc(s.name) + '</b></div>').join('') + (sd.length ? '' : '<p class="mut">Nobody yet. Tap Players & teams.</p>') + '</div>' +
    (lb.length ? '<h3 style="font-size:1.1em;margin-top:.4em">All-time wins</h3><div class="mini">' + lb.map((r, i) => '<button data-a="hall"><span class="rk1">' + (i + 1) + '</span>' + av(P(r.id), '1.8em') + '<b>' + esc(P(r.id).name) + '</b><span class="mut">' + (titleFor(r.id) || '') + '</span><span class="w">' + r.wins + '</span></button>').join('') + '</div>'
      : '<p class="mut" style="font-size:.8em">Every game you play gets saved to the Hall of Fame: wins, points, rivalries, and titles.</p>') +
    joinBox() + '<p class="mut" style="font-size:.75em">Points start fresh every game. Everyone gets a Double, a Steal, and a Skip each game.</p>' +
    '</div></div></div>';
}

function renderPick() {
  D.applyTheme('hub');
  const c = CATS.find(x => x.id === VC);
  app.innerHTML = topBar(c.name, true) + '<div class="stage"><div class="pick">' +
    GAMES.filter(g => g.cat === VC).map((g, i) => { const t = D.themes[g.theme];
      const duel = g.duel ? '<span class="who">' + g.duel.map(p => P(p).name.toUpperCase()).join(' VS ') + (g.duel.length === 1 ? ' SOLO' : '') + '</span>' : '';
      return '<button class="gcard" style="animation-delay:' + i * .05 + 's;--gb:' + t.bg + ';--gi:' + t.ink + ';--gf:' + t.hf + ',Bungee;border:3px solid ' + t.acc + '" data-a="open" data-v="' + g.id + '">' + duel + '<b>' + esc(g.name) + '</b><span>' + esc(g.blurb) + '</span>' + icon(g.icon) + '</button>'; }).join('') +
    '</div></div>';
}

// ---------- players & teams ----------
function renderSetup() {
  D.applyTheme('hub');
  const list = S.showHidden ? S.players : visPlayers(), hidden = S.players.filter(p => p.hidden).length, tc = S.teamCount || 2;
  const tab = (k, t) => '<button class="' + (STAB === k ? 'on' : '') + '" data-a="stab" data-v="' + k + '">' + t + '</button>';
  let h = topBar('Players & settings', true, '<div class="seg htabs">' + tab('players', 'Players') + tab('teams', 'Teams') + tab('settings', 'Settings') + '</div>') + '<div class="stage top0"><div class="setup">';
  if (STAB === 'players') h +=
    '<div><h3>Who\'s playing?</h3><p class="mut" style="margin:.2em 0 .6em;font-size:.8em">Tap someone to add or remove them. Tap Edit to change their name, color, icon, or win song.' + (S.mode === 'teams' ? ' Tap the team button to move them.' : '') + '</p><div class="row">' +
    list.map(p => { const on = S.present.includes(p.id);
      return '<div class="pcard' + (on ? ' on' : '') + (p.hidden ? ' hid' : '') + '" style="--c:' + p.color + '"><button data-a="toggle" data-v="' + p.id + '" style="display:flex;flex-direction:column;align-items:center;gap:.3em">' + av(p) + '<b style="font-family:var(--hf);font-weight:400"><span' + nf(p) + '>' + esc(p.name) + '</span></b>' + (p.guest ? '<small class="gtag">GUEST</small>' : '') + (p.tag ? '<small>' + esc(p.tag) + '</small>' : '') + ((p.good || []).length ? '<small>Strong at: ' + esc(p.good.join(', ')) + '</small>' : '') + '</button>' +
        '<div class="row" style="justify-content:center;gap:.3em">' + (S.mode === 'teams' && on ? '<button class="btn sm team" style="border-color:' + tdef(teamOf(p.id)).color + '" data-a="team" data-v="' + p.id + '">' + esc(tdef(teamOf(p.id)).name || 'Team ' + teamOf(p.id)) + '</button>' : '') + '<button class="btn sm" data-a="editp" data-v="' + p.id + '">Edit</button></div></div>'; }).join('') +
    '<button class="pcard addp" data-a="addp">' + '<span class="plus">+</span><b style="font-family:var(--hf);font-weight:400">Add player</b><small>Guests or new regulars</small></button></div>' +
    (hidden ? '<button class="btn sm" style="margin-top:.6em" data-a="showhid">' + (S.showHidden ? 'Hide' : 'Show') + ' hidden guests (' + hidden + ')</button>' : '') + '</div>';
  if (STAB === 'players' || STAB === 'teams') h += '<div class="row"><b>Mode</b><div class="seg"><button class="' + (S.mode === 'ffa' ? 'on' : '') + '" data-a="mode" data-v="ffa">Free for all / 1v1</button><button class="' + (S.mode === 'teams' ? 'on' : '') + '" data-a="mode" data-v="teams">Teams</button></div>' +
    (S.mode === 'teams' ? '<b style="margin-left:1em">How many teams</b><div class="seg">' + [2,3,4].map(n => '<button class="' + (tc === n ? 'on' : '') + '" data-a="tcount" data-v="' + n + '">' + n + '</button>').join('') + '</div><button class="btn sm" data-a="tshuffle">' + IC.dice + ' Random teams</button>' : '') + '</div>';
  if (STAB === 'teams' && S.mode !== 'teams') h += '<p class="mut">Switch Mode to Teams to set up teams.</p>';
  if (STAB === 'teams' && S.mode === 'teams') {
    h += '<div class="teams">' + TEAMS.slice(0, tc).map(t => { const d = tdef(t), m = S.present.filter(p => teamOf(p) === t);
      return '<div class="tcard" style="--c:' + d.color + '"><div class="row"><button class="swatch" style="background:' + d.color + '" data-a="tcolor" data-v="' + t + '" aria-label="Change team color"></button><input data-tn="' + t + '" maxlength="24" placeholder="Team ' + t + ' name" value="' + esc(d.name) + '"></div><div class="row" style="gap:.3em">' + (m.length ? m.map(p => av(P(p), '2em')).join('') : '<span class="mut" style="font-size:.8em">Nobody yet</span>') + '</div></div>'; }).join('') + '</div>' +
      '<div class="row"><b>Saved teams</b>' + S.teamPresets.map((pr, i) => '<span class="chipb"><button data-a="tpload" data-v="' + i + '">' + esc(pr.name) + '</button><button data-a="tpdel" data-v="' + i + '" aria-label="Delete">x</button></span>').join('') +
      '<input id="tpname" maxlength="24" placeholder="Name these teams" style="padding:.3em .7em;border-radius:.6em;border:0;width:12em"><button class="btn sm" data-a="tpsave">Save teams</button></div>';
  }
  if (STAB === 'settings') h += '<div class="row"><b>Look</b><div class="seg">' + LOOKS.map(l => '<button class="' + ((S.look || 'current') === l[0] ? 'on' : '') + '" data-a="look" data-v="' + l[0] + '">' + l[1] + '</button>').join('') + '</div><span class="mut" style="font-size:.75em">Changes how the whole site looks, on the TV and on phones.</span></div>' +
    '<div class="row"><b>Phones</b><div class="seg"><button class="' + (S.phones !== false ? 'on' : '') + '" data-a="phones" data-v="1">Use phones</button><button class="' + (S.phones === false ? 'on' : '') + '" data-a="phones" data-v="0">Phones off</button></div><span class="mut" style="font-size:.75em">When phones are on, games use them for buzzing, voting, and typing.</span></div>' +
    '<div class="row"><b>Difficulty</b><div class="seg">' + [['mix','Mix'],[1,'Easy'],[2,'Medium'],[3,'Hard']].map(d => '<button class="' + (S.diff == d[0] ? 'on' : '') + '" data-a="diff" data-v="' + d[0] + '">' + d[1] + '</button>').join('') + '</div>' +
    '<b style="margin-left:1em">Music</b><div class="seg"><button class="' + (S.music ? 'on' : '') + '" data-a="music">On</button><button class="' + (S.music ? '' : 'on') + '" data-a="music">Off</button></div><button class="btn sm" data-a="sound">' + IC.note + ' Sound settings</button></div>' +
    '<div class="row"><b>Screen size</b><div class="seg">' + [[.8,'Small'],[.9,'Medium'],[1,'Normal'],[1.15,'Big'],[1.3,'Huge']].map(z => '<button class="' + (Math.abs((S.zoom || 1) - z[0]) < .01 ? 'on' : '') + '" data-a="zoom" data-v="' + z[0] + '">' + z[1] + '</button>').join('') + '</div><span class="mut" style="font-size:.75em">Makes everything bigger or smaller on this screen.</span></div>' +
    '<div class="row"><button class="btn" data-a="resetused">Forget played questions</button><button class="btn alt" data-a="fullreset">Full reset</button><button class="btn" data-a="clearhall">Clear Hall of Fame</button><button class="btn" data-a="remote">' + IC.phone + ' Switch this device to host remote</button></div>' +
    '<p class="mut" style="font-size:.75em">Players, teams, played questions, survey answers, and the Hall of Fame all save automatically.</p>';
  h += '</div></div>';
  app.innerHTML = h;
}

let EPD = null, STAB = 'players', ETAB = 'basics';
function renderEditPlayer() {
  D.applyTheme('hub');
  const p = EPD, isNew = EP === 'new', fam = D.players.some(x => x.id === p.id), avt = p.avt || 'icon';
  const sw = (key, act) => '<div class="row swrow">' + D.colorChoices.map(c => '<button class="swatch' + (p[key] === c ? ' on' : '') + '" style="background:' + c + '" data-a="' + act + '" data-v="' + c + '" aria-label="Color ' + c + '"></button>').join('') + '<label class="cpick" title="Pick any color"><input type="color" data-epc="' + key + '" value="' + esc(p[key] || '#ff6b2c') + '">+</label></div>';
  let avPick = '';
  if (avt === 'icon') avPick = '<div class="icgrid">' + D.iconChoices.filter(n => IC[n]).map(n => '<button class="' + (p.icon === n ? 'on' : '') + '" style="--c:' + p.color + '" data-a="epicon" data-v="' + n + '" aria-label="' + n + '">' + IC[n] + '</button>').join('') + '</div>';
  else if (avt === 'emoji') avPick = '<div class="icgrid emogrid">' + D.emojiChoices.map(e => '<button class="' + (p.emoji === e ? 'on' : '') + '" style="--c:' + p.color + '" data-a="epemoji" data-v="' + e + '">' + e + '</button>').join('') + '</div><label style="margin-top:.4em">Or type/paste any emoji<input data-ep="emoji" maxlength="8" value="' + esc(p.emoji || '') + '" style="max-width:8em"></label>';
  else avPick = '<div class="row"><label class="btn">Upload a picture<input type="file" accept="image/*" data-epphoto="1" hidden></label><label class="btn">Take a selfie<input type="file" accept="image/*" capture="user" data-epphoto="1" hidden></label>' + (p.photo ? '<button class="btn sm" data-a="epphotox">Remove picture</button>' : '') + '</div><p class="mut" style="font-size:.75em;margin:.3em 0 0">The picture stays on this laptop only.</p>';
  const et = (k, t) => '<button class="' + (ETAB === k ? 'on' : '') + '" data-a="etab" data-v="' + k + '">' + t + '</button>', E = k => ETAB === k;
  app.innerHTML = topBar(isNew ? 'New player' : 'Edit ' + p.name, true, '<div class="seg htabs">' + et('basics', 'Basics') + et('picture', 'Picture') + et('look', 'Colors & ring') + et('extra', 'Name style & song') + '</div>') + '<div class="stage top0"><div class="editp">' +
    '<div class="eprev">' + av(p, '7em', 'cheer') + '<b' + nf(p) + '>' + esc(p.name || 'New player') + '</b><small>' + esc(p.tag || '') + '</small>' + (p.line ? '<i class="vline">"' + esc(p.line) + '"</i>' : '') + '<div class="row" style="justify-content:center;margin-top:.6em"><button class="btn main" data-a="epsave">Save</button><button class="btn sm" data-a="home">Cancel</button></div></div>' +
    '<div class="eform">' +
    (E('basics') ? '<div class="row two"><label>Name<input data-ep="name" maxlength="18" value="' + esc(p.name) + '" placeholder="Their name"></label><label>Tagline<input data-ep="tag" maxlength="60" value="' + esc(p.tag || '') + '" placeholder="Something about them"></label></div>' +
    '<div class="row two"><label>Strong at<input data-ep="good" maxlength="80" value="' + esc((p.good || []).join(', ')) + '" placeholder="Like: movies, music, Roblox"></label><label>Victory line <span class="mut" style="font-weight:400">(shows when they win)</span><input data-ep="line" maxlength="50" value="' + esc(p.line || '') + '" placeholder="Like: Too easy!"></label></div>' +
    (fam ? '' : '<div class="row"><b>Type</b><div class="seg"><button class="' + (p.guest ? 'on' : '') + '" data-a="epguest" data-v="1">Guest</button><button class="' + (p.guest ? '' : 'on') + '" data-a="epguest" data-v="0">Regular</button></div>' +
      (!isNew && p.guest ? '<button class="btn sm" data-a="ephide">' + (p.hidden ? 'Unhide' : 'Hide this guest') + '</button><span class="mut" style="font-size:.75em">Hiding keeps their Hall of Fame history.</span>' : '') + '</div>') : '') +
    (E('picture') ? '<div><b>Picture</b> <div class="seg" style="margin-left:.4em">' + [['icon','Icon'],['emoji','Emoji'],['photo','Photo']].map(x => '<button class="' + (avt === x[0] ? 'on' : '') + '" data-a="epavt" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' + avPick + '</div>' : '') +
    (E('look') ? '<div><b>Color</b>' + sw('color', 'epcolor') + '</div>' +
    '<div><b>Background</b> <div class="seg" style="margin-left:.4em"><button class="' + (p.bg !== 'grad' ? 'on' : '') + '" data-a="epbg" data-v="solid">Solid</button><button class="' + (p.bg === 'grad' ? 'on' : '') + '" data-a="epbg" data-v="grad">Two-color fade</button></div>' + (p.bg === 'grad' ? '<div style="margin-top:.3em"><span class="mut" style="font-size:.8em">Second color</span>' + sw('color2', 'epcolor2') + '</div>' : '') + '</div>' +
    '<div><b>Ring</b><div class="row ringrow">' + ['solid','glow','double','rainbow','dashed','none'].map(r => '<button class="' + ((p.ring || 'solid') === r ? 'on' : '') + '" data-a="epring" data-v="' + r + '">' + av(Object.assign({}, p, { ring: r }), '2.6em') + '<span>' + r.charAt(0).toUpperCase() + r.slice(1) + '</span></button>').join('') + '</div></div>' : '') +
    (E('extra') ? '<div><b>Name style</b><div class="row" style="gap:.35em;margin-top:.3em">' + Object.keys(NFONTS).map(k => '<button class="btn sm' + ((p.font || 'def') === k ? ' main' : '') + '" data-a="epfont" data-v="' + k + '" style="font-family:' + (NFONTS[k][1] || 'inherit') + '">' + esc(p.name || NFONTS[k][0]) + '</button>').join('') + '</div></div>' +
    '<div><b>Win song</b> <span class="mut" style="font-size:.8em">(plays when they win)</span><div class="row" style="gap:.35em;margin-top:.3em">' + D.jingles.map((j, i) => '<button class="btn sm' + ((p.jingle || 0) === i ? ' main' : '') + '" data-a="epjingle" data-v="' + i + '">' + esc(j.name) + '</button>').join('') + '</div></div>' : '') +
    '</div></div></div>';
}
function photoFile(f) {
  if (!f) return; const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), z = 160; c.width = c.height = z; const k = Math.min(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, z, z); EPD.photo = c.toDataURL('image/jpeg', .82); EPD.avt = 'photo'; render(); }; im.src = rd.result; };
  rd.readAsDataURL(f);
}

// ---------- sound settings ----------
function renderSound() {
  D.applyTheme('music');
  const s = SND(), trk = (key, off) => '<div class="trk">' + PICKABLE.concat(off ? ['off'] : []).map(t => '<span class="chipb' + (s[key] === t ? ' on' : '') + '"><button data-a="sndset" data-v="' + key + ':' + t + '">' + (t === 'off' ? 'No music' : esc(TRACKS[t].name)) + '</button>' + (t === 'off' ? '' : '<button data-a="sndprev" data-v="' + t + '" aria-label="Preview">' + (MUS.preview === t ? '■' : '▶') + '</button>') + '</span>').join('') + '</div>';
  const tb = (k, t) => '<button class="' + (SNDTAB === k ? 'on' : '') + '" data-a="sndtab" data-v="' + k + '">' + t + '</button>', T = k => SNDTAB === k;
  app.innerHTML = topBar('Sound settings', true, '<div class="seg htabs">' + tb('music', 'Music') + tb('fx', 'Sound effects') + tb('crowd', 'Crowd') + '</div>') + '<div class="stage top0"><div class="setup sndset">' +
    '<div class="row"><b>Music</b><div class="seg"><button class="' + (S.music ? 'on' : '') + '" data-a="music">On</button><button class="' + (S.music ? '' : 'on') + '" data-a="music">Off</button></div>' +
    '<label class="vol">Music volume <input type="range" min="0" max="1" step=".05" data-snd="mv" value="' + s.mv + '"></label><label class="vol">Sound effects volume <input type="range" min="0" max="1" step=".05" data-snd="sv" value="' + s.sv + '"></label></div>' +
    (T('music') ? '<div class="row"><b>Where</b><div class="seg">' + [['menu','Menus'],['party','Party Mode'],['game','During games'],['sd','Sudden death']].map(m => '<button class="' + (MTAB === m[0] ? 'on' : '') + '" data-a="mtab" data-v="' + m[0] + '">' + m[1] + '</button>').join('') + '</div></div>' +
      (MTAB === 'game' ? '<div class="row"><b>Song choice</b><div class="seg"><button class="' + (s.gameAuto !== false ? 'on' : '') + '" data-a="gameauto" data-v="1">Match each game</button><button class="' + (s.gameAuto === false ? 'on' : '') + '" data-a="gameauto" data-v="0">Always my pick below</button></div></div><p class="mut" style="margin:.1em 0 .4em;font-size:.8em">' + (s.gameAuto !== false ? 'Each game gets a song that fits it, like a sneaky song for Imposter. Your pick below plays for any game without one. ' : '') + 'Plays quieter so you can hear each other. It turns off by itself in the song games.</p>' : '') + trk(MTAB, MTAB === 'menu' || MTAB === 'game') +
      '<p class="mut" style="font-size:.8em">Songs by Kevin MacLeod (incompetech.com), CC BY 4.0.</p>' : '') +
    (T('fx') ? '<div><h3>Sound effects</h3><p class="mut" style="margin:.1em 0 .4em;font-size:.8em">Tap a style to hear it and pick it.</p><div class="fxrows">' + Object.keys(FX).map(k => '<div class="fxr"><b>' + FX_NAMES[k] + '</b><div class="seg">' + Object.keys(FX_STYLES).map(st => '<button class="' + (s.fx[k] === st ? 'on' : '') + '" data-a="fxset" data-v="' + k + ':' + st + '">' + FX_STYLES[st] + '</button>').join('') + '</div></div>').join('') + '</div></div>' : '') +
    (T('crowd') ? '<div class="row"><b>Crowd reactions</b><div class="seg"><button class="' + (s.crowd !== false ? 'on' : '') + '" data-a="crowdset" data-v="1">On</button><button class="' + (s.crowd === false ? 'on' : '') + '" data-a="crowdset" data-v="0">Off</button></div></div>' +
      '<div class="row"><b>Crowd volume</b><input type="range" min="0" max="1.5" step="0.05" value="' + (s.cv == null ? 1 : s.cv) + '" data-snd="cv" style="width:220px"></div>' +
      '<div class="row"><button class="btn main" data-a="cdemo">▶ Watch the crowd in a game</button><span class="mut" style="font-size:.8em">Shows the 3 moments the crowd plays. Nothing saves.</span></div>' +
      '<div class="row">' + [['cheer','Winner screen'],['applause','Party results'],['podium','Party podium']].map(k => '<button class="btn sm" data-a="crowdtry" data-v="' + k[0] + '">▶ ' + k[1] + '</button>').join('') + '</div>' +
      '<p class="mut" style="font-size:.8em">Real recorded crowds. The crowd only plays outside of games: the winner screen, Party Mode results, and the podium. Credits are in CREDITS.md.</p>' : '') +
    (T('fx') ? '<div class="row"><button class="btn sm" data-a="fxall" data-v="studio">Make everything TV studio</button><button class="btn sm" data-a="fxall" data-v="show">Make everything Game show</button><button class="btn sm" data-a="fxall" data-v="arcade">Make everything Arcade</button><button class="btn sm" data-a="sndreset">Back to the defaults</button></div>' : '') +
    '</div></div>';
}
let prevT = 0, SNDTAB = 'music', MTAB = 'menu';

// ---------- award bar ----------
function awardBar(opts) {
  opts = opts || {};
  const val = opts.pts || 1;
  return sides().map(s => { const w = pw(s.id);
    const pws = PWK().filter(k => !(M && M.party) || (w[k] || 0) > 0 || armed[k] === s.id).map(k => { const n = w[k] || 0, on = armed[k] === s.id;
      return '<button class="' + (on ? 'armed' : n ? '' : 'gone') + '" data-a="pw" data-v="' + s.id + '" data-k="' + k + '" title="' + esc(D.powerups[k].desc) + '">' + D.powerups[k].short + (n > 1 ? ' ' + n : '') + '</button>'; }).join('');
    return '<span class="sidechip' + (M && M.bump === s.id ? ' bump' : '') + (armed.frozen === s.id ? ' frozen' : '') + '" style="--c:' + s.color + '">' + (s.members.length === 1 ? av(P(s.members[0]), '1.7em') : '') + '<span>' + esc(s.name) + '</span><span class="s">' + mScore(s.id) + '</span>' +
      '<button data-a="award" data-v="' + s.id + '" data-p="' + val + '" aria-label="Give ' + val + ' to ' + esc(s.name) + '">+' + val + '</button>' +
      '<button class="m" data-a="award" data-v="' + s.id + '" data-p="-1" aria-label="Take a point">-1</button>' +
      '<span class="pw">' + pws + '</span></span>'; }).join('');
}

// ---------- how to play (shows every time before a game) ----------
const HOW = id => D.howto[id] || { rules: [], def: { type: 'none', n: 0 }, pl: 5 };
function defaultEnd(g) { const h = HOW(g.id), last = S.lastEnd[g.id]; return clone(last && last.type ? last : h.def); }
function partyEnd(g) { const h = HOW(g.id); if (g.engine === 'grudge') return { type: 'grudge', n: 3 }; if (h.pl === 'each' || h.turns) return { type: 'turns', n: 1 }; return { type: 'rounds', n: h.pl || 5 }; }
function openGame(id) {
  const g = gameById(id); if (!g) return;
  stopTimer(); G = null; M = null;
  HT = { g, end: inParty() ? partyEnd(g) : defaultEnd(g), turn: (S.lastTurn || {})[g.id] || 'turns' };
  V = 'howto'; sfx.whoosh(); render();
}
function renderHowto() {
  const g = HT.g, h = HOW(g.id), t = D.themes[g.theme], party = inParty();
  D.applyTheme(g.theme);
  let sd = party ? partySides() : liveSides();
  if (g.duel && g.duel.length > 1) sd = g.duel.map(p => ({ id: p, name: P(p).name, color: P(p).color, members: [p] }));
  const e = HT.end, on = (ty, n) => e.type === ty && (n == null || e.n === n) ? ' on' : '';
  let pick = '';
  if (party) {
    const p = S.party, last = p.idx === p.list.length - 1;
    pick = '<div class="endbox"><b>' + esc(endLabel(e)) + '</b>' + (last ? '<span class="tag" style="background:#ffcf4a;color:#111">FINAL GAME · DOUBLE STARS</span>' : '') + (p.mult > 1 ? '<span class="tag" style="background:#ffcf4a;color:#111">' + p.mult + 'x STARS</span>' : '') + '</div>';
  } else if (e.type === 'grudge') pick = '<div class="endbox"><b>First to 3 wins</b></div>';
  else if (h.turns) pick = '<div class="endbox"><b>How long?</b><div class="seg">' + [1,2,3].map(n => '<button class="' + on('turns', n) + '" data-a="hend" data-v="turns:' + n + '">' + (n === 1 ? 'Everyone once' : n + ' turns each') + '</button>').join('') + '<button class="' + on('none') + '" data-a="hend" data-v="none:0">No limit</button></div></div>';
  else pick = '<div class="endbox"><b>How long?</b>' + (h.r ? '<div class="seg"><span class="sl">Questions</span>' + h.r.map(n => '<button class="' + on('rounds', n) + '" data-a="hend" data-v="rounds:' + n + '">' + n + '</button>').join('') + '</div>' : '') +
    (h.t ? '<div class="seg"><span class="sl">First to</span>' + h.t.map(n => '<button class="' + on('target', n) + '" data-a="hend" data-v="target:' + n + '">' + n + '</button>').join('') + '</div>' : '') +
    '<div class="seg"><button class="' + on('none') + '" data-a="hend" data-v="none:0">No limit</button></div></div>';
  const extra = party ? '<span class="tag">Party game ' + (S.party.idx + 1) + ' of ' + S.party.list.length + '</span>' : '';
  app.innerHTML = topBar(g.name, true, extra) + '<div class="stage"><div class="howto">' +
    '<div class="hcard" style="--gb:' + t.bg + ';--gi:' + t.ink + ';--gf:' + t.hf + ',Bungee;border-color:' + t.acc + '">' + icon(g.icon) + '<b>' + esc(g.name) + '</b><span>' + esc(g.blurb) + '</span>' + (g.duel ? '<span class="tag">' + g.duel.map(p => P(p).name).join(' vs ') + (g.duel.length === 1 ? ' solo' : '') + '</span>' : '') + '</div>' +
    '<div class="hbody"><h3>How to play</h3><ol class="rules">' + h.rules.map((r, i) => '<li style="animation-delay:' + (.1 + i * .08) + 's">' + esc(r) + '</li>').join('') + '</ol>' +
    (g.id === 'feud' && !feudReady() ? '<p class="note" style="text-align:left">Heads up: nobody has taken the survey yet. Do that first from the Feud menu.</p>' : '') +
    pick + (g.id === 'picreveal' ? prPackRow() : '') + (TURN_OK(g) ? '<div class="endbox"><b>Answering</b><div class="seg"><button class="' + (HT.turn === 'turns' ? 'on' : '') + '" data-a="hturn" data-v="turns">Take turns</button><button class="' + (HT.turn === 'race' ? 'on' : '') + '" data-a="hturn" data-v="race">Race (shout it out)</button></div><span class="mut" style="font-size:.75em">' + (HT.turn === 'turns' ? 'Each question goes to the next person. Miss it and anyone can steal.' : 'Everyone races. Host gives the point to whoever got it first.') + '</span></div>' : '') +
    '<div class="row" style="gap:.4em">' + sd.map((s, i) => '<span class="whochip" style="--c:' + s.color + ';animation-delay:' + i * .07 + 's">' + sav(s, '1.8em') + esc(s.name) + '</span>').join('') + (sd.length ? '' : '<span class="mut">Nobody is playing yet</span>') + '</div>' +
    '<div class="row"><button class="btn main big2" data-a="hstart">Let\'s go!</button>' + (party ? '' : '<button class="btn" data-a="setup">' + IC.gear + ' Change players</button>') + '</div>' +
    '</div></div></div>';
}
function startGame() {
  const g = HT.g, sd = inParty() ? partySides() : liveSides();
  if (!sd.length && !(g.duel && g.duel.length > 1)) return toast("Pick who's playing first");
  G = { g, eng: ENG[g.engine], st: {} };
  newMatch(g, HT.end);
  if (!PRACTICE) { if (!inParty()) S.lastEnd[g.id] = clone(HT.end); S.lastTurn[g.id] = HT.turn; save(); }
  if (inParty()) { S.party.phase = 'game'; save(); }
  V = 'game'; stopTimer();
  G.eng.init(G);
  sfx.fanfare(); announce(inParty() && S.party.idx === S.party.list.length - 1 ? 'LAST GAME!' : "LET'S GO!", endLabel());
  render();
}

function renderGame() {
  const g = G.g;
  D.applyTheme(g.theme);
  const body = G.eng.view(G), ctr = G.eng.controls ? G.eng.controls(G) : '';
  const prog = '<span class="prog">' + esc(progressText()) + (roundsLeft() === 1 ? ' · LAST ONE' : '') + '</span>';
  app.innerHTML = topBar(g.name, true, prog) + '<div class="stage gstage">' + buzzBar() + body + phoneBar() + '</div>' +
    '<div class="bar">' + ctr + '<span class="timer' + (timer && timer.left <= 5 ? ' low' : '') + '" id="tm">' + (timer ? timer.left : '') + '</span>' +
    '<button class="btn sm" data-a="timer" data-v="30">30s</button><button class="btn sm" data-a="timer" data-v="60">60s</button><button class="btn sm" data-a="mend">End game</button>' +
    '<span style="flex-basis:100%;height:0"></span>' + (G.eng.noAward ? '' : awardBar({ pts: G.eng.pts ? G.eng.pts(G) : 1 })) + '</div>';
}

// ---------- end of a game: winner, ties, history ----------
function finishMatch(force) {
  if (!M) return;
  stopTimer(); refundArmed();
  const ranked = M.sides.map(s => Object.assign({}, s, { score: mScore(s.id) })).sort((a, b) => b.score - a.score);
  const top = ranked.length ? ranked[0].score : 0, tied = ranked.filter(s => s.score === top);
  if (!force && top > 0 && tied.length > 1) return startSD(tied.map(s => s.id));
  const winners = top > 0 ? tied.map(s => s.id) : [];
  const entry = { id: 'h' + Date.now().toString(36) + rnd(1000), ts: Date.now(), gid: M.gid, g: G ? G.g.name : M.gid, sides: ranked.map(s => ({ id: s.id, n: s.name, c: s.color, m: s.members, s: s.score })), w: winners, sd: !!M.sdWin, st: M.stats, party: inParty() ? S.party.id : null, rounds: M.rounds };
  if (!PRACTICE) { S.history.push(entry); if (S.history.length > 1000) S.history.splice(0, S.history.length - 1000); save(); }
  W = { entry, ranked, winners };
  V = 'win'; M.sd = null; render();
  setTimeout(() => {
    if (V !== 'win') return;
    confetti(200, winners.length ? winners.map(id => (ranked.find(s => s.id === id) || {}).color).concat(['#fff','#ffcf4a']) : null);
    const ws = ranked.filter(s => winners.includes(s.id));
    if (ws.length === 1 && ws[0].members.length === 1) sfx.jingle(P(ws[0].members[0]).jingle || 0); else sfx.fanfare();
    if (ws.length) crowd('cheer');
    announce(!winners.length ? 'GAME OVER' : winners.length > 1 ? "IT'S A TIE!" : 'WINNER!', ws.map(s => s.name).join(' & '));
  }, 150);
}
function renderWin() {
  const e = W.entry, g = gameById(e.gid) || { theme: 'hub', name: e.g };
  D.applyTheme(g.theme);
  const ws = W.ranked.filter(s => W.winners.includes(s.id)), rest = W.ranked.filter(s => !W.winners.includes(s.id)), party = inParty();
  app.innerHTML = topBar(e.g + ': results', false) + '<div class="stage wstage"><div class="winbox">' +
    '<div class="wtop">' + (ws.length ? ws.map(s => '<div class="wcard" style="--c:' + s.color + '"><div class="crown">' + IC.crown + '</div>' + sav(s, '7em', 'cheer') + '<b' + (s.members.length === 1 ? nf(P(s.members[0])) : '') + '>' + esc(s.name) + '</b>' + (s.members.length === 1 && P(s.members[0]).line ? '<i class="vline">"' + esc(P(s.members[0]).line) + '"</i>' : '') + '<span class="wsc" data-cu="' + s.score + '">0</span></div>').join('') : '<div class="q">Nobody scored!</div>') + '</div>' +
    (e.sd ? '<p class="note">Won in sudden death!</p>' : '') +
    (rest.length ? '<div class="wrest">' + rest.map((s, i) => '<div class="wr" style="--c:' + s.color + ';animation-delay:' + (.4 + i * .1) + 's">' + sav(s, '2.4em', 'sad') + '<b>' + esc(s.name) + '</b><span data-cu="' + s.score + '">0</span></div>').join('') + '</div>' : '') +
    '<div class="row" style="justify-content:center;margin-top:1em">' + (party ? '<button class="btn main big2" data-a="pafter">' + IC.star + ' Hand out the stars</button>' :
      '<button class="btn main" data-a="again">Play again</button><button class="btn" data-a="wpick">Pick another game</button><button class="btn" data-a="hall">' + IC.trophy + ' Hall of Fame</button>') +
    '<button class="btn sm" data-a="wundo">Oops, keep playing</button></div>' +
    '</div></div>';
}

// sudden death: one question from the same game, first right answer wins
function sdItem(g) {
  if (PRACTICE) return Object.assign({ src: g.name }, demoItem(g.engine === 'qa' ? g : gameById('numbers'), 99));
  if (g.engine === 'qa' && g.list && g.id !== 'picreveal') { const i = g.pick ? g.pick(g) : pickIdx(g.id, g.list, false); return Object.assign({ src: g.name }, g.norm(g.list[i])); }
  if (g.engine === 'jeop') {
    const b = G && G.st.b != null ? G.st.b : rnd(J().length), B = J()[b], used = S.used['jeop' + b] = S.used['jeop' + b] || [];
    const open = []; B.cats.forEach((c, ci) => c.c.forEach((x, ri) => { if (!used.includes(ci + '-' + ri)) open.push([ci, ri]); }));
    if (open.length) { const [ci, ri] = open[rnd(open.length)]; used.push(ci + '-' + ri); save(); return { src: 'Jeopardy', tag: B.cats[ci].n, q: B.cats[ci].c[ri][0], a: B.cats[ci].c[ri][1] }; }
  }
  if (g.engine === 'grudge') { const pg = gameById(ENG.grudge.pools[rnd(ENG.grudge.pools.length)]), i = pickIdx(pg.id, pg.list, false); return Object.assign({ src: pg.name }, pg.norm(pg.list[i])); }
  const ng = gameById('numbers'), i = pickIdx('numbers', ng.list, false);
  return Object.assign({ src: 'Closest guess wins', n: 'Everyone says a number. Closest wins!' }, ng.norm(ng.list[i]));
}
function startSD(ids) {
  M.sd = ids; SDI = { it: sdItem(G ? G.g : gameById(M.gid)), rev: false, ids };
  if (G) G.inp = phonesOn() ? newInp('buzz', { only: ids.flatMap(id => sideById(id).members) }) : null;
  V = 'sd'; stopTimer(); sfx.boom();
  announce('SUDDEN DEATH!', ids.map(id => sideById(id).name).join(' vs '));
  render();
}
function itemHTML(it, rev) {
  let h = it.tag ? '<div class="meta"><span class="tag">' + esc(it.tag) + '</span></div>' : '';
  h += it.song ? '<div class="q">Name that song!</div><div class="eq">' + Array.from({ length: 10 }, (_, k) => '<i style="animation-delay:' + (k * 73 % 500) / 1000 + 's"></i>').join('') + '</div>' + clipHTML(it) : '<div class="q' + (it.big || it.emoji ? ' qs' : '') + '">' + esc(it.q) + '</div>';
  if (it.emoji) h += '<div class="big">' + esc(it.emoji) + '</div>';
  if (it.big) h += '<div class="q" style="margin-top:.5em;max-width:26em">' + esc(it.big) + '</div>';
  if (it.s) h += '<div class="steps">' + it.s.map(x => '<div class="stp">' + esc(x) + '</div>').join('') + '</div>';
  if (it.c) h += '<div class="chs">' + it.c.map(c => '<div class="ch' + (rev ? (c === it.a || (it.multi && it.multi.includes(c)) ? ' ok' : ' no') : '') + '">' + esc(c) + '</div>').join('') + '</div>';
  if (rev) h += '<div class="ans">' + esc(it.a) + '</div>' + (it.ans2 ? '<div class="note">' + esc(it.ans2) + '</div>' : '') + (it.n ? '<div class="note">' + esc(it.n) + '</div>' : '');
  else if (it.n && !it.c) h += '<div class="note">' + esc(it.n) + '</div>';
  if (it.links && !rev) h += '<details style="margin-top:.6em;font-size:.75em" class="mut"><summary>No host? Play it here (the title will show on screen)</summary><div class="links">' + it.links.map(l => '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(l.u) + '">' + esc(l.l) + '</a>').join('') + '</div></details>';
  return h;
}
function renderSD() {
  const g = gameById(M.gid);
  D.applyTheme(g.theme);
  const ts = SDI.ids.map(id => sideById(id));
  app.innerHTML = topBar('Sudden death', false, '<span class="prog sdp">' + esc(SDI.it.src || g.name) + '</span>') + '<div class="stage sdstage">' +
    '<div class="sdvs">' + ts.map(s => '<div style="--c:' + s.color + '">' + sav(s, '3.4em') + '<b>' + esc(s.name) + '</b></div>').join('<span class="vs">VS</span>') + '</div>' +
    buzzBar() + itemHTML(SDI.it, SDI.rev) + '</div>' +
    '<div class="bar">' + (G && G.inp && G.inp.buzz.length && G.inp.open !== false ? '<button class="btn main" data-a="sdbuzz">' + esc(P(G.inp.buzz[0]).name) + ' got it ✓</button><button class="btn alt" data-a="bwrong">Wrong ✗</button>' : '') + (SDI.rev ? '' : '<button class="btn" data-a="sdrev">Reveal answer</button>') + '<button class="btn sm" data-a="sdnew">Different question</button>' +
    '<span style="flex-basis:100%;height:0"></span>' + ts.map(s => '<button class="btn main" style="background:' + s.color + ';color:#111" data-a="sdwin" data-v="' + s.id + '">' + esc(s.name) + ' got it!</button>').join('') + '</div>';
}

// ---------- timer ----------
function startTimer(sec, onEnd) {
  stopTimer();
  timer = { left: sec, onEnd };
  timer.h = setInterval(() => {
    timer.left--;
    const el = $('#tm'); if (el) { el.textContent = timer.left; el.className = 'timer' + (timer.left <= 5 ? ' low' : ''); }
    if (timer.left <= 5 && timer.left > 0) { sfx.tick(); tone(1500, .05, 'square', .07, .5); } else if (timer.left > 5) tone(900, .04, 'square', .035);
    if (timer.left <= 0) { const cb = timer.onEnd; stopTimer(); sfx.buzz(); flash("TIME'S UP!"); if (cb) cb(); render(); }
  }, 1000);
  render();
}
function stopTimer() { if (timer) clearInterval(timer.h); timer = null; }

// ============ ENGINES ============
const ENG = {};

// ---- Q&A ----
ENG.qa = {
  init(G) { this.next(G); },
  next(G) { G = G || window.__G; this._next(G); qaPhoneSetup(G); if (G.st.it && G.st.it.pr) prStart(G); },
  _next(G) {
    const g = G.g;
    const n0 = (G.st.n || 0) + 1;
    if (M && M.turnMode && G.st.n && G.st.rev) { M.ti = (M.ti || 0) + 1; tone(660, .12, 'triangle', .08); tone(990, .16, 'triangle', .08, .1); }
    if (PRACTICE) { G.st = { i: -1, it: demoItem(g, n0), d: 1, step: 1, rev: false, pick: null, n: n0 }; if (G.st.it.timer) setTimeout(() => startTimer(G.st.it.timer), 50); return; }
    const i = g.pick ? g.pick(g) : pickIdx(g.id, g.list, !g.nodiff);
    G.st = { i, it: g.norm(g.list[i]), d: g.list[i].d, step: 1, rev: false, pick: null, n: (G.st.n || 0) + 1 };
    if (G.st.it.timer) setTimeout(() => startTimer(G.st.it.timer), 50);
  },
  step(G) { const s = G.st; if (s.it.s && s.step < s.it.s.length) { s.step++; sfx.tick(); return true; } return false; },
  reveal(G) { G.st.rev = true; stopTimer(); sfx.reveal(); roundDone(); if (G.st.it && G.st.it.st && !PRACTICE) loadCover(G.st.it); if (G.st.it && G.st.it.pic && !PRACTICE) loadPic(G.st.it); if (G.inp && G.inp.kind !== 'buzz' && !G.inp.liar && !G.inp.lvote) qaPhoneScore(G); if (G.inp && G.inp.kind === 'buzz') G.inp.open = false; },
  pts(G) { const s = G.st; if (s.it && s.it.pr) { const n = (s.prOpen || []).length; return n <= 7 ? 3 : n <= 13 ? 2 : 1; } return G.g.steps && s.it.s ? Math.max(1, s.it.s.length - s.step + 1) : 1; },
  view(G) {
    const s = G.st, it = s.it;
    let h = (M && M.turnMode && !s.rev ? turnBanner(curSide(), s.miss ? 'Missed it! STEAL: anyone else can answer' : '') : '') + '<div class="meta">' + (s.d ? '<span class="tag">' + diffName(s.d) + '</span>' : '') + (it.tag ? '<span class="tag">' + esc(it.tag) + '</span>' : '') +
      '<span class="mut">#' + s.n + '</span>' + (G.g.steps ? '<span class="pts">Worth ' + this.pts(G) + '</span>' : '') + '</div>';
    if (it.song) {
      h += '<div class="q">' + (G.g.id === 'song' ? esc(songModeText()) : esc(it.q)) + '</div><div class="eq">' + Array.from({ length: 14 }, (_, k) => '<i style="animation-delay:' + (k * 73 % 500) / 1000 + 's"></i>').join('') + '</div>' +
        clipHTML(it) + '<p class="mut" style="font-size:.8em">Song #' + s.n + '.' + (G.g.id === 'whose' ? ' Pulled from all 2,246 songs on your playlists.' : '') + '</p>';
      if (G.g.id === 'song') h += '<div class="seg" style="margin-top:.4em">' + [['title','Name it'],['artist','Name the artist'],['intro','3-second intro'],['hum','Hum it']].map(m => '<button class="' + (S.songMode === m[0] ? 'on' : '') + '" data-a="songmode" data-v="' + m[0] + '">' + m[1] + '</button>').join('') + '</div>';
    } else {
      h += '<div class="q' + (it.big || it.emoji ? ' qs' : '') + '">' + esc(it.q) + '</div>';
      if (it.emoji) h += '<div class="big" style="margin:.3em 0;animation:pop .5s">' + esc(it.emoji) + '</div>';
      if (it.big) h += '<div class="q" style="margin-top:.5em;max-width:26em">' + esc(it.big) + '</div>';
    }
    if (it.s) h += '<div class="steps">' + it.s.map((x, k) => '<div class="stp' + (k < s.step || s.rev ? '' : ' hid') + '" style="animation-delay:' + k * .05 + 's">' + (k < s.step || s.rev ? esc(x) : '?') + '</div>').join('') + '</div>';
    if (it.c) h += '<div class="chs">' + it.c.map(c => { let cl = 'ch';
      if (s.rev) cl += (c === it.a || (it.multi && it.multi.includes(c)) ? ' ok' : ' no'); else if (s.wrong === c) cl += ' wrong'; else if (s.pick === c) cl += ' sel';
      return '<button class="' + cl + '" data-a="choose" data-v="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
    if (G.g.id === 'liar' && G.inp && (G.inp.liar || G.inp.lvote)) return h + liarView(G);
    if (it.pr) h += prHTML(G);
    if (s.rev && !it.pr && (s.cover || s.pic)) h += '<figure class="apic"><img src="' + esc(s.cover || s.pic) + '" alt=""><figcaption>' + (s.cover ? 'Album art from Apple Music' : 'Photo: Wikipedia') + '</figcaption></figure>';
    if (s.rev) h += guessList(G) + '<div class="ans">' + esc(it.a) + '</div>' + (it.ans2 ? '<div class="note" style="font-size:1.1em">' + esc(it.ans2) + '</div>' : '') + (it.n ? '<div class="note">' + esc(it.n) + '</div>' : '');
    else if (it.n && G.g.id === 'numbers') h += '<div class="note">' + esc(it.n) + '</div>';
    else if (it.n && G.g.id === 'liar') h += '<div class="note">' + esc(it.n) + '</div>';
    else if (it.pre) h += '<div class="note">' + esc(it.pre) + '</div>';
    if (it.links && !s.rev) h += '<details style="margin-top:.6em;font-size:.75em" class="mut"><summary>Clip not working? Open it in an app (the title will show)</summary><div class="links">' + it.links.map(l => '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(l.u) + '">' + esc(l.l) + '</a>').join('') + '</div></details>';
    return h;
  },
  controls(G) {
    const s = G.st, more = s.it.s && s.step < s.it.s.length && !s.rev, cs = curSide();
    if (G.g.id === 'liar' && G.inp && (G.inp.liar || G.inp.lvote)) return liarCtl(G);
    const bz = buzzCtl(G); if (bz && !s.rev) return (more ? '<button class="btn alt" data-a="step">Show next clue</button>' : '') + bz;
    if (cs && !s.rev) return (more ? '<button class="btn alt" data-a="step">Show next clue</button>' : '') + (s.miss ? '<button class="btn main" data-a="reveal">Reveal answer</button>' : '<button class="btn main" data-a="tgot">' + esc(sname(cs)) + ' got it ✓</button><button class="btn alt" data-a="tmiss">Missed ✗</button>') + '<button class="btn sm" data-a="next">Skip</button>';
    return (more ? '<button class="btn alt" data-a="step">Show next clue</button>' : '') +
      (s.rev ? '<button class="btn main" data-a="next">Next ▶</button>' : '<button class="btn main" data-a="reveal">Reveal answer</button>') +
      (s.rev ? '' : '<button class="btn sm" data-a="next">Skip</button>');
  }
};
function songModeText() { return ({ title: 'Name that song!', artist: 'Name the artist!', intro: 'Name it from the first 3 seconds!', hum: 'The host hums it. Name it!' })[S.songMode] || 'Name that song!'; }

// ---- Prompt cards (social) ----
ENG.prompt = {
  init(G) { this.next(G); },
  next(G) {
    G = G || window.__G; const g = G.g;
    if (PRACTICE) { const n0 = (G.st.n || 0) + 1, pool = S.present.length ? S.present : ['D']; const card = { top: 'Practice', big: 'Practice card ' + n0 + ' for ' + g.name, n: 'Practice mode: real cards are hidden so nothing gets spoiled.' }; if (g.hot || g.whoknows) card.hot = pool[n0 % pool.length]; if (g.whoknows) card.a = 'Practice answer ' + n0; G.st = { i: -1, card, rev: false, n: n0, count: null }; return; }
    const i = pickIdx(g.id, g.list, false), raw = g.list[i];
    let card;
    if (g.whoknows) {
      let p = raw.fixed ? raw.p : null;
      if (p && !S.present.includes(p)) p = null;
      if (p && M && !M.sides.some(x => x.members.includes(p))) p = null;
      if (!p) { const pool = M ? M.sides.flatMap(x => x.members) : S.present.length ? S.present : ['D']; p = pool[rnd(pool.length)]; }
      card = { top: 'Hot seat: ' + P(p).name, big: (raw.fixed ? raw.q : raw.q.replace(/\{p\}/g, P(p).name)), a: raw.a || null, hot: p,
        n: raw.a ? 'Everyone guesses out loud, then reveal.' : P(p).name + ' writes the real answer secretly. Everyone else guesses. Closest gets a point.' };
    } else {
      card = g.fmt(raw);
      if (g.hot) { const pool = M ? M.sides.flatMap(x => x.members) : S.present.length ? S.present : ['D']; card.hot = pool[(G.st.n || 0) % pool.length]; card.top = 'Hot seat: ' + P(card.hot).name; }
    }
    G.st = { i, card, rev: false, n: (G.st.n || 0) + 1, count: null };
  },
  reveal(G) { G.st.rev = true; sfx.reveal(); roundDone(); },
  countNext: true,
  view(G) {
    const c = G.st.card;
    let h = '<div class="meta"><span class="tag">' + esc(c.top) + '</span><span class="mut">#' + G.st.n + '</span></div>';
    if (c.hot) h += '<div class="turnbn" style="--c:' + P(c.hot).color + '">' + av(P(c.hot), '2.4em', 'cheer') + '<b>' + esc(P(c.hot).name) + ' is in the hot seat</b></div>';
    h += '<div class="q" style="max-width:20em">' + esc(c.big) + '</div>';
    if (G.st.count != null) h += '<div class="big" style="margin-top:.3em">' + esc(G.st.count) + '</div>';
    if (c.a && G.st.rev) h += '<div class="ans">' + esc(c.a) + '</div>';
    if (c.n) h += '<div class="note">' + esc(c.n) + '</div>';
    return h;
  },
  controls(G) {
    const c = G.st.card;
    return (G.g.count ? '<button class="btn alt" data-a="count">3, 2, 1, POINT!</button>' : '') + (G.g.hot && c.hot && M && !G.st.fooled ? '<button class="btn alt" data-a="tfool">' + esc(P(c.hot).name) + ' fooled everyone +2</button>' : '') +
      (c.a && !G.st.rev ? '<button class="btn main" data-a="reveal">Reveal answer</button>' : '<button class="btn main" data-a="next">Next ▶</button>');
  }
};

// ---- Jeopardy ----
ENG.jeop = {
  init(G) { G.st = { b: null }; },
  pts(G) { return G.st.open ? (G.st.open[1] + 1) * (G.st.dd ? 2 : 1) : 1; },
  board(G) { return J()[G.st.b]; },
  usedKey(G) { return 'jeop' + G.st.b; },
  pick(G, ci, ri) {
    const k = ci + '-' + ri, used = S.used[this.usedKey(G)] || [];
    if (used.includes(k)) return;
    (S.used[this.usedKey(G)] = used).push(k); save();
    G.st.open = [ci, ri]; G.st.rev = false;
    G.st.dd = G.st.ddCell === k;
    if (G.st.dd) { sfx.fanfare(); flash('DAILY DOUBLE!', 'Worth double'); } else sfx.whoosh();
  },
  next(G) { G = G || window.__G; if (G.st.open) { G.st.open = null; G.st.rev = false; } },
  reveal(G) { G.st.rev = true; sfx.reveal(); if (G.st.open) roundDone(G.st.b + ':' + G.st.open.join('-')); },
  view(G) {
    const st = G.st;
    if (st.b == null) return '<h2 style="font-size:2em;margin-bottom:.6em">Pick a board</h2><div class="cats" style="max-width:900px">' + J().map((b, i) => {
      const used = (S.used['jeop' + i] || []).length;
      return '<button class="cat" data-a="jboard" data-v="' + i + '">' + IC.board + '<div><b>' + esc(b.name) + '</b><span>' + (25 - used) + ' clues left' + (b.family ? '. All about you guys!' : '') + '</span></div></button>'; }).join('') + '</div>';
    const B = this.board(G), used = S.used[this.usedKey(G)] || [];
    if (st.open) {
      const [ci, ri] = st.open, cl = B.cats[ci].c[ri];
      return '<div class="meta"><span class="tag">' + esc(B.cats[ci].n) + '</span><span class="pts">$' + (ri + 1) * 100 * (st.dd ? 2 : 1) + (st.dd ? ' DAILY DOUBLE' : '') + '</span></div>' +
        '<div class="q" style="text-transform:uppercase;max-width:24em;font-family:Oswald,sans-serif;font-weight:700">' + esc(cl[0]) + '</div>' + (st.rev ? '<div class="ans">' + esc(cl[1]) + '</div>' : '');
    }
    const pk = M && M.sides.length ? sideById(M.ctrl || M.sides[0].id) : null;
    return (pk ? turnBanner(pk, 'Pick the next clue. First to buzz in answers.').replace("turn</b>", "pick</b>") : '') + '<div class="jb">' + B.cats.map(c => '<div class="jh">' + esc(c.n) + '</div>').join('') +
      [0,1,2,3,4].map(ri => B.cats.map((c, ci) => { const u = used.includes(ci + '-' + ri);
        return '<button class="jc' + (u ? ' used' : '') + '" data-a="jpick" data-v="' + ci + '-' + ri + '"' + (u ? ' disabled' : '') + '>$' + (ri + 1) * 100 + '</button>'; }).join('')).join('') + '</div>';
  },
  controls(G) {
    const st = G.st;
    if (st.b == null) return '';
    if (!st.open) return '<button class="btn sm" data-a="jboards">All boards</button><button class="btn sm" data-a="jreset">Reset this board</button>';
    return st.rev ? '<button class="btn main" data-a="next">Back to board</button>' : '<button class="btn main" data-a="reveal">Reveal answer</button><button class="btn sm" data-a="next">Back</button>';
  }
};

// ---- Connections Grid ----
ENG.grid = {
  init(G) { this.next(G); },
  next(G) {
    G = G || window.__G;
    const i = pickIdx('grid', GRIDS(), true), p = GRIDS()[i];
    G.st = { i, p, tiles: shuffle(p.g.flatMap((x, gi) => x.w.map(w => ({ w, gi })))), sel: [], solved: [], miss: 0, n: (G.st.n || 0) + 1 };
  },
  view(G) {
    const st = G.st, cols = ['#f9df6d','#a0c35a','#b0c4ef','#ba81c5'];
    return '<div class="meta"><span class="tag">' + diffName(st.p.d) + '</span><span class="mut">Mistakes: ' + '●'.repeat(st.miss) + '○'.repeat(Math.max(0, 4 - st.miss)) + '</span></div>' +
      '<div class="gg">' + st.solved.map(gi => '<div class="gsolved" style="background:' + cols[gi] + '"><b>' + esc(st.p.g[gi].n) + '</b>' + esc(st.p.g[gi].w.join(', ')) + '</div>').join('') +
      st.tiles.filter(t => !st.solved.includes(t.gi)).map(t => '<button class="gt' + (st.sel.includes(t.w) ? ' sel' : '') + '" data-a="gtile" data-v="' + esc(t.w) + '">' + esc(t.w) + '</button>').join('') + '</div>';
  },
  tap(G, w) { const s = G.st.sel; const k = s.indexOf(w); if (k >= 0) s.splice(k, 1); else if (s.length < 4) s.push(w); sfx.tick(); },
  check(G) {
    const st = G.st; if (st.sel.length !== 4) return toast('Pick 4 first');
    const gis = st.sel.map(w => st.tiles.find(t => t.w === w).gi);
    if (gis.every(x => x === gis[0])) { st.solved.push(gis[0]); st.sel = []; sfx.ding(); if (st.solved.length === 4) { flash('SOLVED!'); roundDone(); } }
    else { st.miss++; sfx.buzz(); const cnt = Math.max(...[0,1,2,3].map(k => gis.filter(x => x === k).length)); toast(cnt === 3 ? 'One away...' : 'Nope!'); }
  },
  controls(G) {
    const st = G.st;
    return st.solved.length < 4 ? '<button class="btn main" data-a="gcheck">Check 4</button><button class="btn sm" data-a="gshuffle">Shuffle</button><button class="btn sm" data-a="gclear">Clear</button><button class="btn sm" data-a="greveal">Reveal all</button>' : '<button class="btn main" data-a="next">New puzzle ▶</button>';
  }
};

// ---- Heads Up / Song Charades ----
ENG.words = {
  init(G) { G.st = { cat: null, word: null, got: 0, skip: 0, peek: false, done: false, side: M && M.sides.length ? M.sides[M.rounds % M.sides.length].id : null }; },
  start(G, cat) {
    const bank = PRACTICE ? PRAC.words : G.g.bank(); G.st = { cat, list: shuffle(bank[cat]), k: 0, got: 0, skip: 0, peek: false, done: false, word: null, side: G.st.side };
    G.st.word = G.st.list[0];
    startTimer(60, () => { G.st.done = true; roundDone(); });
  },
  adv(G, ok) { const st = G.st; if (st.done) return; ok ? (st.got++, sfx.ding(), awardQuiet(st.side, 1)) : (st.skip++, sfx.tick()); st.k = (st.k + 1) % st.list.length; st.word = st.list[st.k]; },
  next(G) { G = G || window.__G; stopTimer(); this.init(G); },
  pts(G) { return 1; },
  view(G) {
    const st = G.st, bank = PRACTICE ? PRAC.words : G.g.bank(), sd = st.side ? sideById(st.side) : null;
    if (!st.cat) return turnBanner(sd, sd && sd.members.length > 1 ? (G.g.charades ? 'Pick who acts' : G.g.taboo ? 'Pick who gives clues' : 'Pick who guesses') : (G.g.charades ? 'You act it out' : G.g.taboo ? 'You give the clues' : 'You guess, everyone else gives clues')) + '<div class="q">' + (G.g.charades ? 'Song Charades' : G.g.taboo ? 'Taboo' : 'Heads Up!') + '</div><p class="note">' +
      (G.g.taboo ? 'The clue giver faces the TV. Their side looks away. Get them to say the word without the banned words. 60 seconds.' : G.g.charades ? 'The actor holds the PEEK button to see the song title, then acts it out with no words. Team guesses. 60 seconds.' : 'The guesser sits with their back to the TV. Everyone else gives clues without saying the word. 60 seconds.') +
      '</p><div class="row" style="justify-content:center;margin-top:1em">' + Object.keys(bank).map(c => '<button class="btn main" data-a="wcat" data-v="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>';
    if (st.done) return '<div class="q">Time! ' + esc(sd ? sname(sd) : 'You') + ' got</div><div class="big">' + st.got + '</div><p class="note">' + (sd ? 'Already added to the scoreboard. ' : '') + 'Skipped ' + st.skip + '.</p>';
    if (G.g.charades) return '<div class="q qs">Actor: hold to peek</div><button class="btn main hold" data-a="peek" style="font-size:1.6em;padding:.8em 2em;margin:.6em">' + (st.peek ? esc(st.word) : 'HOLD TO PEEK') + '</button><div class="note">Got ' + st.got + '</div>';
    if (G.g.taboo) { const w = Array.isArray(st.word) ? st.word : [st.word, []]; return '<div class="tcard2"><b>' + esc(w[0]) + '</b><span>Don\'t say:</span>' + w[1].map(x => '<i>' + esc(x) + '</i>').join('') + '</div><div class="note">Got ' + st.got + '</div>'; }
    return '<div class="big" style="font-family:var(--hf);text-align:center;animation:pop .3s" >' + esc(st.word) + '</div><div class="note">' + esc(st.cat) + ' · Got ' + st.got + '</div>';
  },
  controls(G) {
    const st = G.st;
    if (!st.cat) return '';
    if (st.done) return '<button class="btn main" data-a="next">' + (roundsLeft() <= 0 ? 'See who won ▶' : 'Next turn ▶') + '</button>';
    return '<button class="btn main" data-a="wgot">Got it! +1</button><button class="btn alt" data-a="wskip">Pass</button>' + (G.g.taboo ? '<button class="btn" data-a="wbuzz">Buzz! Said a banned word</button>' : '');
  }
};

// ---- Speed Round: 60 seconds per turn, quick two-choice questions, streaks multiply points ----
// Questions come from Fact or Cap and Which Is More, picked at random. They are NOT marked as played, so those games keep their questions.
ENG.speed = {
  init(G) { G.st = { go: false, done: false, side: M && M.sides.length ? M.sides[M.rounds % M.sides.length].id : null, got: 0, miss: 0, pts: 0, combo: 0, best: 0, it: null, flash: null }; },
  item() {
    if (PRACTICE) { const n = rnd(900) + 1; return { q: 'Practice question ' + n, c: ['Practice A', 'Practice B'], a: rnd(2) ? 'Practice A' : 'Practice B' }; }
    if (rnd(2) && D.factcap && D.factcap.length) { const x = D.factcap[rnd(D.factcap.length)]; return { q: 'Fact or Cap?', big: x[0], c: ['Fact', 'Cap'], a: x[1] ? 'Fact' : 'Cap' }; }
    const x = D.more[rnd(D.more.length)]; return { q: x.q, c: x.c, a: x.a };
  },
  mult(c) { return c >= 6 ? 3 : c >= 3 ? 2 : 1; },
  start(G) { const st = G.st; st.go = true; st.it = this.item(); sfx.whoosh(); startTimer(60, () => { st.done = true; st.it = null; sfx.buzz(); roundDone(); render(); }); },
  ans(G, i) {
    const st = G.st; if (!st.go || st.done || !st.it) return;
    if (i >= 0) {
      const ok = st.it.c[i] === st.it.a;
      if (ok) { st.combo++; st.best = Math.max(st.best, st.combo); const m = this.mult(st.combo); st.got++; st.pts += m; awardQuiet(st.side, m); tone(700 + Math.min(st.combo, 10) * 60, .1, 'triangle', .1); st.flash = { ok: true, m }; }
      else { st.combo = 0; st.miss++; sfx.buzz(); st.flash = { ok: false, a: st.it.a }; }
    } else { st.combo = 0; sfx.tick(); st.flash = null; }
    let n = this.item(), tries = 0; while (n.q + n.big === st.it.q + st.it.big && tries++ < 5) n = this.item(); st.it = n;
  },
  next(G) { G = G || window.__G; stopTimer(); this.init(G); },
  pts(G) { return 1; },
  view(G) {
    const st = G.st, sd = st.side ? sideById(st.side) : null, m = this.mult(st.combo);
    if (!st.go) return turnBanner(sd, 'Your 60 seconds') + '<div class="q">Speed Round</div><p class="note" style="max-width:40em;margin:0 auto">Questions pop up one after another. Say your answer out loud, and the host taps the one you said. Get 3 in a row for double points and 6 in a row for triple. A wrong answer resets your streak.</p><div class="row" style="justify-content:center;margin-top:1em"><button class="btn main big2" data-a="spgo">Start the clock ▶</button></div>';
    if (st.done) return '<div class="q">Time! ' + esc(sd ? sname(sd) : 'You') + ' scored</div><div class="big">' + st.pts + '</div><p class="note">' + st.got + ' right, ' + st.miss + ' wrong. Best streak: ' + st.best + '. ' + (sd ? 'Already added to the scoreboard.' : '') + '</p>';
    const it = st.it, fl = st.flash;
    return turnBanner(sd, 'Answer fast!') +
      '<div class="combo c' + m + '"><b>x' + m + '</b><div class="cbar">' + [1,2,3,4,5,6].map(k => '<i class="' + (st.combo >= k ? 'on' : '') + '"></i>').join('') + '</div><span>' + st.combo + ' in a row</span></div>' +
      '<div class="q" style="animation:pop .25s">' + esc(it.q) + '</div>' + (it.big ? '<div class="big" style="font-size:1.6em">' + esc(it.big) + '</div>' : '') +
      '<div class="spch">' + it.c.map((c, i) => '<button class="btn main" data-a="spans" data-v="' + i + '">' + esc(c) + '</button>').join('') + '</div>' +
      '<div class="spfl">' + (fl ? (fl.ok ? '<span class="ok">+' + fl.m + '</span>' : '<span class="no">✗ It was ' + esc(fl.a) + '</span>') : '') + '</div>' +
      '<div class="note">' + st.pts + ' points so far</div>';
  },
  controls(G) {
    const st = G.st;
    if (!st.go) return '';
    if (st.done) return '<button class="btn main" data-a="next">' + (roundsLeft() <= 0 ? 'See who won ▶' : 'Next turn ▶') + '</button>';
    return '<button class="btn" data-a="spans" data-v="-1">Skip</button>';
  }
};

// ---- Family Feud ----
ENG.feud = {
  norm: t => String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\b(the|a|an|my|our)\b/g, '').replace(/\s+/g, ' ').trim(),
  groups(qi) {
    const a = S.feud[qi] || {}, m = {};
    Object.values(a).forEach(t => { const k = this.norm(t); if (!k) return; (m[k] = m[k] || { k, t, n: 0 }).n++; });
    return Object.values(m).sort((x, y) => y.n - x.n);
  },
  init(G) { G.st = { m: 'menu' }; },
  next(G) { G = G || window.__G; G.st = { m: 'menu' }; },
  pts(G) { return G.st.m === 'play' ? G.st.bank || 1 : 1; },
  view(G) {
    const st = G.st;
    if (st.m === 'menu') {
      const fp = S.players.filter(p => !p.hidden && (S.present.includes(p.id) || Object.values(S.feud).some(a => a && a[p.id])));
      const done = fp.filter(p => D.feud.every((q, qi) => (S.feud[qi] || {})[p.id]));
      const ready = D.feud.map((q, qi) => [qi, Object.keys(S.feud[qi] || {}).length]).filter(x => x[1] >= 2);
      return '<div class="q">Family Feud: Our House</div><p class="note">Step 1: everyone takes the survey on this laptop (no peeking). Step 2: play! Answers people gave the most count the most.</p>' +
        '<h3 style="margin-top:1em;font-size:1em">Take the survey</h3><div class="row" style="justify-content:center;margin-top:.4em">' + fp.map(p => '<button class="pcard' + (done.includes(p) ? ' on' : '') + '" style="--c:' + p.color + ';width:7em" data-a="fsurvey" data-v="' + p.id + '">' + av(p) + '<b>' + esc(p.name) + '</b><small>' + (done.includes(p) ? 'Done' : 'Tap to start') + '</small></button>').join('') + '</div>' +
        '<h3 style="margin-top:1em;font-size:1em">Play a question (' + ready.length + ' ready)</h3><div class="row" style="justify-content:center;margin-top:.4em;max-width:60em">' + (ready.length ? ready.map(r => '<button class="btn sm" data-a="fplay" data-v="' + r[0] + '">' + esc(D.feud[r[0]]) + '</button>').join('') : '<span class="mut">Needs at least two people to answer the survey first.</span>') + '</div>';
    }
    if (st.m === 'survey') {
      const p = P(st.p), q = D.feud[st.qi];
      return '<div class="meta"><span class="tag">Only ' + esc(p.name) + ' looks! Question ' + (st.qi + 1) + ' of ' + D.feud.length + '</span></div><div class="q">' + esc(q) + '</div>' +
        '<form id="fform" style="display:flex;gap:.5em;margin-top:1em;width:100%;max-width:700px"><input id="fin" autocomplete="off" style="flex:1;padding:.5em .8em;border-radius:.6em;border:0" placeholder="Type your answer" value="' + esc((S.feud[st.qi] || {})[st.p] || '') + '"><button class="btn main" type="submit">Next</button></form>';
    }
    const g = this.groups(st.qi);
    return '<div class="q qs">' + esc(D.feud[st.qi]) + '</div><div class="fb">' + g.slice(0, 8).map((x, k) => {
      const open = st.open.includes(x.k);
      return '<button class="fs' + (open ? '' : ' hid') + '" data-n="' + (k + 1) + '" data-a="fslot" data-v="' + esc(x.k) + '">' + (open ? '<span>' + esc(x.t) + '</span><span>' + x.n + '</span>' : '') + '</button>'; }).join('') + '</div>' +
      (st.x ? '<div class="strikes">' + 'X'.repeat(st.x) + '</div>' : '') +
      '<form id="fguess" style="display:flex;gap:.5em;margin-top:1em;width:100%;max-width:600px"><input id="fgi" autocomplete="off" style="flex:1;padding:.5em .8em;border-radius:.6em;border:0" placeholder="Type a guess"><button class="btn main" type="submit">Guess</button></form>' +
      '<p class="note">Points in the bank: ' + (st.bank || 0) + '. Three strikes and the other side can steal.</p>';
  },
  guess(G, t) {
    const st = G.st, k = this.norm(t), g = this.groups(st.qi);
    const hit = g.find(x => x.k === k || (k.length > 2 && (x.k.includes(k) || k.includes(x.k))));
    if (hit && !st.open.includes(hit.k)) { st.open.push(hit.k); st.bank = (st.bank || 0) + hit.n; sfx.ding(); }
    else { st.x = Math.min(3, (st.x || 0) + 1); sfx.buzz(); }
  },
  controls(G) {
    const st = G.st;
    if (st.m === 'play') return (st.bank ? sides().map(s => '<button class="btn sm" style="border-color:' + s.color + '" data-a="fbank" data-v="' + s.id + '">Bank to ' + esc(s.name) + '</button>').join('') : '') + '<button class="btn" data-a="fstrike">Strike X</button><button class="btn sm" data-a="fall">Reveal all</button><button class="btn main" data-a="next">Back to Feud menu</button>';
    if (st.m === 'survey') return '<button class="btn sm" data-a="next">Stop survey</button>';
    return '';
  }
};


// ---- Hot Potato (hidden timer) ----
ENG.potato = {
  init(G) { this.next(G); },
  next(G) { G = G || window.__G; const L = D.potato, i = PRACTICE ? rnd(L.length) : pickIdx('potato', L, false); G.st = { cat: PRACTICE ? 'Practice category ' + ((G.st.n || 0) + 1) : L[i], live: false, boom: false, burned: null, n: (G.st.n || 0) + 1 }; },
  start(G) {
    const st = G.st; if (st.live || st.boom) return; st.live = true; const len = 20000 + rnd(40000), t0 = Date.now(); st.t0 = t0;
    const loop = () => { if (!G || G.st !== st || !st.live) return; const el = Date.now() - t0, left = len - el;
      if (left <= 0) { st.live = false; st.boom = true; sfx.boom(); noiseHit(1.2, 0, .5, 0, 'lowpass', 600); flash('BOOM!'); roundDone(); render(); return; }
      const gap = Math.max(110, Math.min(900, left / 14)); tone(left < 6000 ? 1500 : 1100, .04, 'square', .07); st.h = setTimeout(loop, gap); };
    loop();
  },
  stop(G) { if (G && G.st) { G.st.live = false; clearTimeout(G.st.h); } },
  burn(G, sid) { const st = G.st; if (!st.boom || st.burned) return; st.burned = sid; if (M) M.sides.forEach(s => { if (s.id !== sid) awardQuiet(s.id, 1); }); sfx.sad(); },
  view(G) {
    const st = G.st;
    if (st.boom) return '<div class="boom">💥</div><div class="q">BOOM!</div>' + (st.burned ? '<p class="note">' + esc(sideById(st.burned).name) + ' got burned. Everyone else +1.</p>' : '<p class="note">Who was holding it?</p><div class="row" style="justify-content:center">' + sides().map(s => '<button class="btn" style="border-color:' + s.color + '" data-a="pburn" data-v="' + s.id + '">' + esc(s.name) + '</button>').join('') + '</div>');
    return '<div class="meta"><span class="tag">Round ' + st.n + '</span></div><div class="q qs">Name something in this category, then pass it on</div><div class="q" style="margin-top:.4em;font-size:clamp(2em,5vw,4.4em)">' + esc(st.cat) + '</div>' +
      (st.live ? '<div class="potato live">🥔</div><p class="note">Keep it moving! It could blow up any second...</p>' : '<div class="potato">🥔</div><p class="note">Grab something to pass around, then hit Start.</p>');
  },
  controls(G) { const st = G.st; if (st.boom) return st.burned ? '<button class="btn main" data-a="next">' + (roundsLeft() <= 0 ? 'See who won ▶' : 'Next round ▶') + '</button>' : ''; return st.live ? '' : '<button class="btn main big2" data-a="pstart2">Start!</button><button class="btn sm" data-a="next">New category</button>'; },
  noTimer: true
};

// ---- What's Missing? ----
ENG.missing = {
  init(G) { this.next(G); },
  next(G) {
    G = G || window.__G; const n = (G.st.n || 0) + 1, count = Math.min(14, 6 + n), items = shuffle(D.missing).slice(0, count), gone = items[rnd(items.length)];
    G.st = { n, items, gone, phase: 'ready', after: shuffle(items.filter(x => x !== gone)), rev: false };
  },
  study(G) {
    const st = G.st; st.phase = 'study'; st.left = 10; sfx.whoosh();
    const tick = () => { if (!G || G.st !== st || st.phase !== 'study') return; st.left--; if (st.left <= 0) { st.phase = 'hide'; sfx.whoosh(); render(); setTimeout(() => { if (G && G.st === st) { st.phase = 'guess'; sfx.reveal(); render(); } }, 1600); return; } if (st.left <= 3) sfx.tick(); const el = $('#mleft'); if (el) el.textContent = st.left; st.h = setTimeout(tick, 1000); };
    st.h = setTimeout(tick, 1000);
  },
  reveal(G) { G.st.rev = true; sfx.reveal(); roundDone(); },
  view(G) {
    const st = G.st, cs = curSide();
    const grid = (arr, hole) => '<div class="mgrid">' + arr.map(x => '<span>' + x + '</span>').join('') + (hole ? '<span class="hole">' + (st.rev ? st.gone : '?') + '</span>' : '') + '</div>';
    if (st.phase === 'ready') return turnBanner(cs) + '<div class="q">Round ' + st.n + ': ' + st.items.length + ' things</div><p class="note">You get 10 seconds to memorize them. Ready?</p>';
    if (st.phase === 'study') return '<div class="q qs">Memorize! <span id="mleft">' + st.left + '</span></div>' + grid(st.items);
    if (st.phase === 'hide') return '<div class="q">Close your eyes...</div><div class="mcurtain"></div>';
    return (cs && !st.rev ? turnBanner(cs) : '') + '<div class="q qs">' + (st.rev ? 'It was...' : 'What\'s missing?') + '</div>' + grid(st.after, true);
  },
  controls(G) {
    const st = G.st, cs = curSide();
    if (st.phase === 'ready') return '<button class="btn main big2" data-a="mstudy">Show them!</button>';
    if (st.phase !== 'guess') return '';
    if (st.rev) return '<button class="btn main" data-a="next">Next round ▶</button>';
    return (cs ? '<button class="btn main" data-a="tgot">' + esc(sname(cs)) + ' got it ✓</button><button class="btn alt" data-a="tmiss">Missed ✗</button>' : '') + '<button class="btn' + (cs ? '' : ' main') + '" data-a="reveal">Reveal</button>';
  }
};

// ---- Scattergories ----
ENG.scatt = {
  init(G) { this.next(G); },
  next(G) { G = G || window.__G; const L = D.scatt; G.st = { letter: L.letters[rnd(L.letters.length)], cats: shuffle(L.cats).slice(0, 6), started: false, done: false, n: (G.st.n || 0) + 1 }; },
  countNext: true,
  start(G) { const st = G.st; st.started = true; sfx.fanfare(); startTimer(90, () => { st.done = true; }); },
  view(G) {
    const st = G.st;
    return '<div class="meta"><span class="tag">Round ' + st.n + '</span></div><div class="sletter">' + esc(st.letter) + '</div>' +
      '<ol class="scats">' + st.cats.map((c, i) => '<li style="animation-delay:' + i * .08 + 's">' + esc(c) + '</li>').join('') + '</ol>' +
      '<p class="note">' + (st.done ? 'Pencils down! Read your answers out loud. +1 for every answer nobody else wrote.' : st.started ? 'Write one answer for each, all starting with ' + esc(st.letter) + '!' : 'Grab paper and a pen. Everyone writes their own answers.') + '</p>';
  },
  controls(G) { const st = G.st; return !st.started ? '<button class="btn main big2" data-a="sstart">Start 90 seconds</button><button class="btn sm" data-a="next">New letter</button>' : st.done ? '<button class="btn main" data-a="next">' + (roundsLeft() <= 1 ? 'See who won ▶' : 'Next round ▶') + '</button>' : '<button class="btn sm" data-a="sdone">Everyone\'s done</button>'; }
};

// ---- phones: buzzer buttons, Big Fat Liar on phones ----
function buzzCtl(G) {
  const inp = G.inp; if (!inp || inp.kind !== 'buzz' || !inp.buzz.length || inp.open === false) return '';
  const p = P(inp.buzz[0]); return '<button class="btn main" data-a="bright">' + esc(p.name) + ' got it ✓</button><button class="btn alt" data-a="bwrong">Wrong ✗ (others can buzz)</button><button class="btn sm" data-a="reveal">Reveal</button>';
}
function liarShow(G) {
  const it = G.st.it, inp = G.inp, truth = normAns(it.a), opts = [];
  G.st.lauto = [];
  Object.entries(inp.ans).forEach(([pid, t]) => { if (normAns(t) === truth) G.st.lauto.push(pid); else if (!opts.some(o => normAns(o.t) === normAns(t))) opts.push({ id: 'f' + pid, t: String(t), by: pid }); else opts.find(o => normAns(o.t) === normAns(t)).also = (opts.find(o => normAns(o.t) === normAns(t)).also || []).concat(pid); });
  opts.push({ id: 'truth', t: it.a, by: null });
  G.inp = newInp('vote', { prompt: 'Which one is REAL?', sub: it.big, opts: shuffle(opts), lvote: true, change: false });
  sfx.reveal();
}
function liarReveal(G) {
  const inp = G.inp; if (!inp || !inp.lvote || inp.scored) return; inp.scored = true; inp.open = false;
  const tally = {}; inp.opts.forEach(o => tally[o.id] = []);
  Object.entries(inp.ans).forEach(([pid, v]) => { (tally[v] = tally[v] || []).push(pid); });
  const pts = {};
  const add = (pid, n) => { const sid = sideOf(pid); if (sid) pts[sid] = (pts[sid] || 0) + n; };
  (tally.truth || []).forEach(pid => add(pid, 2));
  (G.st.lauto || []).forEach(pid => add(pid, 2));
  inp.opts.forEach(o => { if (!o.by) return; const fooled = (tally[o.id] || []).filter(v => sideOf(v) !== sideOf(o.by)).length; if (fooled) { add(o.by, fooled); (o.also || []).forEach(x => add(x, fooled)); } });
  Object.entries(pts).forEach(([sid, n]) => awardQuiet(sid, n));
  inp.tally = tally; inp.pts = pts; G.st.rev = true; roundDone(); sfx.reveal();
  inp.result = pid => { const sid = sideOf(pid); return pts[sid] ? '+' + pts[sid] + ' points!' : 'No points this time'; };
}
function liarView(G) {
  const it = G.st.it, inp = G.inp;
  let h = '';
  if (inp.liar) return '<p class="note">Everyone: write a FAKE answer on your phone that sounds real.</p>';
  h += '<div class="lopts">' + inp.opts.map((o, i) => { const t = inp.tally ? inp.tally[o.id] || [] : [];
    return '<div class="lopt' + (inp.tally && !o.by ? ' real' : '') + '"><span class="n">' + 'ABCDEFGHIJ'[i] + '</span><b>' + esc(o.t) + '</b>' + (inp.tally ? '<span class="who">' + (o.by ? 'Fake by ' + esc(P(o.by).name) : 'THE REAL ANSWER') + '</span><span class="votes">' + t.map(pid => av(P(pid), '1.5em')).join('') + '</span>' : '') + '</div>'; }).join('') + '</div>';
  if (inp.tally && G.st.lauto && G.st.lauto.length) h += '<p class="note">' + G.st.lauto.map(x => esc(P(x).name)).join(', ') + ' wrote the real answer! +2</p>';
  if (inp.pts) h += '<p class="note">' + Object.entries(inp.pts).map(([sid, n]) => esc(sideById(sid).name) + ' +' + n).join(' · ') + '</p>';
  return h;
}
function liarCtl(G) {
  const inp = G.inp;
  if (inp.liar) return '<button class="btn main" data-a="lshow">' + (allIn(inp) ? 'Show the answers ▶' : 'Show the answers now') + '</button><button class="btn sm" data-a="next">Skip</button>';
  if (!inp.tally) return '<button class="btn main" data-a="lrev">' + (allIn(inp) ? 'Reveal ▶' : 'Reveal now') + '</button>';
  return '<button class="btn main" data-a="next">Next ▶</button>';
}


// ============ PHONE-ONLY GAMES ============
const needPhones = G => phonesOn() ? '' : '<div class="q">Everyone needs their phone for this one!</div><p class="note">Scan the QR code on the home screen, or go to the site on your phone and tap "Join on my phone". Then come back here.</p>' + (RCODE ? '<div class="rbox" style="margin-top:1em">' + '<div class="qr">' + qrSVG(SITE + '#join=' + RCODE) + '</div><div><b>Join code</b><em>' + RCODE + '</em></div></div>' : '');
const phoneIds = () => Object.keys(PH.pl).filter(inMatch);
const pick1 = (key, list) => PRACTICE ? rnd(list.length) : pickIdx(key, list, false);

// ---- Quip Clash ----
ENG.quip = {
  init(G) { this.next(G); },
  next(G) { G = G || window.__G; const L = D.quips, i = pick1('quip', L); G.st = { n: (G.st.n || 0) + 1, q: PRACTICE ? 'Practice prompt ' + ((G.st.n || 0) + 1) : L[i], ph: 'write' }; G.inp = phonesOn() ? newInp('text', { prompt: G.st.q, phone: { max: 60 } }) : null; },
  vote(G) { const a = G.inp; if (!a) return; const opts = shuffle(Object.entries(a.ans).map(([pid, t]) => ({ id: 'q' + pid, t: String(t), by: pid }))); if (opts.length < 2) return toast('Need at least 2 answers'); G.st.opts = opts; G.st.ph = 'vote'; G.inp = newInp('vote', { prompt: 'Vote for the funniest!', sub: G.st.q, opts }); sfx.reveal(); },
  reveal(G) {
    const a = G.inp; if (!a || a.scored) return; a.scored = true; a.open = false; G.st.ph = 'done';
    const tally = {}; G.st.opts.forEach(o => tally[o.id] = []); Object.entries(a.ans).forEach(([pid, v]) => (tally[v] = tally[v] || []).push(pid));
    const voters = Object.keys(a.ans).length;
    G.st.opts.forEach(o => { const n = tally[o.id].length; o.votes = tally[o.id]; let pts = n; if (n && voters > 1 && n === voters - (a.ans[o.by] != null ? 1 : 0) && n >= 2) { pts += 2; o.sweep = true; } o.pts = pts; if (pts) awardQuiet(sideOf(o.by), pts); });
    G.st.opts.sort((x, y) => y.votes.length - x.votes.length); roundDone(); sfx.fanfare();
    const best = G.st.opts[0]; if (best && best.sweep) setTimeout(() => announce('CLEAN SWEEP!', P(best.by).name), 300);
    a.result = pid => { const o = G.st.opts.find(x => x.by === pid); return o ? (o.pts ? '+' + o.pts + ' points!' : 'No votes this time') : 'Look at the TV!'; };
  },
  view(G) {
    const st = G.st, np = needPhones(G); if (np) return np;
    let h = '<div class="meta"><span class="tag">Round ' + st.n + '</span></div><div class="q">' + esc(st.q) + '</div>';
    if (st.ph === 'write') return h + '<p class="note">Write the funniest answer on your phone!</p>';
    return h + '<div class="lopts">' + st.opts.map((o, i) => '<div class="lopt' + (st.ph === 'done' && i === 0 && o.votes.length ? ' real' : '') + '"><span class="n">' + 'ABCDEFGHIJ'[i] + '</span><b>' + esc(o.t) + '</b>' + (st.ph === 'done' ? '<span class="who">' + esc(P(o.by).name) + (o.pts ? ' +' + o.pts : '') + (o.sweep ? ' SWEEP!' : '') + '</span><span class="votes">' + o.votes.map(p => av(P(p), '1.5em')).join('') + '</span>' : '') + '</div>').join('') + '</div>';
  },
  controls(G) { const st = G.st; if (!phonesOn()) return ''; if (st.ph === 'write') return '<button class="btn main" data-a="qvote">Time to vote' + (allIn(G.inp) ? ' ▶' : ' now') + '</button><button class="btn sm" data-a="next">New prompt</button>'; if (st.ph === 'vote') return '<button class="btn main" data-a="qrev">Show results' + (allIn(G.inp) ? ' ▶' : ' now') + '</button>'; return '<button class="btn main" data-a="next">' + (roundsLeft() <= 0 ? 'See who won ▶' : 'Next round ▶') + '</button>'; }
};

// ---- Draw & Guess ----
ENG.drawg = {
  init(G) { this.next(G); },
  next(G) {
    G = G || window.__G; const ids = phoneIds(); const n = (G.st.n || 0) + 1;
    const artist = ids.length ? ids[(n - 1) % ids.length] : null, L = D.drawPrompts, i = pick1('drawg', L);
    G.st = { n, artist, word: PRACTICE ? 'Practice drawing ' + n : L[i], ph: 'draw', strokes: null };
    G.inp = artist ? newInp('draw', { only: [artist], phone: { word: G.st.word, secs: 75 }, onAns: (pid, v) => { G.st.strokes = v; this.guess(G); render(); } }) : null;
    if (artist) startTimer(75, () => { if (G.st.ph === 'draw') { toast('Time\'s up! Showing what they drew'); G.st.strokes = G.st.strokes || []; this.guess(G); } });
  },
  guess(G) { stopTimer(); G.st.ph = 'guess'; G.inp = newInp('text', { prompt: 'What is this a drawing of?', phone: { max: 40 }, only: phoneIds().filter(p => p !== G.st.artist) }); sfx.reveal(); },
  vote(G) {
    const a = G.inp, truth = normAns(G.st.word), opts = []; G.st.auto = [];
    Object.entries(a.ans).forEach(([pid, t]) => { if (normAns(t) === truth) G.st.auto.push(pid); else if (!opts.some(o => normAns(o.t) === normAns(t))) opts.push({ id: 'g' + pid, t: String(t), by: pid }); });
    opts.push({ id: 'truth', t: G.st.word, by: null }); G.st.opts = shuffle(opts); G.st.ph = 'vote';
    G.inp = newInp('vote', { prompt: 'Which one is the REAL title?', opts: G.st.opts, only: phoneIds().filter(p => p !== G.st.artist) }); sfx.reveal();
  },
  reveal(G) {
    const a = G.inp; if (!a || a.scored) return; a.scored = true; a.open = false; G.st.ph = 'done';
    const tally = {}; G.st.opts.forEach(o => tally[o.id] = []); Object.entries(a.ans).forEach(([pid, v]) => (tally[v] = tally[v] || []).push(pid));
    const pts = {}, add = (pid, n) => { const s = sideOf(pid); if (s) pts[s] = (pts[s] || 0) + n; };
    G.st.auto.forEach(pid => { add(pid, 2); add(G.st.artist, 1); });
    (tally.truth || []).forEach(pid => { add(pid, 2); add(G.st.artist, 1); });
    G.st.opts.forEach(o => { o.votes = tally[o.id] || []; if (o.by) o.votes.forEach(() => add(o.by, 1)); });
    Object.entries(pts).forEach(([s, n]) => awardQuiet(s, n)); G.st.pts = pts; roundDone(); sfx.fanfare();
    a.result = pid => { const s = sideOf(pid); return pts[s] ? '+' + pts[s] + ' points!' : 'No points this time'; };
  },
  view(G) {
    const st = G.st, np = needPhones(G); if (np) return np;
    if (st.ph === 'draw') return turnBanner(sideById(sideOf(st.artist)), 'Drawing on their phone...') + '<div class="q">' + esc(P(st.artist).name) + ' is drawing!</div><p class="note">No peeking at their phone.</p>';
    let h = '<div class="dwrap">' + drawSVG(st.strokes, 'min(52vh,30em)') + '<div class="dside">';
    if (st.ph === 'guess') h += '<div class="q qs">What is it?</div><p class="note">Type your guess on your phone. A good fake can fool people too!</p>';
    else h += '<div class="lopts">' + st.opts.map((o, i) => '<div class="lopt' + (st.ph === 'done' && !o.by ? ' real' : '') + '"><span class="n">' + 'ABCDEFGHIJ'[i] + '</span><b>' + esc(o.t) + '</b>' + (st.ph === 'done' ? '<span class="who">' + (o.by ? esc(P(o.by).name) : 'REAL') + '</span><span class="votes">' + o.votes.map(p => av(P(p), '1.4em')).join('') + '</span>' : '') + '</div>').join('') + '</div>' + (st.ph === 'done' && st.auto.length ? '<p class="note">' + st.auto.map(x => esc(P(x).name)).join(', ') + ' guessed it exactly! +2</p>' : '');
    return h + '</div></div><p class="mut" style="font-size:.8em">Drawn by ' + esc(P(st.artist).name) + '</p>';
  },
  controls(G) { const st = G.st; if (!phonesOn()) return ''; if (st.ph === 'draw') return '<button class="btn sm" data-a="dgskip">Skip (show what they have)</button><button class="btn sm" data-a="next">Different artist</button>'; if (st.ph === 'guess') return '<button class="btn main" data-a="dgvote">Time to vote' + (allIn(G.inp) ? ' ▶' : ' now') + '</button>'; if (st.ph === 'vote') return '<button class="btn main" data-a="dgrev">Reveal' + (allIn(G.inp) ? ' ▶' : ' now') + '</button>'; return '<button class="btn main" data-a="next">' + (roundsLeft() <= 0 ? 'See who won ▶' : 'Next artist ▶') + '</button>'; },
  noTimerBtns: true
};

// ---- Secret Imposter ----
ENG.imposter = {
  init(G) { this.next(G); },
  next(G) {
    G = G || window.__G; const ids = phoneIds(), set = D.imposter[rnd(D.imposter.length)];
    G.st = { n: (G.st.n || 0) + 1, cat: set.c, word: PRACTICE ? 'Practice word' : set.w[rnd(set.w.length)], imp: ids.length ? ids[rnd(ids.length)] : null, order: shuffle(ids), ph: 'clues' };
    G.inp = null;
  },
  privateFor(G, pid) { const st = G.st; if (st.ph !== 'clues' || !st.imp || !phoneIds().includes(pid)) return null; return pid === st.imp ? { k: 'secret', title: 'You are the IMPOSTER 🤫', word: '???', sub: 'The category is ' + st.cat + '. Blend in!' } : { k: 'secret', title: 'The secret word (' + st.cat + '):', word: st.word, sub: 'Give a one-word hint. Don\'t make it too easy!' }; },
  vote(G) { const st = G.st; st.ph = 'vote'; G.inp = newInp('choice', { prompt: 'Who is the Imposter?', phone: { opts: st.order.map(p => P(p).name) } }); sfx.reveal(); },
  reveal(G) {
    const st = G.st, a = G.inp; if (!a || a.scored) return; a.scored = true; a.open = false; st.ph = 'done';
    const cnt = {}; Object.values(a.ans).forEach(v => cnt[v] = (cnt[v] || 0) + 1);
    const top = Math.max(0, ...Object.values(cnt)), leaders = Object.keys(cnt).filter(k => cnt[k] === top), impName = P(st.imp).name;
    st.caught = leaders.length === 1 && leaders[0] === impName; st.cnt = cnt;
    if (st.caught) { st.order.filter(p => p !== st.imp).forEach(p => awardQuiet(sideOf(p), 1)); sfx.fanfare(); announce('CAUGHT!', impName + ' was the Imposter'); }
    else { awardQuiet(sideOf(st.imp), 2); sfx.sad(); announce('GOT AWAY!', impName + ' was the Imposter'); }
    roundDone(); a.result = pid => pid === st.imp ? (st.caught ? 'They caught you!' : 'You got away! +2') : (st.caught ? 'Caught them! +1' : 'The Imposter got away...');
  },
  view(G) {
    const st = G.st, np = needPhones(G); if (np) return np;
    if (st.ph === 'clues') return '<div class="meta"><span class="tag">Round ' + st.n + '</span><span class="tag">Category: ' + esc(st.cat) + '</span></div><div class="q">Check your phone!</div><p class="note">Everyone has the secret word except the Imposter. Go in this order and each say ONE hint word:</p><div class="order">' + st.order.map((p, i) => '<span>' + (i + 1) + av(P(p), '2em') + esc(P(p).name) + '</span>').join('') + '</div><p class="note">You can go around twice if nobody\'s sure yet.</p>';
    if (st.ph === 'vote') return '<div class="q">Who is the Imposter?</div><p class="note">Vote on your phone!</p>';
    return '<div class="q">' + (st.caught ? 'CAUGHT!' : 'They got away!') + '</div><div class="buzzbn" style="--c:' + P(st.imp).color + '">' + av(P(st.imp), '2.4em') + '<b>' + esc(P(st.imp).name) + ' was the Imposter</b></div><div class="ans">The word was: ' + esc(st.word) + '</div>' +
      '<div class="tally">' + st.order.map(p => { const n = st.cnt[P(p).name] || 0; return '<div class="trow"><b>' + esc(P(p).name) + '</b><div class="tbar"><i style="width:' + (n / Math.max(1, ...Object.values(st.cnt)) * 100) + '%"></i></div><span>' + n + ' vote' + (n === 1 ? '' : 's') + '</span></div>'; }).join('') + '</div>' + (st.stole ? '<p class="note">' + esc(P(st.imp).name) + ' guessed the word and stole +2!</p>' : '');
  },
  controls(G) { const st = G.st; if (!phonesOn()) return ''; if (st.ph === 'clues') return '<button class="btn main" data-a="ivote">Time to vote ▶</button><button class="btn sm" data-a="next">New word</button>'; if (st.ph === 'vote') return '<button class="btn main" data-a="irev">Reveal' + (allIn(G.inp) ? ' ▶' : ' now') + '</button>'; return (st.caught && !st.stole ? '<button class="btn alt" data-a="isteal">' + esc(P(st.imp).name) + ' guessed the word (+2)</button>' : '') + '<button class="btn main" data-a="next">' + (roundsLeft() <= 0 ? 'See who won ▶' : 'Next round ▶') + '</button>'; }
};

// ---- Family Meter ----
ENG.meter = {
  init(G) { this.next(G); },
  next(G) { G = G || window.__G; const L = D.meter, i = pick1('meter', L); G.st = { n: (G.st.n || 0) + 1, q: PRACTICE ? 'Practice question ' + ((G.st.n || 0) + 1) : L[i], ph: 'rate' }; G.inp = phonesOn() ? newInp('slider', { prompt: G.st.q, sub: 'Your honest rating', phone: { min: 1, max: 10, lo: '1 = not at all', hi: '10 = totally' } }) : null; },
  guess(G) { const st = G.st; st.rates = Object.assign({}, G.inp.ans); if (!Object.keys(st.rates).length) return toast('Nobody rated yet'); st.avg = Math.round(Object.values(st.rates).reduce((x, y) => x + +y, 0) / Object.values(st.rates).length * 10) / 10; st.ph = 'guess'; G.inp = newInp('slider', { prompt: 'Guess the family\'s AVERAGE', sub: st.q, phone: { min: 1, max: 10, lo: '1', hi: '10' } }); sfx.reveal(); },
  reveal(G) {
    const st = G.st, a = G.inp; if (!a || a.scored) return; a.scored = true; a.open = false; st.ph = 'done';
    st.guesses = Object.entries(a.ans).map(([pid, v]) => [pid, +v, Math.abs(+v - st.avg)]).sort((x, y) => x[2] - y[2]);
    const d = [...new Set(st.guesses.map(x => x[2]))];
    st.guesses.forEach(g => { g[3] = g[2] === d[0] ? 2 : g[2] === d[1] ? 1 : 0; if (g[3]) awardQuiet(sideOf(g[0]), g[3]); });
    roundDone(); sfx.fanfare(); a.result = pid => { const g = st.guesses.find(x => x[0] === pid); return g && g[3] ? '+' + g[3] + ' points!' : 'Not quite'; };
  },
  view(G) {
    const st = G.st, np = needPhones(G); if (np) return np;
    let h = '<div class="meta"><span class="tag">Round ' + st.n + '</span></div><div class="q">' + esc(st.q) + '</div>';
    if (st.ph === 'rate') return h + '<p class="note">Rate it 1 to 10 on your phone. Be honest, nobody sees it yet.</p>';
    if (st.ph === 'guess') return h + '<p class="note">Everyone rated it. Now guess the family\'s average!</p>';
    const scale = '<div class="meterb">' + [1,2,3,4,5,6,7,8,9,10].map(k => '<div><span>' + Object.entries(st.rates).filter(([p, v]) => +v === k).map(([p]) => av(P(p), '1.6em')).join('') + '</span><b>' + k + '</b></div>').join('') + '<i style="left:' + ((st.avg - 1) / 9 * 100) + '%"><em>' + st.avg + '</em></i></div>';
    return h + scale + '<p class="note">Family average: <b>' + st.avg + '</b></p><div class="glist">' + st.guesses.map(g => '<span class="' + (g[3] ? 'w' : '') + '">' + av(P(g[0]), '1.5em') + esc(P(g[0]).name) + ' guessed <b>' + g[1] + '</b>' + (g[3] ? ' +' + g[3] : '') + '</span>').join('') + '</div>';
  },
  controls(G) { const st = G.st; if (!phonesOn()) return ''; if (st.ph === 'rate') return '<button class="btn main" data-a="mguess">Next: guess the average' + (allIn(G.inp) ? ' ▶' : '') + '</button><button class="btn sm" data-a="next">New question</button>'; if (st.ph === 'guess') return '<button class="btn main" data-a="mrev">Reveal' + (allIn(G.inp) ? ' ▶' : ' now') + '</button>'; return '<button class="btn main" data-a="next">' + (roundsLeft() <= 0 ? 'See who won ▶' : 'Next ▶') + '</button>'; }
};

// ---- Rank It ----
ENG.rank = {
  init(G) { this.next(G); },
  next(G) {
    G = G || window.__G; const i = pickIdx('rank', RANKS(), false);
    G.st = { it: RANKS()[i], who: S.present.slice(), k: 0, picks: {}, cur: [], res: null, n: (G.st.n || 0) + 1 };
  },
  tap(G, item) {
    const st = G.st; if (st.cur.includes(item)) return; st.cur.push(item); sfx.tick();
    if (st.cur.length === 5) { st.picks[st.who[st.k]] = st.cur; st.cur = []; st.k++; if (st.k >= st.who.length) this.score(G); }
  },
  score(G) {
    const st = G.st, ids = Object.keys(st.picks), items = st.it.i;
    const avg = items.map(x => [x, ids.reduce((a, p) => a + st.picks[p].indexOf(x), 0) / ids.length]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    const dist = ids.map(p => [p, items.reduce((a, x) => a + Math.abs(st.picks[p].indexOf(x) - avg.indexOf(x)), 0)]).sort((a, b) => a[1] - b[1]);
    st.res = { avg, dist }; sfx.fanfare(); roundDone();
    if (M && dist.length > 1) { awardQuiet(sideOf(dist[0][0]), 2); if (dist.length > 2) awardQuiet(sideOf(dist[1][0]), 1); }
  },
  view(G) {
    const st = G.st;
    if (st.res) return '<div class="q qs">' + esc(st.it.t) + ': the family ranking</div><div class="rk" style="margin-top:.8em">' + st.res.avg.map((x, k) => '<button><span class="n">' + (k + 1) + '</span>' + esc(x) + '</button>').join('') + '</div>' +
      '<p class="note">Closest to the family: <b>' + esc(P(st.res.dist[0][0]).name) + '</b>' + (M && st.res.dist.length > 1 ? ' (+2)' + (st.res.dist.length > 2 ? ', second closest: <b>' + esc(P(st.res.dist[1][0]).name) + '</b> (+1)' : '') : '') + (st.res.dist.length > 1 ? '. Most different: <b>' + esc(P(st.res.dist[st.res.dist.length - 1][0]).name) + '</b>' : '') + '</p>';
    const p = P(st.who[st.k]);
    return '<div class="meta"><span class="tag">' + esc(p.name) + "'s turn. Everyone else look away!</span><span class=\"mut\">" + (st.k + 1) + ' of ' + st.who.length + '</span></div><div class="q qs">' + esc(st.it.t) + '</div><p class="note">Tap from best (1) to worst (5)</p>' +
      '<div class="rk">' + st.it.i.map(x => { const k = st.cur.indexOf(x); return '<button class="' + (k >= 0 ? 'done' : '') + '" data-a="rtap" data-v="' + esc(x) + '"><span class="n">' + (k >= 0 ? k + 1 : '') + '</span>' + esc(x) + '</button>'; }).join('') + '</div>';
  },
  controls(G) { return G.st.res ? '<button class="btn main" data-a="next">Next list ▶</button>' : '<button class="btn sm" data-a="rundo">Undo</button><button class="btn sm" data-a="next">New list</button>'; }
};

// ---- Bracket ----
ENG.bracket = {
  init(G) { this.next(G); },
  next(G) { G = G || window.__G; const i = pickIdx('bracket', BRACKETS(), false), b = BRACKETS()[i]; G.st = { b, round: shuffle(b.i), win: [], m: 0, champ: null, rn: 1 }; },
  pickWin(G, x) {
    const st = G.st; st.win.push(x); st.m++; sfx.ding();
    if (st.m * 2 >= st.round.length) { if (st.win.length === 1) { st.champ = st.win[0]; sfx.fanfare(); flash('CHAMPION!', st.champ); roundDone(); } else { st.round = st.win; st.win = []; st.m = 0; st.rn++; } }
  },
  view(G) {
    const st = G.st, rname = ['','Quarterfinals','Semifinals','The Final'][st.rn];
    if (st.champ) return '<div class="meta"><span class="tag">' + esc(st.b.t) + '</span></div>' + IC.trophy.replace('class="ico"', 'class="ico" style="width:5em;height:5em;color:var(--acc2)"') + '<div class="q">' + esc(st.champ) + '</div><p class="note">The family has spoken.</p>';
    const a = st.round[st.m * 2], b = st.round[st.m * 2 + 1];
    return '<div class="meta"><span class="tag">' + esc(st.b.t) + '</span><span class="mut">' + rname + ', matchup ' + (st.m + 1) + ' of ' + st.round.length / 2 + '</span></div><p class="note" style="margin-bottom:1em">Everybody votes out loud. Tap the winner.</p>' +
      '<div class="mu"><button data-a="bwin" data-v="' + esc(a) + '">' + esc(a) + '</button><span class="vs">VS</span><button data-a="bwin" data-v="' + esc(b) + '">' + esc(b) + '</button></div>';
  },
  controls(G) { return '<button class="btn ' + (G.st.champ ? 'main' : 'sm') + '" data-a="next">New bracket</button>'; }
};

// ---- Presentation Karaoke ----
ENG.karaoke = {
  init(G) { this.next(G); },
  next(G) {
    G = G || window.__G; const K = D.karaoke, pool = M ? M.sides.flatMap(x => x.members) : S.present.length ? S.present : ['D'];
    const pres = pool[(G.st.n || 0) % pool.length];
    const slides = [{ t: 'title', title: K.titles[rnd(K.titles.length)] }];
    const kinds = shuffle(['word','chart','pic','fact','quote','chart2']).slice(0, 4);
    kinds.forEach(k => slides.push({ t: k.replace('2',''), w: K.words[rnd(K.words.length)], f: K.facts[rnd(K.facts.length)], who: K.people[rnd(K.people.length)], pic: K.pics[rnd(K.pics.length)], ch: shuffle(K.chart).slice(0, 4).map(l => [l, 15 + rnd(85)]) }));
    slides.push({ t: 'end' });
    G.st = { pres, slides, k: 0, n: (G.st.n || 0) + 1, started: false };
  },
  view(G) {
    const st = G.st, p = P(st.pres);
    if (!st.started) return av(p, '5em') + '<div class="q" style="margin-top:.4em">' + esc(p.name) + ', you\'re presenting!</div><p class="note">You will see each slide for the first time along with everyone else. Explain it like you made it. Sell it!</p>';
    const s = st.slides[st.k];
    let inner = '';
    if (s.t === 'title') inner = '<h3 style="font-size:clamp(1.6em,4.6vw,4.2em);color:#111">' + esc(s.title) + '</h3><p style="font-size:1.1em;color:#555">Presented by ' + esc(p.name) + ', CEO and Founder</p>';
    if (s.t === 'word') inner = '<div class="huge">' + esc(s.w) + '</div>';
    if (s.t === 'chart') inner = '<h3>' + esc(s.w.charAt(0) + s.w.slice(1).toLowerCase()) + ': the data</h3><div class="bars">' + s.ch.map(c => '<div style="height:' + c[1] + '%"><span>' + esc(c[0]) + '</span></div>').join('') + '</div>';
    if (s.t === 'pic') inner = '<div style="display:flex;align-items:center;gap:6%"><div style="width:35%;color:#2b59ff">' + IC[s.pic].replace('class="ico"', 'style="width:100%;height:auto"') + '</div><div class="huge" style="font-size:clamp(1.6em,5vw,4.5em);text-align:left">' + esc(s.w) + '</div></div>';
    if (s.t === 'fact') inner = '<h3>Fun fact</h3><p style="font-size:clamp(1.2em,3vw,2.6em);font-weight:700">' + esc(s.f) + '</p>';
    if (s.t === 'quote') inner = '<p style="font-size:clamp(1.3em,3.4vw,3em);font-weight:800;font-style:italic">"' + esc(s.f) + '"</p><p style="font-size:1.2em;color:#555">- ' + esc(s.who) + '</p>';
    if (s.t === 'end') inner = '<div class="huge">Questions?</div><p style="text-align:center;color:#555">(No questions.)</p>';
    return '<div class="slide">' + inner + '<div class="sb"></div></div><p class="mut" style="font-size:.7em;margin-top:.4em">Slide ' + (st.k + 1) + ' of ' + st.slides.length + '</p>';
  },
  controls(G) {
    const st = G.st;
    if (!st.started) return '<button class="btn main" data-a="kstart">Start the presentation</button><button class="btn sm" data-a="next">Someone else</button>';
    return (st.k > 0 ? '<button class="btn sm" data-a="kprev">◀</button>' : '') + (st.k < st.slides.length - 1 ? '<button class="btn main" data-a="knext">Next slide ▶</button>' : (M ? '<button class="btn main" data-a="kscore" data-v="2">Great job +2</button><button class="btn" data-a="kscore" data-v="1">Okay +1</button><button class="btn sm" data-a="next">No points</button>' : '<button class="btn main" data-a="next">Next presenter ▶</button>'));
  }
};

// ---- Grudge Match ----
ENG.grudge = {
  pools: ['emoji','more','odd','badplot','roblox','numbers','squad','beforeafter'],
  init(G) { G.st = { sc: { S: 0, H: 0 }, it: null, rev: false, over: null, n: 0 }; this.draw(G); },
  draw(G) { const gid = this.pools[rnd(this.pools.length)], g = gameById(gid); if (PRACTICE) { G.st.it = demoItem(g, G.st.n + 1); } else { const i = pickIdx(gid, g.list, false); G.st.it = g.norm(g.list[i]); } G.st.src = g.name; G.st.rev = false; G.st.n++; },
  next(G) { G = G || window.__G; if (G.st.over) this.init(G); else this.draw(G); },
  win(G, who) {
    const st = G.st; if (st.over) return; st.sc[who]++; sfx.ding();
    if (M) { M.score[who] = st.sc[who]; stat(who, 'pts'); M.rounds++; }
    if (st.sc[who] >= 3) { st.over = who; sfx.fanfare(); setTimeout(() => { if (M && V === 'game' && G && G.g.engine === 'grudge') finishMatch(); }, 1300); }
    else this.draw(G);
  },
  view(G) {
    const st = G.st, s = P('S'), h = P('H');
    let top = '<div style="display:flex;gap:2em;align-items:center;justify-content:center;margin-bottom:.8em">' + av(s, '3.5em') + '<div class="big" style="font-family:var(--hf);font-size:3em">' + st.sc.S + ' - ' + st.sc.H + '</div>' + av(h, '3.5em') + '</div>';
    if (st.over) return top + '<div class="q">' + esc(P(st.over).name) + ' wins!</div>';
    const it = st.it;
    return top + '<div class="meta"><span class="tag">Round ' + st.n + ': ' + esc(st.src) + '</span></div><div class="q qs">' + esc(it.q) + '</div>' + (it.emoji ? '<div class="big">' + esc(it.emoji) + '</div>' : '') + (it.big ? '<div class="q qs" style="margin-top:.4em">' + esc(it.big) + '</div>' : '') +
      (it.c ? '<div class="chs">' + it.c.map(c => '<div class="ch' + (st.rev ? (c === it.a ? ' ok' : ' no') : '') + '">' + esc(c) + '</div>').join('') + '</div>' : '') + (st.rev ? '<div class="ans">' + esc(it.a) + '</div>' : '');
  },
  controls(G) {
    const st = G.st;
    if (st.over) return '<button class="btn main" data-a="next">Rematch</button>';
    return (st.rev ? '' : '<button class="btn" data-a="reveal">Reveal</button>') + ['S','H'].map(x => '<button class="btn main" style="background:' + P(x).color + ';color:#111" data-a="gwin" data-v="' + x + '">Point ' + esc(P(x).name) + '</button>').join('') + '<button class="btn sm" data-a="gskip">New question</button>';
  },
  reveal(G) { G.st.rev = true; sfx.reveal(); },
  noAward: true
};
ENG.grudge.noAward = true;


// ---- phones in the other games ----
(function () {
  const wrap = (eng, name, after) => { const f = ENG[eng][name]; ENG[eng][name] = function (G, ...a) { const r = f.call(this, G, ...a); try { after.call(this, G || window.__G, ...a); } catch (e) { console.warn(e); } return r; }; };
  const wrapOut = (eng, name, before) => { const f = ENG[eng][name]; ENG[eng][name] = function (G, ...a) { const o = before.call(this, G, ...a); return o != null ? o : f.call(this, G, ...a); }; };
  const membersIn = () => M ? M.sides.flatMap(s => s.members) : S.present;

  // social prompt cards
  wrap('prompt', 'next', G => {
    G.inp = null; if (!phonesOn() || !G.st.card) return;
    const c = G.st.card, g = G.g;
    if (g.id === 'twotruths' && c.hot) G.inp = newInp('choice', { prompt: 'Which one was the lie?', promptFor: pid => pid === c.hot ? 'Which one was YOUR lie? (only you see this)' : null, sub: c.big, phone: { opts: ['The 1st one', 'The 2nd one', 'The 3rd one'] } });
    else if (g.whoknows) G.inp = newInp('text', { prompt: 'Your guess', promptFor: pid => pid === c.hot && !c.a ? 'Type your REAL answer (secret)' : null, sub: c.big, phone: { max: 50 } });
    else if (g.id === 'mostlikely') G.inp = newInp('choice', { prompt: 'Who is most likely to...', sub: c.big, phone: { opts: membersIn().map(p => P(p).name) } });
    else if (g.id === 'wyr') { const isWyr = /rather/i.test(c.top); let opts = ['Agree 👍', 'Disagree 👎']; if (isWyr) { const t = c.big.replace(/\?$/, ''), k = t.lastIndexOf(' or '); opts = k > 0 ? [t.slice(0, k), t.slice(k + 4)] : ['The first one', 'The second one']; } G.inp = newInp('choice', { prompt: isWyr ? 'Would you rather...' : 'Hot take', sub: isWyr ? '' : c.big, phone: { opts } }); }
  });
  wrapOut('prompt', 'controls', G => {
    const inp = G.inp; if (!inp || !phonesOn()) return null;
    if (!G.st.tally && !G.st.rev) return (G.g.count ? '<button class="btn alt" data-a="count">3, 2, 1, POINT!</button>' : '') + '<button class="btn main" data-a="ptally">' + (G.g.whoknows ? 'Reveal everyone\'s answers' : 'Show the votes') + (allIn(inp) ? ' ▶' : '') + '</button><button class="btn sm" data-a="next">Skip</button>';
    if (G.g.whoknows && !inp.picked) return '<span class="mut">Who was closest?</span>' + Object.keys(inp.ans).filter(pid => pid !== G.st.card.hot).map(pid => '<button class="btn sm" data-a="wkpick" data-v="' + pid + '">' + esc(P(pid).name) + '</button>').join('') + '<button class="btn sm" data-a="wkpick" data-v="">Nobody</button>';
    return '<button class="btn main" data-a="next">Next ▶</button>';
  });
  wrap('prompt', 'view', () => {});
  const pv = ENG.prompt.view; ENG.prompt.view = function (G) { let h = pv.call(this, G); if (G.inp && G.st.tally) h += tallyHTML(G); return h; };

  // Rank It: everyone ranks on their own phone at the same time
  wrap('rank', 'next', G => { G.inp = null; if (phonesOn() && G.st.it) G.inp = newInp('rank', { prompt: G.st.it.t, phone: { opts: G.st.it.i } }); });
  wrapOut('rank', 'view', G => { if (!G.inp || G.inp.kind !== 'rank' || G.st.res) return null; return '<div class="q qs">' + esc(G.st.it.t) + '</div><p class="note">Everyone: rank these on your phone from best to worst.</p><div class="rk">' + G.st.it.i.map(x => '<button><span class="n">?</span>' + esc(x) + '</button>').join('') + '</div>'; });
  wrapOut('rank', 'controls', G => { if (!G.inp || G.inp.kind !== 'rank' || G.st.res) return null; return '<button class="btn main" data-a="rscore">Score it' + (allIn(G.inp) ? ' ▶' : ' now') + '</button><button class="btn sm" data-a="next">New list</button>'; });

  // Scattergories typed on phones
  wrap('scatt', 'start', G => { G.inp = null; if (phonesOn()) G.inp = newInp('multi', { phone: { letter: G.st.letter, cats: G.st.cats } }); });
  wrap('scatt', 'next', G => { G.inp = null; });
  const sv = ENG.scatt.view; ENG.scatt.view = function (G) { if (G.st.done && G.inp && G.inp.kind === 'multi') { scattScore(G); return '<div class="meta"><span class="tag">Letter ' + esc(G.st.letter) + '</span></div>' + scattTable(G); } return sv.call(this, G); };

  // Heads Up / Charades / Taboo: the word only shows on the right phones
  ENG.words.privateFor = (G, pid) => {
    const st = G.st; if (!st.cat || st.done || !st.side || !M) return null;
    const sd = sideById(st.side), mem = sd.members || [], actor = mem[Math.floor(M.rounds / Math.max(1, M.sides.length)) % Math.max(1, mem.length)];
    const word = Array.isArray(st.word) ? st.word[0] : st.word, banned = Array.isArray(st.word) ? st.word[1] : [];
    if (G.g.taboo) { if (pid === actor) return { k: 'secret', title: 'Get them to say:', word, banned, sub: 'Don\'t say the banned words!' }; if (mem.includes(pid)) return { k: 'wait', msg: P(actor).name + ' is giving clues', sub: 'Guess out loud!' }; return { k: 'secret', title: 'Watch for banned words!', word, banned, sub: 'Yell BUZZ if they say one' }; }
    if (G.g.charades) { if (pid === actor) return { k: 'secret', title: 'Act this out. No talking!', word }; return { k: 'wait', msg: P(actor).name + ' is acting', sub: 'Shout your guesses!' }; }
    if (pid === actor) return { k: 'secret', title: 'You\'re guessing!', word: '🙈', sub: 'Don\'t look at the TV or anyone\'s phone' };
    return { k: 'secret', title: 'Give ' + P(actor).name + ' clues for:', word, sub: 'Don\'t say the word!' };
  };

  // buzzers: Jeopardy, What's Missing, Grudge Match
  wrap('jeop', 'pick', G => { G.inp = phonesOn() ? newInp('buzz', {}) : null; });
  wrap('jeop', 'next', G => { G.inp = null; });
  wrapOut('jeop', 'controls', G => { if (G.st.open && !G.st.rev) { const b = buzzCtl(G); if (b) return b; } return null; });
  const mv = ENG.missing.view; ENG.missing.view = function (G) { if (G.st.phase === 'guess' && !G.st.rev && phonesOn() && !curSide() && (!G.inp || G.inp.qid !== G.st.bq)) { G.inp = newInp('buzz', {}); G.st.bq = G.inp.qid; } if (G.st.phase !== 'guess') G.inp = null; return mv.call(this, G); };
  wrapOut('missing', 'controls', G => { if (G.st.phase === 'guess' && !G.st.rev) { const b = buzzCtl(G); if (b) return b; } return null; });
  wrap('grudge', 'draw', G => { G.inp = phonesOn() ? newInp('buzz', { only: ['S', 'H'] }) : null; });
  wrapOut('grudge', 'controls', G => { if (G.st.over) return null; const b = buzzCtl(G); return b || null; });
})();
function tallyHTML(G) {
  const inp = G.inp, g = G.g;
  if (g.whoknows) { const hot = G.st.card.hot, real = G.st.card.a || inp.ans[hot];
    return (real ? '<div class="ans">' + esc(real) + '</div>' : '') + '<div class="lopts">' + Object.entries(inp.ans).filter(([pid]) => pid !== hot || G.st.card.a).map(([pid, t]) => '<div class="lopt' + (inp.picked === pid ? ' real' : '') + '">' + av(P(pid), '1.8em') + '<b>' + esc(t) + '</b><span class="who">' + esc(P(pid).name) + '</span></div>').join('') + '</div>'; }
  const opts = (inp.phone && inp.phone.opts) || [], cnt = opts.map(o => Object.entries(inp.ans).filter(([pid, v]) => v === o).map(([pid]) => pid)), mx = Math.max(1, ...cnt.map(c => c.length));
  let h = '<div class="tally">' + opts.map((o, i) => '<div class="trow"><b>' + esc(o) + '</b><div class="tbar"><i style="width:' + (cnt[i].length / mx * 100) + '%"></i></div><span class="votes">' + cnt[i].map(pid => av(P(pid), '1.6em')).join('') + '</span></div>').join('') + '</div>';
  if (g.id === 'twotruths' && inp.lie) h += '<p class="note">The lie was <b>' + esc(inp.lie) + '</b>. ' + (inp.ttnote || '') + '</p>';
  return h;
}
function scattScore(G) {
  const inp = G.inp; if (inp.scored) return; inp.scored = true; inp.open = false;
  const L = G.st.letter.toLowerCase(), pids = Object.keys(inp.ans), table = G.st.cats.map((c, i) => { const rows = pids.map(pid => { const t = String((inp.ans[pid] || [])[i] || '').trim(); return { pid, t, n: normAns(t), ok: !!t && normAns(t).startsWith(L) }; }); rows.forEach(r => { r.dup = r.ok && rows.filter(x => x.ok && x.n === r.n).length > 1; r.pt = r.ok && !r.dup; }); return rows; });
  const per = {}; table.forEach(rows => rows.forEach(r => { if (r.pt) per[r.pid] = (per[r.pid] || 0) + 1; }));
  Object.entries(per).forEach(([pid, n]) => { const sid = sideOf(pid); if (sid) awardQuiet(sid, n); });
  inp.table = table; inp.per = per; inp.result = pid => '+' + (per[pid] || 0) + ' points';
}
function scattTable(G) {
  const inp = G.inp, pids = Object.keys(inp.ans);
  if (!pids.length) return '<p class="note">Nobody sent answers.</p>';
  return '<div class="stable"><div class="sr head"><span></span>' + pids.map(pid => '<span>' + av(P(pid), '1.6em') + esc(P(pid).name) + ' <b>+' + (inp.per[pid] || 0) + '</b></span>').join('') + '</div>' +
    G.st.cats.map((c, i) => '<div class="sr"><span class="c">' + esc(c) + '</span>' + inp.table[i].map(r => '<span class="' + (r.pt ? 'pt' : r.t ? 'x' : '') + '">' + esc(r.t || '-') + '</span>').join('') + '</div>').join('') + '</div><p class="note">Green = point. Crossed out = someone else had it too, or it doesn\'t start with ' + esc(G.st.letter) + '.</p>';
}

// ---------- overlays: Rulette + game spinner ----------
function rulette() {
  const rules = shuffle(D.rules).slice(0, 10), n = rules.length, cols = ['#ff4f81','#2ee6d6','#ffcf4a','#8a5cff','#19c37d','#ff7a45'];
  const seg = rules.map((r, i) => { const a0 = i / n * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / n * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2;
    const x0 = 100 + 98 * Math.cos(a0), y0 = 100 + 98 * Math.sin(a0), x1 = 100 + 98 * Math.cos(a1), y1 = 100 + 98 * Math.sin(a1);
    const tx = 100 + 58 * Math.cos(am), ty = 100 + 58 * Math.sin(am);
    return '<path d="M100 100 L' + x0 + ' ' + y0 + ' A98 98 0 0 1 ' + x1 + ' ' + y1 + ' Z" fill="' + cols[i % cols.length] + '" stroke="#111" stroke-width="1"/><text x="' + tx + '" y="' + ty + '" font-size="6.2" font-family="Rubik" font-weight="800" fill="#111" text-anchor="middle" dominant-baseline="middle" transform="rotate(' + (am * 180 / Math.PI) + ' ' + tx + ' ' + ty + ')">' + esc(r.length > 22 ? r.slice(0, 21) + '…' : r) + '</text>'; }).join('');
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = '<div class="ovb"><h2>Rulette</h2><div class="wwrap"><svg class="wheel" viewBox="0 0 200 200">' + seg + '<circle cx="100" cy="100" r="10" fill="#fff"/></svg></div><div class="q qs" id="rres" style="min-height:1.2em"></div><div class="row"><button class="btn main" id="rspin">SPIN</button><button class="btn" id="rclose">Close</button></div></div>';
  document.body.appendChild(o);
  const close = () => { o.remove(); render(); };
  o.querySelector('#rclose').onclick = close;
  o.querySelector('#rspin').onclick = () => {
    const k = rnd(n), wheel = o.querySelector('.wheel');
    const deg = 360 * 6 + (360 - (k + .5) * 360 / n);
    wheel.style.transform = 'rotate(' + deg + 'deg)'; sfx.whoosh(); wheelTicks(deg, n);
    setTimeout(() => { S.rule = rules[k]; save(); o.querySelector('#rres').textContent = rules[k]; sfx.fanfare(); pub(); }, 4300);
    o.querySelector('#rspin').disabled = true;
  };
}
function spinGame() {
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = '<div class="ovb"><h2>Next game is...</h2><div class="slot" id="sl"></div><div class="row"><button class="btn main" id="sgo" disabled>Play it</button><button class="btn" id="sagain">Spin again</button><button class="btn" id="sclose">Close</button></div></div>';
  document.body.appendChild(o);
  let pick;
  const go = () => {
    const el = o.querySelector('#sl'); let t = 0, delay = 50; o.querySelector('#sgo').disabled = true;
    const step = () => { pick = GAMES[rnd(GAMES.length)]; el.textContent = pick.name; sfx.tick(); t++; delay *= 1.12;
      if (t < 26) setTimeout(step, delay); else { sfx.fanfare(); o.querySelector('#sgo').disabled = false; el.style.color = 'var(--acc)'; } };
    el.style.color = ''; step();
  };
  o.querySelector('#sclose').onclick = () => o.remove();
  o.querySelector('#sagain').onclick = go;
  o.querySelector('#sgo').onclick = () => { o.remove(); openGame(pick.id); };
  go();
}

// ---------- actions ----------
function ask(title, text, btns) {
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = '<div class="ovb"><h2>' + esc(title) + '</h2>' + (text ? '<p>' + esc(text) + '</p>' : '') + '<div class="row" style="justify-content:center">' + btns.map((b, i) => '<button class="btn' + (b.main ? ' main' : '') + '" data-k="' + i + '">' + esc(b.t) + '</button>').join('') + '</div></div>';
  document.body.appendChild(o);
  o.onclick = ev => { const b = ev.target.closest('[data-k]'); if (!b) return; o.remove(); const f = btns[+b.dataset.k].fn; if (f) f(); };
}
function leaveGame() {
  const progress = M && (M.rounds > 0 || Object.values(M.score).some(x => x));
  const go = () => { stopTimer(); refundArmed(); M = null; G = null; SDI = null; if (inParty()) { S.party.phase = 'next'; save(); V = 'party'; } else V = VC ? 'pick' : 'home'; render(); };
  if (!progress) return go();
  ask('Leave this game?', inParty() ? 'This is a party game. If you quit, it starts over from the beginning.' : 'This game\'s scores get thrown out unless you end it.', [
    { t: 'End it now (leader wins)', main: 1, fn: () => finishMatch(V === 'sd') },
    { t: 'Quit without saving', fn: go }, { t: 'Keep playing' }]);
}
function clearWin() { W = null; M = null; G = null; SDI = null; }
function act(a, v, el) {
  const e = G && G.eng;
  window.__G = G;
  if (a.startsWith('p') && PACT[a]) { if (PACT[a](v, el) !== false) render(); return; }
  if (a.startsWith('h') && HACT[a]) { HACT[a](v, el); render(); return; }
  switch (a) {
    case 'home':
      stopTimer();
      if (V === 'game' && G) {
        if (G.g.engine === 'jeop' && G.st.open) { refundArmed(); G.st.open = null; G.st.rev = false; break; }
        if (G.g.engine === 'jeop' && G.st.b != null) { G.st.b = null; break; }
        return leaveGame();
      }
      if (V === 'sd') return leaveGame();
      if (V === 'howto') { HT = null; V = inParty() ? 'party' : (VC ? 'pick' : 'home'); break; }
      if (V === 'editp') { EP = null; EPD = null; V = 'setup'; break; }
      if (V === 'sound') { MUS.preview = null; MUS.track = undefined; V = 'setup'; break; }
      if (V === 'setup' && PS) { V = 'psetup'; break; }
      if (V === 'win') { clearWin(); }
      V = 'home'; G = null; break;
    case 'cat': V = 'pick'; VC = v; break;
    case 'prac': startPractice(); break;
    case 'endprac': endPractice(); break;
    case 'open': if (inParty()) { toast('A party is going. Pause it from the party screen first, or finish it.'); return; } VC = gameById(v).cat; openGame(v); return;
    case 'setup': if (V === 'game' || V === 'sd') return toast('Finish or end this game first'); V = 'setup'; stopTimer(); break;
    case 'spin': if (inParty()) return toast('A party is going right now'); spinGame(); return;
    case 'rulette': rulette(); return;
    case 'clearrule': S.rule = null; save(); break;
    case 'music': S.music = !S.music; if (!PRACTICE) save(); unlockAudio(); MUS.track = undefined; break;
    case 'full': try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (er) {} return;
    // players & teams
    case 'toggle': S.present = S.present.includes(v) ? S.present.filter(x => x !== v) : S.players.map(p => p.id).filter(x => x === v || S.present.includes(x)); save(); break;
    case 'team': { const tc = S.teamCount || 2, i = TEAMS.indexOf(teamOf(v)); S.teams[v] = TEAMS[(i + 1) % tc]; save(); sfx.tick(); break; }
    case 'tcount': S.teamCount = +v; save(); break;
    case 'tshuffle': { const tc = S.teamCount || 2; shuffle(S.present).forEach((p, i) => S.teams[p] = TEAMS[i % tc]); save(); sfx.whoosh(); toast('Teams shuffled!'); break; }
    case 'tcolor': { const cs = D.colorChoices, d = tdef(v), i = cs.indexOf(d.color); S.teamDefs[v] = Object.assign({}, S.teamDefs[v], { color: cs[(i + 1) % cs.length] }); save(); break; }
    case 'tpsave': { const n = ($('#tpname') || {}).value; if (!n || !n.trim()) return toast('Give the teams a name first'); S.teamPresets.push({ name: n.trim().slice(0, 24), teamCount: S.teamCount || 2, teams: clone(S.teams), teamDefs: clone(S.teamDefs), present: S.present.slice() }); save(); toast('Saved "' + n.trim() + '"'); break; }
    case 'tpload': { const pr = S.teamPresets[+v]; if (!pr) break; Object.assign(S, { teamCount: pr.teamCount, teams: clone(pr.teams), teamDefs: clone(pr.teamDefs), mode: 'teams' }); if (pr.present) S.present = pr.present.filter(id => S.players.some(p => p.id === id)); save(); toast('Loaded ' + pr.name); break; }
    case 'tpdel': S.teamPresets.splice(+v, 1); save(); break;
    case 'showhid': S.showHidden = !S.showHidden; break;
    case 'addp': ETAB = 'basics'; EP = 'new'; EPD = { id: 'p' + Date.now().toString(36), name: '', tag: '', good: [], color: D.colorChoices[rnd(D.colorChoices.length)], icon: D.iconChoices[rnd(D.iconChoices.length)], jingle: rnd(D.jingles.length), guest: true, hidden: false }; V = 'editp'; break;
    case 'editp': ETAB = 'basics'; EP = v; EPD = clone(P(v)); EPD.good = EPD.good || []; V = 'editp'; break;
    case 'epcolor': EPD.color = v; break;
    case 'epcolor2': EPD.color2 = v; break;
    case 'epavt': EPD.avt = v; if (v === 'emoji' && !EPD.emoji) EPD.emoji = D.emojiChoices[0]; break;
    case 'epemoji': EPD.emoji = v; sfx.tick(); break;
    case 'epbg': EPD.bg = v; if (v === 'grad' && !EPD.color2) EPD.color2 = '#ffffff'; break;
    case 'epring': EPD.ring = v; sfx.tick(); break;
    case 'epfont': EPD.font = v; break;
    case 'epphotox': EPD.photo = null; EPD.avt = 'icon'; break;
    case 'epicon': EPD.icon = v; sfx.tick(); break;
    case 'epjingle': EPD.jingle = +v; unlockAudio(); sfx.jingle(+v); break;
    case 'epguest': EPD.guest = v === '1'; break;
    case 'ephide': EPD.hidden = !EPD.hidden; if (EPD.hidden) S.present = S.present.filter(x => x !== EPD.id); break;
    case 'epsave': {
      EPD.name = (EPD.name || '').trim();
      if (!EPD.name) return toast('They need a name');
      if (S.players.some(p => p.id !== EPD.id && p.name.toLowerCase() === EPD.name.toLowerCase())) return toast('Someone already has that name');
      const i = S.players.findIndex(p => p.id === EPD.id);
      if (i >= 0) S.players[i] = EPD; else { S.players.push(EPD); if (!S.present.includes(EPD.id)) S.present.push(EPD.id); S.teams[EPD.id] = 'A'; }
      if (EPD.hidden) S.present = S.present.filter(x => x !== EPD.id);
      save(); sfx.ding(); toast('Saved ' + EPD.name); EP = null; EPD = null; V = 'setup'; break;
    }
    case 'diff': S.diff = v === 'mix' ? 'mix' : +v; save(); break;
    case 'stab': STAB = v; break;
    case 'etab': ETAB = v; break;
    case 'phones': S.phones = v === '1'; save(); break;
    case 'zoom': S.zoom = +v; applyZoom(); if (!PRACTICE) save(); break;
    case 'sound': V = 'sound'; unlockAudio(); break;
    case 'sndset': { const [k, t] = v.split(':'); SND()[k] = t; save(); MUS.preview = null; unlockAudio(); if (t !== 'off') { MUS.preview = t; clearTimeout(prevT); prevT = setTimeout(() => { MUS.preview = null; musSync(); render(); }, 9000); } MUS.track = undefined; break; }
    case 'sndprev': unlockAudio(); clearTimeout(prevT); MUS.preview = MUS.preview === v ? null : v; MUS.track = undefined; if (MUS.preview) prevT = setTimeout(() => { MUS.preview = null; MUS.track = undefined; musSync(); render(); }, 12000); break;
    case 'fxset': { const [k, st] = v.split(':'); SND().fx[k] = st; save(); unlockAudio(); playFx(k); break; }
    case 'fxall': Object.keys(FX).forEach(k => SND().fx[k] = v); save(); unlockAudio(); playFx('fanfare'); break;
    case 'sndtab': SNDTAB = v; break;
    case 'mtab': MTAB = v; break;
    case 'look': S.look = v; save(); break;
    case 'prpack': S.prPack = v; if (!PRACTICE) save(); break;
    case 'gameauto': SND().gameAuto = v === '1'; save(); break;
    case 'crowdset': SND().crowd = v === '1'; save(); break;
    case 'crowdtry': unlockAudio(); crowdAt = 0; crowd(v); return;
    case 'cdemo': unlockAudio(); crowdDemo(); return;
    case 'sndreset': S.snd = SND0(); save(); unlockAudio(); FXG.gain.value = S.snd.sv; MUS.track = undefined; break;
    case 'mode': S.mode = v; save(); break;
    case 'resetused': S.used = {}; save(); toast('All questions are fresh again'); break;
    case 'clearhall': ask('Clear the Hall of Fame?', 'This deletes every saved game, party, win, and record. It can\'t be undone.', [{ t: 'Yes, clear it', main: 1, fn: () => { S.history = []; S.parties = []; save(); toast('Hall of Fame cleared'); render(); } }, { t: 'Cancel' }]); return;
    case 'fullreset':
      ask('Full reset?', 'This clears played questions, Family Feud survey answers, the Rulette rule, and any party in progress. Players, teams, and the Hall of Fame stay. The questions themselves don\'t change.', [{ t: 'Yes, reset', main: 1, fn: () => {
        const keep = { present: S.present, mode: S.mode, teams: S.teams, teamCount: S.teamCount, teamDefs: S.teamDefs, teamPresets: S.teamPresets, players: S.players, history: S.history, parties: S.parties, music: S.music, diff: S.diff, songMode: S.songMode, lastEnd: S.lastEnd };
        S = Object.assign(fresh(), keep); ensurePlayers(); armed = {}; M = null; G = null; save(); sfx.whoosh(); toast('Everything is reset. Fresh start!'); render(); } }, { t: 'Cancel' }]);
      return;
    case 'remote': ROLE = 'remote'; try { location.hash = 'remote'; } catch (er) {} break;
    // how to play + match
    case 'hend': { const [t, n] = v.split(':'); HT.end = { type: t, n: +n }; sfx.tick(); break; }
    case 'hstart': startGame(); return;
    case 'hturn': HT.turn = v; sfx.tick(); break;
    case 'mend': ask('End this game?', 'Whoever is ahead wins. A tie goes to sudden death.', [{ t: 'End game', main: 1, fn: () => finishMatch() }, { t: 'Keep playing' }]); return;
    case 'sdrev': SDI.rev = true; sfx.reveal(); break;
    case 'sdnew': SDI.it = sdItem(G ? G.g : gameById(M.gid)); SDI.rev = false; if (G) G.inp = phonesOn() ? newInp('buzz', { only: SDI.ids.flatMap(id => sideById(id).members) }) : null; sfx.whoosh(); break;
    case 'sdbuzz': { const pid = G && G.inp && G.inp.buzz[0]; if (pid) act('sdwin', sideOf(pid)); return; }
    case 'sdwin': M.score[v] = mScore(v) + 1; M.sdWin = v; sfx.ding(); finishMatch(true); return;
    case 'again': { const id = W.entry.gid; clearWin(); openGame(id); return; }
    case 'wpick': clearWin(); V = VC ? 'pick' : 'home'; break;
    case 'wundo': {
      if (W && !PRACTICE) S.history = S.history.filter(x => x.id !== W.entry.id); save();
      W = null; if (!M || !G) { V = 'home'; break; }
      M.end = { type: 'none', n: 0 }; if (G.g.engine === 'grudge') { G.st.over = null; }
      V = 'game'; toast('Back in! No limit now. Tap End game when you\'re done.'); break;
    }
    case 'hall': if (V === 'win') clearWin(); V = 'hall'; break;
    // in-game
    case 'award': award(v, +el.dataset.p); return;
    case 'pw': usePw(v, el.dataset.k); return;
    case 'timer': startTimer(+v); return;
    case 'reveal': if (e && e.reveal) e.reveal(G); break;
    case 'clip': { const it = V === 'sd' && SDI ? SDI.it : G && G.st && G.st.it; if (CLIP.playing) stopClip(); else playClip(it, clipSecs()); return; }
    case 'next': {
      stopClip(); stopTimer(); refundArmed();
      if (M && G) {
        const en = G.g.engine;
        if (e.countNext || (en === 'karaoke' && G.st.started) || (en === 'feud' && G.st.m === 'play')) roundDone();
        if (matchOver()) { finishMatch(); return; }
      }
      if (e) e.next(G); sfx.whoosh();
      if (M && roundsLeft() === 1) announce('LAST ONE!', 'Make it count');
      break;
    }
    case 'step': if (e && e.step) e.step(G); break;
    case 'choose': {
      if (!G.st || G.st.rev) break;
      const it = G.st.it || {};
      if (curSide() && !G.st.miss && !(it.multi && it.multi.length > 1)) { G.st.pick = v; if (v === it.a) act('tgot'); else { G.st.wrong = v; act('tmiss'); } return; }
      G.st.pick = v; sfx.tick(); break;
    }
    case 'bright': { const inp = G && G.inp; if (!inp || !inp.buzz.length) break; const pid = inp.buzz[0], sid = sideOf(pid); inp.open = false;
      if (G.g.engine === 'grudge') { e.win(G, pid); return render(); }
      award(sid, e.pts ? e.pts(G) : 1); if (e.reveal && !(G.st.rev)) e.reveal(G); return render(); }
    case 'bwrong': { const inp = G && G.inp; if (!inp || !inp.buzz.length) break; inp.out.push(inp.buzz.shift()); sfx.buzz(); if (inpWho(inp).every(x => inp.out.includes(x))) toast('Everybody missed it!'); break; }
    case 'lshow': liarShow(G); break;
    case 'qvote': e.vote(G); break;
    case 'qrev': e.reveal(G); break;
    case 'dgskip': G.st.strokes = G.st.strokes || []; e.guess(G); break;
    case 'dgvote': e.vote(G); break;
    case 'dgrev': e.reveal(G); break;
    case 'ivote': e.vote(G); break;
    case 'irev': e.reveal(G); break;
    case 'isteal': if (G.st.imp && !G.st.stole) { G.st.stole = true; award(sideOf(G.st.imp), 2); } return;
    case 'mguess': e.guess(G); break;
    case 'mrev': e.reveal(G); break;
    case 'ptally': { const inp = G.inp; if (!inp) break; inp.open = false; G.st.tally = true; roundDone(); sfx.reveal();
      if (G.g.id === 'twotruths') { const hot = G.st.card.hot, lie = inp.ans[hot]; inp.lie = lie; if (lie) { const right = Object.entries(inp.ans).filter(([pid, v]) => pid !== hot && v === lie).map(([pid]) => pid); right.forEach(pid => awardQuiet(sideOf(pid), 1)); if (!right.length) { awardQuiet(sideOf(hot), 2); inp.ttnote = P(hot).name + ' fooled everyone! +2'; } else inp.ttnote = right.map(x => P(x).name).join(', ') + ' caught it! +1'; } else inp.ttnote = P(hot).name + ' didn\'t pick on their phone.'; }
      if (G.g.whoknows) G.st.rev = true; break; }
    case 'wkpick': if (G.inp) { if (v) award(sideOf(v), 1); G.inp.picked = v || 'none'; } return render();
    case 'rscore': { const st = G.st, inp = G.inp; st.picks = {}; Object.entries(inp.ans).forEach(([pid, a]) => { if (Array.isArray(a) && a.length === st.it.i.length) st.picks[pid] = a; }); if (!Object.keys(st.picks).length) { toast('Nobody has finished ranking yet'); break; } inp.open = false; e.score(G); break; }
    case 'lrev': liarReveal(G); break;
    case 'tgot': { const c = curSide(); if (!c || G.st.rev) break; award(c.id, e.pts ? e.pts(G) : 1); if (e.reveal) e.reveal(G); return render(); }
    case 'tmiss': if (!curSide() || G.st.rev) break; G.st.miss = true; sfx.buzz(); announce('STEAL!', 'Anyone else can answer'); break;
    case 'tfool': if (G.st.card && G.st.card.hot) { G.st.fooled = true; award(sideOf(G.st.card.hot), 2); } return;
    case 'kscore': award(sideOf(G.st.pres), +v); act('next'); return;
    case 'fbank': if (G.st.bank) { award(v, G.st.bank); G.st.bank = 0; } return;
    case 'songmode': S.songMode = v; save(); break;
    case 'count': { let k = 3; const tick = () => { G.st.count = k > 0 ? k : 'POINT!'; k > 0 ? sfx.tick() : sfx.fanfare(); render(); if (k-- > 0) setTimeout(tick, 800); }; tick(); return; }
    case 'jboard': G.st.b = +v; G.st.open = null; { const B = J()[+v], used = S.used['jeop' + v] || []; const open = []; B.cats.forEach((c, ci) => c.c.forEach((x, ri) => { if (!used.includes(ci + '-' + ri) && ri > 0) open.push(ci + '-' + ri); })); G.st.ddCell = open.length ? open[rnd(open.length)] : null; } break;
    case 'jboards': G.st.b = null; break;
    case 'jreset': S.used['jeop' + G.st.b] = []; save(); act('jboard', G.st.b); return;
    case 'jpick': { refundArmed(); const [ci, ri] = v.split('-').map(Number); e.pick(G, ci, ri); } break;
    case 'gtile': e.tap(G, v); break;
    case 'gcheck': e.check(G); break;
    case 'gshuffle': G.st.tiles = shuffle(G.st.tiles); break;
    case 'gclear': G.st.sel = []; break;
    case 'greveal': G.st.solved = [0,1,2,3]; G.st.sel = []; sfx.reveal(); break;
    case 'wcat': e.start(G, v); return;
    case 'spgo': e.start(G); break;
    case 'spans': e.ans(G, +v); break;
    case 'wgot': e.adv(G, true); break;
    case 'wskip': e.adv(G, false); break;
    case 'wbuzz': e.adv(G, false); sfx.buzz(); break;
    case 'pstart2': e.start(G); break;
    case 'pburn': e.burn(G, v); break;
    case 'mstudy': e.study(G); break;
    case 'sstart': e.start(G); break;
    case 'sdone': stopTimer(); G.st.done = true; sfx.buzz(); break;
    case 'fsurvey': G.st = { m: 'survey', p: v, qi: 0 }; break;
    case 'fplay': G.st = { m: 'play', qi: +v, open: [], x: 0, bank: 0 }; sfx.whoosh(); break;
    case 'fslot': if (!G.st.open.includes(v)) { G.st.open.push(v); const gg = e.groups(G.st.qi).find(x => x.k === v); G.st.bank += gg ? gg.n : 0; sfx.ding(); } break;
    case 'fstrike': G.st.x = Math.min(3, (G.st.x || 0) + 1); sfx.buzz(); break;
    case 'fall': G.st.open = e.groups(G.st.qi).map(x => x.k); sfx.reveal(); break;
    case 'rtap': e.tap(G, v); break;
    case 'rundo': G.st.cur.pop(); break;
    case 'bwin': e.pickWin(G, v); break;
    case 'kstart': G.st.started = true; sfx.fanfare(); break;
    case 'knext': G.st.k++; sfx.whoosh(); break;
    case 'kprev': G.st.k = Math.max(0, G.st.k - 1); break;
    case 'gwin': e.win(G, v); break;
    case 'gskip': refundArmed(); e.draw(G); break;
  }
  render();
}

app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.dataset.a === 'peek') return;
  unlockAudio(); act(b.dataset.a, b.dataset.v, b);
});
// peek (hold) for charades
const peek = on => ev => { const b = ev.target.closest('[data-a="peek"]'); if (!b || !G) return; ev.preventDefault(); if (G.st.peek !== on) { G.st.peek = on; b.textContent = on ? G.st.word : 'HOLD TO PEEK'; } };
app.addEventListener('pointerdown', peek(true)); app.addEventListener('pointerup', peek(false)); app.addEventListener('pointerleave', peek(false), true); app.addEventListener('pointercancel', peek(false));
app.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.epc && EPD) { EPD[t.dataset.epc] = t.value; const pv = document.querySelector('.eprev .av'); if (pv) { pv.style.setProperty('--c', EPD.color); pv.style.setProperty('--avbg', avbg(EPD)); } }
  if (t.dataset.ep && EPD) { const k = t.dataset.ep; EPD[k] = k === 'good' ? t.value.split(',').map(x => x.trim()).filter(Boolean) : t.value; const pv = document.querySelector('.eprev b'); if (pv && k === 'name') pv.textContent = t.value || 'New player'; }
  if (t.dataset.snd) { SND()[t.dataset.snd] = +t.value; if (FXG) FXG.gain.value = SND().sv; MUS.track = MUS.track; musSync(); save(); if (t.dataset.snd === 'sv') sfx.ding(); }
  if (t.dataset.tn) { S.teamDefs[t.dataset.tn] = Object.assign({}, S.teamDefs[t.dataset.tn], { name: t.value.slice(0, 24) }); save(); }
});
app.addEventListener('change', ev => { const t = ev.target; if (t.dataset.epphoto && t.files && t.files[0]) photoFile(t.files[0]); if (t.dataset.epc && EPD) render(); });
app.addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.id === 'fform') {
    const st = G.st, val = $('#fin').value.trim();
    if (val) { (S.feud[st.qi] = S.feud[st.qi] || {})[st.p] = val; save(); }
    st.qi++; if (st.qi >= D.feud.length) { toast('Thanks ' + P(st.p).name + '! Survey done.'); G.st = { m: 'menu' }; }
    render(); const i = $('#fin'); if (i) i.focus();
  }
  if (ev.target.id === 'fguess') { const v = $('#fgi').value.trim(); if (v) { ENG.feud.guess(G, v); render(); const i = $('#fgi'); if (i) i.focus(); } }
});
document.addEventListener('keydown', ev => {
  if (ROLE !== 'tv' || V !== 'game' || !G || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (ev.key === ' ' || ev.key === 'Enter') {
    ev.preventDefault();
    const st = G.st, e = G.eng;
    if (G.g.engine === 'qa') { if (st.it.s && st.step < st.it.s.length && !st.rev) act('step'); else if (!st.rev) act('reveal'); else act('next'); }
    else if (G.g.engine === 'prompt') { if (st.card.a && !st.rev) act('reveal'); else act('next'); }
    else if (e.reveal && st && !st.rev && (G.g.engine !== 'jeop' || st.open)) act('reveal');
    else if (G.g.engine !== 'jeop' || st.open) act('next');
  }
  if (ev.key === 'Escape') act('home');
});

// ============ HALL OF FAME ============
const MUSIC_G = ['song','whose','charades','musicals'], MOVIE_G = ['connections','squad','mashup','beforeafter','badplot','rating','emoji'], LIAR_G = ['liar','twotruths'];
function pStats() {
  const R = {};
  const get = id => R[id] = R[id] || { id, games: 0, wins: 0, pts: 0, parties: 0, steals: 0, doubles: 0, skips: 0, blocks: 0, byGame: {}, best: 0, cur: 0, sd: 0, trivia: 0, music: 0, movie: 0, liar: 0 };
  S.history.forEach(h => {
    const g = gameById(h.gid);
    h.sides.forEach(sd => (sd.m || []).forEach(pid => {
      const r = get(pid), won = h.w.includes(sd.id);
      r.games++; r.pts += sd.s || 0;
      const bg = r.byGame[h.gid] = r.byGame[h.gid] || { n: 0, w: 0 }; bg.n++;
      if (won) { r.wins++; bg.w++; r.cur++; r.best = Math.max(r.best, r.cur); if (h.sd) r.sd++; if (g && g.cat === 'trivia') r.trivia++; if (MUSIC_G.includes(h.gid)) r.music++; if (MOVIE_G.includes(h.gid)) r.movie++; if (LIAR_G.includes(h.gid)) r.liar++; }
      else if (h.w.length) r.cur = 0;
      const st = (h.st || {})[sd.id] || {};
      r.steals += st.steals || 0; r.doubles += st.doubles || 0; r.skips += st.skips || 0; r.blocks += st.blocks || 0;
    }));
  });
  S.parties.forEach(pt => pt.sides.forEach(sd => { if (pt.w.includes(sd.id)) (sd.m || []).forEach(pid => get(pid).parties++); }));
  return R;
}
function leaderboard() { return Object.values(pStats()).sort((a, b) => b.wins - a.wins || b.parties - a.parties || b.pts - a.pts); }
const TITLES = [
  ['The Champ', 'Most wins of all time', r => r.wins],
  ['Party Animal', 'Most parties won', r => r.parties],
  ['On Fire', 'Longest win streak (3+)', r => r.best >= 3 ? r.best : 0],
  ['Trivia Brain', 'Most trivia wins', r => r.trivia],
  ['Music Head', 'Most music game wins', r => r.music],
  ['Movie Buff', 'Most movie game wins', r => r.movie],
  ['Big Fat Liar', 'Most bluffing game wins', r => r.liar],
  ['Professional Thief', 'Most successful steals', r => r.steals],
  ['Clutch', 'Most sudden death wins', r => r.sd],
  ['Point Machine', 'Most points ever', r => r.pts]
];
let titleCache = null, titleTs = -1;
function titles() {
  if (titleTs === S.history.length + S.parties.length * 1000 && titleCache) return titleCache;
  const st = Object.values(pStats()), out = {};
  TITLES.forEach(([name, why, f]) => { const s = st.map(r => [r.id, f(r)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); if (s.length && (s.length === 1 || s[0][1] > s[1][1])) (out[s[0][0]] = out[s[0][0]] || []).push({ name, why }); });
  titleCache = out; titleTs = S.history.length + S.parties.length * 1000; return out;
}
const titleFor = id => ((titles()[id] || [])[0] || {}).name || '';
function rivalries() {
  const R = {};
  S.history.forEach(h => {
    const ps = []; h.sides.forEach(sd => (sd.m || []).forEach(pid => ps.push([pid, sd])));
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const [a, sa] = ps[i], [b, sb] = ps[j]; if (sa.id === sb.id) continue;
      const [x, y, sx, sy] = a < b ? [a, b, sa, sb] : [b, a, sb, sa], k = x + '|' + y, r = R[k] = R[k] || { a: x, b: y, n: 0, wa: 0, wb: 0 };
      r.n++; const ax = h.w.includes(sx.id), by = h.w.includes(sy.id);
      if (ax && !by) r.wa++; else if (by && !ax) r.wb++; else if ((sx.s || 0) > (sy.s || 0)) r.wa++; else if ((sy.s || 0) > (sx.s || 0)) r.wb++;
    }
  });
  return Object.values(R).sort((a, b) => b.n - a.n);
}
const fmtDate = ts => { const d = new Date(ts); return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
const gname = id => (gameById(id) || { name: id }).name;

function renderHall() {
  D.applyTheme('hub');
  const tabs = [['board','Leaderboard'],['players','Players'],['rivals','Rivalries'],['games','Game log'],['hl','Highlights']];
  let body = '';
  const st = pStats(), T = titles();
  if (!S.history.length && !S.parties.length) body = '<div class="empty">' + IC.trophy + '<p>No games saved yet. Every game you finish shows up here with the winner, the scores, and everyone\'s stats.</p></div>';
  else if (HALL === 'board') {
    const lb = leaderboard();
    body = '<div class="lb">' + lb.map((r, i) => { const p = P(r.id);
      return '<div class="lbr' + (i < 3 ? ' top' + (i + 1) : '') + '" style="--c:' + p.color + ';animation-delay:' + i * .06 + 's"><span class="rk1">' + (i + 1) + '</span>' + av(p, '2.6em') + '<div class="nm"><b>' + esc(p.name) + '</b><span>' + (T[r.id] || []).map(t => '<i class="ttl">' + esc(t.name) + '</i>').join('') + '</span></div>' +
        '<div class="lbs"><span><b data-cu="' + r.wins + '">0</b>wins</span><span><b>' + r.games + '</b>games</span><span><b>' + r.pts + '</b>points</span><span><b>' + r.parties + '</b>parties won</span></div></div>'; }).join('') + '</div>';
  } else if (HALL === 'players') {
    body = '<div class="pgrid">' + Object.values(st).sort((a, b) => b.games - a.games).map(r => { const p = P(r.id), bg = Object.entries(r.byGame).sort((a, b) => b[1].w - a[1].w || b[1].n - a[1].n)[0];
      const cells = [['Games', r.games], ['Wins', r.wins], ['Win rate', r.games ? Math.round(r.wins / r.games * 100) + '%' : '-'], ['Points', r.pts], ['Parties won', r.parties], ['Best streak', r.best], ['Steals', r.steals], ['Doubles', r.doubles], ['Skips', r.skips]];
      return '<div class="pst" style="--c:' + p.color + '"><div class="row">' + av(p, '3em') + '<div><b>' + esc(p.name) + '</b>' + (p.guest ? ' <small class="gtag">GUEST</small>' : '') + '<div>' + (T[r.id] || []).map(t => '<i class="ttl" title="' + esc(t.why) + '">' + esc(t.name) + '</i>').join('') + '</div></div></div>' +
        '<div class="cells">' + cells.map(c => '<span><b>' + c[1] + '</b>' + c[0] + '</span>').join('') + '</div>' + (bg && bg[1].w ? '<p class="mut" style="margin:.4em 0 0;font-size:.8em">Best game: <b>' + esc(gname(bg[0])) + '</b> (' + bg[1].w + ' win' + (bg[1].w === 1 ? '' : 's') + ' in ' + bg[1].n + ')</p>' : '') + '</div>'; }).join('') + '</div>';
  } else if (HALL === 'rivals') {
    const rv = rivalries();
    body = rv.length ? '<div class="rivals">' + rv.slice(0, 14).map((r, i) => { const a = P(r.a), b = P(r.b), lead = r.wa > r.wb ? a.name + ' leads' : r.wb > r.wa ? b.name + ' leads' : 'All tied up';
      return '<div class="rv" style="animation-delay:' + i * .05 + 's">' + av(a, '2.6em') + '<b class="sc" style="color:' + a.color + '">' + r.wa + '</b><div class="mid"><b>' + esc(a.name) + ' vs ' + esc(b.name) + '</b><span>' + esc(lead) + ' · ' + r.n + ' games</span><div class="rbar"><i style="width:' + (r.wa + r.wb ? r.wa / (r.wa + r.wb) * 100 : 50) + '%;background:' + a.color + '"></i><i style="flex:1;background:' + b.color + '"></i></div></div><b class="sc" style="color:' + b.color + '">' + r.wb + '</b>' + av(b, '2.6em') + '</div>'; }).join('') + '</div>' : '<div class="empty"><p>Rivalries show up once people play against each other.</p></div>';
  } else if (HALL === 'games') {
    body = '<div class="glog">' + S.history.slice().reverse().slice(0, 80).map(h => '<div class="gl"><span class="mut d">' + fmtDate(h.ts) + '</span><b>' + esc(h.g) + '</b>' + (h.party ? '<span class="tag">PARTY</span>' : '') + (h.sd ? '<span class="tag" style="background:#ff4040;color:#fff">SUDDEN DEATH</span>' : '') +
      '<span class="gls">' + h.sides.map(sd => '<span class="glc' + (h.w.includes(sd.id) ? ' w' : '') + '" style="--c:' + sd.c + '">' + (h.w.includes(sd.id) ? IC.crown : '') + esc(sd.n) + ' <b>' + sd.s + '</b></span>').join('') + '</span><button class="btn sm" data-a="hdel" data-v="' + h.id + '" aria-label="Delete this game">x</button></div>').join('') + '</div>';
  } else {
    const H = S.history.filter(h => h.sides.length > 1), out = [];
    const blow = H.map(h => [h, (h.sides[0].s || 0) - (h.sides[1].s || 0)]).sort((a, b) => b[1] - a[1])[0];
    if (blow && blow[1] > 0) out.push(['Biggest blowout', blow[0].sides[0].n + ' won ' + blow[0].g + ' by ' + blow[1], fmtDate(blow[0].ts)]);
    const hi = S.history.map(h => [h, h.sides[0]]).sort((a, b) => (b[1].s || 0) - (a[1].s || 0))[0];
    if (hi && hi[1].s) out.push(['Highest score', hi[1].n + ' scored ' + hi[1].s + ' in ' + hi[0].g, fmtDate(hi[0].ts)]);
    const sdn = S.history.filter(h => h.sd); if (sdn.length) out.push(['Sudden deaths', sdn.length + ' game' + (sdn.length === 1 ? '' : 's') + ' went to sudden death. Last one: ' + sdn[sdn.length - 1].g, '']);
    const cnt = {}; S.history.forEach(h => cnt[h.gid] = (cnt[h.gid] || 0) + 1); const fav = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    if (fav) out.push(['Most played game', gname(fav[0]) + ' (' + fav[1] + ' times)', '']);
    const stk = Object.values(st).sort((a, b) => b.best - a.best)[0]; if (stk && stk.best > 1) out.push(['Longest win streak', P(stk.id).name + ' won ' + stk.best + ' in a row', '']);
    body = '<div class="hls">' + out.map((x, i) => '<div class="hl" style="animation-delay:' + i * .07 + 's"><span class="tag">' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b>' + (x[2] ? '<span class="mut">' + esc(x[2]) + '</span>' : '') + '</div>').join('') + '</div>' +
      (S.parties.length ? '<h3 style="margin:1em 0 .5em">Parties</h3><div class="hls">' + S.parties.slice().reverse().slice(0, 12).map(pt => { const w = pt.sides.filter(s => pt.w.includes(s.id));
        return '<div class="hl"><span class="tag">' + fmtDate(pt.ts) + ' · ' + pt.games.length + ' games</span><b>' + IC.crown + ' ' + esc(w.map(s => s.n).join(' & ') || 'Nobody') + '</b><span class="mut">' + pt.sides.map(s => esc(s.n) + ' ' + s.stars + '★').join(' · ') + '</span>' + ((pt.hl || []).length ? '<ul>' + pt.hl.slice(0, 4).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') + '</div>'; }).join('') + '</div>' : '');
  }
  app.innerHTML = topBar('Hall of Fame', true) + '<div class="stage top0"><div class="hall"><div class="seg htabs">' + tabs.map(t => '<button class="' + (HALL === t[0] ? 'on' : '') + '" data-a="htab" data-v="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' + body + '</div></div>';
}
const HACT = {
  htab: v => { HALL = v; },
  hdel: v => { ask('Delete this game?', 'It comes off everyone\'s stats.', [{ t: 'Delete', main: 1, fn: () => { S.history = S.history.filter(h => h.id !== v); save(); render(); } }, { t: 'Cancel' }]); }
};

// ============ PARTY MODE ============
function feudReady() { return D.feud.filter((q, qi) => Object.keys(S.feud[qi] || {}).length >= 2).length >= 2; }
const PARTY_IDS = () => GAMES.filter(g => HOW(g.id).party && (g.id !== 'feud' || feudReady()) && (!HOW(g.id).phones || phonesOn())).map(g => g.id);
const EXTRA_EV = [
  { id: 'starrain', name: 'Star Shower!', blurb: 'Stars fall from the sky. Everyone gets one!', w: 6 },
  { id: 'tax', name: 'Star Tax', blurb: 'Whoever has the most stars pays one to the bank.', w: 5 },
  { id: 'jackpot', name: 'Jackpot!', blurb: 'Whoever wins the next game gets 3 bonus stars.', w: 6 }
];
let PS = null;
function newPS() { PS = { deck: 'random', len: 6, list: [] }; dealDeck(); }
function deckPool(deck) { const all = PARTY_IDS(), d = D.decks.find(x => x.id === deck); if (!d || !d.games) return all; return d.games.filter(id => all.includes(id)); }
function dealDeck() {
  if (PS.deck === 'pick') { PS.list = PS.list.slice(0, PS.len); return; }
  const pool = shuffle(deckPool(PS.deck)), extra = shuffle(PARTY_IDS().filter(id => !pool.includes(id))), src = pool.concat(extra);
  PS.list = []; for (let i = 0; i < PS.len; i++) PS.list.push(src[i % src.length]);
}
function rerollSlot(i) {
  const pool = deckPool(PS.deck).filter(id => !PS.list.includes(id)), any = PARTY_IDS().filter(id => !PS.list.includes(id) && id !== PS.list[i]);
  const src = pool.length ? pool : any.length ? any : PARTY_IDS();
  PS.list[i] = src[rnd(src.length)];
}
function renderPartySetup() {
  D.applyTheme('party');
  const sd = liveSides(), PI = PARTY_IDS();
  const slots = PS.list.map((id, i) => { const g = gameById(id), t = D.themes[g.theme];
    return '<div class="slotr" style="--tc:' + t.acc + ';animation-delay:' + i * .04 + 's"><span class="n">' + (i + 1) + '</span>' + icon(g.icon) + '<b>' + esc(g.name) + '</b>' + (PI.includes(id) ? '' : '<span class="tag" style="background:#fff;color:#111">BONUS PICK</span>') + (i === PS.list.length - 1 ? '<span class="tag" style="background:#ffcf4a;color:#111">FINAL · x2 STARS</span>' : '') +
      '<button class="btn sm" data-a="psroll" data-v="' + i + '" title="Reroll this game" aria-label="Reroll">' + IC.dice + '</button><button class="btn sm" data-a="psdel" data-v="' + i + '" aria-label="Remove">x</button></div>'; }).join('');
  const empty = PS.deck === 'pick' ? Math.max(0, PS.len - PS.list.length) : 0;
  app.innerHTML = topBar('Party Mode', true) + '<div class="stage top0"><div class="psetup">' +
    '<div class="pscol"><h3>How long?</h3><div class="row"><div class="seg">' + [[3,'Short'],[6,'Medium'],[10,'Long']].map(x => '<button class="' + (PS.len === x[0] ? 'on' : '') + '" data-a="pslen" data-v="' + x[0] + '">' + x[1] + ' (' + x[0] + ')</button>').join('') + '</div>' +
    '<span class="stepper"><button class="btn sm" data-a="pslen" data-v="' + (PS.len - 1) + '">-</button><b>' + PS.len + ' games</b><button class="btn sm" data-a="pslen" data-v="' + (PS.len + 1) + '">+</button></span></div>' +
    '<h3 style="margin-top:.8em">Pick a deck</h3><div class="decks">' + D.decks.map(d => '<button class="deck' + (PS.deck === d.id ? ' on' : '') + '" data-a="psdeck" data-v="' + d.id + '"><b>' + esc(d.name) + '</b><span>' + esc(d.blurb) + '</span></button>').join('') + '</div>' +
    '<h3 style="margin-top:.8em">Who\'s playing</h3><div class="row" style="gap:.4em">' + sd.map(s => '<span class="whochip" style="--c:' + s.color + '">' + sav(s, '1.8em') + esc(s.name) + '</span>').join('') + '<button class="btn sm" data-a="setup">' + IC.gear + ' Change</button></div>' +
    '<p class="mut" style="font-size:.78em">Win games to earn stars (everyone gets some, 1st gets the most). Most stars at the end wins the party. Events, power-ups, and chaos in between.</p></div>' +
    '<div class="pscol"><div class="row" style="justify-content:space-between"><h3>The lineup</h3><span class="row">' + (PS.deck !== 'pick' ? '<button class="btn sm" data-a="psdeal">' + IC.dice + ' Reroll all</button>' : '') + '<button class="btn sm" data-a="psadd">+ Add any game</button></span></div>' +
    '<div class="slots">' + slots + Array.from({ length: empty }, (_, i) => '<button class="slotr empty" data-a="psadd"><span class="n">' + (PS.list.length + i + 1) + '</span><b>Tap to pick a game</b></button>').join('') + '</div>' +
    '<button class="btn main big2" data-a="psgo" style="margin-top:.8em">' + IC.star + ' Start the party!</button></div>' +
    '</div></div>';
}
function gamePicker(cb) {
  const PI = PARTY_IDS(), o = document.createElement('div'); o.className = 'ov';
  const btn = g => '<button class="btn sm" data-g="' + g.id + '">' + esc(g.name) + '</button>';
  o.innerHTML = '<div class="ovb" style="max-width:70em"><h2>Add a game</h2><b>Party games</b><div class="row" style="justify-content:center">' + GAMES.filter(g => PI.includes(g.id)).map(btn).join('') + '</div>' +
    '<b>Not usually in a party (add it anyway if you love it)</b><div class="row" style="justify-content:center">' + GAMES.filter(g => !PI.includes(g.id)).map(btn).join('') + '</div><button class="btn" data-g="">Cancel</button></div>';
  document.body.appendChild(o);
  o.onclick = ev => { const b = ev.target.closest('[data-g]'); if (!b) return; o.remove(); if (b.dataset.g) { cb(b.dataset.g); render(); } };
}

// ----- party state -----
function partySides() { const p = S.party; return p ? p.sides.filter(s => !s.left).map(s => ({ id: s.id, name: s.name, color: s.color, members: s.members.slice() })) : []; }
const pside = id => S.party.sides.find(s => s.id === id);
const newPS2 = () => ({ wins: 0, seconds: 0, pts: 0, trivia: 0, music: 0, liar: 0, steals: 0, used: 0, lost: 0, events: 0, worst: 0, finalWin: 0, streak: 0, best: 0 });
function standing() { const p = S.party; return p.sides.slice().sort((a, b) => (p.stars[b.id] || 0) - (p.stars[a.id] || 0) || (p.pts[b.id] || 0) - (p.pts[a.id] || 0)); }
function pLeader() { const st = standing().filter(s => !s.left), p = S.party; if (!st.length) return null; const a = st[0], b = st[1]; if (!(p.stars[a.id] || 0)) return null; if (b && (p.stars[b.id] || 0) === (p.stars[a.id] || 0) && (p.pts[b.id] || 0) === (p.pts[a.id] || 0)) return null; return a.id; }
function partyLeaderText() { const p = S.party; if (!p) return ''; const l = pLeader(); return l ? pside(l).name + ' leads with ' + p.stars[l] + ' stars' : 'Anybody\'s party'; }
function startParty() {
  const sd = liveSides();
  if (sd.length < 2) return toast('A party needs at least 2 players or teams');
  if (!PS.list.length) return toast('Add some games first');
  const p = S.party = { id: 'pt' + Date.now().toString(36), ts: Date.now(), teams: S.mode === 'teams', deck: PS.deck, list: PS.list.slice(), idx: 0, phase: 'intro', sides: clone(sd).map(s => Object.assign(s, { left: false })), stars: {}, prev: {}, pts: {}, inv: {}, mult: 1, ev: null, wager: null, potato: null, jackpot: 0, reverse: false, hl: [], ps: {}, spinI: 0, lastRes: null };
  sd.forEach(s => { p.stars[s.id] = 0; p.prev[s.id] = 0; p.pts[s.id] = 0; p.inv[s.id] = {}; p.ps[s.id] = newPS2(); });
  PS = null; V = 'party'; save();
  setTimeout(() => { sfx.fanfare(); announce('PARTY TIME!', p.list.length + ' games. Most stars wins.'); confetti(120); }, 100);
}
// rarity: common stuff shows up a lot, legendary stuff almost never
const RW = r => (D.rarity[r] || D.rarity.common).w;
function wpick(items, wf) { const tot = items.reduce((a, x) => a + wf(x), 0); let r = Math.random() * tot; for (const x of items) { r -= wf(x); if (r <= 0) return x; } return items[items.length - 1]; }
const rndPw = all => wpick(all ? ['double','steal','skip','shield','freeze'] : ['double','steal','skip'], k => RW(D.pwRarity[k]));
const rtag = r => { const R = D.rarity[r] || D.rarity.common; return '<span class="rtag" style="--rc:' + R.c + '">' + R.name + '</span>'; };
const pwName = k => (D.pwRarity[k] !== 'common' ? D.rarity[D.pwRarity[k]].name.toUpperCase() + ' ' : '') + D.powerups[k].name;
const givePw = (sid, k) => { const inv = S.party.inv[sid] = S.party.inv[sid] || {}; inv[k] = (inv[k] || 0) + 1; };
const addStars = (sid, n) => { const p = S.party; p.stars[sid] = Math.max(0, (p.stars[sid] || 0) + n); if (n < 0 && p.ps[sid]) p.ps[sid].lost += -n; };

function partyAfterGame() {
  const p = S.party, e = W.entry, g = gameById(e.gid), last = p.idx >= p.list.length - 1, rows0 = e.sides, N = rows0.length;
  clearWin();
  const allZero = rows0.every(s => !s.s), before = pLeader(), notes = [];
  p.prev = clone(p.stars);
  const rows = rows0.map(s => { const place = p.reverse ? rows0.filter(x => x.s < s.s).length : rows0.filter(x => x.s > s.s).length;
    let stars = allZero ? 1 : (N - place) * p.mult * (last ? 2 : 1); const bonus = (!allZero && place === 0 && p.jackpot) ? p.jackpot : 0;
    return { id: s.id, n: s.n, c: s.c, m: s.m, s: s.s, place, stars, bonus }; });
  const maxPlace = Math.max(...rows.map(r => r.place));
  rows.forEach(r => {
    addStars(r.id, r.stars + r.bonus); p.pts[r.id] = (p.pts[r.id] || 0) + (r.s || 0);
    const ps = p.ps[r.id] = p.ps[r.id] || newPS2(), st = (e.st || {})[r.id] || {};
    ps.pts += r.s || 0; ps.steals += st.steals || 0; ps.used += st.used || 0;
    if (g && g.cat === 'trivia') ps.trivia += r.s || 0; if (MUSIC_G.includes(e.gid)) ps.music += r.s || 0; if (LIAR_G.includes(e.gid)) ps.liar += r.s || 0;
    if (r.place === 0 && r.s > 0) { ps.wins++; if (last) ps.finalWin++; } else if (r.place === 1) ps.seconds++;
    if (r.place === 0 && r.s > 0) { ps.streak = (ps.streak || 0) + 1; ps.best = Math.max(ps.best || 0, ps.streak); } else ps.streak = 0;
    if (r.bonus) notes.push('JACKPOT! ' + r.n + ' gets ' + r.bonus + ' bonus stars');
    if ((st.steals || 0) >= 2) p.hl.push(r.n + ' stole ' + st.steals + ' times in ' + e.g);
  });
  (p.tl = p.tl || []).push({ g: e.g, w: rows.filter(r => r.place === 0 && r.s > 0).map(r => r.id) });
  // power-up drops (up to chance)
  const perfect = N > 1 && rows.filter(r => r.s > 0).length === 1;
  rows.forEach(r => {
    let ch = 0; if (r.place === 0 && r.s > 0) ch = perfect ? .6 : .3; else if (r.place === maxPlace && maxPlace > 0) ch = .4;
    if (Math.random() < ch) { const k = rndPw(true); givePw(r.id, k); notes.push((r.place === 0 ? 'Winner bonus! ' : 'Lucky break! ') + r.n + ' found a ' + pwName(k) + '!'); }
  });
  if (perfect) p.hl.push(rows[0].n + ' shut everybody out in ' + e.g);
  if (e.sd) p.hl.push('Sudden death decided ' + e.g);
  if (p.wager) { Object.entries(p.wager).forEach(([sid, tgt]) => { if (!pside(sid)) return; const won = rows.some(r => r.id === tgt && r.place === 0 && r.s > 0); addStars(sid, won ? 1 : -1); notes.push(pside(sid).name + (won ? ' won the bet: +1 star' : ' lost the bet: -1 star')); }); p.wager = null; }
  if (p.potato) { const r = rows.find(x => x.id === p.potato); if (r && r.place === maxPlace && maxPlace > 0) { addStars(r.id, -1); notes.push('BOOM! ' + r.n + ' came in last and loses a star'); p.hl.push(r.n + ' got blown up by the Ticking Bomb'); } else if (r) notes.push(r.n + ' survived the Ticking Bomb'); p.potato = null; }
  p.mult = 1; p.reverse = false; p.jackpot = 0;
  // track worst rank for the Comeback Kid award
  standing().forEach((s, i) => { const ps = p.ps[s.id]; if (ps) ps.worst = Math.max(ps.worst, i); });
  const after = pLeader();
  if (after && after !== before && before) { notes.push('NEW LEADER: ' + pside(after).name + '!'); p.hl.push(pside(after).name + ' took the lead after ' + e.g); }
  p.lastRes = { g: e.g, gid: e.gid, rows, notes, last, newLead: after && after !== before ? after : null };
  p.idx++; p.phase = 'results'; save();
  V = 'party';
  setTimeout(() => { crowd('applause'); rows.forEach((r, i) => setTimeout(sfx.star, 300 + i * 220)); if (p.lastRes.newLead) setTimeout(() => announce('NEW LEADER!', pside(p.lastRes.newLead).name), 1200); }, 50);
}

// ----- events -----
function rollEvent() {
  const p = S.party, act = partySides();
  let evs = D.partyEvents.concat(EXTRA_EV).filter(ev => !(ev.id === 'bonus' && p.list.length >= 15) && !((ev.id === 'showdown' || ev.id === 'swap' || ev.id === 'robin') && act.length < 2));
  const ev = wpick(evs, x => RW(D.evRarity[x.id]));
  p.ev = { id: ev.id, name: ev.name, blurb: ev.blurb, stage: 'show', text: '', rar: D.evRarity[ev.id] || 'common' };
  p.phase = 'event'; save();
  setTimeout(() => { sfx.drum(10); setTimeout(() => { sfx.boom(); if (p.ev && p.ev.rar === 'legendary') { confetti(220, ['#ffcf4a','#fff','#ffb300']); announce('LEGENDARY!', p.ev.name); } else if (p.ev && p.ev.rar === 'rare') announce('RARE EVENT!', p.ev.name); }, 750); }, 50);
}
function applyEvent() {
  const p = S.party, ev = p.ev, act = partySides(), ids = act.map(s => s.id), nm = id => pside(id).name, pick = () => ids[rnd(ids.length)];
  const touch = id => { if (p.ps[id]) p.ps[id].events++; };
  const st = standing().filter(s => !s.left), first = st[0], lastS = st[st.length - 1];
  let t = '';
  switch (ev.id) {
    case 'double': p.mult = 2; t = 'The next game is worth DOUBLE stars!'; break;
    case 'lucky': { const id = pick(); touch(id); if (Math.random() < .6) { addStars(id, 1); t = nm(id) + ' wins a star!'; } else { const k = rndPw(true); givePw(id, k); t = nm(id) + ' wins a ' + pwName(k) + '!'; } ev.who = id; break; }
    case 'catchup': { const lo = Math.min(...ids.map(id => p.stars[id] || 0)), c = ids.filter(id => (p.stars[id] || 0) === lo), id = c[rnd(c.length)], k = rndPw(true); touch(id); givePw(id, k); t = nm(id) + ' is in last, so they get a ' + pwName(k) + '!'; ev.who = id; break; }
    case 'mystery': { const id = pick(), r = Math.random(); touch(id); ev.who = id;
      const box = wpick([['star','common'],['pw','common'],['sock','common'],['rarepw','uncommon'],['bite','uncommon'],['two','rare'],['three','legendary']], x => RW(x[1]));
      ev.prize = box[1];
      if (box[0] === 'three') { addStars(id, 3); t = nm(id) + ' opens the box... LEGENDARY! THREE STARS!'; p.hl.push(nm(id) + ' found a Legendary Mystery Box'); }
      else if (box[0] === 'two') { addStars(id, 2); t = nm(id) + ' opens the box... RARE! Two stars!'; }
      else if (box[0] === 'star') { addStars(id, 1); t = nm(id) + ' opens the box... a star!'; }
      else if (box[0] === 'pw') { const k = wpick(['double','steal','skip'], () => 1); givePw(id, k); t = nm(id) + ' opens the box... a ' + D.powerups[k].name + '!'; }
      else if (box[0] === 'rarepw') { const k = Math.random() < .7 ? 'shield' : 'freeze'; givePw(id, k); t = nm(id) + ' opens the box... a ' + pwName(k) + '!'; }
      else if (box[0] === 'sock') t = nm(id) + ' opens the box... it\'s a sock. Just a sock.';
      else { addStars(id, -1); t = nm(id) + ' opens the box... it bites! -1 star'; }
      break; }
    case 'robin': if (first && lastS && first.id !== lastS.id && (p.stars[first.id] || 0) > 0) { addStars(first.id, -1); addStars(lastS.id, 1); touch(first.id); touch(lastS.id); t = nm(first.id) + ' gives a star to ' + nm(lastS.id) + '!'; } else t = 'Robin Hood looked around and found nothing worth stealing.'; break;
    case 'rain': t = ids.map(id => { const k = rndPw(true); givePw(id, k); touch(id); return nm(id) + ': ' + pwName(k); }).join(' · '); break;
    case 'potato': { const id = pick(); p.potato = id; touch(id); t = nm(id) + ' is holding the Ticking Bomb! Come in last next game and lose a star.'; ev.who = id; break; }
    case 'swap': { const sh = shuffle(ids), a = sh[0], b = sh[1], x = p.stars[a] || 0; p.stars[a] = p.stars[b] || 0; p.stars[b] = x; touch(a); touch(b); t = nm(a) + ' and ' + nm(b) + ' SWAP ALL THEIR STARS!'; p.hl.push('STAR SWAP between ' + nm(a) + ' and ' + nm(b)); break; }
    case 'bonus': { const pool = PARTY_IDS().filter(id => !p.list.includes(id)), src = pool.length ? pool : PARTY_IDS(), gid = src[rnd(src.length)]; p.list.splice(p.idx, 0, gid); t = gname(gid) + ' just got added. It\'s up next!'; break; }
    case 'starrain': ids.forEach(id => { addStars(id, 1); touch(id); }); t = 'Everyone gets a star!'; break;
    case 'tax': { const hi = Math.max(...ids.map(id => p.stars[id] || 0)); if (hi > 0) { const c = ids.filter(id => (p.stars[id] || 0) === hi); c.forEach(id => { addStars(id, -1); touch(id); }); t = c.map(nm).join(' & ') + ' pay' + (c.length === 1 ? 's' : '') + ' a star in taxes.'; } else t = 'Nobody has any stars to tax. Lucky.'; break; }
    case 'jackpot': p.jackpot = 3; t = 'Win the next game for 3 extra stars!'; break;
    case 'reverse': p.reverse = true; t = 'Next game, the lowest score gets the most stars!'; break;
    default: t = 'Nothing happens. Everyone breathe.';
  }
  ev.text = t; ev.stage = 'done'; save();
  sfx.star(); if (/STAR|star/.test(t)) confetti(60);
}

// ----- party views -----
function boardStrip(p) {
  return '<div class="road">' + p.list.map((gid, i) => { const g = gameById(gid), cls = i < p.idx ? 'done' : i === p.idx ? 'cur' : '';
    return '<div class="tile ' + cls + '" style="--tc:' + D.themes[g.theme].acc + '" title="' + esc(g.name) + '">' + icon(g.icon) + '<span>' + (i + 1) + '</span>' + (i === p.list.length - 1 ? '<em>x2</em>' : '') + '</div>'; }).join('<i class="dash"></i>') + '</div>';
}
const invHTML = sid => { const inv = (S.party.inv[sid] || {}); return Object.keys(D.powerups).filter(k => inv[k]).map(k => '<span class="inv">' + D.powerups[k].short + (inv[k] > 1 ? ' ' + inv[k] : '') + '</span>').join(''); };
function wheelSVG(labels, cols) {
  const n = labels.length;
  return '<svg class="wheel" viewBox="0 0 200 200">' + labels.map((l, i) => { const a0 = i / n * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / n * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2;
    const x0 = 100 + 98 * Math.cos(a0), y0 = 100 + 98 * Math.sin(a0), x1 = 100 + 98 * Math.cos(a1), y1 = 100 + 98 * Math.sin(a1), tx = 100 + 60 * Math.cos(am), ty = 100 + 60 * Math.sin(am);
    return '<path d="M100 100 L' + x0 + ' ' + y0 + ' A98 98 0 0 1 ' + x1 + ' ' + y1 + ' Z" fill="' + cols[i % cols.length] + '" stroke="#111"/><text x="' + tx + '" y="' + ty + '" font-size="11" font-family="Bungee" fill="#111" text-anchor="middle" dominant-baseline="middle" transform="rotate(' + (am * 180 / Math.PI + 90) + ' ' + tx + ' ' + ty + ')">' + esc(l) + '</text>'; }).join('') + '<circle cx="100" cy="100" r="12" fill="#fff" stroke="#111"/></svg>';
}
const PW_WHEEL = ['double','steal','skip','double','steal','skip'];
function renderParty() {
  const p = S.party;
  D.applyTheme('party');
  if (p.phase === 'game') p.phase = 'next';
  let h = '', ctr = '';
  if (p.phase === 'intro') {
    h = '<div class="marq"><h1>Party Time</h1><small>' + esc((D.decks.find(d => d.id === p.deck) || {}).name || '') + ' · ' + p.list.length + ' GAMES</small></div>' +
      '<div class="introav">' + partySides().map((s, i) => '<div style="--c:' + s.color + ';animation-delay:' + (.4 + i * .35) + 's">' + sav(s, '5em', 'cheer') + '<b>' + esc(s.name) + '</b></div>').join('') + '</div>' + boardStrip(p) +
      '<p class="note">Everyone gets stars every game. 1st place gets the most. The final game is worth double. Most stars at the end wins.</p>';
    ctr = '<button class="btn main big2" data-a="pspin">Spin for power-ups ▶</button>';
  } else if (p.phase === 'spin') {
    const act = partySides(), s = act[p.spinI];
    if (!s) { p.phase = 'next'; return renderParty(); }
    h = '<h2 class="ph">Power-up wheel</h2><div class="row" style="justify-content:center;gap:.6em">' + sav(s, '3em', 'cheer') + '<b style="font-family:var(--hf);font-size:1.6em;color:' + s.color + '">' + esc(s.name) + ', spin it!</b></div>' +
      '<div class="wwrap" style="margin-top:.6em">' + wheelSVG(PW_WHEEL.map(k => D.powerups[k].short), ['#ff4f81','#2ee6d6','#ffcf4a','#8a5cff','#19c37d','#ff7a45']) + '</div><div class="q qs" id="pwres" style="min-height:1.3em">' + (p.spinRes ? esc(s.name + ' got a ' + D.powerups[p.spinRes].name + '!') : '') + '</div>';
    ctr = p.spinRes ? '<button class="btn main big2" data-a="pspinnext">' + (p.spinI + 1 < act.length ? 'Next player ▶' : 'Let\'s party ▶') + '</button>' : '<button class="btn main big2" id="pwspin" data-a="pwheel">SPIN</button>';
  } else if (p.phase === 'next') {
    const st = standing(), g = gameById(p.list[p.idx]), last = p.idx === p.list.length - 1, fresh0 = p.idx === 0;
    h = '<h2 class="ph">' + (fresh0 ? 'The lineup' : 'Standings') + '</h2>' + boardStrip(p) + standingsHTML(st) +
      (g ? '<div class="upnext" style="--tc:' + D.themes[g.theme].acc + '">' + icon(g.icon) + '<div><span>' + (last ? 'FINAL GAME · DOUBLE STARS' : 'Up next · Game ' + (p.idx + 1) + ' of ' + p.list.length) + '</span><b>' + esc(g.name) + '</b>' + (p.mult > 1 ? '<span class="tag" style="background:#ffcf4a;color:#111">2x STARS</span>' : '') + (p.jackpot ? '<span class="tag" style="background:#ffcf4a;color:#111">JACKPOT +3</span>' : '') + (p.reverse ? '<span class="tag" style="background:#ff4040;color:#fff">REVERSE ROUND</span>' : '') + '</div></div>' : '');
    ctr = '<button class="btn main big2" data-a="pgo">Let\'s go ▶</button><button class="btn sm" data-a="pjoin">Someone joining</button><button class="btn sm" data-a="pleave">Someone leaving</button><button class="btn sm" data-a="pskipg">Swap this game</button><button class="btn sm" data-a="home">Pause party</button><button class="btn sm" data-a="pend">End party early</button>';
  } else if (p.phase === 'results') {
    const r = p.lastRes;
    h = '<h2 class="ph">' + esc(r.g) + ': stars</h2><div class="resrows">' + r.rows.map((x, i) => '<div class="resr" style="--c:' + x.c + ';animation-delay:' + (.2 + i * .22) + 's"><span class="plc">' + ordinal(x.place + 1) + '</span>' + sav({ members: x.m || [], color: x.c }, '2.6em', x.place === 0 ? 'cheer' : '') + '<b>' + esc(x.n) + '</b><span class="mut">' + x.s + ' pts</span><span class="stg">' + Array.from({ length: Math.min(12, x.stars + x.bonus) }, (_, k) => '<i class="fly" style="animation-delay:' + (.4 + i * .22 + k * .08) + 's">' + IC.star + '</i>').join('') + '<b>+' + (x.stars + x.bonus) + '</b></span></div>').join('') + '</div>' +
      (r.last ? '<p class="note">Final game: stars were doubled!</p>' : '') +
      (r.notes.length ? '<div class="notes">' + r.notes.map((n, i) => '<div style="animation-delay:' + (1 + i * .3) + 's">' + esc(n) + '</div>').join('') + '</div>' : '');
    ctr = '<button class="btn main big2" data-a="pnext">' + (p.idx >= p.list.length ? 'Who won?! ▶' : 'Next ▶') + '</button>';
  } else if (p.phase === 'event') {
    const ev = p.ev;
    h = '<div class="evcard r-' + (ev.rar || 'common') + (ev.stage === 'show' ? ' flip' : '') + '"><span class="row" style="gap:.4em;justify-content:center"><span class="tag">EVENT!</span>' + rtag(ev.rar) + '</span><b>' + esc(ev.name) + '</b><p>' + esc(ev.blurb) + '</p>' + (ev.stage === 'done' ? '<div class="evres">' + (ev.who ? sav(pside(ev.who) || { members: [], color: '#888' }, '3em', 'cheer') : '') + esc(ev.text) + '</div>' : '') + '</div>';
    if (ev.id === 'showdown' && ev.stage === 'q') {
      const ts = ev.ids.map(pside);
      h = '<h2 class="ph">Showdown!</h2><div class="sdvs">' + ts.map(s => '<div style="--c:' + s.color + '">' + sav(s, '3em') + '<b>' + esc(s.name) + '</b></div>').join('<span class="vs">VS</span>') + '</div>' + itemHTML(ev.it, ev.rev);
      ctr = (ev.rev ? '' : '<button class="btn" data-a="pshrev">Reveal</button>') + ts.map(s => '<button class="btn main" style="background:' + s.color + ';color:#111" data-a="pshwin" data-v="' + s.id + '">' + esc(s.name) + ' got it!</button>').join('') + '<button class="btn sm" data-a="pshwin" data-v="">Nobody got it</button>';
    } else if (ev.id === 'wager' && ev.stage === 'bet') {
      const act = partySides();
      h += '<div class="bets">' + act.map(s => '<div class="row" style="justify-content:center"><b style="color:' + s.color + ';min-width:7em">' + esc(s.name) + ' bets on</b>' + act.map(t => '<button class="btn sm' + ((ev.bets || {})[s.id] === t.id ? ' main' : '') + '" data-a="pbet" data-v="' + s.id + ':' + t.id + '">' + esc(t.name) + '</button>').join('') + '<button class="btn sm' + ((ev.bets || {})[s.id] ? '' : ' main') + '" data-a="pbet" data-v="' + s.id + ':">No bet</button></div>').join('') + '</div>';
      ctr = '<button class="btn main big2" data-a="pbetlock">Lock in bets</button>';
    } else ctr = ev.stage === 'done' ? '<button class="btn main big2" data-a="pevdone">Continue ▶</button>' : '<button class="btn main big2" data-a="pevgo">' + (ev.id === 'nothing' ? 'Okay...' : 'Make it happen!') + '</button>';
  } else if (p.phase === 'podium') {
    const st = standing(), top = st.slice(0, 3), order = [top[1], top[0], top[2]].filter(Boolean), wins = partyWinners();
    h = '<h2 class="ph">And the winner is...</h2><div class="podium">' + order.map(s => { const pl = st.indexOf(s); return '<div class="pod p' + (pl + 1) + '" style="--c:' + s.color + '"><div class="pava">' + (pl === 0 ? '<div class="crown">' + IC.crown + '</div>' : '') + sav(s, pl === 0 ? '6em' : '4em', pl === 0 ? 'cheer' : '') + '<b>' + esc(s.name) + '</b><span>' + (p.stars[s.id] || 0) + '★ · ' + (p.pts[s.id] || 0) + ' pts</span></div><div class="block">' + (pl + 1) + '</div></div>'; }).join('') + '</div>' +
      (st.length > 3 ? '<div class="wrest">' + st.slice(3).map((s, i) => '<div class="wr" style="--c:' + s.color + '">' + sav(s, '2em', 'sad') + '<b>' + ordinal(i + 4) + ' ' + esc(s.name) + '</b><span>' + (p.stars[s.id] || 0) + '★</span></div>').join('') + '</div>' : '') +
      '<p class="note podnote">' + (wins.length > 1 ? 'It\'s a tie! ' + wins.map(id => pside(id).name).join(' & ') + ' share the crown.' : wins.length ? pside(wins[0]).name + ' wins the party!' : '') + '</p>';
    ctr = '<button class="btn main big2" data-a="pawards">See the awards ▶</button>';
  } else if (p.phase === 'awards') {
    const aw = partyAwards();
    h = '<h2 class="ph">Party awards</h2><div class="awards">' + aw.map((a, i) => '<div class="aw" style="animation-delay:' + i * .25 + 's"><span class="tag">' + esc(a.name) + '</span><div class="row" style="justify-content:center;gap:.3em">' + a.who.map(id => sav(pside(id), '2.4em', 'cheer')).join('') + '</div><b>' + esc(a.who.map(id => pside(id).name).join(' & ')) + '</b><small>' + esc(a.why) + '</small></div>').join('') + '</div>' +
      (p.hl.length ? '<div class="notes" style="margin-top:1em"><b>Highlights</b>' + p.hl.slice(-8).map(x => '<div>' + esc(x) + '</div>').join('') + '</div>' : '');
    ctr = '<button class="btn main big2" data-a="precap">Night recap ▶</button>';
  } else if (p.phase === 'recap') {
    const st = standing(), ps = id => p.ps[id] || newPS2(), fr = {}; st.forEach((x, i) => fr[x.id] = i);
    const cols = [['Stars', id => (p.stars[id] || 0) + '★'], ['Games won', id => ps(id).wins], ['2nd places', id => ps(id).seconds], ['Points', id => p.pts[id] || 0], ['Steals', id => ps(id).steals], ['Power-ups used', id => ps(id).used], ['Best win streak', id => ps(id).best || 0], ['Spots climbed', id => Math.max(0, (ps(id).worst || 0) - fr[id])]];
    const best = cols.map(c => { const v = st.map(x => parseFloat(c[1](x.id)) || 0); return Math.max(...v); });
    h = '<h2 class="ph">Night recap</h2><div class="recap"><table><tr><th></th>' + cols.map(c => '<th>' + c[0] + '</th>').join('') + '</tr>' +
      st.map(x => '<tr style="--c:' + x.color + '"><td class="rn"><div class="rnw">' + sav(x, '1.8em') + '<b>' + esc(x.name) + '</b></div></td>' + cols.map((c, i) => { const v = c[1](x.id), n = parseFloat(v) || 0; return '<td' + (n > 0 && n === best[i] ? ' class="rbest"' : '') + '>' + v + '</td>'; }).join('') + '</tr>').join('') + '</table>' +
      ((p.tl || []).length ? '<div class="tline"><span class="mut">Game by game</span>' + p.tl.map((t, i) => '<div class="tg" title="' + esc(t.g) + '"><small>' + (i + 1) + '</small><span>' + esc(t.g) + '</span><div class="row" style="gap:.15em;justify-content:center">' + (t.w.length ? t.w.map(id => { const sd = pside(id); return sd ? sav(sd, '1.5em') : ''; }).join('') : '<i class="mut">nobody</i>') + '</div></div>').join('') + '</div>' : '') + '</div>';
    ctr = '<button class="btn main big2" data-a="pfinish">Finish & save the party</button>';
  }
  app.innerHTML = topBar('Party', p.phase === 'next', '<span class="prog">' + (p.phase === 'intro' || p.phase === 'spin' ? 'Starting' : 'Game ' + Math.min(p.idx + (p.phase === 'next' ? 1 : 0), p.list.length) + ' of ' + p.list.length) + '</span>') + '<div class="stage pstage">' + h + '</div><div class="bar">' + ctr + '</div>';
}
const ordinal = n => n + (['th','st','nd','rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
function standingsHTML(st) {
  const p = S.party, mx = Math.max(1, ...st.map(s => p.stars[s.id] || 0)), lead = pLeader();
  return '<div class="stand">' + st.map((s, i) => '<div class="str' + (s.left ? ' left' : '') + '" style="--c:' + s.color + ';animation-delay:' + i * .08 + 's"><span class="rk1">' + (i + 1) + '</span>' + sav(s, '2.4em', s.id === lead ? 'cheer' : '') + '<b>' + esc(s.name) + (s.left ? ' (left)' : '') + '</b>' +
    '<div class="sbar"><i style="width:' + ((p.stars[s.id] || 0) / mx * 100) + '%"></i></div><span class="stc">' + IC.star + '<b data-cu="' + (p.stars[s.id] || 0) + '" data-from="' + ((p.prev || {})[s.id] || 0) + '">' + ((p.prev || {})[s.id] || 0) + '</b></span><span class="mut ptsm">' + (p.pts[s.id] || 0) + ' pts</span><span class="invs">' + invHTML(s.id) + '</span></div>').join('') + '</div>';
}
function partyWinners() { const st = standing(), p = S.party; if (!st.length) return []; const a = st[0]; return st.filter(s => (p.stars[s.id] || 0) === (p.stars[a.id] || 0) && (p.pts[s.id] || 0) === (p.pts[a.id] || 0)).map(s => s.id); }
function partyAwards() {
  const p = S.party, ids = p.sides.map(s => s.id), finalRank = {}; standing().forEach((s, i) => finalRank[s.id] = i);
  const defs = [
    ['MVP', 'Won the most games', id => p.ps[id].wins],
    ['Biggest Liar', 'Most points from bluffing games', id => p.ps[id].liar],
    ['Steal King', 'Most successful steals', id => p.ps[id].steals],
    ['Comeback Kid', 'Climbed the most spots from their worst spot', id => p.ps[id].worst - finalRank[id]],
    ['Trivia Brain', 'Most trivia points', id => p.ps[id].trivia],
    ['Music Head', 'Most points in music games', id => p.ps[id].music],
    ['Silver Medal Magnet', 'Most 2nd place finishes', id => p.ps[id].seconds],
    ['Unluckiest', 'Lost the most stars to events and bets', id => p.ps[id].lost],
    ['Power Player', 'Used the most power-ups', id => p.ps[id].used],
    ['Clutch', 'Won the final game', id => p.ps[id].finalWin],
    ['Point Machine', 'Most points all party', id => p.pts[id] || 0],
    ['Chaos Magnet', 'Got hit by the most events', id => p.ps[id].events]
  ];
  const out = [];
  defs.forEach(([name, why, f]) => { const v = ids.map(id => [id, p.ps[id] ? f(id) : 0]).filter(x => x[1] > 0); if (!v.length) return; const mx = Math.max(...v.map(x => x[1])), who = v.filter(x => x[1] === mx).map(x => x[0]); if (who.length <= 2) out.push({ name, why, who }); });
  return out;
}
function finishParty() {
  const p = S.party, wins = partyWinners();
  const rec = { id: p.id, ts: p.ts, end: Date.now(), deck: p.deck, games: p.list.slice(0, p.idx), sides: p.sides.map(s => ({ id: s.id, n: s.name, c: s.color, m: s.members, stars: p.stars[s.id] || 0, pts: p.pts[s.id] || 0 })), w: wins, awards: partyAwards().map(a => ({ name: a.name, who: a.who })), hl: p.hl.slice(-12), tl: (p.tl || []).slice(0, 40) };
  if (!PRACTICE && rec.games.length) { S.parties.push(rec); if (S.parties.length > 200) S.parties.shift(); }
  S.party = null; save(); V = 'home'; toast(rec.games.length ? 'Party saved to the Hall of Fame!' : 'Party ended');
}
function spinPw() {
  const p = S.party, act = partySides(), s = act[p.spinI]; if (!s || p.spinRes) return;
  const k = rnd(PW_WHEEL.length), wheel = document.querySelector('.wheel'), btn = $('#pwspin');
  if (btn) btn.disabled = true;
  const deg = 360 * 6 + (360 - (k + .5) * 360 / PW_WHEEL.length);
  if (wheel) wheel.style.transform = 'rotate(' + deg + 'deg)';
  sfx.whoosh(); wheelTicks(deg, PW_WHEEL.length);
  setTimeout(() => { if (!S.party) return; givePw(s.id, PW_WHEEL[k]); p.spinRes = PW_WHEEL[k]; save(); sfx.fanfare(); render(); }, 4300);
}
function partyJoinLeave(join) {
  const p = S.party, o = document.createElement('div'); o.className = 'ov';
  const inIds = p.sides.filter(s => !s.left).flatMap(s => s.members), teams = !!p.teams;
  let body;
  if (join) { const cand = visPlayers().filter(x => !inIds.includes(x.id)); body = cand.length ? cand.map(x => '<button class="btn" data-j="' + x.id + '">' + esc(x.name) + '</button>').join('') : '<p>Everyone is already in. Add a new player in Players & teams first.</p>'; }
  else body = (teams ? inIds.map(id => '<button class="btn" data-l="' + id + '">' + esc(P(id).name) + '</button>') : partySides().map(s => '<button class="btn" data-l="' + s.id + '">' + esc(s.name) + '</button>')).join('');
  o.innerHTML = '<div class="ovb"><h2>' + (join ? 'Who\'s joining?' : 'Who\'s leaving?') + '</h2><p>' + (join ? 'They start with 0 stars.' : 'They keep their stars and still show up on the podium.') + '</p><div class="row" style="justify-content:center">' + body + '</div><div class="row" id="jt" style="justify-content:center"></div><button class="btn sm" data-x="1">Cancel</button></div>';
  document.body.appendChild(o);
  o.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.x) return o.remove();
    if (b.dataset.j) {
      const pid = b.dataset.j;
      if (!teams) { const old = pside(pid); if (old) old.left = false; else { p.sides.push({ id: pid, name: P(pid).name, color: P(pid).color, members: [pid], left: false }); p.stars[pid] = 0; p.prev[pid] = 0; p.pts[pid] = 0; p.inv[pid] = {}; p.ps[pid] = newPS2(); } if (!S.present.includes(pid)) S.present.push(pid); save(); o.remove(); toast(P(pid).name + ' joined the party!'); sfx.ding(); render(); return; }
      o.querySelector('#jt').innerHTML = '<b>Which team?</b>' + p.sides.map(s => '<button class="btn" data-jt="' + s.id + '" data-p="' + pid + '" style="border-color:' + s.color + '">' + esc(s.name) + '</button>').join('');
      return;
    }
    if (b.dataset.jt) { const s = pside(b.dataset.jt); s.members.push(b.dataset.p); s.left = false; save(); o.remove(); toast(P(b.dataset.p).name + ' joined ' + s.name + '!'); render(); return; }
    if (b.dataset.l) {
      const id = b.dataset.l;
      if (partySides().length <= 2 && (!teams || (pside(sideOfParty(id)) || {}).members.length === 1)) { toast('A party needs at least 2 sides left. End it early instead.'); return; }
      if (!teams) pside(id).left = true; else { const s = pside(sideOfParty(id)); s.members = s.members.filter(m => m !== id); if (!s.members.length) s.left = true; }
      save(); o.remove(); toast('Bye! Their stars stay on the board.'); render();
    }
  };
}
const sideOfParty = pid => (S.party.sides.find(s => s.members.includes(pid)) || {}).id;
const PACT = {
  psetup: () => { if (S.party) { V = 'party'; return; } newPS(); V = 'psetup'; },
  presume: () => { V = 'party'; if (S.party.phase === 'game') S.party.phase = 'next'; },
  pslen: v => { PS.len = Math.max(1, Math.min(15, +v)); dealDeck(); },
  psdeck: v => { PS.deck = v; if (v === 'pick') PS.list = []; dealDeck(); },
  psdeal: () => dealDeck(),
  psroll: v => { rerollSlot(+v); sfx.tick(); },
  psdel: v => { PS.list.splice(+v, 1); if (PS.deck !== 'pick') PS.len = Math.max(1, PS.list.length); },
  psadd: () => gamePicker(id => { if (PS.deck === 'pick' && PS.list.length < PS.len) PS.list.push(id); else { PS.list.push(id); PS.len = Math.min(15, PS.list.length); } }),
  psgo: () => startParty(),
  pspin: () => { S.party.phase = 'spin'; S.party.spinI = 0; S.party.spinRes = null; save(); },
  pwheel: () => { spinPw(); return false; },
  pspinnext: () => { const p = S.party; p.spinI++; p.spinRes = null; if (p.spinI >= partySides().length) { p.phase = 'next'; announce('GAME 1!', gname(p.list[0])); } save(); },
  pgo: () => { openGame(S.party.list[S.party.idx]); },
  pnext: () => { const p = S.party; if (p.idx >= p.list.length) { p.phase = 'podium'; save(); setTimeout(podiumShow, 60); } else rollEvent(); },
  pevgo: () => { const ev = S.party.ev;
    if (ev.id === 'showdown') { const st = standing().filter(s => !s.left); ev.ids = [st[0].id, st[1].id]; const qa = PARTY_IDS().map(gameById).filter(g => g.engine === 'qa'), g = qa[rnd(qa.length)]; ev.it = sdItem(g); ev.rev = false; ev.stage = 'q'; sfx.boom(); save(); return; }
    if (ev.id === 'wager') { ev.stage = 'bet'; ev.bets = {}; save(); return; }
    applyEvent(); },
  pshrev: () => { S.party.ev.rev = true; sfx.reveal(); },
  pshwin: v => { const ev = S.party.ev; if (v) { addStars(v, 1); if (S.party.ps[v]) S.party.ps[v].events++; ev.text = pside(v).name + ' wins the showdown and a star!'; ev.who = v; confetti(60); sfx.ding(); } else ev.text = 'Nobody got it. No star this time.'; ev.stage = 'done'; save(); },
  pbet: v => { const [s, t] = v.split(':'), ev = S.party.ev; ev.bets = ev.bets || {}; if (t) ev.bets[s] = t; else delete ev.bets[s]; sfx.tick(); },
  pbetlock: () => { const ev = S.party.ev; S.party.wager = Object.keys(ev.bets || {}).length ? clone(ev.bets) : null; ev.text = S.party.wager ? Object.entries(ev.bets).map(([s, t]) => pside(s).name + ' → ' + pside(t).name).join(' · ') : 'Nobody bet. Smart, or scared?'; ev.stage = 'done'; save(); },
  pevdone: () => { const p = S.party; p.ev = null; p.phase = 'next'; save(); if (p.idx === p.list.length - 1) setTimeout(() => announce('LAST GAME!', 'Double stars!'), 200); },
  pjoin: () => partyJoinLeave(true),
  pleave: () => partyJoinLeave(false),
  pskipg: () => { const p = S.party, pool = PARTY_IDS().filter(id => !p.list.includes(id)); const src = pool.length ? pool : PARTY_IDS(); p.list[p.idx] = src[rnd(src.length)]; save(); sfx.whoosh(); },
  pend: () => ask('End the party early?', 'The podium uses the stars everyone has right now.', [{ t: 'End it', main: 1, fn: () => { S.party.phase = 'podium'; save(); V = 'party'; render(); setTimeout(podiumShow, 60); } }, { t: 'Keep partying' }]),
  pawards: () => { S.party.phase = 'awards'; save(); sfx.fanfare(); },
  precap: () => { S.party.phase = 'recap'; save(); sfx.whoosh(); },
  pfinish: () => finishParty(),
  pafter: () => partyAfterGame()
};
function podiumShow() {
  sfx.drum(28); setTimeout(() => crowd('podium'), 3000);
  setTimeout(() => { sfx.boom(); confetti(260); const w = partyWinners(); if (w.length === 1 && pside(w[0]).members.length === 1) sfx.jingle(P(pside(w[0]).members[0]).jingle || 0); else sfx.fanfare(); announce('PARTY CHAMPION!', w.map(id => pside(id).name).join(' & ')); }, 2900);
}

// ============ ROOM: host remote sync ============
let room = null, R = null, lastPub = 0, pubT = 0;
function snapshot() {
  const cut = t => (t == null ? '' : String(t)).slice(0, 500);
  const base = { pr: PRACTICE, v: V, rule: S.rule, go: goLabel() };
  if (M) { base.sides = sides().map(s => ({ id: s.id, n: s.name, c: s.color, s: mScore(s.id) })); base.prog = progressText(); }
  if (S.party) base.pty = partyLeaderText();
  if (V === 'howto' && HT) return Object.assign(base, { g: HT.g.name, rules: HOW(HT.g.id).rules.slice(0, 5).map(cut), endl: endLabel(HT.end) });
  if (V === 'sd' && SDI) return Object.assign(base, { g: 'Sudden death', q: cut(SDI.it.q), big: cut(SDI.it.big || SDI.it.emoji || ''), ans: cut(SDI.it.a + (SDI.it.ans2 ? ' (' + SDI.it.ans2 + ')' : '')), links: SDI.it.links || null, song: !!SDI.it.st, rev: SDI.rev, sd: SDI.ids.map(id => ({ id, n: sideById(id).name, c: sideById(id).color })) });
  if (V === 'win' && W) return Object.assign(base, { g: W.entry.g, win: W.winners.map(id => sideById(id).name || (W.ranked.find(s => s.id === id) || {}).name).join(' & ') || 'Nobody' });
  if (V === 'party' && S.party) { const p = S.party; return Object.assign(base, { ph: p.phase, pst: standing().slice(0, 6).map(s => s.name + ' ' + (p.stars[s.id] || 0) + '★').join(' · '), evt: p.ev ? cut(p.ev.name + ': ' + (p.ev.text || p.ev.blurb)) : '' }); }
  if (V !== 'game' || !G) return base;
  const g = G.g, st = G.st || {}, e = G.eng;
  const o = Object.assign(base, { g: g.name, gid: g.id, eng: g.engine, pts: e.pts ? e.pts(G) : 1, duel: g.duel || null });
  const cs = curSide(); if (cs && g.engine === 'qa' && !st.rev) Object.assign(o, { turn: sname(cs), miss: !!st.miss });
  if (g.engine === 'qa') { const it = st.it || {}; Object.assign(o, { q: cut(it.song ? (g.id === 'song' ? songModeText() : it.q) : it.q), big: cut(it.big || it.emoji || ''), clues: it.s ? it.s.slice(0, st.step).join(' · ') : '', more: !!(it.s && st.step < it.s.length && !st.rev), ans: cut(it.a + (it.ans2 ? ' (' + it.ans2 + ')' : '')), note: cut(it.n), links: it.links || null, song: !!it.st, rev: !!st.rev }); }
  else if (g.engine === 'jeop') { if (st.open) { const c = J()[st.b].cats[st.open[0]]; Object.assign(o, { q: cut(c.c[st.open[1]][0]), big: c.n + ' $' + (st.open[1] + 1) * 100, ans: cut(c.c[st.open[1]][1]), rev: !!st.rev }); } else if (st.b != null) Object.assign(o, { board: J()[st.b].cats.map(c => c.n), used: S.used['jeop' + st.b] || [], b: st.b }); else o.q = 'Pick a board on the TV'; }
  else if (g.engine === 'prompt') Object.assign(o, { q: cut(st.card && st.card.top), big: cut(st.card && st.card.big), ans: cut(st.card && st.card.a), rev: !!st.rev });
  else if (g.engine === 'grudge') Object.assign(o, { q: cut(st.it && st.it.q), big: cut(st.it && (st.it.big || st.it.emoji)), ans: cut(st.it && st.it.a), rev: !!st.rev, sc: st.sc });
  else if (g.engine === 'words') Object.assign(o, { q: st.cat || 'Pick a category on the TV', big: cut(st.word), ans: G.g.charades ? cut(st.word) : '' });
  else if (g.engine === 'grid') Object.assign(o, { q: 'Connections Grid', ans: st.p ? st.p.g.map(x => x.n + ': ' + x.w.join(', ')).join(' | ') : '' });
  else if (g.engine === 'feud' && st.m === 'play') Object.assign(o, { q: D.feud[st.qi], ans: ENG.feud.groups(st.qi).slice(0, 8).map(x => x.t + ' (' + x.n + ')').join(', ') });
  else o.q = 'Run this one on the TV';
  return o;
}
function goLabel() {
  if (V === 'howto') return 'Start the game';
  if (V === 'win') return inParty() ? 'Hand out the stars' : 'Back to games';
  if (V === 'sd') return SDI && !SDI.rev ? 'Reveal answer' : '';
  if (V === 'party' && S.party) { const p = S.party, ev = p.ev;
    if (p.phase === 'spin') return p.spinRes ? 'Next player' : 'Spin the wheel';
    if (p.phase === 'event') return ev && ev.stage === 'show' ? 'Make it happen' : ev && ev.stage === 'done' ? 'Continue' : '';
    return { intro: 'Spin for power-ups', next: "Let's go", results: 'Next', podium: 'See the awards', awards: 'Finish the party' }[p.phase] || ''; }
  return '';
}
function primaryGo() {
  if (V === 'howto') return startGame();
  if (V === 'win') return act(inParty() ? 'pafter' : 'wpick');
  if (V === 'sd') return act('sdrev');
  if (V === 'party' && S.party) { const p = S.party, ev = p.ev;
    if (p.phase === 'spin') return act(p.spinRes ? 'pspinnext' : 'pwheel');
    if (p.phase === 'event') { if (ev && ev.stage === 'show') return act('pevgo'); if (ev && ev.stage === 'done') return act('pevdone'); return; }
    const m = { intro: 'pspin', next: 'pgo', results: 'pnext', podium: 'pawards', awards: 'precap', recap: 'pfinish' }; if (m[p.phase]) return act(m[p.phase]); }
}
function pub(force) {
  if (!room || ROLE !== 'tv') return;
  pushPhones();
  clearTimeout(pubT);
  pubT = setTimeout(() => { lastPub = Date.now(); room.emit('state', snapshot()).catch(() => {}); }, force ? 0 : 120);
}
function handleCmd(m) {
  if (ROLE !== 'tv' || !m || !m.data) return;
  const d = m.data;
  if (d.c === 'hello') return pub(true);
  if (d.c === 'award' && d.side) return award(d.side, +d.p || 1);
  if (d.c === 'open' && gameById(d.v) && (V === 'home' || V === 'pick' || V === 'setup' || V === 'hall')) return act('open', d.v);
  if (d.c === 'jpick' && G && G.g.engine === 'jeop') return act('jpick', d.v);
  if (['reveal','next','step','home','rulette','spin','timer'].includes(d.c)) {
    if (d.c === 'timer') return startTimer(+d.v || 30);
    if (d.c === 'next' && G && G.g.engine === 'grudge') return act('gskip');
    return act(d.c, d.v);
  }
  if (d.c === 'gwin') return act('gwin', d.v);
  if (d.c === 'go') return primaryGo();
  if (d.c === 'clip') return act('clip');
  if ((d.c === 'tgot' || d.c === 'tmiss') && V === 'game' && curSide()) return act(d.c);
  if (d.c === 'sdwin' && V === 'sd' && SDI && SDI.ids.includes(d.v)) return act('sdwin', d.v);
  if (d.c === 'mendnow' && M && V === 'game') return finishMatch();
}
function send(c, v, p) { if (room) room.emit('cmd', { c, v, side: v, p }).catch(() => toast('Not connected')); else toast('Not connected to the TV yet'); }

function renderRemote() {
  D.applyTheme('hub');
  document.body.style.overflow = 'auto';
  const r = R;
  let h = '<div class="remote">' + (r && r.pr ? '<div class="pracbar" style="border-radius:.8em"><b>PRACTICE MODE</b><span>Nothing counts</span></div>' : '') + '<div class="row" style="justify-content:space-between"><h2 style="font-size:1.3em">Host remote</h2><span class="tag" style="background:' + (room && room.connected() ? '#19c37d' : '#ff4f81') + '">' + (room ? (room.connected() ? 'Connected' : 'Connecting...') : 'Offline') + '</span></div>';
  if (!room) { let saved = ''; try { saved = localStorage.getItem('gn-remote-code') || ''; } catch (e) {} h += '<div class="rcard"><b>Type the 4-letter code on the TV</b><div class="row" style="margin-top:.5em"><input id="rcode" maxlength="4" autocapitalize="characters" autocomplete="off" value="' + esc(saved) + '" style="flex:1;padding:.5em .8em;border-radius:.6em;border:0;font-size:1.4em;letter-spacing:.3em;text-transform:uppercase;width:6em"><button class="btn main" data-r="join">Connect</button></div></div>'; }
  else if (!r) h += '<div class="rcard">' + (room.connected() ? 'Connected! Waiting for the TV...' : 'Looking for the TV with code <b>' + esc(RCODE) + '</b>... Keep Game Night open on the laptop.') + ' <button class="btn sm" data-r="unjoin">Different code</button></div>';
  else if (r.v === 'howto') {
    h += '<div class="rcard"><span class="tag">' + esc(r.g) + '</span><ol style="margin:.5em 0 0;padding-left:1.2em">' + (r.rules || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ol><p class="mut" style="margin:.4em 0 0">' + esc(r.endl || '') + '</p></div>';
  } else if (r.v === 'win') {
    h += '<div class="rcard"><span class="tag">' + esc(r.g) + '</span><p style="font-weight:800;font-size:1.3em;margin:.4em 0 0">Winner: ' + esc(r.win) + '</p></div>';
  } else if (r.v === 'sd') {
    h += '<div class="rcard"><span class="tag" style="background:#ff4040;color:#fff">SUDDEN DEATH</span>' + (r.big ? '<p style="font-weight:800;margin:.5em 0 0">' + esc(r.big) + '</p>' : '') + '<p style="margin:.4em 0 0">' + esc(r.q || '') + '</p></div><div class="rans">' + (r.rev ? 'Revealed: ' : 'Answer: ') + esc(r.ans) + '</div>';
    if (r.song) h += '<button class="btn main" style="min-height:3em" data-r="clip">Play or stop the song on the TV</button>';
    if (r.links) h += '<div class="rcard"><b>Or play it on this phone</b><div class="links" style="justify-content:flex-start">' + r.links.map(l => '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(l.u) + '">' + esc(l.l) + '</a>').join('') + '</div></div>';
    h += '<div class="rgrid">' + (r.sd || []).map(x => '<button class="btn main" style="background:' + x.c + ';color:#111" data-r="sdwin" data-v="' + x.id + '">' + esc(x.n) + ' got it</button>').join('') + '</div>';
  } else if (r.v === 'party') {
    h += '<div class="rcard"><span class="tag">PARTY</span><p style="margin:.4em 0 0;font-weight:800">' + esc(r.pty || '') + '</p><p class="mut" style="margin:.3em 0 0">' + esc(r.pst || '') + '</p>' + (r.evt ? '<p style="margin:.4em 0 0">' + esc(r.evt) + '</p>' : '') + '</div>';
    if (!r.go) h += '<div class="rcard">This part happens on the TV.</div>';
  } else if (r.v !== 'game') {
    h += '<div class="rcard"><b>On the TV:</b> ' + ({ home: 'Home screen', pick: 'Picking a game', setup: 'Settings', hall: 'Hall of Fame', psetup: 'Setting up a party', editp: 'Editing a player' }[r.v] || 'Menus') + '</div>' + (r.pty ? '<div class="rcard"><b>Party paused:</b> ' + esc(r.pty) + '</div>' : '<div class="rcard"><b>Start a game</b><div class="rgrid" style="margin-top:.5em">' + GAMES.map(g => '<button class="btn sm" data-r="open" data-v="' + g.id + '">' + esc(g.name) + '</button>').join('') + '</div></div>');
  } else {
    if (r.prog) h += '<div class="rcard" style="padding:.5em 1em"><b>' + esc(r.prog) + '</b></div>';
    if (r.turn) h += '<div class="rcard" style="padding:.5em 1em;border-color:#ffcf4a"><b>' + esc(r.turn) + (/s$/i.test(r.turn) ? "'" : "'s") + ' turn</b>' + (r.miss ? ' · STEAL! Anyone else' : '') + '</div>' + (r.miss ? '' : '<div class="rgrid"><button class="btn main" data-r="tgot">' + esc(r.turn) + ' got it</button><button class="btn alt" data-r="tmiss">Missed</button></div>');
    h += '<div class="rcard"><span class="tag">' + esc(r.g) + '</span>' + (r.big ? '<p style="font-weight:800;margin:.5em 0 0">' + esc(r.big) + '</p>' : '') + (r.q ? '<p style="margin:.4em 0 0">' + esc(r.q) + '</p>' : '') + (r.clues ? '<p class="mut" style="margin:.4em 0 0">Shown: ' + esc(r.clues) + '</p>' : '') + '</div>';
    if (r.ans) h += '<div class="rans">' + (r.rev ? 'Revealed: ' : 'Answer: ') + esc(r.ans) + (r.note ? '<div style="font-weight:400;font-size:.8em;margin-top:.3em">' + esc(r.note) + '</div>' : '') + '</div>';
    if (r.song) h += '<button class="btn main" style="min-height:3em" data-r="clip">Play or stop the song on the TV</button>';
    if (r.links) h += '<div class="rcard"><b>Or play it on this phone</b><div class="links" style="justify-content:flex-start">' + r.links.map(l => '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(l.u) + '">' + esc(l.l) + '</a>').join('') + '</div><p class="mut" style="font-size:.8em;margin:.4em 0 0">Apple Music opens a search for the song. The title will show on this phone.</p></div>';
    if (r.board) h += '<div class="rcard"><b>Pick a clue</b><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:.25em;margin-top:.4em;font-size:.75em">' + r.board.map(n => '<div style="text-align:center;font-weight:800">' + esc(n) + '</div>').join('') + [0,1,2,3,4].map(ri => r.board.map((n, ci) => { const k = ci + '-' + ri, u = r.used.includes(k); return '<button class="btn sm" style="padding:.2em;border-radius:.4em" data-r="jpick" data-v="' + k + '"' + (u ? ' disabled' : '') + '>' + (ri + 1) * 100 + '</button>'; }).join('')).join('') + '</div></div>';
    h += '<div class="rgrid">' + (r.more ? '<button class="btn alt" data-r="step">Next clue</button>' : '') + '<button class="btn main" data-r="reveal">Reveal</button><button class="btn" data-r="next">Next</button><button class="btn" data-r="timer" data-v="30">30s timer</button><button class="btn" data-r="timer" data-v="60">60s timer</button><button class="btn" data-r="rulette">Rulette</button>' + (r.eng === 'jeop' ? '<button class="btn" data-r="home">Back to board</button>' : '') + '<button class="btn" data-r="mendnow">End game now</button></div>';
    if (r.sc) h += '<div class="rgrid">' + ['S','H'].map(x => '<button class="btn main" style="background:' + P(x).color + ';color:#111" data-r="gwin" data-v="' + x + '">Point ' + esc(P(x).name) + '</button>').join('') + '</div>';
  }
  if (r && r.go) h += '<button class="btn main" style="min-height:3.4em;font-size:1.1em" data-r="go">' + esc(r.go) + '</button>';
  if (r && r.sides && r.v === 'game') h += '<div class="rcard"><b>Give points' + (r.v === 'game' && r.pts > 1 ? ' (worth ' + r.pts + ')' : '') + '</b><div style="display:flex;flex-direction:column;gap:.4em;margin-top:.5em">' + r.sides.map(s => '<div class="row" style="justify-content:space-between"><span style="font-weight:800;color:' + s.c + '">' + esc(s.n) + ' · ' + s.s + '</span><span class="row"><button class="btn sm" data-r="award" data-v="' + s.id + '" data-p="-1">-1</button><button class="btn sm main" data-r="award" data-v="' + s.id + '" data-p="' + (r.pts || 1) + '">+' + (r.pts || 1) + '</button></span></div>').join('') + '</div></div>';
  if (r && r.rule) h += '<div class="rcard"><b>Rule in play:</b> ' + esc(r.rule) + '</div>';
  h += '<button class="btn sm" data-r="tv">Switch this device back to TV mode</button></div>';
  app.innerHTML = h;
}
app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-r]'); if (!b) return;
  const c = b.dataset.r;
  if (c === 'join') return joinRemote(($('#rcode') || {}).value);
  if (c === 'unjoin') { if (room) room.leave(); room = null; R = null; try { localStorage.removeItem('gn-remote-code'); history.replaceState(null, '', location.pathname); } catch (e) {} renderRemote(); return; }
  if (c === 'tv') { ROLE = 'tv'; startTVRoom(); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} document.body.style.overflow = ''; render(); return; }
  send(c, b.dataset.v, b.dataset.p);
});

// ============ WEBSITE: phone remote over PeerJS + song clips from Apple's free song search ============
const SITE = location.origin + location.pathname;
function roomCode() { let c = null; try { c = localStorage.getItem('gn-room'); } catch (e) {} if (!c) { c = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[rnd(24)]).join(''); try { localStorage.setItem('gn-room', c); } catch (e) {} } return c; }
let RCODE = null;
function makeWebRoom(role, code) {
  const H = {}, peersH = [], connH = [];
  let conns = [], open = false, peer = null, dead = false;
  const fire = (t, d, c) => (H[t] || []).forEach(f => { try { f({ data: d, sameTab: false, conn: c }); } catch (e) {} }), closeH = [];
  const status = () => connH.forEach(f => { try { f(api.connected()); } catch (e) {} });
  const wire = c => {
    c.on('open', () => { conns.push(c); peersH.forEach(f => f({ joined: [c.peer] })); status(); });
    c.on('data', m => { if (m && m.t) fire(m.t, m.d, c); });
    c.on('close', () => { conns = conns.filter(x => x !== c); closeH.forEach(f => { try { f(c); } catch (e) {} }); status(); if (role === 'remote' && !dead) setTimeout(join, 2500); });
    c.on('error', () => {});
  };
  const pid = 'gamenight-dbass-' + code.toLowerCase();
  function join() { if (dead || !peer || peer.destroyed) return; if (conns.length) return; const c = peer.connect(pid, { reliable: true }); wire(c); setTimeout(() => { if (!conns.length && !dead) join(); }, 6000); }
  function start() {
    if (!window.Peer) { setTimeout(start, 500); return; }
    peer = role === 'tv' ? new Peer(pid) : new Peer();
    peer.on('open', () => { open = true; status(); if (role === 'remote') join(); });
    peer.on('connection', c => { if (role === 'tv') wire(c); });
    peer.on('disconnected', () => { open = false; status(); try { peer.reconnect(); } catch (e) {} });
    peer.on('error', e => {
      if (role === 'tv' && e && e.type === 'unavailable-id') { try { localStorage.removeItem('gn-room'); } catch (x) {} RCODE = roomCode(); dead = true; peer.destroy(); room = makeWebRoom('tv', RCODE); hookRoom(); render(); }
      if (role === 'remote' && e && e.type === 'peer-unavailable') { status(); }
    });
  }
  const api = {
    emit(t, d) { conns.forEach(c => { try { if (c.open && !(t === 'state' && c.isPlayer)) c.send({ t, d }); } catch (e) {} }); return Promise.resolve(); },
    onClose(f) { closeH.push(f); },
    on(t, f) { (H[t] = H[t] || []).push(f); },
    onPeers(f) { peersH.push(f); }, onConnection(f) { connH.push(f); },
    connected() { return role === 'tv' ? open : conns.some(c => c.open); },
    code, leave() { dead = true; try { peer && peer.destroy(); } catch (e) {} }
  };
  start();
  return api;
}
function hookRoom() {
  room.on('cmd', m => { if (m.conn && m.conn.isPlayer) return; handleCmd(m); });
  room.on('state', m => { if (ROLE === 'remote') { R = m.data; renderRemote(); } });
  room.onPeers(ch => { if (ROLE === 'tv' && ch.joined.length) pub(true); });
  room.on('pl', m => { if (ROLE !== 'tv') return; const c = m.conn; if (m.data && m.data.a === 'hello') { c.isPlayer = true; room.lobby = (room.lobby || []).filter(x => x.open).concat(c); pushPhones(true); return; } handlePhone(m.data, c); });
  if (room.onClose) room.onClose(c => { if (ROLE !== 'tv') return; if (room.lobby) room.lobby = room.lobby.filter(x => x !== c); if (c.pid && PH.pl[c.pid] && PH.pl[c.pid].c === c) { delete PH.pl[c.pid]; toast(P(c.pid).name + "'s phone left"); render(); } });
  room.onConnection(c => { if (c && ROLE === 'remote') room.emit('cmd', { c: 'hello' }); if (ROLE === 'remote') renderRemote(); else if (V === 'home') render(); });
}
function startTVRoom() { if (room) return; RCODE = roomCode(); room = makeWebRoom('tv', RCODE); hookRoom(); setInterval(() => { if (ROLE === 'tv' && Date.now() - lastPub > 4000) pub(true); }, 4000); }
function joinRemote(code) { code = String(code || '').trim().toUpperCase(); if (!/^[A-Z]{4}$/.test(code)) return toast('The code is 4 letters'); if (room) room.leave(); RCODE = code; try { localStorage.setItem('gn-remote-code', code); history.replaceState(null, '', '#remote=' + code); } catch (e) {} room = makeWebRoom('remote', code); hookRoom(); renderRemote(); }
function qrSVG(text) { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; } }
const remoteURL = () => SITE + '#remote=' + RCODE;
function joinBox() {
  if (!RCODE) return '';
  const on = Object.keys(PH.pl);
  return '<div class="rbox"><div class="qr">' + qrSVG(SITE + '#join=' + RCODE) + '</div><div><b>Play on your phone</b><span>Scan it, or go to <u>' + esc(SITE.replace(/^https?:\/\//, '')) + '</u> and enter</span><em>' + RCODE + '</em>' +
    (on.length ? '<div class="row" style="gap:.25em">' + on.map(pid => av(P(pid), '1.8em')).join('') + '</div>' : '<span class="mut">' + (room && room.connected() ? 'Nobody on their phone yet' : 'Connecting...') + '</span>') +
    '<span class="mut" style="margin-top:.2em">Host remote (optional): add <b>#remote=' + RCODE + '</b> to the address</span></div></div>';
}
function remoteBox() { return RCODE ? '<div class="rbox"><div class="qr">' + qrSVG(remoteURL()) + '</div><div><b>Host remote</b><span>Scan with a phone, or go to <u>' + esc(SITE.replace(/^https?:\/\//, '')) + '</u> and enter</span><em>' + RCODE + '</em><span class="mut">' + (room && room.connected() ? 'Ready for the remote' : 'Connecting...') + '</span></div></div>' : ''; }

// ---- song clips ----
const CLIP = { a: null, t: 0, cache: {}, art: {}, playing: false };
function findClip(t, ar) {
  return new Promise(res => {
    const key = t + '|' + ar; if (key in CLIP.cache) return res(CLIP.cache[key]);
    const cb = 'gnclip' + Date.now() + rnd(1e6), sc = document.createElement('script');
    let fin = false; const done = v => { if (fin) return; fin = true; CLIP.cache[key] = v; try { delete window[cb]; } catch (e) {} sc.remove(); res(v); };
    const norm = x => String(x || '').toLowerCase().replace(/\(.*?\)|\[.*?\]/g, '').replace(/[^a-z0-9]/g, '');
    window[cb] = j => { const rs = (j && j.results || []).filter(x => x.previewUrl); const want = norm(t); const best = rs.find(x => norm(x.trackName).startsWith(want) || want.startsWith(norm(x.trackName))) || rs[0]; if (best && best.artworkUrl100) CLIP.art[key] = best.artworkUrl100.replace('100x100', '600x600'); done(best ? best.previewUrl : null); };
    sc.onerror = () => done(null); setTimeout(() => done(null), 7000);
    sc.src = 'https://itunes.apple.com/search?media=music&entity=song&limit=8&country=US&term=' + encodeURIComponent(t + ' ' + String(ar).split(/,|&| feat/i)[0]) + '&callback=' + cb;
    document.head.appendChild(sc);
  });
}
async function loadCover(it) { if (!it || !it.st) return; const key = it.st + '|' + it.sa; if (!(key in CLIP.cache)) await findClip(it.st, it.sa); if (CLIP.art[key] && G && G.st && G.st.it === it) { G.st.cover = CLIP.art[key]; render(); } }
const PICS = {};
// ---------- Picture Reveal: a photo under 20 tiles that come off one at a time ----------
// photo packs: each item's 4th field lists who it's for (D K S H M). 'mix' plays everything.
const PR_PACKS = [['mix', 'Everything'], ['D', 'Dallas'], ['K', 'Klo'], ['S', 'Skie'], ['H', "Khai'l"], ['M', 'Mom']];
const prPack = () => S.prPack || 'mix';
function prPackRow() { return '<div class="endbox"><b>Photos</b><div class="seg">' + PR_PACKS.map(p => '<button class="' + (prPack() === p[0] ? 'on' : '') + '" data-a="prpack" data-v="' + p[0] + '">' + esc(p[1]) + '</button>').join('') + '</div></div>'; }
function prPick(g) {
  const pk = prPack(), pool = g.list.map((x, i) => i).filter(i => pk === 'mix' || (g.list[i][3] || '').includes(pk));
  const key = g.id, used = S.used[key] || [];
  let open = pool.filter(i => !used.includes(i));
  if (!open.length) { S.used[key] = used.filter(i => !pool.includes(i)); open = pool; toast("You've seen every photo in this pack! Starting over."); }
  const i = open[rnd(open.length)]; (S.used[key] = S.used[key] || []).push(i); save(); return i;
}
let PRT = null;
const PR_N = 20;
function prStart(G) {
  const it = G.st.it; clearInterval(PRT);
  G.st.prOpen = []; G.st.prOrder = shuffle(Array.from({ length: PR_N }, (_, i) => i)); G.st.prImg = it.pic ? null : 'demo';
  if (it.pic) prLoad(it);
  PRT = setInterval(() => {
    if (!G || !G.st || G.st.it !== it || V !== 'game') return clearInterval(PRT);
    if (G.st.rev || !G.st.prImg || G.st.prImg === 'fail') return;
    if (G.inp && G.inp.kind === 'buzz' && G.inp.buzz && G.inp.buzz.length) return; // wait while someone is answering
    if (G.st.prOpen.length >= PR_N - 1) return;
    G.st.prOpen.push(G.st.prOrder[G.st.prOpen.length]); tone(1200 + G.st.prOpen.length * 25, .05, 'sine', .04); render();
  }, 1700);
}
async function prLoad(it) {
  let src = PRIMG[it.pic];
  if (src === undefined && /^https?:/.test(it.pic)) {
    src = it.pic + (it.pic.includes('?') ? '&' : '?') + 'lrl=1';
    try { await new Promise((ok, no) => { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.onload = ok; im.onerror = no; im.src = src; }); } catch (e) { src = null; }
    PRIMG[it.pic] = src;
  }
  if (src === undefined) {
    try {
      const j = await (await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(it.pic))).json();
      src = j.thumbnail ? j.thumbnail.source : null;
      if (src && j.originalimage && j.originalimage.width > 960) src = src.replace(/\/\d+px-/, '/960px-'); else if (j.originalimage) src = j.originalimage.source;
    } catch (e) { src = null; }
    if (src) { try { await new Promise((ok, no) => { const im = new Image(); im.onload = ok; im.onerror = no; im.src = src; }); } catch (e) { src = null; } }
    PRIMG[it.pic] = src;
  }
  if (G && G.st && G.st.it === it) { G.st.prImg = src || 'fail'; render(); }
}
const PRIMG = {};
function prHTML(G) {
  const s = G.st, open = new Set(s.rev ? Array.from({ length: PR_N }, (_, i) => i) : (s.prOpen || []));
  const img = s.prImg && s.prImg !== 'demo' && s.prImg !== 'fail' ? '<img src="' + esc(s.prImg) + '" alt="" referrerpolicy="no-referrer">' : s.prImg === 'demo' ? '<div class="prdemo">PRACTICE PICTURE</div>' : s.prImg === 'fail' ? '<div class="prdemo">The photo didn\'t load. Press Next for another one.</div>' : '<div class="prdemo">Loading the photo...</div>';
  return '<div class="prv">' + img + '<div class="prt">' + Array.from({ length: PR_N }, (_, i) => '<i class="' + (open.has(i) ? 'off' : '') + '" style="--d:' + (i % 5) * .03 + 's"></i>').join('') + '</div>' + (s.prImg && s.prImg !== 'demo' && s.prImg !== 'fail' && s.rev ? '<small class="prcred">Photo: ' + (/wikia|fandom/.test(s.prImg) ? 'Fandom wiki' : 'Wikipedia') + '</small>' : '') + '</div>' +
    (s.rev ? '' : '<div class="note">' + (open.size) + ' of ' + PR_N + ' tiles gone</div>');
}
async function loadPic(it) { if (!it || !it.pic) return; if (PICS[it.pic] === undefined) { PICS[it.pic] = null; try { const r = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(it.pic)); const j = await r.json(); PICS[it.pic] = j.thumbnail ? j.thumbnail.source : null; } catch (e) { PICS[it.pic] = null; } } if (PICS[it.pic] && G && G.st && G.st.it === it) { G.st.pic = PICS[it.pic]; render(); } }
function stopClip() { clearTimeout(CLIP.t); if (CLIP.a) { try { CLIP.a.pause(); } catch (e) {} } CLIP.a = null; CLIP.playing = false; const b = $('#clipbtn'); if (b) b.textContent = '▶ Play the song'; }
async function playClip(it, secs) {
  if (!it || !it.st) return;
  stopClip(); const b = $('#clipbtn'); if (b) b.textContent = 'Loading...';
  const url = await findClip(it.st, it.sa);
  if (!url) { toast('Couldn\'t find a clip for this one. Use the links under it.'); if (b) b.textContent = '▶ Play the song'; return; }
  const a = CLIP.a = new Audio(url); a.volume = 1; CLIP.playing = true;
  a.onended = () => stopClip();
  a.play().then(() => { const bb = $('#clipbtn'); if (bb) bb.textContent = '■ Stop'; }).catch(() => { toast('Tap Play again to start the song'); stopClip(); });
  if (secs) CLIP.t = setTimeout(stopClip, secs * 1000);
  if (G && G.st && G.st.it === it) G.st.played = true;
}
const clipSecs = () => (G && G.g.id === 'song' && S.songMode === 'intro') ? 3 : 0;
function clipHTML(it) {
  if (!it || !it.st || (G && G.g.id === 'song' && S.songMode === 'hum')) return '';
  return '<div class="row" style="justify-content:center;margin-top:.6em"><button class="btn main big2" id="clipbtn" data-a="clip">' + (CLIP.playing ? '■ Stop' : '▶ Play the song') + '</button>' + (clipSecs() ? '<span class="mut">Plays 3 seconds</span>' : '<span class="mut">30-second clip</span>') + '</div>';
}


// ============ PHONES: everyone plays on their own phone ============
// TV keeps: PH.pl[pid] = { c: connection, seen }   G.inp = what phones are being asked right now
const PH = { pl: {}, rosterSig: '', pushT: 0 };
const phonesOn = () => S.phones !== false && Object.keys(PH.pl).length > 0;
const onPhone = pid => !!PH.pl[pid];
const firstNum = t => { const m = String(t || '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; };
const normAns = t => String(t || '').toLowerCase().replace(/^(the|a|an)\s+/, '').replace(/[^a-z0-9]/g, '');
let INQ = 0;
function newInp(kind, o) { return Object.assign({ kind, qid: ++INQ, ans: {}, buzz: [], out: [], open: true }, o || {}); }
const inMatch = pid => M ? M.sides.some(s => s.members.includes(pid)) : S.present.includes(pid);
function inpWho(inp) { return Object.keys(PH.pl).filter(pid => inMatch(pid) && (!inp.only || inp.only.includes(pid))); }

function rosterMsg() {
  return S.players.filter(p => !p.hidden).map(p => ({ id: p.id, name: p.name, color: p.color, color2: p.color2, bg: p.bg, icon: p.icon, avt: p.avt, emoji: p.emoji, photo: p.photo, ring: p.ring, font: p.font, guest: p.guest }));
}
function sendTo(pid, t, d) { const x = PH.pl[pid]; if (x && x.c && x.c.open) try { x.c.send({ t, d }); } catch (e) {} }
function pushPhones(force) {
  if (ROLE !== 'tv' || !room) return;
  clearTimeout(PH.pushT);
  PH.pushT = setTimeout(() => {
    const sig = JSON.stringify(rosterMsg()).length + ':' + S.players.length;
    Object.keys(PH.pl).forEach(pid => { const x = PH.pl[pid]; if (x.sig !== sig) { sendTo(pid, 'roster', rosterMsg()); x.sig = sig; } sendTo(pid, 'ps', phoneState(pid)); });
    // phones that haven't picked a profile yet get the roster too
    (room.lobby || []).forEach(c => { try { if (c.open) { c.send({ t: 'roster', d: rosterMsg() }); c.send({ t: 'ps', d: { view: { k: 'lobby', taken: Object.keys(PH.pl) } } }); } } catch (e) {} });
  }, force ? 0 : 120);
}
// the TV decides what each phone shows
function phoneState(pid) {
  const me = { id: pid }, sd = M ? M.sides.find(s => s.members.includes(pid)) : null;
  const st = { look: S.look || 'current', me, score: sd ? mScore(sd.id) : null, side: sd ? sd.name : null, game: G ? G.g.name : null, prog: M ? progressText() : '', party: null, pw: null, view: { k: 'idle' } };
  if (S.party) { const ps = S.party.sides.find(s => s.members.includes(pid)); if (ps) st.party = { stars: S.party.stars[ps.id] || 0, rank: standing().findIndex(x => x.id === ps.id) + 1, of: S.party.sides.length }; }
  if (M && sd) { const w = pw(sd.id); st.pw = PWK().filter(k => (w[k] || 0) > 0 || armed[k] === sd.id).map(k => ({ k, n: w[k] || 0, on: armed[k] === sd.id, name: D.powerups[k].name, short: D.powerups[k].short })); st.frozen = armed.frozen === sd.id; st.targets = M.sides.filter(s => s.id !== sd.id).map(s => ({ id: s.id, name: s.name })); }
  const cs = curSide(); if (cs) st.turn = { name: sname(cs), mine: cs.members.includes(pid) };
  if (V === 'howto' && HT) st.view = { k: 'wait', msg: 'Up next: ' + HT.g.name, sub: 'Get ready!' };
  else if (V === 'win' && W) { const won = W.winners.some(id => (W.ranked.find(s => s.id === id) || { members: [] }).members.includes(pid)); st.view = won ? { k: 'won', msg: 'YOU WON!', line: P(pid).line || '', jg: P(pid).jingle || 0, wid: W.entry.id } : { k: 'wait', msg: 'Game over', sub: won ? '🎉🎉🎉' : 'Winner: ' + W.ranked.filter(s => W.winners.includes(s.id)).map(s => s.name).join(' & ') }; }
  else if (V === 'party' && S.party) {
    const pp = S.party, mySide = pp.sides.find(x => x.members.includes(pid)), pwon = (pp.phase === 'podium' || pp.phase === 'awards' || pp.phase === 'recap') && mySide && partyWinners().includes(mySide.id);
    st.view = pwon ? { k: 'won', msg: 'YOU WON THE PARTY!', line: P(pid).line || '', jg: P(pid).jingle || 0, wid: pp.id + ':party' } : { k: 'wait', msg: 'Party time!', sub: 'Watch the TV' };
  }
  else if ((V === 'game' || V === 'sd') && G) {
    const inp = G.inp;
    const priv = G.eng.privateFor ? G.eng.privateFor(G, pid) : null;
    if (priv) st.view = priv;
    else if (inp && inp.open !== false && inpWho(inp).includes(pid)) {
      const mine = inp.ans[pid];
      if (inp.kind === 'buzz') st.view = { k: 'buzz', qid: inp.qid, state: inp.buzz[0] === pid ? 'you' : inp.out.includes(pid) ? 'out' : inp.buzz.length ? 'other' : 'open', who: inp.buzz.length ? P(inp.buzz[0]).name : '' };
      else st.view = Object.assign({ k: inp.kind, qid: inp.qid, prompt: (inp.promptFor && inp.promptFor(pid)) || inp.prompt, sub: inp.sub, done: mine != null, mine }, inp.phone || {}, inp.kind === 'vote' ? { opts: inp.opts.filter(o => o.by !== pid).map(o => ({ id: o.id, t: o.t })) } : {});
    } else if (inp && inp.open === false && inp.result) st.view = { k: 'wait', msg: inp.result(pid) || 'Look at the TV!', sub: '' };
    else st.view = { k: 'idle', msg: cs ? (cs.members.includes(pid) ? 'Your turn! Answer out loud' : sname(cs) + "'s turn") : 'Watch the TV' };
  }
  return st;
}
// TV receives something from a phone
function handlePhone(d, c) {
  if (!d || !d.a) return;
  if (d.a === 'join') {
    const p = S.players.find(x => x.id === d.pid); if (!p) return;
    Object.keys(PH.pl).forEach(k => { if (PH.pl[k].c === c) delete PH.pl[k]; });
    if (PH.pl[d.pid] && PH.pl[d.pid].c !== c && PH.pl[d.pid].c.open) { try { c.send({ t: 'ps', d: { view: { k: 'lobby', taken: Object.keys(PH.pl), err: p.name + ' is already on another phone' } } }); } catch (e) {} return; }
    PH.pl[d.pid] = { c, sig: '' }; c.pid = d.pid; if (room.lobby) room.lobby = room.lobby.filter(x => x !== c);
    if (!S.present.includes(d.pid) && !M && !inParty()) { S.present.push(d.pid); save(); }
    toast(p.name + ' joined on their phone!'); sfx.ding(); render(); pushPhones(true); return;
  }
  if (d.a === 'newguest') {
    const name = String(d.name || '').trim().slice(0, 18); if (!name) return;
    let p = S.players.find(x => x.name.toLowerCase() === name.toLowerCase());
    if (!p) { p = { id: 'p' + Date.now().toString(36), name, tag: '', good: [], color: D.colorChoices[rnd(D.colorChoices.length)], icon: 'star', avt: 'emoji', emoji: d.emoji || D.emojiChoices[rnd(D.emojiChoices.length)], jingle: rnd(D.jingles.length), guest: true, hidden: false }; S.players.push(p); S.teams[p.id] = 'A'; save(); }
    return handlePhone({ a: 'join', pid: p.id }, c);
  }
  const pid = c.pid; if (!pid || !PH.pl[pid]) return;
  if (d.a === 'react') { floatReact(pid, String(d.e || '').slice(0, 4)); return; }
  if (d.a === 'pw' && M) { const sd = M.sides.find(s => s.members.includes(pid)); if (!sd) return; if (d.k === 'freeze') { const w = pw(sd.id); if (armed.freeze === sd.id) { usePw(sd.id, 'freeze'); return; } if (!w.freeze || armed.freeze || !d.target) return; w.freeze--; armed.freeze = sd.id; armed.frozen = d.target; stat(sd.id, 'used'); sfx.buzz(); flash('FROZEN!', sideById(d.target).name + ' is frozen this question'); render(); return; } usePw(sd.id, d.k); return; }
  const inp = G && G.inp; if (!inp || inp.qid !== d.qid || inp.open === false) return;
  if (d.a === 'buzz' && inp.kind === 'buzz') {
    if (inp.buzz.length || inp.out.includes(pid)) return;
    inp.buzz.push(pid); tone(880, .15, 'square', .12); tone(1320, .2, 'square', .1, .08);
    announce(P(pid).name.toUpperCase() + '!', 'buzzed in'); render(); return;
  }
  if (d.a === 'ans') {
    if (inp.ans[pid] != null && !inp.change) return;
    inp.ans[pid] = d.v; tone(1200, .06, 'triangle', .08);
    if (inp.onAns) inp.onAns(pid, d.v);
    render();
  }
}
function floatReact(pid, e) {
  if (ROLE !== 'tv') return; const p = P(pid), d = document.createElement('div'); d.className = 'react';
  d.style.left = (8 + Math.random() * 80) + '%'; d.innerHTML = '<span>' + esc(e) + '</span>' + av(p, '1.6em');
  document.body.appendChild(d); setTimeout(() => d.remove(), 3200);
}
// who has answered, shown on the TV
function phoneBar() {
  const inp = G && G.inp; if (!inp || !phonesOn() || inp.open === false || inp.kind === 'buzz') return '';
  const who = inpWho(inp); if (!who.length) return '';
  return '<div class="phbar">' + who.map(pid => '<span class="' + (inp.ans[pid] != null ? 'in' : '') + '">' + av(P(pid), '1.8em') + (inp.ans[pid] != null ? '<i>✓</i>' : '') + '</span>').join('') + '<em>' + who.filter(x => inp.ans[x] != null).length + ' of ' + who.length + ' answered</em></div>';
}
const allIn = inp => inp && inpWho(inp).every(pid => inp.ans[pid] != null);
function buzzBar() {
  const inp = G && G.inp; if (!inp || inp.kind !== 'buzz' || !phonesOn() || inp.open === false) return '';
  if (!inp.buzz.length) return '<div class="phbar"><em>Phones: first to buzz gets to answer!</em>' + (inp.out.length ? ' <span class="mut">Out: ' + inp.out.map(x => esc(P(x).name)).join(', ') + '</span>' : '') + '</div>';
  const p = P(inp.buzz[0]); return '<div class="buzzbn" style="--c:' + p.color + '">' + av(p, '2.4em', 'cheer') + '<b>' + esc(p.name) + ' buzzed in!</b></div>';
}
// set up what phones should do for the current question of a Q&A game
function qaPhoneSetup(G) {
  G.inp = null;
  if (!phonesOn() || !G.st || !G.st.it) return;
  const it = G.st.it, g = G.g, cs = curSide();
  if (g.id === 'price' || g.id === 'numbers') { G.inp = newInp('number', { prompt: g.id === 'price' ? 'What does it cost? ($)' : 'Your guess', sub: it.big || it.q }); return; }
  if (g.id === 'liar') { G.inp = newInp('text', { prompt: 'Write a FAKE answer that sounds real', sub: it.big, phone: { max: 40 }, liar: true }); return; }
  if (it.c) {
    const multi = it.multi && it.multi.length > 1 ? true : !!(it.multi && g.id === 'whose');
    G.inp = newInp('choice', { prompt: it.q, sub: it.big || '', phone: { opts: it.c, multi }, only: cs ? cs.members.slice() : null, onAns: cs ? (pid, v) => { if (!G.st.rev && !G.st.miss && !multi) act('choose', v); } : null });
    return;
  }
  if (!cs) G.inp = newInp('buzz', {});
}
// score phone answers when the answer is revealed
function qaPhoneScore(G) {
  const inp = G.inp; if (!inp || !M || inp.scored) return; inp.scored = true;
  const it = G.st.it, sideOfP = pid => (M.sides.find(s => s.members.includes(pid)) || {}).id, got = new Set();
  if (inp.kind === 'choice' && !curSide()) {
    Object.entries(inp.ans).forEach(([pid, v]) => { const ok = Array.isArray(v) ? (it.multi ? v.length === it.multi.length && v.every(x => it.multi.includes(x)) : v[0] === it.a) : v === it.a || (it.multi && it.multi.length === 1 && it.multi[0] === v); if (ok) got.add(sideOfP(pid)); });
  }
  if (inp.kind === 'number') {
    const target = it.v != null ? it.v : firstNum(it.a); if (isNaN(target)) return;
    const gs = Object.entries(inp.ans).map(([pid, v]) => [pid, parseFloat(String(v).replace(/[^0-9.\-]/g, ''))]).filter(x => !isNaN(x[1]));
    if (!gs.length) return;
    let pool = gs; if (G.g.id === 'price') { const under = gs.filter(x => x[1] <= target); pool = under.length ? under : [gs.slice().sort((a, b) => a[1] - b[1])[0]]; }
    const best = Math.min(...pool.map(x => Math.abs(target - x[1]))); pool.filter(x => Math.abs(target - x[1]) === best).forEach(x => got.add(sideOfP(x[0])));
    inp.guesses = gs.sort((a, b) => Math.abs(target - a[1]) - Math.abs(target - b[1]));
  }
  got.delete(undefined);
  got.forEach(sid => awardQuiet(sid, 1));
  if (got.size) { inp.winners = [...got]; setTimeout(() => flash('+1 ' + [...got].map(s => sideById(s).name).join(', ')), 300); }
  inp.open = false; inp.result = pid => got.has(sideOfP(pid)) ? 'You got it! +1' : 'Not this time';
}
// phone-side view of number guesses on the TV after reveal
function guessList(G) {
  const inp = G.inp; if (!inp || !inp.guesses || !G.st.rev) return '';
  return '<div class="glist">' + inp.guesses.map(([pid, v]) => '<span class="' + ((inp.winners || []).includes((M.sides.find(s => s.members.includes(pid)) || {}).id) ? 'w' : '') + '">' + av(P(pid), '1.6em') + esc(P(pid).name) + ' <b>' + (G.g.id === 'price' ? money(v) : v) + '</b></span>').join('') + '</div>';
}

// ============ PLAYER PHONE SCREEN ============
let PSV = null, PME = null, PDRAFT = {}, PLAST = '';
const REACTS = ['😂','🔥','😱','👏','💀','🤯','😤','🥶','❤️','👀'];
function plSend(d) { if (room) room.emit('pl', d); }
function renderPlayer(force) {
  D.look = PSV && PSV.look && PSV.look !== 'current' ? PSV.look : null;
  D.applyTheme('party'); document.body.style.overflow = 'auto';
  const v = PSV && PSV.view, sig = (PSV && PSV.look || '') + '|' + (v ? v.k + ':' + (v.qid || '') + ':' + (v.done ? 1 : 0) + ':' + (v.state || '') + ':' + (v.msg || '') + ':' + (v.word || '') + ':' + JSON.stringify(v.opts || '') + ':' + JSON.stringify(PSV.pw || '') + ':' + (PSV.score) + ':' + JSON.stringify(PSV.turn || '') + ':' + JSON.stringify(PSV.party || '') : 'none');
  const typing = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && app.contains(document.activeElement);
  if (!force && sig === PLAST && app.querySelector('.phone')) return;
  if (!force && typing && v && PLAST.split(':')[1] === String(v.qid || '') && !v.done) return;
  PLAST = sig;
  let h = '<div class="phone">';
  if (!room) {
    let saved = ''; try { saved = localStorage.getItem('gn-join-code') || ''; } catch (e) {}
    h += '<div class="marq sm"><h1>Living Room Live</h1></div><div class="rcard"><b>Type the 4-letter code on the TV</b><div class="row" style="margin-top:.5em"><input id="jcode" maxlength="4" autocapitalize="characters" autocomplete="off" value="' + esc(saved) + '" class="bigin"><button class="btn main" data-p="join">Join</button></div></div>';
  } else if (!PSV || !PSV.view) {
    h += '<div class="rcard">' + (room.connected() ? 'Connected! Loading...' : 'Looking for the TV with code <b>' + esc(RCODE) + '</b>... Keep Living Room Live open on the TV.') + '</div><button class="btn sm" data-p="unjoin">Different code</button>';
  } else if (v.k === 'lobby' || !PME) {
    const taken = (v && v.taken) || [];
    h += '<h2 class="ph2">Who are you?</h2>' + (v && v.err ? '<div class="rcard" style="border-color:#ff4040">' + esc(v.err) + '</div>' : '') + '<div class="pgrid2">' + S.players.map(p => '<button class="' + (taken.includes(p.id) ? 'taken' : '') + '" data-p="pick" data-v="' + p.id + '"' + (taken.includes(p.id) ? ' disabled' : '') + '>' + av(p, '3.6em') + '<b' + nf(p) + '>' + esc(p.name) + '</b>' + (taken.includes(p.id) ? '<small>already in</small>' : '') + '</button>').join('') + '</div>' +
      '<div class="rcard"><b>Not on the list?</b><div class="row" style="margin-top:.4em"><input id="gname" maxlength="18" placeholder="Your name" class="bigin" style="letter-spacing:0;text-transform:none"><button class="btn main" data-p="guest">Join</button></div></div>';
  } else {
    const me = P(PME);
    h += '<div class="phead" style="--c:' + me.color + '">' + av(me, '2.6em') + '<div><b' + nf(me) + '>' + esc(me.name) + '</b><span>' + (PSV.game ? esc(PSV.game) + (PSV.prog ? ' · ' + esc(PSV.prog) : '') : 'Waiting for a game') + '</span></div>' +
      (PSV.score != null ? '<em>' + PSV.score + '<small>pts</small></em>' : '') + (PSV.party ? '<em>' + PSV.party.stars + '★<small>#' + PSV.party.rank + '</small></em>' : '') + '</div>';
    if (PSV.turn && v.k !== 'secret') h += '<div class="pturn' + (PSV.turn.mine ? ' mine' : '') + '">' + (PSV.turn.mine ? "It's YOUR turn!" : esc(PSV.turn.name) + "'s turn") + '</div>';
    if (PSV.frozen) h += '<div class="pturn" style="background:#7fc8ff;color:#05304d">You\'re FROZEN this question 🥶</div>';
    h += '<div class="pbody">' + phoneView(v) + '</div>';
    if (PSV.pw && PSV.pw.length && v.k !== 'won') h += '<div class="ppw"><b>Power-ups</b><div class="row">' + PSV.pw.map(x => '<button class="btn' + (x.on ? ' main' : '') + '" data-p="pw" data-v="' + x.k + '"' + (!x.n && !x.on ? ' disabled' : '') + '>' + esc(x.name) + (x.n > 1 ? ' ×' + x.n : '') + (x.on ? ' (on)' : '') + '</button>').join('') + '</div><div id="ftg"></div></div>';
    h += '<div class="preact">' + REACTS.map(e => '<button data-p="react" data-v="' + e + '">' + e + '</button>').join('') + '</div>';
    h += '<button class="btn sm" data-p="switch" style="margin-top:.6em">Not ' + esc(me.name) + '? Switch</button>';
  }
  h += '</div>';
  app.innerHTML = h;
  const di = app.querySelector('[data-draft]'); if (di && PDRAFT[di.dataset.draft] != null && !di.value) di.value = PDRAFT[di.dataset.draft];
  if (v && v.k === 'draw') setupDrawPad(v);
  if (v && v.k === 'won' && PWON !== v.wid) { PWON = v.wid; phoneWin(v); }
}
let PWON = null;
// phones: tiny audio setup on the first tap (iPhones only allow sound after a tap), then play the player's own win song
function phoneAudio() { try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); FXG = AC.createGain(); FXG.gain.value = .9; FXG.connect(AC.destination); } AC.resume(); } catch (e) {} }
function phoneWin(v) { try { if (navigator.vibrate) navigator.vibrate([120, 60, 120, 60, 300]); } catch (e) {} phoneAudio(); if (AC && AC.state === 'running') sfx.jingle(v.jg || 0); }
function phoneView(v) {
  const done = '<div class="pdone">Locked in! ✓<small>Watch the TV</small></div>';
  switch (v.k) {
    case 'idle': case 'wait': return '<div class="pmsg"><b>' + esc(v.msg || 'Watch the TV') + '</b>' + (v.sub ? '<span>' + esc(v.sub) + '</span>' : '') + '</div>';
    case 'won': return '<div class="pwon"><div class="pwconf">' + ['🎉', '✨', '🏆', '✨', '🎉'].map((c, i) => '<i style="animation-delay:' + i * .15 + 's">' + c + '</i>').join('') + '</div><div class="crown">' + IC.crown + '</div>' + av(P(PME), '6em', 'cheer') + '<b>' + esc(v.msg) + '</b>' + (v.line ? '<i class="vline">"' + esc(v.line) + '"</i>' : '') + '<button class="btn sm" data-p="replaywin">▶ Play my win song</button></div>';
    case 'buzz':
      if (v.state === 'you') return '<div class="pbuzz you">YOU\'RE IN!<small>Say your answer out loud</small></div>';
      if (v.state === 'other') return '<div class="pbuzz other">' + esc(v.who) + ' got there first</div>';
      if (v.state === 'out') return '<div class="pbuzz other">You\'re out for this one</div>';
      return '<button class="pbuzz" data-p="buzz" data-v="' + v.qid + '">BUZZ</button>';
    case 'choice':
      if (v.done) return (v.sub ? '<p class="psub">' + esc(v.sub) + '</p>' : '') + done;
      return '<p class="pq">' + esc(v.prompt || '') + '</p>' + (v.sub ? '<p class="psub">' + esc(v.sub) + '</p>' : '') + '<div class="pchs' + (v.multi ? ' multi' : '') + '">' + v.opts.map(o => '<button data-p="' + (v.multi ? 'tog' : 'ans') + '" data-v="' + esc(o) + '" data-q="' + v.qid + '" class="' + ((PDRAFT[v.qid] || []).includes && (PDRAFT[v.qid] || []).includes(o) ? 'on' : '') + '">' + esc(o) + '</button>').join('') + '</div>' + (v.multi ? '<p class="psub">Pick everyone it belongs to</p><button class="btn main big2" data-p="sendmulti" data-q="' + v.qid + '">Lock it in</button>' : '');
    case 'vote':
      if (v.done) return done;
      return '<p class="pq">' + esc(v.prompt || 'Vote!') + '</p>' + (v.sub ? '<p class="psub">' + esc(v.sub) + '</p>' : '') + '<div class="pchs">' + v.opts.map(o => '<button data-p="ans" data-v="' + esc(o.id) + '" data-q="' + v.qid + '">' + esc(o.t) + '</button>').join('') + '</div>';
    case 'number': case 'text':
      if (v.done) return '<p class="psub">You said: <b>' + esc(v.mine) + '</b></p>' + done;
      return '<p class="pq">' + esc(v.prompt || '') + '</p>' + (v.sub ? '<p class="psub">' + esc(v.sub) + '</p>' : '') + '<div class="row"><input data-draft="' + v.qid + '" id="ptxt" class="bigin" style="letter-spacing:0;text-transform:none;flex:1" ' + (v.k === 'number' ? 'inputmode="decimal" placeholder="Type a number"' : 'maxlength="' + (v.max || 60) + '" placeholder="Type here"') + '></div><button class="btn main big2" data-p="sendtxt" data-q="' + v.qid + '">Send</button>';
    case 'multi':
      if (v.done) return done;
      return '<div class="sletter" style="font-size:3.4em">' + esc(v.letter) + '</div><p class="psub">Everything starts with ' + esc(v.letter) + '</p>' + v.cats.map((c, i) => '<label class="pml">' + esc(c) + '<input data-mi="' + i + '" class="bigin" style="letter-spacing:0;text-transform:none" autocomplete="off"></label>').join('') + '<button class="btn main big2" data-p="sendmulti2" data-q="' + v.qid + '">Send my answers</button>';
    case 'rank': {
      if (v.done) return done;
      const cur = PDRAFT[v.qid] || [];
      return '<p class="pq">' + esc(v.prompt) + '</p><p class="psub">Tap from best (1) to worst</p><div class="prank">' + v.opts.map(o => { const k = cur.indexOf(o); return '<button data-p="rk" data-v="' + esc(o) + '" data-q="' + v.qid + '" class="' + (k >= 0 ? 'on' : '') + '"><span>' + (k >= 0 ? k + 1 : '') + '</span>' + esc(o) + '</button>'; }).join('') + '</div><div class="row"><button class="btn sm" data-p="rkundo" data-q="' + v.qid + '">Undo</button>' + (cur.length === v.opts.length ? '<button class="btn main big2" data-p="sendrank" data-q="' + v.qid + '">Lock it in</button>' : '') + '</div>';
    }
    case 'secret': return '<div class="psecret"><span>' + esc(v.title || 'Only you can see this') + '</span><b>' + esc(v.word || '') + '</b>' + (v.banned && v.banned.length ? '<em>Don\'t say:</em>' + v.banned.map(x => '<i>' + esc(x) + '</i>').join('') : '') + (v.sub ? '<small>' + esc(v.sub) + '</small>' : '') + '</div>';
    case 'slider':
      if (v.done) return '<p class="psub">You said <b>' + esc(v.mine) + '</b></p>' + done;
      return '<p class="pq">' + esc(v.prompt) + '</p>' + (v.sub ? '<p class="psub">' + esc(v.sub) + '</p>' : '') + '<div class="pslider"><b id="slv">5</b><input type="range" min="' + (v.min || 1) + '" max="' + (v.max || 10) + '" value="5" id="sli"><div class="row" style="justify-content:space-between"><span>' + esc(v.lo || '1') + '</span><span>' + esc(v.hi || '10') + '</span></div></div><button class="btn main big2" data-p="sendslider" data-q="' + v.qid + '">Lock it in</button>';
    case 'draw':
      if (v.done) return done;
      return '<p class="pq">Draw: <b>' + esc(v.word) + '</b></p><p class="psub">Don\'t write any words! ' + (v.secs ? v.secs + ' seconds' : '') + '</p><canvas id="pad" width="600" height="600"></canvas><div class="row pcolors">' + ['#111','#ff4040','#ffb300','#19c37d','#2563eb','#a855f7','#ffffff'].map((c, i) => '<button data-p="pcol" data-v="' + c + '" style="background:' + c + '"' + (i === 0 ? ' class="on"' : '') + '></button>').join('') + '<button class="btn sm" data-p="pundo">Undo</button><button class="btn sm" data-p="pclear">Clear</button></div><button class="btn main big2" data-p="senddraw" data-q="' + v.qid + '">Done drawing</button>';
  }
  return '<div class="pmsg"><b>Watch the TV</b></div>';
}
// drawing pad
let PAD = null;
function setupDrawPad(v) {
  const c = $('#pad'); if (!c) return; const x = c.getContext('2d');
  PAD = PAD && PAD.qid === v.qid ? PAD : { qid: v.qid, strokes: [], col: '#111' };
  const redraw = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 600, 600); PAD.strokes.forEach(s => { x.strokeStyle = s.c; x.lineWidth = s.c === '#ffffff' ? 28 : 8; x.lineCap = x.lineJoin = 'round'; x.beginPath(); s.p.forEach((pt, i) => i ? x.lineTo(pt[0], pt[1]) : x.moveTo(pt[0], pt[1])); if (s.p.length === 1) x.lineTo(s.p[0][0] + .1, s.p[0][1]); x.stroke(); }); };
  PAD.redraw = redraw; redraw();
  let cur = null; const pos = e => { const r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 600), Math.round((e.clientY - r.top) / r.height * 600)]; };
  c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture(e.pointerId); cur = { c: PAD.col, p: [pos(e)] }; PAD.strokes.push(cur); redraw(); };
  c.onpointermove = e => { if (!cur) return; e.preventDefault(); const p = pos(e), l = cur.p[cur.p.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) > 3) { cur.p.push(p); redraw(); } };
  c.onpointerup = c.onpointercancel = () => { cur = null; };
}
function padData() { if (!PAD) return []; return PAD.strokes.slice(0, 400).map(s => ({ c: s.c, p: s.p.filter((_, i) => i % 2 === 0 || i === s.p.length - 1).slice(0, 300) })); }
function drawSVG(strokes, size) {
  return '<svg viewBox="0 0 600 600" class="drawing" style="width:' + (size || '100%') + '"><rect width="600" height="600" fill="#fff"/>' + (strokes || []).map(s => '<polyline fill="none" stroke="' + esc(s.c) + '" stroke-width="' + (s.c === '#ffffff' ? 28 : 8) + '" stroke-linecap="round" stroke-linejoin="round" points="' + s.p.map(p => p.join(',')).join(' ') + (s.p.length === 1 ? ' ' + (s.p[0][0] + .1) + ',' + s.p[0][1] : '') + '"/>').join('') + '</svg>';
}
function joinPlayer(code) {
  code = String(code || '').trim().toUpperCase(); if (!/^[A-Z]{4}$/.test(code)) return toast('The code is 4 letters');
  if (room) room.leave(); RCODE = code; ROLE = 'player';
  try { localStorage.setItem('gn-join-code', code); history.replaceState(null, '', '#join=' + code); } catch (e) {}
  room = makeWebRoom('remote', code);
  room.on('ps', m => { PSV = m.data; if (PSV && PSV.me && PSV.me.id) PME = PSV.me.id; if (PSV && PSV.view && PSV.view.k === 'lobby') PME = null; renderPlayer(); });
  room.on('roster', m => { if (Array.isArray(m.data)) { S.players = m.data; renderPlayer(true); } });
  room.onConnection(ok => { if (ok) { plSend({ a: 'hello' }); let me = null; try { me = localStorage.getItem('gn-me-' + code); } catch (e) {} if (me) plSend({ a: 'join', pid: me }); } renderPlayer(true); });
  renderPlayer(true);
}
app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-p]'); if (!b || ROLE !== 'player') return;
  phoneAudio();
  const c = b.dataset.p, v = b.dataset.v, q = +b.dataset.q;
  if (c === 'replaywin') { if (PSV && PSV.view && PSV.view.k === 'won') sfx.jingle(PSV.view.jg || 0); return; }
  if (c === 'join') return joinPlayer(($('#jcode') || {}).value);
  if (c === 'unjoin') { if (room) room.leave(); room = null; PSV = null; PME = null; try { localStorage.removeItem('gn-join-code'); history.replaceState(null, '', location.pathname); } catch (e) {} return renderPlayer(true); }
  if (c === 'pick') { try { localStorage.setItem('gn-me-' + RCODE, v); } catch (e) {} PME = v; plSend({ a: 'join', pid: v }); return; }
  if (c === 'guest') { const n = ($('#gname') || {}).value; if (!n || !n.trim()) return toast('Type your name'); plSend({ a: 'newguest', name: n.trim() }); return; }
  if (c === 'switch') { PME = null; try { localStorage.removeItem('gn-me-' + RCODE); } catch (e) {} if (room) { room.leave(); joinPlayer(RCODE); } return; }
  if (c === 'react') { plSend({ a: 'react', e: v }); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 300); return; }
  if (c === 'pw') {
    if (v === 'freeze' && !(PSV.pw.find(x => x.k === 'freeze') || {}).on) { const t = $('#ftg'); if (t) t.innerHTML = '<b>Freeze who?</b><div class="row">' + (PSV.targets || []).map(x => '<button class="btn sm" data-p="fz" data-v="' + x.id + '">' + esc(x.name) + '</button>').join('') + '</div>'; return; }
    plSend({ a: 'pw', k: v }); return;
  }
  if (c === 'fz') { plSend({ a: 'pw', k: 'freeze', target: v }); return; }
  if (c === 'buzz') { plSend({ a: 'buzz', qid: +v }); b.classList.add('hit'); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} return; }
  if (c === 'ans') { plSend({ a: 'ans', qid: q, v }); b.classList.add('on'); return; }
  if (c === 'tog') { const a = PDRAFT[q] = Array.isArray(PDRAFT[q]) ? PDRAFT[q] : []; const i = a.indexOf(v); i >= 0 ? a.splice(i, 1) : a.push(v); b.classList.toggle('on'); return; }
  if (c === 'sendmulti') { const a = PDRAFT[q] || []; if (!a.length) return toast('Pick at least one'); plSend({ a: 'ans', qid: q, v: a }); return; }
  if (c === 'sendtxt') { const t = ($('#ptxt') || {}).value; if (!t || !String(t).trim()) return toast('Type something first'); plSend({ a: 'ans', qid: q, v: String(t).trim().slice(0, 80) }); return; }
  if (c === 'sendmulti2') { const a = [...app.querySelectorAll('[data-mi]')].map(i => i.value.trim().slice(0, 40)); plSend({ a: 'ans', qid: q, v: a }); return; }
  if (c === 'rk') { const a = PDRAFT[q] = Array.isArray(PDRAFT[q]) ? PDRAFT[q] : []; if (!a.includes(v)) a.push(v); PLAST = ''; return renderPlayer(true); }
  if (c === 'rkundo') { (PDRAFT[q] || []).pop(); return renderPlayer(true); }
  if (c === 'sendrank') { plSend({ a: 'ans', qid: q, v: PDRAFT[q] }); return; }
  if (c === 'sendslider') { plSend({ a: 'ans', qid: q, v: +($('#sli') || {}).value }); return; }
  if (c === 'pcol') { if (PAD) PAD.col = v; app.querySelectorAll('.pcolors [data-v]').forEach(x => x.classList.toggle('on', x === b)); return; }
  if (c === 'pundo') { if (PAD) { PAD.strokes.pop(); PAD.redraw(); } return; }
  if (c === 'pclear') { if (PAD) { PAD.strokes = []; PAD.redraw(); } return; }
  if (c === 'senddraw') { const d = padData(); if (!d.length) return toast('Draw something first'); plSend({ a: 'ans', qid: q, v: d }); return; }
});
app.addEventListener('input', ev => { if (ROLE !== 'player') return; const t = ev.target; if (t.dataset.draft) PDRAFT[t.dataset.draft] = t.value; if (t.id === 'sli') { const o = $('#slv'); if (o) o.textContent = t.value; } });

window.__gnTest = { ph: () => PH.pl, armed: () => armed, snap: () => snapshot(), showRemote: d => { ROLE = 'remote'; R = d; renderRemote(); }, finish: () => finishMatch(), act: (a, v) => act(a, v), unlock: () => unlockAudio(), fx: k => playFx(k), rb: () => Object.keys(RECBUF).filter(k => RECBUF[k] && RECBUF[k] !== 'loading').length, crowd: k => { crowdAt = 0; crowd(k); }, cbuf: () => Object.entries(CROWDBUF).map(([k, v]) => k.split('/').pop() + ':' + (v && v.buf ? v.buf.duration.toFixed(1) + '/' + v.start.toFixed(2) + '/x' + v.gain.toFixed(2) : String(v))).join(' '), snd: () => SND(), mus: () => ({ track: MUS.track, src: MUS.el ? MUS.el.src.split('/').pop() : null, paused: MUS.el ? MUS.el.paused : null }), go: (v, t) => { V = v; SNDTAB = t; render(); } };
// ============ start ============
function splash() {
  const o = document.createElement('div'); o.className = 'splash';
  o.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;gap:1.4em"><div class="marq"><h1>Living Room Live</h1><small>THE FAMILY GAME NIGHT</small></div>' +
    '<div class="row" style="justify-content:center"><button class="btn main" id="stv" style="font-size:1.3em;padding:.6em 1.6em">' + IC.tv + ' This is the TV</button><button class="btn" id="sjoin" style="font-size:1.1em">' + IC.phone + ' Join on my phone</button><button class="btn" id="srem" style="font-size:1.1em">' + IC.phone + ' Host remote</button><button class="btn" id="sprac" style="font-size:1.1em;background:repeating-linear-gradient(45deg,#ffcf4a 0 1em,#ffb300 1em 2em);color:#2a1600;border-color:transparent">' + IC.dice + ' Just testing? Practice run (nothing saves)</button></div>' +
    '<p class="mut" style="max-width:34em;font-size:.8em">Tip: put the laptop on the TV in full screen. Space bar reveals and moves on. The host opens this same page on their phone, taps "host remote", and types the code on the TV.</p></div>';
  document.body.appendChild(o);
  o.querySelector('#stv').onclick = () => { unlockAudio(); sfx.fanfare(); ROLE = 'tv'; o.remove(); startTVRoom(); render(); };
  o.querySelector('#sprac').onclick = () => { unlockAudio(); ROLE = 'tv'; o.remove(); startTVRoom(); startPractice(); render(); };
  o.querySelector('#srem').onclick = () => { ROLE = 'remote'; o.remove(); render(); };
  o.querySelector('#sjoin').onclick = () => { ROLE = 'player'; o.remove(); renderPlayer(true); };
}
if (/join=/.test(location.hash)) { ROLE = 'player'; } else if (/remote/.test(location.hash)) { ROLE = 'remote'; render(); } else { render(); splash(); }

// website start: the TV opens a room when it's picked; a phone joins with the code
{ const m = location.hash.match(/remote=([A-Za-z]{4})/); if (m) setTimeout(() => joinRemote(m[1]), 50); const j = location.hash.match(/join=([A-Za-z]{4})/); if (j) setTimeout(() => joinPlayer(j[1]), 50); }
}
