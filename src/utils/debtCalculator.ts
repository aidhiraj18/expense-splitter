import { User, Expense, Transaction, SpendingSummary } from '../types';

/**
 * Calculates the debts between users based on expenses.
 * @param {Array} users - List of user objects { id, name }
 * @param {Array} expenses - List of expense objects { id, amount, payerId, involvedUserIds }
 * @returns {Array} - List of transactions { from: userName, to: userName, amount: number }
 */
export function calculateDebts(users: User[], expenses: Expense[]): Transaction[] {
    const balances: Record<string, number> = {};

    // Initialize balances
    users.forEach(user => {
        balances[user.id] = 0;
    });

    // Calculate net balance for each user
    expenses.forEach(expense => {
        const payerId = expense.payerId;
        const amount = typeof expense.amount === 'string' ? parseFloat(expense.amount) : expense.amount;
        const involved = expense.involvedUserIds;

        if (involved.length === 0) return;

        const splitAmount = amount / involved.length;

        // Payer gets positive balance (they are owed money)
        if (balances[payerId] !== undefined) {
            balances[payerId] += amount;
        }

        // Involved users get negative balance (they owe money)
        involved.forEach(userId => {
            if (balances[userId] !== undefined) {
                balances[userId] -= splitAmount;
            }
        });
    });

    // Separate into debtors (owe money) and creditors (owed money)
    const debtors: { id: string; amount: number }[] = [];
    const creditors: { id: string; amount: number }[] = [];

    Object.keys(balances).forEach(userId => {
        const balance = balances[userId];
        // Round to 2 decimal places to avoid floating point errors
        const roundedBalance = Math.round(balance * 100) / 100;

        if (roundedBalance < -0.01) {
            debtors.push({ id: userId, amount: -roundedBalance });
        } else if (roundedBalance > 0.01) {
            creditors.push({ id: userId, amount: roundedBalance });
        }
    });

    // Minimize transactions
    const transactions: Transaction[] = [];
    let i = 0; // debtor index
    let j = 0; // creditor index

    while (i < debtors.length && j < creditors.length) {
        const debtor = debtors[i];
        const creditor = creditors[j];

        const amount = Math.min(debtor.amount, creditor.amount);

        const debtorName = users.find(u => u.id === debtor.id)?.name || 'Unknown';
        const creditorName = users.find(u => u.id === creditor.id)?.name || 'Unknown';

        transactions.push({
            from: debtorName,
            to: creditorName,
            amount: Math.round(amount * 100) / 100
        });

        debtor.amount -= amount;
        creditor.amount -= amount;

        if (debtor.amount < 0.01) i++;
        if (creditor.amount < 0.01) j++;
    }

    return transactions;
}

/**
 * Calculates total spent by each user
 */
export function calculateSpending(users: User[], expenses: Expense[]): SpendingSummary[] {
    const spending: Record<string, number> = {};
    users.forEach(u => spending[u.id] = 0);

    expenses.forEach(expense => {
        if (spending[expense.payerId] !== undefined) {
            const amount = typeof expense.amount === 'string' ? parseFloat(expense.amount) : expense.amount;
            spending[expense.payerId] += amount;
        }
    });

    return Object.keys(spending).map(userId => ({
        name: users.find(u => u.id === userId)?.name || 'Unknown',
        amount: Math.round(spending[userId] * 100) / 100
    }));
}
