/**
 * Shared contract between the server hub and the web app (dashboard + overlays).
 *
 * Everything that crosses the WebSocket or REST boundary is defined here so both
 * sides stay in sync. As the suite grows, add new event variants to `OverlayEvent`
 * and new triggers to `TriggerName`.
 */

/** Where a command/action was invoked from. */
export type EventSource = 'chat' | 'manual' | 'system';

/** Fields present on every overlay event. */
export interface BaseEvent {
  /** Unique id, useful for animation keys and dedupe. */
  id: string;
  /** Epoch milliseconds when the event was created. */
  ts: number;
  /** How it was triggered. */
  source: EventSource;
}

export interface RandomPayload {
  /** Display name of whoever rolled (or "you" for manual triggers). */
  user: string;
  /** Upper bound of the roll (inclusive). */
  max: number;
  /** The rolled value, 0..max inclusive. */
  result: number;
}

/**
 * Discriminated union of everything the server can push to overlays.
 * Add a new `{ type: '...'; payload: ... }` member for each new overlay effect.
 */
export type OverlayEvent = BaseEvent & {
  type: 'random';
  payload: RandomPayload;
};

/** Pull the payload type for a given event `type`. */
export type PayloadOf<T extends OverlayEvent['type']> = Extract<
  OverlayEvent,
  { type: T }
>['payload'];

/** Named triggers the dashboard can fire manually via REST. */
export type TriggerName = 'random';

/** Body of POST /api/trigger/:name. */
export interface TriggerRequest {
  /** Optional overrides; handler fills in sensible defaults. */
  max?: number;
  user?: string;
}

// ---- WebSocket protocol (server -> client) -------------------------------

export interface HelloMessage {
  kind: 'hello';
  /** Server-reported connection status of integrations. */
  status: ServiceStatus;
}

export interface EventMessage {
  kind: 'event';
  event: OverlayEvent;
}

export interface StatusMessage {
  kind: 'status';
  status: ServiceStatus;
}

export type ServerMessage = HelloMessage | EventMessage | StatusMessage;

export interface ServiceStatus {
  twitch: 'connected' | 'disconnected' | 'disabled';
  discord: 'connected' | 'disconnected' | 'disabled';
}

// ---- Helpers -------------------------------------------------------------

let counter = 0;
/** Create a reasonably-unique event id without pulling in a uuid dep. */
export function newEventId(): string {
  counter = (counter + 1) % 1_000_000;
  return `${Date.now().toString(36)}-${counter.toString(36)}`;
}
