import { useState, useEffect, useCallback } from 'react';
import { Sheet, User, Expense, AppRole } from '../types';
import UserManagement from './UserManagement';
import ExpenseForm from './ExpenseForm';
import ExpenseList from './ExpenseList';

interface ExpenseSheetProps {
    sheet: Sheet;
    users: User[];
    expenses: Expense[];
    onAddUser: (name: string) => void;
    onRemoveUser: (id: string) => void;
    onAddExpense: (expense: Omit<Expense, 'id'>) => void;
    onEditExpense: (expense: Expense) => void;
    onRemoveExpense: (id: string) => void;
    onCloseSheet: () => void;
    onSaveAndExit: () => void;
    userError: string | null;
    role: AppRole;
}

function ExpenseSheet({
    sheet, users, expenses,
    onAddUser, onRemoveUser,
    onAddExpense, onEditExpense, onRemoveExpense,
    onCloseSheet, onSaveAndExit,
    userError, role
}: ExpenseSheetProps) {
    const [showAddExpense, setShowAddExpense] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

    const closeModal = useCallback(() => {
        setShowAddExpense(false);
        setEditingExpense(null);
    }, []);

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && (showAddExpense || editingExpense)) closeModal();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [showAddExpense, editingExpense, closeModal]);

    return (
        <div className="fade-in">
            {/* Header */}
            <div className="sheet-header">
                <h1 className="gradient-text">{sheet.title}</h1>
                <div className="sheet-header-actions">
                    <button onClick={onSaveAndExit} className="btn btn-save-exit">
                        Save & Exit
                    </button>
                    {role === 'admin' && (
                        <button onClick={onCloseSheet} className="btn btn-danger">
                            Settle Up
                        </button>
                    )}
                </div>
            </div>

            {/* Grid */}
            <div className="grid-layout expense-sheet-container">
                <div className="flex-col gap-4 expense-sheet-col">
                    {/* Actions */}
                    <div className="glass-panel text-center">
                        <button
                            onClick={() => setShowAddExpense(true)}
                            className="btn btn-primary"
                            disabled={users.length < 2}
                            style={{ width: '100%' }}
                        >
                            + Add Expense
                        </button>
                        {users.length < 2 && (
                            <p className="text-muted text-sm mt-2">Add at least 2 members first</p>
                        )}
                    </div>

                    {/* Users */}
                    <UserManagement users={users} onAddUser={onAddUser} onRemoveUser={onRemoveUser} errorMessage={userError} role={role} />
                </div>

                <div className="flex-col gap-4 expense-sheet-col">
                    <ExpenseList
                        expenses={expenses}
                        users={users}
                        onRemoveExpense={onRemoveExpense}
                        onEditExpense={setEditingExpense}
                        role={role}
                    />
                </div>
            </div>

            {/* Add/Edit Modal */}
            {(showAddExpense || editingExpense) && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h2>{editingExpense ? 'Edit Expense' : 'Add Expense'}</h2>
                        <ExpenseForm
                            users={users}
                            initialData={editingExpense || undefined}
                            onSubmit={(expense) => {
                                if (editingExpense) {
                                    onEditExpense({ ...expense, id: editingExpense.id });
                                } else {
                                    onAddExpense(expense);
                                }
                                closeModal();
                            }}
                            onCancel={closeModal}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default ExpenseSheet;
