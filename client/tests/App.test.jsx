import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import App from '../src/App.jsx';

class FakeEventSource {
  static instances = [];
  constructor(url) {
    this.url = url;
    this.listeners = {};
    this.closed = false;
    FakeEventSource.instances.push(this);
  }
  addEventListener(type, fn) {
    this.listeners[type] = fn;
  }
  close() {
    this.closed = true;
  }
  emit(type, data) {
    this.listeners[type]?.({ data: JSON.stringify(data) });
  }
}

const initial = [{ date: '2026-03-01', metric: 'water', value: 1000, unit: 'ml' }];

describe('App (live entries)', () => {
  beforeEach(() => {
    FakeEventSource.instances = [];
    vi.stubGlobal('EventSource', FakeEventSource);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opts) => {
        if (opts?.method === 'POST') {
          return { ok: true, json: async () => JSON.parse(opts.body) };
        }
        return { ok: true, json: async () => initial };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads stored entries from the API', async () => {
    render(<App />);
    expect(await screen.findByText(/water/i)).toBeInTheDocument();
    expect(screen.getByText(/1000 ml/)).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith('/api/entries');
  });

  it('updates the list live when the server pushes an upserted entry', async () => {
    render(<App />);
    await screen.findByText(/1000 ml/);

    const stream = FakeEventSource.instances.find((es) => es.url === '/api/entries/stream');
    act(() => {
      stream.emit('entry', { date: '2026-03-01', metric: 'water', value: 2500, unit: 'ml' });
    });

    expect(await screen.findByText(/2500 ml/)).toBeInTheDocument();
    expect(screen.queryByText(/1000 ml/)).not.toBeInTheDocument();
  });

  it('posts the form and shows the saved value without a reload', async () => {
    render(<App />);
    await screen.findByText(/1000 ml/);

    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-03-02' } });
    fireEvent.change(screen.getByLabelText('Metric'), { target: { value: 'steps' } });
    fireEvent.change(screen.getByLabelText('Value'), { target: { value: '8000' } });
    fireEvent.change(screen.getByLabelText('Unit'), { target: { value: 'steps' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith(
        '/api/entries',
        expect.objectContaining({ method: 'POST' }),
      ),
    );
    const body = JSON.parse(fetch.mock.calls.find((c) => c[1]?.method === 'POST')[1].body);
    expect(body).toEqual({ date: '2026-03-02', metric: 'steps', value: 8000, unit: 'steps' });
  });
});
