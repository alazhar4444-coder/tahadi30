/* توتي — الشخصية ثلاثية الأبعاد (فراولة كيوت) */
window.Toti3D = (function () {
  const T = window.THREE;
  let R, scene, cam, berry, body, eyes = [], hearts = [], raf = 0, host = null, t0 = performance.now();
  let jumpT = -10, spinT = -10, happyT = -10, lookX = 0, lookY = 0, nextBlink = 2;
  const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const elastic = x => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI / 3)) + 1;

  function heartShape() {
    const s = new T.Shape(), x = 0, y = 0;
    s.moveTo(x, y + .25); s.bezierCurveTo(x, y + .25, x - .05, y, x - .25, y); s.bezierCurveTo(x - .55, y, x - .55, y + .35, x - .55, y + .35);
    s.bezierCurveTo(x - .55, y + .55, x - .35, y + .77, x, y + .95); s.bezierCurveTo(x + .35, y + .77, x + .55, y + .55, x + .55, y + .35);
    s.bezierCurveTo(x + .55, y + .35, x + .55, y, x + .25, y); s.bezierCurveTo(x + .1, y, x, y + .25, x, y + .25); return s;
  }
  function build() {
    scene = new T.Scene();
    cam = new T.PerspectiveCamera(32, 1, .1, 50); cam.position.set(0, .15, 6.2);
    scene.add(new T.HemisphereLight(0xffffff, 0xffc0d8, 1.35));
    const d = new T.DirectionalLight(0xffffff, 2.4); d.position.set(2.5, 4, 5); scene.add(d);
    const p = new T.PointLight(0xff9ec4, 22, 10); p.position.set(-3, -1, 3); scene.add(p);
    const p2 = new T.PointLight(0xc9b6ff, 18, 10); p2.position.set(3, 1, 2); scene.add(p2);

    berry = new T.Group(); scene.add(berry);
    // الجسم: كرة مشدودة لشكل الفراولة
    const g = new T.SphereGeometry(1, 96, 96), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const k = y < 0 ? 1 + y * .42 : 1 - y * y * .08; x *= k; z *= k; y *= y < 0 ? 1.12 : .92;
      pos.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    body = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: 0xff4d7d, roughness: .38, clearcoat: .8, clearcoatRoughness: .25, sheen: .6, sheenColor: new T.Color(0xffc2d6) }));
    berry.add(body);
    // البذور
    const seedG = new T.SphereGeometry(.042, 12, 12); seedG.scale(1, 1.6, .6);
    const seedM = new T.MeshStandardMaterial({ color: 0xfff0a8, roughness: .35, emissive: 0x554411 });
    const N = 120, ga = Math.PI * (3 - Math.sqrt(5)), ray = new T.Raycaster();
    for (let i = 0; i < N; i++) {
      const yy = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - yy * yy), th = ga * i, dir = new T.Vector3(Math.cos(th) * r, yy * .9, Math.sin(th) * r).normalize();
      if (dir.y > .72) continue; if (dir.z > .5 && dir.y > -.38 && Math.abs(dir.x) < .66) continue; // الوجه
      ray.set(dir.clone().multiplyScalar(3), dir.clone().negate()); const hit = ray.intersectObject(body)[0]; if (!hit) continue;
      const s = new T.Mesh(seedG, seedM); s.position.copy(hit.point).multiplyScalar(.995); s.lookAt(hit.point.clone().multiplyScalar(2)); s.rotateX(Math.PI / 2); berry.add(s);
    }
    // الأوراق
    const leafM = new T.MeshStandardMaterial({ color: 0x7fdcae, roughness: .45 });
    for (let i = 0; i < 6; i++) {
      const lg = new T.SphereGeometry(.34, 24, 16); lg.scale(1, .22, .55); const l = new T.Mesh(lg, leafM);
      const a = i / 6 * Math.PI * 2; l.position.set(Math.cos(a) * .3, .9, Math.sin(a) * .3); l.rotation.y = -a; l.rotation.z = .5; berry.add(l);
    }
    const stem = new T.Mesh(new T.CylinderGeometry(.05, .07, .35, 12), leafM); stem.position.y = 1.1; stem.rotation.z = .2; berry.add(stem);
    // الوجه
    const face = new T.Group(); berry.add(face);
    const eyeM = new T.MeshStandardMaterial({ color: 0x2a1520, roughness: .2 }), shine = new T.MeshBasicMaterial({ color: 0xffffff });
    [-1, 1].forEach(sx => {
      const e = new T.Group(); e.position.set(sx * .3, .1, .9);
      const ball = new T.Mesh(new T.SphereGeometry(.12, 32, 32), eyeM); ball.scale.z = .6; e.add(ball);
      const h1 = new T.Mesh(new T.SphereGeometry(.04, 12, 12), shine); h1.position.set(sx * .02 + .035, .045, .07); e.add(h1);
      const h2 = new T.Mesh(new T.SphereGeometry(.018, 12, 12), shine); h2.position.set(-.03, -.03, .07); e.add(h2);
      face.add(e); eyes.push(e);
      const blush = new T.Mesh(new T.CircleGeometry(.13, 32), new T.MeshBasicMaterial({ color: 0xff9fbf, transparent: true, opacity: .85 }));
      blush.position.set(sx * .52, -.1, .8); blush.lookAt(sx * 1.4, -.25, 2.4); face.add(blush);
    });
    const smile = new T.Mesh(new T.TorusGeometry(.1, .025, 12, 32, Math.PI), eyeM); smile.position.set(0, -.05, .95); smile.rotation.z = Math.PI; face.add(smile);
    // قلوب طائرة
    const hg = new T.ExtrudeGeometry(heartShape(), { depth: .18, bevelEnabled: true, bevelThickness: .08, bevelSize: .06, bevelSegments: 4, curveSegments: 16 }); hg.center(); hg.rotateZ(Math.PI);
    const cols = [0xff7aa8, 0xffb3cc, 0xc9b6ff, 0xffd0a8];
    for (let i = 0; i < 9; i++) {
      const h = new T.Mesh(hg, new T.MeshPhysicalMaterial({ color: cols[i % 4], roughness: .3, clearcoat: 1 })); h.scale.setScalar(.16 + (i % 3) * .05);
      h.userData = { a: i / 9 * Math.PI * 2, r: 1.55 + (i % 3) * .25, y: (i % 5) * .5 - 1, sp: .25 + (i % 4) * .08 }; scene.add(h); hearts.push(h);
    }
  }
  function size() { if (!host || !R) return; const w = host.clientWidth, h = host.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function frame(now) {
    raf = requestAnimationFrame(frame); const t = (now - t0) / 1000;
    const jt = t - jumpT, st = t - spinT, ht = t - happyT;
    const bob = Math.sin(t * 2.2) * .07, jump = jt < 1 ? Math.sin(Math.min(1, jt / .7) * Math.PI) * .55 : 0;
    berry.position.y = -.15 + bob + jump;
    const sq = jt < .15 ? 1 - jt / .15 * .18 : jt < 1.1 ? .82 + elastic((jt - .15) / .9) * .18 : 1 + Math.sin(t * 4.4) * .02;
    berry.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    berry.rotation.y += ((st < 1.2 ? ease(st / 1.2) * Math.PI * 2 : 0) + lookX * .45 + Math.sin(t * .8) * .12 - berry.rotation.y) * .12;
    berry.rotation.x += (lookY * .25 - berry.rotation.x) * .1; berry.rotation.z = Math.sin(t * 1.6) * .05 + (ht < 2 ? Math.sin(ht * 14) * .12 * (1 - ht / 2) : 0);
    if (t > nextBlink) { const b = t - nextBlink; const s = b < .14 ? 1 - Math.sin(b / .14 * Math.PI) * .92 : 1; eyes.forEach(e => e.scale.y = s); if (b >= .14) nextBlink = t + 2 + Math.random() * 3; }
    hearts.forEach((h, i) => { const u = h.userData, k = ht < 2.5 ? 1 + (1 - ht / 2.5) * 1.5 : 1; u.a += .006 * k; u.y += .006 * u.sp * k * 2; if (u.y > 1.6) u.y = -1.4;
      const hx = Math.cos(u.a) * u.r * 1.15; h.position.set(Math.abs(hx) < 1.25 ? Math.sign(hx || 1) * 1.25 : hx, u.y, Math.sin(u.a) * u.r * .5 - .4); h.rotation.y = t * 1.5 + i; h.rotation.z = Math.sin(t + i) * .3; });
    R.render(scene, cam);
  }
  function mount(el) {
    if (!T) return false;
    try {
      if (!R) { R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.__iconMode }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; build();
        R.domElement.className = 'b3d'; addEventListener('resize', size);
        R.domElement.addEventListener('pointermove', e => { const r = R.domElement.getBoundingClientRect(); lookX = (e.clientX - r.left) / r.width * 2 - 1; lookY = (e.clientY - r.top) / r.height * 2 - 1; });
        R.domElement.addEventListener('pointerleave', () => { lookX = lookY = 0; }); }
      host = el; el.appendChild(R.domElement); size(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); return true;
    } catch (e) { return false; }
  }
  const now = () => (performance.now() - t0) / 1000;
  return { mount, jump() { jumpT = now(); }, spin() { spinT = now(); jumpT = now(); }, happy() { happyT = now(); jumpT = now(); }, stop() { cancelAnimationFrame(raf); } };
})();
