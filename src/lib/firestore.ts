
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { app } from './firebase';

const db = getFirestore(app);

const PRAYER_REQUESTS_COLLECTION = 'prayer_requests';

export interface PrayerRequest {
    id: string;
    userId: string;
    userName: string;
    userPhotoURL?: string;
    intention: string;
    createdAt: any; // serverTimestamp()
}

export const addPrayerRequest = async (prayer: Omit<PrayerRequest, 'id' | 'createdAt'>) => {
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


export const getPrayerRequests = (callback: (prayers: PrayerRequest[]) => void) => {
    const q = query(collection(db, PRAYER_REQUESTS_COLLECTION), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const prayers: PrayerRequest[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            prayers.push({
                id: doc.id,
                ...data,
                // Timestamps can be null if the server hasn't set them yet.
                createdAt: data.createdAt?.toDate() || new Date(),
            } as PrayerRequest);
        });
        callback(prayers);
    }, (error) => {
        console.error("Error fetching prayer requests: ", error);
        // You could also call the callback with an empty array or an error state
        callback([]);
    });

    return unsubscribe; // Return the function to unsubscribe from the listener
};
