import type { Composition } from '@/lib/content/schemas';

/**
 * Composition as a real table: caption from the pack, ingredient with any
 * stated form, and amount with unit in tabular numerals. Two columns on
 * every screen size, so it never scrolls sideways.
 */
export function CompositionTable({ composition }: { composition: Composition }) {
  return (
    <div>
      <table className="w-full border-collapse text-start">
        <caption className="type-small pb-3 text-start font-semibold text-secondary">{composition.servingLabel}</caption>
        <thead>
          <tr className="border-b border-strong">
            <th scope="col" className="type-caption py-2.5 pe-4 text-start text-muted">
              Ingredient
            </th>
            <th scope="col" className="type-caption py-2.5 text-end text-muted">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {composition.items.map((item) => (
            <tr key={`${item.name}-${item.form ?? ''}`} className="border-b border-default">
              <th scope="row" className="min-w-0 py-3.5 pe-3 text-start align-top font-normal text-wrap text-primary sm:pe-4">
                <span className="font-semibold">{item.name}</span>
                {item.form ? <span className="text-secondary"> ({item.form})</span> : null}
                {item.note ? <span className="type-small block text-secondary">{item.note}</span> : null}
              </th>
              <td className="py-3.5 ps-2 text-end align-top font-semibold whitespace-nowrap text-primary tabular-nums">
                {item.amount ? (
                  <>
                    {item.amount}
                    {item.unit ? `\u00A0${item.unit}` : null}
                  </>
                ) : (
                  <span className="font-normal text-muted" aria-label="Amount not stated">
                    -
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {composition.footnote ? <p className="type-small mt-3 text-secondary">{composition.footnote}</p> : null}
    </div>
  );
}
