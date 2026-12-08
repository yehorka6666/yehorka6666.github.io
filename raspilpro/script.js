{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PHONE = '77057263986';

/* ===== состояние конфигуратора ===== */
const DECORS = [
  ['дуб сонома', 'sonoma', 0xd9c3a3], ['белый', 'white', 0xf1efea], ['графит', 'graphite', 0x3a3b3e], ['орех', 'walnut', 0x4a3324],
  ['дуб крафт', 'craft', 0xc59a5c], ['кашемир', 'cashmere', 0xd6cabb], ['бетон', 'concrete', 0xc9c9c6], ['венге', 'wenge', 0x1d1815]
];
const TYPES = {
  wardrobe: { n: 'шкаф', acc: 'шкаф', W: [400, 2400, 1200], H: [600, 2600, 2000], D: [300, 650, 450], sh: [0, 8, 3], lab: 'полки', fr: 'doors' },
  kupe:     { n: 'шкаф-купе', acc: 'шкаф-купе', W: [1000, 3000, 1800], H: [1800, 2700, 2400], D: [450, 700, 600], sh: [0, 8, 4], lab: 'полки', fr: 'slide' },
  rack:     { n: 'стеллаж', acc: 'стеллаж', W: [400, 2400, 900], H: [600, 2600, 1800], D: [250, 500, 350], sh: [1, 8, 4], lab: 'полки' },
  tumba:    { n: 'тумба', acc: 'тумбу', W: [600, 2400, 1400], H: [300, 900, 500], D: [300, 600, 400], sh: [0, 3, 1], lab: 'полки', fr: 'doors' },
  komod:    { n: 'комод', acc: 'комод', W: [500, 1600, 900], H: [500, 1300, 850], D: [350, 600, 450], sh: [2, 6, 4], lab: 'ящики', fr: 'drawers' },
  desk:     { n: 'стол', acc: 'стол', W: [800, 2000, 1400], H: [700, 800, 750], D: [500, 800, 650], sh: null, lab: '' },
  kitchen:  { n: 'кухонный модуль', acc: 'кухню', W: [300, 1200, 800], H: [720, 900, 820], D: [450, 600, 560], sh: [0, 2, 1], lab: 'полки', fr: 'doors' },
  hall:     { n: 'прихожая', acc: 'прихожую', W: [1000, 2400, 1600], H: [1900, 2400, 2100], D: [350, 500, 400], sh: [0, 6, 3], lab: 'полки', fr: 'fixed' },
  bed:      { n: 'кровать с ящиками', acc: 'кровать', W: [900, 2000, 1600], H: [800, 1200, 1000], D: [1900, 2100, 2000], sh: null, lab: '', fr: 'bed', dl: ['ширина', 'изголовье', 'длина'] }
};
const EDGES = [['в цвет', null], ['оранжевая', 0xff5a1f], ['чёрная', 0x151515], ['белая', 0xf1efea], ['жёлтая', 0xf2c14e]];
const st = { type: 'wardrobe', W: 1200, H: 2000, D: 450, shelves: 3, doors: 1, body: 0, door: 2, edge: 0 };
const TH = 16, PL = 80;                                    // плита и цоколь, мм
const hasFronts = () => { const f = TYPES[st.type].fr; return f === 'doors' ? !!st.doors : !!f; };
const hallCab = () => Math.max(400, Math.min(800, Math.round(st.W * .4 / 50) * 50));   // ширина шкафа в прихожей, мм
const kupeN = () => st.W <= 1800 ? 2 : 3;

function layout(W = st.W) {
  const sections = st.type === 'komod' ? 1 : Math.ceil(W / 1200);
  const perSec = W / sections > 550 ? 2 : 1;
  const secW = Math.round((W - 2 * TH - (sections - 1) * TH) / sections);
  return { sections, secW, k: sections * perSec };
}

/* ===== деталировка =====  строка: [название, шт, a, b, тип]; 'f' — фасад, 'x' — не ЛДСП */
let prevRows = '';
function spec() {
  const { W, H, D, shelves } = st, ty = TYPES[st.type], t = st.type, rows = [];
  const carcass = (Wc, top = 2) => {
    const L = layout(Wc);
    rows.push(['боковина', 2, H, D], [top === 2 ? 'крышка / дно' : 'дно', top, Wc - 2 * TH, D]);
    if (L.sections > 1) rows.push(['перегородка', L.sections - 1, H - PL - 2 * TH, D - 30]);
    if (ty.fr !== 'drawers' && shelves) rows.push(['полка', shelves * L.sections, L.secW, D - 30]);
    rows.push(['цоколь', 1, Wc - 2 * TH, PL]);
    return L;
  };
  if (t === 'desk') rows.push(['столешница', 1, W, D], ['боковина', 2, H - TH, D - 40], ['царга', 1, W - 72, 350]);
  else if (t === 'bed') rows.push(['изголовье', 1, W + 2 * TH, H, 'f'], ['царга боковая', 2, D, 350], ['изножье', 1, W + 2 * TH, 350], ['фасад ящика', 2, 220, Math.round(D / 2 - 60), 'f'], ['основание под матрас', 1, W, D, 'x']);
  else if (t === 'hall') {
    const cw = hallCab(), rw = W - cw - TH, L = carcass(cw, 1);
    rows[0][1] = 3; rows.push(['крышка', 1, W - 2 * TH, D], ['фасад', L.k, H - PL - 4, Math.round(cw / L.k - 3), 'f'],
      ['сиденье', 1, rw, D], ['полка открытой части', 2, rw, D - 30], ['панель с крючками', 1, H - 450 - TH, rw], ['задняя стенка, ДВП', 1, H - PL, cw - 4, 'x']);
  } else {
    const L = carcass(W);
    if (ty.fr === 'drawers') rows.push(['фасад ящика', shelves, Math.round((H - PL) / shelves - 4), W - 3, 'f']);
    else if (ty.fr === 'slide') rows.push(['дверь-купе', kupeN(), H - PL - 40, Math.round(W / kupeN() + 15), 'f']);
    else if (hasFronts()) rows.push(['фасад', L.k, H - PL - 4, Math.round(W / L.k - 3), 'f']);
    rows.push(['задняя стенка, ДВП', 1, H - PL, W - 4, 'x']);
    if (t === 'kitchen') rows.push(['столешница, 38 мм', 1, W + 20, D + 40, 'x']);
  }
  const area = rows.filter(r => r[4] !== 'x').reduce((a, r) => a + r[1] * r[2] * r[3], 0) / 1e6;
  const edge = rows.filter(r => r[4] !== 'x').reduce((a, r) => a + r[1] * (r[4] === 'f' ? 2 * (r[2] + r[3]) : Math.max(r[2], r[3])), 0);
  const key = r => r.slice(0, 4).join('|'), old = prevRows.split(';');
  $('#parts tbody').innerHTML = rows.map(r => `<tr class="${prevRows && !old.includes(key(r)) ? 'flash' : ''}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]} × ${r[3]}</td></tr>`).join('');
  prevRows = rows.map(key).join(';');
  const f = (n, d = 1) => n.toFixed(d).replace('.', ',');
  $('#tArea').textContent = '≈ ' + f(area) + ' м²';
  $('#tEdge').textContent = '≈ ' + f(edge / 1000, 0) + ' м';
  $('#tSheets').textContent = '≈ ' + Math.max(1, Math.ceil(area * 1.2 / 5.03));
  const lines = [`Размер: ${W} × ${H} × ${D} мм (${ty.dl ? ty.dl.join(' × ') : 'Ш×В×Г'})`];
  if (ty.sh) lines.push(`${ty.lab[0].toUpperCase() + ty.lab.slice(1)}: ${shelves}`);
  lines.push(`Корпус: ${DECORS[st.body][0]}`);
  if (t !== 'desk' && t !== 'rack') lines.push(hasFronts() ? `Фасады: ${DECORS[st.door][0]}` : 'Без фасадов');
  lines.push(`Кромка: ${EDGES[st.edge][0]}`, `ЛДСП ≈ ${f(area)} м², кромка ≈ ${f(edge / 1000, 0)} м`);
  const msg = `Здравствуйте! Собрал в конфигураторе РаспилПро: ${ty.n}\n` + lines.map(l => '• ' + l).join('\n') + '\nПодскажите цену и срок.';
  $('#sendWa').href = `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
}

/* ===== 3D ===== */
let rebuild = () => {}, retex = () => {};
const canvas = $('#cab3d');
if (window.THREE && canvas) {
  const T = THREE, box = canvas.parentElement;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  renderer.physicallyCorrectLights = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
  { // студийное окружение для отражений: мягкие «софтбоксы» на тёмном фоне
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#6b665f'); gr.addColorStop(.45, '#2b2927'); gr.addColorStop(1, '#0c0b0a');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#fff6e8'; g.fillRect(40, 30, 120, 70); g.fillRect(300, 20, 90, 90);
    g.fillStyle = '#ffd9b0'; g.fillRect(200, 70, 50, 40); g.fillStyle = '#cfd8e6'; g.fillRect(430, 50, 60, 60);
    const et = new T.CanvasTexture(c); et.mapping = T.EquirectangularReflectionMapping; et.encoding = T.sRGBEncoding;
    const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(et).texture; et.dispose(); pm.dispose();
  }
  scene.add(new T.HemisphereLight(0xfff4e4, 0x3a3026, .55));
  const fill = new T.DirectionalLight(0xdfe8ff, .35); fill.position.set(-4, 2.5, 3); scene.add(fill);
  const sun = new T.DirectionalLight(0xffecd4, 1.25); sun.position.set(3, 5, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: .5, far: 16 });
  scene.add(sun);
  const rim = new T.DirectionalLight(0xff7a3d, .45); rim.position.set(-3, 1.6, -2.5); scene.add(rim);
  const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .5 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const loader = new T.TextureLoader(), tex = {};
  DECORS.forEach(([, f]) => { tex[f] = loader.load(`assets/photo/dec-${f}.jpg`, t => { t.ok = true; retex(); }, undefined, () => {}); tex[f].encoding = T.sRGBEncoding; tex[f].anisotropy = renderer.capabilities.getMaxAnisotropy(); tex[f].wrapS = tex[f].wrapT = T.MirroredRepeatWrapping; });
  const bodyMat = new T.MeshStandardMaterial({ roughness: .5, envMapIntensity: .9 });
  const doorMat = new T.MeshStandardMaterial({ roughness: .42, envMapIntensity: 1 });
  const backMat = new T.MeshStandardMaterial({ roughness: .7, envMapIntensity: .5 });
  const bodyEdge = new T.LineBasicMaterial({ transparent: true }), doorEdge = new T.LineBasicMaterial({ transparent: true });
  const lum = h => (.299 * (h >> 16 & 255) + .587 * (h >> 8 & 255) + .114 * (h & 255)) / 255;
  const TS = 1.15;                                     // одна текстура = 1,15 м: рисунок в реальном масштабе
  function uvBox(geo, ou, ov) {                        // раскладка по граням, волокна вдоль длинной стороны
    const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i));
      let u, v; if (ax > .5) { u = z; v = y; } else if (ay > .5) { u = z; v = x; } else { u = x; v = y; }
      uv.setXY(i, u / TS + ou, v / TS + ov);
    }
    uv.needsUpdate = true;
  }
  const darkMat = new T.MeshStandardMaterial({ roughness: .8, color: 0x161514 });
  const steel = new T.MeshStandardMaterial({ color: 0xe6e2da, roughness: .22, metalness: 1, envMapIntensity: 1.4 });
  const topMat = new T.MeshStandardMaterial({ roughness: .55, envMapIntensity: .8, color: 0xbdbdb8 });
  const softMat = new T.MeshStandardMaterial({ roughness: .95, envMapIntensity: .2, color: 0xe4e0d8 });
  const edgeMat = new T.MeshStandardMaterial({ roughness: .5, envMapIntensity: .8 });
  const PLAIN = [darkMat, softMat];
  const faceMats = (sz, mat) => {                       // кромка: узкие торцы панели красим отдельным цветом
    if (!st.edge || (mat !== bodyMat && mat !== doorMat)) return mat;
    const thin = sz.indexOf(Math.min(...sz)), arr = Array(6).fill(edgeMat); arr[thin * 2] = arr[thin * 2 + 1] = mat; return arr;
  };
  const lineMat = new T.LineBasicMaterial({ color: 0xff5a1f });

  const grp = new T.Group(), dims = new T.Group(); scene.add(grp, dims);
  let parts = [], anchors = {}, size = { W: 1.2, H: 2, D: .45 };
  const V = (x, y, z) => new T.Vector3(x, y, z);

  function add(sz, pos, mat, dir, hinge, ou = 0, ov = null) {
    const geo = new T.BoxGeometry(...sz), m = new T.Mesh(geo, faceMats(sz, mat)); m.castShadow = m.receiveShadow = true;
    if (!PLAIN.includes(mat)) { uvBox(geo, ou || parts.length * .37, ov !== null ? ov : mat === doorMat ? .5 : parts.length * .21); m.add(new T.LineSegments(new T.EdgesGeometry(geo), mat === doorMat ? doorEdge : bodyEdge)); }
    let obj = m;
    if (hinge) {
      obj = new T.Group(); m.position.x = hinge * sz[0] / 2; obj.add(m);
      const h = new T.Mesh(new T.BoxGeometry(.014, Math.min(.32, sz[1] * .32), .026), steel);
      h.position.set(hinge * (sz[0] - .05), 0, sz[2] / 2 + .014); h.castShadow = true; obj.add(h);
    }
    obj.position.copy(pos); grp.add(obj);
    parts.push({ obj, home: pos.clone(), dir, hinge: hinge || 0 });
    return m;
  }

  rebuild = () => {
    grp.traverse(o => o.geometry && o.geometry.dispose()); grp.clear(); dims.clear(); parts = [];
    const W = st.W / 1000, H = st.H / 1000, D = st.D / 1000, t = TH / 1000, p = PL / 1000;
    const { sections, k } = layout(), iw = W - 2 * t, secW = (iw - (sections - 1) * t) / sections, ih = H - p - 2 * t;
    const s = .45 + .28 * Math.max(W, H);
    size = { W, H, D };
    const ty = TYPES[st.type], tp = st.type;
    const handle = (m, w, h, x, y, z) => { const hh = new T.Mesh(new T.BoxGeometry(w, h, .026), steel); hh.position.set(x, y, z); hh.castShadow = true; m.add(hh); };
    const carcass = (cx, Wc, top = true) => {
      const iwc = Wc - 2 * t;
      add([iwc, p, t], V(cx, p / 2, D / 2 - .035), darkMat, V(0, 0, .3 * s));
      add([t, H, D], V(cx - Wc / 2 + t / 2, H / 2, 0), bodyMat, V(-.55 * s, 0, 0));
      add([t, H, D], V(cx + Wc / 2 - t / 2, H / 2, 0), bodyMat, V(.55 * s, 0, 0));
      add([iwc, t, D], V(cx, p + t / 2, 0), bodyMat, V(0, 0, .55 * s));
      if (top) add([iwc, t, D], V(cx, H - t / 2, 0), bodyMat, V(0, .42 * s, 0));
      add([iwc, H - p - t, .008], V(cx, p + (H - p - t) / 2 + t / 2, -D / 2 + .012), backMat, V(0, 0, -.6 * s));
    };
    const inner = (cx, Wc, n, cutD = 0) => {                       // перегородки и полки
      const sec = Math.ceil(Wc / 1.2), iwc = Wc - 2 * t, sw = (iwc - (sec - 1) * t) / sec;
      for (let i = 1; i < sec; i++) add([t, ih, D - .03 - cutD], V(cx - iwc / 2 + i * (sw + t) - t / 2, p + t + ih / 2, .015 - cutD / 2), bodyMat, V(0, 0, .4 * s));
      for (let c = 0; c < sec; c++) for (let j = 0; j < n; j++)
        add([sw, t, D - .03 - cutD], V(cx - iwc / 2 + sw / 2 + c * (sw + t), p + t + (j + 1) * ih / (n + 1), .015 - cutD / 2), bodyMat, V(0, 0, (.75 + j * .1) * s));
    };
    const hinged = (cx, Wc) => {                         // распашные двери
      const sec = Math.ceil(Wc / 1.2), per = Wc / sec > .55 ? 2 : 1, kk = sec * per, dw = Wc / kk;
      for (let j = 0; j < kk; j++) {
        const hinge = per === 2 && j % 2 ? -1 : 1;
        add([dw - .003, H - p - .004, t], V(cx - Wc / 2 + (hinge === 1 ? j : j + 1) * dw, p + (H - p) / 2, D / 2 + t / 2), doorMat, V((j + .5 - kk / 2) * .22 * s, 0, .95 * s), hinge, (cx + (j + .5) * dw) / TS + 3.13);
      }
    };
    if (tp === 'desk') {
      add([W, t, D], V(0, H - t / 2, 0), bodyMat, V(0, .4 * s, 0));
      add([t, H - t, D - .04], V(-W / 2 + t / 2 + .02, (H - t) / 2, 0), bodyMat, V(-.5 * s, 0, 0));
      add([t, H - t, D - .04], V(W / 2 - t / 2 - .02, (H - t) / 2, 0), bodyMat, V(.5 * s, 0, 0));
      add([W - 2 * t - .04, .35, t], V(0, H - t - .175 - .03, -D / 2 + .09), bodyMat, V(0, 0, -.55 * s));
    } else if (tp === 'bed') {
      const L = D, bh = .35;
      add([W + 2 * t, H, t], V(0, H / 2, -L / 2 - t / 2), doorMat, V(0, 0, -.5 * s), 0, .13, .2);
      add([t, bh, L], V(-W / 2 - t / 2, bh / 2, 0), bodyMat, V(-.5 * s, 0, 0));
      add([t, .1, L], V(W / 2 + t / 2, bh - .05, 0), bodyMat, V(.35 * s, .1, 0));
      add([W + 2 * t, bh, t], V(0, bh / 2, L / 2 + t / 2), bodyMat, V(0, 0, .5 * s));
      add([W, .008, L], V(0, bh - .07, 0), backMat, V(0, .22 * s, 0));
      add([W - .02, .2, L - .04], V(0, bh + .04, 0), softMat, V(0, .6 * s, 0));
      for (const zz of [-L / 4, L / 4]) {
        const m = add([t, .22, L / 2 - .06], V(W / 2 + t / 2, .125, zz), doorMat, V(.75 * s, 0, 0), 0, .13, .4);
        const hh = new T.Mesh(new T.BoxGeometry(.026, .014, .22), steel); hh.position.x = t / 2 + .014; m.add(hh);
        const bx = new T.Mesh(new T.BoxGeometry(W * .45, .14, L / 2 - .12), backMat); bx.position.set(-t / 2 - W * .225, -.02, 0); m.add(bx);
        parts[parts.length - 1].drawerX = 1;
      }
    } else if (tp === 'hall') {
      const cw = hallCab() / 1000, cx = -W / 2 + cw / 2, rw = W - cw - t, rx = -W / 2 + cw + rw / 2;
      carcass(cx, cw, false); inner(cx, cw, st.shelves); hinged(cx, cw);
      add([W - 2 * t, t, D], V(0, H - t / 2, 0), bodyMat, V(0, .42 * s, 0));
      add([t, H, D], V(W / 2 - t / 2, H / 2, 0), bodyMat, V(.55 * s, 0, 0));
      const wall = add([rw, H - .45 - t, t], V(rx, .45 + (H - .45 - t) / 2, -D / 2 + t / 2 + .01), bodyMat, V(0, 0, -.6 * s));
      for (let i = 0; i < 4; i++) { const hk = new T.Mesh(new T.CylinderGeometry(.012, .012, .07, 12), steel); hk.rotation.x = Math.PI / 2; hk.position.set(-rw / 2 + (i + .5) * rw / 4, 1.62 - (.45 + (H - .45 - t) / 2), t / 2 + .035); hk.castShadow = true; wall.add(hk); }
      add([rw, t, D], V(rx, .45, 0), bodyMat, V(0, 0, .6 * s));
      add([rw, t, D - .03], V(rx, .2, .015), bodyMat, V(0, 0, .8 * s));
      add([rw, t, D - .03], V(rx, H - .32, .015), bodyMat, V(0, 0, .7 * s));
    } else {
      carcass(0, W);
      if (ty.fr === 'drawers') {
        const n = st.shelves, fh = (H - p) / n;
        for (let j = 0; j < n; j++) {
          const m = add([W - .003, fh - .004, t], V(0, p + fh * (j + .5), D / 2 + t / 2), doorMat, V(0, 0, (.7 + j * .12) * s), 0, .13, j * fh / TS);
          handle(m, Math.min(.3, W * .3), .014, 0, 0, t / 2 + .014);
          const bx = new T.Mesh(new T.BoxGeometry(iw - .03, fh * .55, D - .08), backMat); bx.position.set(0, -fh * .12, -t / 2 - (D - .08) / 2); bx.castShadow = true; m.add(bx);
          parts[parts.length - 1].drawer = (n - j) / n;
        }
      } else {
        inner(0, W, st.shelves, ty.fr === 'slide' ? .1 : 0);
        if (ty.fr === 'slide') {
          const kk = kupeN(), pw = W / kk;
          add([iw, .05, .07], V(0, H - t - .025, D / 2 - .04), darkMat, V(0, .3 * s, .3 * s));
          for (let j = 0; j < kk; j++) {
            const m = add([pw + .02, H - p - .06, t], V(-W / 2 + (j + .5) * pw, p + (H - p) / 2 - .02, D / 2 - .012 - (j % 2 ? 0 : t * 1.4)), doorMat, V((j + .5 - kk / 2) * .25 * s, 0, .95 * s), 0, (j + .5) * pw / TS + 3.13);
            for (const sx of [-1, 1]) handle(m, .018, H - p - .06, sx * (pw / 2 + .001), 0, .002);
            parts[parts.length - 1].slide = (j === 0 ? 1 : j === kk - 1 ? -1 : 0) * (pw - .08);
          }
        } else if (hasFronts()) hinged(0, W);
        if (tp === 'kitchen') add([W + .02, .038, D + .04], V(0, H + .019, .02), topMat, V(0, .5 * s, 0));
      }
    }
    // размерные линии
    const seg = pts => dims.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), lineMat));
    const o = .16, y = .004, tk = .04;
    seg([V(-W / 2, y, D / 2 + o), V(W / 2, y, D / 2 + o), V(-W / 2, y, D / 2 + o - tk), V(-W / 2, y, D / 2 + o + tk), V(W / 2, y, D / 2 + o - tk), V(W / 2, y, D / 2 + o + tk)]);
    seg([V(W / 2 + o, 0, D / 2), V(W / 2 + o, H, D / 2), V(W / 2 + o - tk, 0, D / 2), V(W / 2 + o + tk, 0, D / 2), V(W / 2 + o - tk, H, D / 2), V(W / 2 + o + tk, H, D / 2)]);
    seg([V(-W / 2 - o, y, -D / 2), V(-W / 2 - o, y, D / 2), V(-W / 2 - o - tk, y, -D / 2), V(-W / 2 - o + tk, y, -D / 2), V(-W / 2 - o - tk, y, D / 2), V(-W / 2 - o + tk, y, D / 2)]);
    anchors = { dimW: V(0, y, D / 2 + o), dimH: V(W / 2 + o, H / 2, D / 2), dimD: V(-W / 2 - o, y, 0) };
    $('#dimW').textContent = st.W; $('#dimH').textContent = st.H; $('#dimD').textContent = st.D;
    retex();
  };
  retex = () => {
    const FLAT = ['white', 'graphite', 'cashmere'];   // однотонные декоры — чистый цвет без текстуры, чтобы не было пятен
    const set = (m, d, mul) => { const t = tex[d[1]], use = t.ok && !FLAT.includes(d[1]); m.map = use ? t : null; m.color.set(use ? 0xffffff : d[2]); if (!use) m.color.convertSRGBToLinear(); m.roughness = use ? (m === doorMat ? .42 : .5) : .6; if (mul) m.color.multiplyScalar(mul); m.needsUpdate = true; };
    const b = DECORS[st.body], d = DECORS[st.door];
    set(bodyMat, b); set(doorMat, d); set(backMat, b, .82);
    if (st.edge) edgeMat.color.set(EDGES[st.edge][1]).convertSRGBToLinear();
    const ct = tex.concrete; topMat.map = ct.ok ? ct : null; topMat.color.set(ct.ok ? 0xffffff : 0xbdbdb8); topMat.needsUpdate = true;
    [[bodyEdge, b], [doorEdge, d]].forEach(([e, x]) => { const dark = lum(x[2]) < .45; e.color.set(dark ? 0xffffff : 0x000000); e.opacity = dark ? .28 : .32; });
  };

  /* анимация: сборка/разборка и двери */
  let e = reduce ? 0 : 1, eT = 0, a = 0, aT = 0, yaw = -.55, drag = null, dist = 8;
  const bE = $('#btnExplode'), bD = $('#btnDoors');
  bE.addEventListener('click', () => { eT = eT ? 0 : 1; bE.setAttribute('aria-pressed', !!eT); bE.textContent = eT ? 'собрать обратно' : 'разобрать на детали'; });
  const doorLabel = () => { const f = TYPES[st.type].fr, dr = f === 'drawers' || f === 'bed'; bD.hidden = !hasFronts(); bD.textContent = dr ? (aT ? 'задвинуть ящики' : 'выдвинуть ящики') : f === 'slide' ? (aT ? 'закрыть двери' : 'сдвинуть двери') : (aT ? 'закрыть двери' : 'открыть двери'); };
  bD.addEventListener('click', () => { aT = aT ? 0 : 1; bD.setAttribute('aria-pressed', !!aT); doorLabel(); });
  window.__doorLabel = () => { aT = 0; bD.setAttribute('aria-pressed', false); doorLabel(); };
  canvas.addEventListener('pointerdown', ev => { drag = { x: ev.clientX, yaw }; canvas.setPointerCapture(ev.pointerId); });
  canvas.addEventListener('pointermove', ev => { if (drag) yaw = drag.yaw + (ev.clientX - drag.x) * .008; });
  ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => drag = null));

  let cw = 1, ch = 1;
  const resize = () => { cw = box.clientWidth; ch = box.clientHeight; renderer.setSize(cw, ch, false); cam.aspect = cw / ch; if (cw > 1100) cam.setViewOffset(cw, ch, -70, 0, cw, ch); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
  resize(); new ResizeObserver(resize).observe(box);
  const io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const pv = new T.Vector3();
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const k = reduce ? 1 : 1 - Math.pow(.0015, dt);
    e += (eT - e) * (reduce ? 1 : Math.min(1, dt * 2.2)) ; if (Math.abs(eT - e) < .002) e = eT;
    a += (aT - a) * k;
    const ee = io(e);
    parts.forEach(p => {
      p.obj.position.copy(p.home).addScaledVector(p.dir, ee);
      if (p.hinge) p.obj.rotation.y = -p.hinge * 1.9 * Math.max(a, ee * .5);
      if (p.drawer) p.obj.position.z += a * .32 * p.drawer;
      if (p.drawerX) p.obj.position.x += a * .3;
      if (p.slide) p.obj.position.x += a * p.slide;
    });
    dims.visible = ee < .15;
    const wide = cw > 1100, pad = wide ? 720 : 0, tan = Math.tan(cam.fov * Math.PI / 360);
    const fitH = (size.H + .35) * (wide ? 1.45 : 1.55) / (2 * tan), fitW = (Math.hypot(size.W, size.D) + .5) * 1.12 / (2 * tan * Math.max(.3, (cw - pad) / ch));
    const want = Math.max(fitH, fitW, 2.6) * (1 + ee * .55);
    dist += (want - dist) * k;
    const yy = yaw + (drag || reduce ? 0 : Math.sin(now / 5200) * .22), el = .17, ty = size.H / 2 + dist * (wide ? .012 : .03);
    cam.position.set(Math.sin(yy) * dist * Math.cos(el), ty + Math.sin(el) * dist, Math.cos(yy) * dist * Math.cos(el));
    cam.lookAt(0, ty, 0);
    renderer.render(scene, cam);
    for (const id in anchors) {
      const elx = document.getElementById(id); pv.copy(anchors[id]).project(cam);
      elx.style.display = dims.visible && pv.z < 1 ? '' : 'none';
      elx.style.left = ((pv.x + 1) / 2 * cw + (cw > 1100 ? 70 : 0)).toFixed(1) + 'px'; elx.style.top = ((1 - pv.y) / 2 * ch).toFixed(1) + 'px';
    }
    requestAnimationFrame(frame);
  }
  rebuild(); requestAnimationFrame(frame);
  window.__cab = { set: (ne, na) => { e = eT = ne; a = aT = na; }, yaw: v => { yaw = v; }, dbg: () => ({ dist, yaw, cw, ch, e, p: cam.position.toArray(), size }) };
} else { $$('.dim, .scene-tools, .hint').forEach(x => x.style.display = 'none'); }

/* ===== управление ===== */
function sync(geom) {
  const ty = TYPES[st.type], dl = ty.dl || ['ширина', 'высота', 'глубина'];
  $('#oW').textContent = st.W; $('#oH').textContent = st.H; $('#oD').textContent = st.D; $('#oS').textContent = st.shelves;
  $('#lW').textContent = dl[0]; $('#lH').textContent = dl[1]; $('#lD').textContent = dl[2];
  $('#nBody').textContent = DECORS[st.body][0]; $('#nDoor').textContent = hasFronts() ? DECORS[st.door][0] : 'нет'; $('#nEdge').textContent = EDGES[st.edge][0];
  $$('#chBody .chip').forEach((c, i) => c.setAttribute('aria-checked', i === st.body));
  $$('#chDoor .chip').forEach((c, i) => c.setAttribute('aria-checked', i === st.door));
  $$('#chEdge .chip').forEach((c, i) => c.setAttribute('aria-checked', i === st.edge));
  $('#chDoor').style.opacity = hasFronts() ? 1 : .35;
  $('#rowShelves').hidden = !ty.sh; $('#rowDoors').hidden = ty.fr !== 'doors'; $('#labShelves').textContent = ty.lab;
  spec(); geom ? rebuild() : retex();
  if (window.__doorLabel && geom) window.__doorLabel();
}
function setType(t, over = {}) {
  const ty = TYPES[t]; st.type = t;
  [['pW', 'W'], ['pH', 'H'], ['pD', 'D']].forEach(([id, k]) => { const el = $('#' + id); el.min = ty[k][0]; el.max = ty[k][1]; el.value = st[k] = over[k] || ty[k][2]; });
  if (ty.sh) st.shelves = ty.sh[2];
  if (ty.fr === 'doors') { st.doors = 1; $$('#segDoors button').forEach(x => x.classList.toggle('on', x.dataset.v === '1')); }
  ['body', 'door', 'edge'].forEach(k => { if (k in over) st[k] = over[k]; });
  $$('#types button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  $('#tAcc').textContent = ty.acc;
  sync(true);
}
$('#types').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) setType(b.dataset.t); });
const PRESETS = [
  ['в прихожую', 'hall', { body: 5, door: 3, edge: 0 }], ['в спальню', 'kupe', { W: 1800, H: 2400, D: 600, body: 0, door: 1, edge: 0 }],
  ['под ТВ', 'tumba', { W: 1800, H: 450, D: 400, body: 7, door: 4, edge: 0 }], ['на кухню', 'kitchen', { W: 800, body: 1, door: 2, edge: 0 }],
  ['в офис', 'desk', { W: 1600, D: 700, body: 2, edge: 1 }], ['в детскую', 'bed', { W: 900, H: 900, body: 1, door: 0, edge: 4 }]
];
$('#presets').innerHTML = PRESETS.map((p, i) => `<button type="button" data-p="${i}">${p[0]}</button>`).join('');
$('#presets').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) { const p = PRESETS[+b.dataset.p]; setType(p[1], p[2]); } });
$('#chEdge').innerHTML = EDGES.map(([n, c], i) => `<button type="button" class="chip${c === null ? ' same' : ''}" role="radio" title="${n}" aria-label="кромка ${n}" data-i="${i}" style="${c === null ? '' : 'background:#' + c.toString(16).padStart(6, '0')}">${c === null ? '=' : ''}</button>`).join('');
$('#chEdge').addEventListener('click', ev => { const c = ev.target.closest('.chip'); if (c) { st.edge = +c.dataset.i; sync(true); } });
[['pW', 'W'], ['pH', 'H'], ['pD', 'D']].forEach(([id, k]) => $('#' + id).addEventListener('input', ev => { st[k] = +ev.target.value; sync(true); }));
$$('.params .step button').forEach(b => b.addEventListener('click', () => { const r = TYPES[st.type].sh; st.shelves = Math.max(r[0], Math.min(r[1], st.shelves + +b.dataset.d)); sync(true); }));
$('#segDoors').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; st.doors = +b.dataset.v; $$('#segDoors button').forEach(x => x.classList.toggle('on', x === b)); sync(true); });
const chipHtml = DECORS.map(([n, f], i) => `<button type="button" class="chip" role="radio" title="${n}" aria-label="${n}" data-i="${i}" style="background-image:url(assets/photo/dec-${f}.jpg)"></button>`).join('');
[['chBody', 'body'], ['chDoor', 'door']].forEach(([id, k]) => { const el = $('#' + id); el.innerHTML = chipHtml; el.addEventListener('click', ev => { const c = ev.target.closest('.chip'); if (c) { st[k] = +c.dataset.i; sync(false); } }); });
sync(false);

/* ===== отзывы: строка внизу + журнал ===== */
const REV = [
  ['26.10.2026', 'Denis Tsoy', 'Делают даже мелкую работу, быстро, не дорого.'],
  ['04.11.2026', 'Абдинур Абиш', 'Всё сделали аккуратно, профессионально и точно в срок.'],
  ['12.09.2026', 'Тимур', 'Всё очень качественно, точно и вовремя. Цех аккуратный и чистый. Оборудование современное.'],
  ['02.02.2026', 'Адилям Махатова', 'Всегда всё быстро и качественно. Очень приятно с вами работать.'],
  ['30.01.2026', 'Светлана Фроленко', 'Работают на новых станках, размер в размер пилят. Делают самостоятельно закуп, подбор ПВХ и доставку.']
];
let ri = 0;
const tk = $('#tkText'), tw = $('#tkWho');
const showRev = () => { tk.textContent = '«' + REV[ri][2] + '»'; tw.textContent = '— ' + REV[ri][1]; tk.style.opacity = 1; };
showRev();
if (!reduce) setInterval(() => { tk.style.opacity = 0; setTimeout(() => { ri = (ri + 1) % REV.length; showRev(); }, 350); }, 5200);

/* ===== выезжающие разделы ===== */
const drawer = $('#drawer'), scrim = $('#scrim'), TITLES = { services: ['003', 'что делаем'], shop: ['004', 'цех изнутри'], reviews: ['005', 'отзывы'], contacts: ['006', 'контакты'] };
let opener = null;
function open(name) {
  const was = !drawer.hidden;
  if (!was) opener = document.activeElement;
  $$('#dTabs button').forEach(t => t.classList.toggle('on', t.dataset.open === name));
  $('#dNum').textContent = TITLES[name][0] + ' — раздел'; $('#dTitle').textContent = TITLES[name][1];
  const body = $('#dBody'); body.replaceChildren($('#t-' + name).content.cloneNode(true)); body.scrollTop = 0;
  if (name === 'reviews') $('#logList', body).innerHTML = REV.map(r => `<li><div class="meta"><b>★★★★★</b><span>${r[0]}</span><span>${r[1]}</span></div><p>${r[2]}</p></li>`).join('');
  body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
  drawer.hidden = scrim.hidden = false; if (!was) $('#dTabs .on').focus();
}
function close() { if (drawer.hidden) return; drawer.hidden = scrim.hidden = true; opener && opener.focus && opener.focus(); }
$$('[data-open]').forEach(b => b.addEventListener('click', () => open(b.dataset.open)));
$('#dClose').addEventListener('click', close); scrim.addEventListener('click', close);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); });
$('#home').addEventListener('click', ev => { ev.preventDefault(); close(); scrollTo({ top: 0, behavior: 'smooth' }); });
}
