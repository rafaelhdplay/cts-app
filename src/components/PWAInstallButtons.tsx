'use client';

import { useState, useEffect } from 'react';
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
import { Download, Share, MoreVertical } from 'lucide-react';
import { useTheme } from 'next-themes';

// Tipagem para o evento beforeinstallprompt
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export function PWAInstallButtons() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [os, setOs] = useState<'ios' | 'android' | 'windows' | 'other'>('other');
  const [showIosModal, setShowIosModal] = useState(false);
  const [showInstallButton, setShowInstallButton] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    // This effect should only run once on the client
    const checkStandalone = () => window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    if (checkStandalone()) {
      setIsStandalone(true);
      return;
    }

    const userAgent = window.navigator.userAgent.toLowerCase();
    let detectedOs: 'ios' | 'android' | 'windows' | 'other' = 'other';
    if (/iphone|ipad|ipod/.test(userAgent)) {
      detectedOs = 'ios';
    } else if (/android/.test(userAgent)) {
      detectedOs = 'android';
    } else if (/windows/.test(userAgent)) {
      detectedOs = 'windows';
    }
    setOs(detectedOs);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (detectedOs === 'android' || detectedOs === 'windows') {
        setShowInstallButton(true);
      }
    };
    
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    
    // For iOS, always show the button
    if (detectedOs === 'ios') {
        setShowInstallButton(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (os === 'ios') {
      setShowIosModal(true);
      return;
    }

    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        console.log('Usuário aceitou a instalação');
        // Hide button after install
        setIsStandalone(true);
      } else {
        console.log('Usuário recusou a instalação');
      }
      setDeferredPrompt(null);
    } else if (os === 'android' || os === 'windows') {
        // Fallback for when prompt isn't available, e.g. user dismissed it.
        // You could show a different modal explaining how to install from browser menu.
        // For now, we just log it.
        console.log('Prompt de instalação não disponível. O usuário precisa usar o menu do navegador.');
        // Maybe open a modal here explaining how to install manually?
    }
  };
  
  const getButtonTitle = () => {
    if (deferredPrompt) {
      return 'Instalar Aplicativo (APP)';
    }
    if(os === 'android' || os === 'windows') {
       return 'Instalar (use o menu do navegador)';
    }
    return 'Instalar Aplicativo (APP)';
  }

  if (isStandalone || !showInstallButton) {
    return null;
  }
  
  const InstallIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-5 w-5"><path d="M12 22a6 6 0 0 0 6-6V2H6v14a6 6 0 0 0 6 6Z"/><path d="M12 12V6"/><path d="m9 9 3-3 3 3"/></svg>
  );
  
  const AppleIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-5 w-5"><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/></svg>
  );

  const AndroidIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-5 w-5"><path d="M14 8.5h-4v7h4V8.5Z"/><path d="M18.5 14h-2v-3h2v3Z"/><path d="M7.5 14h-2v-3h2v3Z"/><path d="M12 18.5v-2.5"/><path d="M12 8V6"/><path d="M4.2 10.2C5.9 8.6 8.8 7 12 7s6.1 1.6 7.8 3.2"/><path d="M16.4 4.6C14.7 3.5 13.4 3 12 3c-1.4 0-2.7.5-4.4 1.6"/><path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/></svg>
  );
  
  const WindowsIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-5 w-5"><path d="m2 5.5 10-2.5v18L2 18.5Z"/><path d="m22 2-10 3.5v16l10 2.5Z"/></svg>
  );

  const renderInstallButton = () => {
    switch (os) {
      case 'ios':
        return (
          <Button onClick={handleInstallClick} className="w-full" title="Instalar no iPhone">
            <AppleIcon /> Instalar no iPhone
          </Button>
        );
      case 'android':
        return (
          <Button onClick={handleInstallClick} className="w-full" title={getButtonTitle()}>
            <AndroidIcon /> Instalar no Android
          </Button>
        );
      case 'windows':
         return (
          <Button onClick={handleInstallClick} className="w-full" title={getButtonTitle()}>
            <WindowsIcon /> Instalar no Windows
          </Button>
        );
      default:
        // Botão genérico para outros sistemas (Linux, Mac etc.), não será mostrado
        // com a lógica atual, mas é um bom fallback.
        return null;
    }
  };

  return (
    <>
      <div className="flex flex-col items-center gap-3 w-full max-w-xs">
          {renderInstallButton()}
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
                <InstallIcon />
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
