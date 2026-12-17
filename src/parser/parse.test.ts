/// <reference types="jest" />
import { parse } from './parse';

// Fixed "now" so date expectations are stable: Wed 17 Dec 2026, noon local.
const NOW = new Date(2026, 11, 17, 12, 0, 0);
const TODAY = '2026-12-17';
const YESTERDAY = '2026-12-16';

describe('parse (spec section 4 required cases)', () => {
  test('spent 120 on lunch -> expense, 120, Food', () => {
    expect(parse('spent 120 on lunch', NOW)).toMatchObject({
      type: 'expense',
      amount: 12_000,
      category: 'Food',
      paymentMethod: 'upi',
      occurredAt: TODAY,
    });
  });

  test('tea 15 cash -> expense, 15, Food, cash', () => {
    expect(parse('tea 15 cash', NOW)).toMatchObject({
      type: 'expense',
      amount: 1_500,
      category: 'Food',
      paymentMethod: 'cash',
    });
  });

  test('rapido ku 60 pay panninen -> expense, 60, Travel', () => {
    expect(parse('rapido ku 60 pay panninen', NOW)).toMatchObject({
      type: 'expense',
      amount: 6_000,
      category: 'Travel',
    });
  });

  test('amma 500 kuduthanga -> income, 500, Parents', () => {
    expect(parse('amma 500 kuduthanga', NOW)).toMatchObject({
      type: 'income',
      amount: 50_000,
      category: 'Parents',
    });
  });

  test('friend ku 200 kuduthen -> expense, 200, Other', () => {
    expect(parse('friend ku 200 kuduthen', NOW)).toMatchObject({
      type: 'expense',
      amount: 20_000,
      category: 'Other',
    });
  });

  test('got 5000 freelance -> income, 5000, Freelance', () => {
    expect(parse('got 5000 freelance', NOW)).toMatchObject({
      type: 'income',
      amount: 500_000,
      category: 'Freelance',
    });
  });

  test('nethu recharge 299 -> expense, 299, Bills, yesterday', () => {
    expect(parse('nethu recharge 299', NOW)).toMatchObject({
      type: 'expense',
      amount: 29_900,
      category: 'Bills',
      occurredAt: YESTERDAY,
    });
  });

  test('2 tea 30 -> amount null (several amounts), user picks', () => {
    const result = parse('2 tea 30', NOW);
    expect(result.amount).toBeNull();
    expect(result.category).toBe('Food');
  });
});

describe('parse (amount formats)', () => {
  test('₹1,200 -> 1200 rupees in paise', () => {
    expect(parse('spent ₹1,200 on shopping', NOW).amount).toBe(120_000);
  });

  test('rs 50 -> 50 rupees', () => {
    expect(parse('rs 50 tea', NOW).amount).toBe(5_000);
  });

  test('2k -> 2000', () => {
    expect(parse('got 2k salary', NOW).amount).toBe(200_000);
  });

  test('1.5k -> 1500', () => {
    expect(parse('got 1.5k freelance', NOW).amount).toBe(150_000);
  });

  test('no amount -> null', () => {
    expect(parse('spent on lunch', NOW).amount).toBeNull();
  });

  test('yesterday -> yesterday date; today -> today date', () => {
    expect(parse('yesterday bus 20', NOW).occurredAt).toBe(YESTERDAY);
    expect(parse('today bus 20', NOW).occurredAt).toBe(TODAY);
  });

  test('relatives -> Family for income, ignored for expense', () => {
    expect(parse('brother 1000 got', NOW)).toMatchObject({
      type: 'income',
      category: 'Family',
    });
    expect(parse('friend ku 200 kuduthen', NOW).category).toBe('Other');
  });
});