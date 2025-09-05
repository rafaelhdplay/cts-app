
'use client';

import { PrayerRequest } from '@/lib/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Heart, Hand } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface PrayerCardProps {
  prayer: PrayerRequest;
}

export function PrayerCard({ prayer }: PrayerCardProps) {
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


  return (
    <Card className="bg-muted/50">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-start gap-4">
          <Avatar className="w-10 h-10 border">
            <AvatarImage src={prayer.userPhotoURL} alt={prayer.userName} />
            <AvatarFallback>{getInitials(prayer.userName)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <p className="font-semibold text-sm">{prayer.userName}</p>
              <p className="text-xs text-muted-foreground">{timeAgo}</p>
            </div>
            <p className="text-sm text-card-foreground whitespace-pre-wrap">{prayer.intention}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
                <Hand className="mr-2 h-4 w-4"/>
                Rezei por você
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground">
                <Heart className="mr-2 h-4 w-4"/>
                Amém
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
