/* Music Intermediate I · Fall semester add-on kit. Load AFTER kit.js.
   Part 1: music helpers (staff, rhythm strip, order builder, rhythm builder, tap pad).
   Part 2: 3D scenes. room3d = a room you stand inside and turn around in. walk3d = a path you walk forward along. */

/* ================= Part 1: music helpers ================= */
const FR = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880 };
const POS = { C4: -2, D4: -1, E4: 0, F4: 1, G4: 2, A4: 3, B4: 4, C5: 5, D5: 6, E5: 7, F5: 8, G5: 9, A5: 10 };
const NM = n => n[0];
const Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
/* tone(): a piano-like note at an exact pitch. tone(FR.C4, seconds, volume) */
function tone(f, d = .5, v = .22) { pianoNote(f, d, v); }
/* drum(): a low drum thump */
function drum(f = 150) { const c = ac(), t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(55, t + .15); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .25); }
/* playNotes(['C4','E4','G4'], {gap:.5, dur:.45, step:i=>..., done:()=>...}) plays note names in order */
function playNotes(names, o = {}) { const gap = (o.gap || .5) * 1000; names.forEach((n, i) => setTimeout(() => { if (n && FR[n]) tone(FR[n], o.dur || .45); o.step && o.step(i); }, i * gap)); setTimeout(() => { o.step && o.step(-1); o.done && o.done(); }, names.length * gap); }
/* playChord(['C4','E4','G4'], seconds) plays notes together */
function playChord(names, d = 1.4) { names.forEach(n => FR[n] && tone(FR[n], d, .16)); }

/* staffSVG(['E4','G4'], {names:true, hide:true, hits:true, hl:index, ghost:true, clef:false, label:'..'}) returns an <svg> string.
   Notes from C4 (middle C, on a ledger line) up to A5 (on a ledger line). */
