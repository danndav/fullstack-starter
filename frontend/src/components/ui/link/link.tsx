import NextLink, { type LinkProps as NextLinkProps } from 'next/link';
import type * as React from 'react';

import { cn } from '@/utils/cn';

export type LinkProps = NextLinkProps & Omit<React.ComponentProps<'a'>, keyof NextLinkProps>;

export const Link = ({ className, children, ...props }: LinkProps) => (
  <NextLink className={cn('text-accent hover:underline', className)} {...props}>
    {children}
  </NextLink>
);
