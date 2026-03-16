import { useState } from 'react';
import { SavedSheet, AppRole } from '../types';
import ConfirmDialog from './ConfirmDialog';

interface SheetListProps {
    sheets: SavedSheet[];
    onOpenSheet: (id: string) => void;
    onDeleteSheet: (id: string) => void;
    onNewSheet: () => void;
    role: AppRole;
    onLogout: () => void;
}

/* Consistent color per name */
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

function SheetList({ sheets, onOpenSheet, onDeleteSheet, onNewSheet, role, onLogout }: SheetListProps) {
    const [activeTab, setActiveTab] = useState<'active' | 'closed'>('active');
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

    const activeSheets = sheets.filter(s => s.status === 'active');
    const closedSheets = sheets.filter(s => s.status === 'closed');
    const displaySheets = activeTab === 'active' ? activeSheets : closedSheets;

    const calculateTotal = (sheet: SavedSheet) => {
        return sheet.expenses.reduce((sum, e) => {
            const amount = typeof e.amount === 'string' ? parseFloat(e.amount) : e.amount;
            return sum + (isNaN(amount) ? 0 : amount);
        }, 0);
    };

    const pendingSheet = pendingDeleteId ? sheets.find(s => s.id === pendingDeleteId) : null;

    return (
        <div className="dashboard fade-in">
            {/* Top Bar */}
            <div className="dashboard-topbar">
                <div className="dashboard-brand">
                    <span className="brand-icon">💸</span>
                    <h1 className="brand-name gradient-text">SplitWise</h1>
                </div>
                <div className="dashboard-actions">
                    {role === 'admin' && (
                        <button onClick={onNewSheet} className="btn btn-create-sheet">
                            Create New Sheet
                        </button>
                    )}
                    <button onClick={onLogout} className="btn btn-secondary logout-btn">
                        Logout ({role === 'admin' ? 'A' : 'G'})
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="dashboard-tabs mb-6">
                <button
                    onClick={() => setActiveTab('active')}
                    className={`tab-pill ${activeTab === 'active' ? 'tab-pill-active' : ''}`}
                >
                    Active
                </button>
                <button
                    onClick={() => setActiveTab('closed')}
                    className={`tab-pill ${activeTab === 'closed' ? 'tab-pill-active' : ''}`}
                >
                    History
                </button>
            </div>

            {/* Card Grid */}
            {displaySheets.length === 0 ? (
                <div className="empty-state" style={{ minHeight: '300px' }}>
                    <div className="empty-state-icon">
                        {activeTab === 'active' ? '📋' : '📁'}
                    </div>
                    <p>{activeTab === 'active' ? 'No active sheets yet' : 'No settled sheets yet'}</p>
                    {activeTab === 'active' && role === 'admin' && (
                        <button onClick={onNewSheet} className="btn btn-primary mt-4">
                            + Create your first sheet
                        </button>
                    )}
                </div>
            ) : (
                <div className="sheet-grid">
                    {displaySheets
                        .sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime())
                        .map(sheet => (
                            <div
                                key={sheet.id}
                                className="sheet-grid-card fade-in"
                                onClick={() => onOpenSheet(sheet.id)}
                            >
                                <div className="sheet-grid-card-header">
                                    <h3 className="sheet-grid-card-title">{sheet.title}</h3>
                                    <p className="sheet-grid-card-date">
                                        {new Date(sheet.date).toLocaleDateString('en-US', {
                                            month: 'short', day: 'numeric', year: 'numeric'
                                        })}
                                    </p>
                                </div>

                                <div className="sheet-grid-card-amount-section">
                                    <p className="sheet-grid-card-label">Total amount</p>
                                    <p className="sheet-grid-card-amount">₹{calculateTotal(sheet).toFixed(2)}</p>
                                </div>

                                <div className="sheet-grid-card-footer">
                                    <div>
                                        {sheet.users.length > 0 && (
                                            <p className="sheet-grid-card-label">Members</p>
                                        )}
                                        <div className="avatar-stack">
                                            {sheet.users.slice(0, 4).map((user, i) => (
                                                <div
                                                    key={user.id}
                                                    className="avatar-circle"
                                                    style={{
                                                        backgroundColor: nameToColor(user.name),
                                                        zIndex: 4 - i
                                                    }}
                                                    title={user.name}
                                                >
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                            ))}
                                            {sheet.users.length > 4 && (
                                                <div className="avatar-circle avatar-more" style={{ zIndex: 0 }}>
                                                    +{sheet.users.length - 4}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    {role === 'admin' && (
                                        <button
                                            className="btn btn-ghost sheet-delete-btn"
                                            onClick={(e) => { e.stopPropagation(); setPendingDeleteId(sheet.id); }}
                                            title="Delete sheet"
                                        >
                                            🗑
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                </div>
            )}

            {pendingDeleteId && pendingSheet && (
                <ConfirmDialog
                    message={`Delete "${pendingSheet.title}"? This cannot be undone.`}
                    onConfirm={() => { onDeleteSheet(pendingDeleteId); setPendingDeleteId(null); }}
                    onCancel={() => setPendingDeleteId(null)}
                />
            )}
        </div>
    );
}

export default SheetList;
