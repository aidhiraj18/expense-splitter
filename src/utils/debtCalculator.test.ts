import { describe, it, expect } from 'vitest';
import { calculateDebts, calculateSpending } from './debtCalculator';
import { User, Expense } from '../types';

const alice: User = { id: 'alice', name: 'Alice' };
const bob: User = { id: 'bob', name: 'Bob' };
const charlie: User = { id: 'charlie', name: 'Charlie' };

describe('calculateDebts', () => {
    it('returns empty when no expenses', () => {
        const result = calculateDebts([alice, bob], []);
        expect(result).toEqual([]);
    });

    it('calculates simple 2-person split', () => {
        const expenses: Expense[] = [{
            id: '1', description: 'Dinner', amount: 100,
            date: '2024-01-01', payerId: 'alice',
            involvedUserIds: ['alice', 'bob']
        }];
        const result = calculateDebts([alice, bob], expenses);
        expect(result).toHaveLength(1);
        expect(result[0].from).toBe('Bob');
        expect(result[0].to).toBe('Alice');
        expect(result[0].amount).toBe(50);
    });

    it('calculates 3-person equal split', () => {
        const expenses: Expense[] = [{
            id: '1', description: 'Hotel', amount: 300,
            date: '2024-01-01', payerId: 'alice',
            involvedUserIds: ['alice', 'bob', 'charlie']
        }];
        const result = calculateDebts([alice, bob, charlie], expenses);
        expect(result).toHaveLength(2);
        const totalOwed = result.reduce((sum, t) => sum + t.amount, 0);
        expect(totalOwed).toBe(200);
    });

    it('nets out mutual debts', () => {
        const expenses: Expense[] = [
            {
                id: '1', description: 'Dinner', amount: 100,
                date: '2024-01-01', payerId: 'alice',
                involvedUserIds: ['alice', 'bob']
            },
            {
                id: '2', description: 'Taxi', amount: 100,
                date: '2024-01-01', payerId: 'bob',
                involvedUserIds: ['alice', 'bob']
            }
        ];
        const result = calculateDebts([alice, bob], expenses);
        expect(result).toHaveLength(0);
    });

    it('handles payer not in involved users', () => {
        const expenses: Expense[] = [{
            id: '1', description: 'Gift', amount: 100,
            date: '2024-01-01', payerId: 'alice',
            involvedUserIds: ['bob', 'charlie']
        }];
        const result = calculateDebts([alice, bob, charlie], expenses);
        const totalOwed = result.reduce((sum, t) => sum + t.amount, 0);
        expect(totalOwed).toBe(100);
    });

    it('handles small floating point amounts', () => {
        const expenses: Expense[] = [{
            id: '1', description: 'Coffee', amount: 10,
            date: '2024-01-01', payerId: 'alice',
            involvedUserIds: ['alice', 'bob', 'charlie']
        }];
        const result = calculateDebts([alice, bob, charlie], expenses);
        result.forEach(t => {
            expect(Number.isFinite(t.amount)).toBe(true);
            // Amounts should have at most 2 decimal places
            expect(Math.round(t.amount * 100) / 100).toBe(t.amount);
        });
    });
});

describe('calculateSpending', () => {
    it('returns zero amounts when no expenses', () => {
        const result = calculateSpending([alice, bob], []);
        expect(result).toHaveLength(2);
        result.forEach(s => expect(s.amount).toBe(0));
    });

    it('tracks spending per user', () => {
        const expenses: Expense[] = [
            {
                id: '1', description: 'Dinner', amount: 200,
                date: '2024-01-01', payerId: 'alice',
                involvedUserIds: ['alice', 'bob']
            },
            {
                id: '2', description: 'Taxi', amount: 50,
                date: '2024-01-01', payerId: 'bob',
                involvedUserIds: ['alice', 'bob']
            }
        ];
        const result = calculateSpending([alice, bob], expenses);
        const aliceSpend = result.find(s => s.name === 'Alice');
        const bobSpend = result.find(s => s.name === 'Bob');
        expect(aliceSpend?.amount).toBe(200);
        expect(bobSpend?.amount).toBe(50);
    });

    it('aggregates multiple expenses by same payer', () => {
        const expenses: Expense[] = [
            {
                id: '1', description: 'A', amount: 100,
                date: '2024-01-01', payerId: 'alice',
                involvedUserIds: ['alice', 'bob']
            },
            {
                id: '2', description: 'B', amount: 150,
                date: '2024-01-01', payerId: 'alice',
                involvedUserIds: ['alice', 'bob']
            }
        ];
        const result = calculateSpending([alice, bob], expenses);
        const aliceSpend = result.find(s => s.name === 'Alice');
        expect(aliceSpend?.amount).toBe(250);
    });
});
