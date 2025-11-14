
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove, increment, getDoc, where, deleteDoc, getDocs, setDoc } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { app } from './firebase';
import { User } from 'firebase/auth';

const db = getFirestore(app);

const PRAYER_REQUESTS_COLLECTION = 'prayer_requests';
const CHATS_COLLECTION = 'chats';
const ADMIN_EMAIL = 'cruzterrasanta@outlook.com';

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: any;
    imageGenerationStatus?: 'PENDING' | 'SUCCESS' | 'ERROR' | 'NONE';
    generatedImageUrl?: string | null;
    generatedImagePrompt?: string | null;
    errorDetails?: string | null;
}
export interface PrayerRequest {
    id: string;
    userId: string;
    userName: string;
    userPhotoURL?: string;
    intention: string;
    createdAt: any; // serverTimestamp()
    status: 'pendente' | 'aprovado' | 'rejeitado';
    amenCount: number;
    prayedCount: number;
    amenBy: string[];
    prayedBy: string[];
    amenByNames?: string[];
    prayedByNames?: string[];
}

export const addPrayerRequest = async (prayer: Omit<PrayerRequest, 'id' | 'createdAt' | 'amenCount' | 'prayedCount' | 'amenBy' | 'prayedBy' | 'status' | 'amenByNames' | 'prayedByNames'>, userEmail: string | null) => {
    try {
        const status = userEmail === ADMIN_EMAIL ? 'aprovado' : 'pendente';

        const docRef = await addDoc(collection(db, PRAYER_REQUESTS_COLLECTION), {
            ...prayer,
            createdAt: serverTimestamp(),
            status: status,
            amenCount: 0,
            prayedCount: 0,
            amenBy: [],
            prayedBy: [],
            amenByNames: [],
            prayedByNames: [],
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding prayer request to Firestore: ", error);
        throw new Error("Failed to save prayer request.");
    }
};


export const getPrayerRequests = (callback: (prayers: PrayerRequest[]) => void) => {
    const q = query(
        collection(db, PRAYER_REQUESTS_COLLECTION), 
        where('status', '==', 'aprovado'), 
        orderBy('createdAt', 'desc')
    );
    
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

// --- Funções de Moderação ---

export const getPendingPrayerRequests = async (): Promise<PrayerRequest[]> => {
    const q = query(
        collection(db, PRAYER_REQUESTS_COLLECTION),
        where('status', '==', 'pendente'),
        orderBy('createdAt', 'asc')
    );

    try {
        const querySnapshot = await getDocs(q);
        const prayers: PrayerRequest[] = [];
        querySnapshot.forEach((doc) => {
            prayers.push({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
            } as PrayerRequest);
        });
        return prayers;
    } catch (error) {
        console.error("Error fetching pending prayer requests: ", error);
        throw new Error("Failed to fetch pending requests.");
    }
};

export const updatePrayerRequestStatus = async (prayerId: string, status: 'aprovado' | 'rejeitado') => {
    const prayerRef = doc(db, PRAYER_REQUESTS_COLLECTION, prayerId);
    try {
        if (status === 'rejeitado') {
            await deleteDoc(prayerRef);
        } else {
            await updateDoc(prayerRef, { status: status });
        }
    } catch (error) {
        console.error(`Error updating prayer status for ${prayerId}: `, error);
        throw new Error("Failed to update prayer status.");
    }
};

export const deletePrayerRequest = async (prayerId: string) => {
    const prayerRef = doc(db, PRAYER_REQUESTS_COLLECTION, prayerId);
    try {
        await deleteDoc(prayerRef);
    } catch (error) {
        console.error(`Error deleting prayer request ${prayerId}: `, error);
        throw new Error("Failed to delete prayer request.");
    }
}

export const updatePrayerIntention = async (prayerId: string, newIntention: string) => {
    const prayerRef = doc(db, PRAYER_REQUESTS_COLLECTION, prayerId);
    try {
        await updateDoc(prayerRef, { intention: newIntention });
    } catch (error) {
        console.error(`Error updating prayer intention for ${prayerId}: `, error);
        throw new Error("Failed to update prayer intention.");
    }
};


// --- Funções de Interação ---

const toggleInteraction = async (prayerId: string, user: User, field: 'amen' | 'prayed') => {
    if (!user || !user.uid) {
        console.log("Usuário não logado, não pode interagir.");
        return;
    }

    const prayerRef = doc(db, PRAYER_REQUESTS_COLLECTION, prayerId);
    
    try {
        const prayerSnap = await getDoc(prayerRef);
        if (!prayerSnap.exists()) {
            throw new Error("Pedido de oração não encontrado.");
        }
        
        let userName = user.displayName || 'Anônimo';
        if (user.email === ADMIN_EMAIL) {
            userName = 'Cruz Terra Santa';
        }

        const prayerData = prayerSnap.data() as PrayerRequest;
        const fieldBy = field === 'amen' ? 'amenBy' : 'prayedBy';
        const fieldCount = field === 'amen' ? 'amenCount' : 'prayedCount';
        const fieldByNames = field === 'amen' ? 'amenByNames' : 'prayedByNames';

        const alreadyInteracted = prayerData[fieldBy]?.includes(user.uid);

        if (alreadyInteracted) {
            await updateDoc(prayerRef, {
                [fieldBy]: arrayRemove(user.uid),
                [fieldByNames]: arrayRemove(userName),
                [fieldCount]: increment(-1),
            });
        } else {
            await updateDoc(prayerRef, {
                [fieldBy]: arrayUnion(user.uid),
                [fieldByNames]: arrayUnion(userName),
                [fieldCount]: increment(1),
            });
        }
    } catch (error) {
        console.error(`Erro ao atualizar interação '${field}':`, error);
        throw new Error("Não foi possível atualizar a interação.");
    }
};

export const toggleAmen = (prayerId: string, user: User) => {
    return toggleInteraction(prayerId, user, 'amen');
};

export const togglePrayed = (prayerId: string, user: User) => {
    return toggleInteraction(prayerId, user, 'prayed');
};


// --- Chat History Functions ---

export const getChatHistory = (userId: string, callback: (messages: ChatMessage[]) => void) => {
  const chatDocRef = doc(db, CHATS_COLLECTION, userId);
  const messagesColRef = collection(chatDocRef, 'messages');
  const q = query(messagesColRef, orderBy('timestamp', 'asc'));

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const messages: ChatMessage[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      messages.push({
        id: doc.id,
        ...data,
        timestamp: data.timestamp?.toDate() || new Date(),
      } as ChatMessage);
    });
    callback(messages);
  }, (error) => {
    console.error("Error fetching chat history: ", error);
    callback([]);
  });

  return unsubscribe;
};

export const addChatMessage = async (userId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
  const chatDocRef = doc(db, CHATS_COLLECTION, userId);
  const messagesColRef = collection(chatDocRef, 'messages');

  let messageData: any = {
    ...message,
    timestamp: serverTimestamp(),
  };

  // Se a mensagem é do usuário, marca para geração de imagem.
  if (message.role === 'user') {
    messageData = {
      ...messageData,
      imageGenerationStatus: 'PENDING',
      generatedImageUrl: null,
      generatedImagePrompt: null,
      errorDetails: null,
    };
  } else {
    // Respostas do assistente não geram imagens.
    messageData = {
      ...messageData,
      imageGenerationStatus: 'NONE',
    };
  }

  try {
    const chatDoc = await getDoc(chatDocRef);
    if (!chatDoc.exists()) {
      await setDoc(chatDocRef, { owner: userId, lastUpdate: serverTimestamp() });
    }

    const docRef = await addDoc(messagesColRef, messageData);

    // Atualiza o documento principal do chat para registrar a última atividade
    await updateDoc(chatDocRef, { lastUpdate: serverTimestamp() });

    return docRef.id;
  } catch (error) {
    console.error("Error adding chat message to Firestore: ", error);
    throw new Error("Failed to save chat message.");
  }
};