function staffSVG(notes, o = {}) {
  const n = notes.length, sp = o.sp || 58, w = o.w || Math.max(320, 100 + n * sp);
  let s = `<svg class="stf" viewBox="0 0 ${w} 156" role="img" aria-label="${o.label || 'Notes on a treble clef staff'}" style="width:100%;max-width:${w}px;height:auto;background:#fff;border:2px solid var(--line);border-radius:16px">`;
  for (let k = 0; k < 5; k++) s += `<line x1="12" x2="${w - 12}" y1="${104 - 16 * k}" y2="${104 - 16 * k}" stroke="#14284b" stroke-width="2"/>`;
  if (o.clef !== false) s += `<text x="16" y="122" font-size="92" fill="#14284b" font-family="Segoe UI Symbol,Noto Music,serif">\u{1D11E}</text>`;
  notes.forEach((nt, i) => {
    const p = POS[nt], cx = 96 + i * sp, cy = 104 - 8 * p;
    const col = (o.hl === i) ? '#2e8b57' : (o.ghost ? '#b8aad6' : '#6b4e9e');
    if (p <= -2) s += `<line x1="${cx - 17}" x2="${cx + 17}" y1="120" y2="120" stroke="#14284b" stroke-width="2"/>`;
    if (p >= 10) s += `<line x1="${cx - 17}" x2="${cx + 17}" y1="24" y2="24" stroke="#14284b" stroke-width="2"/>`;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="10.5" ry="7.5" fill="${col}" transform="rotate(-18 ${cx} ${cy})" ${o.ghost ? 'fill-opacity=".55"' : ''}/>`;
    if (!o.ghost && !o.nostem) { if (p < 4) s += `<line x1="${cx + 9.5}" x2="${cx + 9.5}" y1="${cy}" y2="${cy - 34}" stroke="${col}" stroke-width="2.5"/>`; else s += `<line x1="${cx - 9.5}" x2="${cx - 9.5}" y1="${cy}" y2="${cy + 34}" stroke="${col}" stroke-width="2.5"/>`; }
    if (o.names) s += `<text x="${cx}" y="150" text-anchor="middle" font-size="19" font-weight="800" fill="#14284b">${o.hide ? '?' : NM(nt)}</text>`;
    if (o.hits) s += `<circle class="hit" data-n="${nt}" data-i="${i}" cx="${cx}" cy="${cy}" r="15" fill="transparent"/>`;
  });
  return s + '</svg>';
}

/* Rhythm items: q quarter note, ee two eighth notes, h half note, dh dotted half, w whole note, r quarter rest, hr half rest, wr whole rest */
const BEATS = { q: 1, ee: 1, h: 2, dh: 3, w: 4, r: 1, hr: 2, wr: 4 };
const WORDS = { q: 'ta', ee: 'ti-ti', h: 'ta-a', dh: 'ta-a-a', w: 'ta-a-a-a', r: '(rest)', hr: '(rest 2)', wr: '(rest 4)' };
/* rSVG(['q','q','ee','h'], {words:true, count:true, target:4, hl:index, bars:4}) returns an <svg> string. bars:4 draws a bar line every 4 beats. */
function rSVG(items, o = {}) {
  const bw = o.bw || 76, pad = 26, tot = items.reduce((a, i) => a + BEATS[i], 0), span = Math.max(tot, o.target || 0), W = span * bw + pad * 2, h = 120;
  let s = `<svg viewBox="0 0 ${W} ${h}" style="width:100%;max-width:${W}px;height:auto;background:#fff;border:2px solid var(--line);border-radius:16px" role="img" aria-label="${o.label || 'A rhythm written in notes'}">`;
  s += `<line x1="10" x2="${W - 10}" y1="62" y2="62" stroke="#14284b" stroke-width="2"/>`;
  let x = pad, b = 0;
  items.forEach((it, i) => {
    const cx = x + 16, col = (o.hl === i) ? '#2e8b57' : '#6b4e9e', stem = (X) => `<line x1="${X + 8.5}" x2="${X + 8.5}" y1="60" y2="24" stroke="${col}" stroke-width="2.5"/>`;
    const head = (X, fill) => `<ellipse cx="${X}" cy="62" rx="9.5" ry="6.8" fill="${fill ? col : '#fff'}" stroke="${col}" stroke-width="3" transform="rotate(-18 ${X} 62)"/>`;
    if (it === 'q') s += head(cx, 1) + stem(cx);
    else if (it === 'ee') { const c2 = cx + bw * .5; s += head(cx, 1) + stem(cx) + head(c2, 1) + stem(c2) + `<line x1="${cx + 8.5}" x2="${c2 + 8.5}" y1="26" y2="26" stroke="${col}" stroke-width="6"/>`; }
    else if (it === 'h') s += head(cx, 0) + stem(cx);
    else if (it === 'dh') s += head(cx, 0) + stem(cx) + `<circle cx="${cx + 19}" cy="57" r="3.2" fill="${col}"/>`;
    else if (it === 'w') s += `<ellipse cx="${cx}" cy="62" rx="12" ry="8" fill="#fff" stroke="${col}" stroke-width="3"/>`;
    else if (it === 'r') s += `<path d="M${cx - 5} 42 L${cx + 5} 52 L${cx - 4} 60 L${cx + 5} 72" fill="none" stroke="${col}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    else if (it === 'hr') s += `<rect x="${cx - 11}" y="54" width="22" height="8" fill="${col}"/>`;           /* half rest sits ON the line */
    else if (it === 'wr') s += `<rect x="${cx - 11}" y="62" width="22" height="8" fill="${col}"/>`;           /* whole rest hangs BELOW the line */
    if (o.words) s += `<text x="${cx + (it === 'ee' ? bw * .25 : 0)}" y="100" text-anchor="middle" font-size="17" font-weight="800" fill="#14284b">${WORDS[it]}</text>`;
    x += BEATS[it] * bw; b += BEATS[it];
    if (o.bars && b % o.bars === 0 && b < tot) s += `<line x1="${x - 8}" x2="${x - 8}" y1="46" y2="78" stroke="#14284b" stroke-width="2"/>`;
  });
  if (o.count) for (let k = 0; k < span; k++) s += `<text x="${pad + k * bw + 16}" y="115" text-anchor="middle" font-size="13" fill="#8a7a5a">${o.bars ? (k % o.bars) + 1 : k + 1}</text>`;
  for (let k = tot; k < (o.target || 0); k++) s += `<circle cx="${pad + k * bw + 16}" cy="62" r="7" fill="none" stroke="#c8bfae" stroke-width="2" stroke-dasharray="3 3"/>`;
  s += `<line x1="${W - pad + 6}" x2="${W - pad + 6}" y1="46" y2="78" stroke="#14284b" stroke-width="3"/>`;
  return s + '</svg>';
}
/* playRhythm(items, {bpm:90, f:523.25, step:i=>..., done:()=>...}) plays a rhythm with a steady tick. Returns its length in ms. */
function playRhythm(items, o = {}) {
  const sp = 60000 / (o.bpm || 90); let t = 0;
  const total = items.reduce((a, i) => a + BEATS[i], 0);
  for (let k = 0; k < total; k++) setTimeout(() => click(k % 4 === 0), k * sp);
  items.forEach((it, i) => {
    setTimeout(() => { o.step && o.step(i); }, t);
    const f = o.f || 523.25;
    if (it === 'q') setTimeout(() => tone(f, .28, .3), t);
    if (it === 'ee') { setTimeout(() => tone(f, .16, .3), t); setTimeout(() => tone(f, .16, .3), t + sp / 2); }
    if (it === 'h' || it === 'dh' || it === 'w') setTimeout(() => tone(f, BEATS[it] * sp / 1000 * .92, .28), t);
    t += BEATS[it] * sp;
  });
  setTimeout(() => { o.step && o.step(-1); o.done && o.done(); }, t);
  return t;
}
/* order builder: <div class="seq" id="x" data-ans="E,G,B,D,F" data-ok=".." data-no=".."><div class="bank"><button class="btn">B</button>..</div><div class="out"></div><div class="fb"></div><button class="btn ghost reset">↺ Start over</button></div> */
function initSeq() {
  QA('.seq').forEach(box => {
    const ans = box.dataset.ans.split(','), out = box.querySelector('.out'), fb = box.querySelector('.fb'); let got = [];
    const bs = [...box.querySelectorAll('.bank button')];
    function paint() { out.innerHTML = got.map(g => `<span class="sl">${g}</span>`).join(''); }
    bs.forEach(b => b.onclick = () => {
      if (got.length >= ans.length) return; got.push(b.textContent.trim()); b.disabled = true; paint();
      if (got.length === ans.length) { const ok = got.every((g, i) => g === ans[i]); fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? box.dataset.ok : box.dataset.no; if (ok) chime(); localStorage.setItem(LID + ':seq:' + box.id, ok ? 'ok' : 'tried'); }
    });
    box.querySelector('.reset').onclick = () => { got = []; bs.forEach(b => b.disabled = false); fb.textContent = ''; paint(); };
  });
}
/* rhythm builder: <div class="rb" id="x" data-target="4"><div class="bank"><button class="btn" data-k="q">♩ ta</button><button class="btn" data-k="ee">♫ ti-ti</button><button class="btn" data-k="h">half note</button><button class="btn" data-k="r">rest</button></div><div class="strip"></div><div class="fb"></div><button class="btn green play">▶ Play</button> <button class="btn ghost undo">↶ Undo</button> <button class="btn ghost reset">↺ Start over</button></div>
   The student's rhythm is kept in RBS[id] (array of item keys). */
