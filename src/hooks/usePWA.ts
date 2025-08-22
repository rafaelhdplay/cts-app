'use client';

import { useState, useEffect } from 'react';

export function usePWA() {
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // This check ensures we only run on the client side
    if (typeof window !== 'undefined') {
      const isCurrentlyStandalone = 
        window.matchMedia('(display-mode: standalone)').matches || 
        (window.navigator as any).standalone;
      setIsStandalone(isCurrentlyStandalone);
    }
  }, []);

  return { isStandalone };
}
