'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Logo } from '@/components/Logo';
import { ChromeIcon } from 'lucide-react';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleGoogleLogin = async () => {
    setError(null);
    setIsLoading(true);
    const provider = new GoogleAuthProvider();

    try {
      await signInWithPopup(auth, provider);
      // On success, redirect to the home page or a future dashboard
      router.push('/');
    } catch (err: any) {
      console.error("Erro no login com Google:", err);
      // Handle specific errors if needed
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
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="mb-8">
        <Logo />
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Acesse sua Conta</CardTitle>
          <CardDescription>
            Entre para participar da nossa comunidade de fé.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <Button 
            onClick={handleGoogleLogin} 
            className="w-full" 
            disabled={isLoading}
            variant="outline"
          >
             {isLoading ? (
              'Entrando...'
            ) : (
              <>
                <GoogleIcon className="mr-2 h-4 w-4" />
                Entrar com Google
              </>
            )}
          </Button>
          {error && (
            <p className="text-sm text-destructive text-center pt-2">{error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
