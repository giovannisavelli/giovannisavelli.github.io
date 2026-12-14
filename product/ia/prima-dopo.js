/* Lezione 3 · esempi prima e dopo degli enhancer (9/12/2026).
   Ogni miniatura .ba-card[data-ba] apre una finestra grande con uno slider:
   enhancer/<id>-prima.jpg sotto e enhancer/<id>-dopo.jpg sopra, stessa grandezza. */
(() => {
  const carte = [...document.querySelectorAll('.ba-card[data-ba]')];
  if (!carte.length) return;
  const over = document.createElement('div');
  over.className = 'ba-over';
  over.setAttribute('role', 'dialog'); over.setAttribute('aria-modal', 'true'); over.setAttribute('aria-label', 'Prima e dopo');
  over.innerHTML = `
    <div class="ba-testa"><div><h3></h3><p></p></div>
      <div class="ba-tasti"><button type="button" class="ba-zoom" data-s="3" aria-pressed="false">Zoom 3×</button><button type="button" class="ba-zoom" data-s="5" aria-pressed="false">Zoom 5×</button><button type="button" class="ba-chiudi">Chiudi ✕</button></div></div>
    <div class="ba-quadro">
      <div class="ba-strato"><div class="ba-vista"><img class="ba-dopo" alt="Dopo"></div></div>
      <div class="ba-strato p"><div class="ba-vista"><img class="ba-prima" alt="Prima"></div></div>
      <div class="ba-riga"></div><span class="ba-eti s">Prima</span><span class="ba-eti d">Dopo</span></div>
    <button type="button" class="ba-freccia sx" aria-label="Immagine precedente">‹</button>
    <button type="button" class="ba-freccia dx" aria-label="Immagine successiva">›</button>`;
  document.body.append(over);
  const q = s => over.querySelector(s);
  const quadro = q('.ba-quadro'), viste = over.querySelectorAll('.ba-vista'), zbs = over.querySelectorAll('.ba-zoom'), dopo = q('.ba-dopo'), prima = q('.ba-prima');
  let gruppo = [], att = 0, zoom = false, prec = null;

  const misura = () => {
    if (!dopo.naturalWidth) return;
    const r = dopo.naturalWidth / dopo.naturalHeight, piccolo = innerWidth < 700;
    let w = innerWidth - (piccolo ? 20 : 144), h = w / r;
    const maxH = innerHeight - (piccolo ? 170 : 110);
    if (h > maxH) { h = maxH; w = h * r; }
    quadro.style.width = w + 'px'; quadro.style.height = h + 'px';
  };
  // zoom: l'immagine resta ferma; ci si sposta trascinando (lontano dalla riga bianca)
  let tx = 0, ty = 0;
  let S = 3;
  const applica = (anima) => viste.forEach(v => {
    v.style.transition = anima ? '' : 'none';
    v.style.transformOrigin = '0 0';
    v.style.transform = zoom ? `translate(${tx}px, ${ty}px) scale(${S})` : '';
  });
  const limita = () => {
    const w = quadro.clientWidth, h = quadro.clientHeight;
    tx = Math.min(0, Math.max(w * (1 - S), tx)); ty = Math.min(0, Math.max(h * (1 - S), ty));
  };
  const setZoom = (z, px, py) => {
    zoom = z; zbs.forEach(b => b.setAttribute('aria-pressed', z && +b.dataset.s === S));
    if (z) {
      const w = quadro.clientWidth, h = quadro.clientHeight;
      px = px ?? w / 2; py = py ?? h / 2;
      tx = px * (1 - S); ty = py * (1 - S); limita();
    }
    quadro.style.cursor = z ? 'grab' : '';
    applica(true);
  };
  const mostra = i => {
    att = (i + gruppo.length) % gruppo.length;
    const c = gruppo[att], id = c.dataset.ba;
    q('h3').textContent = c.dataset.baTitolo; q('.ba-testa p').textContent = c.dataset.baImp;
    setZoom(false); quadro.style.setProperty('--x', '50%');
    dopo.onload = misura;
    dopo.src = `enhancer/${id}-dopo.jpg`; prima.src = `enhancer/${id}-prima.jpg`;
    const una = gruppo.length < 2;
    q('.ba-freccia.sx').hidden = una; q('.ba-freccia.dx').hidden = una;
  };
  const apri = carta => {
    prec = document.activeElement;
    gruppo = [...carta.closest('.ba-griglia').querySelectorAll('.ba-card[data-ba]')];
    mostra(gruppo.indexOf(carta));
    over.classList.add('aperta'); document.documentElement.style.overflow = 'hidden';
    zbs[0].focus();
  };
  const chiudi = () => { over.classList.remove('aperta'); document.documentElement.style.overflow = ''; prec && prec.focus(); };

  let modo = null, sx = 0, sy = 0, stx = 0, sty = 0;
  const pos = e => { const r = quadro.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const riga = x => quadro.style.setProperty('--x', Math.max(0, Math.min(100, x / quadro.clientWidth * 100)) + '%');
  quadro.addEventListener('pointerdown', e => {
    const [x, y] = pos(e);
    const xr = parseFloat(quadro.style.getPropertyValue('--x') || '50') / 100 * quadro.clientWidth;
    // senza zoom si trascina sempre la riga; con lo zoom la riga si prende vicino, altrove si sposta l'immagine
    modo = (!zoom || Math.abs(x - xr) < 28) ? 'riga' : 'sposta';
    sx = x; sy = y; stx = tx; sty = ty;
    quadro.setPointerCapture(e.pointerId);
    if (modo === 'riga') riga(x); else quadro.style.cursor = 'grabbing';
  });
  quadro.addEventListener('pointermove', e => {
    if (!modo) return;
    const [x, y] = pos(e);
    if (modo === 'riga') riga(x);
    else { tx = stx + (x - sx); ty = sty + (y - sy); limita(); applica(false); }
  });
  const fine = () => { modo = null; if (zoom) quadro.style.cursor = 'grab'; };
  quadro.addEventListener('pointerup', fine);
  quadro.addEventListener('pointercancel', fine);
  // doppio clic: ingrandisce proprio su quel punto (o torna intera)
  quadro.addEventListener('dblclick', e => { const [x, y] = pos(e); setZoom(!zoom, x, y); });
  zbs.forEach(b => b.onclick = () => { const n = +b.dataset.s; if (zoom && S === n) { setZoom(false); return; } S = n; setZoom(true); });
  q('.ba-chiudi').onclick = chiudi;
  q('.ba-freccia.sx').onclick = () => mostra(att - 1);
  q('.ba-freccia.dx').onclick = () => mostra(att + 1);
  over.addEventListener('click', e => { if (e.target === over) chiudi(); });
  addEventListener('resize', () => { if (over.classList.contains('aperta')) { misura(); if (zoom) { limita(); applica(false); } } });
  addEventListener('keydown', e => {
    if (!over.classList.contains('aperta')) return;
    if (e.key === 'Escape') chiudi();
    else if (e.key === 'ArrowRight' && gruppo.length > 1) mostra(att + 1);
    else if (e.key === 'ArrowLeft' && gruppo.length > 1) mostra(att - 1);
    else if (e.key === 'z' || e.key === 'Z') { S = 3; setZoom(!zoom); }
  });
  carte.forEach(c => c.addEventListener('click', () => apri(c)));
})();
