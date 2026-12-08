import { describe, expect, test } from 'vitest';

import { computeBalances, computeTransfers, type GroupExpense } from './balance';

const expense = (over: Partial<GroupExpense>): GroupExpense => ({
  id: 'x',
  title: 'Zakupy',
  amount: 100,
  payerId: 'a',
  participants: ['a', 'b'],
  date: '2026-12-01',
  category: 'Jedzenie',
  ...over,
});

describe('computeBalances', () => {
  test('dzieli wydatek po równo między uczestników', () => {
    const balances = computeBalances([expense({})], ['a', 'b']);
    expect(balances.find((b) => b.uid === 'a')).toEqual({ uid: 'a', paid: 100, share: 50, net: 50 });
    expect(balances.find((b) => b.uid === 'b')).toEqual({ uid: 'b', paid: 0, share: 50, net: -50 });
  });

  test('osoba poza listą uczestników nic nie dopłaca', () => {
    const balances = computeBalances([expense({ participants: ['a', 'b'] })], ['a', 'b', 'c']);
    expect(balances.find((b) => b.uid === 'c')).toEqual({ uid: 'c', paid: 0, share: 0, net: 0 });
  });

  test('salda się zerują', () => {
    const balances = computeBalances(
      [expense({ amount: 90, payerId: 'a', participants: ['a', 'b', 'c'] }), expense({ amount: 30, payerId: 'b' })],
      ['a', 'b', 'c'],
    );
    const sum = balances.reduce((total, b) => total + b.net, 0);
    expect(Math.abs(sum)).toBeLessThan(0.01);
  });
});

describe('computeTransfers', () => {
  test('wskazuje kto komu ile jest winien', () => {
    const balances = computeBalances([expense({})], ['a', 'b']);
    expect(computeTransfers(balances)).toEqual([{ from: 'b', to: 'a', amount: 50 }]);
  });

  test('wyrównane salda nie dają przelewów', () => {
    const balances = computeBalances(
      [expense({ amount: 100, payerId: 'a' }), expense({ amount: 100, payerId: 'b' })],
      ['a', 'b'],
    );
    expect(computeTransfers(balances)).toEqual([]);
  });

  test('łączy wielu dłużników z wieloma wierzycielami', () => {
    const transfers = computeTransfers([
      { uid: 'a', paid: 0, share: 0, net: 60 },
      { uid: 'b', paid: 0, share: 0, net: 40 },
      { uid: 'c', paid: 0, share: 0, net: -70 },
      { uid: 'd', paid: 0, share: 0, net: -30 },
    ]);
    expect(transfers).toEqual([
      { from: 'c', to: 'a', amount: 60 },
      { from: 'c', to: 'b', amount: 10 },
      { from: 'd', to: 'b', amount: 30 },
    ]);
  });
});
