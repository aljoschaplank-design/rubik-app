/* Ablauf: Übungen, Lernen, Lösen, Fälle, Timer, Speichern */
{
const C = window.Cube, V = window.View, { FACES, BASIC, SPLIT } = window.Lessons, { OLL, PLL, F2L } = window.Algs;
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const panel = $('#panel'), wait = ms => new Promise(r => setTimeout(r, ms)), pick = a => a[Math.random() * a.length | 0];
const HEX = { Y:'#ffd400', O:'#ff6a13', G:'#00a84f', W:'#f7f7f5', R:'#e01a2f', B:'#1257f0' };
const CK = { yellow:'Y', orange:'O', green:'G', white:'W', red:'R', blue:'B' };
const LEARN = ['Y','O','G','W','R','B'].map(k => HEX[k]), WCA = ['W','R','G','Y','O','B'].map(k => HEX[k]); // U R F D L B
const HOME = [-35, 28], SX = "R U R' U'";

/* ---------- Speicher ---------- */
let S = { done:{}, card:{}, alg:{}, times:[], del:[], best:{}, rd:{}, v:2, snd:true, let:false, insp:false, mode:'learn', les:'b1', set:'two', paint:null };
const KEY = 'dreh-raus-1';
const upgrade = o => { if (o && !(o.v >= 2)) { o.v = 2; o.done = o.done || {}; for (const k in SPLIT) if (o.done[k]) SPLIT[k].forEach(i => o.done[i] = 1); if (o.pos) o.pos = {}; } return o; };
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- Ton ---------- */
let ac; function snd(f = 1, v = .16, tone) { if (!S.snd) return; try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime, g = ac.createGain(); g.connect(ac.destination);
  if (tone) { const o = ac.createOscillator(); o.frequency.value = tone; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); o.connect(g); o.start(t); o.stop(t + .15); return; }
  const n = ac.sampleRate * .035 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = 1500 * f; q.Q.value = .8; s.buffer = b; g.gain.value = v; s.connect(q); q.connect(g); s.start(); } catch (e) {} }

/* ---------- Würfelzustand und Zugschlange ---------- */
let state = C.solved(), ex = null, gen = 0, queue = [], pumping = false, hist = [];
const MASK = (() => { const y = id => C.ST[id].p[1], k = id => C.kind(C.ST[id].p), top = id => id < 9;
  return { all:null, cross:id => k(id) === 1 || (k(id) === 2 && y(id) === -1), f1:id => k(id) === 1 || y(id) === -1, f2:id => k(id) === 1 || y(id) <= 0, f2l:id => k(id) === 1 || y(id) <= 0,
    oedge:id => y(id) <= 0 || (top(id) && k(id) < 3), oll:id => y(id) <= 0 || top(id), ll4:id => k(id) < 3 || y(id) <= 0 }; })();
const setState = s => { state = s; V.set(s); };
const setMask = m => { V.mask = MASK[m || 'all'] || null; V.paint(); };
async function pump() { if (pumping) return; pumping = true;
  while (queue.length) { const q = queue.shift(); if (q.gen !== gen) continue; const i = q.i;
    await V.turn(i.axis, i.layers, i.quarter, q.ms ?? (queue.length > 1 ? 90 : 190), 0, () => { snd(.8 + Math.random() * .5); commit(i.axis, i.layers, i.quarter, q.user); }); q.res && q.res(); }
  pumping = false; }
const enq = (tok, o = {}) => new Promise(res => { queue.push({ i: C.info(tok), gen, res, ...o }); pump(); });
function commit(axis, layers, quarter, user) { setState(C.turn(state, axis, layers, quarter)); if (user && ex && ex.turn) ex.turn(axis, layers, quarter); if (ex && ex.arrow) ex.arrow(); tools(); }
V.onTurn = (a, l, q) => { if (!q) { ex && ex.arrow && ex.arrow(); return; } snd(); commit(a, l, q, true); };
V.onTap = i => ex && ex.tap && ex.tap(i);
V.layersFor = (a, l) => ex && ex.layers ? ex.layers(a, l) : [l];
const userTok = t => { if (V.canTurn) enq(t, { user:true }); };
function reset() { gen++; queue = []; hist = []; ex = null; V.canTurn = true; V.tapOnly = false; V.colorOf = null; V.mark = null; V.arrow(null); metroStop(); V.letters(S.let); V.scheme = LEARN; }
function tools() { $('#tUndo').disabled = !(ex && ex.undo && ex.canUndo && ex.canUndo()); }
const field = c => { document.body.dataset.c = c; };
const say = t => { const e = $('.say'); if (e) e.textContent = t; };
const LEFT = { layer1: [[1,-1,1],[1,-1,-1],[-1,-1,-1],[-1,-1,1]], layer2: [[1,0,1],[1,0,-1],[-1,0,-1],[-1,0,1]] };
const until = (st, left) => { if (left) for (;;) { let s = until(st), n = 0; while (C.stage(s) === st && n++ < 12 && LEFT[st].filter(p => !C.CUB[p].every(i => C.ok(s, i))).length > left) s = C.apply(s, C.step(s).moves); if (C.stage(s) === st) return level(s); }
  if (st === 'wrongcorner') return C.apply(until('layer2'), "x2 U R U' L' U R' U' L x2"); if (st === 'broken') return C.apply(until('ycross'), pick(["R U R' U'", "U R U' R'", "L' U' L U"]));  let s; do { s = C.apply(C.solved(), C.scramble(22)); let n = 0; while (C.STAGES.indexOf(C.stage(s)) < C.STAGES.indexOf(st) && C.stage(s) !== 'done' && n++ < 60) s = C.apply(s, C.step(s).moves); } while (C.stage(s) !== st); return level(s); };
// Mitten wieder in Grundstellung drehen
const level = s => { for (const x of ['', 'x', 'x2', "x'", 'z', "z'"]) for (const y of ['', 'y', 'y2', "y'"]) { const z = C.apply(s, [x, y].filter(Boolean)); if (z[4] === 4 && z[22] === 22) return z; } return s; };

