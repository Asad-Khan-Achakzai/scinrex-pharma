import type { SiteSettings } from '@/lib/content/schemas';

type TrustStripProps = {
  items: SiteSettings['trustItems'];
};

/** Verifiable facts under the hero. Omitted entirely when the list is empty. */
export function TrustStrip({ items }: TrustStripProps) {
  if (items.length === 0) return null;

  return (
    <section aria-label="Company credentials" className="border-y border-default bg-brand text-on-brand">
      <div className="container-page py-6 md:py-7">
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 md:justify-start md:gap-x-14">
          {items.map((item) => (
            <li key={item.label} className="text-center md:text-start">
              <p className="font-heading text-lg font-semibold tracking-tight md:text-xl">{item.label}</p>
              {item.detail ? <p className="type-small mt-0.5 text-white/80">{item.detail}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
