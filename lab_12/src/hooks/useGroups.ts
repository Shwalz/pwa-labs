import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';

import { db } from '../firebase';
import { opisBledu } from '../lib/errors';
import type { Group } from '../lib/types';

const ZNAKI = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function losowyKod(): string {
  let kod = '';
  for (let i = 0; i < 6; i += 1) {
    kod += ZNAKI[Math.floor(Math.random() * ZNAKI.length)];
  }
  return kod;
}

export type GroupsApi = {
  groups: Group[];
  loading: boolean;
  error?: string;
  createGroup: (name: string) => Promise<string>;
  joinGroup: (code: string) => Promise<string>;
};

export function useGroups(uid: string | undefined, email: string | undefined): GroupsApi {
  const [stan, setStan] = useState<{ uid?: string; groups: Group[]; error?: string }>({ groups: [] });

  useEffect(() => {
    if (!uid) {
      return;
    }
    const q = query(collection(db, 'groups'), where('members', 'array-contains', uid));
    return onSnapshot(
      q,
      (snapshot) => {
        const lista = snapshot.docs
          .map((snap) => {
            const data = snap.data();
            return {
              id: snap.id,
              name: data.name ?? '',
              code: data.code ?? '',
              ownerId: data.ownerId ?? '',
              members: (data.members ?? []) as string[],
              memberNames: (data.memberNames ?? {}) as Record<string, string>,
            };
          })
          .sort((a, b) => a.name.localeCompare(b.name));
        setStan({ uid, groups: lista });
      },
      (err) => setStan({ uid, groups: [], error: opisBledu(err) }),
    );
  }, [uid]);

  const createGroup = useCallback(
    async (name: string) => {
      if (!uid) {
        throw new Error('Nie jesteś zalogowany.');
      }
      const code = losowyKod();
      const group = await addDoc(collection(db, 'groups'), {
        name,
        code,
        ownerId: uid,
        members: [uid],
        memberNames: { [uid]: email ?? uid },
      });
      await setDoc(doc(db, 'joinCodes', code), { groupId: group.id, ownerId: uid });
      return group.id;
    },
    [uid, email],
  );

  const joinGroup = useCallback(
    async (code: string) => {
      if (!uid) {
        throw new Error('Nie jesteś zalogowany.');
      }
      const kod = code.trim().toUpperCase();
      const wpis = await getDoc(doc(db, 'joinCodes', kod));
      if (!wpis.exists()) {
        throw new Error('Nie ma grupy o takim kodzie.');
      }
      const groupId = wpis.data().groupId as string;
      await updateDoc(doc(db, 'groups', groupId), {
        members: arrayUnion(uid),
        [`memberNames.${uid}`]: email ?? uid,
      });
      return groupId;
    },
    [uid, email],
  );

  const aktualne = stan.uid === uid;
  return {
    groups: aktualne ? stan.groups : [],
    loading: Boolean(uid) && !aktualne,
    error: aktualne ? stan.error : undefined,
    createGroup,
    joinGroup,
  };
}
