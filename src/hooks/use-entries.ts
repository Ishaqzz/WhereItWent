// Live entry feed from Firestore for the signed-in user.
import { getAuth } from '@react-native-firebase/auth';
import { useEffect, useState } from 'react';

import { subscribeEntries, type Entry } from '@/lib/db';

export function useEntries(): { entries: Entry[]; ready: boolean } {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const user = getAuth().currentUser;
    if (!user) {
      return;
    }
    const unsubscribe = subscribeEntries(user.uid, (next) => {
      setEntries(next);
      setReady(true);
    });
    return unsubscribe;
  }, []);

  return { entries, ready };
}

export function useUid(): string | null {
  const user = getAuth().currentUser;
  return user?.uid ?? null;
}