import type { WebSocket } from 'ws';
import type {
  OverlayEvent,
  ServerMessage,
  ServiceStatus,
} from '@hexcraft/shared';

/**
 * The central nervous system of the hub.
 *
 * Commands and integrations push `OverlayEvent`s in; every connected client
 * (dashboard + overlays) receives them over WebSocket. The bus also tracks
 * integration status and a short history so a freshly-opened dashboard can
 * render recent activity immediately.
 */
export class EventBus {
  private clients = new Set<WebSocket>();
  private history: OverlayEvent[] = [];
  private readonly historyLimit = 50;

  private status: ServiceStatus = {
    twitch: 'disabled',
    discord: 'disabled',
  };

  addClient(ws: WebSocket): void {
    this.clients.add(ws);
    this.send(ws, { kind: 'hello', status: this.status });
  }

  removeClient(ws: WebSocket): void {
    this.clients.delete(ws);
  }

  /** Push an overlay event to every connected client and remember it. */
  emit(event: OverlayEvent): void {
    this.history.push(event);
    if (this.history.length > this.historyLimit) this.history.shift();
    this.broadcast({ kind: 'event', event });
  }

  setStatus(patch: Partial<ServiceStatus>): void {
    this.status = { ...this.status, ...patch };
    this.broadcast({ kind: 'status', status: this.status });
  }

  getStatus(): ServiceStatus {
    return this.status;
  }

  getHistory(): OverlayEvent[] {
    return this.history;
  }

  private broadcast(message: ServerMessage): void {
    for (const ws of this.clients) this.send(ws, message);
  }

  private send(ws: WebSocket, message: ServerMessage): void {
    if (ws.readyState !== ws.OPEN) return;
    ws.send(JSON.stringify(message));
  }
}
