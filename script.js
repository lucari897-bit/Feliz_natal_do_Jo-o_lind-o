const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Luzes da árvore ---------- */
const pontos = [[160,62],[143,105],[180,118],[118,146],[150,158],[185,148],[207,133],[160,135],[130,190],[175,200],[205,185],[90,230],[125,242],[165,245],[205,232],[236,210],[150,215],[100,280],[140,290],[190,285],[230,270],[62,318],[110,332],[160,340],[210,330],[258,305],[170,310]];
const cores = ['#ff3b4e','#ffd35a','#5fe8ff','#ffffff'];
const grupo = document.getElementById('luzes');
pontos.forEach(([x, y], i) => {
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  Object.entries({cx: x, cy: y, r: 6, fill: cores[i % 4], color: cores[i % 4], class: 'luz'})
    .forEach(([k, v]) => c.setAttribute(k, v));
  c.style.animationDelay = `-${(i % 5) * 0.37}s`;
  grupo.appendChild(c);
});

/* ---------- Neve e confete ---------- */
const tela = document.getElementById('neve');
const ctx = tela.getContext('2d');
let L, A, flocos = [], confetes = [];
function ajustar() {
  const d = Math.min(devicePixelRatio || 1, 2);
  L = innerWidth; A = innerHeight;
  tela.width = L * d; tela.height = A * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', ajustar);
ajustar();
if (!menosMovimento) {
  flocos = Array.from({length: L < 700 ? 60 : 130}, () => ({
    x: Math.random() * L, y: Math.random() * A, r: 1 + Math.random() * 2.6, v: .3 + Math.random() * .9, f: Math.random() * 6
  }));
  let antes = performance.now();
  (function animar(agora) {
    const k = Math.min((agora - antes) / 16.7, 3) || 1; antes = agora;
    ctx.clearRect(0, 0, L, A);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (const p of flocos) {
      p.y += p.v * k; p.x += Math.sin(agora / 1200 + p.f) * .35 * k;
      if (p.y > A + 5) { p.y = -5; p.x = Math.random() * L; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    for (const c of confetes) {
      c.x += c.vx * k; c.y += c.vy * k; c.vy += .18 * k; c.a += .2 * k;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.fillStyle = c.cor; ctx.fillRect(-4, -6, 8, 12); ctx.restore();
    }
    confetes = confetes.filter(c => c.y < A + 20);
    requestAnimationFrame(animar);
  })(antes);
}

/* ---------- Música (gerada no próprio navegador; melodias de domínio público) ---------- */
// Cada item é [nota, duração em tempos]. 0 = pausa.
const N = {G4:392,A4:440,B4:493.9,C5:523.3,D5:587.3,E5:659.3,F5:698.5,G5:784};
const jingle = 'E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,E5 1,D5 1,D5 1,E5 1,D5 2,G5 2,E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,G5 1,G5 1,F5 1,D5 1,C5 4,0 2';
const melodia = jingle.split(',').map(s => { const [n, d] = s.split(' '); return [N[n] || 0, +d]; });
const botaoMusica = document.getElementById('musica');
let audio, volume, relogio, indice = 0, proximo = 0, tocando = false;

function sino(freq, quando, dur) {
  [[1, .5], [2, .12], [3, .05]].forEach(([mult, forca]) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'sine'; o.frequency.value = freq * mult;
    g.gain.setValueAtTime(0, quando);
    g.gain.linearRampToValueAtTime(forca, quando + .015);
    g.gain.exponentialRampToValueAtTime(.001, quando + Math.max(dur, .35));
    o.connect(g).connect(volume); o.start(quando); o.stop(quando + Math.max(dur, .35));
  });
}
function agendar() {
  while (proximo < audio.currentTime + .3) {
    const [freq, tempos] = melodia[indice];
    const dur = tempos * .26;
    if (freq) sino(freq, proximo, dur);
    proximo += dur;
    indice = (indice + 1) % melodia.length;
  }
}
function musica(ligar) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  tocando = ligar;
  clearInterval(relogio);
  if (ligar) {
    audio = new Ctx();
    volume = audio.createGain(); volume.gain.value = .35; volume.connect(audio.destination);
    audio.resume();
    indice = 0; proximo = audio.currentTime + .1;
    agendar(); relogio = setInterval(agendar, 100);
  } else if (audio) { audio.close(); audio = null; }
  botaoMusica.setAttribute('aria-pressed', ligar);
  botaoMusica.querySelector('.rotulo').textContent = ligar ? 'Desligar música' : 'Ligar música';
}
botaoMusica.addEventListener('click', () => musica(!tocando));
// Pausa ao sair da aba
document.addEventListener('visibilitychange', () => { if (audio) document.hidden ? audio.suspend() : audio.resume(); });

/* ---------- Surpresa ---------- */
const abrir = document.getElementById('abrir'), cartao = document.getElementById('cartao');
abrir.addEventListener('click', () => {
  cartao.hidden = false;
  abrir.setAttribute('aria-expanded', 'true');
  abrir.textContent = 'Soltar mais confete 🎉';
  if (!menosMovimento) {
    for (let i = 0; i < 140; i++) confetes.push({
      x: L / 2, y: A * .65, vx: (Math.random() - .5) * 11, vy: -5 - Math.random() * 10, a: Math.random() * 6,
      cor: ['#c8102e','#f2c14e','#38d27a','#fff'][i % 4]
    });
  }
  cartao.focus({preventScroll: true});
  cartao.scrollIntoView({behavior: menosMovimento ? 'auto' : 'smooth', block: 'center'});
});

/* ---------- Foto ampliada (toque, deslize ou teclado) ---------- */
const fotos = [...document.querySelectorAll('.foto')];
const visor = document.getElementById('visor'), grande = document.getElementById('visor-img');
let atual = 0, toqueX = null;
function mostrar(i) {
  atual = (i + fotos.length) % fotos.length;
  grande.src = fotos[atual].dataset.grande;
  grande.alt = fotos[atual].querySelector('img').alt;
}
function fechar() {
  visor.hidden = true; document.body.style.overflow = '';
  fotos[atual].focus({preventScroll: true});
}
fotos.forEach((f, i) => f.addEventListener('click', () => {
  mostrar(i); visor.hidden = false; document.body.style.overflow = 'hidden';
  visor.querySelector('[data-acao="fechar"]').focus();
}));
visor.addEventListener('click', e => {
  const acao = e.target.dataset.acao;
  if (acao === 'anterior') mostrar(atual - 1);
  else if (acao === 'proxima') mostrar(atual + 1);
  else if (acao === 'fechar' || e.target === visor) fechar();
});
visor.addEventListener('touchstart', e => toqueX = e.touches.length === 1 ? e.touches[0].clientX : null, {passive: true});
visor.addEventListener('touchend', e => {
  if (toqueX === null) return;
  const dx = e.changedTouches[0].clientX - toqueX;
  if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
});
document.addEventListener('keydown', e => {
  if (visor.hidden) return;
  if (e.key === 'Escape') fechar();
  if (e.key === 'ArrowLeft') mostrar(atual - 1);
  if (e.key === 'ArrowRight') mostrar(atual + 1);
});
