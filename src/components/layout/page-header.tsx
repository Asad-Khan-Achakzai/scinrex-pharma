import type { ReactNode } from 'react';

import { Breadcrumb, type Crumb } from '@/components/ui/breadcrumb';

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  crumbs: Crumb[];
  /** Optional element shown beside the title on wider screens, for example a category icon. */
  aside?: ReactNode;
};

/** Title band used at the top of every inner page. Holds the page's single H1. */
export function PageHeader({ title, description, crumbs, aside }: PageHeaderProps) {
  return (
    <div className="border-b border-default bg-subtle">
      <div className="container-page pt-2 pb-10 md:pt-4 md:pb-14">
        <Breadcrumb items={crumbs} />
        <div className="mt-4 flex items-start justify-between gap-8 md:mt-6">
          <div className="min-w-0">
            <div className="rise-mask">
              <h1 className="type-h1 play-rise text-primary">{title}</h1>
            </div>
            {description ? (
              <div className="rise-mask">
                <p className="type-lead play-rise play-d2 measure mt-4 text-secondary">{description}</p>
              </div>
            ) : null}
          </div>
          {aside ? <div className="hidden shrink-0 md:block">{aside}</div> : null}
        </div>
      </div>
    </div>
  );
}
