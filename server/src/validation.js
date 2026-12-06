import { METRICS } from './models/Entry.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Returns { value } with a normalized entry, or { error } describing the problem.
export function validateEntry(body) {
  if (!body || typeof body !== 'object') return { error: 'Body must be a JSON object' };
  const { date, metric, value, unit } = body;
  if (typeof date !== 'string' || !DATE_RE.test(date)) return { error: 'date must be YYYY-MM-DD' };
  if (!METRICS.includes(metric)) return { error: `metric must be one of: ${METRICS.join(', ')}` };
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return { error: 'value must be a non-negative number' };
  }
  if (unit !== undefined && typeof unit !== 'string') return { error: 'unit must be a string' };
  return { value: { date, metric, value, unit: unit ?? '' } };
}
