/** `tel:` link from a phone number as displayed, keeping a leading "+". */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/** WhatsApp chat link. `number` is in international format without "+". */
export function whatsappHref(number: string, text?: string): string {
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${number}${query}`;
}

/** Contact page link with a product preselected in the form. */
export function enquiryHref(productId: string): string {
  return `/contact?product=${encodeURIComponent(productId)}`;
}
