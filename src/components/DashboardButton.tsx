import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface DashboardButtonProps {
  icon: ReactNode;
  title: string;
  className?: string;
  href: string;
}

const baseClasses =
  'group flex flex-col items-center justify-center gap-2 text-center p-3 w-full aspect-square rounded-3xl shadow-lg hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none transition-all duration-300 transform hover:-translate-y-1.5';
const iconWrapperClasses = 'transition-transform duration-300 group-hover:scale-110 [&>svg]:w-8 [&>svg]:h-8';
const titleClasses = 'text-xs font-semibold leading-tight';

export function DashboardButton({ href, icon, title, className }: DashboardButtonProps) {
  return (
    <Link 
      href={href} 
      className={cn(
        baseClasses,
        // --- LIGHT THEME ---
        'bg-card/80 backdrop-blur-sm bg-gradient-to-br from-card to-stone-100',
        'hover:bg-card',
        
        // --- DARK THEME ---
        'dark:bg-slate-800/60 dark:backdrop-blur-sm dark:border dark:border-slate-700 dark:bg-gradient-to-br dark:from-slate-700 dark:to-slate-900',
        'dark:hover:bg-slate-800',
        
        className
      )}
    >
      <div className={cn(
        iconWrapperClasses,
        'text-amber-600'
      )}>
        {icon}
      </div>
      <h2 className={cn(
        titleClasses,
        'font-body text-foreground dark:text-amber-600'
      )}>
        {title}
      </h2>
    </Link>
  );
}

export function DashboardButtonLink({ href, icon, title, className }: DashboardButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        baseClasses,
        'bg-primary text-primary-foreground hover:bg-primary/90',
        'dark:bg-primary dark:hover:bg-primary/90',
        className
      )}
    >
      <div className={cn(
        iconWrapperClasses,
        'text-primary-foreground'
      )}>
        {icon}
      </div>
      <h2 className={cn(
        titleClasses,
        'font-body text-primary-foreground'
      )}>
        {title}
      </h2>
    </a>
  );
}
