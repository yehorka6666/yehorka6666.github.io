// GroomFamily — demo
(() => {
  const WA = '77715143991';
  const wa = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  const fmt = (n) => n.toLocaleString('ru-RU').replace(/,/g, ' ');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  document.querySelectorAll('.js-wa').forEach(a => { a.href = wa(a.dataset.msg || 'Здравствуйте!'); });

  /* ---------- mobile menu ---------- */
  const burger = $('.nav__burger'), mnav = $('#mnav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mnav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  mnav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- tiny sound (WebAudio pop) ---------- */
  let actx = null;
  const pop = (freq = 520) => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 2.4, t + .08);
      g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .13);
    } catch (e) {}
  };

  /* ---------- logo boop ---------- */
  const paw = $('.logo__paw');
  $('.logo').addEventListener('click', () => { paw.classList.remove('boop'); void paw.offsetWidth; paw.classList.add('boop'); pop(380); });

  /* ---------- hero bubbles ---------- */
  const bubbles = $('.bubbles');
  if (bubbles && !reduce) {
    const words = ['буль!', 'чпок!', 'пш-ш', 'мур', 'гав!'];
    const spawn = () => {
      if (document.hidden || bubbles.childElementCount > 9) return;
      const b = document.createElement('span'); b.className = 'bubble';
      const size = 26 + Math.random() * 54;
      b.style.cssText = `width:${size}px;height:${size}px;left:${5 + Math.random() * 85}%;bottom:${Math.random() * 20}%;--d:${7 + Math.random() * 6}s;--dx:${(Math.random() * 80 - 40).toFixed(0)}px`;
      b.addEventListener('pointerdown', (e) => {
        const r = bubbles.getBoundingClientRect(), bx = b.getBoundingClientRect();
        const p = document.createElement('span'); p.className = 'pop';
        p.style.left = (bx.left - r.left + bx.width / 2) + 'px'; p.style.top = (bx.top - r.top + bx.height / 2) + 'px';
        p.innerHTML = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2, d = size * .7; return `<i style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px"></i>`; }).join('') + `<b>${words[Math.floor(Math.random() * words.length)]}</b>`;
        bubbles.appendChild(p); setTimeout(() => p.remove(), 800);
        b.remove(); pop(400 + Math.random() * 300);
      });
      b.addEventListener('animationend', () => b.remove());
      bubbles.appendChild(b);
    };
    for (let i = 0; i < 4; i++) setTimeout(spawn, i * 500);
    setInterval(spawn, 1300);
  }

  /* ---------- paw-print cursor trail (desktop) ---------- */
  const paws = $('.paws');
  if (paws && finePointer && !reduce) {
    const pawSvg = '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="40" rx="11" ry="9"/><circle cx="19" cy="27" r="5"/><circle cx="27" cy="19" r="5"/><circle cx="37" cy="19" r="5"/><circle cx="45" cy="27" r="5"/></svg>';
    let lx = 0, ly = 0, side = 1;
    addEventListener('pointermove', (e) => {
      const dx = e.clientX - lx, dy = e.clientY - ly;
      if (dx * dx + dy * dy < 70 * 70) return;
      if (e.target.closest && e.target.closest('.wash__stage, input, .ticket')) { lx = e.clientX; ly = e.clientY; return; }
      const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90; side *= -1;
      const ox = Math.cos((ang) * Math.PI / 180) * 8 * side, oy = Math.sin((ang) * Math.PI / 180) * 8 * side;
      const p = document.createElement('span'); p.className = 'paw'; p.innerHTML = pawSvg;
      p.style.left = (e.clientX + ox) + 'px'; p.style.top = (e.clientY + oy) + 'px';
      p.style.transform = `rotate(${ang}deg)`; p.style.setProperty('--r', `rotate(${ang}deg)`);
      paws.appendChild(p); setTimeout(() => p.remove(), 1100);
      lx = e.clientX; ly = e.clientY;
    }, { passive: true });
  }

  /* ---------- confetti ---------- */
  const confetti = (items = ['🐾', '✨', '🫧', '💜', '🐾']) => {
    if (reduce) return;
    for (let i = 0; i < 34; i++) {
      const c = document.createElement('span'); c.className = 'confetti';
      c.textContent = items[i % items.length];
      c.style.left = Math.random() * 100 + 'vw';
      c.style.setProperty('--dx', (Math.random() * 160 - 80).toFixed(0) + 'px');
      c.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      c.style.setProperty('--t', (1.8 + Math.random() * 1.6).toFixed(2) + 's');
      c.style.animationDelay = (Math.random() * .4).toFixed(2) + 's';
      document.body.appendChild(c); setTimeout(() => c.remove(), 4200);
    }
  };

  /* ---------- wash game: realistic foam ---------- */
  const stage = $('#washStage'), cv = $('#washCanvas');
  if (stage && cv) {
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const wet = document.createElement('canvas'), wctx = wet.getContext('2d');   // water sheen + drips layer
    wet.className = 'wash__wet'; stage.insertBefore(wet, cv.nextSibling);
    const bar = $('#washBar'), pct = $('#washPct'), msg = $('#washMsg'), hint = $('#washHint'), fx = $('#washFx');
    let W = 0, H = 0, dpr = 1, down = false, last = null, clean = false, strokes = 0, drips = [];
    const MSGS = [[0, 'чистоты — начинайте мыть'], [15, 'отлично, пена уходит'], [40, 'уже видно, кто там 👀'], [65, 'ещё чуть-чуть!'], [85, 'почти идеально']];
    // pre-rendered bubble sprites: soap film with thin-film iridescence, rim and specular highlights
    const sprite = (R, hue) => {
      const c = document.createElement('canvas'), s = Math.ceil(R * 2 + 4); c.width = c.height = s;
      const g = c.getContext('2d'), cx = s / 2, cy = s / 2;
      // body: almost transparent centre, milky towards the rim
      let gr = g.createRadialGradient(cx, cy, R * .2, cx, cy, R);
      gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(.7, 'rgba(252,253,255,.28)'); gr.addColorStop(.92, 'rgba(255,255,255,.78)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
      // iridescent film bands (rotated conic)
      if (R > 6) {
        g.save(); g.globalCompositeOperation = 'source-atop';
        const cg = g.createConicGradient ? g.createConicGradient(hue, cx, cy) : null;
        if (cg) {
          [[0, 'rgba(255,120,200,.20)'], [.18, 'rgba(120,200,255,.18)'], [.36, 'rgba(255,235,120,.16)'], [.54, 'rgba(140,255,200,.14)'], [.72, 'rgba(190,140,255,.20)'], [1, 'rgba(255,120,200,.20)']].forEach(([o, col]) => cg.addColorStop(o, col));
          g.fillStyle = cg; g.beginPath(); g.arc(cx, cy, R * .98, 0, Math.PI * 2); g.arc(cx, cy, R * .55, 0, Math.PI * 2, true); g.fill('evenodd');
        }
        g.restore();
      }
      // rim
      g.strokeStyle = 'rgba(176,186,204,.38)'; g.lineWidth = Math.max(.6, R * .04); g.beginPath(); g.arc(cx, cy, R * .96, 0, Math.PI * 2); g.stroke();
      // specular highlights (window reflection + small dot)
      g.fillStyle = 'rgba(255,255,255,.95)';
      g.beginPath(); g.ellipse(cx - R * .38, cy - R * .42, R * .22, R * .11, -.7, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx + R * .35, cy + R * .38, Math.max(.6, R * .06), 0, Math.PI * 2); g.fill();
      // soft bottom shadow inside
      gr = g.createRadialGradient(cx + R * .25, cy + R * .3, 0, cx + R * .25, cy + R * .3, R * .9);
      gr.addColorStop(0, 'rgba(110,120,140,.10)'); gr.addColorStop(1, 'rgba(110,120,140,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
      return c;
    };
    const SPRITES = [];
    for (const R of [3, 4.5, 6, 8, 11, 15, 20, 27, 36]) for (let k = 0; k < 3; k++) SPRITES.push({ R, c: sprite(R, Math.random() * Math.PI * 2) });
    const pickR = (max) => { const opts = SPRITES.filter(s => s.R <= max); return opts[Math.floor(Math.random() * opts.length)]; };
    const foam = () => {
      const r = stage.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
      W = Math.round(r.width); H = Math.round(r.height);
      for (const c of [cv, wet]) { c.width = W * dpr; c.height = H * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); wctx.setTransform(dpr, 0, 0, dpr, 0, 0); wctx.clearRect(0, 0, W, H); drips = [];
      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
      // 1) dense micro-foam base with soft shading (clumps of tiny cells)
      const base = ctx.createLinearGradient(0, 0, W * .4, H); base.addColorStop(0, '#ffffff'); base.addColorStop(1, '#eceef3');
      ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
      const clumps = Math.round(W * H / 1800);
      for (let i = 0; i < clumps; i++) { // soft grey valleys between clumps for depth
        const x = Math.random() * W, y = Math.random() * H, rr = 10 + Math.random() * 34;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(112,120,140,.2)'); g.addColorStop(1, 'rgba(112,120,140,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
      }
      const tiny = Math.round(W * H / 22);
      for (let i = 0; i < tiny; i++) { const s = pickR(4.5); ctx.drawImage(s.c, Math.random() * W - s.R, Math.random() * H - s.R); }
      // 2) mid bubbles in clusters
      for (let i = 0; i < Math.round(W * H / 900); i++) {
        const cx = Math.random() * W, cy = Math.random() * H, n = 4 + Math.random() * 10;
        for (let k = 0; k < n; k++) { const s = pickR(11); ctx.drawImage(s.c, cx + (Math.random() - .5) * 46 - s.R, cy + (Math.random() - .5) * 46 - s.R); }
      }
      // big soft volumes: lit bulges and shaded folds give the foam body
      for (let i = 0; i < Math.round(W * H / 26000); i++) {
        const x = Math.random() * W, y = Math.random() * H, rr = 40 + Math.random() * 90;
        let g = ctx.createRadialGradient(x - rr * .3, y - rr * .35, 0, x, y, rr);
        g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.6, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
        g = ctx.createRadialGradient(x + rr * .5, y + rr * .6, 0, x + rr * .5, y + rr * .6, rr * .7);
        g.addColorStop(0, 'rgba(110,118,138,.18)'); g.addColorStop(1, 'rgba(110,118,138,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + rr * .5, y + rr * .6, rr * .7, 0, Math.PI * 2); ctx.fill();
      }
      // 3) a few large iridescent bubbles on top
      for (let i = 0; i < Math.round(W * H / 9000); i++) { const s = SPRITES.filter(q => q.R >= 15)[Math.floor(Math.random() * 12)]; ctx.drawImage(s.c, Math.random() * W - s.R, Math.random() * H - s.R); }
      clean = false; stage.classList.remove('is-clean'); hint.classList.remove('is-off'); strokes = 0; update(0);
    };
    const update = (p) => {
      const v = Math.min(100, Math.round(p));
      bar.style.width = v + '%'; pct.textContent = v + '%';
      msg.textContent = (MSGS.filter(m => v >= m[0]).pop() || MSGS[0])[1];
    };
    const measure = () => {
      const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let clear = 0, tot = 0; const step = 4 * 12;
      for (let i = 3; i < img.length; i += step) { tot++; if (img[i] < 60) clear++; }
      return clear / tot * 100;
    };
    // irregular brush: several soft dabs with noise so edges look like rinsed suds, not a round eraser
    const brush = (x, y) => {
      ctx.globalCompositeOperation = 'destination-out';
      const R = Math.max(26, W * .07);
      for (let k = 0; k < 5; k++) {
        const ox = (Math.random() - .5) * R * .7, oy = (Math.random() - .5) * R * .7, rr = R * (.45 + Math.random() * .5);
        const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rr);
        g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.55, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + ox, y + oy, rr, 0, Math.PI * 2); ctx.fill();
      }
      // wet sheen on the coat where water passed
      const g2 = wctx.createRadialGradient(x, y, 0, x, y, R * 1.1);
      g2.addColorStop(0, 'rgba(255,255,255,.10)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
      wctx.fillStyle = g2; wctx.beginPath(); wctx.arc(x, y, R * 1.1, 0, Math.PI * 2); wctx.fill();
      if (Math.random() < .35 && drips.length < 40) drips.push({ x: x + (Math.random() - .5) * R, y: y + R * .3, v: .6 + Math.random() * 1.4, w: 2 + Math.random() * 3, life: 1 });
    };
    // water drips run down the coat
    const runDrips = () => {
      if (drips.length) {
        wctx.save();
        for (const d of drips) {
          d.y += d.v; d.v *= 1.015; d.life -= .006;
          const g = wctx.createLinearGradient(d.x, d.y - 18, d.x, d.y);
          g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(220,240,255,${(.55 * d.life).toFixed(3)})`);
          wctx.strokeStyle = g; wctx.lineWidth = d.w; wctx.lineCap = 'round';
          wctx.beginPath(); wctx.moveTo(d.x, d.y - 18); wctx.lineTo(d.x, d.y); wctx.stroke();
          wctx.fillStyle = `rgba(255,255,255,${(.8 * d.life).toFixed(3)})`; wctx.beginPath(); wctx.arc(d.x - d.w * .2, d.y - 1, d.w * .35, 0, Math.PI * 2); wctx.fill();
        }
        wctx.restore();
        drips = drips.filter(d => d.life > 0 && d.y < H + 20);
        // let the sheen slowly dry
        wctx.globalCompositeOperation = 'destination-out'; wctx.fillStyle = 'rgba(0,0,0,.02)'; wctx.fillRect(0, 0, W, H); wctx.globalCompositeOperation = 'source-over';
      }
      requestAnimationFrame(runDrips);
    };
    if (!reduce) requestAnimationFrame(runDrips);
    const spray = (x, y) => {
      if (reduce) return;
      for (let i = 0; i < 2; i++) {
        const d = document.createElement('span'); d.className = 'drop';
        d.style.left = (x + (Math.random() - .5) * 30) + 'px'; d.style.top = (y + (Math.random() - .5) * 20) + 'px';
        d.style.setProperty('--x', (Math.random() * 50 - 25).toFixed(0) + 'px'); d.style.setProperty('--y', (40 + Math.random() * 50).toFixed(0) + 'px');
        fx.appendChild(d); setTimeout(() => d.remove(), 650);
      }
    };
    const finish = () => {
      clean = true; update(100); stage.classList.add('is-clean'); hint.classList.add('is-off');
      msg.textContent = 'блестит! Так выглядят питомцы после нас';
      if (!reduce) for (let i = 0; i < 16; i++) {
        const s = document.createElement('span'); s.className = 'glint';
        s.style.left = (10 + Math.random() * 80) + '%'; s.style.top = (8 + Math.random() * 80) + '%'; s.style.animationDelay = (Math.random() * .8) + 's';
        s.style.setProperty('--s', (.6 + Math.random() * .9).toFixed(2));
        fx.appendChild(s); setTimeout(() => s.remove(), 2600);
      }
      pop(700); setTimeout(() => pop(900), 120);
    };
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', (e) => { if (clean) return; down = true; cv.setPointerCapture(e.pointerId); last = pos(e); brush(last.x, last.y); hint.classList.add('is-off'); stage.classList.add('is-washing'); });
    cv.addEventListener('pointermove', (e) => {
      const p = pos(e); stage.style.setProperty('--hx', p.x + 'px'); stage.style.setProperty('--hy', p.y + 'px');
      if (!down || clean) return;
      const dx = p.x - last.x, dy = p.y - last.y, dist = Math.hypot(dx, dy), steps = Math.max(1, Math.ceil(dist / 10));
      for (let i = 1; i <= steps; i++) brush(last.x + dx * i / steps, last.y + dy * i / steps);
      spray(p.x, p.y); last = p;
      if (++strokes % 6 === 0) { const v = measure(); update(v); if (v > 80) finish(); }
    });
    const up = () => { if (!down) return; down = false; stage.classList.remove('is-washing'); if (!clean) { const v = measure(); update(v); if (v > 80) finish(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    $('#washReset').addEventListener('click', foam);
    let rw = 0; new ResizeObserver(() => { const w = stage.clientWidth; if (Math.abs(w - rw) > 2) { rw = w; if (!clean) foam(); } }).observe(stage);
  }

  /* ---------- prices (demo — replace with the salon's real price list) ---------- */
  const PRICES = {
    dog: { full: { s: 12000, m: 18000, l: 26000 }, molt: { s: 9000, m: 13000, l: 18000 }, hyg: { s: 4000, m: 5000, l: 6000 } },
    cat: { full: 14000, molt: 12000, hyg: 5000 },
    rabbit: { full: 9000, molt: 8000, hyg: 4000 }
  };
  const TIME = {
    dog: { full: { s: '≈ 2 часа', m: '≈ 2,5–3 часа', l: '≈ 3–4 часа' }, molt: { s: '≈ 1,5 часа', m: '≈ 2 часа', l: '≈ 2,5–3 часа' }, hyg: '≈ 30–40 минут' },
    cat: { full: '≈ 1,5–2 часа', molt: '≈ 1,5 часа', hyg: '≈ 30 минут' },
    rabbit: { full: '≈ 1 час', molt: '≈ 1 час', hyg: '≈ 20–30 минут' }
  };
  const EXTRA = { mats: { name: 'Разбор колтунов', s: 3000, m: 4000, l: 5000 }, spa: { name: 'SPA-маска', s: 3000, m: 3000, l: 4000 }, teeth: { name: 'Чистка зубов', s: 4000, m: 4000, l: 4000 } };
  const PET = { dog: 'Собака', cat: 'Кошка', rabbit: 'Кролик' };
  const EMOJI = { dog: '🐶', cat: '🐱', rabbit: '🐰' };
  const SIZE = { s: 'мини', m: 'средняя', l: 'крупная' };
  const SVC = { full: 'Комплекс', molt: 'Экспресс-линька', hyg: 'Гигиена' };
  const quote = (pet, size, svc, extras) => {
    const sz = pet === 'dog' ? size : 's';
    const base = pet === 'dog' ? PRICES.dog[svc][size] : PRICES[pet][svc];
    const time = pet === 'dog' ? (typeof TIME.dog[svc] === 'string' ? TIME.dog[svc] : TIME.dog[svc][size]) : TIME[pet][svc];
    const ex = extras.map(k => ({ key: k, name: EXTRA[k].name, p: EXTRA[k][sz] }));
    return { base, time, ex, total: base + ex.reduce((s, e) => s + e.p, 0), label: `${PET[pet]}${pet === 'dog' ? ', ' + SIZE[size] : ''}` };
  };

  /* ---------- booking ---------- */
  const bf = $('#bookForm'), ticket = $('#ticket');
  const daysEl = $('#days'), slotsEl = $('#slots'), slotHint = $('#slotHint');
  const DOW = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const SLOTS = ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
  let pick = { day: null, time: null };
  // deterministic "busy" slots per date for the demo
  const busy = (d, s) => { const k = d.getDate() * 31 + d.getMonth() * 7 + s * 13; return (Math.sin(k) * 10000 % 1 + 1) % 1 < .3; };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i + (new Date().getHours() >= 18 ? 1 : 0)); return d; });
  daysEl.innerHTML = days.map((d, i) => `<button type="button" class="day" role="radio" aria-checked="false" data-i="${i}"><small>${i === 0 && d.getTime() === today.getTime() ? 'сег' : DOW[d.getDay()]}</small><b>${d.getDate()}</b><em>${MON[d.getMonth()].slice(0, 3)}</em></button>`).join('');
  const renderSlots = () => {
    if (!pick.day) { slotsEl.innerHTML = ''; return; }
    const d = pick.day, isToday = d.getTime() === today.getTime(), h = new Date().getHours();
    slotsEl.innerHTML = SLOTS.map((s, i) => {
      const off = busy(d, i) || (isToday && parseInt(s) <= h + 1);
      return `<button type="button" class="slot" role="radio" aria-checked="${pick.time === s}" ${off ? 'disabled aria-label="' + s + ', занято"' : ''} data-t="${s}">${s}</button>`;
    }).join('');
    slotHint.textContent = 'Зачёркнутое время уже занято'; slotHint.classList.remove('is-err');
  };
  daysEl.addEventListener('click', (e) => {
    const b = e.target.closest('.day'); if (!b) return;
    $$('.day', daysEl).forEach(x => x.setAttribute('aria-checked', String(x === b)));
    pick.day = days[+b.dataset.i]; pick.time = null; renderSlots(); syncTicket();
  });
  slotsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.slot'); if (!b || b.disabled) return;
    $$('.slot', slotsEl).forEach(x => x.setAttribute('aria-checked', String(x === b)));
    pick.time = b.dataset.t; syncTicket();
  });
  const dateLabel = (d) => `${DOW[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`;
  const bookVals = () => ({ pet: bf.bpet.value, size: bf.bsize.value, svc: bf.bsvc.value, extras: $$('input[name="bextra"]:checked', bf).map(i => i.value), branch: bf.branch.value });
  const emojiEl = $('#tEmoji');
  let lastPet = 'dog';
  const priceEl = $('#tPrice');
  let lastTotal = null;
  const syncTicket = () => {
    const v = bookVals(), q = quote(v.pet, v.size, v.svc, v.extras);
    bf.querySelector('.js-bsize').style.display = v.pet === 'dog' ? '' : 'none';
    // prices inside the options
    $$('[data-p]', bf).forEach(el => { el.textContent = 'от ' + fmt(quote(v.pet, v.size, el.dataset.p, []).base) + ' ₸'; });
    const sz = v.pet === 'dog' ? v.size : 's';
    $$('[data-x]', bf).forEach(el => { el.textContent = '+' + fmt(EXTRA[el.dataset.x][sz]); });
    if (v.pet !== lastPet) { emojiEl.classList.add('wiggle'); setTimeout(() => emojiEl.classList.remove('wiggle'), 350); lastPet = v.pet; }
    emojiEl.textContent = EMOJI[v.pet];
    const nick = bf.petName.value.trim();
    $('#tPet').textContent = (nick ? `«${nick}» · ` : '') + q.label;
    $('#tSvc').textContent = SVC[v.svc] + (q.ex.length ? ' + ' + q.ex.map(e => e.name.toLowerCase()).join(', ') : '');
    $('#tDate').textContent = pick.day ? dateLabel(pick.day) : 'не выбрана';
    $('#tTime2').textContent = pick.time || '—';
    $('#tBranch').textContent = v.branch;
    $('#tTime').textContent = q.time;
    if (q.total !== lastTotal) {
      priceEl.textContent = 'от ' + fmt(q.total);
      if (lastTotal !== null) { priceEl.classList.remove('bump'); void priceEl.offsetWidth; priceEl.classList.add('bump'); }
      lastTotal = q.total;
    }
    return { v, q };
  };
  bf.addEventListener('change', syncTicket);
  bf.addEventListener('input', syncTicket);

  // phone mask +7 XXX XXX XX XX
  const phone = bf.phone;
  phone.addEventListener('input', () => {
    let d = phone.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean);
    phone.value = '+7' + (p.length ? ' ' + p.join(' ') : '');
  });
  phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7 '; });

  const setErr = (input, text) => {
    const f = input.closest('.field'); f.classList.toggle('is-bad', !!text); f.querySelector('.err').textContent = text || '';
  };
  const code = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)]; return 'GF-' + s; };
  const gcal = (d, t, title, details) => {
    const [hh] = t.split(':').map(Number);
    const pad = (n) => String(n).padStart(2, '0');
    const ymd = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const dates = `${ymd}T${pad(hh)}0000/${ymd}T${pad(hh + 2)}0000`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dates}&ctz=Asia/Almaty&details=${encodeURIComponent(details)}&location=${encodeURIComponent('GroomFamily, мкр. Жетысу-2, 4а, Алматы')}`;
  };

  bf.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    const name = bf.name.value.trim(), ph = phone.value.replace(/\D/g, '');
    setErr(bf.name, name.length < 2 ? 'Как к вам обращаться?' : ''); if (name.length < 2) ok = false;
    setErr(phone, ph.length !== 11 ? 'Нужен номер целиком: +7 и 10 цифр' : ''); if (ph.length !== 11) ok = false;
    if (!pick.day || !pick.time) { slotHint.textContent = !pick.day ? 'Выберите дату и время' : 'Выберите время'; slotHint.classList.add('is-err'); ok = false; }
    if (!ok) { const bad = bf.querySelector('.is-bad input') || daysEl; bad.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); return; }
    const { v, q } = syncTicket(), c = code(), nick = bf.petName.value.trim(), note = bf.note.value.trim();
    $('#tCodeTxt').textContent = c;
    const lines = [
      '🐾 Новая запись — GroomFamily',
      `Код записи: ${c}`,
      '',
      `📍 Филиал: ${v.branch}`,
      `📅 ${dateLabel(pick.day)}, ${pick.time}`,
      `${EMOJI[v.pet]} Питомец: ${q.label}${nick ? ` — «${nick}»` : ''}`,
      `✂️ Услуга: ${SVC[v.svc]}${q.ex.length ? ' + ' + q.ex.map(e => e.name.toLowerCase()).join(', ') : ''}`,
      `💳 Ориентир: от ${fmt(q.total)} ₸ (${q.time})`,
      '',
      `👤 ${name}, ${phone.value}`,
      note ? `💬 ${note}` : '',
      '',
      'Подтвердите, пожалуйста, запись 🙏'
    ].filter((l, i, a) => !(l === '' && a[i - 1] === ''));
    $('#tWa').href = wa(lines.join('\n'));
    $('#tCal').href = gcal(pick.day, pick.time, `Груминг: ${nick || q.label} (GroomFamily)`, `Код записи ${c}. ${SVC[v.svc]}. Ориентир от ${fmt(q.total)} ₸.`);
    $('#tStatus').textContent = `Запись ${c} собрана. Отправьте её салону — администратор подтвердит время.`;
    ticket.classList.remove('is-done'); void ticket.offsetWidth; ticket.classList.add('is-done');
    if (innerWidth < 900) ticket.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    confetti(); pop(600); setTimeout(() => pop(820), 110);
  });
  $('#tAgain').addEventListener('click', () => {
    ticket.classList.remove('is-done'); $('#tCodeTxt').textContent = 'Черновик';
    $('#tStatus').textContent = 'Выбирайте слева — билет собирается сам';
    bf.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  const setRadio = (name, val) => { const i = bf.querySelector(`input[name="${name}"][value="${val}"]`); if (i && !i.disabled) i.checked = true; };

  /* ---------- quiz ---------- */
  const card = $('#quizCard'), steps = $$('.quiz__step', card), qbar = $('#quizBar');
  let ans = [];
  const go = (i) => { steps.forEach((s, k) => s.classList.toggle('is-active', k === i)); qbar.style.width = (i / 3 * 100) + '%'; };
  const RESULT = {
    molt: ['Экспресс-линька', 'molt', 'Уберём отмерший подшёрсток за один визит. Дома станет заметно меньше шерсти, а коже питомца — легче.'],
    mats: ['Комплекс с разбором колтунов', 'full', 'Аккуратно разберём колтуны, где можно — сохраним длину. Если шерсть сильно сбита, мастер предложит короткую стрижку, чтобы не мучить питомца.'],
    look: ['Комплексный груминг со стрижкой', 'full', 'Мытьё, сушка, вычёсывание и стрижка по породе или по вашему референсу. Пришлите фото — мастер скажет, что подойдёт.'],
    hyg: ['Гигиенический уход', 'hyg', 'Когти, уши, лапы и гигиеническая зона — быстро и без полного мытья. Удобно делать раз в 3–4 недели.']
  };
  card.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
    const step = +b.closest('.quiz__step').dataset.step; ans[step] = b.dataset.k;
    if (step < 2) return go(step + 1);
    let [t, svc, d] = RESULT[ans[0]];
    if (ans[1] === 'nerv' || ans[1] === 'first') d += ' Для пугливых и новичков — спокойный темп, перерывы и фото-отчёт вам в WhatsApp, чтобы вы не волновались.';
    if (ans[2] === 'm6' || ans[2] === 'never') d += ' Раз груминга давно не было, заложим чуть больше времени.';
    $('#quizTitle').textContent = t; $('#quizText').textContent = d;
    const qb = $('#quizBook'); qb.dataset.svc = svc; qb.dataset.mats = ans[0] === 'mats' ? '1' : '';
    go(3);
  }));
  $('#quizBook').addEventListener('click', (e) => {
    setRadio('bsvc', e.currentTarget.dataset.svc || 'full');
    const m = bf.querySelector('input[name="bextra"][value="mats"]'); if (m) m.checked = !!e.currentTarget.dataset.mats;
    syncTicket();
  });
  $('#quizAgain').addEventListener('click', () => { ans = []; go(0); });

  /* ---------- counters ---------- */
  const io = new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return; o.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = performance.now(), ms = 1400;
    const tick = (t) => { const k = Math.min(1, (t - t0) / ms), val = to * (1 - Math.pow(1 - k, 3));
      el.textContent = dec ? val.toFixed(dec) : Math.round(val); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-count]').forEach(c => io.observe(c));

  /* ---------- phone chat + light reveal ---------- */
  const phoneEl = $('.phone');
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { phoneEl.classList.add('is-in'); o.disconnect(); } }), { threshold: .35 }).observe(phoneEl);
  const rv = $$('.sec-head, .svc__card, .branch');
  rv.forEach(el => el.classList.add('rv'));
  const io2 = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); o.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  rv.forEach(el => io2.observe(el));

  /* ---------- mobile bottom bar ---------- */
  const mbar = $('.mbar'), hero = $('.hero'), book = $('#book');
  let heroVis = true, bookVis = false;
  const sync = () => mbar.classList.toggle('is-on', !heroVis && !bookVis);
  new IntersectionObserver(([e]) => { heroVis = e.isIntersecting; sync(); }).observe(hero);
  new IntersectionObserver(([e]) => { bookVis = e.isIntersecting; sync(); }).observe(book);

  /* ---------- WebGL background: soap-film shimmer ---------- */
  (() => {
    const cv = $('#bgGl'); if (!cv || reduce) return;
    const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    if (!gl) return;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
      void main(){
        vec2 uv=gl_FragCoord.xy/r.xy; vec2 p=uv*vec2(r.x/r.y,1.)*1.6;
        float tt=t*.035;
        vec2 q=vec2(fb(p+tt),fb(p+vec2(5.2,1.3)-tt));
        vec2 w=vec2(fb(p+3.*q+vec2(1.7,9.2)+tt*1.3),fb(p+3.*q+vec2(8.3,2.8)-tt));
        float f=fb(p+2.5*w+ (m-.5)*.6);
        vec3 cream=vec3(.965,.941,.910);
        vec3 lilac=vec3(.858,.776,.918);
        vec3 peach=vec3(.988,.835,.776);
        vec3 mint=vec3(.780,.906,.925);
        vec3 col=mix(cream,lilac,smoothstep(.25,.75,f));
        col=mix(col,peach,smoothstep(.45,.95,w.x)*.55);
        col=mix(col,mint,smoothstep(.55,1.,q.y)*.45);
        float film=sin(f*18.+tt*6.)*.5+.5;
        col+=vec3(.05,.01,.06)*film*smoothstep(.45,.9,f);
        col=mix(col,cream,.12);
        gl_FragColor=vec4(col,1.);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs); if (!v || !f) return;
    const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
    const scale = .35; let mx = .5, my = .5, tmx = .5, tmy = .5;
    let lw = 0, lh = 0;
    // mobile browsers fire resize while the address bar slides: only rebuild on a real size change, and redraw at once
    const size = (force) => {
      const w = innerWidth, h = Math.max(innerHeight, screen.height || 0);
      if (!force && w === lw && Math.abs(h - lh) < 160) return;
      lw = w; lh = h;
      cv.width = Math.max(2, Math.round(w * scale)); cv.height = Math.max(2, Math.round(h * scale)); gl.viewport(0, 0, cv.width, cv.height);
      last = 0; if (inited) frame(performance.now() + 100);
    };
    let last = 0, inited = false;
    size(true); addEventListener('resize', () => size(false));
    addEventListener('pointermove', (e) => { tmx = e.clientX / innerWidth; tmy = 1 - e.clientY / innerHeight; }, { passive: true });
    const t0 = performance.now();
    let raf = false;
    function frame(now) {
      if (!raf) { raf = true; requestAnimationFrame((t) => { raf = false; frame(t); }); }
      if (document.hidden || now - last < 33) return; last = now;
      mx += (tmx - mx) * .04; my += (tmy - my) * .04;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (now - t0) / 1000); gl.uniform2f(uM, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    inited = true; frame(performance.now());
    cv.classList.add('is-on'); document.body.classList.add('has-gl');
  })();

  /* ---------- 3D ring gallery ---------- */
  (() => {
    const wrap = $('#ringWrap'), ring = $('#ring'); if (!wrap) return;
    const figs = $$('figure', ring), N = figs.length, step = 360 / N;
    let a = 0, vel = reduce ? 0 : -0.12, drag = false, lx = 0, idle = 0;
    const paint = () => {
      ring.style.setProperty('--a', a + 'deg');
      figs.forEach((f, i) => {
        let d = ((i * step + a) % 360 + 360) % 360; if (d > 180) d -= 360;
        const k = Math.cos(d * Math.PI / 180);
        f.style.opacity = (0.35 + 0.65 * Math.max(0, k)).toFixed(2);
        f.style.filter = k < 0.2 ? 'saturate(.6) blur(1px)' : 'none';
        f.style.zIndex = Math.round(k * 100);
      });
    };
    const loop = () => {
      if (!drag) { a += vel; if (Math.abs(vel) > 0.12 || reduce) vel *= .95; else if (!reduce && performance.now() - idle > 1500) vel += ((vel < 0 ? -0.12 : 0.12) - vel) * .02; }
      paint(); requestAnimationFrame(loop);
    };
    wrap.addEventListener('pointerdown', (e) => { drag = true; lx = e.clientX; vel = 0; wrap.setPointerCapture(e.pointerId); });
    wrap.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; a += dx * .25; vel = dx * .25; });
    const end = () => { drag = false; idle = performance.now(); };
    wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
    wrap.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { vel = 3.5; idle = performance.now(); } if (e.key === 'ArrowRight') { vel = -3.5; idle = performance.now(); } });
    paint(); requestAnimationFrame(loop);
  })();

  /* ---------- review card stack ---------- */
  (() => {
    const st = $('#stack'); if (!st) return;
    if (matchMedia('(max-width: 700px)').matches) return; // phones get a swipe row instead
    let cards = $$('.rev__card:not(.rev__card--more)', st); const N = cards.length; let idx = 0; const nEl = $('#stackN');
    const layout = () => cards.forEach((c, i) => {
      c.style.zIndex = N - i;
      c.style.transform = `translate(${i * 14}px, ${i * 14}px) rotate(${i ? (i % 2 ? 2.5 : -2) : 0}deg) scale(${1 - i * .04})`;
      c.style.opacity = i > 2 ? 0 : 1;
      c.setAttribute('aria-hidden', String(i !== 0));
    });
    const next = (dir = 1) => {
      const top = cards[0]; top.classList.add('is-out');
      top.style.transform = `translate(${dir * 520}px, -40px) rotate(${dir * 24}deg)`;
      setTimeout(() => { top.classList.remove('is-out'); cards.push(cards.shift()); layout(); }, 420);
      idx = (idx + 1) % N; nEl.textContent = idx + 1; pop(500);
    };
    let sx = 0, dx = 0, on = false;
    st.addEventListener('pointerdown', (e) => { on = true; sx = e.clientX; dx = 0; cards[0].style.transition = 'none'; st.setPointerCapture(e.pointerId); });
    st.addEventListener('pointermove', (e) => { if (!on) return; dx = e.clientX - sx; cards[0].style.transform = `translate(${dx}px, ${-Math.abs(dx) * .05}px) rotate(${dx * .05}deg)`; });
    const end = () => { if (!on) return; on = false; cards[0].style.transition = ''; if (Math.abs(dx) > 90) next(Math.sign(dx)); else if (Math.abs(dx) < 6) next(1); else layout(); };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    $('#stackNext').addEventListener('click', () => next(1));
    layout();
  })();

  /* ---------- scroll film: 3 clips × 120 frames, smoothed and blended ---------- */
  (() => {
    const sec = $('#story'); if (!sec) return;
    const cv = $('#filmCv'), ctx = cv.getContext('2d', { alpha: false }), load = $('#filmLoad');
    const ALL = [{ dir: 'c1', focus: .38 }, { dir: 'c2', focus: .47 }, { dir: 'c3', focus: .44 }];
    const USE = (sec.dataset.clips || 'c1,c2,c3').split(',');
    const LIST = ALL.filter(c => USE.includes(c.dir));
    const CLIPS = LIST.length, N = 120; // 24 fps × 5 s per clip
    sec.style.height = (CLIPS * 140 + 40) + 'vh';
    $$('[data-clip]', sec).forEach(el => { if (!USE.includes(el.dataset.clip)) el.remove(); });
    $$('.film__rail li b', sec).forEach((b, i) => { b.textContent = '0' + (i + 1); });
    const chs = $$('.film__ch', sec), rail = $$('.film__rail li', sec), bars = $$('.film__rail li span i', sec);
    const frames = Array.from({ length: CLIPS }, () => new Array(N));
    const ready = Array.from({ length: CLIPS }, () => new Uint8Array(N));
    const src = (c, i) => `assets/frames/${LIST[c].dir}/f${String(i + 1).padStart(3, '0')}.jpg`;
    let loaded = 0, started = false;
    const startLoad = () => {
      if (started) return; started = true;
      // coarse-to-fine order: every 16th frame first, then fill the gaps
      const order = [], seen = new Set();
      for (const step of [16, 8, 4, 2, 1]) for (let c = 0; c < CLIPS; c++) for (let i = 0; i < N; i += step) { const k = c * N + i; if (!seen.has(k)) { seen.add(k); order.push([c, i]); } }
      let k = 0;
      const next = () => {
        if (k >= order.length) return; const [c, i] = order[k++];
        const im = new Image(); im.src = src(c, i); frames[c][i] = im;
        const done = () => { ready[c][i] = 1; loaded++; load.firstElementChild.style.width = (loaded / (CLIPS * N) * 100) + '%'; if (loaded > CLIPS * 8) load.classList.add('is-done'); dirty = true; next(); };
        (im.decode ? im.decode() : Promise.reject()).then(done, () => { im.onload = done; im.onerror = () => { loaded++; next(); }; if (im.complete) done(); });
      };
      for (let t = 0; t < 8; t++) next();
    };
    new IntersectionObserver(([e]) => { if (e.isIntersecting) startLoad(); }, { rootMargin: '200% 0px' }).observe(sec);

    // nearest decoded frame at or around index i
    const near = (c, i) => { for (let d = 0; d < N; d++) { if (i - d >= 0 && ready[c][i - d]) return i - d; if (i + d < N && ready[c][i + d]) return i + d; } return -1; };
    const draw = (c, i, alpha) => {
      const img = frames[c][i]; if (!img) return;
      const W = cv.width, H = cv.height, r = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const w = img.naturalWidth * r, h = img.naturalHeight * r;
      const x = Math.min(0, Math.max(W - w, W / 2 - LIST[c].focus * w));
      ctx.globalAlpha = alpha; ctx.drawImage(img, x, (H - h) / 2, w, h);
    };
    const size = () => { const d = Math.min(1.25, devicePixelRatio || 1); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); dirty = true; };
    const target = () => { const r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight; return Math.min(1, Math.max(0, -r.top / span)); };

    let cur = target(), dirty = true, lastIdx = -1, active = false, lastDrawn = '';
    const paint = (p) => {
      const x = p * CLIPS, c = Math.min(CLIPS - 1, Math.floor(x)), local = Math.min(1, x - c);
      const f = local * (N - 1), i0 = Math.floor(f), t = f - i0;
      const a = near(c, i0);
      if (a < 0) return;
      const b = ready[c][Math.min(N - 1, i0 + 1)] ? Math.min(N - 1, i0 + 1) : -1;
      // crossfade into the next clip over the last 6% of each chapter
      const fade = c < CLIPS - 1 ? Math.max(0, (local - .94) / .06) : 0;
      const nextFirst = fade > 0 ? near(c + 1, 0) : -1;
      const key = `${c}|${a}|${b}|${t.toFixed(2)}|${fade.toFixed(2)}|${cv.width}`;
      if (key !== lastDrawn || dirty) {
        lastDrawn = key; dirty = false;
        draw(c, a, 1);
        if (b > a && a === i0 && t > .02) draw(c, b, t);   // sub-frame blend = smoother than the source fps
        if (nextFirst >= 0) draw(c + 1, nextFirst, fade);
        ctx.globalAlpha = 1;
      }
      if (c !== lastIdx) {
        chs.forEach((el, k) => { el.classList.toggle('is-on', k === c); el.classList.toggle('is-past', k < c); });
        rail.forEach((el, k) => el.classList.toggle('is-on', k === c));
        lastIdx = c;
      }
      bars.forEach((bEl, k) => { bEl.style.width = (Math.min(1, Math.max(0, x - k)) * 100).toFixed(1) + '%'; });
    };
    // eased follow: the film glides toward the scroll position instead of jumping on fast flicks
    const loop = () => {
      if (!active) return;
      const tg = target(), diff = tg - cur;
      cur = Math.abs(diff) < .0004 ? tg : cur + diff * (reduce ? 1 : .16);
      paint(cur);
      requestAnimationFrame(loop);
    };
    new IntersectionObserver(([e]) => { const was = active; active = e.isIntersecting; if (active && !was) { cur = target(); dirty = true; requestAnimationFrame(loop); } }, { rootMargin: '20% 0px' }).observe(sec);
    addEventListener('resize', () => { size(); paint(cur); });
    size(); paint(cur);
  })();

  /* ---------- background bubbles parallax ---------- */
  (() => {
    const bs = $$('.bgb i'); if (!bs.length) return;
    const k = [.12, .3, .5, .08, .6, .2, .4];
    const base = bs.map(b => b.getBoundingClientRect().top);
    bs.forEach(b => { b.style.top = '0px'; b.style.bottom = 'auto'; });
    const place = () => {
      const H = innerHeight + 700, y = scrollY;
      bs.forEach((b, i) => { const v = (((base[i] + 350 - y * k[i]) % H) + H) % H - 350; b.style.setProperty('--py', v.toFixed(0) + 'px'); });
    };
    place();
    if (!reduce) addEventListener('scroll', place, { passive: true });
    addEventListener('resize', place);
  })();

  /* ---------- phone: live price bar while filling the booking form ---------- */
  (() => {
    const bar = $('#bbar'); if (!bar || !bf) return;
    const pEl = $('#bbarPrice'), sEl = $('#bbarSvc');
    let formVis = false, ticketVis = false, btnVis = false, prev = '';
    const upd = () => {
      const v = bookVals(), q = quote(v.pet, v.size, v.svc, v.extras);
      const txt = fmt(q.total);
      sEl.textContent = `${SVC[v.svc]} · ${q.label.toLowerCase()}${pick.day ? ' · ' + pick.day.getDate() + ' ' + MON[pick.day.getMonth()].slice(0, 3) + (pick.time ? ', ' + pick.time : '') : ''}`;
      pEl.textContent = 'от ' + txt;
      if (prev && prev !== txt) { bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump'); }
      prev = txt;
    };
    const show = () => {
      const on = formVis && !ticketVis && !btnVis && !ticket.classList.contains('is-done');
      bar.classList.toggle('is-on', on); bar.setAttribute('aria-hidden', String(!on));
      document.body.classList.toggle('bbar-on', on);
    };
    new IntersectionObserver(([e]) => { formVis = e.isIntersecting; show(); }, { threshold: 0.05 }).observe(bf);
    new IntersectionObserver(([e]) => { ticketVis = e.isIntersecting; show(); }, { threshold: 0.25 }).observe(ticket);
    new IntersectionObserver(([e]) => { btnVis = e.isIntersecting; show(); }, { threshold: 0.5 }).observe(bf.querySelector('button[type=submit]'));
    bf.addEventListener('change', upd); bf.addEventListener('click', () => setTimeout(upd, 0));
    $('#bbarGo').addEventListener('click', () => bf.requestSubmit ? bf.requestSubmit() : bf.dispatchEvent(new Event('submit', { cancelable: true })));
    upd();
  })();

  /* ---------- hero film: autoplay loop + fold into an arch on scroll ---------- */
  (() => {
    const sec = $('#hero'), frame = $('#heroFrame'), vid = $('#heroVideo'); if (!sec || !vid) return;
    const phone = matchMedia('(max-width: 700px)').matches;
    vid.src = phone ? 'assets/video/hero-v.mp4' : 'assets/video/hero-h.mp4';
    if (!reduce) { vid.autoplay = true; const tryPlay = () => vid.play().catch(() => {}); tryPlay(); vid.addEventListener('canplay', tryPlay, { once: true }); }
    const text = $('.hero__text', sec), chips = $('.hero__chips', sec), rating = $('.hero__rating', sec);
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const fold = () => {
      if (innerWidth <= 900) { frame.removeAttribute('style'); sec.style.removeProperty('--p'); return; }
      const W = innerWidth, H = innerHeight, span = sec.offsetHeight - H;
      const raw = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / span)), p = ease(raw);
      const pad = Math.max(48, (W - 1240) / 2 + 48);
      const x0 = W * .57, x1 = W - pad, y0 = 108, y1 = H - 56;
      const st = frame.style;
      st.setProperty('--ct', (y0 * p).toFixed(1) + 'px');
      st.setProperty('--cb', ((H - y1) * p).toFixed(1) + 'px');
      st.setProperty('--cl', (x0 * p).toFixed(1) + 'px');
      st.setProperty('--cr', ((W - x1) * p).toFixed(1) + 'px');
      st.setProperty('--rt', (((x1 - x0) / 2) * p).toFixed(1) + 'px');
      st.setProperty('--rb', (28 * p).toFixed(1) + 'px');
      st.setProperty('--vs', (1.14 - .12 * p).toFixed(3));
      st.setProperty('--vx', (6 * (1 - p)).toFixed(2) + 'vw');
      st.setProperty('--veil', Math.max(0, 1 - p * 1.6).toFixed(3));
      sec.style.setProperty('--p', raw.toFixed(3));
      rating.style.setProperty('--ro', Math.max(0, 1 - raw * 2.2).toFixed(3));
      text.style.setProperty('--ty', (-30 * p).toFixed(1) + 'px'); chips.style.setProperty('--ty', (-30 * p).toFixed(1) + 'px');
    };
    let tk = false;
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { fold(); tk = false; }); } }, { passive: true });
    addEventListener('resize', fold); fold();
    // magnetic main button
    const mb = $('.btn--magnet', sec);
    if (mb && finePointer && !reduce) {
      mb.addEventListener('pointermove', (e) => { const r = mb.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); mb.style.transform = `translate(${dx * .18}px, ${dy * .3}px)`; mb.firstElementChild.style.transform = `translate(${dx * .08}px, ${dy * .12}px)`; });
      mb.addEventListener('pointerleave', () => { mb.style.transform = ''; mb.firstElementChild.style.transform = ''; });
    }
  })();

  syncTicket();
})();

/* phone: the scroll cue skips the film, which phones don't show */
(() => {
  const s = document.querySelector('.hero__scroll');
  if (s && matchMedia('(max-width: 700px)').matches) s.setAttribute('href', '#why');
})();
