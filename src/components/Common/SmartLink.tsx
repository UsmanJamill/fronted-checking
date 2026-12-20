import Link from 'next/link';
import type { ComponentProps } from 'react';

/** Internal links go through Next's router; external ones open normally. */
export function SmartLink({ href, ...rest }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) {
  return /^(https?:|mailto:|tel:)/.test(href) ? <a href={href} {...rest} /> : <Link href={href} prefetch={false} {...rest} />;
}