const RBS = {};
function initRB() {
  QA('.rb').forEach(box => {
    const target = +box.dataset.target, strip = box.querySelector('.strip'), fb = box.querySelector('.fb'), bs = [...box.querySelectorAll('.bank button')];
    const key = LID + ':rb:' + box.id; let items = JSON.parse(localStorage.getItem(key) || '[]');
    const tot = () => items.reduce((a, i) => a + BEATS[i], 0);
    function paint(hl = -1) {
      strip.innerHTML = rSVG(items, { words: true, count: true, target, hl });
      bs.forEach(b => b.disabled = tot() + BEATS[b.dataset.k] > target);
      const t = tot(); fb.className = 'fb ' + (t === target ? 'ok' : ''); fb.textContent = t === target ? `Full! That is ${target} beats. Press play and clap along.` : `${t} of ${target} beats so far.`;
      localStorage.setItem(key, JSON.stringify(items)); RBS[box.id] = items; if (box._chg) box._chg(items);
    }
    bs.forEach(b => b.onclick = () => { items.push(b.dataset.k); paint(); });
    box.querySelector('.undo').onclick = () => { items.pop(); paint(); };
    box.querySelector('.reset').onclick = () => { items = []; paint(); };
    box.querySelector('.play').onclick = () => { if (!items.length) return; playRhythm(items, { step: i => paint(i) }); };
    paint();
  });
}
/* steady-beat tap pad: <button class="tapbtn" data-out="outId" data-key="k">TAP</button><div class="fb" id="outId"></div>. Result text kept in TAPS[k]. */
const TAPS = {};
function initTap() {
  QA('.tapbtn').forEach(btn => {
    let ts = []; const out = document.getElementById(btn.dataset.out), k = btn.dataset.key;
    btn.onclick = () => {
      drum(); const n = performance.now(); if (ts.length && n - ts[ts.length - 1] > 1600) ts = []; ts.push(n);
      if (ts.length < 6) { out.textContent = `${ts.length} tap${ts.length > 1 ? 's' : ''}. Keep going until you reach 8.`; return; }
      const iv = ts.slice(1).map((t, i) => t - ts[i]), m = iv.reduce((a, b) => a + b, 0) / iv.length, dev = iv.reduce((a, b) => a + Math.abs(b - m), 0) / iv.length / m;
      const r = dev < .14 ? 'Very steady! The gaps are almost the same.' : dev < .28 ? 'Pretty steady. Try to make every gap the same.' : 'A little wobbly. Slow down and keep the gaps even.';
      out.textContent = `${ts.length} taps. ${r}`; TAPS[k] = out.textContent; localStorage.setItem(LID + ':tap:' + k, TAPS[k]);
    };
    TAPS[k] = localStorage.getItem(LID + ':tap:' + k) || '';
  });
}
initSeq(); initRB(); initTap();

