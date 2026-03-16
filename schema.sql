-- ExpenseSplitter Database Schema for Supabase
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New Query)

-- Sheets table
CREATE TABLE sheets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  last_modified TIMESTAMPTZ DEFAULT now()
);

-- Users table (per sheet)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sheet_id UUID NOT NULL REFERENCES sheets(id) ON DELETE CASCADE,
  name TEXT NOT NULL
);

-- Expenses table (per sheet)
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sheet_id UUID NOT NULL REFERENCES sheets(id) ON DELETE CASCADE,
  description TEXT,
  amount NUMERIC NOT NULL,
  date TEXT NOT NULL,
  payer_id UUID NOT NULL REFERENCES users(id),
  involved_user_ids UUID[] NOT NULL DEFAULT '{}'
);

-- Index for faster lookups by sheet
CREATE INDEX idx_users_sheet_id ON users(sheet_id);
CREATE INDEX idx_expenses_sheet_id ON expenses(sheet_id);
