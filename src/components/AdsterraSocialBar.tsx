import { useEffect, useState } from 'react';

const SOCIAL_BAR_SRC = 'https://bauval.org/14/eb138cbfb7faea187ce6464d86445a13';
const SOCIAL_BAR_SCRIPT_ATTR = 'data-adsterra-social-bar';
const SOCIAL_BAR_NODE_ATTR = 'data-jc-socialbar-node';

function isInspectableBodyElement(node: Element): node is HTMLElement {
  if (!(node instanceof HTMLElement)) return false;
  if (node.id === 'root') return false;

  const tag = node.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'NOSCRIPT') {
    return false;
  }

  // Never alter Google Maps autocomplete/popups, Firebase Auth iframes, or Google Tag Manager nodes
  const className = typeof node.className === 'string' ? node.className : '';
  const id = node.id || '';
  const src = node.getAttribute('src') || '';

  if (
    className.includes('pac-container') ||
    className.includes('gm-') ||
    id.toLowerCase().includes('google') ||
    id.toLowerCase().includes('firebase') ||
    src.includes('google') ||
    src.includes('gstatic') ||
    src.includes('firebase')
  ) {
    return false;
  }

  return true;
}

function getMobileScaleOrigin(el: HTMLElement): string {
  const rect = el.getBoundingClientRect();
  const vw = window.innerWidth || 375;
  const vh = window.innerHeight || 667;

  const horizontal =
    rect.left + rect.width / 2 < vw * 0.42
      ? 'left'
      : rect.left + rect.width / 2 > vw * 0.58
        ? 'right'
        : 'center';

  const vertical = rect.top + rect.height / 2 < vh * 0.5 ? 'top' : 'bottom';
  return `${vertical} ${horizontal}`;
}

function applyCompactMobileStyle(el: HTMLElement, hiddenOnRoute: boolean): void {
  if (hiddenOnRoute) {
    el.style.setProperty('display', 'none', 'important');
    return;
  }

  el.style.removeProperty('display');

  const computed = window.getComputedStyle(el);
  if (computed.position !== 'fixed' && !el.hasAttribute(SOCIAL_BAR_NODE_ATTR)) {
    return;
  }

  el.setAttribute(SOCIAL_BAR_NODE_ATTR, 'true');

  const isMobile = window.innerWidth < 640;
  if (isMobile) {
    // Keep Social Bar compact (~75% size) on mobile and below sticky header/drawers (z-40)
    const origin = getMobileScaleOrigin(el);
    el.style.setProperty('transform-origin', origin, 'important');
    el.style.setProperty('transform', 'scale(0.75)', 'important');
    el.style.setProperty('max-width', 'calc(100vw - 16px)', 'important');
    el.style.setProperty('z-index', '35', 'important');

    // Avoid overlapping the bottom-right AI guide launcher if anchored near bottom-right
    if (origin === 'bottom right') {
      el.style.setProperty('margin-bottom', '52px', 'important');
    } else {
      el.style.removeProperty('margin-bottom');
    }
  } else {
    el.style.removeProperty('transform-origin');
    el.style.removeProperty('transform');
    el.style.removeProperty('max-width');
    el.style.removeProperty('margin-bottom');
    el.style.setProperty('z-index', '35', 'important');
  }
}

interface AdsterraSocialBarProps {
  disabled?: boolean;
}

export function AdsterraSocialBar({ disabled = false }: AdsterraSocialBarProps) {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [readyToLoad, setReadyToLoad] = useState(false);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Delay Social Bar slightly (especially on mobile) so initial reading & navigation aren't interrupted
  useEffect(() => {
    if (!isOnline || disabled || readyToLoad) return;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const delayMs = isMobile ? 7500 : 3500;
    const timer = window.setTimeout(() => setReadyToLoad(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [isOnline, disabled, readyToLoad]);

  // Inject script once ready & actively keep mobile Social Bar compact and unobtrusive
  useEffect(() => {
    if (!isOnline || !readyToLoad) return;

    const restyleAllInjected = () => {
      for (const child of Array.from(document.body.children)) {
        if (!isInspectableBodyElement(child)) continue;
        const computed = window.getComputedStyle(child);
        if (computed.position === 'fixed' || child.hasAttribute(SOCIAL_BAR_NODE_ATTR)) {
          applyCompactMobileStyle(child, disabled);
        }
      }
    };

    const observer = new MutationObserver(() => {
      // Wait a frame so inline/computed positioning from Adsterra settles before measuring
      window.requestAnimationFrame(restyleAllInjected);
    });
    observer.observe(document.body, { childList: true, subtree: false });

    window.addEventListener('resize', restyleAllInjected);

    if (!disabled) {
      const existing = document.querySelector<HTMLScriptElement>(
        `script[${SOCIAL_BAR_SCRIPT_ATTR}="true"]`
      );
      if (!existing) {
        const script = document.createElement('script');
        script.async = true;
        script.setAttribute('data-cfasync', 'false');
        script.setAttribute(SOCIAL_BAR_SCRIPT_ATTR, 'true');
        script.src = SOCIAL_BAR_SRC;
        script.onerror = () => script.remove();
        document.body.appendChild(script);
      }
    }

    restyleAllInjected();

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', restyleAllInjected);
    };
  }, [isOnline, readyToLoad, disabled]);

  return null;
}
