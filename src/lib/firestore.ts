
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { app } from './firebase';

const db = getFirestore(app);

const PRAYER_REQUESTS_COLLECTION = 'prayer_requests';

export interface PrayerRequest {
    userId: string;
    userName: string;
    userPhotoURL?: string;
    intention: string;
    createdAt: any; // serverTimestamp()
}

export const addPrayerRequest = async (prayer: Omit<PrayerRequest, 'createdAt'>) => {
    try {
        const docRef = await addDoc(collection(db, PRAYER_REQUESTS_COLLECTION), {
            ...prayer,
            createdAt: serverTimestamp(),
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding prayer request to Firestore: ", error);
        throw new Error("Failed to save prayer request.");
    }
};
