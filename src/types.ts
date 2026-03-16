export type AppRole = 'admin' | 'contributor';

export interface User {
    id: string;
    name: string;
}

export interface Expense {
    id: string;
    description: string;
    amount: number;
    date: string;
    payerId: string;
    involvedUserIds: string[];
}

export interface Sheet {
    title: string;
    description?: string;
    isOpen: boolean;
    date: string;
}

export interface Transaction {
    from: string;
    to: string;
    amount: number;
}

export interface SpendingSummary {
    name: string;
    amount: number;
}

export interface SavedSheet {
    id: string;
    title: string;
    description?: string;
    date: string;
    users: User[];
    expenses: Expense[];
    status: 'active' | 'closed';
    lastModified: string;
}
