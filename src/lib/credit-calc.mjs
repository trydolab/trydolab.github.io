// The credit calculator's maths. Pure functions, so the page, its no-JavaScript table and the
// tests share one source. Nothing is stored and nothing is sent anywhere.
import { STANDARD } from '../data/autonomous.mjs';

export const DAYS_PER_WEEK = 7;
export const DAYS_PER_MONTH = 30;
export const MAX_EMAILS = 100000;
export const MAX_COST = 10000;
/** Emails a day shown in the no-JavaScript table. */
export const TABLE_EMAILS = [1, 2, 10, 30, 100, 500];

const num = (v) => (v === null || v === undefined || (typeof v === 'string' && v.trim() === '') ? NaN : Number(v));

/**
 * Credits for a number of matching emails a day at a cost per email.
 * Returns null for anything that is not a number from 0 up to the limits.
 */
export function creditEstimate(emailsPerDay, costPerEmail = STANDARD.metered) {
  const n = num(emailsPerDay);
  const c = num(costPerEmail);
  if (!Number.isFinite(n) || !Number.isFinite(c) || n < 0 || c < 0 || n > MAX_EMAILS || c > MAX_COST) return null;
  const day = n * c;
  return { day, week: day * DAYS_PER_WEEK, month: day * DAYS_PER_MONTH };
}

/**
 * A number with commas: 5700 becomes "5,700". From 100 up it rounds to the nearest credit. Under 100 it keeps up to two
 * decimals (6.78, 0.78, 67.8), because the measured per-email figures are small (trunk #72, 15 December 2026).
 */
export function formatCredits(value) {
  const v = Number(value);
  if (!Number.isFinite(v)) return '';
  if (Math.abs(v) < 100 && !Number.isInteger(v)) return String(Math.round(v * 100) / 100);
  const whole = Math.round(v);
  const sign = whole < 0 ? '-' : '';
  return sign + String(Math.abs(whole)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export const MAX_PRICE = 100;

/**
 * Money for a credits estimate at a price per credit. The price box starts empty: no price, no money.
 * Returns null for a blank, negative or huge price, so the page shows a dash, not NaN.
 */
export function moneyEstimate(credits, pricePerCredit) {
  const p = num(pricePerCredit);
  if (!credits || !Number.isFinite(p) || p < 0 || p > MAX_PRICE) return null;
  return { day: credits.day * p, week: credits.week * p, month: credits.month * p };
}

/** Money with two decimals and commas: 57 becomes "57.00", 1710 becomes "1,710.00". */
export function formatMoney(value) {
  const v = Number(value);
  if (!Number.isFinite(v)) return '';
  const [whole, cents] = Math.abs(v).toFixed(2).split('.');
  return (v < 0 ? '-' : '') + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + cents;
}

/** The rows of the fallback table, at our standard route's measured metered cost unless another cost is given. */
export const tableRows = (cost = STANDARD.metered) => TABLE_EMAILS.map((emails) => ({ emails, ...creditEstimate(emails, cost) }));
