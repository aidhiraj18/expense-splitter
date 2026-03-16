import { useState } from 'react';
import { User, AppRole } from '../types';

interface UserManagementProps {
    users: User[];
    onAddUser: (name: string) => void;
    onRemoveUser: (id: string) => void;
    errorMessage: string | null;
    role: AppRole;
}

function UserManagement({ users, onAddUser, onRemoveUser, errorMessage, role }: UserManagementProps) {
    const [newName, setNewName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newName.trim()) {
            onAddUser(newName.trim());
            setNewName('');
        }
    };

    return (
        <div className="glass-panel user-management-panel">
            <h3 className="text-xl mb-4">Users</h3>

            {role === 'admin' && (
                <form onSubmit={handleSubmit} className="user-add-form">
                    <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Add person..."
                        className="form-input"
                    />
                    <button type="submit" className="btn btn-secondary">
                        Add
                    </button>
                </form>
            )}

            {errorMessage && (
                <div style={{ color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '1rem', padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px' }}>
                    {errorMessage}
                </div>
            )}

            <div className="user-list">
                {users.length === 0 ? (
                    <p className="text-muted text-sm text-center">No users added yet.</p>
                ) : (
                    users.map(user => (
                        <div key={user.id} className="user-item">
                        <span className="user-name">{user.name}</span>
                        {role === 'admin' && (
                            <button
                                onClick={() => onRemoveUser(user.id)}
                                className="btn user-remove-btn"
                                title="Remove user"
                            >
                                ✕
                            </button>
                        )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default UserManagement;
