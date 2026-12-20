/**
 * Immediately jumps the window to the top (y = 0) bypassing global CSS
 * `scroll-behavior: smooth` so route transitions and tab switches never stall
 * on the footer or clamp at the bottom on mobile browsers.
 */
export function scrollToTopInstant(): void {
  if (typeof window === 'undefined') return;
  const html = document.documentElement;
  const prevBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  html.scrollTop = 0;
  document.body.scrollTop = 0;
  window.requestAnimationFrame(() => {
    html.style.scrollBehavior = prevBehavior;
  });
}
