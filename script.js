/* ─────────────────────────────────────────
   ROMANTIC STORY WEBSITE — Global JS
───────────────────────────────────────── */

// ── Custom Cursor ──────────────────────────
const dot  = document.createElement('div'); dot.className  = 'cursor-dot';
const ring = document.createElement('div'); ring.className = 'cursor-ring';
document.body.append(dot, ring);

let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
(function animCursor() {
  rx += (mx - rx) * 0.14;
  ry += (my - ry) * 0.14;
  dot.style.left  = mx + 'px'; dot.style.top  = my + 'px';
  ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
  requestAnimationFrame(animCursor);
})();

// ── Sparkle Trail ──────────────────────────
const sparkles = ['✦','✧','❋','✿','❀','·','★'];
let lastSparkle = 0;
document.addEventListener('mousemove', e => {
  const now = Date.now();
  if (now - lastSparkle < 80) return;
  lastSparkle = now;
  const s = document.createElement('div');
  s.className = 'sparkle';
  s.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
  s.style.left  = e.clientX + 'px';
  s.style.top   = e.clientY + 'px';
  s.style.color = `hsl(${330 + Math.random()*40},70%,${65+Math.random()*20}%)`;
  s.style.fontSize = (9 + Math.random() * 8) + 'px';
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 800);
});

// ── Petal Canvas ──────────────────────────
const canvas = document.getElementById('petals-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let W, H, petals = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const COLORS = ['#F7C5D0','#F2A8BB','#FAD8E0','#E8C4D5','#FDEEF2','#F0B8C8'];

  function makePetal() {
    return {
      x: Math.random() * W,
      y: -20,
      r: 4 + Math.random() * 7,
      vx: (Math.random() - 0.5) * 1.2,
      vy: 0.6 + Math.random() * 1.2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.04,
      opacity: 0.5 + Math.random() * 0.5,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    };
  }

  for (let i = 0; i < 28; i++) {
    const p = makePetal();
    p.y = Math.random() * H;
    petals.push(p);
  }

  function drawPetal(p) {
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r, p.r * 1.7, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }

  function animPetals() {
    ctx.clearRect(0, 0, W, H);
    petals.forEach(p => {
      p.x += p.vx + Math.sin(p.y * 0.012) * 0.4;
      p.y += p.vy;
      p.angle += p.spin;
      if (p.y > H + 20) Object.assign(p, makePetal());
      drawPetal(p);
    });
    requestAnimationFrame(animPetals);
  }
  animPetals();
}

// ── Scroll Reveal ──────────────────────────
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.15 });
revealEls.forEach(el => revealObs.observe(el));

// Trigger immediately for above-fold elements
setTimeout(() => {
  revealEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) el.classList.add('visible');
  });
}, 100);

// ── Page Transitions ──────────────────────
const overlay = document.getElementById('page-transition');
document.querySelectorAll('[data-nav]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const href = link.getAttribute('data-nav');
    overlay.classList.add('fade-in');
    setTimeout(() => { window.location.href = href; }, 520);
  });
});
window.addEventListener('load', () => {
  overlay.classList.remove('fade-in');
  overlay.classList.add('fade-out');
});

// ── Music Toggle ──────────────────────────
const musicBtn = document.getElementById('music-btn');
if (musicBtn) {
  // We'll use a gentle tone generated via Web Audio API
  let audioCtx = null, playing = false, gainNode = null, oscillators = [];

  function startAmbience() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 2);
    gainNode.connect(audioCtx.destination);

    // Soft pad chords: C major 7 voicing
    const freqs = [261.63, 329.63, 392.00, 493.88, 523.25];
    freqs.forEach(f => {
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g2 = audioCtx.createGain();
      g2.gain.value = 0.18 + Math.random() * 0.08;
      osc.connect(g2);
      g2.connect(gainNode);
      osc.start();
      oscillators.push(osc);
    });
    playing = true;
    musicBtn.textContent = '♪';
  }

  function stopAmbience() {
    if (!gainNode) return;
    gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.5);
    setTimeout(() => {
      oscillators.forEach(o => o.stop());
      oscillators = [];
      audioCtx.close();
      audioCtx = null;
    }, 1600);
    playing = false;
    musicBtn.textContent = '♩';
  }

  musicBtn.addEventListener('click', () => {
    if (!playing) startAmbience(); else stopAmbience();
  });
}

// ── Active Nav Dot ────────────────────────
const pageName = location.pathname.split('/').pop() || 'index.html';
const pageMap = {
  'index.html': 0, '': 0,
  'first-meeting.html': 1,
  'funny-memory.html': 2,
  'letter.html': 3,
  'poem.html': 4,
  'final.html': 5
};
const dots = document.querySelectorAll('.nav-dot');
const activeIdx = pageMap[pageName] ?? 0;
dots.forEach((d, i) => {
  d.classList.toggle('active', i === activeIdx);
  const pages = ['index.html','first-meeting.html','funny-memory.html','letter.html','poem.html','final.html'];
  d.setAttribute('data-nav', pages[i]);
  d.addEventListener('click', e => {
    overlay.classList.add('fade-in');
    setTimeout(() => { window.location.href = pages[i]; }, 520);
  });
});

// ── Typing Effect ─────────────────────────
function typeText(el, text, speed = 38, delay = 0) {
  el.textContent = '';
  let i = 0;
  setTimeout(() => {
    const t = setInterval(() => {
      el.textContent += text[i++];
      if (i >= text.length) clearInterval(t);
    }, speed);
  }, delay);
}
window.typeText = typeText;
