'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Share, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { DashboardActionButton } from '@/components/DashboardButton';

// Tipagem para o evento beforeinstallprompt
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const WindowsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
);

const AndroidIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>
);

const AppleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"></path><path d="M10 2c1 .5 2 2 2 5"></path></svg>
);

export default function InstallPage() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [os, setOs] = useState<'ios' | 'android' | 'windows' | 'other'>('other');
  const [showIosModal, setShowIosModal] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    const userAgent = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setOs('ios');
    } else if (/android/.test(userAgent)) {
      setOs('android');
    } else if (/windows/.test(userAgent)) {
      setOs('windows');
    } else {
      setOs('other');
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async (targetOs: 'windows' | 'android' | 'ios') => {
    if (targetOs === 'ios') {
      setShowIosModal(true);
      return;
    }

    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to the install prompt: ${outcome}`);
      setDeferredPrompt(null);
    }
  };

  const isAndroidActive = os === 'android' && !!deferredPrompt;
  const isWindowsActive = os === 'windows' && !!deferredPrompt;
  const isIosActive = os === 'ios';
  
  const InstallIconSvg = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-5 w-5"><path d="M12 22a6 6 0 0 0 6-6V2H6v14a6 6 0 0 0 6 6Z"/><path d="M12 12V6"/><path d="m9 9 3-3 3 3"/></svg>
  );

  return (
    <>
      <div className="flex flex-col h-dvh bg-background">
        <header className="flex items-center justify-between p-3 border-b border-border bg-card shadow-sm sticky top-0 z-10">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/" aria-label="Voltar para a página inicial">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h1 className={cn('text-lg font-headline font-semibold text-foreground truncate', 'sm:text-xl')}>
            Instalar Aplicativo
          </h1>
          <div className="w-10"></div> {/* Spacer */}
        </header>

        <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
            <div className="mb-8 max-w-sm">
                <p className="text-muted-foreground">
                    Para uma melhor experiência, instale o aplicativo no seu dispositivo. Escolha a opção correspondente ao seu sistema operacional abaixo.
                </p>
            </div>
          <div className="w-full max-w-sm flex justify-center items-start gap-4">
              <DashboardActionButton
                icon={<WindowsIcon />}
                title="APP para Windows"
                onClick={() => handleInstallClick('windows')}
                disabled={!isWindowsActive}
              />
              <DashboardActionButton
                icon={<AndroidIcon />}
                title="APP para Android"
                onClick={() => handleInstallClick('android')}
                disabled={!isAndroidActive}
              />
              <DashboardActionButton
                icon={<AppleIcon />}
                title="APP para iPhone"
                onClick={() => handleInstallClick('ios')}
                disabled={!isIosActive}
              />
          </div>
        </main>
      </div>

      <Dialog open={showIosModal} onOpenChange={setShowIosModal}>
        <DialogContent className="sm:max-w-[425px]" data-theme={theme}>
          <DialogHeader>
            <DialogTitle className="text-center">Instalar no iPhone</DialogTitle>
            <DialogDescription className="text-center pt-2">
              Para instalar o app, siga estes passos simples no Safari:
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 text-sm">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-secondary rounded-full">
                <Share className="h-5 w-5 text-primary" />
              </span>
              <p>1. Toque no botão de <span className="font-bold">Compartilhar</span> na barra de menu.</p>
            </div>
            <div className="flex items-center gap-3">
               <span className="p-2 bg-secondary rounded-full">
                <InstallIconSvg />
              </span>
              <p>2. Role para baixo e selecione <span className="font-bold">"Adicionar à Tela de Início"</span>.</p>
            </div>
             <div className="flex items-center gap-3">
               <span className="p-2 bg-secondary rounded-full">
                <MoreVertical className="h-5 w-5 text-primary" />
              </span>
              <p>3. Confirme clicando em <span className="font-bold">"Adicionar"</span> no canto superior direito.</p>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" className="w-full">
                Entendi
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
