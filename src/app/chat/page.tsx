
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Send, Sparkles, Loader2, Image as ImageIcon, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { askFaithAssistant } from '@/ai/flows/chat-flow';
import { useAuth } from '@/hooks/useAuth';
import { addChatMessage, getChatHistory, ChatMessage } from '@/lib/firestore';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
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
        } catch (err: any) {
            console.error("Erro no login com Google:", err);
            setError('Ocorreu um erro ao tentar fazer login. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
        <svg role="img" viewBox="0 0 24 24" {...props}><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.3 1.62-3.9 1.62-3.33 0-6.03-2.7-6.03-6.03s2.7-6.03 6.03-6.03c1.87 0 3.13.77 3.9 1.5l2.4-2.4C17.43 2.82 15.22 2 12.48 2 7.23 2 3.23 6.03 3.23 11.28s4 9.28 9.25 9.28c2.66 0 4.64-.88 6.13-2.35 1.5-1.48 2.2-3.6 2.2-6.22 0-.67-.06-1.3-.17-1.92H12.48z" fill="currentColor" /></svg>
    );

    return (
        <div className="flex flex-col items-center justify-center text-center p-8 h-full">
            <Sparkles className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-xl font-semibold mb-2">Salve seu Histórico de Orações</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
                Faça login para criar uma conversa contínua em nosso CHAT e poder rever suas orações a qualquer momento.
            </p>
             <Button onClick={handleGoogleLogin} className="w-full max-w-xs" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <><GoogleIcon className="mr-2 h-4 w-4" /> Entrar com Google</>}
            </Button>
            {error && <p className="text-sm text-destructive text-center pt-4">{error}</p>}
        </div>
    );
};

const PrayerImage = ({ storagePath }: { storagePath: string }) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!storagePath) return;

        const fetchImageUrl = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const storage = getStorage();
                const imageRef = ref(storage, storagePath);
                const url = await getDownloadURL(imageRef);
                setImageUrl(url);
            } catch (err) {
                console.error("Error getting image download URL: ", err);
                setError("Falha ao carregar a imagem.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchImageUrl();
    }, [storagePath]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-48 bg-muted/50 rounded-lg mt-2">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-xs text-destructive mt-2 text-center p-2 bg-destructive/10 rounded-md">
                {error}
            </div>
        );
    }

    if (imageUrl) {
        return (
             <div className="mt-2 rounded-lg overflow-hidden border-2 border-primary/20 shadow-md">
                <Image
                    src={imageUrl}
                    alt="Imagem de reflexão gerada pela oração"
                    width={400}
                    height={400}
                    className="w-full h-auto object-cover"
                />
            </div>
        );
    }

    return null;
}

const ImageGenerationStatus = ({ message }: { message: ChatMessage }) => {
    if (!message.imageGenerationStatus || message.imageGenerationStatus === 'NONE' || message.role !== 'user') {
        return null;
    }

    switch (message.imageGenerationStatus) {
        case 'PENDING':
            return (
                <div className="text-xs text-muted-foreground mt-2 flex items-center justify-center gap-2 p-2 bg-background/50 rounded-md">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Gerando sua imagem de reflexão...</span>
                </div>
            );
        case 'SUCCESS':
             if (message.generatedImageUrl) {
                return <PrayerImage storagePath={message.generatedImageUrl} />;
            }
            return null;
        case 'ERROR':
            return (
                <div className="text-xs text-destructive-foreground mt-2 p-2 bg-destructive/80 rounded-md">
                    <p>Não foi possível gerar a imagem desta vez.</p>
                </div>
            );
        default:
            return null;
    }
}


