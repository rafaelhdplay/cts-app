
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { NotebookPen } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/admin/login');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40 p-4">
       <Card className="w-full max-w-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Painel Administrativo</CardTitle>
          <Button variant="outline" onClick={handleLogout}>
            Sair
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-lg">Bem Vindo Administrador.</p>
            <p className="text-muted-foreground mt-2">
              Use os links abaixo para gerenciar o conteúdo do aplicativo.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/admin/moderation" passHref>
                <Button variant="outline" className="w-full h-24 text-base">
                    <NotebookPen className="mr-2 h-5 w-5" />
                    Moderar Pedidos
                </Button>
            </Link>
            {/* Outros botões de gerenciamento podem ser adicionados aqui */}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