/* ---------- Übung: Algorithmus ---------- */
function AlgEx(o, host, done) {
  const unit = C.toks(o.alg), reps = o.reps || 1, seq = Array.from({ length: reps }, () => unit).flat();
  const base = o.base ? C.apply(C.solved(), o.base) : C.solved(), start = o.setup != null ? C.apply(base, o.setup) : C.apply(o.pre ? C.apply(base, o.pre) : base, C.inv(seq));
  let run = 0, i = 0, part = 0, mode, playing = false, miss = 0, t0 = 0, shown = {}, speed = 420, my = gen;
  const modes = o.modes || ['watch', 'follow', 'recall'], NM = { watch:'Zuschauen', follow:'Mitdrehen', recall:'Auswendig' };
  host.innerHTML = `<div class="seg" role="group" aria-label="Übungsart">${modes.map(m => `<button data-x="${m}">${NM[m]}</button>`).join('')}</div><div class="strip${unit.length > 11 ? ' long' : unit.length > 6 ? ' mid' : ''}"></div><p class="say" role="status"></p><div class="row ctl"></div>`;
  const strip = $('.strip', host), ctl = $('.ctl', host);
  const e = () => C.info(seq[i]), rep = () => Math.min(reps - 1, i / unit.length | 0);
  const draw = bad => { const b = rep() * unit.length, end = i >= seq.length; strip.innerHTML = unit.map((m, k) => { const n = b + k, ok = end || n < i, now = !end && n === i, hide = mode === 'recall' && !ok && !shown[n]; return `<button class="${ok ? 'ok' : now ? 'now' : ''}${now && bad ? ' bad' : ''}" ${now ? '' : 'tabindex="-1"'} aria-label="${hide ? 'verdeckt' : m}">${hide ? '?' : m}</button>`; }).join(''); };
  const arrow = () => { if (my !== gen) return; if (mode === 'watch' ? playing : mode === 'recall' && !shown[i]) return V.arrow(null); if (i >= seq.length) return V.arrow(null); const x = e(); V.arrow({ ...x, quarter: part && Math.abs(x.quarter) === 2 ? Math.sign(part) : x.quarter }); };
  const hint = () => mode === 'watch' ? 'Schau zu oder geh Zug für Zug durch.' : (reps > 1 ? `Durchgang ${rep() + 1} von ${reps}. ` : '') + (mode === 'recall' ? 'Welcher Zug kommt als Nächstes?' : 'Folge dem Pfeil, oder tippe auf den markierten Zug.');
  const ctls = () => { ctl.innerHTML = mode === 'watch' ? `<button class="btn p" data-x="play">${playing ? 'Pause' : i >= seq.length ? 'Nochmal abspielen' : 'Abspielen'}</button><button class="btn s" data-x="back" ${i ? '' : 'disabled'}>Zug zurück</button><button class="btn s" data-x="fwd" ${i < seq.length ? '' : 'disabled'}>Zug vor</button><button class="btn s" data-x="slow">${speed > 500 ? 'Normales Tempo' : 'Langsamer'}</button>`
    : (mode === 'recall' && i < seq.length ? '<button class="btn s" data-x="tip">Zug aufdecken</button>' : '') + `<button class="btn s" data-x="again">Von vorn</button>`; };
  const begin = m => { gen++; my = gen; queue = []; mode = m; i = part = miss = t0 = 0; shown = {}; playing = false; V.canTurn = m !== 'watch'; setMask(o.mask); setState(start); $$('.seg button', host).forEach(b => b.setAttribute('aria-pressed', b.dataset.x === m)); draw(); ctls(); say(hint()); arrow(); tools(); };
  const finish = () => { V.arrow(null); draw(); ctls(); if (mode === 'watch') return say('So sieht es aus. Jetzt du: Wechsle zu „Mitdrehen“.');
    let txt = mode === 'recall' ? (miss ? `Geschafft, mit ${miss} ${miss === 1 ? 'Hilfe' : 'Hilfen'}. Noch einmal, dann sitzt es.` : 'Fehlerfrei aus dem Kopf. Das sitzt.') : 'Richtig gedreht. Jetzt dasselbe ohne Pfeile unter „Auswendig“.';
    if (o.clock && t0) { const s = (performance.now() - t0) / 1000, b = S.best[o.clock]; if (!b || s < b) { S.best[o.clock] = s; save(); } txt = `${s.toFixed(1).replace('.', ',')} Sekunden, ${(seq.length / s).toFixed(1).replace('.', ',')} Züge pro Sekunde. Bestwert: ${S.best[o.clock].toFixed(1).replace('.', ',')}.`; }
    if (o.streak) { if (mode === 'recall') run = miss ? 0 : run + 1; txt = mode !== 'recall' ? 'Jetzt unter „Auswendig“ ohne Pfeile.' : run >= o.streak ? 'Fehlerfrei aus dem Kopf. Das sitzt.' : miss ? 'Mit Hilfe zählt es nicht. Noch einmal von vorn.' : `${run} von ${o.streak} fehlerfrei. Gleich noch einmal.`; if (mode === 'recall' && run < o.streak) { const g = gen; setTimeout(() => { if (g === gen) { begin('recall'); say(run ? `${run} von ${o.streak} geschafft. Weiter.` : 'Neuer Anlauf.'); } }, 1300); } }
    say(txt); snd(1, .12, 660); if (!o.streak || run >= o.streak) done && done(mode, miss); };
  const play = async () => { const g = gen; if (i >= seq.length) { i = 0; setState(start); } playing = true; ctls(); V.arrow(null); draw(); await wait(350);
    while (playing && g === gen && i < seq.length) { await enq(seq[i], { ms: speed }); if (g !== gen) return; i++; draw(); await wait(speed * .45); }
    if (g !== gen) return; playing = false; if (i >= seq.length) finish(); else { ctls(); arrow(); } };
  const me = { arrow, canUndo: () => mode !== 'watch' && i > 0 && !part, undo: () => { i--; enq(C.invM(seq[i])).then(() => { draw(); arrow(); tools(); }); draw(); },
    layers: (a, l) => i < seq.length && e().axis === a && e().layers.includes(l) ? e().layers : [l],
    key: t => { if (i < seq.length && seq[i][0].toLowerCase() === t[0].toLowerCase()) return seq[i][0] + t.slice(1); return t; },
    turn: (axis, layers, q) => {
      if (i >= seq.length) { enq(C.name(axis, layers, -q)); return; }
      if (!t0) t0 = performance.now(); const x = e(), same = axis === x.axis && layers.slice().sort().join() === x.layers.slice().sort().join();
      if (same) { part += q; const d = ((part - x.quarter) % 4 + 4) % 4; if (d === 0) { part = 0; i++; if (i >= seq.length) return finish(); draw(); say(hint()); if (mode === 'recall') ctls(); return; }
        if (Math.abs(x.quarter) === 2 && Math.abs(part) === 1) return say('Und noch einmal in dieselbe Richtung.'); part -= q; }
      miss++; const nm = C.name(axis, layers, q); enq(C.name(axis, layers, -q)); draw(true); snd(.4, .2);
      say(mode === 'recall' && !shown[i] ? `${nm} war es nicht. Der Zug ist zurückgenommen.` : `Das war ${nm}. Gesucht ist ${seq[i]}.`); } };
  host.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const x = b.dataset.x;
    if (modes.includes(x)) begin(x); else if (x === 'again') begin(mode); else if (x === 'play') { if (playing) { playing = false; ctls(); } else play(); }
    else if (x === 'slow') { speed = speed > 500 ? 420 : 900; ctls(); } else if (x === 'fwd') { playing = false; if (!pumping && i < seq.length) enq(seq[i]).then(() => { i++; draw(); ctls(); if (i >= seq.length) finish(); else arrow(); }); }
    else if (x === 'back') { playing = false; if (!pumping && i) enq(C.invM(seq[i - 1])).then(() => { i--; draw(); ctls(); arrow(); }); }
    else if (x === 'tip') { shown[i] = 1; miss++; draw(); arrow(); } else if (b.classList.contains('now') && mode !== 'watch' && !pumping) { if (mode === 'recall' && !shown[i]) { shown[i] = 1; miss++; draw(); arrow(); } else userTok(seq[i]); } };
  ex = me; V.letters(S.let || !!o.letters); V.view(...(o.view || HOME)); begin(o.first || modes[0]); me.begin = begin; return me;
}

const rounds = (n, R) => `<div class="rounds" role="img" aria-label="${n} von ${R} Runden geschafft">${Array.from({ length: R }, (_, j) => `<i class="${j < n ? 'on' : ''}"></i>`).join('')}</div>`;

/* ---------- Übung: Ziel frei erreichen, mit Tipps ---------- */
const GOALTXT = { flower:'Vier weiße Kanten oben', cross:'Weißes Kreuz unten', layer1:'Unterste Ebene fertig', layer2:'Zwei Ebenen fertig', ycross:'Gelbes Kreuz oben', yedges:'Gelbe Kanten passen', ycorners:'Alle Ecken am Platz', solved:'Ganzer Würfel gelöst' };
const GMASK = { flower:'cross', cross:'cross', layer1:'f1', layer2:'f2', ycross:'oedge' };
function GoalEx(o, host, done) {
  let n = 0, plan = [], k = 0, part = 0, good, since = [], over = false, start, opt = null, tips = 0, won = o.key ? Math.min(S.rd[o.key] || 0, o.rounds || 1) : 0; const R = o.rounds || 1, lim = o.tips ?? Infinity;
  const idx = s => { const x = C.stage(s); return x === 'done' ? 8 : C.STAGES.indexOf(x); };
  const reached = s => C.T[o.goal](s) || (o.goal === 'flower' && idx(s) > 0);
  const fresh = () => { let s; if (o.state) s = o.state; else if (o.easy) { do s = C.apply(C.apply(C.solved(), 'F2 R2 B2 L2'), C.scramble(o.easy)); while (reached(s) || [28, 30, 32, 34].some(i => C.face(s[i]) === 3)); } else { do s = o.from === 'flower' ? C.apply(C.solved(), C.scramble(22)) : until(o.from, o.left); while (reached(s)); }
    start = s; opt = o.par ? C.crossSolve(s).length : null; begin(); };
  const begin = () => { gen++; queue = []; n = k = part = tips = 0; plan = []; since = []; over = false; hist = []; good = start; V.canTurn = true; setMask(o.mask || GMASK[o.goal]); setState(start); draw(); say(opt ? `Kürzester Weg: ${opt} Züge. Findest du ihn?` : 'Dein Zug.'); V.arrow(null); tools(); };
  const draw = () => { const p = plan.length ? `<div class="strip${plan.length > 11 ? ' long' : plan.length > 6 ? ' mid' : ''}">${plan.map((m, j) => `<button class="${j < k ? 'ok' : j === k ? 'now' : ''}" ${j === k ? '' : 'tabindex="-1"'}>${m}</button>`).join('')}</div>` : '';
    const more = over && won < R, tl = lim === Infinity ? 'Tipp' : tips < lim ? `Tipp, noch ${lim - tips}` : tips > lim ? 'Nächster Tipp' : 'Tipp, Runde zählt dann nicht';
    host.innerHTML = `${R > 1 ? rounds(won, R) : ''}<p style="margin-bottom:10px"><b>${GOALTXT[o.goal]}</b><br>${n} ${n === 1 ? 'Zug' : 'Züge'}${opt ? `, möglich sind ${opt}` : ''}${lim !== Infinity && tips > lim ? ', diese Runde zählt nicht' : ''}</p>${p}<p class="say" role="status"></p><div class="row">${over ? '' : `<button class="btn ${lim === Infinity || tips < lim ? 'p' : 's'}" data-x="tip">${tl}</button>`}${more ? '<button class="btn p" data-x="new">Nächste Runde</button>' : ''}<button class="btn s" data-x="again">Von vorn</button>${o.state || more ? '' : '<button class="btn s" data-x="new">Neu mischen</button>'}</div>`; };
  const arrow = () => { if (k < plan.length) { const x = C.info(plan[k]); V.arrow({ ...x, quarter: part ? Math.sign(part) : x.quarter }); } else V.arrow(null); };
  const tip = () => { if (over) return; tips++; if (k < plan.length) { arrow(); return; } let w = '', m = null;
    if (o.par) { const c = level(state); m = C.crossSolve(state[4] === 4 && state[22] === 22 ? state : c); w = m.length === 1 ? 'Noch ein Zug.' : `Von hier sind es noch ${m.length} Züge. Der nächste:`; m = m.slice(0, 1); }
    else if (idx(state) >= idx(good)) { const r = C.step(state); m = r.moves; w = r.why; }
    else { const r = C.step(good); let z = good; for (let j = 0; j <= r.moves.length; j++) { if (z.join() === state.join()) { m = r.moves.slice(j); w = 'Du bist mitten im Ablauf. So geht er weiter.'; break; } if (j < r.moves.length) z = C.move(z, r.moves[j]); }
      if (!m) { m = C.simp(C.inv(since)); w = 'Hier ist etwas Fertiges auseinandergegangen. So kommst du zurück zum letzten sicheren Stand.'; if (!m.length) { const q = C.step(state); m = q.moves; w = q.why; } } }
    plan = m; k = part = 0; draw(); say(w); arrow(); };
  const me = { arrow, canUndo: () => hist.length > 0 && !over, undo: () => { const m = hist.pop(); n = Math.max(0, n - 1); since.push(C.invM(m)); plan = []; k = part = 0; enq(C.invM(m)); draw(); },
    layers: (a, l) => { if (k < plan.length) { const x = C.info(plan[k]); if (x.axis === a && x.layers.includes(l)) return x.layers; } return [l]; }, key: t => t,
    turn: (axis, layers, q) => { if (over) return; const m = C.name(axis, layers, q); hist.push(m); since.push(m); if (!'xyz'.includes(m[0])) n++; let txt = null;
      if (k < plan.length) { const x = C.info(plan[k]); if (x.axis === axis && x.layers.join() === layers.join()) { part += q; const d = ((part - x.quarter) % 4 + 4) % 4; if (!d) { part = 0; k++; if (k >= plan.length) { plan = []; k = 0; txt = 'Schritt fertig. Weiter mit dem nächsten.'; } } else if (!(Math.abs(x.quarter) === 2 && Math.abs(part) === 1)) { plan = []; k = part = 0; } } else { plan = []; k = part = 0; } }
      if (idx(state) >= idx(good)) { good = state; since = []; }
      const keep = $('.say')?.textContent; 
      if (reached(state)) { over = true; plan = []; const good1 = tips <= lim; if (good1 && won < R) { won++; if (o.key && R > 1) { S.rd[o.key] = won; save(); } } draw(); V.arrow(null); say(!good1 ? 'Geschafft, aber mit Tipp. Die nächste Mischung schaffst du allein.' : R > 1 ? (won < R ? `${won} von ${R} geschafft.` : lim === 0 ? 'Alle Runden geschafft, ganz ohne Tipp.' : 'Alle Runden geschafft.') : o.par ? (n <= opt ? `${n} Züge. Kürzer geht es nicht!` : `Kreuz steht nach ${n} Zügen. Mit ${opt} wäre es auch gegangen: „Von vorn“ gibt dir dieselbe Mischung.`) : o.goal === 'solved' ? 'Gelöst! Genau so fühlt sich das an.' : 'Geschafft.'); snd(1, .14, 880); if (o.goal === 'solved') { V.spin(); burst(); } if (won >= R) done && done(); }
      else { draw(); say(txt || (k < plan.length ? keep : '')); } } };
  host.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const x = b.dataset.x; if (x === 'tip') tip(); else if (x === 'again') begin(); else if (x === 'new') fresh(); else if (b.classList.contains('now') && !pumping) userTok(plan[k]); };
  ex = me; V.view(...(o.view || (o.goal === 'ycross' ? [-30, 45] : HOME))); fresh(); if (o.key && R > 1 && won >= R) done(); return me;
}

