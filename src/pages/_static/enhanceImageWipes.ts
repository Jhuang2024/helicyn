export function enhanceImageWipes(root: HTMLElement, reduce: boolean): () => void {
  const images = root.querySelectorAll<HTMLElement>('.rolecard__imgwrap, img[src^="/report-assets/"]');
  if (reduce || !images.length || typeof IntersectionObserver === 'undefined') return () => {};

  const loads = new AbortController();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const reveal = () => target.setAttribute('data-image-wipe', '');
      if (target instanceof HTMLImageElement && !target.complete) {
        target.addEventListener('load', reveal, { once: true, signal: loads.signal });
      } else {
        reveal();
      }
    }
  }, { threshold: .12 });
  images.forEach(image => observer.observe(image));

  return () => {
    observer.disconnect();
    loads.abort();
    images.forEach(image => image.removeAttribute('data-image-wipe'));
  };
}
