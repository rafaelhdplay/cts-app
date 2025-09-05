
'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

const LoginRequired = ({ onLogin }: { onLogin: () => void }) => (
  <div className="flex flex-col items-center justify-center text-center p-8 h-full">
    <h3 className="text-xl font-semibold mb-2">Acesso Restrito à Comunidade</h3>
    <p className="text-muted-foreground max-w-sm mb-6">
      Para participar do mural de orações e testemunhos, você precisa fazer login. É rápido e seguro.
    </p>
    <Button onClick={onLogin}>
      Fazer Login ou Criar Conta
    </Button>
  </div>
);


export default function CommunityPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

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
                    {/* Pode adicionar um spinner aqui se quiser */}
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
        {!user ? (
          <LoginRequired onLogin={() => router.push('/login')} />
        ) : (
          <Tabs defaultValue="intencoes" className="flex-1 flex flex-col">
            <div className="p-4 border-b">
                 <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="intencoes">Mural de Intenções</TabsTrigger>
                    <TabsTrigger value="gracas">Mural de Graças</TabsTrigger>
                </TabsList>
            </div>
            <TabsContent value="intencoes" className="flex-1 overflow-y-auto p-4">
              <div className="text-center text-muted-foreground">
                <p>(Em breve) Aqui você verá os pedidos de oração da comunidade.</p>
              </div>
            </TabsContent>
            <TabsContent value="gracas" className="flex-1 overflow-y-auto p-4">
              <div className="text-center text-muted-foreground">
                 <p>(Em breve) Aqui você verá os testemunhos e graças alcançadas.</p>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
