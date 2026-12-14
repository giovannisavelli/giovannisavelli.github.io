/* Lezione 3 · animazione «Come ingrandisce Photoshop» (9/12/2026).
   Un solo esempio generico, senza i nomi dei metodi (deciso da Giovanni il 9/12: li spiega lui in aula). I pixel si allontanano, in mezzo restano dei vuoti,
   e ogni metodo li riempie a modo suo. Ogni passo descrive una riga di caselle: i pixel con lo stesso id
   si spostano da un passo all'altro, così si vede il movimento. */
(function () {
  const fig = document.getElementById('px-anim');
  if (!fig) return;
  const tela = fig.querySelector('.px-tela');
  const passoT = fig.querySelector('.glo-passo');
  const fraseT = fig.querySelector('.glo-frase');
  const btn = n => fig.querySelector('[data-glo="' + n + '"]');
  const btnScene = [...fig.querySelectorAll('[data-px-scena]')];

  const R = '#c8342b', W = '#e4ded3', P = '#dc9189', R2 = '#7d1812', W2 = '#ffffff', V = null; // V = vuoto
  const sw = c => '<i style="background:' + c + '"></i>';

  // ogni passo: frase, celle [id, colore, opzioni], etichette, frecce [da id, a id], conto
  const SCENE = {
    bilineare: [
      { f: 'Due pixel uno accanto all’altro: uno rosso e uno bianco.',
        c: [['a', R], ['b', W]], e: { a: 'rosso', b: 'bianco' } },
      { f: 'Vogliamo l’immagine più grande. Photoshop allontana i pixel.',
        c: [['a', R], ['n1', V], ['b', W]], e: { a: 'rosso', b: 'bianco' } },
      { f: 'In mezzo resta un vuoto: un pixel che nell’originale non c’era. Di che colore farlo?',
        c: [['a', R], ['n1', V, 'q'], ['b', W]], e: { a: 'rosso', b: 'bianco' } },
      { f: 'Photoshop guarda i colori vicini: a sinistra il rosso, a destra il bianco.',
        c: [['a', R, 'g'], ['n1', V, 'q'], ['b', W, 'g']], e: { a: 'rosso', b: 'bianco' }, fr: [['a', 'n1'], ['b', 'n1']] },
      { f: 'E li mescola: nasce un rosa, a metà strada tra i due.',
        c: [['a', R], ['n1', P], ['b', W]], e: { a: 'rosso', b: 'bianco' }, k: sw(R) + ' rosso + ' + sw(W) + ' bianco, a metà = ' + sw(P) + ' rosa' },
      { f: 'Su una foto lo fa per ogni pixel nuovo, milioni di volte.',
        c: [['a', R], ['b', W], ['c', R]], e: {}, k: 'originale: 3 pixel' },
      { f: 'I colori si sfumano, ma non nasce nessun dettaglio nuovo. Per questo l’immagine ingrandita è più grande ma più morbida, quasi sfocata.',
        c: [['a', R], ['n1', P], ['b', W], ['n2', P], ['c', R]], e: {}, k: 'ingrandita: 5 pixel, 2 nuovi' }
    ]
  };

  // un elemento per ogni id, riusato tra i passi così si muove invece di riapparire
  const pool = {}, etichette = {}, frecce = [];
  function pixel(id) {
    if (!pool[id]) { const d = document.createElement('div'); d.className = 'px'; d.innerHTML = '<span>?</span>'; d.style.opacity = 0; tela.appendChild(d); pool[id] = d; }
    return pool[id];
  }
  function etichetta(id) {
    if (!etichette[id]) { const d = document.createElement('div'); d.className = 'px-etichetta'; d.style.opacity = 0; tela.appendChild(d); etichette[id] = d; }
    return etichette[id];
  }
  const conto = document.createElement('div'); conto.className = 'px-conto'; tela.appendChild(conto);

  let scena = 'bilineare', passo = 0, timer = null;

  function disegna() {
    const passi = SCENE[scena], st = passi[passo];
    const W_ = tela.clientWidth, H = tela.clientHeight;
    const tot = st.c.length, s = Math.min(92, W_ / Math.max(6.2, tot + 1.2));
    const y = H / 2 - s / 2 - 10;
    const x = i => W_ / 2 - (tot * s) / 2 + i * s;
    const dove = {};
    const usati = new Set();
    st.c.forEach(([id, col, opz], i) => {
      const d = pixel(id); usati.add(id); dove[id] = x(i);
      d.style.width = d.style.height = s + 'px';
      d.style.transform = 'translate(' + x(i) + 'px,' + y + 'px)';
      d.style.opacity = 1;
      d.style.backgroundColor = col || 'transparent';
      d.classList.toggle('px-vuoto', !col);
      d.classList.toggle('domanda', opz === 'q');
      d.classList.toggle('guardato', opz === 'g');
    });
    Object.keys(pool).forEach(id => { if (!usati.has(id)) pool[id].style.opacity = 0; });

    Object.keys(etichette).forEach(id => { if (!st.e[id]) etichette[id].style.opacity = 0; });
    Object.keys(st.e).forEach(id => {
      const t = etichetta(id); t.textContent = st.e[id];
      t.style.left = (dove[id] + s / 2) + 'px'; t.style.top = (y - 28) + 'px'; t.style.opacity = 1;
    });

    frecce.forEach(f => f.remove()); frecce.length = 0;
    (st.fr || []).forEach(([da, a], i) => {
      const f = document.createElement('div'); f.className = 'px-freccia';
      const x1 = dove[da] + s / 2, x2 = dove[a] + s / 2, sx = Math.min(x1, x2);
      f.style.left = sx + 'px'; f.style.width = Math.max(10, Math.abs(x2 - x1) - 6) + 'px';
      f.style.top = (y + s + 14 + i * 10) + 'px';
      if (x2 < x1) { f.classList.add('px-freccia-inv'); f.style.left = (sx + 6) + 'px'; }
      tela.appendChild(f); frecce.push(f);
    });

    conto.innerHTML = st.k || '';
    conto.style.top = (y + s + (st.fr ? 40 : 18)) + 'px';
    conto.style.opacity = st.k ? 1 : 0;

    passoT.textContent = (passo + 1) + ' / ' + passi.length;
    fraseT.textContent = st.f;
    btn('indietro').disabled = passo === 0;
    btn('avanti').disabled = passo === passi.length - 1;
    btnScene.forEach(b => b.setAttribute('aria-pressed', b.dataset.pxScena === scena ? 'true' : 'false'));
  }

  function ferma() { clearInterval(timer); timer = null; btn('play').textContent = '▶ Play'; }
  function vai(n) { passo = Math.max(0, Math.min(SCENE[scena].length - 1, n)); disegna(); }
  btn('play').addEventListener('click', () => {
    if (timer) return ferma();
    if (passo === SCENE[scena].length - 1) vai(0);
    btn('play').textContent = '❚❚ Pausa';
    timer = setInterval(() => { if (passo >= SCENE[scena].length - 1) return ferma(); vai(passo + 1); }, 4200);
  });
  btn('avanti').addEventListener('click', () => { ferma(); vai(passo + 1); });
  btn('indietro').addEventListener('click', () => { ferma(); vai(passo - 1); });
  btn('dacapo').addEventListener('click', () => { ferma(); vai(0); });
  btnScene.forEach(b => b.addEventListener('click', () => {
    ferma(); scena = b.dataset.pxScena;
    // si riparte da zero: i pixel della scena prima non devono scivolare nella nuova
    [pool, etichette].forEach(o => Object.keys(o).forEach(k => { o[k].remove(); delete o[k]; }));
    vai(0);
  }));
  new ResizeObserver(disegna).observe(tela); // la scheda Appunti è nascosta all'apertura
  disegna();
})();
