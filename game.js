/* =====================================================================
   DEFLEKTOR — rotate a shield, bounce the bad stuff, survive the swarm.
   Pong-meets-bullet-hell. One button. Vanilla JS, offline, ~270 lines.
   ===================================================================== */
(() => {
  'use strict';

  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  let W = 480, H = 480, DPR = 1;

  // ---- fit canvas to a square stage, DPR-aware ----
  function fit() {
    const r = document.getElementById('stage').getBoundingClientRect();
    const side = Math.max(240, Math.min(r.width, r.height));
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.width = side + 'px';
    cv.style.height = side + 'px';
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', fit);

  // ---- storage ----
  const KEY = 'deflektor.v1';
  const defaults = { best: 0, muted: false, reduced: false };
  function load() { try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { return { ...defaults }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S.store)); } catch (e) {} }

  // ---- audio (synth, no assets) ----
  let actx = null;
  function tone(f, d, type, g) {
    if (S.store.muted) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    actx = actx || new AC(); if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), gn = actx.createGain(), t = actx.currentTime;
    o.type = type || 'square'; o.frequency.value = f; o.connect(gn); gn.connect(actx.destination);
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(g || 0.06, t + 0.01);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.start(t); o.stop(t + d + 0.02);
  }
  const sfx = {
    deflect: () => tone(660, 0.07, 'square', 0.05),
    perfect: () => tone(1040, 0.08, 'triangle', 0.06),
    hit: () => { tone(150, 0.2, 'sawtooth', 0.09); setTimeout(() => tone(80, 0.25, 'sawtooth', 0.08), 60); },
    start: () => tone(440, 0.1, 'triangle', 0.06)
  };

  const C = { bg: '#0b0e1a', ring: '#1d2440', core: '#ff3c6f', shield: '#27e0c0',
    glow: '#7af5e4', enemy: '#ffd23f', enemyEdge: '#fff3b0', text: '#eef1ff', muted: '#8390c7', perfect: '#ff3c6f' };

  const MODE = { MENU: 0, PLAY: 1, PAUSE: 2, DEAD: 3 };
  const CX = W / 2, CY = H / 2, R_CORE = 26, R_SHIELD = 92, SHIELD_ARC = 1.05;
  const S = { mode: MODE.MENU, store: load(), t: 0, score: 0, ang: -Math.PI / 2, dir: 0,
    enemies: [], parts: [], spawnEvery: 78, spawnT: 0, shake: 0, streak: 0, best: 0, deadAt: 0 };

  function reset() {
    S.t = 0; S.score = 0; S.ang = -Math.PI / 2; S.enemies = []; S.parts = [];
    S.spawnEvery = 78; S.spawnT = 0; S.shake = 0; S.streak = 0;
  }
  function begin() { reset(); S.mode = MODE.PLAY; sfx.start(); }

  // ---- input: hold to rotate shield clockwise, release = counter-clockwise drift stop ----
  // One-button mastery: press/hold rotates one way; tapping the OTHER side reverses.
  // We implement: left half / ArrowLeft = CCW, right half / ArrowRight = CW. Space = reverse.
  function press(d) {
    if (S.mode === MODE.MENU) { begin(); return; }
    if (S.mode === MODE.DEAD) { if (S.t - S.deadAt > 12) begin(); return; }
    if (S.mode === MODE.PAUSE) return;
    S.dir = d;
  }
  function release() { S.dir = 0; }

  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); press(-1); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); press(1); }
    else if (e.code === 'Space') { e.preventDefault(); if (S.mode === MODE.MENU || S.mode === MODE.DEAD) press(0); else S.dir = -S.dir || 1; }
    else if (e.code === 'KeyP') togglePause();
    else if (e.code === 'KeyM') toggleMute();
    else if (e.code === 'KeyR' && S.mode !== MODE.MENU) begin();
  });
  window.addEventListener('keyup', e => { if (['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)) release(); });

  function pointer(e) {
    if (e.target.closest('button')) return;
    e.preventDefault();
    if (S.mode === MODE.MENU) { begin(); return; }
    if (S.mode === MODE.DEAD) { if (S.t - S.deadAt > 12) begin(); return; }
    const r = cv.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    press(x < r.width / 2 ? -1 : 1);
  }
  cv.addEventListener('pointerdown', pointer);
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointerleave', release);

  // ---- UI buttons ----
  const el = id => document.getElementById(id);
  function toggleMute() { S.store.muted = !S.store.muted; el('muteBtn').textContent = S.store.muted ? '🔇' : '🔊'; el('muteBtn').setAttribute('aria-pressed', S.store.muted); save(); }
  function toggleReduced() { S.store.reduced = !S.store.reduced; el('motionBtn').textContent = S.store.reduced ? '🎞️ reduced' : '🎞️ full'; el('motionBtn').setAttribute('aria-pressed', S.store.reduced); save(); }
  function togglePause() {
    if (S.mode === MODE.PLAY) S.mode = MODE.PAUSE;
    else if (S.mode === MODE.PAUSE) S.mode = MODE.PLAY;
    el('pauseBtn').textContent = S.mode === MODE.PAUSE ? '▶' : '⏸';
  }
  el('muteBtn').addEventListener('click', toggleMute);
  el('motionBtn').addEventListener('click', toggleReduced);
  el('pauseBtn').addEventListener('click', togglePause);
  el('shareBtn').addEventListener('click', async () => {
    const txt = `I deflected my way to ${S.store.best} in DEFLEKTOR 🛡️ one-button bullet-bouncer. Beat me: `;
    try { if (navigator.share) await navigator.share({ title: 'DEFLEKTOR', text: txt, url: location.href });
      else { await navigator.clipboard.writeText(txt + location.href); toast('Score copied 📋'); } } catch (e) {}
  });
  let tT; function toast(m) { const t = el('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('show'), 1600); }

  // ---- spawning: deterministic ramp (no unfair spikes) ----
  function spawn() {
    const a = Math.random() * Math.PI * 2;
    const dist = 280;
    const speed = 1.0 + Math.min(1.8, S.score * 0.012); // smooth ramp
    S.enemies.push({ x: CX + Math.cos(a) * dist, y: CY + Math.sin(a) * dist, a, speed, r: 11, alive: true });
  }

  function update() {
    if (S.mode !== MODE.PLAY) return;
    S.t++;

    // shield rotate
    S.ang += S.dir * 0.085;

    // spawn pacing tightens deterministically with score
    S.spawnEvery = Math.max(26, 78 - S.score * 0.7);
    if (++S.spawnT >= S.spawnEvery) { S.spawnT = 0; spawn(); }

    const sa = S.ang;
    for (const e of S.enemies) {
      if (!e.alive) continue;
      const dx = CX - e.x, dy = CY - e.y, d = Math.hypot(dx, dy);
      e.x += (dx / d) * e.speed; e.y += (dy / d) * e.speed;
      const nd = Math.hypot(CX - e.x, CY - e.y);

      // shield band check
      if (nd <= R_SHIELD + e.r && nd >= R_SHIELD - 14) {
        let ea = Math.atan2(e.y - CY, e.x - CX);
        let diff = Math.atan2(Math.sin(ea - sa), Math.cos(ea - sa));
        if (Math.abs(diff) <= SHIELD_ARC / 2) {
          e.alive = false; S.score++; S.streak++;
          const perfect = Math.abs(diff) < 0.18;
          if (perfect) { S.score++; sfx.perfect(); burst(e.x, e.y, C.perfect, 14); flash(); }
          else { sfx.deflect(); burst(e.x, e.y, C.shield, 8); }
          continue;
        }
      }
      // core hit = death
      if (nd <= R_CORE + e.r) { die(); return; }
    }
    S.enemies = S.enemies.filter(e => e.alive);

    for (const p of S.parts) { p.x += p.vx; p.y += p.vy; p.vx *= 0.94; p.vy *= 0.94; p.life--; p.a = p.life / p.max; }
    S.parts = S.parts.filter(p => p.life > 0);
    S.shake *= 0.85;
  }

  function die() {
    S.mode = MODE.DEAD; S.deadAt = S.t; S.shake = 16; sfx.hit(); burst(CX, CY, C.core, 30);
    if (S.score > S.store.best) { S.store.best = S.score; toast('NEW BEST 🏆 ' + S.score); }
    save(); el('best').textContent = S.store.best;
  }

  function burst(x, y, col, n) {
    if (S.store.reduced) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = Math.random() * 4 + 1, l = 16 + Math.random() * 16;
      S.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: l, max: l, a: 1, col, r: 2 + Math.random() * 2 }); }
  }
  let flashV = 0; function flash() { if (!S.store.reduced) flashV = 0.5; }

  // ---- render ----
  function draw() {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    let sx = 0, sy = 0;
    if (S.shake > 0.4 && !S.store.reduced) { sx = (Math.random() - 0.5) * S.shake; sy = (Math.random() - 0.5) * S.shake; }
    ctx.save(); ctx.translate(sx, sy);

    // orbit ring
    ctx.strokeStyle = C.ring; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(CX, CY, R_SHIELD, 0, 6.2832); ctx.stroke();

    if (S.mode !== MODE.MENU) {
      // core
      ctx.fillStyle = C.core;
      if (!S.store.reduced) { ctx.shadowColor = C.core; ctx.shadowBlur = 18; }
      ctx.beginPath(); ctx.arc(CX, CY, R_CORE, 0, 6.2832); ctx.fill(); ctx.shadowBlur = 0;

      // shield arc
      ctx.strokeStyle = C.shield; ctx.lineWidth = 9; ctx.lineCap = 'round';
      if (!S.store.reduced) { ctx.shadowColor = C.glow; ctx.shadowBlur = 14; }
      ctx.beginPath(); ctx.arc(CX, CY, R_SHIELD, S.ang - SHIELD_ARC / 2, S.ang + SHIELD_ARC / 2); ctx.stroke(); ctx.shadowBlur = 0;

      // enemies
      for (const e of S.enemies) {
        ctx.fillStyle = C.enemy; ctx.strokeStyle = C.enemyEdge; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.2832); ctx.fill(); ctx.stroke();
      }
      // particles
      for (const p of S.parts) { ctx.globalAlpha = Math.max(0, p.a); ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); } ctx.globalAlpha = 1;
    }
    ctx.restore();

    if (flashV > 0.02 && !S.store.reduced) { ctx.fillStyle = `rgba(255,60,111,${flashV * 0.3})`; ctx.fillRect(0, 0, W, H); flashV *= 0.86; }

    // score
    if (S.mode === MODE.PLAY || S.mode === MODE.PAUSE) {
      ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.font = '48px "PressStartLocal", monospace'; ctx.fillText(S.score, CX, 18);
    }
    if (S.mode === MODE.MENU) menu();
    if (S.mode === MODE.PAUSE) center('PAUSED', 'press P / ▶ to resume');
    if (S.mode === MODE.DEAD) dead();
    scan();
  }

  function txt(s, x, y, size, col, a) { ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${size}px "PressStartLocal", monospace`; ctx.fillText(s, x, y); ctx.globalAlpha = 1; }
  function dim() { ctx.fillStyle = 'rgba(11,14,26,0.74)'; ctx.fillRect(0, 0, W, H); }
  function menu() {
    dim();
    txt('DEFLEKTOR', CX, H * 0.30, 34, C.core);
    txt('hold a side to spin the shield', CX, H * 0.45, 12, C.text);
    txt('bounce the gold. guard the core.', CX, H * 0.45 + 22, 12, C.text);
    const a = S.store.reduced ? 1 : 0.5 + 0.5 * Math.sin(S.t * 0.12);
    txt('▶ PRESS TO START', CX, H * 0.62, 16, C.enemy, a);
    txt('best ' + S.store.best, CX, H * 0.72, 12, C.muted);
  }
  function center(a, b) { dim(); txt(a, CX, H * 0.42, 26, C.shield); txt(b, CX, H * 0.42 + 30, 12, C.muted); }
  function dead() {
    dim();
    const best = S.score >= S.store.best && S.score > 0;
    txt(best ? 'NEW BEST!' : 'CORE BREACH', CX, H * 0.30, 24, best ? C.enemy : C.core);
    txt(S.score, CX, H * 0.42, 46, C.text);
    txt(quip(S.score), CX, H * 0.54, 12, C.muted);
    txt('best ' + S.store.best, CX, H * 0.62, 12, C.shield);
    const a = S.store.reduced ? 1 : 0.5 + 0.5 * Math.sin(S.t * 0.12);
    txt('▶ TAP / R TO RETRY', CX, H * 0.72, 15, C.enemy, a);
  }
  function quip(s) { if (s === 0) return 'blink and you missed it.'; if (s < 10) return 'warming up.'; if (s < 30) return 'not bad, deflektor.'; if (s < 60) return 'certified shield gremlin.'; return 'absolute unit. post that.'; }
  function scan() { if (S.store.reduced) return; ctx.globalAlpha = 0.05; ctx.fillStyle = '#000'; for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1); ctx.globalAlpha = 1; }

  // ---- fixed-timestep loop ----
  let acc = 0, last = performance.now(); const STEP = 1000 / 60;
  function loop(now) { let dt = now - last; last = now; if (dt > 100) dt = 100; acc += dt; let g = 0;
    while (acc >= STEP && g < 5) { update(); acc -= STEP; g++; } draw(); requestAnimationFrame(loop); }

  function boot() {
    fit(); el('best').textContent = S.store.best;
    el('muteBtn').textContent = S.store.muted ? '🔇' : '🔊';
    el('motionBtn').textContent = S.store.reduced ? '🎞️ reduced' : '🎞️ full';
    if (!localStorage.getItem(KEY) && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { S.store.reduced = true; el('motionBtn').textContent = '🎞️ reduced'; save(); }
    requestAnimationFrame(loop);
  }
  boot();
})();
