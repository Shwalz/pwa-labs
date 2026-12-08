export const KATEGORIE = ['Jedzenie', 'Dom', 'Transport', 'Rozrywka', 'Inne'] as const;

export type Kategoria = (typeof KATEGORIE)[number];

export type Expense = {
  id: string;
  ownerId: string;
  title: string;
  amount: number;
  category: string;
  date: string;
};

export type Group = {
  id: string;
  name: string;
  code: string;
  ownerId: string;
  members: string[];
  memberNames: Record<string, string>;
};

export type ExpenseInput = Omit<Expense, 'id' | 'ownerId'>;

export type GroupExpenseInput = {
  title: string;
  amount: number;
  category: string;
  date: string;
  payerId: string;
  participants: string[];
};

export function dzisiaj(): string {
  return new Date().toISOString().slice(0, 10);
}

export function zlote(amount: number): string {
  return `${amount.toFixed(2)} zł`;
}

export function nazwaOsoby(group: Group | undefined, uid: string): string {
  const email = group?.memberNames[uid];
  return email ? email.split('@')[0] : uid.slice(0, 6);
}
