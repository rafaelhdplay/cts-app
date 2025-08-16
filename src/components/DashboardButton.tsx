import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface DashboardButtonProps {
  icon: ReactNode;
  title: string;
  className?: string;
  href: string;
}

interface DashboardActionButtonProps {
    icon: ReactNode;
    title: string;
    className?: string;
    onClick: () => void;
    disabled?: boolean;
}

const buttonBaseClasses =
  'group flex items-center justify-center w-20 h-20 rounded-3xl shadow-lg hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none transition-all duration-300 transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md';
const iconWrapperClasses = 'transition-transform duration-300 group-hover:scale-110 [&>svg]:w-10 [&>svg]:h-10';
const titleClasses = 'text-sm font-body font-semibold leading-tight text-center w-24 text-foreground dark:text-slate-300';

export function DashboardButton({ href, icon, title, className }: DashboardButtonProps) {
  return (
    <div className={cn("flex flex-col items-center justify-start gap-2", className)}>
      <Link 
        href={href} 
        className={cn(
          buttonBaseClasses,
          // --- LIGHT THEME ---
          'bg-card/80 backdrop-blur-sm bg-gradient-to-br from-card to-stone-100',
          'hover:bg-card',
          // --- DARK THEME ---
          'dark:bg-slate-800/60 dark:backdrop-blur-sm dark:border dark:border-slate-700 dark:bg-gradient-to-br dark:from-slate-700 dark:to-slate-900',
          'dark:hover:bg-slate-800',
        )}
      >
        <div className={cn(
          iconWrapperClasses,
          'text-amber-700 dark:text-amber-600'
        )}>
          {icon}
        </div>
      </Link>
      <h2 className={cn(titleClasses)}>
        {title}
      </h2>
    </div>
  );
}

export function DashboardButtonLink({ href, icon, title, className }: DashboardButtonProps) {
  return (
    <div className={cn("flex flex-col items-center justify-start gap-2", className)}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          buttonBaseClasses,
          'bg-primary text-primary-foreground hover:bg-primary/90',
          'dark:bg-primary dark:hover:bg-primary/90',
        )}
      >
        <div className={cn(
          iconWrapperClasses,
          'text-primary-foreground'
        )}>
          {icon}
        </div>
      </a>
      <h2 className={cn(titleClasses)}>
        {title}
      </h2>
    </div>
  );
}


export function DashboardActionButton({ icon, title, onClick, disabled, className }: DashboardActionButtonProps) {
  return (
    <div className={cn("flex flex-col items-center justify-start gap-2", className)}>
      <button
        onClick={onClick}
        disabled={disabled}
        className={cn(
            buttonBaseClasses,
            // --- LIGHT THEME ---
            'bg-card/80 backdrop-blur-sm bg-gradient-to-br from-card to-stone-100',
            'hover:bg-card',
            // --- DARK THEME ---
            'dark:bg-slate-800/60 dark:backdrop-blur-sm dark:border dark:border-slate-700 dark:bg-gradient-to-br dark:from-slate-700 dark:to-slate-900',
            'dark:hover:bg-slate-800',
            'disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:shadow-inner'
        )}
      >
        <div className={cn(
          iconWrapperClasses,
          'text-amber-700 dark:text-amber-600',
          'group-disabled:scale-100 group-disabled:text-muted-foreground'
        )}>
          {icon}
        </div>
      </button>
      <h2 className={cn(titleClasses, 'dark:text-slate-300', disabled && 'text-muted-foreground')}>
        {title}
      </h2>
    </div>
  );
}
