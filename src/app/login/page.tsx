'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Logo } from '@/components/Logo';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" {...props}>
        <path
        d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.3 1.62-3.9 1.62-3.33 0-6.03-2.7-6.03-6.03s2.7-6.03 6.03-6.03c1.87 0 3.13.77 3.9 1.5l2.4-2.4C17.43 2.82 15.22 2 12.48 2 7.23 2 3.23 6.03 3.23 11.28s4 9.28 9.25 9.28c2.66 0 4.64-.88 6.13-2.35 1.5-1.48 2.2-3.6 2.2-6.22 0-.67-.06-1.3-.17-1.92H12.48z"
        fill="currentColor"
        />
    </svg>
);

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { user, isLoading: isAuthLoading } = useAuth();
    const router = useRouter();

    const handleGoogleLogin = async () => {
        setError(null);
        setIsLoading(true);
        const provider = new GoogleAuthProvider();

        try {
            await signInWithPopup(auth, provider);
            // On successful login, the AuthProvider will detect the change 
            // and the correct page (the one the user was trying to access) will be rendered.
            // No need for a hardcoded redirect here.
        } catch (err: any) {
            console.error("Erro no login com Google:", err);
            if (err.code === 'auth/popup-closed-by-user') {
                setError('A janela de login foi fechada antes da conclusão.');
            } else if (err.code === 'auth/cancelled-popup-request' || err.code === 'auth/popup-blocked') {
                setError('O pop-up de login foi bloqueado pelo navegador. Por favor, habilite os pop-ups para este site.');
            }
            else {
                setError('Ocorreu um erro ao tentar fazer login com o Google.');
            }
        } finally {
            setIsLoading(false);
        }
    };
    
    // Shows a loader while auth state is being checked
    if (isAuthLoading) {
        return (
            <div className="flex items-center justify-center h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="flex flex-col h-dvh bg-background">
             <header className="flex items-center justify-between p-3 border-b border-border bg-card shadow-sm sticky top-0 z-10">
                <Button variant="ghost" size="icon" asChild>
                <Link href="/" aria-label="Voltar para a página inicial">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                </Button>
                <h1 className="text-lg font-headline font-semibold text-foreground truncate sm:text-xl">
                    Login
                </h1>
                <div className="w-10"></div>
            </header>
            <main className="flex-1 flex flex-col items-center justify-center p-4">
                <div className="mb-8">
                    <Logo />
                </div>
                <Card className="w-full max-w-sm">
                    <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Acesse sua Conta</CardTitle>
                    <CardDescription>
                        Use sua conta do Google para continuar.
                    </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center">
                         <Button 
                            onClick={handleGoogleLogin} 
                            className="w-full max-w-xs" 
                            disabled={isLoading}
                            variant="outline"
                            size="lg"
                        >
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                            <>
                                <GoogleIcon className="mr-3 h-5 w-5" />
                                Entrar com Google
                            </>
                            )}
                        </Button>
                        {error && (
                            <p className="text-sm text-destructive text-center pt-4">{error}</p>
                        )}
                        {user && (
                            <div className="text-center mt-4 text-sm text-muted-foreground p-3 bg-muted rounded-md">
                                <p>Você já está logado como:</p>
                                <p className="font-semibold">{user.email}</p>
                                <Button variant="link" onClick={() => auth.signOut().then(() => router.refresh())}>
                                    Sair para usar outra conta
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
