'use client';

import { DashboardButton, DashboardButtonLink } from '@/components/DashboardButton';
import { Logo } from '@/components/Logo';
import { PWAInstallButtons } from '@/components/PWAInstallButtons';
import { BookOpen, Users, PlaySquare, Heart, BookMarked, Shield, NotebookText, Sparkles, Download } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useState, useEffect } from 'react';

export default function Home() {
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // This check ensures we only run on the client side
    if (typeof window !== 'undefined') {
      const isCurrentlyStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
      setIsStandalone(isCurrentlyStandalone);
    }
  }, []);

  return (
    <div className="flex flex-col items-center min-h-screen bg-background text-foreground p-4 sm:p-6">
      <header className="w-full max-w-4xl mb-12 mt-4 relative">
        <Logo />
        <div className="absolute top-0 right-0">
          <ThemeToggle />
        </div>
      </header>
      <main className="w-full max-w-sm mx-auto">
        <div className="grid grid-cols-3 gap-x-4 gap-y-8">
          <DashboardButton href="/view/liturgia-diaria" icon={<BookOpen />} title="Liturgia Diária" />
          <DashboardButton href="/view/santo-do-dia" icon={<Shield />} title="Santo do Dia" />
          <DashboardButton href="/chat" icon={<Sparkles />} title="Peça sua Oração" />
          
          <DashboardButton href="/view/biblia-online" icon={<BookMarked />} title="Bíblia Sagrada" />
          <DashboardButton href="/view/oracoes" icon={<NotebookText />} title="Livro de Orações" />
          <DashboardButton href="/view/todos-os-santos" icon={<Users />} title="Todos os Santos" />

          <DashboardButton href="/view/videoteca" icon={<PlaySquare />} title="Videoteca" />
          {!isStandalone && (
            <DashboardButton href="/install" icon={<Download />} title="Instalar Aplicativo (APP)" />
          )}
          <DashboardButtonLink
            href="https://biolivre.com.br/cruzterrasanta"
            icon={<Heart />}
            title="Apoie Nossa Missão"
          />
        </div>
      </main>
      <footer className="w-full max-w-4xl mt-auto pt-12 pb-4 text-center">
        {isStandalone && (
            <p className="text-sm text-muted-foreground mb-2">App já instalado neste dispositivo.</p>
        )}
        <p className="text-sm text-muted-foreground">
          Cruz Terra Santa &copy; {new Date().getFullYear()} - Versão 1.1
        </p>
      </footer>
    </div>
  );
}
