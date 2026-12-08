import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';

import { db } from '../firebase';
import { opisBledu } from '../lib/errors';
import type { Expense, ExpenseInput } from '../lib/types';

function naWydatek(snapshot: QueryDocumentSnapshot<DocumentData>): Expense {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    ownerId: data.ownerId,
    title: data.title ?? '',
    amount: Number(data.amount ?? 0),
    category: data.category ?? 'Inne',
    date: data.date ?? '',
  };
}

export type ExpensesApi = {
  expenses: Expense[];
  loading: boolean;
  error?: string;
  addExpense: (input: ExpenseInput) => Promise<void>;
  updateExpense: (id: string, input: ExpenseInput) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
};

export function useExpenses(uid: string | undefined): ExpensesApi {
  const [stan, setStan] = useState<{ uid?: string; expenses: Expense[]; error?: string }>({ expenses: [] });

  useEffect(() => {
    if (!uid) {
      return;
    }
    const q = query(collection(db, 'expenses'), where('ownerId', '==', uid));
    return onSnapshot(
      q,
      (snapshot) => {
        const lista = snapshot.docs.map(naWydatek).sort((a, b) => b.date.localeCompare(a.date));
        setStan({ uid, expenses: lista });
      },
      (err) => setStan({ uid, expenses: [], error: opisBledu(err) }),
    );
  }, [uid]);

  const addExpense = useCallback(
    async (input: ExpenseInput) => {
      if (!uid) {
        return;
      }
      await addDoc(collection(db, 'expenses'), { ...input, ownerId: uid });
    },
    [uid],
  );

  const updateExpense = useCallback(async (id: string, input: ExpenseInput) => {
    await updateDoc(doc(db, 'expenses', id), { ...input });
  }, []);

  const removeExpense = useCallback(async (id: string) => {
    await deleteDoc(doc(db, 'expenses', id));
  }, []);

  const aktualne = stan.uid === uid;
  return {
    expenses: aktualne ? stan.expenses : [],
    loading: Boolean(uid) && !aktualne,
    error: aktualne ? stan.error : undefined,
    addExpense,
    updateExpense,
    removeExpense,
  };
}
