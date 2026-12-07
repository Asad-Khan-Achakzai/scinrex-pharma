'use client';

import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode } from 'react';

import { Reveal } from '@/components/motion/reveal';
import { cn } from '@/lib/utils/cn';

type InfoSectionProps = {
  /** Anchor used by the jump navigation. */
  id: string;
  title: string;
  /**
   * Collapsible on phones, where it starts closed. From 768px the section is
   * always open. The content stays in the markup either way.
   */
  collapsibleOnPhone?: boolean;
  children: ReactNode;
};

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/**
 * One information section of the product page (plan Sections 5.4 and 5.7).
 * Core sections are always open; secondary ones collapse on phones.
 */
export function InfoSection({ id, title, collapsibleOnPhone = false, children }: InfoSectionProps) {
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const panelId = useId();

  // Following a jump link to a collapsed section opens it.
  useEffect(() => {
    if (!collapsibleOnPhone) return;
    const openIfTargeted = () => {
      if (window.location.hash === `#${id}`) setOpen(true);
    };
    const unsubscribe = subscribeToHash(openIfTargeted);
    const frame = requestAnimationFrame(openIfTargeted);
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
    };
  }, [collapsibleOnPhone, id]);

  return (
    <section id={id} aria-labelledby={headingId} className="border-t border-default py-8 first:border-t-0 md:py-10">
      <Reveal quiet>
      <h2 id={headingId} className="type-h3 text-primary">
        {collapsibleOnPhone ? (
          <>
            <span className="max-md:hidden">{title}</span>
            <button
              type="button"
              className="-my-2 flex min-h-12 w-full items-center justify-between gap-4 text-start md:hidden"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
            >
              {title}
              <ChevronDown
                className={cn(
                  'size-5 shrink-0 text-secondary transition-transform duration-fast ease-move',
                  open && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </button>
          </>
        ) : (
          title
        )}
      </h2>
      <div
        id={panelId}
        className="collapsible"
        data-collapsible={collapsibleOnPhone ? 'phone' : undefined}
        data-open={collapsibleOnPhone ? open : undefined}
      >
        <div>
          <div className="pt-5">{children}</div>
        </div>
      </div>
      </Reveal>
    </section>
  );
}
