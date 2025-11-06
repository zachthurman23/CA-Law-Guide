import { db } from '../firebaseConfig';
import { HistoryItem, PenalCodeHistoryItem, ReportHistoryItem, TranslationHistoryItem } from '../types';

const HISTORY_COLLECTION = 'history';

export const getHistory = async (userId: string): Promise<HistoryItem[]> => {
    if (!userId) return [];
    try {
        const querySnapshot = await db.collection(HISTORY_COLLECTION)
            .where('userId', '==', userId)
            .orderBy('timestamp', 'desc')
            .get();
        const items: HistoryItem[] = [];
        querySnapshot.forEach((doc) => {
            items.push({ id: doc.id, ...doc.data() } as HistoryItem);
        });
        return items;
    } catch (error) {
        console.error("Failed to fetch history from Firestore", error);
        return [];
    }
};

type HistoryItemInput = Omit<PenalCodeHistoryItem, 'id' | 'timestamp'> | Omit<ReportHistoryItem, 'id' | 'timestamp'> | Omit<TranslationHistoryItem, 'id' | 'timestamp'>;

export const addHistoryItem = async (userId: string, item: HistoryItemInput): Promise<void> => {
    if (!userId) return;
    try {
        await db.collection(HISTORY_COLLECTION).add({
            ...item,
            userId: userId,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Failed to add history item to Firestore", error);
    }
};

export const clearHistory = async (userId: string): Promise<void> => {
    if (!userId) return;
    try {
        const q = db.collection(HISTORY_COLLECTION).where('userId', '==', userId);
        const querySnapshot = await q.get();
        const batch = db.batch();
        querySnapshot.forEach((doc) => {
            batch.delete(doc.ref);
        });
        await batch.commit();
    } catch (error) {
        console.error("Failed to clear history from Firestore", error);
    }
};