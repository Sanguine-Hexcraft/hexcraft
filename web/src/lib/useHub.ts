import { useEffect, useRef, useState } from 'react';
import type {
  OverlayEvent,
  ServerMessage,
  ServiceStatus,
} from '@hexcraft/shared';

function wsUrl(): string {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${location.host}/ws`;
}

export interface HubState {
  /** Whether the WebSocket to the hub is currently open. */
  connected: boolean;
  /** Latest integration status reported by the hub. */
  status: ServiceStatus;
  /** Recent events, newest last. */
  events: OverlayEvent[];
}

/**
 * Subscribe to the hub over WebSocket. Auto-reconnects (important for OBS
 * browser sources and dev reloads). `onEvent` fires for every new overlay
 * event as it arrives — overlays use this to trigger animations.
 */
export function useHub(onEvent?: (event: OverlayEvent) => void): HubState {
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState<ServiceStatus>({
    twitch: 'disabled',
    discord: 'disabled',
  });
  const [events, setEvents] = useState<OverlayEvent[]>([]);

  // Keep the latest callback without re-opening the socket on every render.
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimer: ReturnType<typeof setTimeout>;
    let closed = false;

    const connect = () => {
      ws = new WebSocket(wsUrl());

      ws.onopen = () => setConnected(true);

      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data as string) as ServerMessage;
        switch (msg.kind) {
          case 'hello':
          case 'status':
            setStatus(msg.status);
            break;
          case 'event':
            setEvents((prev) => [...prev.slice(-49), msg.event]);
            onEventRef.current?.(msg.event);
            break;
        }
      };

      ws.onclose = () => {
        setConnected(false);
        if (!closed) reconnectTimer = setTimeout(connect, 2000);
      };

      ws.onerror = () => ws.close();
    };

    connect();

    return () => {
      closed = true;
      clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  return { connected, status, events };
}

/** POST a manual trigger to the hub. */
export async function trigger(
  name: string,
  body: Record<string, unknown> = {},
): Promise<void> {
  await fetch(`/api/trigger/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
