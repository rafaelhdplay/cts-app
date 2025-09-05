
'use client';

import { PrayerRequest } from '@/lib/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, HeartHandshake, FlameKindling } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuth } from '@/hooks/useAuth';
import { toggleAmen, togglePrayed } from '@/lib/firestore';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

interface PrayerCardProps {
  prayer: PrayerRequest;
}

export function PrayerCard({ prayer }: PrayerCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const getInitials = (name: string) => {
    if (!name || name === 'Anônimo') return <User className="h-5 w-5" />;
    const initials = name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('');
    return initials.toUpperCase();
  };
  
  const timeAgo = prayer.createdAt ? formatDistanceToNow(new Date(prayer.createdAt), {
      addSuffix: true,
      locale: ptBR,
    }) : 'agora mesmo';

  const handleInteraction = async (type: 'amen' | 'prayed') => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Login Necessário",
        description: "Você precisa estar logado para interagir.",
      });
      return;
    }

    try {
      if (type === 'amen') {
        await toggleAmen(prayer.id, user.uid);
      } else {
        await togglePrayed(prayer.id, user.uid);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível registrar sua interação. Tente novamente.",
      });
    }
  };

  const userHasPrayed = user && prayer.prayedBy?.includes(user.uid);
  const userHasAmened = user && prayer.amenBy?.includes(user.uid);

  const renderAvatar = () => {
    if (prayer.userName === 'Cruz Terra Santa') {
      return (
        <Avatar className="w-10 h-10 border bg-muted">
            <AvatarImage src="/icons/apple-touch-icon.png" alt="Cruz Terra Santa" />
            <AvatarFallback>CTS</AvatarFallback>
        </Avatar>
      );
    }

    return (
      <Avatar className="w-10 h-10 border">
        {prayer.userPhotoURL ? (
            <AvatarImage src={prayer.userPhotoURL} alt={prayer.userName} />
        ) : null }
        <AvatarFallback>{getInitials(prayer.userName)}</AvatarFallback>
      </Avatar>
    );
  };

  return (
    <Card className="bg-muted/50">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-start gap-4">
          {renderAvatar()}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <p className="font-semibold text-sm">{prayer.userName}</p>
              <p className="text-xs text-muted-foreground">{timeAgo}</p>
            </div>
            <p className="text-sm text-card-foreground whitespace-pre-wrap">{prayer.intention}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
            <Button 
              variant={userHasPrayed ? "secondary" : "ghost"} 
              size="sm" 
              className="text-muted-foreground"
              onClick={() => handleInteraction('prayed')}
              title="Rezei por você"
            >
                <HeartHandshake className={cn("mr-2 h-4 w-4", userHasPrayed && "text-blue-500 fill-blue-500/20")} />
                {prayer.prayedCount || 0}
            </Button>
            <Button 
              variant={userHasAmened ? "secondary" : "ghost"} 
              size="sm" 
              className="text-muted-foreground"
              onClick={() => handleInteraction('amen')}
              title="Acender uma vela"
            >
                <FlameKindling className={cn("mr-2 h-4 w-4", userHasAmened && "text-primary fill-primary/20")} />
                {prayer.amenCount || 0}
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
