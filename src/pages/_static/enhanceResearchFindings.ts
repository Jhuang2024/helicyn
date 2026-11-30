export function enhanceResearchFindings(root: HTMLElement, reduce: boolean): () => void {
  const deck = root.querySelector<HTMLElement>('.findings-deck');
  const rotor = deck?.querySelector<HTMLElement>('.findings-deck__rotor');
  const controls = deck?.querySelector<HTMLElement>('.findings-deck__controls');
  if (reduce || !deck || !rotor || !controls) return () => {};

  const faces = Array.from(rotor.children);
  const [previous, next] = controls.querySelectorAll('button');
  const position = controls.querySelector('output');
  if (!previous || !next || !position || !faces.length) return () => {};

  let turn = 0;
  const show = () => {
    const index = ((turn % faces.length) + faces.length) % faces.length;
    rotor.style.setProperty('--deck-angle', `${-90 * turn}deg`);
    faces.forEach((face, i) => face.setAttribute('aria-hidden', String(i !== index)));
    position.textContent = `${index + 1} / ${faces.length}`;
  };
  const forward = () => { turn++; show(); };
  const backward = () => { turn--; show(); };
  deck.dataset.rotating = '';
  controls.hidden = false;
  show();
  next.addEventListener('click', forward);
  previous.addEventListener('click', backward);

  return () => {
    next.removeEventListener('click', forward);
    previous.removeEventListener('click', backward);
    delete deck.dataset.rotating;
    controls.hidden = true;
    rotor.style.removeProperty('--deck-angle');
    faces.forEach(face => face.removeAttribute('aria-hidden'));
  };
}
