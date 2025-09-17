import * as React from 'react';
import { cn } from '@/shared/lib/utils';

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {}

const Separator = ({ className, ...props }: SeparatorProps) => (
  <div
    className={cn('shrink-0 bg-border', className, 'h-[1px] w-full')}
    role="separator"
    {...props}
  />
);

export { Separator };

