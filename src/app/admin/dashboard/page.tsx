'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';

export default function AdminDashboard() {
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/admin/login');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40">
       <Card className="w-full max-w-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Painel Administrativo</CardTitle>
          <Button variant="outline" onClick={handleLogout}>
            Sair
          </Button>
        </CardHeader>
        <CardContent>
          <p className="text-lg">Bem Vindo Administrador.</p>
          <p className="text-muted-foreground mt-2">
            Este é o seu painel de gerenciamento. Futuras funcionalidades aparecerão aqui.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
