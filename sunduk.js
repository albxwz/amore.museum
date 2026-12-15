/*
 * sunduk.js — ашық, ішінен алтын сәулелер мен ұшқындар шығып тұрған ағаш қазына сандығы (Three.js r128)
 * Бастапқы дереккөз: "Ашық 3D сандық" демо беті (index (8).html) — осында витрина/ойық
 * экспонаты ретінде бейімделген: қақпақ әрқашан ашық тұрады, интерактивті UI/камера
 * басқаруы (OrbitControls, батырмалар) жоқ.
 *
 * Қолдану:
 *   const ch = createChest(THREE, {anisotropy:8, scale:0.45});
 *   scene.add(ch.group); ch.group.position.set(x,0,z); ch.group.rotation.y = Math.PI;
 *   // анимация циклында: ch.update(t, dt);
 *   // соқтығысу: ch.colliders (топтың scale/rotation-ға дейінгі жергілікті координатасында)
 */
(function (global) {
  'use strict';

  function createChest(THREE, opts) {
    opts = opts || {};
    const maxAniso = opts.anisotropy || 8;
    const colliders = [];
    const root = new THREE.Group();
    root.name = 'Sunduk';

    function woodTex(seed) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 128;
      const g = c.getContext('2d');
      let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      g.fillStyle = '#8a4d2b'; g.fillRect(0, 0, 512, 128);
      for (let i = 0; i < 70; i++) {
        const y = r() * 128, a = 0.05 + r() * 0.18;
        g.strokeStyle = r() > 0.5 ? `rgba(60,28,12,${a})` : `rgba(190,120,70,${a})`;
        g.lineWidth = 0.5 + r() * 2.5; g.beginPath(); g.moveTo(0, y);
        for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 3 + (r() - 0.5) * 2);
        g.stroke();
      }
      for (let k = 0; k < 2; k++) {
        const x = r() * 512, y = r() * 128;
        const gr = g.createRadialGradient(x, y, 1, x, y, 14);
        gr.addColorStop(0, 'rgba(50,22,8,.6)'); gr.addColorStop(1, 'rgba(50,22,8,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 22, 7, 0, 0, 2 * Math.PI); g.fill();
      }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = maxAniso;
      return t;
    }
    const woods = [1, 2, 3, 4, 5].map(i => new THREE.MeshStandardMaterial({ map: woodTex(i * 1234), roughness: 0.75, metalness: 0 }));
    const gold = new THREE.MeshStandardMaterial({ color: 0xf0c060, metalness: 1, roughness: 0.28, emissive: 0x3a2600, emissiveIntensity: 0.25 });
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x4a2814, roughness: 0.9 });

    const box = (w, h, d, m, x, y, z, parent) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
      (parent || root).add(o); return o;
    };
    const rivetGeo = new THREE.SphereGeometry(0.03, 12, 8);
    const rivet = (x, y, z, p) => { const o = new THREE.Mesh(rivetGeo, gold); o.position.set(x, y, z); p.add(o); };

    const W = 2.4, D = 1.5, H = 1.15, t = 0.1, B = 0.13;
    const chest = new THREE.Group(); root.add(chest);

    const rows = 3, ph = H / rows;
    for (let i = 0; i < rows; i++) {
      const y = ph * i + ph / 2, m = woods[i % 5], h = ph - 0.012;
      box(W - 0.02, h, t, m, 0, y, D / 2 - t / 2, chest);
      box(W - 0.02, h, t, m, 0, y, -D / 2 + t / 2, chest);
      const s1 = box(D - 2 * t, h, t, woods[(i + 2) % 5], -W / 2 + t / 2, y, 0, chest); s1.rotation.y = Math.PI / 2;
      const s2 = box(D - 2 * t, h, t, woods[(i + 3) % 5], W / 2 - t / 2, y, 0, chest); s2.rotation.y = Math.PI / 2;
    }
    box(W - 0.02, 0.08, D - 0.02, darkWood, 0, 0.04, 0, chest);

    const gb = (w, h, d, x, y, z) => box(w, h, d, gold, x, y, z, chest);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => gb(B, H + 0.02, B, sx * (W / 2 - B / 2 + 0.015), H / 2, sz * (D / 2 - B / 2 + 0.015)));
    [0.05, H - 0.04].forEach(y => { gb(W + 0.03, B * 0.8, 0.03, 0, y, D / 2 + 0.01); gb(W + 0.03, B * 0.8, 0.03, 0, y, -D / 2 - 0.01); gb(0.03, B * 0.8, D + 0.03, W / 2 + 0.01, y, 0); gb(0.03, B * 0.8, D + 0.03, -W / 2 - 0.01, y, 0); });
    gb(B * 0.9, H, 0.03, 0, H / 2, D / 2 + 0.012); gb(B * 0.9, H, 0.03, 0, H / 2, -D / 2 - 0.012);
    gb(0.03, H, B * 0.9, W / 2 + 0.012, H / 2, 0); gb(0.03, H, B * 0.9, -W / 2 - 0.012, H / 2, 0);
    for (let x = -W / 2 + 0.12; x <= W / 2 - 0.1; x += 0.2) { [0.05, H - 0.04].forEach(y => { rivet(x, y, D / 2 + 0.03, chest); rivet(x, y, -D / 2 - 0.03, chest); }); }
    for (let z = -D / 2 + 0.12; z <= D / 2 - 0.1; z += 0.2) { [0.05, H - 0.04].forEach(y => { rivet(W / 2 + 0.03, y, z, chest); rivet(-W / 2 - 0.03, y, z, chest); }); }
    for (let y = 0.2; y < H - 0.1; y += 0.2) { rivet(0, y, D / 2 + 0.035, chest); rivet(W / 2 - 0.07, y, D / 2 + 0.035, chest); rivet(-W / 2 + 0.07, y, D / 2 + 0.035, chest); }
    box(0.08, 0.14, 0.02, new THREE.MeshStandardMaterial({ color: 0x2a1a08, metalness: 0.6, roughness: 0.5 }), 0, H - 0.2, D / 2 + 0.03, chest);

    // --- ішіндегі жарқыраған қазына (қақпақ әрқашан ашық болғандықтан open=1 тұрақты) ---
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xc9a468 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W - 2 * t, D - 2 * t), glowMat); floor.rotation.x = -Math.PI / 2; floor.position.y = H * 0.62; chest.add(floor);
    const coinMat = new THREE.MeshStandardMaterial({ color: 0xffd463, metalness: 1, roughness: 0.22, emissive: 0xffb020, emissiveIntensity: 0.34 });
    const N = opts.coinCount || 180, coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 0.016, 20), coinMat, N);
    const dm = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const x = (Math.random() - 0.5) * (W - 2 * t - 0.15), z = (Math.random() - 0.5) * (D - 2 * t - 0.15);
      const mound = Math.max(0, 1 - (x * x) / 1.2 - (z * z) / 0.45);
      dm.position.set(x, H * 0.63 + mound * 0.32 * Math.random() + 0.01, z);
      dm.rotation.set((Math.random() - 0.5) * 1.2, Math.random() * 6, (Math.random() - 0.5) * 1.2);
      dm.updateMatrix(); coins.setMatrixAt(i, dm.matrix);
    }
    chest.add(coins);
    const inner = new THREE.PointLight(0xffc860, 0.7, 5, 1.6); inner.position.set(0, H * 0.95, 0); chest.add(inner);
    const up = new THREE.PointLight(0xffd88a, 0.3, 6, 2); up.position.set(0, H + 0.9, -0.2); chest.add(up);

    function rayTex() {
      const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
      const v = g.createLinearGradient(0, 256, 0, 0); v.addColorStop(0, 'rgba(255,225,140,.9)'); v.addColorStop(1, 'rgba(255,225,140,0)');
      g.fillStyle = v; g.fillRect(0, 0, 64, 256);
      g.globalCompositeOperation = 'destination-in';
      const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.5, '#000'); h.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = h; g.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c);
    }
    const rays = new THREE.Group(); rays.position.set(0, H * 0.65, 0); chest.add(rays);
    const rt = rayTex();
    for (let i = 0; i < 14; i++) {
      const m = new THREE.MeshBasicMaterial({ map: rt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.22 + Math.random() * 0.2 });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.35 + Math.random() * 0.5, 1.6 + Math.random() * 1.2), m);
      p.geometry.translate(0, p.geometry.parameters.height / 2, 0);
      p.position.set((Math.random() - 0.5) * 1.7, 0, (Math.random() - 0.5) * 0.8);
      p.rotation.y = Math.random() * Math.PI; p.rotation.z = (Math.random() - 0.5) * 0.7; p.userData.ph = Math.random() * 6;
      rays.add(p);
    }
    const SP = opts.sparkCount || 60, sg = new THREE.BufferGeometry(), sp = new Float32Array(SP * 3), sv = [];
    for (let i = 0; i < SP; i++) { sp[i * 3] = (Math.random() - 0.5) * 2; sp[i * 3 + 1] = H * 0.7 + Math.random() * 2; sp[i * 3 + 2] = (Math.random() - 0.5) * 1.1; sv.push(0.15 + Math.random() * 0.35); }
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const dot = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
      const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0, '#fff8d8'); r.addColorStop(0.3, 'rgba(255,210,110,.8)'); r.addColorStop(1, 'rgba(255,200,90,0)');
      g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
    })();
    const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.052, map: dot, opacity: 0.75, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    chest.add(sparks);

    // --- қақпақ: әрқашан ашық (витрина экспонаты — интерактивті ашу/жабу жоқ) ---
    const pivot = new THREE.Group(); pivot.position.set(0, H, -D / 2); chest.add(pivot);
    const lid = new THREE.Group(); pivot.add(lid);
    const LH = 0.38;
    box(W - 0.02, LH, t, woods[1], 0, LH / 2, D - t / 2, lid);
    box(W - 0.02, LH, t, woods[3], 0, LH / 2, t / 2, lid);
    box(t, LH, D - 2 * t, woods[2], -W / 2 + t / 2, LH / 2, D / 2, lid);
    box(t, LH, D - 2 * t, woods[4], W / 2 - t / 2, LH / 2, D / 2, lid);
    for (let i = 0; i < 3; i++) { box(W - 0.02, t, D / 3 - 0.012, woods[i], 0, LH - t / 2, D / 6 + i * D / 3, lid); }
    const innerFace = new THREE.Mesh(new THREE.PlaneGeometry(W - 2 * t, D - 2 * t), new THREE.MeshStandardMaterial({ map: woods[0].map, color: 0xffd9a0, roughness: 0.8, emissive: 0x3a2208, emissiveIntensity: 0.6 }));
    innerFace.rotation.x = Math.PI / 2; innerFace.position.set(0, LH - t - 0.002, D / 2); lid.add(innerFace);
    const lg = (w, h, d, x, y, z) => box(w, h, d, gold, x, y, z, lid);
    lg(W + 0.03, 0.03, B * 0.8, 0, LH + 0.01, 0.06); lg(W + 0.03, 0.03, B * 0.8, 0, LH + 0.01, D - 0.06);
    lg(0.03, 0.03, D + 0.03, 0, LH + 0.01, D / 2).scale.set(B * 0.9 / 0.03, 1, 1);
    lg(B * 0.9, 0.03, D + 0.03, W / 2 - 0.07, LH + 0.01, D / 2); lg(B * 0.9, 0.03, D + 0.03, -W / 2 + 0.07, LH + 0.01, D / 2);
    lg(W + 0.03, B * 0.8, 0.03, 0, 0.05, D + 0.01); lg(W + 0.03, B * 0.8, 0.03, 0, LH - 0.05, D + 0.01);
    [[-1], [1]].forEach(([s]) => { lg(0.03, B * 0.8, D + 0.03, s * (W / 2 + 0.012), 0.05, D / 2); lg(0.03, B * 0.8, D + 0.03, s * (W / 2 + 0.012), LH - 0.05, D / 2); lg(0.03, LH, B * 0.9, s * (W / 2 + 0.012), LH / 2, D / 2); });
    [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([sx, sz]) => lg(B, LH + 0.02, B, sx * (W / 2 - B / 2 + 0.015), LH / 2, sz ? D - B / 2 + 0.015 : B / 2 - 0.015));
    for (let x = -W / 2 + 0.12; x <= W / 2 - 0.1; x += 0.2) { rivet(x, 0.05, D + 0.03, lid); rivet(x, LH - 0.05, D + 0.03, lid); rivet(x, LH + 0.03, 0.06, lid); rivet(x, LH + 0.03, D - 0.06, lid); }
    const haspShape = new THREE.Shape();
    haspShape.moveTo(-0.09, 0); haspShape.lineTo(0.09, 0); haspShape.lineTo(0.09, -0.2); haspShape.lineTo(0, -0.3); haspShape.lineTo(-0.09, -0.2); haspShape.lineTo(-0.09, 0);
    const hole = new THREE.Path();
    hole.moveTo(-0.025, -0.07); hole.lineTo(0.025, -0.07); hole.lineTo(0.025, -0.17); hole.lineTo(-0.025, -0.17); hole.lineTo(-0.025, -0.07);
    haspShape.holes.push(hole);
    const hasp = new THREE.Mesh(new THREE.ExtrudeGeometry(haspShape, { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), gold);
    hasp.position.set(0, 0.12, D + 0.02); hasp.castShadow = true; lid.add(hasp);

    const OPEN = -1.9;
    pivot.rotation.x = OPEN; // қақпақ тұрақты ашық

    colliders.push({ minX: -W / 2 - 0.03, maxX: W / 2 + 0.03, minZ: -D / 2 - 0.03, maxZ: D / 2 + 0.03 });

    if (opts.scale) root.scale.setScalar(opts.scale);

    function update(t, dt) {
      const flick = 1 + Math.sin(t * 3.1) * 0.06 + Math.sin(t * 7.3) * 0.03;
      inner.intensity = 0.7 * flick; up.intensity = 0.3 * flick;
      rays.children.forEach(r => { r.material.opacity = 0.10 + 0.08 * Math.sin(t * 1.3 + r.userData.ph); });
      const p = sg.attributes.position.array;
      for (let i = 0; i < SP; i++) { p[i * 3 + 1] += sv[i] * dt; if (p[i * 3 + 1] > H + 2.4) p[i * 3 + 1] = H * 0.7; }
      sg.attributes.position.needsUpdate = true;
    }

    return { group: root, colliders, update };
  }

  global.createChest = createChest;
})(typeof window !== 'undefined' ? window : globalThis);
