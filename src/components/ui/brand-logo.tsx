import { useState, type ImgHTMLAttributes } from 'react';
import { env } from '@/config/env';
import { cn } from '@/lib/utils/cn';

type BrandLogoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
  alt?: string;
  /** Override the logo URL just for this instance (rare). */
  src?: string;
  /** Replace with this React node if the image fails to load. */
  fallback?: React.ReactNode;
};

/**
 * Renders the brand logo from `VITE_BRAND_LOGO_URL` (or a per-instance
 * override). If the image fails to load (broken path / network), it falls
 * back to either the supplied `fallback` node or a small typographic mark
 * so the UI never goes blank.
 */
export function BrandLogo({
  src,
  alt,
  fallback,
  className,
  width = 40,
  height = 40,
  ...rest
}: BrandLogoProps) {
  const [errored, setErrored] = useState(false);
  const url = src ?? env.BRAND_LOGO_URL;

  if (errored) {
    if (fallback) return <>{fallback}</>;
    return (
      <span
        className={cn(
          'inline-flex select-none items-center justify-center rounded-xl bg-primary text-[var(--primary-foreground)] font-bold',
          className,
        )}
        style={{ width, height }}
        aria-label={alt ?? env.APP_NAME}
      >
        {env.APP_NAME.slice(0, 1).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={url}
      alt={alt ?? env.APP_NAME}
      width={width}
      height={height}
      className={cn('select-none', className)}
      onError={() => setErrored(true)}
      {...rest}
    />
  );
}