/* ================= Part 2: 3D scenes ================= */
/* Markup (the script builds the rest):
   <div class="room3d" data-room="hall" data-theme="hall" data-title="The Hall of Five Doors" data-obl-immersive="first-person room: ...">
     <div class="wall" data-name="Rhythm">any lesson HTML: text, pictures, buttons, .choice checks, textareas</div>   (3 to 8 walls)
   </div>
   <div class="walk3d" data-room="forest" data-theme="forest" data-title="The Listening Path" data-obl-immersive="first-person walk: ...">
     <div class="stop" data-name="The Drum Tree">any lesson HTML</div>   (3 to 8 stops)
   </div>
   Themes: hall, forest, club, study, workshop, castle, night, winter, street, studio.
   Scene3D.visited('hall') returns the names of the places the student has faced or reached. They are added to the PDF automatically.
   A 'scene3d' event fires on the scene element each time the student arrives: e.detail = {index, name}. */
const Scene3D = (function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = {};
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  function common(root, kind, parts, labels) {
    const id = root.dataset.room || ('s' + Object.keys(all).length), key = LID + ':scene:' + id;
    const st = JSON.parse(localStorage.getItem(key) || '{"cur":0,"seen":[0]}');
    if (!(st.cur < parts.length)) st.cur = 0;
    const names = parts.map((p, i) => p.dataset.name || ('Stop ' + (i + 1)));
    const bar = mk('div', 's3-bar'), title = mk('div', 's3-title', (root.dataset.title || '') + ' <span class="s3-tag">3D</span>');
    const count = mk('div', 's3-count'); bar.append(title, count);
    const stage = mk('div', 's3-stage'); stage.tabIndex = 0; stage.setAttribute('role', 'group'); stage.setAttribute('aria-label', (root.dataset.title || '3D scene') + '. Use the buttons or the left and right arrow keys to move.');
    const ctl = mk('div', 's3-ctl'), prev = mk('button', 'btn s3-prev', labels[0]), next = mk('button', 'btn s3-next', labels[1]); prev.type = next.type = 'button';
    const chips = mk('div', 's3-chips');
    const cb = names.map((n, i) => { const b = mk('button', 's3-chip'); b.type = 'button'; b.textContent = n; chips.appendChild(b); return b; });
    ctl.append(prev, chips, next);
    root.append(bar, stage, ctl);
    const api = { id, names, st, stage, prev, next, cb, count, save() { localStorage.setItem(key, JSON.stringify(st)); } };
    api.arrive = () => {
      if (!st.seen.includes(st.cur)) st.seen.push(st.cur); api.save();
      cb.forEach((b, i) => { b.classList.toggle('on', i === st.cur); b.classList.toggle('seen', st.seen.includes(i)); });
      count.textContent = st.seen.length + ' of ' + names.length + ' visited';
      parts.forEach((p, i) => { p.classList.toggle('cur', i === st.cur); const inn = p.querySelector('.wall-in'); if (inn) inn.inert = i !== st.cur; });
      root.dispatchEvent(new CustomEvent('scene3d', { detail: { index: st.cur, name: names[st.cur] }, bubbles: true }));
    };
    stage.addEventListener('keydown', e => { if (e.target.closest('input,textarea,select')) return; if (e.key === 'ArrowLeft') { prev.click(); e.preventDefault(); } if (e.key === 'ArrowRight') { next.click(); e.preventDefault(); } });
    let x0 = null;
    stage.addEventListener('pointerdown', e => { x0 = e.target.closest('.cur') ? null : e.clientX; });
    stage.addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 50) (e.clientX < x0 ? next : prev).click(); x0 = null; });
    all[id] = api; return api;
  }

  /* ----- room: stand in the middle, turn to face each wall ----- */
  QA('.room3d').forEach(root => {
    const content = [...root.querySelectorAll(':scope > .wall')];
    const api = common(root, 'room', content, ['↶ Turn left', 'Turn right ↷']);
    const N = Math.max(4, content.length), ang = 360 / N;
    const ring = mk('div', 's3-ring'); api.stage.appendChild(ring);
    const walls = content.slice();
    for (let i = content.length; i < N; i++) { const w = mk('div', 'wall blank', '<div class="s3-window"></div>'); w.inert = true; walls.push(w); }
    walls.forEach((w, i) => { if (!w.classList.contains('blank')) { const inner = mk('div', 'wall-in'); while (w.firstChild) inner.appendChild(w.firstChild); const plate = mk('div', 'wall-plate', api.names[i]); w.append(plate, inner); } ring.appendChild(w); });
    const floor = mk('div', 's3-floor'), ceil = mk('div', 's3-ceil'); ring.append(floor, ceil);
    let turns = api.st.cur, P = 1100, r = 300, W = 600, H = 480;
    function size() {
      const sw = api.stage.clientWidth, sh = api.stage.clientHeight; if (!sw) return;
      W = Math.round(Math.min(760, sw * (sw < 700 ? .9 : .66))); H = sh - 56; r = Math.round(W / 2 / Math.tan(Math.PI / N)); P = Math.max(1100, Math.round(r * 1.55));
      api.stage.style.perspective = P + 'px';
      walls.forEach((w, i) => { w.style.width = W + 'px'; w.style.height = H + 'px'; w.style.left = (-W / 2) + 'px'; w.style.top = (-H / 2) + 'px'; w.style.transform = 'rotateY(' + (-i * ang) + 'deg) translateZ(' + (-r) + 'px)'; });
      const S = Math.round(r / Math.cos(Math.PI / N) * 2) + 4;
      [floor, ceil].forEach((f, k) => { f.style.width = f.style.height = S + 'px'; f.style.left = f.style.top = (-S / 2) + 'px'; f.style.transform = 'translateY(' + (k ? -H / 2 : H / 2) + 'px) rotateX(90deg)'; });
      place();
    }
    function place() {
      ring.style.transform = 'translateZ(' + r + 'px) rotateY(' + (turns * ang) + 'deg)';
      const cur = ((turns % N) + N) % N;
      walls.forEach((w, i) => { let d = Math.abs(i - cur); d = Math.min(d, N - d) * ang; const rad = d * Math.PI / 180;
        const zmax = r - r * Math.cos(rad) + (W / 2) * Math.abs(Math.sin(rad));          /* nearest point of this wall to the viewer */
        w.classList.toggle('away', zmax > P * .82); });
    }
    function go(d) { turns += d; let c = ((turns % N) + N) % N;
      if (c >= content.length) { turns += d > 0 ? (N - c) : -(c - content.length + 1); c = ((turns % N) + N) % N; }   /* skip plain window walls */
      api.st.cur = c; place(); api.arrive(); }
    api.prev.onclick = () => go(-1); api.next.onclick = () => go(1);
    api.cb.forEach((b, i) => b.onclick = () => { const cur = ((turns % N) + N) % N; let d = i - cur; if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (d) go(d); });
    walls.forEach((w, i) => w.addEventListener('click', () => { if (i < content.length && i !== api.st.cur) api.cb[i].click(); }));
    if (RM) ring.style.transition = 'none';
    size(); api.arrive(); window.addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(() => size()).observe(api.stage);   /* also sizes the scene when its hidden tab is first shown */ [60, 400, 1200].forEach(t => setTimeout(size, t));
    document.addEventListener('click', e => { if (e.target.closest('nav.path button, .next button, .obl-jump')) setTimeout(size, 30); });
    document.addEventListener('fullscreenchange', () => setTimeout(size, 120));
  });

  /* ----- walk: move forward along a path from stop to stop ----- */
  QA('.walk3d').forEach(root => {
    const stops = [...root.querySelectorAll(':scope > .stop')];
    const api = common(root, 'walk', stops, ['◀ Walk back', 'Walk forward ▶']);
    const track = mk('div', 's3-track'); api.stage.appendChild(track);
    const D = 1500, P = 1000; api.stage.style.perspective = P + 'px';
    stops.forEach((s, i) => { const inner = mk('div', 'wall-in'); while (s.firstChild) inner.appendChild(s.firstChild); const plate = mk('div', 'wall-plate', (i + 1) + '. ' + api.names[i]); s.append(plate, inner); track.appendChild(s); });
    const path = mk('div', 's3-path'); track.appendChild(path);
    const posts = [];
    for (let k = 0; k < stops.length * 4 + 2; k++) [-1, 1].forEach(side => { const p = mk('div', 's3-post'); p.dataset.z = -(k * D / 4) + D / 8; p.dataset.side = side; posts.push(p); track.appendChild(p); });
    let W = 600, H = 460;
    function size() {
      const sw = api.stage.clientWidth, sh = api.stage.clientHeight; if (!sw) return;
      W = Math.round(Math.min(760, sw * (sw < 700 ? .92 : .68))); H = sh - 56;
      stops.forEach((s, i) => { s.style.width = W + 'px'; s.style.height = H + 'px'; s.style.left = (-W / 2) + 'px'; s.style.top = (-H / 2) + 'px'; });
      const L = stops.length * D + D; path.style.width = '1000px'; path.style.height = L + 'px'; path.style.left = '-500px'; path.style.top = (-L) + 'px';
      path.style.transform = 'translateY(' + (H / 2 + L / 2) + 'px) translateZ(' + (-L / 2 + D / 2) + 'px) rotateX(90deg)';
      posts.forEach(p => { p.style.transform = 'translate3d(' + (p.dataset.side * (W / 2 + 170)) + 'px,' + (H / 2 - 300) + 'px,' + p.dataset.z + 'px)'; });
      place();
    }
    function place() {
      const c = api.st.cur; track.style.transform = 'translate3d(0,0,' + (c * D) + 'px)';
      stops.forEach((s, i) => { const x = i === c ? 0 : (i % 2 ? 1 : -1) * W * 1.6; s.style.transform = 'translate3d(' + x + 'px,0,' + (-i * D) + 'px)'; });
      stops.forEach((s, i) => s.classList.toggle('away', i < c || i > c + 2));
      posts.forEach(p => p.classList.toggle('away', +p.dataset.z + c * D > P * .7));
      api.prev.disabled = c === 0; api.next.disabled = c === stops.length - 1;
    }
    function go(i) { i = Math.max(0, Math.min(stops.length - 1, i)); if (i === api.st.cur) return; api.st.cur = i; place(); api.arrive(); try { click(false); } catch (e) { } }
    api.prev.onclick = () => go(api.st.cur - 1); api.next.onclick = () => go(api.st.cur + 1);
    api.cb.forEach((b, i) => b.onclick = () => go(i));
    stops.forEach((s, i) => s.addEventListener('click', () => { if (i !== api.st.cur) go(i); }));
    if (RM) track.style.transition = 'none';
    size(); api.arrive(); window.addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(() => size()).observe(api.stage);   /* also sizes the scene when its hidden tab is first shown */ [60, 400, 1200].forEach(t => setTimeout(size, t));
    document.addEventListener('click', e => { if (e.target.closest('nav.path button, .next button, .obl-jump')) setTimeout(size, 30); });
    document.addEventListener('fullscreenchange', () => setTimeout(size, 120));
  });

  /* visited places go on the PDF after whatever the lesson adds */
  window.addEventListener('DOMContentLoaded', () => {
    const own = window.pdfExtra;
    window.pdfExtra = () => (own ? own() : '') + Object.values(all).map(a => { const el = document.querySelector('[data-room="' + a.id + '"]'); return '<h3>' + ((el && el.dataset.title) || 'My 3D visit') + '</h3><p>Places I visited: ' + (a.st.seen.slice().sort((x, y) => x - y).map(i => a.names[i]).join(', ') || '(none yet)') + ' (' + a.st.seen.length + ' of ' + a.names.length + ')</p>'; }).join('');
  });
  return { visited: id => all[id] ? all[id].st.seen.slice().sort((x, y) => x - y).map(i => all[id].names[i]) : [], all };
})();
