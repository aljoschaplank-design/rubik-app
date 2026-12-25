/* Darstellung: 27 Steine, Farben kommen aus dem Zustand. Gerendert wird nur bei Bedarf. */
(function (root) {
  const C = root.Cube, V = {}, H = Math.PI / 2, rad = d => d * Math.PI / 180;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ren, scene, cam, light, stage, canvas, cubies = [], tiles = [], letters = [], arrow = null, arrowInfo = null, dirty = true, anim = null, cAnim = null;
  let state = C.solved(), yaw = -35, pitch = 28, box, floor;
  V.onTurn = V.onTap = null; V.canTurn = true; V.tapOnly = false; V.layersFor = (a, l) => [l];
  V.scheme = []; V.colorOf = null; V.dim = '#5a5a61';

  function rrect(w, r) { // Eckpunkte ohne Doppelungen, sonst reißt die Fase auf
    const p = [], a = w / 2 - r; for (let c = 0; c < 4; c++) { const x = [a, -a, -a, a][c], y = [a, a, -a, -a][c]; for (let k = 0; k <= 6; k++) { const t = H * (c + k / 6); p.push(new THREE.Vector2(x + r * Math.cos(t), y + r * Math.sin(t))); } } return new THREE.Shape(p); }
  V.init = (el, cv) => {
    stage = el; canvas = cv;
    ren = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    ren.outputEncoding = THREE.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(24, 1, 1, 60);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d8d8, .82));
    light = new THREE.DirectionalLight(0xffffff, .42); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    Object.assign(light.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); light.shadow.radius = 1; scene.add(light, light.target);
    floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .26 })); floor.rotation.x = -H; floor.position.y = -1.95; floor.receiveShadow = true; scene.add(floor);
    // Gerundeter Stein: Würfelpunkte auf den Radius ziehen
    const core = new THREE.BoxGeometry(1, 1, 1, 10, 10, 10), cp = core.attributes.position, cn = core.attributes.normal, rr = .11, v = new THREE.Vector3(), inn = new THREE.Vector3();
    for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i); inn.copy(v).clampScalar(-.5 + rr, .5 - rr); v.sub(inn).normalize(); cn.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(rr).add(inn); cp.setXYZ(i, v.x, v.y, v.z); }
    const pl = V.plastic = new THREE.MeshStandardMaterial({ color: new THREE.Color('#19191c').convertSRGBToLinear(), roughness: .5 });
    const tg = new THREE.ExtrudeGeometry(rrect(.75, .14), { depth: .005, bevelEnabled: true, bevelThickness: .022, bevelSize: .03, bevelSegments: 2 });
    const map = {};
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
      const g = new THREE.Group(), m = new THREE.Mesh(core, pl); m.castShadow = true; g.add(m); g.base = new THREE.Vector3(x, y, z); g.position.copy(g.base); g.scale.setScalar(.985); scene.add(g); cubies.push(g); map[[x, y, z]] = g; }
    C.ST.forEach((t, i) => { const m = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ roughness: .42 })); const n = new THREE.Vector3(...t.n);
      m.position.copy(n).multiplyScalar(.485); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); if (t.f === 5) m.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
      map[t.p].add(m); tiles[i] = m;
      if (i % 9 === 4) { const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 128; const x = cv2.getContext('2d'); x.font = '700 92px Rubik, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#141416'; x.fillText('URFDLB'[t.f], 64, 70);
        const l = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv2), transparent: true })); l.position.copy(n).multiplyScalar(.535);
        const up = t.f === 0 ? [0, 0, -1] : t.f === 3 ? [0, 0, 1] : [0, 1, 0], b = new THREE.Matrix4(), u = new THREE.Vector3(...up); b.makeBasis(new THREE.Vector3().crossVectors(u, n), u, n); l.quaternion.setFromRotationMatrix(b);
        l.visible = false; map[t.p].add(l); letters.push(l); } });
    box = new THREE.Box3(new THREE.Vector3(-1.5, -1.5, -1.5), new THREE.Vector3(1.5, 1.5, 1.5));
    const ro = new ResizeObserver(size); ro.observe(stage); size(); bind(); requestAnimationFrame(loop);
  };
  function size() { const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight); ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.setSize(w, h, false); cam.aspect = w / h; place(); }
  function place() {
    const a = rad(-yaw), p = rad(pitch), fit = 2.72 / Math.sin(rad(cam.fov / 2)) / Math.min(1, cam.aspect);
    const dir = new THREE.Vector3(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p));
    cam.position.copy(dir).multiplyScalar(fit); cam.up.set(-Math.sin(a) * Math.sin(p), Math.cos(p), -Math.cos(a) * Math.sin(p)); cam.lookAt(0, -.12, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // Licht wandert mit: immer von links oben hinter der Kamera
    light.position.set(Math.sin(a - .7) * 5, 13, Math.cos(a - .7) * 5); if (arrowInfo) buildArrow(); dirty = true;
  }
  V.view = (y, p, ms = 450) => { if (calm) ms = 0; let d = ((y - yaw + 540) % 360) - 180; if (!ms) { yaw = y; pitch = p; cAnim = null; return place(); } cAnim = { y0: yaw, p0: pitch, dy: d, dp: p - pitch, t0: performance.now(), ms }; };
  V.spin = () => { if (!calm) cAnim = { y0: yaw, p0: pitch, dy: 360, dp: 0, t0: performance.now(), ms: 1100 }; };
  V.set = s => { state = s; V.paint(); };
  V.mask = null; V.mark = null;
  V.paint = () => {
    for (let i = 0; i < 54; i++) { const id = state[i], m = tiles[i].material; let c;
      if (V.colorOf) c = V.colorOf(i) || V.dim; else c = !V.mask || V.mask(id) ? V.scheme[C.face(id)] : V.dim;
      m.color.set(c).convertSRGBToLinear(); const mk = V.mark && V.mark(i); tiles[i].scale.setScalar(mk ? 1.12 : 1); tiles[i].position.setLength(mk ? .55 : .485); }
    dirty = true; };
  V.letters = on => { letters.forEach(l => l.visible = on); dirty = true; };
  V.night = on => { V.plastic.color.set(on ? '#2e2e34' : '#19191c').convertSRGBToLinear(); floor.material.opacity = on ? .45 : .26; dirty = true; };
  const ax = a => new THREE.Vector3(a === 0 ? 1 : 0, a === 1 ? 1 : 0, a === 2 ? 1 : 0);
  function pose(axis, layers, ang) { const q = new THREE.Quaternion().setFromAxisAngle(ax(axis), ang); for (const c of cubies) if (layers.includes(c.base.getComponent(axis))) { c.position.copy(c.base).applyQuaternion(q); c.quaternion.copy(q); } dirty = true; }
  const rest = () => { for (const c of cubies) { c.position.copy(c.base); c.quaternion.identity(); } dirty = true; };
  V.turn = (axis, layers, quarter, ms, from = 0, cb) => new Promise(res => { const done = () => { cb && cb(); res(); }; V.arrow(null, true); if (calm) ms = Math.min(ms, 1); anim = { axis, layers, a0: from, a1: quarter * H, t0: performance.now(), ms: Math.max(1, ms), done }; });
  V.busy = () => !!anim;

  /* Pfeil als Bogen um die Ebene */
  V.arrow = (i, soft) => { if (arrow) { scene.remove(arrow); arrow.traverse(o => o.geometry && o.geometry.dispose()); arrow = null; } arrowInfo = i || null; if (i) buildArrow(); dirty = true; };
  const mW = new Map();
  function mat(c) { if (!mW.has(c)) mW.set(c, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), side: THREE.DoubleSide, depthTest: false, transparent: true })); return mW.get(c); }
  function buildArrow() {
    if (arrow) { scene.remove(arrow); arrow.traverse(o => o.geometry && o.geometry.dispose()); }
    const { axis, layers, quarter } = arrowInfo, A = ax(axis), off = layers.reduce((a, b) => a + b, 0) / layers.length;
    const e1 = cam.position.clone(); e1.addScaledVector(A, -e1.dot(A)); if (e1.length() < 1) e1.copy(cam.up); e1.normalize();
    const e2 = new THREE.Vector3().crossVectors(A, e1), sg = Math.sign(quarter), sw = Math.abs(quarter) === 2 ? 2.5 : 1.45, R = 1.95;
    const P = t => { const th = sg * (t - .5) * sw; return A.clone().multiplyScalar(off).addScaledVector(e1, R * Math.cos(th)).addScaledVector(e2, R * Math.sin(th)); };
    // flaches Band auf dem Zylinder: erst die dunkle Kontur, darüber Weiß
    arrow = new THREE.Group();
    const band = (g, color, order) => { const pos = [], idx = [], N0 = 26, hs = 1 - .55 / (sw * R) , rows = [];
      for (let k = 0; k <= N0; k++) rows.push([-g * .035 + (hs + g * .035) * k / N0, .12 + g * .06]);
      for (let k = 0; k <= 8; k++) rows.push([hs - g * .02 + (1 + g * .06 - hs + g * .02) * k / 8, (.37 + g * .13) * (1 - k / 8)]);
      rows.forEach(([t, w]) => { const c = P(t); for (const d of [-w, w]) pos.push(c.x + A.x * d, c.y + A.y * d, c.z + A.z * d); });
      for (let k = 0; k < rows.length - 1; k++) { if (k === N0) continue; const i = k * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); const m = new THREE.Mesh(G, mat(color)); m.renderOrder = order; arrow.add(m); };
    band(1, 0x141416, 5); band(0, 0xffffff, 6);
    arrow.axis = A; arrow.sg = sg; scene.add(arrow); dirty = true;
  }
  const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  function loop(now) {
    requestAnimationFrame(loop);
    if (cAnim) { const t = Math.min(1, Math.max(0, (now - cAnim.t0) / cAnim.ms)), e = ease(t); yaw = cAnim.y0 + cAnim.dy * e; pitch = cAnim.p0 + cAnim.dp * e; if (t === 1) cAnim = null; place(); }
    if (anim) { const t = Math.min(1, Math.max(0, (now - anim.t0) / anim.ms)); pose(anim.axis, anim.layers, anim.a0 + (anim.a1 - anim.a0) * ease(t)); if (t === 1) { const d = anim.done; anim = null; rest(); d(); } }
    if (arrow && !calm) { arrow.setRotationFromAxisAngle(arrow.axis, arrow.sg * .09 * Math.sin(now / 260)); dirty = true; }
    if (dirty) { dirty = false; ren.render(scene, cam); }
  }

  /* Zeiger: Ebene ziehen, daneben ziehen = Ansicht, tippen = Aufkleber */
  function bind() {
    const rc = new THREE.Raycaster(); let d = null;
    const pt = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; };
    const hit = (x, y, w, h) => { rc.setFromCamera({ x: x / w * 2 - 1, y: 1 - y / h * 2 }, cam); const p = rc.ray.intersectBox(box, new THREE.Vector3()); if (!p) return null;
      const v = [p.x, p.y, p.z], a = v.map(Math.abs), k = a.indexOf(Math.max(...a)), n = [0, 0, 0]; n[k] = Math.sign(v[k]); return { p, n, k, pos: v.map((c, i) => i === k ? n[k] : Math.max(-1, Math.min(1, Math.round(c)))) }; };
    const scr = (p, w, h) => { const q = p.clone().project(cam); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
    canvas.addEventListener('pointerdown', e => { if (d) return; const [x, y, w, h] = pt(e), ht = hit(x, y, w, h); canvas.setPointerCapture(e.pointerId); cAnim = null;
      d = { id: e.pointerId, x, y, lx: x, ly: y, w, h, ht, mode: !ht || e.button === 2 || V.tapOnly || !V.canTurn || anim ? 'orbit' : 'wait', moved: false }; });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) { if (!d) { const [x, y, w, h] = pt(e); canvas.style.cursor = hit(x, y, w, h) && (V.canTurn || V.tapOnly) ? 'pointer' : 'grab'; } return; }
      const [x, y] = pt(e), dx = x - d.x, dy = y - d.y; if (Math.hypot(dx, dy) > 7) d.moved = true;
      if (d.mode === 'wait' && d.moved) {
        let best = null; const o = scr(d.ht.p, d.w, d.h);
        for (let t = 0; t < 3; t++) if (t !== d.ht.k) { const T = ax(t), s = scr(d.ht.p.clone().add(T), d.w, d.h), v = [s[0] - o[0], s[1] - o[1]], l = Math.hypot(...v) || 1, dot = (dx * v[0] + dy * v[1]) / l; if (!best || Math.abs(dot) > Math.abs(best.dot)) best = { t, v, l, dot }; }
        const n = new THREE.Vector3(...d.ht.n), r = new THREE.Vector3().crossVectors(n, ax(best.t)), axis = 3 - d.ht.k - best.t;
        Object.assign(d, { mode: 'turn', axis, sg: Math.sign(r.getComponent(axis)), v: best.v, l: best.l, layers: V.layersFor(axis, d.ht.pos[axis]), a: 0, t0: performance.now() }); V.arrow(null); }
      if (d.mode === 'turn') { d.a = Math.max(-2 * H, Math.min(2 * H, d.sg * (dx * d.v[0] + dy * d.v[1]) / (d.l * d.l) * .95)); pose(d.axis, d.layers, d.a); }
      if (d.mode === 'orbit' && d.moved) { yaw += (x - d.lx) * .45; pitch = Math.max(-80, Math.min(80, pitch + (y - d.ly) * .4)); place(); }
      d.lx = x; d.ly = y; });
    const up = e => { if (!d || e.pointerId !== d.id) return; const g = d; d = null;
      if (g.mode === 'turn') { let q = Math.round(g.a / H); if (!q && Math.abs(g.a) > (performance.now() - g.t0 < 260 ? .16 : .5)) q = Math.sign(g.a); V.turn(g.axis, g.layers, q, 110, g.a, () => V.onTurn && V.onTurn(g.axis, g.layers, q)); }
      else if (!g.moved && g.ht && e.type === 'pointerup' && V.onTap) V.onTap(C.at(g.ht.pos, g.ht.n)); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  }
  V.calm = calm; root.View = V;
})(window);
