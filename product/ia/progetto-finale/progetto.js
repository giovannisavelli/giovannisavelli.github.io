// Progetto finale · IA Interior: foto che si alternano, direzioni, catena dei requisiti, passi, spunte.
(() => {
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Foto dell'apertura: una ogni 4,5 secondi, con il nome del lavoro
  const foto = [...document.querySelectorAll('.pila img')];
  const nome = document.getElementById('pila-nome');
  let i = 0;
  if (!fermo && foto.length > 1) setInterval(() => {
    if (document.hidden) return;
    foto[i].classList.remove('su');
    i = (i + 1) % foto.length;
    foto[i].classList.add('su');
    nome.textContent = foto[i].alt.split(':')[0];
  }, 4500);

  // Direzioni del tema: un tocco mostra la prima domanda
  const domanda = document.querySelector('.dir-domanda');
  domanda.querySelector('span').classList.add('vuota');
  document.querySelectorAll('.dir-griglia button').forEach(b => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      document.querySelectorAll('.dir-griglia button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      domanda.innerHTML = '<span></span>';
      domanda.querySelector('span').textContent = b.dataset.q;
      domanda.classList.remove('cambia'); void domanda.offsetWidth; domanda.classList.add('cambia');
    });
  });

  // Catena dei requisiti
  const anelli = document.querySelector('.anelli');
  const bottoni = [...anelli.querySelectorAll('button')];
  const scheda = document.querySelector('.anello-scheda');
  const scegli = (b, conAnimazione = true) => {
    const n = bottoni.indexOf(b);
    bottoni.forEach((x, k) => {
      x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      x.parentElement.classList.toggle('acceso', k <= n);
    });
    anelli.style.setProperty('--fatto', n / (bottoni.length - 1));
    scheda.querySelector('.as-nome').textContent = b.textContent;
    scheda.querySelector('.as-dice').textContent = b.dataset.d;
    scheda.querySelector('.as-manca span').textContent = b.dataset.m;
    if (conAnimazione) { scheda.classList.remove('cambia'); void scheda.offsetWidth; scheda.classList.add('cambia'); }
  };
  bottoni.forEach(b => b.addEventListener('click', () => scegli(b)));
  scegli(bottoni[0], false);

  // Entrata allo scorrimento e passi del metodo che si accendono
  const daRivelare = document.querySelectorAll('section:not(.apertura) > *');
  if (!fermo && 'IntersectionObserver' in window) {
    daRivelare.forEach(el => el.classList.add('rivela'));
    const io = new IntersectionObserver(voci => voci.forEach(v => {
      if (v.isIntersecting) { v.target.classList.add('dentro', 'visto'); io.unobserve(v.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    daRivelare.forEach(el => io.observe(el));
    document.querySelectorAll('.passi li').forEach(li => io.observe(li));
  } else {
    document.querySelectorAll('.passi li').forEach(li => li.classList.add('visto'));
  }

  // Indice in alto: segna la parte che si sta leggendo
  const link = [...document.querySelectorAll('.indice a')];
  if ('IntersectionObserver' in window) {
    const sezioni = link.map(a => document.querySelector(a.hash)).filter(Boolean);
    const segna = () => {
      let attiva = null;
      sezioni.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .45) attiva = s; });
      link.forEach(a => a.classList.toggle('qui', !!attiva && a.hash === '#' + attiva.id));
    };
    const io2 = new IntersectionObserver(segna, { threshold: [0, .25, .5, .75, 1] });
    document.querySelectorAll('main > section').forEach(s => io2.observe(s));
  }

  // Solo per le revisioni: ?trova=frase apre la direzione o l'anello che la contiene e la mette in evidenza
  const trova = new URLSearchParams(location.search).get('trova');
  if (trova) {
    const t = trova.toLowerCase();
    const b = [...document.querySelectorAll('[data-q],[data-d]')].find(x =>
      [x.dataset.q, x.dataset.d, x.dataset.m, x.textContent].some(v => v && v.toLowerCase().includes(t)));
    if (b) {
      b.click();
      const box = b.dataset.q ? document.querySelector('.dir-domanda') : scheda;
      box.style.outline = '3px solid #f6e98a'; box.style.outlineOffset = '6px';
      setTimeout(() => box.scrollIntoView({ block: 'center' }), 300);
    }
  }

  // Spunte delle consegne, salvate su questo dispositivo
  document.querySelectorAll('.pdf').forEach(box => {
    const chiave = box.dataset.chiave;
    const caselle = [...box.querySelectorAll('input')];
    const conta = box.querySelector('.conta span');
    let salvate = [];
    try { salvate = JSON.parse(localStorage.getItem(chiave) || '[]'); } catch (e) {}
    caselle.forEach((c, k) => { c.checked = !!salvate[k]; });
    const aggiorna = () => {
      conta.textContent = caselle.filter(c => c.checked).length;
      try { localStorage.setItem(chiave, JSON.stringify(caselle.map(c => c.checked))); } catch (e) {}
    };
    caselle.forEach(c => c.addEventListener('change', aggiorna));
    aggiorna();
  });
})();
