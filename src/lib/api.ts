import { supabase } from './supabase';
import { SavedSheet, User, Expense } from '../types';

/* ── Sheet Operations ─── */

export async function fetchAllSheets(): Promise<SavedSheet[]> {
  const { data: sheets, error } = await supabase
    .from('sheets')
    .select('*')
    .order('last_modified', { ascending: false });

  if (error) throw error;
  if (!sheets || sheets.length === 0) return [];

  // Fetch users and expenses for all sheets
  const sheetIds = sheets.map(s => s.id);

  const [usersRes, expensesRes] = await Promise.all([
    supabase.from('users').select('*').in('sheet_id', sheetIds),
    supabase.from('expenses').select('*').in('sheet_id', sheetIds),
  ]);

  if (usersRes.error) throw usersRes.error;
  if (expensesRes.error) throw expensesRes.error;

  return sheets.map(sheet => ({
    id: sheet.id,
    title: sheet.title,
    description: sheet.description || undefined,
    date: sheet.date,
    status: sheet.status as 'active' | 'closed',
    lastModified: sheet.last_modified,
    users: (usersRes.data || [])
      .filter(u => u.sheet_id === sheet.id)
      .map(u => ({ id: u.id, name: u.name })),
    expenses: (expensesRes.data || [])
      .filter(e => e.sheet_id === sheet.id)
      .map(mapExpenseFromDb),
  }));
}

export async function createSheet(title: string, description: string, date: string): Promise<string> {
  const { data, error } = await supabase
    .from('sheets')
    .insert({ title, description: description || null, date, status: 'active' })
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
}

export async function deleteSheet(id: string): Promise<void> {
  const { error } = await supabase.from('sheets').delete().eq('id', id);
  if (error) throw error;
}

export async function closeSheet(id: string): Promise<void> {
  const { error } = await supabase
    .from('sheets')
    .update({ status: 'closed', last_modified: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function touchSheet(id: string): Promise<void> {
  await supabase
    .from('sheets')
    .update({ last_modified: new Date().toISOString() })
    .eq('id', id);
}

/* ── User Operations ─── */

export async function addUser(sheetId: string, name: string): Promise<User> {
  const { data, error } = await supabase
    .from('users')
    .insert({ sheet_id: sheetId, name })
    .select('id, name')
    .single();

  if (error) throw error;
  await touchSheet(sheetId);
  return { id: data.id, name: data.name };
}

export async function removeUser(sheetId: string, userId: string): Promise<void> {
  const { error } = await supabase.from('users').delete().eq('id', userId);
  if (error) throw error;
  await touchSheet(sheetId);
}

/* ── Expense Operations ─── */

export async function addExpense(sheetId: string, expense: Omit<Expense, 'id'>): Promise<Expense> {
  const { data, error } = await supabase
    .from('expenses')
    .insert({
      sheet_id: sheetId,
      description: expense.description,
      amount: expense.amount,
      date: expense.date,
      payer_id: expense.payerId,
      involved_user_ids: expense.involvedUserIds,
    })
    .select('*')
    .single();

  if (error) throw error;
  await touchSheet(sheetId);
  return mapExpenseFromDb(data);
}

export async function updateExpense(sheetId: string, expense: Expense): Promise<void> {
  const { error } = await supabase
    .from('expenses')
    .update({
      description: expense.description,
      amount: expense.amount,
      date: expense.date,
      payer_id: expense.payerId,
      involved_user_ids: expense.involvedUserIds,
    })
    .eq('id', expense.id);

  if (error) throw error;
  await touchSheet(sheetId);
}

export async function removeExpense(sheetId: string, expenseId: string): Promise<void> {
  const { error } = await supabase.from('expenses').delete().eq('id', expenseId);
  if (error) throw error;
  await touchSheet(sheetId);
}

/* ── Helpers ─── */

interface DbExpense {
  id: string;
  description: string | null;
  amount: number;
  date: string;
  payer_id: string;
  involved_user_ids: string[];
}

function mapExpenseFromDb(e: DbExpense): Expense {
  return {
    id: e.id,
    description: e.description || '',
    amount: Number(e.amount),
    date: e.date,
    payerId: e.payer_id,
    involvedUserIds: e.involved_user_ids || [],
  };
}
