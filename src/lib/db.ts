// Firestore data layer (spec: users/{uid}/entries/{entryId}, offline first).
// Amounts are integer paise. The UI reads from snapshot listeners and never
// waits for the server before closing the Confirm sheet.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  type Unsubscribe,
} from '@react-native-firebase/firestore';

export type EntryType = 'expense' | 'income';
export type PaymentMethod = 'upi' | 'cash';
export type EntrySource = 'voice' | 'text';

export interface Entry {
  id: string;
  type: EntryType;
  amount: number; // paise
  category: string;
  payment_method: PaymentMethod;
  note: string | null;
  raw_text: string | null;
  source: EntrySource;
  occurred_at: string; // YYYY-MM-DD (local)
  created_at: string; // ISO timestamp
}

export type NewEntry = Omit<Entry, 'id' | 'created_at'>;

function entries(uid: string) {
  return collection(getFirestore(), 'users', uid, 'entries');
}

/** Live entries, newest first. Fires immediately from cache (offline first). */
export function subscribeEntries(
  uid: string,
  onChange: (entries: Entry[]) => void,
): Unsubscribe {
  return onSnapshot(
    query(entries(uid), orderBy('occurred_at', 'desc')),
    (snapshot) => {
      onChange(
        snapshot.docs.map((d) => ({
          ...(d.data() as Omit<Entry, 'id'>),
          id: d.id,
        })),
      );
    },
  );
}

export async function addEntry(
  uid: string,
  entry: NewEntry,
): Promise<string> {
  const ref = await addDoc(entries(uid), {
    ...entry,
    created_at: new Date().toISOString(),
  });
  return ref.id;
}

export async function updateEntry(
  uid: string,
  id: string,
  patch: Partial<Omit<Entry, 'id'>>,
): Promise<void> {
  await updateDoc(doc(entries(uid), id), patch);
}

export async function deleteEntry(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(entries(uid), id));
}