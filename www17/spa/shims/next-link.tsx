import React from 'react';
import { navigateSpa } from '../routerState';

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
}

export default function Link({ href, onClick, children, ...rest }: LinkProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (href.startsWith('http://') || href.startsWith('https://')) return;
    e.preventDefault();
    navigateSpa(href);
  };

  const hashHref = href.startsWith('http') ? href : `#${href.startsWith('/') ? href : `/${href}`}`;

  return (
    <a href={hashHref} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
