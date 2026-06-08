import type { EventSource, TriggerName } from '@hexcraft/shared';
import type { Command, CommandResult } from './types.js';
import { randomCommand } from './random.js';

/** Every command the suite knows about. Register new ones here. */
export const commands: Command[] = [randomCommand];

/** alias word (lowercase, no "!") -> command */
const byAlias = new Map<string, Command>();
for (const cmd of commands) {
  for (const alias of cmd.aliases) byAlias.set(alias.toLowerCase(), cmd);
}

/**
 * Parse a raw chat message into a command invocation, or null if it isn't one.
 * Recognises a leading "!" prefix: "!random 20" -> { command: random, args: ["20"] }.
 */
export function parseChatCommand(
  message: string,
): { command: Command; args: string[] } | null {
  const trimmed = message.trim();
  if (!trimmed.startsWith('!')) return null;

  const [word, ...args] = trimmed.slice(1).split(/\s+/);
  const command = byAlias.get(word.toLowerCase());
  if (!command) return null;

  return { command, args };
}

/**
 * Run a command by its canonical name with explicit args — used by the
 * dashboard's manual trigger endpoint.
 */
export function runTrigger(
  name: TriggerName,
  args: string[],
  user: string,
  source: EventSource = 'manual',
): CommandResult | null {
  const command = commands.find((c) => c.name === triggerToCommand(name));
  if (!command) return null;
  return command.handler({ args, user, source });
}

/** Map a public trigger name to its backing command. */
function triggerToCommand(name: TriggerName): string {
  switch (name) {
    case 'random':
      return 'random';
  }
}
