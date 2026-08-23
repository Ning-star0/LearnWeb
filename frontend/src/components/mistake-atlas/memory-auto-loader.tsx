'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useTransition } from 'react';

export function MemoryAutoLoader({ nextHref }: { nextHref: string }) {
  const router = useRouter();
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const requestedHref = useRef<string | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || requestedHref.current === nextHref) return;
      requestedHref.current = nextHref;
      startTransition(() => router.replace(nextHref, { scroll: false }));
    }, { rootMargin: '900px 0px' });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [nextHref, router]);

  return <span ref={sentinelRef} aria-hidden className="block h-px w-full overflow-hidden opacity-0" />;
}
