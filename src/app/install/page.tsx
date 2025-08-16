'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, Share, MoreVertical } from 'lucide-react';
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

// Tipagem para o evento beforeinstallprompt
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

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

        <main className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-sm space-y-4">
            <p className="text-center text-muted-foreground">
              Para ter a melhor experiência, instale nosso aplicativo no seu dispositivo.
            </p>
            <Button
              onClick={() => handleInstallClick('windows')}
              disabled={!isWindowsActive}
              className="w-full"
            >
              APP para Windows
            </Button>
            <Button
              onClick={() => handleInstallClick('android')}
              disabled={!isAndroidActive}
              className="w-full"
            >
              APP para Android
            </Button>
            <Button
              onClick={() => handleInstallClick('ios')}
              disabled={!isIosActive}
              className="w-full"
            >
              APP para iPhone
            </Button>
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
