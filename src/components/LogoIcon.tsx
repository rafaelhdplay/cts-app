
import { cn } from '@/lib/utils';
import React from 'react';

// Representação simplificada do logotipo como um ícone de cruz.
// Ideal para espaços pequenos como avatares.
export function LogoIcon({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("lucide lucide-cross", className)}
      {...props}
    >
      <path d="M11 2v8H3v4h8v8h2v-8h8v-4h-8V2h-2z" />
    </svg>
  );
}