/* ---------- Zufällige Aufgaben für die Erkennen-Übungen ---------- */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const FITS = [["R U R' U'", 'layer1'], ["U R U' R' U' F' U F", 'layer2'], ["F R U R' U' F'", 'ycross'], ["R U R' U R U2 R' U", 'yedges'], ["U R U' L' U R' U' L", 'ycorners'], ["R' D' R D", 'solved']];
function held() { for (;;) { const s = until('layer2'), m = C.step(s).moves, w = C.step(s).why, k = m.length - 8, side = w.includes('rechts') ? 0 : w.includes('links') ? 1 : 2; const pre = m.slice(0, Math.max(0, k)); if (side === 2) return { s, side }; const z = C.apply(s, pre); if (C.ok(z, 19) && C.face(z[7]) !== 0) return { s: z, side }; } }
const GEN = {
  stage: last => { let id; do id = pick(C.STAGES); while (id === last); const nm = k => ST.find(x => x[0] === k)[1], o = shuffle([id, ...shuffle(C.STAGES.filter(k => k !== id)).slice(0, 3)]).sort((a, b) => C.STAGES.indexOf(a) - C.STAGES.indexOf(b)); const s = until(id);
    return { id, s, a: o.map(nm), r: o.indexOf(id), why: { flower: 'Noch keine Blume und kein Kreuz, also ganz von vorn.', cross: 'Die Blume steht, jetzt die Blätter nach unten.', layer1: 'Das weiße Kreuz liegt, es fehlen Ecken.', layer2: 'Die unterste Ebene ist fertig.', ycross: 'Zwei Ebenen sind fertig, oben fehlt das Kreuz.', yedges: 'Das gelbe Kreuz steht, passt aber noch nicht zu den Seiten.', ycorners: 'Das Kreuz passt, die Ecken sitzen noch falsch.', solved: 'Alle Ecken sind am Platz, nur noch verdreht.' }[id] }; },
  edge: last => { let h; do h = held(); while (h.side === last && Math.random() < .8); return { id: h.side, s: h.s, mask: 'f2', a: ['Nach rechts', 'Nach links', 'Oben haben alle Gelb: erst eine herausholen'], r: h.side, why: ['Ihre Oberseite passt zur rechten Mitte.', 'Ihre Oberseite passt zur linken Mitte.', 'Dann steckt die gesuchte Kante in der Mitte fest.'][h.side] }; },
  alg: last => { let i; do i = Math.random() * 6 | 0; while (i === last); const c = FITS[i]; let s = C.apply(C.solved(), C.inv(i === 5 ? "R' D' R D R' D' R D U R' D' R D R' D' R D R' D' R D R' D' R D U'" : c[0])); const o = shuffle([i, ...shuffle([0, 1, 2, 3, 4, 5].filter(k => k !== i)).slice(0, 3)]);
    return { id: i, s, a: o.map(k => FITS[k][0]), r: o.indexOf(i), mask: ['f1', 'f2', 'oedge', 'll4', null, null][i], why: ['Weiße Ecke einsetzen.', 'Kante nach rechts einsetzen.', 'Gelbes Kreuz bauen.', 'Gelbe Kanten tauschen.', 'Ecken ordnen.', 'Ecken drehen.'][i] }; },
  legal: last => { let i; do i = Math.random() * 4 | 0; while (i === last); let s = C.solved(); const cyc = p => { const [a, b, c] = C.CUB[p]; [s[a], s[b], s[c]] = [s[b], s[c], s[a]]; }; let why;
    if (i === 0) { cyc('1,1,1'); why = 'Eine Ecke allein verdreht: unmöglich. Dreh sie von Hand zurück.'; } else if (i === 1) { const [a, b] = C.CUB['0,1,1']; [s[a], s[b]] = [s[b], s[a]]; why = 'Eine Kante allein umgedreht: unmöglich. Nimm sie heraus und setz sie richtig ein.'; }
    else if (i === 2) { s = until('solved'); why = 'Mehrere verdrehte Ecken sind normal.'; } else { s = until('ycorners'); why = 'Mehrere vertauschte Ecken sind normal.'; }
    return { id: i, s, a: ['Lösbar', 'Unlösbar'], r: i < 2 ? 1 : 0, why }; }
};

/* ---------- Kleine Übungen ---------- */
// Wohin gehört dieser Stein?
function HomeEx(o, host, done) { let r = 0, home, pos; V.tapOnly = true; const all = Object.keys(C.CUB).filter(k => C.CUB[k].length === o.kind), sees = p => p[0] > -1 && p[1] > -1 && p[2] > -1;
  const next = () => { let s, a; do { s = C.apply(C.solved(), C.scramble(20)); pos = pick(all.filter(k => sees(k.split(',').map(Number)) && C.CUB[k].every(i => 'URF'.includes('URFDLB'[C.face(i)])))); a = C.CUB[pos].map(i => s[i]); home = C.ST[a[0]].p.join(); } while (home === pos);
    setState(s); V.mask = id => C.kind(C.ST[id].p) === 1 || a.includes(id); V.mark = i => C.ST[i].p.join() === pos; V.paint(); V.view(...HOME); host.innerHTML = rounds(r, o.n) + `<p class="say" role="status">Neben den Mitten ist nur ein Stein farbig. Wo ist sein Platz?</p>`; };
  ex = { tap: async i => { if (r >= o.n) return; const p = C.ST[i].p.join(), k = C.kind(C.ST[i].p); if (k !== o.kind) { snd(.4, .2); return say(`Das ist ${['', 'eine Mitte', 'ein Platz für eine Kante', 'ein Platz für eine Ecke'][k]}. Gesucht ist ${o.kind === 2 ? 'ein Platz zwischen zwei Mitten' : 'eine Ecke zwischen drei Mitten'}.`); }
    if (p !== home) { snd(.4, .2); return say(p === pos ? 'Dort liegt er gerade. Zu welchen Mitten passen seine Farben?' : 'Dort treffen sich andere Farben. Schau auf die Mitten.'); }
    r++; snd(1, .12, 660); V.mark = i => C.ST[i].p.join() === home; V.paint(); host.innerHTML = rounds(r, o.n) + '<p class="say" role="status">Genau dort.</p>'; if (r >= o.n) return done(); const g = gen; await wait(900); if (g === gen) next(); } }; next(); }
// Alle passenden Steine antippen
const FIND = { white: ['layer1', 'f1', 3, 'Weiße Ecke gefunden.', 'Die Ecke hat kein Weiß.', (s, k) => C.CUB[k].some(i => C.face(s[i]) === 3)], noyellow: ['layer2', 'all', 2, 'Die gehört in die Mitte.', 'Die Kante hat Gelb, sie bleibt oben.', (s, k) => C.CUB[k].every(i => C.face(s[i]) !== 0)],
  match: ['yedges', 'll4', 2, 'Passt zur Mitte.', 'Ihre Seitenfarbe passt nicht zur Mitte darunter.', (s, k) => C.placed(s, k.split(',').map(Number))], placed: ['ycorners', 'all', 3, 'Genau die.', 'Ihre drei Farben passen nicht zu diesen drei Seiten.', (s, k) => C.placed(s, k.split(',').map(Number))] };
