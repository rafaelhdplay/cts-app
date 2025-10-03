
'use client';

import { DashboardButton, DashboardButtonLink } from '@/components/DashboardButton';
import { Logo } from '@/components/Logo';
import { usePWA } from '@/hooks/usePWA';
import { ScrollText, Users, PlaySquare, Heart, BookMarked, Shield, NotebookText, Sparkles, Download, ShoppingBag } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { UserMenu } from '@/components/UserMenu';

export default function Home() {
  const { isStandalone } = usePWA();

  return (
    <div className="flex flex-col items-center min-h-screen bg-background text-foreground p-4 sm:p-6">
       <header className="w-full max-w-4xl mb-12 mt-4 grid grid-cols-[1fr,auto,1fr] items-center gap-2">
        <div className="flex justify-start">
          <UserMenu />
        </div>
        <Logo />
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
      </header>
      <main className="w-full max-w-sm mx-auto">
        <div className="grid grid-cols-3 gap-x-4 gap-y-8">
          {/* Linha 1 */}
          <DashboardButton href="/view/versiculo-salmo-do-dia" icon={<ScrollText />} title="Versículo/Salmo do Dia" />
          <DashboardButton href="/videos" icon={<PlaySquare />} title="Orações do Dia (Videoteca)" />
          <DashboardButton href="/chat" icon={<Sparkles />} title="Peça sua Oração" />
          
          {/* Linha 2 */}
          <DashboardButton href="/view/todos-os-santos" icon={<Users />} title="Todos os Santos" />
          <DashboardButton href="/view/santo-do-dia" icon={<Shield />} title="Santos do Mês" />
          <DashboardButton href="/view/oracoes" icon={<NotebookText />} title="Oração, Terço de Santos" />

          {/* Linha 3 */}
          <DashboardButton href="/view/biblia-online" icon={<BookMarked />} title="Bíblia Sagrada" />
          <DashboardButtonLink
            href="https://shop.cruzterrasanta.com.br/catalogo/"
            icon={<ShoppingBag />}
            title="Shop Premium"
          />
           <DashboardButtonLink
            href="https://biolivre.com.br/cruzterrasanta"
            icon={<Heart />}
            title="Apoie Nossa Missão"
          />
          {!isStandalone && (
            <DashboardButton href="/install" icon={<Download />} title="Instalar Aplicativo (APP)" />
          )}
        </div>
      </main>
      <footer className="w-full max-w-4xl mt-auto pt-12 pb-4 text-center">
        {isStandalone && (
            <p className="text-sm text-muted-foreground mb-2">App já instalado neste dispositivo.</p>
        )}
        <p className="text-sm text-muted-foreground">
          Cruz Terra Santa &copy; {new Date().getFullYear()} - Versão 1.3
        </p>
      </footer>
    </div>
  );
}
