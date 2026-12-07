/** Display labels for coded content values. Pure functions, safe to use in client components. */
import type { DosageForm, Product } from './schemas';

const DOSAGE_FORM_LABELS: Record<DosageForm, string> = {
  tablet: 'Tablet',
  capsule: 'Capsule',
  'softgel-capsule': 'Softgel capsule',
  sachet: 'Sachet',
  syrup: 'Syrup',
  suspension: 'Suspension',
  drops: 'Drops',
  powder: 'Powder',
  cream: 'Cream',
  ointment: 'Ointment',
  gel: 'Gel',
  injection: 'Injection',
  other: 'Other',
};

export function dosageFormLabel(form: DosageForm): string {
  return DOSAGE_FORM_LABELS[form];
}

const DOCUMENT_TYPE_LABELS: Record<Product['documents'][number]['type'], string> = {
  leaflet: 'Leaflet',
  monograph: 'Monograph',
  certificate: 'Certificate',
  other: 'Document',
};

export function documentTypeLabel(type: Product['documents'][number]['type']): string {
  return DOCUMENT_TYPE_LABELS[type];
}

export function languageLabel(code: 'en' | 'ur'): string {
  return code === 'ur' ? 'Urdu' : 'English';
}

/** "2026-03-09" to "9 March 2026". Formatted without a time zone so the date never shifts. */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} kB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
