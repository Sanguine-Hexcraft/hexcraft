import type { EventSource, OverlayEvent } from '@hexcraft/shared';

export interface CommandContext {
  /** Tokens after the command word, e.g. for "!random 20" -> ["20"]. */
  args: string[];
  /** Who invoked it (chat username, or "you" for manual triggers). */
  user: string;
  source: EventSource;
}

export interface CommandResult {
  /** Optional message to say back in Twitch chat. */
  chatReply?: string;
  /** Optional overlay event to broadcast to the dashboard + overlays. */
  event?: OverlayEvent;
}

export interface Command {
  /** Canonical name, e.g. "random". */
  name: string;
  /** All chat words (without "!") that invoke this command. */
  aliases: string[];
  /** One-line summary for the dashboard. */
  description: string;
  handler: (ctx: CommandContext) => CommandResult;
}
