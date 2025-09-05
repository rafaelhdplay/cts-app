
'use client';

import { useState, useEffect } from 'react';
import { getPrayerRequests, PrayerRequest } from '@/lib/firestore';
import { PrayerCard } from './PrayerCard';
import { Skeleton } from '@/components/ui/skeleton';
import { AnimatePresence, motion } from 'framer-motion';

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


export function PrayerList() {
    const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);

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
                    <PrayerCard prayer={prayer} />
                </motion.div>
            ))}
      </AnimatePresence>
    </div>
  );
}
