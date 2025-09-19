import { cn } from '@/lib/utils';
import React from 'react';

export function Logo() {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <h1 className={cn('font-headline text-3xl sm:text-4xl font-bold text-foreground whitespace-nowrap')}>
        Cruz Terra Santa
      </h1>
      <p className="text-muted-foreground text-sm sm:text-base whitespace-nowrap -mt-1">Seu Portal de Bolso</p>
    </div>
  );
}
