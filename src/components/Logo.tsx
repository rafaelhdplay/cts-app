import { cn } from '@/lib/utils';
import React from 'react';

export function Logo() {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-x-4">
      <h1 className={cn('font-headline text-4xl font-bold text-foreground')}>
        Cruz Terra Santa
      </h1>
      <p className="text-muted-foreground text-base sm:text-lg whitespace-nowrap">Seu Portal de Bolso</p>
    </div>
  );
}
