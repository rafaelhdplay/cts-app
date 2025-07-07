import { DashboardButton, DashboardButtonLink } from '@/components/DashboardButton';
import { Logo } from '@/components/Logo';
import { BookOpen, Users, PlaySquare, Heart, BookMarked, Shield, NotebookText, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Home() {
  return (
    <div className="flex flex-col items-center min-h-screen bg-background text-foreground p-4 sm:p-6">
      <header className="w-full max-w-4xl mb-8 mt-4 relative">
        <Logo />
        <div className="absolute top-0 right-0">
          <ThemeToggle />
        </div>
      </header>
      <main className="w-full max-w-sm mx-auto">
        <div className="grid grid-cols-3 gap-4">
          <DashboardButton href="/view/liturgia-diaria" icon={<BookOpen />} title="Liturgia" />
          <DashboardButton href="/view/santo-do-dia" icon={<Shield />} title="Santo" />
          <DashboardButton href="/chat" icon={<Sparkles />} title="Frei IA" />
          
          <DashboardButton href="/view/biblia-online" icon={<BookMarked />} title="Bíblia" />
          <DashboardButton href="/view/oracoes" icon={<NotebookText />} title="Orações" />
          <DashboardButton href="/view/todos-os-santos" icon={<Users />} title="Santos" />

          <DashboardButton href="/view/videoteca" icon={<PlaySquare />} title="Videoteca" />
          <DashboardButtonLink
            href="https://biolivre.com.br/cruzterrasanta"
            icon={<Heart />}
            title="Apoie"
          />
        </div>
      </main>
      <footer className="w-full max-w-4xl mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          Cruz Terra Santa &copy; {new Date().getFullYear()} - Versão 1.1
        </p>
      </footer>
    </div>
  );
}