function FindEx(o, host, done) { let r = 0, hit, tar; const [st, mk, kind, yes, no, f] = FIND[o.what], top = Object.keys(C.CUB).filter(k => C.CUB[k].length === kind && k.split(',')[1] === '1'); V.tapOnly = true;
  const next = () => { let s; for (;;) { s = until(st); if (o.what === 'match') { const u = ['', 'U', 'U2', "U'"].map(t => t ? C.move(s, t) : s).filter(z => top.filter(k => f(z, k)).length === 2); if (!u.length) continue; s = pick(u); } tar = top.filter(k => f(s, k)); if (tar.length && (o.what !== 'placed' || tar.length === 1)) break; }
    hit = new Set(); V.mark = i => hit.has(C.ST[i].p.join()); setMask(mk); if (o.what === 'white') V.mask = id => C.kind(C.ST[id].p) !== 2 || C.ST[id].p[1] === -1; setState(s); V.view(...(o.what === 'match' ? [-35, 32] : [-35, 40])); host.innerHTML = rounds(r, o.n) + `<p class="say" role="status">${tar.length === 1 ? 'Es ist genau eine.' : `Es sind ${['', '', 'zwei', 'drei', 'vier'][tar.length]}.`} Dreh den Würfel, um alle Seiten zu sehen.</p>`; };
  ex = { tap: async i => { if (r >= o.n || hit.size === tar.length) return; const p = C.ST[i].p, k = p.join(); if (C.kind(p) !== kind || p[1] !== 1) { snd(.4, .2); return say(`Gesucht ist eine ${kind === 3 ? 'Ecke' : 'Kante'} in der oberen Ebene.`); } if (!tar.includes(k)) { snd(.4, .2); return say(no); } hit.add(k); snd(); V.paint(); if (hit.size < tar.length) return say(`${yes} ${hit.size} von ${tar.length}.`);
    r++; snd(1, .12, 660); host.innerHTML = rounds(r, o.n) + `<p class="say" role="status">${yes}${tar.length > 1 ? ' Alle gefunden.' : ''}</p>`; if (r >= o.n) return done(); const g = gen; await wait(900); if (g === gen) next(); } }; next(); }
// Prüfung am echten Würfel
function RealEx(o, host, done) { let won = Math.min(S.rd[o.key] || 0, o.rounds), scr; V.canTurn = false; setMask(); V.view(...HOME); ex = {};
  const next = () => { scr = C.scramble(20); setState(C.apply(C.solved(), scr)); host.innerHTML = `${rounds(won, o.rounds)}<p class="scr">${scr.join(' ')}</p><p class="say" role="status">${won >= o.rounds ? 'Bestanden. Du kannst jeden 3x3 lösen.' : 'Gelöster Würfel, Gelb oben, Grün vorn. Misch nach der Folge und vergleiche mit dem Bild.'}</p><div class="row"><button class="btn p" data-x="ok">Gelöst, ohne nachzusehen</button><button class="btn s" data-x="no">Noch nicht geschafft</button></div>`; };
  host.onclick = e => { const x = e.target.dataset.x; if (x === 'ok') { won = Math.min(o.rounds, won + 1); S.rd[o.key] = won; save(); burst(); snd(1, .14, 880); next(); if (won >= o.rounds) done(); } else if (x === 'no') { next(); say('Kein Problem. Gib den Würfel unter „Lösen“ ein und schau, an welcher Etappe es hakt. Oder nimm gleich diese neue Mischung.'); } };
  next(); if (won >= o.rounds) done(); }
function TurnsEx(o, host, done) { let n = 0; host.innerHTML = '<p class="say" role="status">0 von 3 Zügen</p>'; setMask(); const g = gen, sc = C.scramble(9);
  ex = { key: t => t, turn: () => { n++; say(n < o.n ? `${n} von ${o.n} Zügen` : 'Genau so. Die Tasten R, L, U, D, F und B gehen auch.'); if (n === o.n) done(); } };
  V.view(...HOME, 0); if (S.done.b1 || V.calm || S.card.b1) { setState(C.apply(C.solved(), "R U F'")); return; }
  setState(C.apply(C.solved(), sc)); V.canTurn = false; (async () => { await wait(500); for (const m of C.inv(sc)) { if (g !== gen) return; await enq(m, { ms: 150 }); } if (g === gen) V.canTurn = true; })(); }
function TapEx(o, host, done) { const seen = new Set(); host.innerHTML = `<p class="say" role="status">0 von ${o.n} ${o.word}</p>`; setMask(); setState(C.solved()); V.tapOnly = true; V.view(...HOME);
  V.mark = i => { const p = C.ST[i].p.join(); return seen.has(p); };
  ex = { tap: i => { const p = C.ST[i].p, k = C.kind(p); if (k !== o.want) { snd(.4, .2); return say(`Das ist eine ${['', 'Mitte', 'Kante', 'Ecke'][k]}. Such eine ${['', 'Mitte: ein Aufkleber', 'Kante: zwei Aufkleber', 'Ecke: drei Aufkleber'][o.want]}.`); }
    snd(); seen.add(p.join()); V.paint(); say(seen.size < o.n ? `${seen.size} von ${o.n} ${o.word}` : 'Alle gefunden.'); if (seen.size === o.n) { snd(1, .12, 660); done(); } } }; }
function CallsEx(o, host, done) { let i = 0, part = 0, miss = 0, t0 = 0, seq;
  const draw = () => { const end = i >= seq.length, s = (performance.now() - t0) / 1000; host.innerHTML = end ? `<p class="say" role="status">${miss ? `${miss} ${miss === 1 ? 'Fehlgriff' : 'Fehlgriffe'}, ${s.toFixed(0)} Sekunden.` : `Fehlerfrei in ${s.toFixed(0)} Sekunden.`} ${s > o.n * 2.5 || miss > 2 ? 'Eine Runde noch, dann denkst du nicht mehr nach.' : 'Die Sprache sitzt.'}</p><button class="btn s" data-x="new">Neue Runde</button>` : `<div class="call"><b>${seq[i]}</b></div><p class="say" role="status">Zug ${i + 1} von ${seq.length}</p>`; };
  const begin = () => { if (o.only) { seq = []; while (seq.length < o.n) { const f = pick(o.only.split('').filter(c => !seq.length || c !== seq[seq.length - 1][0])); seq.push(f + pick(['', '', "'", '2'])); } } else seq = C.scramble(o.n); i = part = miss = t0 = 0; setMask(); setState(C.solved()); draw(); };
  ex = { key: t => t, turn: (a, l, q) => { if (i >= seq.length) return; if (!t0) t0 = performance.now(); const x = C.info(seq[i]); if (a === x.axis && l.join() === x.layers.join()) { part += q; const d = ((part - x.quarter) % 4 + 4) % 4; if (!d) { part = 0; i++; draw(); if (i >= seq.length) { snd(1, .12, 660); done(); } return; } if (Math.abs(x.quarter) === 2 && Math.abs(part) === 1) return say('Und noch einmal.'); part -= q; }
    miss++; snd(.4, .2); enq(C.name(a, l, -q)); say(`Das war ${C.name(a, l, q)}. Gesucht ist ${seq[i]}.`); } };
  host.onclick = e => { if (e.target.dataset.x === 'new') begin(); }; V.view(...HOME); begin(); }
function QuizEx(o, host, done) { let r = 0, right, last = -1; V.canTurn = false;
  let A = o.a, why = o.why;
  const next = () => { let q, view = o.view || HOME; if (o.gen) { const g = GEN[o.gen](last); last = g.id; A = g.a; right = g.r; why = g.why; o.mask = g.mask; view = g.view || HOME; setState(g.s); }
    else if (o.cases) { let j; do j = Math.random() * o.cases.length | 0; while (j === last); last = j; q = o.cases[j]; right = q[1]; setState(C.apply(C.apply(C.solved(), C.inv(q[0])), o.still ? [] : pick([[], ['U'], ['U2'], ["U'"]]))); } else { right = o.r; setState(C.apply(C.solved(), o.setup)); }
    setMask(o.mask); V.view(...view); host.innerHTML = `${o.rounds ? rounds(r, o.rounds) : ''}<div class="ans">${A.map((a, j) => `<button class="btn" data-j="${j}">${a}</button>`).join('')}</div><p class="say" role="status"></p>`; };
  host.onclick = async e => { const b = e.target.closest('[data-j]'); if (!b || b.disabled) return; if (+b.dataset.j !== right) { b.disabled = true; snd(.4, .2); return say('Schau noch einmal hin.'); }
    b.classList.add('right'); $$('.btn', host).forEach(x => x.disabled = x !== b); snd(1, .12, 660); r++; if (!o.rounds || r >= o.rounds) { say(o.rounds ? why + ' Alle erkannt.' : why); return done(); } say(why); const g = gen; await wait(o.gen ? 1500 : 700); if (g === gen) next(); };
  ex = {}; next(); }
let metro = 0; function metroStop() { clearInterval(metro); metro = 0; }
function MetroEx(o, host, done) { let bpm = 60, q = []; host.innerHTML = `<p class="bpm"><span id="bpmV">60</span> <small>Züge pro Minute</small></p><input type="range" id="bpmR" min="30" max="240" step="5" value="60" aria-label="Tempo"><p class="say" role="status">Der Würfel zeigt das Tempo, du drehst deinen eigenen im selben Takt.</p><div class="row"><button class="btn p" data-x="go">Takt starten</button></div>`;
  setMask(); setState(C.apply(C.solved(), C.scramble(20))); V.view(...HOME); ex = {}; V.canTurn = false;
  const beat = () => { if (!q.length) { if (C.stage(state) === 'done') setState(C.apply(C.solved(), C.scramble(20))); q = C.step(state).moves.slice(); } enq(q.shift(), { ms: Math.min(260, 30000 / bpm) }); snd(1, .1, 1100); };
  const go = () => { metroStop(); metro = setInterval(beat, 60000 / bpm); };
  $('#bpmR', host).oninput = e => { bpm = +e.target.value; $('#bpmV').textContent = bpm; if (metro) go(); };
  host.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; if (metro) { metroStop(); b.textContent = 'Takt starten'; } else { beat(); go(); b.textContent = 'Takt anhalten'; done(); } }; }

