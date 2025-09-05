
'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getPendingPrayerRequests,
  updatePrayerRequestStatus,
  PrayerRequest,
} from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ArrowLeft, Check, X, ShieldAlert } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const ModerationCard = ({
  prayer,
  onAction,
  isProcessing,
}: {
  prayer: PrayerRequest;
  onAction: (id: string, status: 'aprovado' | 'rejeitado') => void;
  isProcessing: boolean;
}) => {
  const timeAgo = prayer.createdAt
    ? formatDistanceToNow(new Date(prayer.createdAt), {
        addSuffix: true,
        locale: ptBR,
      })
    : 'agora mesmo';
    
  const getInitials = (name: string) => {
    if (!name || name === 'Anônimo') return 'A';
    const initials = name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('');
    return initials.toUpperCase();
  };

  return (
    <Card className="bg-muted/30">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
         <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8 border">
                <AvatarImage src={prayer.userPhotoURL} alt={prayer.userName} />
                <AvatarFallback>{getInitials(prayer.userName)}</AvatarFallback>
            </Avatar>
            <div>
                 <p className="text-sm font-semibold">{prayer.userName}</p>
                 <p className="text-xs text-muted-foreground">{timeAgo}</p>
            </div>
         </div>
         <Badge variant={prayer.status === 'pendente' ? 'destructive' : 'default'}>{prayer.status}</Badge>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-card-foreground whitespace-pre-wrap py-4">
          {prayer.intention}
        </p>
        <div className="flex justify-end gap-2 pt-2 border-t">
          <Button
            size="sm"
            variant="outline"
            className="btn-reject"
            onClick={() => onAction(prayer.id, 'rejeitado')}
            disabled={isProcessing}
          >
            <X className="mr-2 h-4 w-4" />
            Rejeitar
          </Button>
          <Button
            size="sm"
            onClick={() => onAction(prayer.id, 'aprovado')}
            disabled={isProcessing}
            className="btn-approve"
          >
            <Check className="mr-2 h-4 w-4" />
            Aprovar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default function ModerationPage() {
  const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchPendingPrayers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const pendingPrayers = await getPendingPrayerRequests();
      setPrayers(pendingPrayers);
    } catch (err) {
      setError('Falha ao buscar os pedidos pendentes.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingPrayers();
  }, [fetchPendingPrayers]);

  const handleAction = async (id: string, status: 'aprovado' | 'rejeitado') => {
    setIsProcessing(true);
    try {
      await updatePrayerRequestStatus(id, status);
      setPrayers((prevPrayers) => prevPrayers.filter((p) => p.id !== id));
      toast({
        title: 'Sucesso!',
        description: `O pedido foi ${status === 'aprovado' ? 'aprovado' : 'rejeitado'}.`,
        className: 'bg-green-100 dark:bg-green-800',
      });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível processar a ação.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
        <header className="flex items-center justify-between p-3 border-b border-border bg-card shadow-sm sticky top-0 z-10">
            <Button variant="ghost" size="icon" asChild>
                <Link href="/admin/dashboard" aria-label="Voltar para o painel">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
            </Button>
            <h1 className="text-lg font-headline font-semibold text-foreground truncate sm:text-xl">
                Moderação de Pedidos
            </h1>
            <div className="w-10"></div>
        </header>

        <main className="p-4 sm:p-6">
            <Card>
                <CardHeader>
                    <CardTitle>Pedidos Pendentes</CardTitle>
                    <CardDescription>
                        Revise os pedidos de oração antes de serem publicados no mural da comunidade.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center p-10">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : error ? (
                         <div className="text-center text-destructive p-10">
                            <ShieldAlert className="mx-auto h-8 w-8 mb-2"/>
                            <p>{error}</p>
                        </div>
                    ) : prayers.length === 0 ? (
                        <div className="text-center text-muted-foreground p-10">
                             <Check className="mx-auto h-8 w-8 mb-2 text-green-500"/>
                            <p>Tudo certo por aqui!</p>
                            <p>Não há pedidos pendentes de moderação.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {prayers.map((prayer) => (
                                <ModerationCard
                                    key={prayer.id}
                                    prayer={prayer}
                                    onAction={handleAction}
                                    isProcessing={isProcessing}
                                />
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </main>
    </div>
  );
}
