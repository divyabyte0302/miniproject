import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  collection,
  addDoc,
  getDocFromServer,
  onSnapshot,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { WearableMeasurement, ConnectedDevice, HealthSnapshot, UserProfile } from '../types';

// Initialize Firebase App Singleton
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const auth = getAuth(app);

// State tracking for backend connection and synchronization
export interface FirebaseSyncState {
  isConnected: boolean;
  isAuthenticated: boolean;
  currentUserUid: string | null;
  totalSyncedMeasurements: number;
  lastSyncTimestamp: string | null;
  connectionError: string | null;
}

let syncState: FirebaseSyncState = {
  isConnected: false,
  isAuthenticated: false,
  currentUserUid: null,
  totalSyncedMeasurements: 0,
  lastSyncTimestamp: null,
  connectionError: null,
};

const listeners = new Set<(state: FirebaseSyncState) => void>();

function notifySyncListeners() {
  listeners.forEach((fn) => fn({ ...syncState }));
}

export function subscribeFirebaseSync(callback: (state: FirebaseSyncState) => void): () => void {
  listeners.add(callback);
  callback({ ...syncState });
  return () => {
    listeners.delete(callback);
  };
}

// Mandatory testConnection function according to Firebase Integration Skill
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    syncState.isConnected = true;
    syncState.connectionError = null;
    notifySyncListeners();
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase connection: client appears offline.', error.message);
      syncState.isConnected = false;
      syncState.connectionError = 'Client is offline. Local cache enabled.';
    } else {
      // Permission-denied or non-existent document on test path is expected and confirms server response
      syncState.isConnected = true;
      syncState.connectionError = null;
    }
    notifySyncListeners();
    return syncState.isConnected;
  }
}

// Ensure anonymous authentication for Firestore security rules compliance
export async function initFirebaseAuth(): Promise<FirebaseUser | null> {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        syncState.isAuthenticated = true;
        syncState.currentUserUid = user.uid;
        notifySyncListeners();
        resolve(user);
      } else {
        try {
          const cred = await signInAnonymously(auth);
          syncState.isAuthenticated = true;
          syncState.currentUserUid = cred.user.uid;
          notifySyncListeners();
          resolve(cred.user);
        } catch (err) {
          console.warn('Anonymous sign in fallback:', err);
          syncState.isAuthenticated = false;
          notifySyncListeners();
          resolve(null);
        }
      }
    });
  });
}

// Initialize immediately on module load
initFirebaseAuth().then(() => {
  testConnection();
});

/**
 * Persists a real-time Bluetooth wearable measurement directly into Firestore
 */
export async function saveWearableMeasurementToFirestore(
  measurement: WearableMeasurement
): Promise<{ success: boolean; docId?: string; error?: string }> {
  try {
    const userUid = auth.currentUser?.uid || measurement.userId || 'anon_user';
    const cleanMeasurement = {
      ...measurement,
      userId: userUid,
      uploadedAt: new Date().toISOString(),
      firestoreSynced: true,
    };

    const docRef = await addDoc(collection(db, 'wearable_measurements'), cleanMeasurement);
    
    syncState.totalSyncedMeasurements += 1;
    syncState.lastSyncTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    syncState.isConnected = true;
    notifySyncListeners();

    return { success: true, docId: docRef.id };
  } catch (err: any) {
    console.warn('Firestore measurement sync notice:', err?.message || err);
    return { success: false, error: err?.message || 'Sync failed' };
  }
}

/**
 * Persists a connected Bluetooth wearable device profile into Firestore
 */
export async function saveWearableDeviceToFirestore(
  device: ConnectedDevice
): Promise<{ success: boolean; error?: string }> {
  try {
    const userUid = auth.currentUser?.uid || 'anon_user';
    const deviceDoc = {
      id: device.id,
      userId: userUid,
      name: device.name,
      brand: device.brand,
      model: device.model,
      category: device.category,
      connectionType: device.connectionType,
      status: device.status,
      batteryLevel: device.batteryLevel,
      lastSync: device.lastSync,
      bluetoothAddress: device.bluetoothAddress || 'BLE_MAC_N/A',
      rssi: device.rssi ?? -60,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'wearable_devices', device.id), deviceDoc, { merge: true });
    return { success: true };
  } catch (err: any) {
    console.warn('Firestore device registration notice:', err?.message || err);
    return { success: false, error: err?.message };
  }
}

/**
 * Persists a daily health snapshot into Firestore
 */
export async function saveHealthSnapshotToFirestore(
  snapshot: HealthSnapshot
): Promise<{ success: boolean; error?: string }> {
  try {
    const userUid = auth.currentUser?.uid || snapshot.userId || 'anon_user';
    await setDoc(doc(db, 'health_snapshots', snapshot.id || `snap_${snapshot.date}`), {
      ...snapshot,
      userId: userUid,
      syncedAt: new Date().toISOString(),
    }, { merge: true });
    return { success: true };
  } catch (err: any) {
    console.warn('Firestore snapshot sync notice:', err?.message);
    return { success: false, error: err?.message };
  }
}

/**
 * Persists a daily lifestyle tracking record into Firestore
 */
export async function saveLifestyleRecordToFirestore(
  record: any
): Promise<{ success: boolean; error?: string }> {
  try {
    const userUid = auth.currentUser?.uid || record.userId || 'anon_user';
    await setDoc(doc(db, 'lifestyle_records', record.id || `lifestyle_${record.date}`), {
      ...record,
      userId: userUid,
      syncedAt: new Date().toISOString(),
    }, { merge: true });
    return { success: true };
  } catch (err: any) {
    console.warn('Firestore lifestyle sync notice:', err?.message);
    return { success: false, error: err?.message };
  }
}

/**
 * Persists user profile updates to Firestore
 */
export async function saveUserProfileToFirestore(
  user: UserProfile
): Promise<{ success: boolean; error?: string }> {
  try {
    const uid = auth.currentUser?.uid || user.uid;
    await setDoc(doc(db, 'users', uid), {
      ...user,
      uid,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
    return { success: true };
  } catch (err: any) {
    console.warn('Firestore profile sync notice:', err?.message);
    return { success: false, error: err?.message };
  }
}

/**
 * Subscribes to live wearable measurements from Firestore
 */
export function subscribeRecentFirestoreMeasurements(
  callback: (measurements: WearableMeasurement[]) => void
): () => void {
  try {
    const q = query(
      collection(db, 'wearable_measurements'),
      orderBy('timestamp', 'desc'),
      limit(25)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const items: WearableMeasurement[] = [];
        snapshot.forEach((d) => {
          items.push({ id: d.id, ...d.data() } as WearableMeasurement);
        });
        callback(items);
      },
      (error) => {
        console.warn('Firestore listener fallback:', error.message);
      }
    );
  } catch (err) {
    console.warn('Subscribe error:', err);
    return () => {};
  }
}
