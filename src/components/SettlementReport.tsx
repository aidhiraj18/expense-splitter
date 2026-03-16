import { useState } from 'react';
import { calculateDebts, calculateSpending } from '../utils/debtCalculator';
import { Sheet, User, Expense } from '../types';

interface SettlementReportProps {
    sheet: Sheet | null;
    users: User[];
    expenses: Expense[];
    onReset: () => void;
}

/* Consistent avatar color per name */
function nameToColor(name: string): string {
    const colors = [
        '#6366f1', '#8b5cf6', '#06b6d4', '#10b981',
        '#f59e0b', '#ef4444', '#ec4899', '#14b8a6',
        '#f97316', '#3b82f6', '#a78bfa', '#22d3ee'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
}

function Avatar({ name, size = 36 }: { name: string; size?: number }) {
    return (
        <div
            className="settlement-avatar"
            style={{
                width: size,
                height: size,
                backgroundColor: nameToColor(name),
                fontSize: size * 0.38,
            }}
            title={name}
        >
            {name.charAt(0).toUpperCase()}
        </div>
    );
}

function SettlementReport({ sheet, users, expenses, onReset }: SettlementReportProps) {
    const [activeTab, setActiveTab] = useState<'settlements' | 'spending' | 'expenses'>('settlements');
    const [expandedUser, setExpandedUser] = useState<string | null>(null);

    if (!sheet) return null;

    const transactions = calculateDebts(users, expenses);
    const spending = calculateSpending(users, expenses);
    const totalSpent = spending.reduce((sum, s) => sum + s.amount, 0);
    const maxSpend = Math.max(...spending.map(s => s.amount), 1);

    const getUserName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown';

    // Helper to get expenses where a user actually paid or was involved (their share)
    const getUserExpenses = (userName: string) => {
        const user = users.find(u => u.name === userName);
        if (!user) return [];
        return expenses.filter(e => e.payerId === user.id || e.involvedUserIds.includes(user.id));
    };

    return (
        <div className="settlement-container fade-in">
            {/* Top Action */}
            <div style={{ marginBottom: '1rem' }}>
                <button 
                    onClick={onReset} 
                    className="btn btn-primary" 
                    style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                >
                    ← Back to Dashboard
                </button>
            </div>

            {/* Hero Header */}
            <div className="settlement-hero">
                <h1 className="settlement-hero-title gradient-text" style={{ marginBottom: 0 }}>{sheet.title}</h1>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', margin: '0.5rem 0 1.5rem' }}>
                    <p className="settlement-hero-subtitle" style={{ margin: 0 }}>Settlement Report</p>
                    <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>📊</span>
                </div>

                <div className="settlement-stats">
                    <div className="stat-card">
                        <span className="stat-value" style={{ color: 'var(--accent-emerald)' }}>₹{totalSpent.toFixed(2)}</span>
                        <span className="stat-label">Total Spent</span>
                    </div>
                    <div className="stat-divider" />
                    <div className="stat-card">
                        <span className="stat-value">{users.length}</span>
                        <span className="stat-label">Members</span>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="tab-bar mb-4" style={{ overflowX: 'auto', flexWrap: 'nowrap' }}>
                <button
                    onClick={() => setActiveTab('settlements')}
                    className={`btn tab-btn ${activeTab === 'settlements' ? 'tab-active' : ''}`}
                    style={{ whiteSpace: 'nowrap' }}
                >
                    Who Pays Who
                </button>
                <button
                    onClick={() => setActiveTab('spending')}
                    className={`btn tab-btn ${activeTab === 'spending' ? 'tab-active' : ''}`}
                    style={{ whiteSpace: 'nowrap' }}
                >
                    Spending Breakdown
                </button>
                <button
                    onClick={() => setActiveTab('expenses')}
                    className={`btn tab-btn ${activeTab === 'expenses' ? 'tab-active' : ''}`}
                    style={{ whiteSpace: 'nowrap' }}
                >
                    All Expenses
                </button>
            </div>

            {/* Content */}
            <div className="mb-6" style={{ minHeight: '200px' }}>
                {activeTab === 'settlements' && (
                    <div className="fade-in">
                        {transactions.length === 0 ? (
                            <div className="empty-state glass-panel">
                                <div className="empty-state-icon">🎉</div>
                                <p style={{ fontWeight: 700, color: 'var(--accent-emerald)', fontSize: '1.1rem' }}>All settled up!</p>
                                <p className="text-muted text-sm mt-1">Everyone's square — no transfers needed.</p>
                            </div>
                        ) : (
                            <div className="flex-col gap-3">
                                {transactions.map((t, index) => (
                                    <div key={index} className="settlement-card fade-in">
                                        <div className="settlement-card-people">
                                            <div className="settlement-person">
                                                <Avatar name={t.from} />
                                                <div>
                                                    <div className="settlement-person-name">{t.from}</div>
                                                    <div className="settlement-person-role">pays</div>
                                                </div>
                                            </div>

                                            <div className="settlement-card-arrow">
                                                <svg width="32" height="16" viewBox="0 0 32 16" fill="none">
                                                    <path d="M0 8H28M28 8L22 2M28 8L22 14" stroke="var(--accent-indigo)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                </svg>
                                            </div>

                                            <div className="settlement-person">
                                                <Avatar name={t.to} />
                                                <div>
                                                    <div className="settlement-person-name">{t.to}</div>
                                                    <div className="settlement-person-role">receives</div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="settlement-card-amount">
                                            ₹{t.amount.toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'spending' && (
                    <div className="fade-in flex-col gap-3">
                        {spending.sort((a, b) => b.amount - a.amount).map((s, index) => {
                            const percentage = totalSpent > 0 ? (s.amount / totalSpent) * 100 : 0;
                            const barWidth = maxSpend > 0 ? (s.amount / maxSpend) * 100 : 0;
                            const isExpanded = expandedUser === s.name;
                            const userExpenses = getUserExpenses(s.name);

                            return (
                                <div key={index} 
                                     className="spending-card fade-in" 
                                     style={{ cursor: userExpenses.length > 0 ? 'pointer' : 'default' }}
                                     onClick={() => {
                                         if (userExpenses.length > 0) {
                                             setExpandedUser(isExpanded ? null : s.name);
                                         }
                                     }}
                                >
                                    <div className="spending-card-header">
                                        <div className="spending-card-person">
                                            <Avatar name={s.name} size={32} />
                                            <span className="spending-card-name" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem'}}>
                                                {s.name}
                                                {userExpenses.length > 0 && (
                                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                        {isExpanded ? '▲' : '▼'}
                                                    </span>
                                                )}
                                            </span>
                                        </div>
                                        <div className="spending-card-values">
                                            <span className="spending-card-amount">₹{s.amount.toFixed(2)}</span>
                                            <span className="spending-card-pct">{percentage.toFixed(0)}%</span>
                                        </div>
                                    </div>
                                    <div className="spending-bar-track">
                                        <div
                                            className="spending-bar-fill"
                                            style={{ width: `${barWidth}%` }}
                                        />
                                    </div>

                                    {/* Expanded User Expenses */}
                                    {isExpanded && userExpenses.length > 0 && (
                                        <div className="mt-4 pt-3 fade-in" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                                            <p className="text-xs text-muted mb-2 text-uppercase" style={{ letterSpacing: '0.05em', fontWeight: 600 }}>Involved Expenses</p>
                                            <div className="flex-col gap-2">
                                                {userExpenses.map(exp => {
                                                    const isPayer = getUserName(exp.payerId) === s.name;
                                                    const splitCount = exp.involvedUserIds.length;
                                                    const share = exp.amount / splitCount;
                                                    return (
                                                        <div key={exp.id} className="flex-between text-sm" style={{ padding: '0.5rem', background: 'rgba(0,0,0,0.1)', borderRadius: 'var(--radius-md)' }}>
                                                            <div>
                                                                <div style={{ fontWeight: 500 }}>{exp.description || 'Expense'}</div>
                                                                <div className="text-xs text-muted mt-1">
                                                                    {isPayer ? 'Paid full amount' : 'Split share'}
                                                                </div>
                                                            </div>
                                                            <div style={{ textAlign: 'right' }}>
                                                                <div style={{ fontWeight: 600 }}>₹{exp.amount}</div>
                                                                {!isPayer && (
                                                                    <div className="text-xs text-muted mt-1" style={{ color: 'var(--accent-rose)' }}>
                                                                        Owes ₹{share.toFixed(2)}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'expenses' && (
                    <div className="fade-in">
                        {expenses.length === 0 ? (
                            <div className="empty-state glass-panel">
                                <div className="empty-state-icon">💰</div>
                                <p style={{ fontWeight: 600 }}>No expenses recorded</p>
                            </div>
                        ) : (
                            <div className="flex-col gap-3">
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

                                        <div className="text-sm pb-1">
                                            <span className="text-muted">Paid by </span>
                                            <span style={{ fontWeight: 600, color: 'var(--accent-indigo)' }}>{getUserName(expense.payerId)}</span>
                                            <span className="text-muted"> · Split with </span>
                                            <span className="text-secondary">
                                                {expense.involvedUserIds.length === users.length
                                                    ? 'everyone'
                                                    : expense.involvedUserIds.map(id => getUserName(id)).join(', ')}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Action */}
            <button onClick={onReset} className="btn btn-primary" style={{ width: '100%' }}>
                ← Back to Dashboard
            </button>
        </div>
    );
}

export default SettlementReport;
