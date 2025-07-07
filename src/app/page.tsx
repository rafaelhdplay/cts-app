import { DashboardButton, DashboardButtonLink } from '@/components/DashboardButton';
import { Logo } from '@/components/Logo';
import { BookOpen, Users, PlaySquare, Heart, BookMarked, Shield, NotebookText, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Home() {
  return (
    <div className="flex flex-col items-center min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8">
      <header className="w-full max-w-4xl mb-8 mt-4 relative">
        <Logo />
        <div className="absolute top-0 right-0">
          <ThemeToggle />
        </div>
      </header>
      <main className="w-full max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DashboardButton href="/view/liturgia-diaria" icon={<BookOpen />} title="Liturgia Diária" className="md:col-span-2" />
          <DashboardButton href="/view/santo-do-dia" icon={<Shield />} title="Santo do Dia" className="md:col-span-2" />
          <DashboardButton href="/chat" icon={<Sparkles />} title="Assistente de Fé (IA)" className="md:col-span-2" />
          
          <DashboardButton href="/view/biblia-online" icon={<BookMarked />} title="Bíblia Online" />
          <DashboardButton href="/view/oracoes" icon={<NotebookText />} title="Orações" />
          
          <DashboardButton href="/view/todos-os-santos" icon={<Users />} title="Todos os Santos" />
          <DashboardButton href="/view/videoteca" icon={<PlaySquare />} title="Videoteca" />

          <DashboardButtonLink
            href="https://biolivre.com.br/cruzterrasanta"
            icon={<Heart />}
            title="Apoie nosso trabalho"
            className="md:col-span-2 bg-accent text-accent-foreground hover:bg-accent/90"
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
