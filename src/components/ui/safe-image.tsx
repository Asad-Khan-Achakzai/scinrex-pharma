'use client';

import Image, { type ImageProps } from 'next/image';
import { useCallback, useState } from 'react';

import { ImagePlaceholder } from './image-placeholder';

type SafeImageProps = Omit<ImageProps, 'onError' | 'fill' | 'width' | 'height'> & {
  /** Shown in the placeholder when the image cannot be loaded. */
  fallbackLabel: string;
};

/**
 * An image that fills its (positioned, fixed aspect-ratio) parent and falls
 * back to a neutral placeholder if the file fails to load.
 */
export function SafeImage({ fallbackLabel, alt, ...props }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  // An image that failed before hydration never fires `onError`, so check once on mount.
  const checkOnMount = useCallback((image: HTMLImageElement | null) => {
    if (image && image.complete && image.naturalWidth === 0 && image.currentSrc !== '') setFailed(true);
  }, []);

  if (failed) return <ImagePlaceholder label={fallbackLabel} />;

  return <Image {...props} ref={checkOnMount} alt={alt} fill onError={() => setFailed(true)} />;
}
