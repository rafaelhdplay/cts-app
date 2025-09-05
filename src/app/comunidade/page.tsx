'use client';

import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useState } from 'react';
import { PrayerForm } from '@/components/PrayerForm';
import { PrayerList } from '@/components/PrayerList';
import { motion, AnimatePresence } from 'framer-motion';

const LoginRequired = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGoogleLogin = async () => {
        setError(null);
        setIsLoading(true);
        const provider = new GoogleAuthProvider();

        try {
        await signInWithPopup(auth, provider);
        // On success, the useAuth hook will detect the change and re-render the page.
        } catch (err: any) {
        console.error("Erro no login com Google:", err);
        if (err.code === 'auth/popup-closed-by-user') {
            setError('A janela de login foi fechada antes da conclusão.');
        } else {
            setError('Ocorreu um erro ao tentar fazer login com o Google.');
        }
        } finally {
        setIsLoading(false);
        }
    };


    const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
        <svg role="img" viewBox="0 0 24 24" {...props}>
          <path
            d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.3 1.62-3.9 1.62-3.33 0-6.03-2.7-6.03-6.03s2.7-6.03 6.03-6.03c1.87 0 3.13.77 3.9 1.5l2.4-2.4C17.43 2.82 15.22 2 12.48 2 7.23 2 3.23 6.03 3.23 11.28s4 9.28 9.25 9.28c2.66 0 4.64-.88 6.13-2.35 1.5-1.48 2.2-3.6 2.2-6.22 0-.67-.06-1.3-.17-1.92H12.48z"
            fill="currentColor"
          />
        </svg>
      );

    return (
        <div className="flex flex-col items-center justify-center text-center p-8 h-full">
            <h3 className="text-xl font-semibold mb-2">Acesso Restrito à Comunidade</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
            Para participar do mural de orações e testemunhos, você precisa fazer login. É rápido e seguro.
            </p>
             <Button 
                onClick={handleGoogleLogin} 
                className="w-full max-w-xs" 
                disabled={isLoading}
            >
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                <>
                    <GoogleIcon className="mr-2 h-4 w-4" />
                    Entrar com Google
                </>
                )}
            </Button>
            {error && (
                <p className="text-sm text-destructive text-center pt-4">{error}</p>
            )}
        </div>
    );
};


export default function CommunityPage() {
    const { user, isLoading } = useAuth();
    
    if (isLoading) {
        return (
            <div className="flex flex-col h-dvh bg-background">
                 <header className="flex items-center justify-between p-3 border-b border-border bg-card shadow-sm sticky top-0 z-10">
                    <Button variant="ghost" size="icon" asChild>
                    <Link href="/" aria-label="Voltar para a página inicial">
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    </Button>
                    <h1 className={cn('text-lg font-headline font-semibold text-foreground truncate', 'sm:text-xl')}>
                    Comunidade de Fé
                    </h1>
                    <div className="w-10"></div>
                </header>
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </div>
        )
    }

  return (
    <div className="flex flex-col h-dvh bg-background">
      <header className="flex items-center justify-between p-3 border-b border-border bg-card shadow-sm sticky top-0 z-10">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/" aria-label="Voltar para a página inicial">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className={cn('text-lg font-headline font-semibold text-foreground truncate', 'sm:text-xl')}>
          Comunidade de Fé
        </h1>
        <div className="w-10"></div> {/* Spacer */}
      </header>
      <main className="flex-1 flex flex-col overflow-y-auto">
        <AnimatePresence mode="wait">
            {!user ? (
              <motion.div
                key="login"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col"
              >
                <LoginRequired />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="flex-1 flex flex-col"
              >
                <Tabs defaultValue="intencoes" className="flex-1 flex flex-col">
                    <div className="p-4 border-b">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="intencoes">Mural de Intenções</TabsTrigger>
                            <TabsTrigger value="gracas">Mural de Graças</TabsTrigger>
                        </TabsList>
                    </div>
                    <TabsContent value="intencoes" className="flex-1 overflow-y-auto p-4 space-y-6">
                        <PrayerForm />
                        <PrayerList />
                    </TabsContent>
                    <TabsContent value="gracas" className="flex-1 overflow-y-auto p-4">
                    <div className="text-center text-muted-foreground">
                        <p>(Em breve) Aqui você verá os testemunhos e graças alcançadas.</p>
                    </div>
                    </TabsContent>
                </Tabs>
              </motion.div>
            )}
        </AnimatePresence>
      </main>
    </div>
  );
}
