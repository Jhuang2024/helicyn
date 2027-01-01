import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const SCENE_SELECTOR = [
  '.static-content > section:not(.hero, .pagehead) > .wrap',
  '.report-static h2',
  '.patchcard',
  '.authform',
  '.formsection',
  '.profile-form',
  '.portalcard',
  '.hirecard',
  '.cps-view',
  '.marketing-public .marketing-section',
].join(', ');

const ACTION_SELECTOR = 'button, a[href], summary';
const BURST_SELECTOR = 'button, summary, .btn, .navlink--cta';
const PHOTO_SELECTOR = '.physband__item, .rolecard__imgwrap';
const COMPACT_TOUCH = '(max-width: 767px) and (pointer: coarse)';
function useCompactTouch() {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' && !!window.matchMedia?.(COMPACT_TOUCH).matches);
  useEffect(() => {
    const media = window.matchMedia?.(COMPACT_TOUCH);
    if (!media) return;
    const update = () => setCompact(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return compact;
}

export function SiteMotion() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);
  const [routeBurst, setRouteBurst] = useState(0);
  const particles = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const compact = useCompactTouch();

  useEffect(() => {
    if (previous.current !== pathname && !reduce && !compact) setRouteBurst(count => count + 1);
    previous.current = pathname;
  }, [pathname, reduce, compact]);

  useEffect(() => {
    const main = document.getElementById('main');
    if (reduce || compact || !main || typeof IntersectionObserver === 'undefined') return;
    const seen = new WeakSet<Element>();
    const animated = new Set<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.setAttribute('data-scene-entrance', '');
        animated.add(target);
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    const observe = (el: Element) => {
      if (seen.has(el)) return;
      seen.add(el);
      observer.observe(el);
    };
    const scan = (el: Element) => {
      if (el.matches(SCENE_SELECTOR)) observe(el);
      el.querySelectorAll(SCENE_SELECTOR).forEach(observe);
    };
    scan(main);
    const changes = new MutationObserver(records => {
      for (const record of records) {
        record.addedNodes.forEach(node => { if (node instanceof Element) scan(node); });
        record.removedNodes.forEach(node => {
          if (!(node instanceof Element) || main.contains(node)) return;
          const remove = (el: Element) => { observer.unobserve(el); animated.delete(el); };
          if (node.matches(SCENE_SELECTOR)) remove(node);
          node.querySelectorAll(SCENE_SELECTOR).forEach(remove);
        });
      }
    });
    changes.observe(main, { childList: true, subtree: true });
    return () => {
      changes.disconnect();
      observer.disconnect();
      animated.forEach(el => el.removeAttribute('data-scene-entrance'));
    };
  }, [reduce, compact]);

  useEffect(() => {
    const main = document.getElementById('main');
    if (reduce || compact || !main) return;
    const fine = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    let tile: HTMLElement | null = null;
    let lens: HTMLSpanElement | null = null;
    let frame = 0;

    const clear = () => {
      cancelAnimationFrame(frame);
      lens?.remove();
      lens = null;
      tile = null;
    };
    const move = (event: PointerEvent) => {
      if (!fine.matches || event.pointerType === 'touch') return;
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>(PHOTO_SELECTOR) : null;
      if (tile !== next) {
        clear();
        const source = next?.querySelector('img');
        if (!next || !source?.complete || !source.naturalWidth) return;
        tile = next;
        lens = document.createElement('span');
        lens.className = 'site-photo-lens';
        lens.setAttribute('aria-hidden', 'true');
        const image = document.createElement('img');
        image.alt = '';
        image.className = source.className;
        image.src = source.currentSrc || source.src;
        lens.append(image);
        tile.append(lens);
      }
      if (!tile || !lens) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!tile || !lens) return;
        const bounds = tile.getBoundingClientRect();
        lens.style.setProperty('--lens-cursor', `${event.clientX - bounds.left}px ${event.clientY - bounds.top}px`);
      });
    };
    main.addEventListener('pointermove', move, { passive: true });
    main.addEventListener('pointerleave', clear);
    main.addEventListener('pointercancel', clear);
    fine.addEventListener('change', clear);
    return () => {
      clear();
      main.removeEventListener('pointermove', move);
      main.removeEventListener('pointerleave', clear);
      main.removeEventListener('pointercancel', clear);
      fine.removeEventListener('change', clear);
    };
  }, [pathname, reduce, compact]);

  useEffect(() => {
    const layer = particles.current;
    if (reduce || compact || !layer) return;

    const click = (event: MouseEvent) => {
      if (compact || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(ACTION_SELECTOR) : null;
      if (!target || !target.closest('.app-shell') || target.matches(':disabled, [aria-disabled="true"]')) return;

      if (typeof target.animate === 'function') {
        target.getAnimations().find(animation => animation.id === 'site-action')?.cancel();
        const feedback = target.animate([
          { scale: '1' },
          { scale: '.95', offset: .22 },
          { scale: '1.04', offset: .62 },
          { scale: '1' },
        ], { duration: 380, easing: 'ease-out' });
        feedback.id = 'site-action';
      }

      if (!target.matches(BURST_SELECTOR)) return;
      const bounds = target.getBoundingClientRect();
      const burst = document.createElement('span');
      burst.className = 'site-motion-burst';
      burst.style.left = `${event.detail ? event.clientX : bounds.left + bounds.width / 2}px`;
      burst.style.top = `${event.detail ? event.clientY : bounds.top + bounds.height / 2}px`;
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const particle = document.createElement('i');
        particle.style.setProperty('--particle-x', `${Math.round(Math.cos(angle) * 52)}px`);
        particle.style.setProperty('--particle-y', `${Math.round(Math.sin(angle) * 52)}px`);
        burst.append(particle);
      }
      burst.addEventListener('animationend', event => {
        if (event.target === burst) burst.remove();
      });
      layer.replaceChildren(burst);
    };

    document.addEventListener('click', click, true);
    return () => {
      document.removeEventListener('click', click, true);
      layer.replaceChildren();
    };
  }, [reduce, compact]);

  return (
    <div className="site-motion" aria-hidden="true">
      {!reduce && !compact && routeBurst > 0 && <div className="site-motion-tunnel" key={routeBurst} />}
      <div ref={particles} />
    </div>
  );
}
