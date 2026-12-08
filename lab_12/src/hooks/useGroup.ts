import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';

import { db } from '../firebase';
import type { GroupExpense } from '../lib/balance';
import { opisBledu } from '../lib/errors';
import type { Group, GroupExpenseInput } from '../lib/types';

export type GroupApi = {
  group?: Group;
  expenses: GroupExpense[];
  loading: boolean;
  error?: string;
  addExpense: (input: GroupExpenseInput) => Promise<void>;
  updateExpense: (id: string, input: GroupExpenseInput) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
  leaveGroup: (uid: string) => Promise<void>;
};

type Stan = {
  groupId?: string;
  group?: Group;
  expenses: GroupExpense[];
  error?: string;
  wczytano?: boolean;
};

export function useGroup(groupId: string | undefined): GroupApi {
  const [stan, setStan] = useState<Stan>({ expenses: [] });

  useEffect(() => {
    if (!groupId) {
      return;
    }
    const unsubGroup = onSnapshot(
      doc(db, 'groups', groupId),
      (snap) => {
        const data = snap.data();
        const group: Group | undefined = data
          ? {
              id: snap.id,
              name: data.name ?? '',
              code: data.code ?? '',
              ownerId: data.ownerId ?? '',
              members: (data.members ?? []) as string[],
              memberNames: (data.memberNames ?? {}) as Record<string, string>,
            }
          : undefined;
        setStan((poprzedni) => ({ ...poprzedni, groupId, group, error: undefined, wczytano: true }));
      },
      (err) => setStan((poprzedni) => ({ ...poprzedni, groupId, error: opisBledu(err), wczytano: true })),
    );
    const unsubExpenses = onSnapshot(
      collection(db, 'groups', groupId, 'expenses'),
      (snapshot) => {
        const lista = snapshot.docs
          .map((snap) => {
            const data = snap.data();
            return {
              id: snap.id,
              title: data.title ?? '',
              amount: Number(data.amount ?? 0),
              payerId: data.payerId ?? '',
              participants: (data.participants ?? []) as string[],
              date: data.date ?? '',
              category: data.category ?? 'Inne',
            };
          })
          .sort((a, b) => b.date.localeCompare(a.date));
        setStan((poprzedni) => ({ ...poprzedni, groupId, expenses: lista }));
      },
      (err) => setStan((poprzedni) => ({ ...poprzedni, groupId, error: opisBledu(err) })),
    );
    return () => {
      unsubGroup();
      unsubExpenses();
    };
  }, [groupId]);

  const addExpense = useCallback(
    async (input: GroupExpenseInput) => {
      if (!groupId) {
        return;
      }
      await addDoc(collection(db, 'groups', groupId, 'expenses'), { ...input });
    },
    [groupId],
  );

  const updateExpense = useCallback(
    async (id: string, input: GroupExpenseInput) => {
      if (!groupId) {
        return;
      }
      await updateDoc(doc(db, 'groups', groupId, 'expenses', id), { ...input });
    },
    [groupId],
  );

  const removeExpense = useCallback(
    async (id: string) => {
      if (!groupId) {
        return;
      }
      await deleteDoc(doc(db, 'groups', groupId, 'expenses', id));
    },
    [groupId],
  );

  const aktualne = stan.groupId === groupId;
  const group = aktualne ? stan.group : undefined;

  const leaveGroup = useCallback(
    async (uid: string) => {
      if (!groupId || !group) {
        return;
      }
      const members = group.members.filter((member) => member !== uid);
      const memberNames = { ...group.memberNames };
      delete memberNames[uid];
      await updateDoc(doc(db, 'groups', groupId), { members, memberNames });
    },
    [groupId, group],
  );

  return {
    group,
    expenses: aktualne ? stan.expenses : [],
    loading: Boolean(groupId) && (!aktualne || !stan.wczytano),
    error: aktualne ? stan.error : undefined,
    addExpense,
    updateExpense,
    removeExpense,
    leaveGroup,
  };
}
