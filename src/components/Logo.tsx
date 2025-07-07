import { cn } from '@/lib/utils';
import React from 'react';

export function Logo() {
  return (
    <div className="text-center">
      <h1 className={cn('font-headline text-4xl sm:text-5xl font-bold text-foreground')}>
        Cruz Terra Santa
      </h1>
      <p className="text-muted-foreground mt-2 text-lg">Seu Portal de Bolso</p>
    </div>
  );
}
