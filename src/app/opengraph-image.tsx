import { ImageResponse } from 'next/og';

import { SITE_NAME } from '@/lib/config/site';

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Default social card when a page has no specific image. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 72,
          background: 'linear-gradient(135deg, #0A1533 0%, #21409A 55%, #29ABE2 100%)',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 4, textTransform: 'uppercase', opacity: 0.85 }}>
          Pharmaceutical information
        </div>
        <div style={{ marginTop: 24, fontSize: 72, fontWeight: 700, lineHeight: 1.05 }}>{SITE_NAME}</div>
        <div style={{ marginTop: 28, fontSize: 28, maxWidth: 780, opacity: 0.9 }}>
          Product information, quality and company details.
        </div>
      </div>
    ),
    { ...size },
  );
}
