import { newEventId } from '@hexcraft/shared';
import type { Command, CommandContext, CommandResult } from './types.js';

const DEFAULT_MAX = 100;

/**
 * "A Magic Die is rolled" — the original Hexcraft `!random` command, now wired
 * into the overlay pipeline. `!random`, `!rand 20`, etc. The chat reply
 * preserves the original flavor text exactly.
 */
export function random(ctx: CommandContext): CommandResult {
  const parsed = Number.parseInt(ctx.args[0] ?? '', 10);
  const max = Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAX;
  const result = Math.floor(Math.random() * (max + 1));

  const chatReply =
    `^^A Magic Die is rolled by @${ctx.user}. It could have been any number ` +
    `from 0 to ${max}, but this time it turned up a ${result}.`;

  return {
    chatReply,
    event: {
      type: 'random',
      id: newEventId(),
      ts: Date.now(),
      source: ctx.source,
      payload: { user: ctx.user, max, result },
    },
  };
}

export const randomCommand: Command = {
  name: 'random',
  aliases: ['random', 'rand', 'rando', 'ran'],
  description: 'Roll a magic die from 0 to N (default 100). Usage: !random [max]',
  handler: random,
};
