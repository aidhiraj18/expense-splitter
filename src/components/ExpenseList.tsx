import { useState } from 'react';
import { Expense, User } from '../types';
import ConfirmDialog from './ConfirmDialog';

interface ExpenseListProps {
    expenses: Expense[];
    users: User[];
    onRemoveExpense: (id: string) => void;
    onEditExpense: (expense: Expense) => void;
}

function ExpenseList({ expenses, users, onRemoveExpense, onEditExpense }: ExpenseListProps) {
    const getUserName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown';
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

    return (
        <div className="glass-panel" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <div className="flex-between mb-4">
                <h3 className="text-xl">Expenses</h3>
                <span className="text-muted text-sm">{expenses.length} total</span>
            </div>

            {expenses.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">💰</div>
                    <p>No expenses recorded yet</p>
                </div>
            ) : (
                <div className="flex-col gap-3" style={{ flex: 1, overflowY: 'auto', paddingRight: '0.25rem' }}>
                    {[...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(expense => (
                        <div key={expense.id} className="expense-card fade-in">
                            <div className="flex-between mb-2">
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{expense.description || 'Expense'}</div>
                                    <div className="text-xs text-muted mt-1">{new Date(expense.date).toLocaleDateString()}</div>
                                </div>
                                <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--accent-emerald)' }}>
                                    ₹{expense.amount}
                                </span>
                            </div>

                            <div className="text-sm">
                                <span className="text-muted">Paid by </span>
                                <span style={{ fontWeight: 600, color: 'var(--accent-indigo)' }}>{getUserName(expense.payerId)}</span>
                                <span className="text-muted"> · Split with </span>
                                <span className="text-secondary">
                                    {expense.involvedUserIds.length === users.length
                                        ? 'everyone'
                                        : expense.involvedUserIds.map(id => getUserName(id)).join(', ')}
                                </span>
                            </div>

                            <div className="expense-actions">
                                <button onClick={() => onEditExpense(expense)} className="btn expense-btn expense-btn-edit">
                                    Edit
                                </button>
                                <button onClick={() => setPendingDeleteId(expense.id)} className="btn expense-btn expense-btn-delete">
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {pendingDeleteId && (
                <ConfirmDialog
                    message="Delete this expense? This cannot be undone."
                    onConfirm={() => { onRemoveExpense(pendingDeleteId); setPendingDeleteId(null); }}
                    onCancel={() => setPendingDeleteId(null)}
                />
            )}
        </div>
    );
}

export default ExpenseList;