/* ---------- Fallbilder ---------- */
const CASES = {}; const put = (id, name, group, alg, set, mask) => CASES[id] = { id, name, group, alg, set, mask };
put('e1', 'Linie', 'Kanten gelb', "F R U R' U' F'", 'two', 'oedge'); put('e2', 'Winkel', 'Kanten gelb', "f R U R' U' f'", 'two', 'oedge'); put('e3', 'Punkt', 'Kanten gelb', "F R U R' U' F' f R U R' U' f'", 'two', 'oedge');
BASIC.forEach(a => { put(a[0], a[1], 'Anfängermethode', a[2], 'base', a[3]); CASES[a[0]].iso = 1; });
OLL.forEach(a => put(a.id, a.name, a.group, a.alg, 'oll', 'oll')); PLL.forEach(a => put(a.id, a.name, a.group, a.alg, 'pll', null));
const F2G = s => { const w = C.ST[s.indexOf(C.at([1, -1, 1], [0, -1, 0]))], e = C.ST[s.indexOf(C.at([1, 0, 1], [0, 0, 1]))]; return w.p[1] < 0 ? 'Ecke steckt unten' : e.p[1] < 1 ? 'Kante steckt in der Mitte' : w.n[1] ? 'Weiß zeigt nach oben' : 'Weiß zeigt zur Seite'; };
F2L.forEach((a, i) => put('f' + (i + 1), 'F2L ' + (i + 1), F2G(C.apply(C.solved(), C.inv(a))), a, 'f2l', 'f2l'));
const SUNE = { o21:'H', o22:'Pi', o23:'Scheinwerfer', o24:'T', o25:'Schleife', o26:'Antisune', o27:'Sune' };
const SETS = { base:['Basis', BASIC.map(a => a[0]), 'Diese sieben Abläufe lösen jeden Würfel. Das ist die Methode aus den Lektionen.'], two:['2-Look', ['e1','e2','e3','o27','o26','o21','o22','o23','o24','o25','pT','pY','pUa','pUb','pH','pZ'], 'Der schnellste Weg in die CFOP-Methode: 16 Algorithmen lösen jede letzte Ebene in höchstens vier Schritten.'], f2l:['F2L', F2L.map((_, i) => 'f' + (i + 1)), 'Alle 41 Lagen eines Paars, Lücke vorn rechts. Verstehen schlägt auswendig lernen: Achte darauf, wie jedes Paar entsteht.'], pll:['PLL', PLL.map(a => a.id), 'Alle 21 Fälle, um die letzte Ebene in einem Schritt zu tauschen. Lern sie vor den OLL.'], oll:['OLL', OLL.map(a => a.id), 'Alle 57 Fälle, um die letzte Ebene in einem Schritt gelb zu machen. Der letzte große Brocken.'] };
const cname = c => SUNE[c.id] && S.set !== 'oll' ? SUNE[c.id] : c.name;
function pic(c) { const s = C.apply(C.solved(), C.inv(c.alg)), m = MASK[c.mask || 'all'], col = i => !m || m(s[i]) ? LEARN[C.face(s[i])] : '#4a4a50';
  if (c.set === 'f2l' || c.iso) { const P = (o, u, v) => (a, b) => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b].map(k => k.toFixed(1)).join(); const F = [[P([50, 2], [14, 7.6], [-14, 7.6]), 0], [P([8, 26.8], [14, 7.6], [0, 15.6]), 18], [P([50, 49.6], [14, -7.6], [0, 15.6]), 9]];
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${F.map(([p, f]) => Array.from({ length: 9 }, (_, i) => { const x = i % 3, y = i / 3 | 0, g = .07; return `<path fill="${col(f + i)}" d="M${p(x + g, y + g)}L${p(x + 1 - g, y + g)}L${p(x + 1 - g, y + 1 - g)}L${p(x + g, y + 1 - g)}z"/>`; }).join('')).join('')}</svg>`; }
  const r = (x, y, w, h, i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) > 9 ? 4 : 2.5}" fill="${c.set === 'oll' || c.mask ? (C.face(s[i]) === 0 && (c.mask !== 'oedge' || C.kind(C.ST[s[i]].p) < 3) ? LEARN[0] : '#4a4a50') : col(i)}"/>`; let o = '';
  for (let i = 0; i < 9; i++) o += r(14 + i % 3 * 25, 14 + (i / 3 | 0) * 25, 22, 22, i);
  for (let k = 0; k < 3; k++) o += r(14 + k * 25, 4, 22, 7, 47 - k) + r(14 + k * 25, 89, 22, 7, 18 + k) + r(89, 14 + k * 25, 7, 22, 11 - k) + r(4, 14 + k * 25, 7, 22, 36 + k);
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${o}</svg>`; }
const KN = ['neu', 'in Arbeit', 'sitzt'], lvl = id => S.alg[id]?.v || 0;
const caseBtn = (id, cur) => { const c = CASES[id]; return `<button data-case="${id}" class="k${lvl(id)}" ${cur === id ? 'aria-current="true"' : ''}>${pic(c)}${esc(cname(c))}<small>${KN[lvl(id)]}</small></button>`; };
const setLvl = (id, v) => { S.alg[id] = { ...S.alg[id], v, t: Date.now() }; save(); };
const caseEx = (id, host, done, extra) => { const c = CASES[id]; return AlgEx({ alg: c.alg, mask: c.mask, view: c.set === 'f2l' || (c.iso && c.mask !== 'oedge') ? HOME : [-30, 46], ...extra }, host, (m, miss) => { if (!lvl(id)) setLvl(id, 1); if (m === 'recall') { const ok = miss ? 0 : (S.alg[id].ok || 0) + 1; S.alg[id].ok = ok; setLvl(id, ok >= 3 ? 2 : Math.max(1, miss ? 1 : lvl(id))); } done && done(m, miss); }); };
function SetEx(o, host, done) { const seen = new Set(); host.innerHTML = `<div class="cases">${o.ids.map(i => caseBtn(i)).join('')}</div><div id="sub"></div>`; const sub = $('#sub', host);
  const open = id => { $$('[data-case]', host).forEach(b => b.toggleAttribute('aria-current', false)); const b = $(`[data-case="${id}"]`, host); b.setAttribute('aria-current', 'true'); caseEx(id, sub, (m, miss) => { const n = document.createElement('div'); n.innerHTML = caseBtn(id, id); $(`[data-case="${id}"]`, host).replaceWith(n.firstChild); if (!o.recall || (m === 'recall' && !miss)) seen.add(id); if (o.recall) say(seen.size < o.ids.length ? (m === 'recall' && miss ? 'Mit Hilfe zählt es nicht. Gleich noch einmal.' : `${seen.size} von ${o.ids.length} auswendig.`) : 'Alle Abläufe sitzen.'); if (seen.size === (o.recall ? o.ids.length : Math.min(2, o.ids.length))) done(); }, o.recall ? { first: 'recall' } : {}); };
  host.addEventListener('click', e => { const b = e.target.closest('[data-case]'); if (b) open(b.dataset.case); }); open(o.ids[0]); }

/* ---------- Lernen ---------- */
const ALL = FACES.flatMap(f => f.l), KIND = { home:HomeEx, find:FindEx, real:RealEx, turns:TurnsEx, tap:TapEx, alg:AlgEx, calls:CallsEx, goal:GoalEx, quiz:QuizEx, set:SetEx, metro:MetroEx };
const lesson = () => ALL.find(l => l.id === S.les) || ALL[0], sideOf = l => FACES.find(f => f.l.includes(l));
const faceCol = (l, side) => S.done[l.id] ? HEX[CK[side.l.every(x => S.done[x.id]) ? side.col : l.c]] : null;
function mini() { const m = $('.mini'); if (m) m.innerHTML = sideOf(lesson()).l.map(l => `<i class="${l === lesson() ? 'now' : ''}" style="${faceCol(l, sideOf(l)) ? 'background:' + faceCol(l, sideOf(l)) : ''}"></i>`).join(''); }
function learn() { const l = lesson(), k = Math.min(S.pos?.[l.id] || 0, l.cards.length - 1), c = l.cards[k], last = k === l.cards.length - 1; reset(); field(l.c);
  panel.innerHTML = `<div class="top"><button class="mini" aria-label="Alle Lektionen zeigen" title="Alle Lektionen"></button><div><b>${l.n}</b><span>${l.cards.length > 1 ? `Schritt ${k + 1} von ${l.cards.length}` : sideOf(l).n}</span></div>${c.ex ? '<em class="tag">Übung</em>' : ''}</div><h1>${c.t}</h1><p>${c.p}</p>${c.list ? `<ul class="list">${c.list.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<div id="host"></div><div class="foot"><button class="btn s" id="prev">${k ? 'Zurück' : 'Alle Lektionen'}</button><button class="btn" id="next">${last ? (S.done[l.id] ? 'Nächste Lektion' : 'Lektion abschließen') : 'Weiter'}</button></div>`;
  mini(); panel.scrollTop = 0; if (innerWidth < 700) scrollTo(0, 0); $('.mini').onclick = () => openMap();
  const done = () => { $('#next')?.classList.add('p'); S.card[l.id] = Math.max(S.card[l.id] || 0, k + 1); save(); };
  if (c.do) KIND[c.do.k]({ ...c.do, key: l.id + '/' + k }, $('#host'), done); else { setMask(); setState(C.solved()); V.view(...HOME); done(); }
  const go = n => { (S.pos = S.pos || {})[l.id] = n; save(); learn(); };
  $('#prev').onclick = () => k ? go(k - 1) : openMap();
  $('#next').onclick = () => { if (!last) return go(k + 1); const i = ALL.indexOf(l), nx = ALL[(i + 1) % ALL.length], was = S.done[l.id]; S.done[l.id] = 1; S.pos[l.id] = 0; S.les = nx.id; save(); if (was) return learn(); burst(); snd(1, .14, 880); openMap(l); };
  tools(); }
S.pos = {};
const map = $('#map');
function openMap(fresh) { const cur = lesson(); const side = F => { const a = F.l, n = a.filter(l => S.done[l.id]).length; return `<section${a.includes(fresh || cur) ? ' id="here"' : ''}><h2>${F.n}</h2><p>${n ? `${n} von 9 Steinen gefärbt` : 'Jede Lektion färbt einen Stein'}</p><div class="face">${a.map(l => { const c = faceCol(l, F), dk = c && (c === HEX.B || c === HEX.R || c === HEX.G); return `<button data-l="${l.id}" class="${l === cur ? 'now ' : ''}${c ? 'd ' : ''}${l === fresh ? 'flip' : ''}" style="${c ? `background:${c};color:${dk ? '#fff' : '#141416'}` : ''}" aria-label="${l.n}${S.done[l.id] ? ', abgeschlossen' : ''}">${l.n}</button>`; }).join('')}</div></section>`; };
  map.innerHTML = `<div class="map">${FACES.map(side).join('')}<button class="btn" id="mapX">${fresh ? 'Weiter: ' + cur.n : 'Zurück zur Lektion'}</button></div>`; map.showModal(); $('#mapX').focus({ preventScroll: true }); $('#here').scrollIntoView({ block: 'center' }); }
map.onclick = e => { const b = e.target.closest('[data-l]'); if (b) { S.les = b.dataset.l; save(); } if (b || e.target.id === 'mapX' || e.target.classList.contains('map')) map.close(); };
map.addEventListener('close', () => { if (S.mode === 'learn') learn(); });
function burst() { if (V.calm) return; const h = $('#burst'), cs = Object.values(HEX); for (let i = 0; i < 34; i++) { const e = document.createElement('i'), a = Math.random() * 6.28, d = 180 + Math.random() * 420; e.style.cssText = `left:50%;top:45%;background:${cs[i % 6]}`; h.append(e);
  e.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 160}px) rotate(${a * 90}deg)`, offset: .5, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * d * 1.3}px,${innerHeight}px) rotate(${a * 200}deg)` }], { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => e.remove(); } }

