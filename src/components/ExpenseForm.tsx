import { useState, useEffect } from 'react';
import { User, Expense } from '../types';

interface ExpenseFormProps {
    users: User[];
    onSubmit: (expense: Omit<Expense, 'id'>) => void;
    onCancel: () => void;
    initialData?: Expense;
}

function ExpenseForm({ users, onSubmit, onCancel, initialData }: ExpenseFormProps) {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [payerId, setPayerId] = useState(users[0]?.id || '');
    const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
    const [splitType, setSplitType] = useState<'equal' | 'specific'>('equal');
    const [involvedUserIds, setInvolvedUserIds] = useState<string[]>([]);

    useEffect(() => {
        if (initialData) {
            setAmount(initialData.amount.toString());
            setDescription(initialData.description || '');
            setPayerId(initialData.payerId);
            setExpenseDate(initialData.date ? initialData.date.split('T')[0] : new Date().toISOString().split('T')[0]);
            setInvolvedUserIds(initialData.involvedUserIds);
            setSplitType(initialData.involvedUserIds.length === users.length ? 'equal' : 'specific');
        } else {
            // Reset or set defaults
            setAmount('');
            setDescription('');
            setPayerId(users[0]?.id || '');
            setExpenseDate(new Date().toISOString().split('T')[0]);
            setInvolvedUserIds(users.map(u => u.id));
            setSplitType('equal');
        }
    }, [initialData, users]);

    // Ensure involvedUserIds is initialized correctly when users change (if not editing)
    useEffect(() => {
        if (!initialData && users.length > 0 && involvedUserIds.length === 0) {
            setInvolvedUserIds(users.map(u => u.id));
            setPayerId(users[0]?.id || '');
        }
    }, [users, initialData]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const parsedAmount = parseFloat(amount);
        if (!amount || isNaN(parsedAmount) || parsedAmount <= 0 || !payerId || involvedUserIds.length === 0) return;

        onSubmit({
            description,
            amount: parseFloat(amount),
            date: new Date(expenseDate + 'T00:00:00').toISOString(),
            payerId,
            involvedUserIds
        });
    };

    const handleToggleUser = (userId: string) => {
        if (involvedUserIds.includes(userId)) {
            setInvolvedUserIds(involvedUserIds.filter(id => id !== userId));
        } else {
            setInvolvedUserIds([...involvedUserIds, userId]);
        }
    };

    return (
        <div className="glass-panel fade-in" style={{ width: '100%', maxWidth: '500px', background: 'var(--card-bg)' }}>
            <h3 className="text-xl mb-4">{initialData ? 'Edit Expense' : 'Add Expense'}</h3>

            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label>Description</label>
                    <input
                        type="text"
                        required
                        className="form-input"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        placeholder="What is this for?"
                        autoFocus={!initialData}
                    />
                </div>

                <div className="input-group">
                    <label>Amount (₹)</label>
                    <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        className="form-input"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        placeholder="0.00"
                    />
                </div>

                <div className="input-group">
                    <label>Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={expenseDate}
                        onChange={e => setExpenseDate(e.target.value)}
                    />
                </div>

                <div className="input-group">
                    <label>Paid By</label>
                    <select
                        className="form-input"
                        value={payerId}
                        onChange={e => setPayerId(e.target.value)}
                    >
                        {users.map(user => (
                            <option key={user.id} value={user.id}>{user.name}</option>
                        ))}
                    </select>
                </div>

                <div className="input-group">
                    <label>Split With</label>
                    <div className="flex-between mb-2">
                        <button
                            type="button"
                            className={`btn ${splitType === 'equal' ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                            onClick={() => {
                                setSplitType('equal');
                                setInvolvedUserIds(users.map(u => u.id));
                            }}
                        >
                            Everyone
                        </button>
                        <button
                            type="button"
                            className={`btn ${splitType === 'specific' ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                            onClick={() => setSplitType('specific')}
                        >
                            Select Users
                        </button>
                    </div>

                    {splitType === 'specific' && (
                        <div className="flex-col gap-2 p-2" style={{ border: '1px solid var(--input-border)', borderRadius: '0.5rem' }}>
                            {users.map(user => (
                                <label key={user.id} className="flex-between" style={{ cursor: 'pointer' }}>
                                    <span>{user.name}</span>
                                    <input
                                        type="checkbox"
                                        checked={involvedUserIds.includes(user.id)}
                                        onChange={() => handleToggleUser(user.id)}
                                    />
                                </label>
                            ))}
                            {involvedUserIds.length === 0 && <p className="text-danger text-sm">Select at least one user.</p>}
                        </div>
                    )}
                </div>

                <div className="flex-between mt-4 gap-4">
                    <button type="button" onClick={onCancel} className="btn btn-secondary" style={{ flex: 1 }}>
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={involvedUserIds.length === 0}>
                        {initialData ? 'Save Changes' : 'Add Expense'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default ExpenseForm;
