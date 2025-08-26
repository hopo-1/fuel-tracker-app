import AsyncStorage from '@react-native-async-storage/async-storage';
import firebase from 'firebase/app';
import 'firebase/firestore';
import { Refill, SearchState } from '../types';
import { firebaseConfig } from './firebase';

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();

const STORAGE_KEY = '@fuel_refills';
const SEARCH_STATE_KEY = '@search_state';

// Save refill to both local storage and Firebase
export const saveRefill = async (refill: Refill) => {
    try {
        // Check for duplicates in Firebase
        const q = query(collection(db, 'refills'), 
            where('licensePlate', '==', refill.licensePlate),
            where('date', '==', refill.date));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            throw new Error('Duplicate entry for the same license plate and date.');
        }

        // Save to Firebase
        await addDoc(collection(db, 'refills'), refill);

        // Save to local storage
        const existingRefills = await getRefills();
        existingRefills.push(refill);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(existingRefills));

        return true;
    } catch (error) {
        console.error('Error saving refill:', error);
        throw error;
    }
};

// Get refills from Firebase with offline support
export const getRefills = async (): Promise<Refill[]> => {
    try {
        // Try to get from Firebase first
        const refillsCollection = collection(db, 'refills');
        const querySnapshot = await getDocs(refillsCollection);
        const firebaseRefills = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Refill[];

        // Save to local storage for offline access
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(firebaseRefills));

        return firebaseRefills;
    } catch (error) {
        console.error('Error retrieving refills from Firebase:', error);

        // Fallback to local storage
        try {
            const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
            return jsonValue != null ? JSON.parse(jsonValue) : [];
        } catch (localError) {
            console.error('Error retrieving refills from local storage:', localError);
            return [];
        }
    }
};

// Set up real-time listener for Firebase updates
export const setupRefillListener = (callback: (refills: Refill[]) => void) => {
    const unsubscribe = onSnapshot(collection(db, 'refills'), (querySnapshot) => {
        const refills = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Refill[];
        callback(refills);
    });

    return unsubscribe;
};

// Delete refill from both local storage and Firebase
export const deleteRefill = async (id: string) => {
    try {
        // Delete from Firebase
        await deleteDoc(doc(db, 'refills', id));

        // Update local storage
        const existingRefills = await getRefills();
        const updatedRefills = existingRefills.filter(r => r.id !== id);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRefills));

        return true;
    } catch (error) {
        console.error('Error deleting refill:', error);
        throw error;
    }
};

// Update refill in both local storage and Firebase
export const updateRefill = async (updatedRefill: Refill) => {
    try {
        // Update in Firebase
        const refillRef = doc(db, 'refills', updatedRefill.id);
        await updateDoc(refillRef, updatedRefill);

        // Update local storage
        const existingRefills = await getRefills();
        const index = existingRefills.findIndex(r => r.id === updatedRefill.id);

        if (index !== -1) {
            existingRefills[index] = updatedRefill;
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(existingRefills));
        }

        return true;
    } catch (error) {
        console.error('Error updating refill:', error);
        throw error;
    }
};

// Get last refill for a specific license plate
export const getLastRefill = async (licensePlate: string): Promise<Refill | null> => {
    try {
        const q = query(collection(db, 'refills'), 
            where('licensePlate', '==', licensePlate),
            orderBy('date', 'desc'),
            limit(1));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return null;
        }

        const doc = querySnapshot.docs[0];
        return {
            id: doc.id,
            ...doc.data()
        } as Refill;
    } catch (error) {
        console.error('Error getting last refill:', error);
        return null;
    }
};

// Search for refills by license plate
export const searchRefillsByLicensePlate = async (licensePlate: string): Promise<Refill[]> => {
    try {
        const q = query(collection(db, 'refills'), 
            where('licensePlate', '==', licensePlate));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Refill[];
    } catch (error) {
        console.error('Error searching refills:', error);
        return [];
    }
};

// Save search state
export const saveSearchState = async (searchState: SearchState) => {
    try {
        await AsyncStorage.setItem(SEARCH_STATE_KEY, JSON.stringify(searchState));
    } catch (error) {
        console.error('Error saving search state:', error);
    }
};

// Get search state
export const getSearchState = async (): Promise<SearchState | null> => {
    try {
        const jsonValue = await AsyncStorage.getItem(SEARCH_STATE_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
        console.error('Error retrieving search state:', error);
        return null;
    }
};
