/* Würfel-Logik: Zustand = Array[54]; s[Position] = Heimat-Index des Aufklebers, der dort liegt.
   Achsen: x rechts, y oben, z vorn. Flächenreihenfolge U R F D L B. */
(function (root) {
  const FACES = 'URFDLB';
  const N = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
  // Aufkleber je Fläche: Leserichtung links->rechts, oben->unten bei Blick auf die Fläche
  const RIGHT = [[1,0,0],[0,0,-1],[1,0,0],[1,0,0],[0,0,1],[-1,0,0]];
  const DOWN  = [[0,0,1],[0,-1,0],[0,-1,0],[0,0,-1],[0,-1,0],[0,-1,0]];
  const ST = [];
  for (let f = 0; f < 6; f++) for (let r = -1; r < 2; r++) for (let c = -1; c < 2; c++)
    ST.push({ f, n: N[f], p: [0,1,2].map(i => N[f][i] + RIGHT[f][i]*c + DOWN[f][i]*r) });
  const key = (p, n) => p.join() + '|' + n.join();
  const IDX = {}; ST.forEach((s, i) => IDX[key(s.p, s.n)] = i);
  const at = (p, n) => IDX[key(p, n)];

  // axis, layers, sign (+1 = gegen den Uhrzeigersinn von +Achse aus gesehen)
  const DEF = {
    R:[0,[1],-1], L:[0,[-1],1], U:[1,[1],-1], D:[1,[-1],1], F:[2,[1],-1], B:[2,[-1],1],
    M:[0,[0],1], E:[1,[0],1], S:[2,[0],-1],
    r:[0,[0,1],-1], l:[0,[-1,0],1], u:[1,[0,1],-1], d:[1,[-1,0],1], f:[2,[0,1],-1], b:[2,[-1,0],1],
    x:[0,[-1,0,1],-1], y:[1,[-1,0,1],-1], z:[2,[-1,0,1],-1]
  };
  function rot(v, a, q) { // q Vierteldrehungen positiv
    let [x, y, z] = v; q = ((q % 4) + 4) % 4;
    while (q--) { if (a === 0) [y, z] = [-z, y]; else if (a === 1) [z, x] = [-x, z]; else [x, y] = [-y, x]; }
    return [x + 0, y + 0, z + 0].map(k => k === 0 ? 0 : k);
  }
  const parse = m => { // "R2'" -> {b,q} q in signierten Vierteldrehungen im Zugsinn
    const b = m[0], t = m.slice(1), q = t.includes('2') ? 2 : 1;
    return { b, q: t.includes("'") ? -q : q };
  };
  function info(m) { const { b, q } = parse(m), d = DEF[b]; return { b, axis: d[0], layers: d[1], quarter: d[2] * q }; }
  const PERM = {};
  function perm(axis, layers, quarter) {
    const k = axis + ':' + layers + ':' + (((quarter % 4) + 4) % 4);
    if (PERM[k]) return PERM[k];
    const P = ST.map((s, i) => layers.includes(s.p[axis]) ? at(rot(s.p, axis, quarter), rot(s.n, axis, quarter)) : i);
    return PERM[k] = P;
  }
  const turn = (s, axis, layers, quarter) => { const P = perm(axis, layers, quarter), o = new Array(54); for (let i = 0; i < 54; i++) o[P[i]] = s[i]; return o; };
  const move = (s, m) => { const i = info(m); return turn(s, i.axis, i.layers, i.quarter); };
  const toks = a => Array.isArray(a) ? a : a.replace(/[()]/g, ' ').replace(/’/g, "'").trim().split(/\s+/).filter(Boolean);
  const apply = (s, a) => toks(a).reduce(move, s);
  const invM = m => m.includes("'") ? m.replace("'", '') : m.includes('2') ? m : m + "'";
  const inv = a => toks(a).slice().reverse().map(invM);
  const solved = () => Array.from({ length: 54 }, (_, i) => i);
  const face = i => (i / 9) | 0;
  // Zug aus Achse/Ebenen/Viertel benennen
  function name(axis, layers, quarter) {
    const L = layers.slice().sort((a, b) => a - b).join();
    for (const b in DEF) { const d = DEF[b]; if (d[0] === axis && d[1].slice().sort((a, c) => a - c).join() === L) {
      const q = (((quarter * d[2]) % 4) + 4) % 4; return q === 0 ? '' : b + ['', '', '2', "'"][q]; } }
  }
  // Teile: Liste der Positionen, die zu einem Steinchen gehören
  const CUB = {}; ST.forEach((s, i) => { (CUB[s.p.join()] = CUB[s.p.join()] || []).push(i); });
  const kind = p => p.reduce((a, v) => a + Math.abs(v), 0); // 1 Mitte, 2 Kante, 3 Ecke

  /* ---------- Etappen (weiß unten, gelb oben) – drehungsinvariant über die Mitten ---------- */
  const WHITE = 3, YEL = 0;
  const cen = f => f * 9 + 4;
  const ok = (s, i) => face(s[i]) === face(s[cen(face(i))]);
  const all = (s, f) => ST.every((t, i) => !f(t.p, t.f) || ok(s, i));
  const E = { U:[1,3,5,7], sideTop: { F: 19, R: 10, B: 46, L: 37 } };
  const T = {
    flower: s => E.U.every(i => face(s[i]) === WHITE),
    cross: s => all(s, p => p[1] === -1 && kind(p) === 2),
    layer1: s => all(s, p => p[1] === -1),
    layer2: s => all(s, p => p[1] <= 0),
    ycross: s => T.layer2(s) && E.U.every(i => face(s[i]) === YEL),
    yedges: s => T.ycross(s) && all(s, p => p[1] === 1 && kind(p) === 2),
    ycorners: s => T.yedges(s) && cornersPlaced(s) === 4,
    oll: s => T.layer2(s) && [0,1,2,3,5,6,7,8].every(i => face(s[i]) === YEL),
    solved: s => all(s, () => true)
  };
  const TOPC = [[1,1,1],[1,1,-1],[-1,1,-1],[-1,1,1]];
  const colset = (s, p) => CUB[p.join()].map(i => face(s[i])).sort().join();
  const homeset = (s, p) => CUB[p.join()].map(i => face(s[cen(face(i))])).sort().join();
  const placed = (s, p) => colset(s, p) === homeset(s, p);
  function cornersPlaced(s) { return TOPC.filter(p => placed(s, p)).length; }
  const STAGES = ['flower', 'cross', 'layer1', 'layer2', 'ycross', 'yedges', 'ycorners', 'solved'];
  function stage(s) { // erste noch offene Etappe
    if (T.solved(s)) return 'done';
    if (T.ycorners(s)) return 'solved'; if (T.yedges(s)) return 'ycorners'; if (T.ycross(s)) return 'yedges';
    if (T.layer2(s)) return 'ycross'; if (T.layer1(s)) return 'layer2'; if (T.cross(s)) return 'layer1';
    // Blume oder schon beim Herunterdrehen?
    const w = whiteUpOrDone(s); return w === 4 ? 'cross' : 'flower';
  }
  const DOWNE = [{u:7,s:19,f:'F',d:28,x:25},{u:5,s:10,f:'R',d:32,x:16},{u:1,s:46,f:'B',d:34,x:52},{u:3,s:37,f:'L',d:30,x:43}];
  function whiteUpOrDone(s) { let n = 0; DOWNE.forEach(e => { if (face(s[e.u]) === WHITE) n++; if (ok(s, e.d) && ok(s, e.x)) n++; }); return n; }

  const HTM = []; for (const b of 'URFDLB') HTM.push(b, b + "'", b + '2');
  const simp = a => { // aufeinanderfolgende gleiche Züge zusammenfassen
    const o = []; for (const m of toks(a)) { const { b, q } = parse(m), l = o[o.length - 1];
      if (l && l.b === b) { l.q += q; if (((l.q % 4) + 4) % 4 === 0) o.pop(); } else o.push({ b, q }); }
    return o.map(({ b, q }) => { q = ((q % 4) + 4) % 4; return b + ['', '', '2', "'"][q]; });
  };
  const AUF = ['', 'U', 'U2', "U'"], YR = ['', 'y', 'y2', "y'"];

  // Nächster Schritt nach der Anfängermethode: {stage, moves, why}
  function step(s) {
    const st = stage(s);
    if (st === 'done') return { stage: st, moves: [], why: '' };
    if (st === 'flower') {
      const have = whiteUpOrDone(s);
      // Breitensuche: ein weiteres Blütenblatt, die vorhandenen bleiben
      const keyOf = z => { let k = ''; for (let i = 0; i < 54; i++) if (face(z[i]) === WHITE && kind(ST[i].p) === 2) k += i + ','; return k; };
      let q = [{ s, m: [] }], seen = new Set([keyOf(s)]);
      const downDone = DOWNE.filter(e => ok(s, e.d) && ok(s, e.x));
      while (q.length) { const nx = [];
        for (const n of q) for (const m of HTM) {
          if (n.m.length && n.m[n.m.length - 1][0] === m[0]) continue;
          const z = move(n.s, m), k = keyOf(z);
          if (seen.has(k)) continue; seen.add(k); const mm = n.m.concat(m);
          if (!downDone.length || downDone.every(e => ok(z, e.d) && ok(z, e.x)))
            if (whiteUpOrDone(z) > have) return { stage: st, moves: mm, why: ['Erstes', 'Zweites', 'Drittes', 'Viertes'][have] + ' weißes Blütenblatt nach oben holen.' };
          nx.push({ s: z, m: mm });
        } q = nx; }
    }
    if (st === 'cross') {
      for (const a of AUF) { const z = a ? move(s, a) : s;
        for (const e of DOWNE) if (face(z[e.u]) === WHITE && ok(z, e.s) )
          return { stage: st, moves: [a, e.f + '2'].filter(Boolean), why: 'Seitenfarbe passt zur Mitte, also halbe Drehung nach unten.' };
      }
    }
    const tryAll = (goal, algs, ys, us) => { let best = null;
      for (const y of ys) for (const u of us) for (const [alg, why] of algs) {
        const mv = [y, u].filter(Boolean).concat(toks(alg)); const z = apply(s, mv);
        if (goal(z)) { const m = simp(mv); if (!best || m.length < best.moves.length) best = { stage: st, moves: m, why }; } }
      return best; };
    const SX = "R U R' U' ";
    if (st === 'layer1') {
      const slots = z => [[1,-1,1],[1,-1,-1],[-1,-1,-1],[-1,-1,1]].filter(p => CUB[p.join()].every(i => ok(z, i))).length;
      const have = slots(s);
      const r = tryAll(z => T.cross(z) && slots(z) > have, [1,2,3,4,5].map(n => [SX.repeat(n), 'Ecke über ihren Platz stellen, dann ' + (n === 1 ? 'einmal' : n + '-mal') + ' R U R\' U\'.']), YR, AUF);
      if (r) return r;
      for (const y of YR) { const z = y ? move(s, y) : s; if (CUB['1,-1,1'].some(i => !ok(z, i)) && CUB['1,-1,1'].some(i => face(z[i]) === WHITE))
        return { stage: st, moves: [y].filter(Boolean).concat(toks(SX)), why: 'Eine weiße Ecke steckt falsch in der unteren Ebene. Einmal R U R\' U\' holt sie nach oben.' }; }
    }
    if (st === 'layer2') {
      const mid = z => [[1,0,1],[1,0,-1],[-1,0,-1],[-1,0,1]].filter(p => CUB[p.join()].every(i => ok(z, i))).length;
      const have = mid(s), RA = "U R U' R' U' F' U F", LA = "U' L' U L U F U' F'";
      const r = tryAll(z => T.layer1(z) && mid(z) > have, [[RA, 'Kante passt vorn zur Mitte und muss nach rechts.'], [LA, 'Kante passt vorn zur Mitte und muss nach links.']], YR, AUF);
      if (r) { // vorn ausrichten: sicherstellen, dass das "T" steht, bevor der Algorithmus beginnt
        for (const y of YR) for (const u of AUF) for (const [a, w] of [[RA, 'Kante passt vorn zur Mitte und muss nach rechts.'], [LA, 'Kante passt vorn zur Mitte und muss nach links.']]) {
          const z0 = apply(s, [y, u].filter(Boolean)); if (!ok(z0, 19) || face(z0[7]) === YEL) continue;
          const z = apply(z0, a); if (T.layer1(z) && mid(z) > have) return { stage: st, moves: [y, u].filter(Boolean).concat(toks(a)), why: w }; }
        return r; }
      for (const y of YR) { const z = y ? move(s, y) : s; if (CUB['1,0,1'].some(i => !ok(z, i)))
        return { stage: st, moves: [y].filter(Boolean).concat(toks(RA)), why: 'Alle Kanten oben haben Gelb. Eine falsche Kante aus der Mitte nach oben holen.' }; }
    }
    if (st === 'ycross') {
      const A = "F R U R' U' F'"; const up = E.U.filter(i => face(s[i]) === YEL);
      if (up.length === 0) return { stage: st, moves: toks(A), why: 'Oben ist nur ein gelber Punkt: Algorithmus einmal, egal wie du hältst.' };
      const line = up.includes(3) && up.includes(5) || up.includes(1) && up.includes(7);
      for (const u of AUF) { const z = u ? move(s, u) : s;
        if (line ? face(z[3]) === YEL && face(z[5]) === YEL : face(z[1]) === YEL && face(z[3]) === YEL)
          return { stage: st, moves: [u].filter(Boolean).concat(toks(A)), why: line ? 'Gelbe Linie waagerecht halten.' : 'Gelben Winkel nach hinten links halten.' }; }
    }
    if (st === 'yedges') {
      const A = "R U R' U R U2 R'";
      const r = tryAll(z => T.yedges(z), [['', 'Die Kanten stimmen schon, nur die obere Ebene ausrichten.']], [''], AUF)
        || tryAll(z => T.yedges(z), [[A + ' U', 'Die zwei passenden Kanten nach hinten und rechts, dann der Algorithmus.'], [A, 'Die zwei passenden Kanten nach hinten und rechts, dann der Algorithmus.'], [A + ' U2', ''], [A + " U'", '']], YR, AUF);
      if (r) { if (!r.why) r.why = 'Die zwei passenden Kanten nach hinten und rechts, dann der Algorithmus.'; return r; }
      return { stage: st, moves: toks(A), why: 'Die passenden Kanten liegen sich gegenüber: einmal ausführen, danach passen zwei benachbarte.' };
    }
    if (st === 'ycorners') {
      const A = "U R U' L' U R' U' L";
      if (cornersPlaced(s) === 0) return { stage: st, moves: toks(A), why: 'Noch keine Ecke am richtigen Platz: einmal ausführen.' };
      for (const y of YR) { const z = y ? move(s, y) : s; if (placed(z, [1,1,1]))
        return { stage: st, moves: [y].filter(Boolean).concat(toks(A)), why: 'Die richtige Ecke bleibt vorn rechts, die anderen drei wandern im Kreis.' }; }
    }
    if (st === 'solved') return corners(s);
  }
  function corners(s) { // letzte Etappe: komplette Zugfolge, da der Würfel zwischendurch verdreht aussieht
    let z = s, m = [];
    for (let n = 0; n < 4; n++) {
      if (face(z[8]) !== YEL) { for (let k = 0; k < 4 && face(z[8]) !== YEL; k++) { const a = "R' D' R D"; z = apply(z, a); m = m.concat(toks(a)); } }
      if (n < 3 && ![0,2,6,8].every(i => face(z[i]) === YEL)) { z = move(z, 'U'); m.push('U'); } else break;
    }
    for (const a of AUF) if (T.solved(a ? move(z, a) : z)) { if (a) m.push(a); break; }
    return { stage: 'solved', moves: m, why: "Vorn rechts R' D' R D, bis dort Gelb oben liegt. Dann nur U drehen und die nächste Ecke." };
  }

  /* ---------- Optimales Kreuz (weiß unten) ---------- */
  let CT = null, eIdx = null;
  function crossTable() {
    if (CT) return CT;
    const es = []; ST.forEach((t, i) => { if (kind(t.p) === 2) es.push(i); });
    eIdx = {}; es.forEach((v, i) => eIdx[v] = i);
    const mv = HTM.map(m => { const i = info(m), P = perm(i.axis, i.layers, i.quarter); return es.map(e => eIdx[P[e]]); });
    const D = new Int8Array(331776).fill(-1), w = [28, 30, 32, 34].map(i => eIdx[i]);
    const enc = a => ((a[0] * 24 + a[1]) * 24 + a[2]) * 24 + a[3];
    let q = [enc(w)]; D[q[0]] = 0; let d = 0;
    while (q.length) { const nx = []; d++;
      for (const c of q) { const a3 = c % 24, a2 = (c / 24 | 0) % 24, a1 = (c / 576 | 0) % 24, a0 = c / 13824 | 0;
        for (const M of mv) { const k = ((M[a0] * 24 + M[a1]) * 24 + M[a2]) * 24 + M[a3]; if (D[k] < 0) { D[k] = d; nx.push(k); } } }
      q = nx; }
    CT = { D, mv, enc }; return CT;
  }
  function crossSolve(s) { // kürzeste Lösung; Mitten müssen in Grundstellung sein
    const { D, mv, enc } = crossTable(); let a = [28, 30, 32, 34].map(id => eIdx[s.indexOf(id)]); const out = [];
    let d = D[enc(a)]; while (d > 0) { for (let k = 0; k < 18; k++) { const b = a.map(v => mv[k][v]); if (D[enc(b)] === d - 1) { a = b; out.push(HTM[k]); d--; break; } } }
    return out;
  }

  function scramble(n = 20, rnd = Math.random) {
    const o = [], F = 'URFDLB', ax = { U:1, D:1, R:0, L:0, F:2, B:2 };
    while (o.length < n) { const f = F[rnd() * 6 | 0], l = o[o.length - 1], k = o[o.length - 2];
      if (l && l[0] === f) continue; if (k && k[0] === f && ax[l[0]] === ax[f]) continue;
      o.push(f + ['', "'", '2'][rnd() * 3 | 0]); }
    return o;
  }

  /* ---------- Farbeingabe prüfen: c[54] = Flächenindex der Farbe oder null ---------- */
  function fromColors(c) {
    if (c.some(v => v == null)) return { err: 'Es fehlen noch ' + c.filter(v => v == null).length + ' Felder.' };
    const cnt = [0,0,0,0,0,0]; c.forEach(v => cnt[v]++);
    const NM = ['Gelb', 'Orange', 'Grün', 'Weiß', 'Rot', 'Blau'];
    const bad = cnt.findIndex(v => v > 9); if (bad >= 0) return { err: NM[bad] + ' kommt ' + cnt[bad] + '-mal vor, erlaubt sind 9.' };
    const s = new Array(54), used = {}, home = {};
    for (const k in CUB) home[CUB[k].map(face).sort().join()] = k;
    for (const k in CUB) { const pos = CUB[k], cols = pos.map(i => c[i]), h = home[cols.slice().sort().join()];
      if (!h || CUB[h].length !== pos.length) return { err: 'Ein Stein mit ' + cols.map(v => NM[v]).join(', ') + ' existiert nicht. Prüf diese Stelle noch einmal.', at: pos };
      if (used[h]) return { err: 'Der Stein ' + cols.map(v => NM[v]).join(', ') + ' kommt doppelt vor.', at: pos };
      used[h] = 1; pos.forEach((i, j) => s[i] = CUB[h].find(x => face(x) === cols[j])); }
    // Ecken: Drehsinn (Spiegelung) + Summe, Kanten: Summe, Permutation: Parität
    const cw = p => { const a = CUB[p.join()].slice().sort((a, b) => (face(a) % 3 === 0 ? 0 : 1) - (face(b) % 3 === 0 ? 0 : 1));
      const n0 = N[face(a[0])], n1 = N[face(a[1])], n2 = N[face(a[2])];
      const det = n0[0]*(n1[1]*n2[2]-n1[2]*n2[1]) - n0[1]*(n1[0]*n2[2]-n1[2]*n2[0]) + n0[2]*(n1[0]*n2[1]-n1[1]*n2[0]);
      return det > 0 ? a : [a[0], a[2], a[1]]; };
    let tw = 0, fl = 0; const pc = [], pe = [];
    const cs = Object.keys(CUB).filter(k => CUB[k].length === 3), es = Object.keys(CUB).filter(k => CUB[k].length === 2);
    for (const k of cs) { const a = cw(k.split(',').map(Number)), ids = a.map(i => s[i]), h = ST[ids[0]].p, b = cw(h);
      const o = ids.map(i => b.indexOf(i)); if ((o[1] - o[0] + 3) % 3 !== 1) return { err: 'Eine Ecke hat ihre Farben in falscher Reihenfolge. Links und rechts vertauscht?', at: a };
      tw += o[0]; pc.push(cs.indexOf(h.join())); }
    const lead = k => { const a = CUB[k]; return a.find(i => face(i) % 3 === 0) ?? a.find(i => face(i) % 3 === 2); };
    for (const k of es) { const l = lead(k), id = s[l], h = ST[id].p.join(); if (lead(h) !== id) fl++; pe.push(es.indexOf(h)); }
    const par = a => { let n = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) n++; return n % 2; };
    if (fl % 2) return { err: 'Alle Steine existieren, aber eine Kante ist verdreht. Ein Farbfeld prüfen, oder der Würfel wurde falsch zusammengesteckt.' };
    if (tw % 3) return { err: 'Alle Steine existieren, aber eine Ecke ist verdreht. Prüf die Ecken, oder eine wurde versehentlich im Uhrwerk verdreht.' };
    if (par(pc) !== par(pe)) return { err: 'Zwei Steine sind vertauscht. Das entsteht nur durch falsches Zusammenbauen oder einen Tippfehler.' };
    return { s };
  }
  root.Cube = { ST, CUB, N, DEF, face, solved, move, turn, apply, inv, invM, toks, info, name, parse, kind, rot, at, T, STAGES, stage, step, scramble, simp, crossSolve, fromColors, ok, placed, HTM };
})(typeof window === 'undefined' ? globalThis : window);
