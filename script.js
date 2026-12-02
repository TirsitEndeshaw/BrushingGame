(() => {
  'use strict';
  const TOTAL = 120, STAGE = 30;
  // ?speed=20 runs faster, for testing only
  const SPEED = Number(new URLSearchParams(location.search).get('speed')) || 1;
  const STAGES = [
    { name: 'Upper Left', pos: [84, 80], msgs: ['Brush the top left teeth!', 'Small circles, nice and gentle!', 'Great job, keep going!', 'Brush the back ones too!'] },
    { name: 'Upper Right', pos: [216, 80], msgs: ['Now the top right side!', 'Wiggle wiggle wiggle!', "You're doing amazing!", "Sparkle, sparkle!"] },
    { name: 'Lower Left', pos: [84, 172], msgs: ['Down to the bottom left!', 'Brush up and away from gums!', 'Halfway done, superstar!', 'Almost there!'] },
    { name: 'Lower Right', pos: [216, 172], msgs: ['Last part: bottom right!', 'Nearly a champion!', 'Keep brushing, you rock!', 'Final seconds, so shiny!'] }
  ];
  const $ = id => document.getElementById(id);
  const screens = ['home', 'game', 'win'].map($);
  let elapsed = 0, last = 0, running = false, raf = 0, stage = -1, msgIdx = -1, teeth = [];

  const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  function buildMouth() {
    teeth = [];
    for (let q = 0; q < 4; q++) {
      const g = $('q' + q); g.setAttribute('class', 'q'); g.innerHTML = '';
      const x0 = q % 2 ? 160 : 28, upper = q < 2, list = [];
      for (let i = 0; i < 4; i++) {
        const t = svgEl('rect', { class: 't', x: x0 + i * 28, y: upper ? 52 : 150, width: 25, height: 46, rx: 9 });
        g.appendChild(t); list.push(t);
      }
      teeth.push(list);
    }
    $('dots').innerHTML = '<i></i><i></i><i></i><i></i>';
  }

  function show(el) { screens.forEach(s => s.classList.toggle('active', s === el)); }
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  function render() {
    const left = Math.max(0, Math.ceil(TOTAL - elapsed));
    $('clock').textContent = fmt(left);
    $('fill').style.width = Math.min(100, elapsed / TOTAL * 100) + '%';
    const s = Math.min(3, Math.floor(elapsed / STAGE));
    const inStage = elapsed - s * STAGE;
    if (s !== stage) {
      stage = s;
      $('stageName').textContent = '🪥 ' + STAGES[s].name;
      document.querySelectorAll('.q').forEach((g, i) => g.classList.toggle('active', i === s));
      $('brush').style.transform = `translate(${STAGES[s].pos[0]}px,${STAGES[s].pos[1]}px)`;
      [...$('dots').children].forEach((d, i) => d.className = i < s ? 'done' : i === s ? 'on' : '');
      msgIdx = -1;
    }
    const m = Math.min(3, Math.floor(inStage / (STAGE / 4)));
    if (m !== msgIdx) { msgIdx = m; $('msg').textContent = STAGES[s].msgs[m]; }
    teeth.forEach((list, q) => list.forEach((t, i) =>
      t.classList.toggle('clean', q < s || (q === s && inStage >= (i + 1) * STAGE / 4 - 3))));
    if (Math.floor(elapsed * 2) % 3 === 0) bubble(); // gentle sparkle bubbles
  }

  function tick(now) {
    if (!running) return;
    elapsed += (now - last) / 1000 * SPEED; last = now;
    if (elapsed >= TOTAL) { elapsed = TOTAL; finish(); return; }
    render(); raf = requestAnimationFrame(tick);
  }

  function start() {
    cancelAnimationFrame(raf);
    elapsed = 0; stage = -1; msgIdx = -1; buildMouth();
    $('pauseOverlay').classList.add('hidden'); $('game').classList.remove('paused');
    $('pauseBtn').textContent = '⏸ Pause';
    show($('game')); render();
    running = true; last = performance.now(); raf = requestAnimationFrame(tick);
  }
  function pause() {
    if (!running) return;
    running = false; cancelAnimationFrame(raf);
    $('game').classList.add('paused'); $('pauseOverlay').classList.remove('hidden');
    $('pauseBtn').textContent = '▶ Resume';
  }
  function resume() {
    if (running || !$('game').classList.contains('active')) return;
    $('game').classList.remove('paused'); $('pauseOverlay').classList.add('hidden');
    $('pauseBtn').textContent = '⏸ Pause';
    running = true; last = performance.now(); raf = requestAnimationFrame(tick);
  }
  function finish() {
    running = false; cancelAnimationFrame(raf);
    $('fill').style.width = '100%'; $('clock').textContent = '0:00';
    show($('win')); confetti();
  }

  let lastB = 0;
  function bubble() {
    const now = performance.now(); if (now - lastB < 350) return; lastB = now;
    const b = document.createElement('div'), d = 10 + Math.random() * 28;
    b.className = 'b'; b.style.cssText = `left:${Math.random() * 100}%;width:${d}px;height:${d}px;animation-duration:${5 + Math.random() * 5}s`;
    $('bg').appendChild(b); setTimeout(() => b.remove(), 10500);
  }
  function confetti() {
    const cols = ['#ef476f', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5'];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('div'); c.className = 'conf';
      c.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % 5]};animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random()}s`;
      document.body.appendChild(c); setTimeout(() => c.remove(), 6000);
    }
  }

  $('startBtn').onclick = start;
  $('restartBtn').onclick = start;
  $('restartBtn2').onclick = start;
  $('againBtn').onclick = start;
  $('pauseBtn').onclick = () => running ? pause() : resume();
  $('resumeBtn').onclick = resume;
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  buildMouth();
  window.__brightBite = { get elapsed() { return elapsed; }, get stage() { return stage; } };
})();
