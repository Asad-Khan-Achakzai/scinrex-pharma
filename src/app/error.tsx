'use client';

import { Button, ButtonLink } from '@/components/ui/button';

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <div className="container-page py-16 md:py-24">
        <p className="type-caption text-error">Something went wrong</p>
        <h1 className="type-h1 mt-3 text-primary">This page could not be loaded</h1>
        <p className="type-lead measure mt-4 text-secondary">
          Please try again. If the problem continues, contact Scinrex Pharma using the details on the contact page.
        </p>
        {error.digest ? <p className="type-small mt-3 text-muted">Reference: {error.digest}</p> : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={reset} size="lg">
            Try again
          </Button>
          <ButtonLink href="/contact" variant="secondary" size="lg">
            Contact us
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
