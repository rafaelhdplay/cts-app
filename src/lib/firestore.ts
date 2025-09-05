
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove, increment, getDoc } from 'firebase/firestore';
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
    amenCount: number;
    prayedCount: number;
    amenBy: string[];
    prayedBy: string[];
}

export const addPrayerRequest = async (prayer: Omit<PrayerRequest, 'id' | 'createdAt' | 'amenCount' | 'prayedCount' | 'amenBy' | 'prayedBy'>) => {
    try {
        const docRef = await addDoc(collection(db, PRAYER_REQUESTS_COLLECTION), {
            ...prayer,
            createdAt: serverTimestamp(),
            amenCount: 0,
            prayedCount: 0,
            amenBy: [],
            prayedBy: [],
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
                createdAt: data.createdAt?.toDate() || new Date(),
            } as PrayerRequest);
        });
        callback(prayers);
    }, (error) => {
        console.error("Error fetching prayer requests: ", error);
        callback([]);
    });

    return unsubscribe;
};

const toggleInteraction = async (prayerId: string, userId: string, field: 'amen' | 'prayed') => {
    if (!userId) {
        // Optionally, prompt the user to log in
        console.log("Usuário não logado, não pode interagir.");
        return;
    }

    const prayerRef = doc(db, PRAYER_REQUESTS_COLLECTION, prayerId);
    
    try {
        const prayerSnap = await getDoc(prayerRef);
        if (!prayerSnap.exists()) {
            throw new Error("Pedido de oração não encontrado.");
        }

        const prayerData = prayerSnap.data() as PrayerRequest;
        const fieldBy = field === 'amen' ? 'amenBy' : 'prayedBy';
        const fieldCount = field === 'amen' ? 'amenCount' : 'prayedCount';

        const alreadyInteracted = prayerData[fieldBy]?.includes(userId);

        if (alreadyInteracted) {
            // User is removing their interaction
            await updateDoc(prayerRef, {
                [fieldBy]: arrayRemove(userId),
                [fieldCount]: increment(-1),
            });
        } else {
            // User is adding their interaction
            await updateDoc(prayerRef, {
                [fieldBy]: arrayUnion(userId),
                [fieldCount]: increment(1),
            });
        }
    } catch (error) {
        console.error(`Erro ao atualizar interação '${field}':`, error);
        throw new Error("Não foi possível atualizar a interação.");
    }
};

export const toggleAmen = (prayerId: string, userId: string) => {
    return toggleInteraction(prayerId, userId, 'amen');
};

export const togglePrayed = (prayerId: string, userId: string) => {
    return toggleInteraction(prayerId, userId, 'prayed');
};
