// Keyword -> category mapping (spec section 4).
// First match wins; categories are checked per entry type.

export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Education',
  'Personal Care',
  'Fun',
  'Health',
  'Other',
] as const;

export const INCOME_CATEGORIES = [
  'Parents',
  'Family',
  'Freelance',
  'Gift',
  'Other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];

interface KeywordRule {
  category: string;
  words: RegExp;
}

// Expense categories, in priority order.
export const EXPENSE_KEYWORDS: KeywordRule[] = [
  {
    category: 'Food',
    words: /\b(tea|snacks|snack|swiggy|zomato|lunch|dinner|breakfast|coffee|biryani|restaurant|eat|ate)\b/i,
  },
  {
    category: 'Travel',
    words: /\b(bus|metro|rapido|train|ola|uber|auto|petrol|fuel|ticket)\b/i,
  },
  {
    category: 'Bills',
    words: /\b(recharge|bill|bills|electricity|wifi|internet|rent|gas|mobile|jio|airtel)\b/i,
  },
  {
    category: 'Personal Care',
    words: /\b(shampoo|haircut|salon|cut|soap|cosmetics)\b/i,
  },
  {
    category: 'Education',
    words: /\b(fees|fee|school|college|course|book|books|class)\b/i,
  },
  {
    category: 'Health',
    words: /\b(doctor|medicine|medicines|pharmacy|hospital|tablet)\b/i,
  },
  {
    category: 'Fun',
    words: /\b(movie|netflix|spotify|game|games|trip|party)\b/i,
  },
  {
    category: 'Shopping',
    words: /\b(shopping|amazon|flipkart|clothes|shirt|shoes|buy|bought)\b/i,
  },
];

// Income categories, in priority order.
export const INCOME_KEYWORDS: KeywordRule[] = [
  { category: 'Freelance', words: /\b(freelance|client|project|work|salary)\b/i },
  { category: 'Gift', words: /\b(gift|birthday gift)\b/i },
];

// amma / appa -> Parents. English equivalents included.
export const PARENTS_WORDS =
  /\b(amma|appa|mother|father|mom|dad|mummy|daddy)\b/i;

// Other relatives -> Family (income only).
export const FAMILY_WORDS =
  /\b(brother|sister|uncle|aunt|cousin|mama|maami|bro|sis|chithi)\b/i;

export const INCOME_WORDS =
  /\b(got|received|earned|kuduthanga|vandhuchu|kedachuthu)\b/i;

export const EXPENSE_WORDS =
  /\b(spent|paid|vaangunen|kuduthen|pay panninen)\b/i;

export const CASH_WORD = /\bcash\b/i;

export const YESTERDAY_WORDS = /\b(yesterday|nethu)\b/i;

export const TODAY_WORDS = /\b(today)\b/i;