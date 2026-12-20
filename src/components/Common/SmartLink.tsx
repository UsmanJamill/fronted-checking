import Link from 'next/link';
import type { ComponentProps } from 'react';

/** Internal links go through Next's router, external ones open normally; an empty href renders plain text, as on the original. */
export function SmartLink({ href, ...rest }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) {
  if (!href) return <a {...rest} />;
  if (/^(https?:|mailto:|tel:)/.test(href)) return <a href={href} {...rest} />;
  return <Link href={href} prefetch={false} {...rest} />;
}
