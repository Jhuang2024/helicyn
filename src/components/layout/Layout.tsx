import { Suspense, useEffect, useRef } from 'react';
import { useLocale } from '@/app/i18n/locale';
import { Outlet, useLocation } from 'react-router-dom';
import { Nav } from './Nav';
import { Footer } from './Footer';
import { ScrollProgress } from './ScrollProgress';
import { SiteMotion } from './SiteMotion';
import { SitePointerGlow } from '@/components/common/SitePointerGlow';

/** Resets scroll position on route change (except when navigating to an anchor). */
function useScrollRestoration() {
  const { pathname, hash, key } = useLocation();
  // Repeated clicks on the same anchor must also scroll, without resetting query-only navigation.
  const anchorKey = hash ? key : '';
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current !== pathname) document.getElementById('main')?.focus({ preventScroll: true });
    previousPath.current = pathname;
    if (!hash) { window.scrollTo(0, 0); return; }
    let id: string;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const scrollToAnchor = () => {
      const target = document.getElementById(id);
      if (!target) return false;
      // The investor section and its page entrance use scale/translation.
      // Use the stable layout position instead of a transformed bounding box.
      if (pathname === '/' && id === 'investors' && target instanceof HTMLElement) {
        let top = 0;
        for (let node: HTMLElement | null = target; node; node = node.offsetParent as HTMLElement | null) {
          top += node.offsetTop;
        }
        const gap = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        const navHeight = document.querySelector('header.nav')?.getBoundingClientRect().height ?? 68;
        window.scrollTo({ top: Math.max(0, top - navHeight - gap), behavior: 'auto' });
      } else {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      return true;
    };
    if (scrollToAnchor()) return;
    // Lazy routes/report fetches can mount the anchor after the location changes.
    const observer = new MutationObserver(() => { if (scrollToAnchor()) observer.disconnect(); });
    observer.observe(document.getElementById('main') ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, hash, anchorKey]);
}

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <span className="route-fallback__spinner" aria-hidden="true" />
      <span className="mono">Loading…</span>
    </div>
  );
}

/**
 * The app shell shared by every route: skip link, pointer backdrop, scroll
 * progress, header, the routed page, and footer. The SitePointerGlow is mounted
 * here exactly once so a single global pointer listener serves all routes.
 */
export function Layout() {
  useLocale();
  useScrollRestoration();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SitePointerGlow />
      <SiteMotion />
      <ScrollProgress />
      <div className="app-shell">
        <Nav />
        <main id="main" className="app-main" tabIndex={-1}>
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
      </div>
    </>
  );
}