export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const { user, isLoading: isAuthLoading } = useAuth();

  const scrollToBottom = useCallback(() => {
    if (scrollViewportRef.current) {
        scrollViewportRef.current.scrollTop = scrollViewportRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    if (user) {
      const unsubscribe = getChatHistory(user.uid, (history) => {
        setMessages(history);
      });
      return () => unsubscribe();
    } else {
        setMessages([]); // Clear messages on logout
    }
  }, [user]);
  
  useEffect(() => {
    setTimeout(scrollToBottom, 100);
  }, [messages, isLoading, scrollToBottom]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !user) return;

    const currentInput = input;
    setInput('');
    
    // Optimistically add user message to UI (without waiting for Firestore)
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: currentInput,
      timestamp: new Date(),
      imageGenerationStatus: 'PENDING',
    };
    setMessages(prev => [...prev, userMessage]);
    
    // Save user message and trigger assistant response
    addChatMessage(user.uid, { role: 'user', content: currentInput });
    
    setIsLoading(true);

    try {
      const { response } = await askFaithAssistant({ query: currentInput });
      // The assistant's response will be added via the real-time listener
      // but we add it to firestore here
      await addChatMessage(user.uid, { role: 'assistant', content: response });
    } catch (error) {
      console.error('Error calling AI assistant:', error);
      const errorMessageContent = 'Desculpe, não consegui processar sua solicitação. Tente novamente mais tarde.';
      await addChatMessage(user.uid, { role: 'assistant', content: errorMessageContent });
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (isAuthLoading) {
      return (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      );
    }

    if (!user) {
      return (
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
      );
    }

    return (
       <motion.div
        key="chat"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex-1 flex flex-col overflow-hidden"
      >
        <main className="flex-1 overflow-y-auto" ref={scrollViewportRef}>
            <div className="p-4 space-y-4">
            {messages.map((message) => (
                <div
                key={message.id}
                className={cn(
                    'flex items-start gap-3 w-full',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
                >
                    <div className={cn('flex flex-col w-full', message.role === 'user' ? 'items-end' : 'items-start')}>
                        <div
                        className={cn(
                            'flex items-start gap-3',
                             message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                        )}
                        >
                            {message.role === 'assistant' && (
                                <Avatar className="w-8 h-8 border-2 border-primary shrink-0">
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                    <Sparkles className="w-4 h-4" />
                                </AvatarFallback>
                                </Avatar>
                            )}
                             <div
                                className={cn(
                                'max-w-[85%] rounded-xl p-3 text-sm whitespace-pre-wrap shadow-md',
                                message.role === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-br-none'
                                    : 'bg-card text-card-foreground rounded-bl-none'
                                )}
                            >
                                {message.content}
                            </div>
                        </div>
                         <div className="w-full max-w-[85%]">
                            <ImageGenerationStatus message={message} />
                        </div>
                    </div>
                </div>
            ))}
            {isLoading && messages.at(-1)?.role === 'user' && (
                <div className="flex items-start gap-3 justify-start">
                <Avatar className="w-8 h-8 border-2 border-primary shrink-0">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                    <Sparkles className="w-4 h-4" />
                    </AvatarFallback>
                </Avatar>
                <div className="bg-card text-card-foreground rounded-xl p-3 shadow-md rounded-bl-none">
                    <div className="flex items-center space-x-1">
                    <span className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                    <span className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                    <span className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse"></span>
                    </div>
                </div>
                </div>
            )}
            </div>
        </main>
        <footer className="p-3 border-t border-border bg-card">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Peça uma oração, um versículo..."
                className="flex-1"
                disabled={isLoading}
                autoComplete="off"
            />
            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                <Send className="h-5 w-5" />
            </Button>
            </form>
        </footer>
      </motion.div>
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
        <h1 className={cn('text-lg font-headline font-semibold text-foreground truncate', 'sm:text-xl')}>
          Peça sua Oração
        </h1>
        <Button variant="ghost" size="icon" asChild>
            <Link href="/comunidade" aria-label="Ir para o Mural da Comunidade">
                <Users className="h-5 w-5" />
            </Link>
        </Button>
      </header>
       <AnimatePresence mode="wait">
        {renderContent()}
      </AnimatePresence>
    </div>
  );
}