/* ---------- Lösen: ganzer Würfel mit Begleitung ---------- */
const ST = [['flower','Blume','white','b3'],['cross','Weißes Kreuz','white','n6'],['layer1','Weiße Ecken','red','b4'],['layer2','Mittlere Ebene','green','b5'],['ycross','Gelbes Kreuz','yellow','b6'],['yedges','Gelbe Kanten','orange','b7'],['ycorners','Ecken ordnen','blue','b8'],['solved','Ecken drehen','red','b9']];
let job = null; // {start, scr, own}
function solve() { reset(); if (S.sj) job = job || S.sj; if (job) return coach();
  field('orange'); setMask(); setState(C.apply(C.solved(), C.scramble(20))); V.view(...HOME);
  panel.innerHTML = `<h1>Ein ganzer Würfel, Zug für Zug</h1><p>Gib deinen eigenen Würfel ein, und du wirst durch jede Etappe geführt: was gerade dran ist, warum, und welcher Zug als Nächstes kommt. Es ist genau die Methode aus den Lektionen.</p><div class="ans"><button class="btn p" data-x="paint">Meinen Würfel eingeben</button><button class="btn" data-x="rand">Zufällig mischen</button></div><p class="say" role="status"></p>`;
  panel.onclick = null; $('.ans').onclick = e => { const x = e.target.dataset.x; if (x === 'paint') paint(); if (x === 'rand') { const scr = C.scramble(20); job = { start: C.apply(C.solved(), scr), scr: scr.join(' ') }; S.sj = job; save(); coach(); } }; tools(); }
function coach() { reset(); let s = job.at || job.start, plan = [], k = 0, part = 0, n = job.n || 0, auto = false; const g0 = gen; let stage;
  const next = () => { stage = C.stage(state); if (stage === 'done') { plan = []; k = 0; job.at = state; job.n = n; end(); return; } const r = C.step(state); plan = r.moves; k = part = 0; job.at = state; job.n = n; save(); draw(r.why); arrow(); };
  const arrow = () => { if (gen !== g0 || auto || k >= plan.length) return V.arrow(null); const x = C.info(plan[k]); V.arrow({ ...x, quarter: part ? Math.sign(part) : x.quarter }); };
  const bar = i => `<div class="stages" aria-label="Etappe ${Math.min(8, i + 1)} von 8">${ST.map((x, j) => `<i class="${j === i ? 'now' : ''}" style="${j < i ? 'background:' + HEX[CK[x[2]]] : ''}"></i>`).join('')}</div>`;
  const strip = () => plan.map((m, j) => `<button class="${j < k ? 'ok' : j === k ? 'now' : ''}" ${j === k ? '' : 'tabindex="-1"'}>${m}</button>`).join('');
  const draw = why => { const i = ST.findIndex(x => x[0] === stage), x = ST[i]; field(x[2]); setMask(GMASK[stage] && GMASK[stage]);
    panel.innerHTML = `${bar(i)}<h1>${x[1]}</h1><p id="why">${why}</p><div class="strip${plan.length > 11 ? ' long' : plan.length > 6 ? ' mid' : ''}">${strip()}</div><p class="say" role="status">${!n && job.scr ? 'Zum Mitmachen am echten Würfel, Gelb oben und Grün vorn: ' + esc(job.scr) : !n ? 'Dreh deinen Würfel immer genau mit. Gelb oben, Grün vorn.' : plan[k] && 'y' === plan[k][0] ? 'y heißt: den ganzen Würfel drehen, wie einen Kreisel.' : ''}</p><div class="row"><button class="btn p" data-x="step">Zug ausführen</button><button class="btn s" data-x="run">Schritt abspielen</button><button class="btn s" data-x="les">Lektion dazu</button></div><div class="foot"><button class="btn s" data-x="quit">Anderer Würfel</button><button class="btn s" data-x="free">Ab hier ohne Hilfe</button></div>`; };
  const end = () => { field('yellow'); setMask(); V.arrow(null); V.spin(); burst(); snd(1, .14, 880); S.sj = null; save(); panel.innerHTML = `${bar(8)}<h1>Gelöst</h1><p>${n} Züge nach der Anfängermethode. Mit CFOP brauchst du später rund 60.</p><div class="ans"><button class="btn p" data-x="again">Nächster Würfel</button><button class="btn" data-x="timer">Auf Zeit versuchen</button></div>`; };
  const redraw = () => { const e = $('#panel .strip'); if (e) e.innerHTML = strip(); };
  const adv = () => { k++; part = 0; n++; if (k >= plan.length) { auto = false; next(); } else redraw(); };
  ex = { arrow, key: t => t, canUndo: () => k > 0 && !part && !auto, undo: () => { k--; n--; enq(C.invM(plan[k])); redraw(); },
    layers: (a, l) => { if (k < plan.length) { const x = C.info(plan[k]); if (x.axis === a && x.layers.includes(l)) return x.layers; } return [l]; },
    turn: (a, l, q) => { if (k >= plan.length) return; const x = C.info(plan[k]); if (a === x.axis && l.join() === x.layers.join()) { part += q; const d = ((part - x.quarter) % 4 + 4) % 4; if (!d) return adv(); if (Math.abs(x.quarter) === 2 && Math.abs(part) === 1) return say('Und noch einmal in dieselbe Richtung.'); part -= q; }
      snd(.4, .2); enq(C.name(a, l, -q)); say(`Das war ${C.name(a, l, q)}. Gesucht ist ${plan[k]}.`); } };
  panel.onclick = async e => { if (S.mode !== 'solve') return; const b = e.target.closest('button'); if (!b) return; const x = b.dataset.x;
    if ((x === 'step' || b.classList.contains('now')) && !pumping && !auto) userTok(plan[k]);
    else if (x === 'run' && !auto && !pumping) { auto = true; const m = plan.length - k; for (let j = 0; j < m && gen === g0; j++) { await enq(plan[k], { ms: 260, user: true }); await wait(90); } auto = false; if (gen === g0) arrow(); }
    else if (x === 'quit' || x === 'again') { job = null; S.sj = null; save(); solve(); } else if (x === 'timer') go('timer'); else if (x === 'les') { S.les = ST.find(y => y[0] === stage)[3]; (S.pos = S.pos || {})[S.les] = 0; go('learn'); }
    else if (x === 'free') { const st = state; reset(); panel.onclick = null; panel.innerHTML = `<h1>Ab hier allein</h1><p>Der Rest gehört dir. Der Tipp hilft, wenn du feststeckst.</p><div id="host"></div><div class="foot"><button class="btn s" id="bk">Wieder mit Anleitung</button></div>`; GoalEx({ goal: 'solved', state: st, mask: 'all' }, $('#host'), () => { S.sj = null; job = null; save(); $('#bk').textContent = 'Nächster Würfel'; }); $('#bk').onclick = () => { if (job && C.stage(state) !== 'done') { job.at = level(state); } solve(); }; } };
  setState(s); V.view(...HOME); next(); tools(); }

