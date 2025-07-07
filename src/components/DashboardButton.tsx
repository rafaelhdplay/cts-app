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
  'group flex items-center gap-6 p-6 w-full h-24 rounded-xl shadow-md hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none transition-all duration-200 transform hover:-translate-y-1';
const iconWrapperClasses = 'transition-transform duration-300 group-hover:scale-110 [&>svg]:w-8 [&>svg]:h-8';

export function DashboardButton({ href, icon, title, className }: DashboardButtonProps) {
  return (
    <Link 
      href={href} 
      className={cn(
        baseClasses,
        // --- LIGHT THEME ---
        // Default state: Keep the subtle gradient background with dark text
        'bg-gradient-to-br from-card to-neutral-100 text-card-foreground',
        // Hover state: Gold background with dark text/icon
        'hover:bg-[#FFD700] hover:text-card-foreground',
        
        // --- DARK THEME ---
        // Default state: 3D gradient with gold text and white icon
        'dark:bg-gradient-to-br dark:from-slate-700 dark:to-slate-800 dark:text-[#FFD700] dark:border dark:border-slate-600',
        // Hover state: Primary color gradient with dark text/icon
        'dark:hover:bg-gradient-to-br dark:hover:from-primary/90 dark:hover:to-primary/80 dark:hover:text-primary-foreground dark:hover:border-primary',
        
        className
      )}
    >
      <div className={cn(
        iconWrapperClasses,
        // --- LIGHT THEME ---
        // Default state icon: Gold
        'text-[#FFD700]',
        // Hover state icon: Dark to contrast with gold background
        'group-hover:text-card-foreground',

        // --- DARK THEME ---
        // Default state icon: White (foreground)
        'dark:text-foreground',
        // Hover state icon: Dark (primary-foreground)
        'dark:group-hover:text-primary-foreground'
      )}>
        {icon}
      </div>
      <h2 className="text-lg sm:text-xl font-headline font-semibold">{title}</h2>
    </Link>
  );
}

export function DashboardButtonLink({ href, icon, title, className }: DashboardButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(baseClasses, className)}
    >
      <div className={cn(iconWrapperClasses)}>
        {icon}
      </div>
      <h2 className="text-lg sm:text-xl font-headline font-semibold">{title}</h2>
    </a>
  );
}
