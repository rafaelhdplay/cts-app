'use client';

import { useEffect } from 'react';
import { analytics } from '@/lib/firebase';

export function FirebaseAnalytics() {
  useEffect(() => {
    // This effect will run once on the client side after the component mounts.
    // The 'analytics' promise from firebase.ts will resolve and initialize Analytics.
    analytics.then(instance => {
      if (instance) {
        console.log("Firebase Analytics initialized");
      }
    });
  }, []);

  return null;
}
