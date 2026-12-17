// Pure parser: text -> structured entry (spec section 4).
// No side effects, no I/O — fully unit-testable.

import {
  CASH_WORD,
  EXPENSE_KEYWORDS,
  EXPENSE_WORDS,
  FAMILY_WORDS,
  INCOME_KEYWORDS,
  INCOME_WORDS,
  PARENTS_WORDS,
  TODAY_WORDS,
  YESTERDAY_WORDS,
  type ExpenseCategory,
  type IncomeCategory,
} from './keywords';

export type EntryType = 'expense' | 'income';
export type PaymentMethod = 'upi' | 'cash';

export interface ParsedEntry {
  type: EntryType;
  /** Amount in paise. null when missing or ambiguous — never guess. */
  amount: number | null;
  category: string;
  paymentMethod: PaymentMethod;
  note: string | null;
  /** Local date as YYYY-MM-DD. */
  occurredAt: string;
}

// Matches: 120, ₹1,200, rs 50, 2k, 1.5k
const AMOUNT_RE =
  /(?:₹|rs\.?\s*)?(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s*(k|m)?\b/gi;

const MULTIPLIER: Record<string, number> = { k: 1_000, m: 100_000 };

function extractAmounts(text: string): number[] {
  const amounts: number[] = [];
  for (const match of text.matchAll(AMOUNT_RE)) {
    const raw = match[1].replace(/,/g, '');
    const suffix = (match[2] ?? '').toLowerCase();
    const rupees = Number(raw) * (MULTIPLIER[suffix] ?? 1);
    amounts.push(Math.round(rupees * 100)); // paise
  }
  return amounts;
}

function detectType(text: string): EntryType {
  if (INCOME_WORDS.test(text)) return 'income';
  if (EXPENSE_WORDS.test(text)) return 'expense';
  return 'expense'; // default
}

function detectCategory(text: string, type: EntryType): string {
  if (type === 'income') {
    if (PARENTS_WORDS.test(text)) return 'Parents';
    if (INCOME_KEYWORDS.some((rule) => rule.words.test(text))) {
      return (
        INCOME_KEYWORDS.find((rule) => rule.words.test(text))?.category ??
        'Other'
      );
    }
    if (FAMILY_WORDS.test(text)) return 'Family';
    return 'Other';
  }
  for (const rule of EXPENSE_KEYWORDS) {
    if (rule.words.test(text)) return rule.category;
  }
  return 'Other';
}

export function localDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parse(text: string, now: Date): ParsedEntry {
  const type = detectType(text);
  const amounts = extractAmounts(text);
  const amount = amounts.length === 1 ? amounts[0] : null;

  let occurredAt = localDate(now);
  if (YESTERDAY_WORDS.test(text)) {
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    occurredAt = localDate(yesterday);
  } else if (TODAY_WORDS.test(text)) {
    occurredAt = localDate(now);
  }

  return {
    type,
    amount,
    category: detectCategory(text, type),
    paymentMethod: CASH_WORD.test(text) ? 'cash' : 'upi',
    note: null,
    occurredAt,
  };
}

export type { ExpenseCategory, IncomeCategory };