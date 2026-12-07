'use client';

import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';

import { Logo } from '@/components/ui/logo';
import { Modal } from '@/components/ui/modal';
import { distance, duration, ease } from '@/lib/motion/tokens';
import { cn } from '@/lib/utils/cn';

import type { NavCategory } from './site-header';

type HeaderBarProps = {
  categories: NavCategory[];
  showAbout: boolean;
  showQuality: boolean;
};

function subscribeToScroll(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
}

/** True once the page has been scrolled, so the header can gain its border and shadow. */
function useScrolled(): boolean {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 8,
    () => false,
  );
}

const navLink =
  'type-label nav-underline inline-flex min-h-11 items-center gap-1 text-[0.9375rem] text-primary ' +
  'transition-colors duration-instant ease-move hover:text-brand aria-[current=page]:text-brand';

const iconButton =
  'inline-grid size-11 place-items-center rounded-md text-primary transition-colors duration-instant ease-move ' +
  'hover:bg-brand-soft hover:text-brand active:bg-brand-soft-pressed';

export function HeaderBar({ categories, showAbout, showQuality }: HeaderBarProps) {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const inProducts = pathname.startsWith('/products') || pathname.startsWith('/categories');
  // On a product page the phone header scrolls away so the section links can stick.
  const productDetail = /^\/products\/[^/]+$/.test(pathname);
  const links = [
    showAbout ? { href: '/about', label: 'About' } : null,
    showQuality ? { href: '/quality', label: 'Quality' } : null,
    { href: '/contact', label: 'Contact' },
  ].filter((link) => link !== null);

  return (
    <header
      className={cn(
        'site-header play-rise z-40 border-b bg-surface/95 backdrop-blur-md transition-[border-color,box-shadow] duration-fast ease-move',
        productDetail ? 'max-lg:static lg:sticky lg:top-0' : 'sticky top-0',
        scrolled ? 'border-default shadow-resting' : 'border-transparent',
      )}
    >
      <div className="container-page flex h-(--header-height) items-center justify-between gap-6">
        <Link href="/" className="-mx-1 rounded-sm px-1 py-1" aria-label="Scinrex Pharma home">
          <Logo title="" className="h-8 lg:h-10" />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            <li>
              <ProductsMenu categories={categories} active={inProducts} />
            </li>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={navLink} aria-current={pathname === link.href ? 'page' : undefined}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/products#search" className={iconButton} aria-label="Search products">
            <Search className="size-5.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className={cn(iconButton, 'lg:hidden')}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Modal
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        label="Menu"
        placement="end"
        panelClassName="flex w-[min(22rem,88vw)] flex-col bg-surface shadow-overlay"
      >
        <DrawerContent
          categories={categories}
          links={links}
          pathname={pathname}
          onNavigate={() => setDrawerOpen(false)}
        />
      </Modal>
    </header>
  );
}

/* ---------- Desktop: Products disclosure menu ---------- */

function ProductsMenu({ categories, active }: { categories: NavCategory[]; active: boolean }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close on a press outside the menu.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        // Close when keyboard focus leaves the menu.
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={cn(navLink, (active || open) && 'text-brand')}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        Products
        <ChevronDown
          className={cn('size-4 transition-transform duration-fast ease-move', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <m.div
            id={panelId}
            className="absolute start-1/2 top-full z-50 mt-3 w-72 -translate-x-1/2 rounded-lg border border-default bg-surface p-2 shadow-overlay"
            initial={{ opacity: 0, y: distance.menu }}
            animate={{ opacity: 1, y: 0, transition: { duration: duration.fast, ease: ease.enter } }}
            exit={{ opacity: 0, y: distance.menu, transition: { duration: duration.instant, ease: ease.exit } }}
          >
            <ul>
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="type-label flex min-h-11 items-center rounded-md px-3 text-[0.9375rem] text-primary transition-colors duration-instant hover:bg-brand-soft hover:text-brand"
                    onClick={() => setOpen(false)}
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li className={cn(categories.length > 0 && 'mt-1 border-t border-default pt-1')}>
                <Link
                  href="/products"
                  className="type-label flex min-h-11 items-center rounded-md px-3 text-[0.9375rem] text-brand transition-colors duration-instant hover:bg-brand-soft"
                  onClick={() => setOpen(false)}
                >
                  All products
                </Link>
              </li>
            </ul>
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Phone and tablet: drawer ---------- */

const drawerRow =
  'type-label flex min-h-12 items-center rounded-md px-3 text-base text-primary transition-colors duration-instant ' +
  'hover:bg-brand-soft hover:text-brand active:bg-brand-soft-pressed aria-[current=page]:text-brand';

function DrawerContent({
  categories,
  links,
  pathname,
  onNavigate,
}: {
  categories: NavCategory[];
  links: { href: string; label: string }[];
  pathname: string;
  onNavigate: () => void;
}) {
  const current = (href: string) => (pathname === href ? 'page' : undefined);

  return (
    <>
      <div className="flex h-(--header-height) shrink-0 items-center justify-between border-b border-default ps-5 pe-3">
        <Logo title="" className="h-8" />
        <button type="button" className={iconButton} aria-label="Close menu" onClick={onNavigate}>
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
        <p className="type-caption px-3 pb-2 text-muted">Products</p>
        <ul>
          <li>
            <Link href="/products" className={drawerRow} aria-current={current('/products')} onClick={onNavigate}>
              All products
            </Link>
          </li>
          {categories.map((category) => {
            const href = `/categories/${category.slug}`;
            return (
              <li key={category.slug}>
                <Link href={href} className={drawerRow} aria-current={current(href)} onClick={onNavigate}>
                  {category.name}
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="type-caption mt-4 border-t border-default px-3 pt-5 pb-2 text-muted">Company</p>
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={drawerRow} aria-current={current(link.href)} onClick={onNavigate}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
