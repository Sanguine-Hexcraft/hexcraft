import { useState } from 'react';
import type { ServiceStatus } from '@hexcraft/shared';
import { useHub, trigger } from '../lib/useHub.js';

export function Dashboard() {
  const { connected, status, events } = useHub();
  const [max, setMax] = useState(100);

  const overlayUrl = `${location.origin}/overlays/dice`;

  return (
    <div className="dash">
      <h1>🔮 Hexcraft Suite</h1>
      <p className="tagline">Your streaming control hub — Twitch, Discord & overlays.</p>

      <div className="statusbar">
        <StatusPill label="Hub" state={connected ? 'connected' : 'disconnected'} />
        <StatusPill label="Twitch" state={status.twitch} />
        <StatusPill label="Discord" state={status.discord} />
      </div>

      <section className="panel">
        <h2>🎲 Magic Die</h2>
        <p className="hint">
          Fires the same event a <code>!random</code> in chat would — watch it
          land on the overlay.
        </p>
        <div className="row">
          <label htmlFor="max">Max</label>
          <input
            id="max"
            type="number"
            min={1}
            value={max}
            onChange={(e) => setMax(Number(e.target.value))}
          />
          <button onClick={() => trigger('random', { max })}>Roll the die</button>
        </div>
      </section>

      <section className="panel">
        <h2>🎬 OBS Overlay</h2>
        <p className="hint">Add this as a Browser Source (transparent) in OBS.</p>
        <div className="obs-url">
          <code>{overlayUrl}</code>
          <button onClick={() => navigator.clipboard?.writeText(overlayUrl)}>
            Copy
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>📜 Live Events</h2>
        <ul className="log">
          {events.length === 0 && <li className="empty">No events yet…</li>}
          {[...events].reverse().map((ev) => (
            <li key={ev.id}>
              <span>
                <span className="src">{ev.source}</span>{' '}
                🎲 <strong>{ev.payload.user}</strong> rolled{' '}
                <strong>{ev.payload.result}</strong> / {ev.payload.max}
              </span>
              <span className="when">
                {new Date(ev.ts).toLocaleTimeString()}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function StatusPill({
  label,
  state,
}: {
  label: string;
  state: ServiceStatus['twitch'] | 'connected' | 'disconnected';
}) {
  return (
    <span className="pill">
      <span className={`dot ${state}`} />
      {label}: {state}
    </span>
  );
}