/* Eigenen Würfel eingeben */
const FV = [['F','Vorn, grüne Mitte','Gelb zeigt nach oben. Schau gerade auf die grüne Seite.',0,0],['R','Rechts, orange Mitte','Dreh den Würfel nach links weiter. Gelb bleibt oben.',-90,0],['B','Hinten, blaue Mitte','Noch einmal weiterdrehen. Gelb bleibt oben.',-180,0],['L','Links, rote Mitte','Und noch einmal weiter. Gelb bleibt oben.',-270,0],['U','Oben, gelbe Mitte','Wieder Grün nach vorn, dann von oben draufschauen. Grün liegt unten im Bild.',0,89.9],['D','Unten, weiße Mitte','Von unten schauen: Grün liegt jetzt oben im Bild.',0,-89.9]];
function paint() { reset(); field('white'); let col = 2, f = 0; const NM = ['Gelb','Orange','Grün','Weiß','Rot','Blau'], P = S.paint && S.paint.length === 54 ? S.paint : Array.from({ length: 54 }, (_, i) => i % 9 === 4 ? i / 9 | 0 : null); S.paint = P; let bad = [];
  setState(C.solved()); V.mask = null; V.tapOnly = true; V.colorOf = i => P[i] == null ? null : LEARN[P[i]]; V.mark = i => bad.includes(i); V.paint();
  const full = i => P.slice(i * 9, i * 9 + 9).every(v => v != null), ix = () => 'URFDLB'.indexOf(FV[f][0]);
  const draw = msg => { panel.innerHTML = `<h1>${FV[f][1]}</h1><p>${FV[f][2]} Farbe wählen, dann die Felder am Würfel antippen.</p><div class="pal" role="group" aria-label="Farbe">${NM.map((n, i) => `<button data-c="${i}" aria-pressed="${i === col}" aria-label="${n}" style="background:${LEARN[i]};${i === 4 || i === 5 || i === 2 ? 'color:#fff' : ''}">${P.filter(v => v === i).length}</button>`).join('')}</div><p class="say" role="status">${msg || 'Die Zahl zeigt, wie oft du eine Farbe schon gesetzt hast. Am Ende sind es neunmal alle.'}</p><div class="row"><button class="btn s" data-x="pf">Seite zurück</button><button class="btn ${full(ix()) && !P.every(v => v != null) ? 'p' : 's'}" data-x="nf">Nächste Seite</button></div><div class="foot"><button class="btn s" data-x="clr">Leeren</button><button class="btn ${P.every(v => v != null) ? 'p' : ''}" data-x="ok">Lösung zeigen</button></div>`; };
  const look = () => V.view(FV[f][3], FV[f][4]);
  ex = { tap: i => { if (i % 9 === 4) return say('Die Mitten stehen schon fest.'); if (P[i] === col) P[i] = null; else P[i] = col; bad = []; snd(); V.paint(); save(); draw(full(ix()) ? 'Diese Seite ist voll.' : ''); } };
  panel.onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = b.dataset.x; if (b.dataset.c) { col = +b.dataset.c; draw(); } else if (x === 'nf' || x === 'pf') { f = (f + (x === 'nf' ? 1 : 5)) % 6; look(); draw(); } else if (x === 'clr') { P.forEach((_, i) => { if (i % 9 !== 4) P[i] = null; }); bad = []; V.paint(); save(); f = 0; look(); draw(); }
    else if (x === 'ok') { const r = C.fromColors(P); if (r.err) { bad = r.at || []; V.paint(); draw(); say(r.err); $('.say').classList.add('err'); if (bad.length) V.view(...((p => [p[0] < 0 || (p[0] === 0 && p[2] < 0 && 0) ? (p[2] < 0 ? 145 : 45) : (p[2] < 0 ? -145 : -35), p[1] < 0 ? -28 : 28])(C.ST[bad[0]].p))); return; }
      S.paint = null; if (C.T.solved(r.s)) { save(); return say('Dieser Würfel ist schon gelöst.'); } job = { start: r.s, own: 1 }; S.sj = job; save(); coach(); } };
  look(); draw(); tools(); }

/* ---------- Fälle ---------- */
let quiz = false, curCase = null;
function cases(id) { reset(); field('blue'); const [nm, ids, txt] = SETS[S.set], n = ids.filter(i => lvl(i) === 2).length; curCase = id && ids.includes(id) ? id : ids.find(i => lvl(i) < 2) || ids[0]; const c = CASES[curCase];
  panel.innerHTML = `<div class="seg" role="group" aria-label="Sammlung">${Object.keys(SETS).map(k => `<button data-set="${k}" aria-pressed="${k === S.set}">${SETS[k][0]}</button>`).join('')}</div><h1>${quiz ? 'Welcher Fall ist das?' : esc(cname(c))}</h1><div id="host"></div>
   <div class="row" style="margin-top:14px">${quiz ? '<button class="btn p" data-x="nq">Nächster Fall</button><button class="btn s" data-x="eq">Abfrage beenden</button>' : `<button class="btn s" data-x="q">Abfrage starten</button><div class="seg" style="margin:0" role="group" aria-label="Lernstand">${KN.map((k, i) => `<button data-k="${i}" aria-pressed="${lvl(c.id) === i}">${k}</button>`).join('')}</div>`}</div>
   ${quiz ? '' : `<p style="margin-top:14px"><b>Am echten Würfel herstellen</b><br>Gelöst, Gelb oben, Grün vorn: ${C.inv(c.alg).join(' ')}</p><h2>${nm}: ${n} von ${ids.length} sitzen</h2><p>${txt}</p>${[...new Set(ids.map(i => CASES[i].group))].map(g => `<h2>${g}</h2><div class="cases">${ids.filter(i => CASES[i].group === g).map(i => caseBtn(i, curCase)).join('')}</div>`).join('')}`}`;
  caseEx(curCase, $('#host'), (m, miss) => { if (quiz && m === 'recall') { $('h1').textContent = cname(c); } }, quiz ? { modes: ['recall'], pre: c.set === 'f2l' || c.iso ? '' : pick(['', 'U', 'U2', "U'"]) } : {});
  panel.scrollTop = 0;
  panel.onclick = e => { const b = e.target.closest('button'); if (!b || S.mode !== 'cases') return; if (b.dataset.set) { S.set = b.dataset.set; save(); quiz = false; cases(); } else if (b.dataset.case) { cases(b.dataset.case); if (innerWidth < 700) scrollTo(0, 0); } else if (b.dataset.k) { setLvl(c.id, +b.dataset.k); cases(c.id); } else if (b.dataset.x === 'q' || b.dataset.x === 'nq') { quiz = true; const act = ids.filter(i => lvl(i) > 0), pool = (act.length > 1 ? act : ids).filter(i => i !== curCase || ids.length < 2); const w = pool.flatMap(i => Array(lvl(i) === 2 ? 1 : 3).fill(i)); cases(pick(w)); } else if (b.dataset.x === 'eq') { quiz = false; cases(curCase); } }; }

/* ---------- Timer ---------- */
const tm = { on: false, t0: 0, st: 'idle', scr: null, raf: 0, h: 0, ins: 0 };
const val = t => t.p === 'D' ? Infinity : t.ms + (t.p === 2 ? 2000 : 0);
const fmt = ms => { if (ms == null) return '–'; if (!isFinite(ms)) return 'DNF'; const c = Math.floor(ms / 10), m = c / 6000 | 0, s = (c / 100 | 0) % 60, h = String(c % 100).padStart(2, '0'); return m ? `${m}:${String(s).padStart(2, '0')},${h}` : `${s},${h}`; };
const ao = (a, n) => { if (a.length < n) return null; const v = a.slice(-n).map(val).sort((x, y) => x - y), cut = Math.ceil(n * .05); const m = v.slice(cut, n - cut); return m.reduce((x, y) => x + y, 0) / m.length; };
const STEPS = [[180,'3 Minuten','Geh die ersten vier Würfelseiten unter „Lernen“ durch, bis du keine Tipps mehr brauchst.'],[120,'2 Minuten','Lern die Handgriffe flüssig: Lektion „Finger“. Und bau das Kreuz direkt unten.'],[90,'1:30','Setz Paare statt einzelner Steine ein: Lektionen „Paare“ und „Paare bauen“.'],[60,'1 Minute','Lern den 2-Look unter „Fälle“: 16 Algorithmen.'],[45,'45 Sekunden','Plan das ganze Kreuz vor dem Start und dreh die Paare ohne Pausen.'],[30,'30 Sekunden','Lern alle 21 PLL und dreh langsamer, dafür ohne Stocken.'],[20,'20 Sekunden','Lern alle 57 OLL und such das nächste Paar, während du drehst.'],[15,'15 Sekunden','Weniger Griffwechsel, Kreuz und erstes Paar vorher planen, viele Lösungen auf Zeit.']];
function timer() { reset(); field('white'); V.scheme = WCA; tm.st = 'idle'; tm.on = false; V.canTurn = false; setMask(); tm.scr = tm.scr || C.scramble(20); setState(C.apply(C.solved(), tm.scr)); V.view(...HOME);
  panel.innerHTML = `<p class="scr"></p><button class="clock" id="clock">0,00</button><p class="say" id="tsay" role="status"></p><div class="row"><button class="btn s" data-x="new">Andere Mischung</button><label class="chk"><input type="checkbox" id="insp" ${S.insp ? 'checked' : ''}> 15 Sekunden Vorschau</label></div><div id="stat"></div>`;
  $('.scr').textContent = tm.scr.join(' '); const l = S.times[S.times.length - 1]; if (l) $('#clock').textContent = fmt(val(l)); idle(); drawTimes();
  $('#insp').onchange = e => { S.insp = e.target.checked; save(); e.target.blur(); };
  panel.onclick = e => { if (S.mode !== 'timer') return; const b = e.target.closest('button'); if (!b) return; if (b.dataset.x === 'new') { tm.scr = null; timer(); b.blur(); } else if (b.dataset.del) { S.times = S.times.filter(t => t.i !== +b.dataset.del); S.del.push(+b.dataset.del); save(); drawTimes(); } else if (b.dataset.p) { const t = S.times.find(t => t.i === +b.dataset.i), p = b.dataset.p === 'D' ? 'D' : 2; t.p = t.p === p ? 0 : p; t.u = Date.now(); save(); drawTimes(); } };
  const c = $('#clock'); c.addEventListener('pointerdown', e => { e.preventDefault(); press(); }); c.addEventListener('pointerup', release); c.addEventListener('pointercancel', () => { if (tm.st === 'hold' || tm.st === 'ready') idle(); }); tools(); }
