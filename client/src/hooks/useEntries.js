import { useEffect, useState } from 'react';

const keyOf = (e) => `${e.date}|${e.metric}`;

// Loads all entries once, then merges every upserted entry pushed over SSE.
export function useEntries() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/entries')
      .then((res) => res.json())
      .then((list) => {
        if (!cancelled) setEntries(list);
      });

    const stream = new EventSource('/api/entries/stream');
    stream.addEventListener('entry', (event) => {
      const entry = JSON.parse(event.data);
      setEntries((prev) => {
        const rest = prev.filter((e) => keyOf(e) !== keyOf(entry));
        return [entry, ...rest];
      });
    });

    return () => {
      cancelled = true;
      stream.close();
    };
  }, []);

  return entries;
}
