// Il bottone «Esame» compare solo quando la fascia è uscita dallo schermo.
(() => {
  const fascia = document.querySelector('.esame-fascia'), fisso = document.querySelector('.esame-fisso');
  if (!fascia || !fisso) return;
  const aggiorna = () => { fisso.hidden = fascia.getBoundingClientRect().bottom > 80; };
  addEventListener('scroll', aggiorna, { passive: true });
  addEventListener('resize', aggiorna);
  aggiorna();
})();