const idle = () => { tm.st = 'idle'; clearTimeout(tm.h); cancelAnimationFrame(tm.raf); field('white'); document.body.classList.remove('run'); const e = $('#tsay'); if (e) e.textContent = matchMedia('(pointer:coarse)').matches ? 'Weiß oben, Grün vorn, nach der Folge mischen. Dann die Zeit gedrückt halten, bis alles grün ist, und loslassen.' : 'Weiß oben, Grün vorn, nach der Folge mischen. Dann Leertaste halten, bis alles grün ist, und loslassen.'; };
function press() { if (tm.st === 'run') return stop(); if (tm.st === 'idle' && S.insp) { tm.st = 'insp'; tm.ins = performance.now(); document.body.classList.add('run'); field('yellow'); tick(); return; }
  if (tm.st !== 'idle' && tm.st !== 'insp') return; tm.from = tm.st; tm.st = 'hold'; field('red'); if (tm.from === 'idle') $('#clock').textContent = '0,00'; tm.h = setTimeout(() => { if (tm.st === 'hold') { tm.st = 'ready'; field('green'); } }, 350); }
function release() { if (tm.st === 'hold') { clearTimeout(tm.h); if (tm.from === 'insp') { tm.st = 'insp'; field('yellow'); } else idle(); } else if (tm.st === 'ready') { tm.st = 'run'; tm.on = true; const over = tm.from === 'insp' ? performance.now() - tm.ins : 0; tm.pen = over > 17000 ? 'D' : over > 15000 ? 2 : 0; tm.t0 = performance.now(); field('white'); document.body.classList.add('run'); cancelAnimationFrame(tm.raf); tick(); } }
function tick() { const c = $('#clock'); if (!c) return; if (tm.st === 'run') { const ms = performance.now() - tm.t0, s = ms / 1000; c.textContent = s < 60 ? s.toFixed(1).replace('.', ',') : `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`; } else if (tm.from === 'insp' || tm.st === 'insp') { const r = 15 - (performance.now() - tm.ins) / 1000; c.textContent = r > 0 ? Math.ceil(r) : r > -2 ? '+2' : 'DNF'; } if (tm.st !== 'idle') tm.raf = requestAnimationFrame(tick); }
function stop() { const ms = Math.round(performance.now() - tm.t0); tm.on = false; cancelAnimationFrame(tm.raf); const old = Math.min(...S.times.map(val), Infinity), t = { i: Date.now(), ms, p: tm.pen, s: tm.scr.join(' ') }; S.times.push(t); save(); tm.scr = C.scramble(20); tm.from = null; timer(); document.body.classList.remove('run'); if (val(t) < old && S.times.length > 1) { $('#tsay').textContent = 'Neue Bestzeit!'; burst(); } }
function drawTimes() { const h = $('#stat'); if (!h) return; const a = S.times, v = a.map(val).filter(isFinite), best = v.length ? Math.min(...v) : null, cur = ao(a, 5) ?? best, goal = STEPS.find(g => cur == null || cur >= g[0] * 1000) ;
  const gt = goal ? `<h2>Nächstes Ziel: unter ${goal[1]}</h2><p>${goal[2]}</p>` : `<h2>Unter 15 Sekunden</h2><p>Hier hilft nur noch viel und sauberes Üben. Schau dir eigene Lösungen in Zeitlupe an.</p>`;
  h.innerHTML = a.length ? `<div class="nums" style="margin-top:18px"><div>Bestzeit<b>${fmt(best)}</b></div><div>Schnitt aus 5<b>${fmt(ao(a, 5))}</b></div><div>Schnitt aus 12<b>${fmt(ao(a, 12))}</b></div><div>Lösungen<b>${a.length}</b></div></div>${v.length > 1 ? '<svg id="plot" role="img" aria-label="Verlauf deiner Zeiten"></svg>' : ''}${gt}<ul class="times">${a.slice(-50).reverse().map(t => `<li><b>${fmt(val(t))}</b><span>${esc(t.s || '')}</span><button data-p="2" data-i="${+t.i}" aria-pressed="${t.p === 2}" aria-label="Zwei Strafsekunden">+2</button><button data-p="D" data-i="${+t.i}" aria-pressed="${t.p === 'D'}" aria-label="Nicht gelöst">DNF</button><button data-del="${+t.i}" aria-label="Zeit löschen">Löschen</button></li>`).join('')}</ul>` : `${gt}<p>Deine erste Zeit erscheint hier. Für den Anfang zählt nur, dass du fertig wirst.</p>`;
  plot(); }
function plot() { const e = $('#plot'); if (!e) return; const a = S.times.slice(-60).filter(t => isFinite(val(t))), W = e.clientWidth || 300, H = 150, v = a.map(val), hi = Math.max(...v), lo = Math.min(...v), sp = hi - lo || 1, X = i => 8 + i * (W - 76) / Math.max(1, a.length - 1), Y = m => 14 + (hi - m) / sp * (H - 34);
  e.setAttribute('viewBox', `0 0 ${W} ${H}`); const r = v.map((_, i) => i < 4 ? null : ao(a.slice(0, i + 1), 5));
  e.innerHTML = `<g fill="currentColor">${v.map((m, i) => `<rect x="${X(i) - 4.5}" y="${Y(m) - 4.5}" width="9" height="9" rx="2.5" opacity="${m === lo ? 1 : .45}"/>`).join('')}<text x="${W - 58}" y="${Y(hi) + 5}" font-size="14">${fmt(hi)}</text><text x="${W - 58}" y="${Y(lo) + 5}" font-size="14" font-weight="700">${fmt(lo)}</text></g><path fill="none" stroke="${HEX.O}" stroke-width="3.5" stroke-linejoin="round" d="${r.map((m, i) => m == null || !isFinite(m) ? '' : (i === 4 ? 'M' : 'L') + X(i) + ' ' + Y(m)).join('')}"/>${a.length > 4 ? `<text x="8" y="${H - 2}" font-size="14" fill="currentColor">Linie: Schnitt aus 5</text>` : ''}`; }

/* ---------- Rahmen ---------- */
const MODES = { learn, solve, cases, timer };
function go(m) { if (!MODES[m]) m = 'learn'; S.mode = m; quiz = false; save(); document.body.classList.remove('run'); cancelAnimationFrame(tm.raf); clearTimeout(tm.h); tm.st = 'idle'; document.body.dataset.m = m; panel.onclick = null; $$('#tabs button').forEach(b => b.dataset.m === m ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); if (innerWidth < 700) scrollTo(0, 0); MODES[m](); }
$('#tabs').onclick = e => { const b = e.target.closest('[data-m]'); if (b) go(b.dataset.m); };
$('#tView').onclick = () => V.view(...HOME); $('#tUndo').onclick = () => { if (!pumping && ex && ex.canUndo && ex.canUndo()) ex.undo(); };
$('#tLet').onclick = e => { S.let = !S.let; V.letters(S.let); prefs(); save(); }; $('#tSnd').onclick = () => { S.snd = !S.snd; prefs(); save(); snd(); };
const prefs = () => { $('#tLet').setAttribute('aria-pressed', S.let); $('#tSnd').setAttribute('aria-pressed', S.snd); };
addEventListener('keydown', e => { if (map.open || e.ctrlKey || e.metaKey || e.altKey) return; const inp = /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'checkbox';
  if (S.mode === 'timer') { if (tm.st === 'run') { e.preventDefault(); if (!e.repeat) { press(); } return; } if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(); } return; }
  if (inp) return; const k = e.key.length === 1 ? e.key : ''; if (k && /[rludfbmesxyz]/i.test(k)) { const lo = k.toLowerCase(), b = 'xyz'.includes(lo) ? lo : lo.toUpperCase(); let t = b + (e.shiftKey ? "'" : ''); if (ex && ex.turn && V.canTurn) { if (ex.key) t = ex.key(t); userTok(t); } }
  if (e.key === 'Backspace') $('#tUndo').click(); });
addEventListener('keyup', e => { if (S.mode === 'timer' && e.code === 'Space') { e.preventDefault(); release(); } });
const rz = new ResizeObserver(plot); rz.observe(panel);
const nite = () => V.night(getComputedStyle(document.documentElement).colorScheme === 'dark' || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches));
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', nite); const mo = new MutationObserver(nite); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
function start() { let l = null; try { l = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} const src = upgrade(l); if (src) { S = { ...S, ...src }; S.pos = S.pos || {}; S.rd = S.rd || {}; } V.scheme = LEARN; V.init($('#stage'), $('#cv')); nite(); prefs(); go(S.mode); document.fonts?.ready.then(() => V.paint()); }
start();
}
