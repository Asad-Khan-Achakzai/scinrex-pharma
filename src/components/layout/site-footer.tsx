import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Link from 'next/link';

import { Reveal } from '@/components/motion/reveal';
import { Logo } from '@/components/ui/logo';
import { getAvailablePages, getCategories, getSiteSettings } from '@/lib/content/repository';
import { telHref, whatsappHref } from '@/lib/utils/links';

const heading = 'type-caption text-on-inverse-muted';
const link =
  'inline-flex min-h-11 items-center text-[0.9375rem] text-white/90 underline-offset-4 transition-colors duration-instant hover:text-white hover:underline md:min-h-9';

export async function SiteFooter() {
  const [site, categories, pages] = await Promise.all([getSiteSettings(), getCategories(), getAvailablePages()]);
  const { contact, social } = site;
  const year = new Date().getFullYear();

  const companyLinks = [
    pages.about ? { href: '/about', label: 'About' } : null,
    pages.quality ? { href: '/quality', label: 'Quality' } : null,
    { href: '/contact', label: 'Contact' },
  ].filter((item) => item !== null);

  const legalLinks = [
    pages['privacy-policy'] ? { href: '/privacy-policy', label: 'Privacy policy' } : null,
    pages.terms ? { href: '/terms', label: 'Terms of use' } : null,
  ].filter((item) => item !== null);

  return (
    <footer className="on-dark bg-inverse text-white">
      <div className="container-page grid gap-x-8 gap-y-10 py-14 md:grid-cols-2 lg:grid-cols-12 lg:py-16">
        {/* Company */}
        <Reveal className="lg:col-span-5" index={0}>
        <div>
          <Logo variant="reversed" className="h-10" />
          {site.description ? <p className="type-small mt-5 max-w-sm text-on-inverse-muted">{site.description}</p> : null}
          {contact.addressLines.length > 0 ? (
            <address className="type-small mt-5 flex gap-2.5 text-white/90 not-italic">
              <MapPin className="mt-0.5 size-4.5 shrink-0 text-accent" aria-hidden="true" />
              <span>
                {contact.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </span>
            </address>
          ) : null}
        </div>
        </Reveal>

        {/* Products */}
        <Reveal className="lg:col-span-3" index={1}>
        <nav aria-label="Products">
          <h2 className={heading}>Products</h2>
          <ul className="mt-3">
            <li>
              <Link href="/products" className={link}>
                All products
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={`/categories/${category.slug}`} className={link}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        </Reveal>

        {/* Company links */}
        <Reveal className="lg:col-span-2" index={2}>
        <nav aria-label="Company">
          <h2 className={heading}>Company</h2>
          <ul className="mt-3">
            {companyLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        </Reveal>

        {/* Contact and social: each line appears only when the company has supplied it. */}
        {contact.phone || contact.email || contact.whatsapp || social.length > 0 ? (
          <div className="lg:col-span-2">
            <h2 className={heading}>Get in touch</h2>
            <ul className="mt-3">
              {contact.phone ? (
                <li>
                  <a href={telHref(contact.phone)} className={`${link} gap-2`}>
                    <Phone className="size-4 text-accent" aria-hidden="true" />
                    {contact.phone}
                  </a>
                </li>
              ) : null}
              {contact.email ? (
                <li>
                  <a href={`mailto:${contact.email}`} className={`${link} gap-2 break-all`}>
                    <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {contact.whatsapp ? (
                <li>
                  <a href={whatsappHref(contact.whatsapp)} className={`${link} gap-2`} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="size-4 text-accent" aria-hidden="true" />
                    WhatsApp
                  </a>
                </li>
              ) : null}
              {social.map((item) => (
                <li key={item.url}>
                  <a href={item.url} className={link} target="_blank" rel="noopener noreferrer">
                    {item.platform}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <Reveal>
      <div className="border-t border-inverse">
        <div className="container-page flex flex-col gap-3 py-6 md:flex-row md:items-center md:justify-between">
          <p className="type-small text-on-inverse-muted">
            © {year} {site.legalName ?? site.name}. All rights reserved.
          </p>
          {legalLinks.length > 0 ? (
            <ul className="flex flex-wrap gap-x-6">
              {legalLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={`${link} text-sm`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {site.footerDisclaimer ? (
          <div className="container-page pb-8">
            <p className="type-small max-w-4xl text-on-inverse-muted">{site.footerDisclaimer}</p>
          </div>
        ) : null}
      </div>
      </Reveal>
    </footer>
  );
}
