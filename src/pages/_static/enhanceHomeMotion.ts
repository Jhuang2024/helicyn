export function enhanceHomeMotion(root: HTMLElement, reducedMotion: boolean): () => void {
  const hero = root.querySelector<HTMLElement>('.hero');
  const photo = hero?.querySelector<HTMLElement>('.hero__photo');
  const fieldToggle = hero?.querySelector<HTMLButtonElement>('.hero__field-toggle');
  const card = root.querySelector<HTMLElement>('.hero__scene-rotor');
  const front = card?.querySelector<HTMLElement>('.hero__scene-front');
  const back = card?.querySelector<HTMLElement>('.hero__scene-back');
  const cardToggle = root.querySelector<HTMLButtonElement>('.hero__scene-toggle');
  if (!hero || !photo || !fieldToggle || !card || !front || !back || !cardToggle) return () => {};

  const finePointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  let frame = 0;

  const clearReveal = () => {
    cancelAnimationFrame(frame);
    delete photo.dataset.tracking;
  };
  const moveReveal = (event: PointerEvent) => {
    if (reducedMotion || !finePointer.matches || event.pointerType === 'touch' || hero.hasAttribute('data-field-open')) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const { left, top } = hero.getBoundingClientRect();
      photo.style.setProperty('--field-cursor', `${event.clientX - left}px ${event.clientY - top}px`);
      photo.dataset.tracking = '';
    });
  };
  const toggleField = () => {
    clearReveal();
    const open = hero.toggleAttribute('data-field-open');
    fieldToggle.setAttribute('aria-pressed', String(open));
  };
  const toggleCard = () => {
    const flipped = card.toggleAttribute('data-flipped');
    cardToggle.setAttribute('aria-pressed', String(flipped));
    front.setAttribute('aria-hidden', String(flipped));
    back.setAttribute('aria-hidden', String(!flipped));
  };

  fieldToggle.hidden = false;
  cardToggle.hidden = false;
  hero.addEventListener('pointermove', moveReveal, { passive: true });
  hero.addEventListener('pointerleave', clearReveal);
  hero.addEventListener('pointercancel', clearReveal);
  finePointer.addEventListener('change', clearReveal);
  fieldToggle.addEventListener('click', toggleField);
  cardToggle.addEventListener('click', toggleCard);

  return () => {
    clearReveal();
    hero.removeEventListener('pointermove', moveReveal);
    hero.removeEventListener('pointerleave', clearReveal);
    hero.removeEventListener('pointercancel', clearReveal);
    finePointer.removeEventListener('change', clearReveal);
    fieldToggle.removeEventListener('click', toggleField);
    cardToggle.removeEventListener('click', toggleCard);
  };
}
