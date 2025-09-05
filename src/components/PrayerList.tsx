
'use client';

import { useState, useEffect } from 'react';
import { getPrayerRequests, PrayerRequest, deletePrayerRequest, updatePrayerIntention } from '@/lib/firestore';
import { PrayerCard } from './PrayerCard';
import { Skeleton } from '@/components/ui/skeleton';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from './ui/label';

const PrayerListSkeleton = () => (
    <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
            <div className="flex items-start space-x-4" key={i}>
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                </div>
            </div>
        ))}
    </div>
);

const MAX_PRAYER_LENGTH = 500;

export function PrayerList() {
    const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingPrayer, setEditingPrayer] = useState<PrayerRequest | null>(null);
    const [editedIntention, setEditedIntention] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const { toast } = useToast();
    
    const characterCount = editedIntention?.length || 0;

    useEffect(() => {
        const unsubscribe = getPrayerRequests((fetchedPrayers) => {
            setPrayers(fetchedPrayers);
            if (isLoading) {
                setIsLoading(false);
            }
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, [isLoading]);

    const handleDelete = async (id: string) => {
        // Optimistic UI update
        const originalPrayers = [...prayers];
        setPrayers(prayers.filter(p => p.id !== id));

        try {
            await deletePrayerRequest(id);
            toast({
                title: "Excluído!",
                description: "O pedido de oração foi removido com sucesso.",
            });
        } catch (error) {
            // Revert on error
            setPrayers(originalPrayers);
            toast({
                variant: "destructive",
                title: "Erro",
                description: "Não foi possível excluir o pedido. Tente novamente.",
            });
        }
    };
    
    const openEditDialog = (prayer: PrayerRequest) => {
        setEditingPrayer(prayer);
        setEditedIntention(prayer.intention);
    };

    const handleUpdate = async () => {
        if (!editingPrayer || !editedIntention.trim()) return;

        setIsUpdating(true);
        const originalPrayers = [...prayers];
        const updatedPrayers = prayers.map(p => 
            p.id === editingPrayer.id ? { ...p, intention: editedIntention } : p
        );
        setPrayers(updatedPrayers);
        
        try {
            await updatePrayerIntention(editingPrayer.id, editedIntention);
            toast({
                title: "Atualizado!",
                description: "O pedido de oração foi editado com sucesso.",
            });
        } catch (error) {
             setPrayers(originalPrayers);
            toast({
                variant: "destructive",
                title: "Erro",
                description: "Não foi possível editar o pedido. Tente novamente.",
            });
        } finally {
            setIsUpdating(false);
            setEditingPrayer(null);
        }
    };


    if (isLoading) {
        return <PrayerListSkeleton />;
    }

    if (prayers.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-10">
                <p>Ainda não há pedidos de oração.</p>
                <p>Seja o primeiro a compartilhar sua intenção!</p>
            </div>
        )
    }
    
  return (
    <>
    <div className="space-y-4">
       <AnimatePresence>
            {prayers.map((prayer) => (
                 <motion.div
                    key={prayer.id}
                    layout
                    initial={{ opacity: 0, y: -20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                    <PrayerCard 
                        prayer={prayer}
                        onDelete={handleDelete}
                        onEdit={openEditDialog}
                    />
                </motion.div>
            ))}
      </AnimatePresence>
    </div>

    <Dialog open={!!editingPrayer} onOpenChange={(isOpen) => !isOpen && setEditingPrayer(null)}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Editar Intenção</DialogTitle>
                <DialogDescription>
                    Faça as alterações necessárias no pedido de oração abaixo.
                </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-2">
                <Label htmlFor="edit-intention" className="sr-only">Intenção</Label>
                <Textarea
                    id="edit-intention"
                    value={editedIntention}
                    onChange={(e) => setEditedIntention(e.target.value)}
                    className="min-h-[120px]"
                    maxLength={MAX_PRAYER_LENGTH}
                    disabled={isUpdating}
                />
                 <span className={cn(
                      "text-xs ml-auto block text-right",
                      characterCount > MAX_PRAYER_LENGTH ? "text-destructive" : "text-muted-foreground"
                    )}>
                      {characterCount}/{MAX_PRAYER_LENGTH}
                </span>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setEditingPrayer(null)} disabled={isUpdating}>Cancelar</Button>
                <Button onClick={handleUpdate} disabled={isUpdating || !editedIntention.trim() || editedIntention === editingPrayer?.intention}>
                   {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                   Salvar Alterações
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}
