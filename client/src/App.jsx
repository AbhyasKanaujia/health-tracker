import { useState } from 'react';
import { useEntries } from './hooks/useEntries.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function App() {
  const entries = useEntries();
  const [form, setForm] = useState({ date: today(), metric: 'water', value: '', unit: 'ml' });
  const [error, setError] = useState('');

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, value: Number(form.value) }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || 'Could not save');
    }
  }

  return (
    <main>
      <h1>Health Tracker</h1>

      <form onSubmit={onSubmit}>
        <label>
          Date
          <input type="date" value={form.date} onChange={update('date')} />
        </label>
        <label>
          Metric
          <select value={form.metric} onChange={update('metric')}>
            <option value="water">water</option>
            <option value="weight">weight</option>
            <option value="steps">steps</option>
          </select>
        </label>
        <label>
          Value
          <input type="number" min="0" value={form.value} onChange={update('value')} />
        </label>
        <label>
          Unit
          <input type="text" value={form.unit} onChange={update('unit')} />
        </label>
        <button type="submit">Save</button>
        {error && <p role="alert">{error}</p>}
      </form>

      <ul>
        {entries.map((e) => (
          <li key={`${e.date}|${e.metric}`}>
            {e.date} · {e.metric}: {e.value} {e.unit}
          </li>
        ))}
      </ul>
    </main>
  );
}
