
'use client';

import { PrayerRequest } from '@/lib/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Trash2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuth } from '@/hooks/useAuth';
import { toggleAmen, togglePrayed } from '@/lib/firestore';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface PrayerCardProps {
  prayer: PrayerRequest;
  onDelete: (id: string) => void;
  onEdit: (prayer: PrayerRequest) => void;
}

const TooltipNamesList = ({ names }: { names?: string[] }) => {
    if (!names || names.length === 0) {
        return <p className="text-xs">Ninguém interagiu ainda.</p>;
    }
    const displayNames = names.slice(0, 10);
    const remainingCount = names.length - displayNames.length;

    return (
        <div>
            {displayNames.map((name, index) => (
                <p key={index} className="text-xs leading-snug">{name}</p>
            ))}
            {remainingCount > 0 && (
                <p className="text-xs leading-snug text-muted-foreground mt-1">
                    e mais {remainingCount} {remainingCount === 1 ? 'pessoa' : 'pessoas'}...
                </p>
            )}
        </div>
    );
};

export function PrayerCard({ prayer, onEdit, onDelete }: PrayerCardProps) {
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
        await toggleAmen(prayer.id, user);
      } else {
        await togglePrayed(prayer.id, user);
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
  const isAdmin = user && user.email === 'cruzterrasanta@outlook.com';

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
  
  const handleEditClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    onEdit(prayer);
  }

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
        <div className="flex justify-between items-center">
            <div className="flex justify-end gap-2">
                <TooltipProvider delayDuration={200}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button 
                        variant={userHasPrayed ? "secondary" : "ghost"} 
                        size="sm" 
                        className={cn("transition-all", userHasPrayed && "text-blue-600 dark:text-blue-400")}
                        onClick={() => handleInteraction('prayed')}
                        disabled={!user}
                        >
                            Rezar por você 🙏
                            <span className="ml-2 font-bold">{prayer.prayedCount || 0}</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                    <TooltipNamesList names={prayer.prayedByNames} />
                    </TooltipContent>
                </Tooltip>
                </TooltipProvider>

                <TooltipProvider delayDuration={200}>
                <Tooltip>
                    <TooltipTrigger asChild>
                    <Button 
                        variant={userHasAmened ? "secondary" : "ghost"} 
                        size="sm" 
                        className={cn("transition-all", userHasAmened && "text-amber-600 dark:text-amber-500")}
                        onClick={() => handleInteraction('amen')}
                        disabled={!user}
                    >
                        Acender uma vela 🕯️
                        <span className="ml-2 font-bold">{prayer.amenCount || 0}</span>
                    </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                    <TooltipNamesList names={prayer.amenByNames} />
                    </TooltipContent>
                </Tooltip>
                </TooltipProvider>
            </div>

            {isAdmin && (
                <div className="flex gap-2">
                     <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary" onClick={handleEditClick}>
                        <Pencil className="h-4 w-4 mr-1"/> Editar
                    </Button>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
                                <Trash2 className="h-4 w-4 mr-1"/> Excluir
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação não pode ser desfeita. Isso excluirá permanentemente o pedido de oração do mural da comunidade.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDelete(prayer.id)} className="bg-destructive hover:bg-destructive/90">
                                Sim, excluir
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
