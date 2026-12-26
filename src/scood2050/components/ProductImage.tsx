import type { ImgHTMLAttributes } from 'react';

const fallback = '/images/scood-cafe-signature.webp';

export function ProductImage({ src, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      key={src}
      {...props}
      src={src || fallback}
      onError={event => {
        const image = event.currentTarget;
        if (image.getAttribute('src') !== fallback) image.src = fallback;
      }}
    />
  );
}
