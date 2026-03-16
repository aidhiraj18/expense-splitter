import { useState } from 'react';
import { User } from '../types';

interface UserManagementProps {
    users: User[];
    onAddUser: (name: string) => void;
    onRemoveUser: (id: string) => void;
    errorMessage: string | null;
}

function UserManagement({ users, onAddUser, onRemoveUser, errorMessage }: UserManagementProps) {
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

            <form onSubmit={handleSubmit} className="user-add-form">
                <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Enter name"
                    className="form-input"
                />
                <button type="submit" className="btn btn-secondary" disabled={!newName.trim()}>
                    Add
                </button>
            </form>

            {errorMessage && (
                <div className="user-error-message fade-in">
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
                            <button
                                onClick={() => onRemoveUser(user.id)}
                                className="btn user-remove-btn"
                                title="Remove User"
                            >
                                ×
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default UserManagement;
