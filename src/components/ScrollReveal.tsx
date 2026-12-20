import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  /** Minimum height reserved before the section loads so the footer never jumps up. */
  minHeightClass?: string;
  /** Margin around the viewport to start loading/revealing just before the user reaches it. */
  rootMargin?: string;
  /** When true, children are only mounted once scrolled near the viewport. */
  lazyMount?: boolean;
}

export function ScrollReveal({
  children,
  className = '',
  minHeightClass = '',
  rootMargin = '180px 0px',
  lazyMount = false,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    return typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  return (
    <div
      ref={ref}
      className={`${minHeightClass} ${className} jc-scroll-reveal ${visible ? 'is-revealed' : ''}`.trim()}
    >
      {!lazyMount || visible ? children : null}
    </div>
  );
}
