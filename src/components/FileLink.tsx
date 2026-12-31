import type { LinkProps } from '@gokulsaraswat/ui';
import { fileHref } from '../lib/file-link';

export const FileLink = ({ href, className, children }: LinkProps) => (
  <a href={fileHref(href)} className={className}>
    {children}
  </a>
);
