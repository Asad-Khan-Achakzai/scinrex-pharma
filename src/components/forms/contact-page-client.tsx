'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { ContactForm } from '@/components/forms/contact-form';

type ProductOption = { id: string; name: string };

function ContactFormWithParams({ products }: { products: ProductOption[] }) {
  const params = useSearchParams();
  const requested = params.get('product') ?? '';
  const initialProductId = products.some((product) => product.id === requested) ? requested : '';
  return <ContactForm products={products} initialProductId={initialProductId} />;
}

/** Keeps the contact route static while still reading ?product= in the browser. */
export function ContactPageClient({ products }: { products: ProductOption[] }) {
  return (
    <Suspense fallback={<ContactForm products={products} />}>
      <ContactFormWithParams products={products} />
    </Suspense>
  );
}
