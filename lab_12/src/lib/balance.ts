export type GroupExpense = {
  id: string;
  title: string;
  amount: number;
  payerId: string;
  participants: string[];
  date: string;
  category: string;
};

export type Balance = {
  uid: string;
  paid: number;
  share: number;
  net: number;
};

export type Transfer = {
  from: string;
  to: string;
  amount: number;
};

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

export function computeBalances(expenses: GroupExpense[], members: string[]): Balance[] {
  const paid = new Map<string, number>();
  const share = new Map<string, number>();
  const add = (map: Map<string, number>, uid: string, value: number) => map.set(uid, (map.get(uid) ?? 0) + value);

  for (const member of members) {
    add(paid, member, 0);
    add(share, member, 0);
  }

  for (const expense of expenses) {
    const people = expense.participants.length > 0 ? expense.participants : members;
    if (people.length === 0) {
      continue;
    }
    add(paid, expense.payerId, expense.amount);
    for (const person of people) {
      add(share, person, expense.amount / people.length);
    }
  }

  const uids = new Set([...members, ...paid.keys(), ...share.keys()]);
  return [...uids].map((uid) => {
    const p = paid.get(uid) ?? 0;
    const s = share.get(uid) ?? 0;
    return { uid, paid: round(p), share: round(s), net: round(p - s) };
  });
}

export function computeTransfers(balances: Balance[]): Transfer[] {
  const debtors = balances
    .filter((b) => b.net < -0.005)
    .map((b) => ({ uid: b.uid, amount: -b.net }))
    .sort((a, b) => b.amount - a.amount);
  const creditors = balances
    .filter((b) => b.net > 0.005)
    .map((b) => ({ uid: b.uid, amount: b.net }))
    .sort((a, b) => b.amount - a.amount);

  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = round(Math.min(debtors[i].amount, creditors[j].amount));
    if (amount > 0.005) {
      transfers.push({ from: debtors[i].uid, to: creditors[j].uid, amount });
    }
    debtors[i].amount = round(debtors[i].amount - amount);
    creditors[j].amount = round(creditors[j].amount - amount);
    if (debtors[i].amount <= 0.005) {
      i += 1;
    }
    if (creditors[j].amount <= 0.005) {
      j += 1;
    }
  }
  return transfers;
}
