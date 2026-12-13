import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface MainContainerProps {
  children: ReactNode;
  className?: string;
}

export function MainContainer({ children, className }: MainContainerProps) {
  return (
    <div className={cn('mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10', className)}>
      {children}
    </div>
  );
}
