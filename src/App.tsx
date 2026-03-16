import { useState, useEffect, useCallback } from 'react';
import ExpenseSheet from './components/ExpenseSheet';
import SettlementReport from './components/SettlementReport';
import SheetList from './components/SheetList';
import ConfirmDialog from './components/ConfirmDialog';
import LoginScreen from './components/LoginScreen';
import { Sheet, User, Expense, SavedSheet, AppRole } from './types';
import * as api from './lib/api';

function App() {
  // All saved sheets
  const [savedSheets, setSavedSheets] = useState<SavedSheet[]>([]);
  const [loading, setLoading] = useState(true);

  // Current sheet state
  const [currentSheetId, setCurrentSheetId] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [confirmAction, setConfirmAction] = useState<{ message: string; action: () => void } | null>(null);
  const [userError, setUserError] = useState<string | null>(null);

  // Authentication State
  const [role, setRole] = useState<AppRole | null>(() => localStorage.getItem('appRole') as AppRole || null);

  const handleLogin = (newRole: AppRole) => {
    localStorage.setItem('appRole', newRole);
    setRole(newRole);
  };

  const handleLogout = () => {
    localStorage.removeItem('appRole');
    setRole(null);
    setCurrentSheetId(null);
    setSheet(null);
  };

  // Load all sheets on mount
  const refreshSheets = useCallback(async () => {
    try {
      const sheets = await api.fetchAllSheets();
      setSavedSheets(sheets);
    } catch (err) {
      console.error('Failed to load sheets:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshSheets(); }, [refreshSheets]);

  // Create new sheet → show the form
  const createNewSheet = () => {
    setCurrentSheetId('new');
    setSheet(null);
    setUsers([]);
    setExpenses([]);
  };

  // Start sheet (from form) → INSERT into Supabase
  const startSheet = async (title: string, description: string, date: string) => {
    try {
      const newId = await api.createSheet(title, description, date);
      setCurrentSheetId(newId);
      setSheet({ title, description, isOpen: true, date });
      setUsers([]);
      setExpenses([]);
      await refreshSheets();
    } catch (err) {
      console.error('Failed to create sheet:', err);
    }
  };

  // Load existing sheet
  const loadSheet = (id: string) => {
    const savedSheet = savedSheets.find(s => s.id === id);
    if (savedSheet) {
      setCurrentSheetId(id);
      setSheet({
        title: savedSheet.title,
        description: savedSheet.description,
        isOpen: savedSheet.status === 'active',
        date: savedSheet.date
      });
      setUsers(savedSheet.users);
      setExpenses(savedSheet.expenses);
    }
  };

  // Close sheet (settle up)
  const closeSheet = () => {
    if (sheet && currentSheetId) {
      setConfirmAction({
        message: 'Are you sure you want to settle up? This will close the sheet.',
        action: async () => {
          try {
            await api.closeSheet(currentSheetId);
            setSheet({ ...sheet, isOpen: false });
            setConfirmAction(null);
            await refreshSheets();
          } catch (err) {
            console.error('Failed to close sheet:', err);
            setConfirmAction(null);
          }
        }
      });
    }
  };

  // Reset (back to dashboard from settlement report)
  const resetSheet = () => {
    setCurrentSheetId(null);
    setSheet(null);
    setUsers([]);
    setExpenses([]);
    refreshSheets();
  };

  // Delete sheet
  const deleteSheet = async (id: string) => {
    try {
      await api.deleteSheet(id);
      setSavedSheets(prev => prev.filter(s => s.id !== id));
      if (currentSheetId === id) {
        setCurrentSheetId(null);
        setSheet(null);
        setUsers([]);
        setExpenses([]);
      }
    } catch (err) {
      console.error('Failed to delete sheet:', err);
    }
  };

  // User management
  const addUser = async (name: string) => {
    if (!currentSheetId || currentSheetId === 'new') return;
    if (users.some(u => u.name.toLowerCase() === name.toLowerCase())) {
      setUserError('User already exists!');
      setTimeout(() => setUserError(null), 3000);
      return;
    }
    try {
      setUserError(null);
      const newUser = await api.addUser(currentSheetId, name);
      setUsers(prev => [...prev, newUser]);
    } catch (err) {
      console.error('Failed to add user:', err);
      setUserError('Failed to add user.');
      setTimeout(() => setUserError(null), 3000);
    }
  };

  const removeUser = async (userId: string) => {
    if (!currentSheetId) return;
    const isInvolved = expenses.some(e => e.payerId === userId || e.involvedUserIds.includes(userId));
    if (isInvolved) {
      setUserError('Cannot remove user who is part of an expense.');
      setTimeout(() => setUserError(null), 3000);
      return;
    }
    try {
      setUserError(null);
      await api.removeUser(currentSheetId, userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      console.error('Failed to remove user:', err);
    }
  };

  // Expense management
  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    if (!currentSheetId) return;
    try {
      const newExpense = await api.addExpense(currentSheetId, expense);
      setExpenses(prev => [...prev, newExpense]);
    } catch (err) {
      console.error('Failed to add expense:', err);
    }
  };

  const editExpense = async (updatedExpense: Expense) => {
    if (!currentSheetId) return;
    try {
      await api.updateExpense(currentSheetId, updatedExpense);
      setExpenses(prev => prev.map(e => e.id === updatedExpense.id ? updatedExpense : e));
    } catch (err) {
      console.error('Failed to update expense:', err);
    }
  };

  const removeExpense = async (expenseId: string) => {
    if (!currentSheetId) return;
    try {
      await api.removeExpense(currentSheetId, expenseId);
      setExpenses(prev => prev.filter(e => e.id !== expenseId));
    } catch (err) {
      console.error('Failed to remove expense:', err);
    }
  };

  // Return to dashboard (save and exit)
  const returnToDashboard = async () => {
    if (currentSheetId && currentSheetId !== 'new') {
      await api.touchSheet(currentSheetId);
    }
    setCurrentSheetId(null);
    setSheet(null);
    setUsers([]);
    setExpenses([]);
    await refreshSheets();
  };

  // Theme management
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    document.body.className = theme === 'light' ? 'light' : '';
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="empty-state" style={{ minHeight: '100vh' }}>
          <div className="empty-state-icon">⏳</div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!role) {
    return (
      <>
        <button onClick={toggleTheme} className="theme-toggle" title="Toggle Theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <LoginScreen onLogin={handleLogin} />
      </>
    );
  }

  return (
    <div className="app-container">
      <button onClick={toggleTheme} className="theme-toggle" title="Toggle Theme">
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      {!currentSheetId && !sheet ? (
        // Dashboard
        <SheetList
          sheets={savedSheets}
          onOpenSheet={loadSheet}
          onDeleteSheet={deleteSheet}
          onNewSheet={createNewSheet}
          role={role!}
          onLogout={handleLogout}
        />
      ) : !sheet ? (
        // New sheet form
        <div className="glass-panel fade-in text-center" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <h1 className="text-2xl mb-4 gradient-text">New Expense Sheet</h1>
          <p className="text-muted mb-4">Start tracking shared costs.</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            startSheet(
              formData.get('title') as string,
              formData.get('description') as string,
              formData.get('date') as string
            );
          }}>
            <div className="input-group">
              <label>Sheet Title</label>
              <input name="title" className="form-input" required placeholder="e.g. Goa Trip" />
            </div>
            <div className="input-group">
              <label>Date</label>
              <input name="date" type="date" className="form-input" required defaultValue={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="input-group">
              <label>Description (Optional)</label>
              <input name="description" className="form-input" placeholder="e.g. Weekend getaway" />
            </div>
            <div className="flex-between gap-2">
              <button type="button" onClick={() => setCurrentSheetId(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Start Sheet
              </button>
            </div>
          </form>
        </div>
      ) : sheet.isOpen ? (
        // Active sheet
        <ExpenseSheet
          sheet={sheet}
          users={users}
          expenses={expenses}
          onAddUser={addUser}
          onRemoveUser={removeUser}
          onAddExpense={addExpense}
          onEditExpense={editExpense}
          onRemoveExpense={removeExpense}
          onCloseSheet={closeSheet}
          onSaveAndExit={returnToDashboard}
          userError={userError}
          role={role!}
        />
      ) : (
        // Settlement report
        <SettlementReport
          sheet={sheet}
          users={users}
          expenses={expenses}
          onReset={resetSheet}
        />
      )}

      {confirmAction && (
        <ConfirmDialog
          message={confirmAction.message}
          onConfirm={confirmAction.action}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </div>
  );
}

export default App;
