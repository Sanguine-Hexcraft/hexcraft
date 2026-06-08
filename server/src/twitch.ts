import { StaticAuthProvider } from '@twurple/auth';
import { ChatClient } from '@twurple/chat';
import { config } from './config.js';
import type { EventBus } from './bus.js';
import { parseChatCommand } from './commands/index.js';

/**
 * Connect to Twitch chat and route recognised commands through the bus.
 *
 * Uses @twurple (the maintained successor to tmi.js) with EventSub-ready auth.
 * If credentials are missing the hub still runs — chat is simply reported as
 * disabled and everything stays drivable from the dashboard.
 */
export async function startTwitch(bus: EventBus): Promise<void> {
  if (!config.twitch.enabled) {
    bus.setStatus({ twitch: 'disabled' });
    console.log('[twitch] disabled (no credentials) — dashboard triggers still work');
    return;
  }

  const channel = config.twitch.channel!.toLowerCase();
  const authProvider = new StaticAuthProvider(
    config.twitch.clientId!,
    config.twitch.accessToken!,
    ['chat:read', 'chat:edit'],
  );
  const chat = new ChatClient({ authProvider, channels: [channel] });

  chat.onConnect(() => {
    bus.setStatus({ twitch: 'connected' });
    console.log(`[twitch] connected to #${channel}`);
  });

  chat.onDisconnect((_manually, reason) => {
    bus.setStatus({ twitch: 'disconnected' });
    console.warn('[twitch] disconnected:', reason?.message ?? 'unknown');
  });

  chat.onMessage((ch, user, text) => {
    const parsed = parseChatCommand(text);
    if (!parsed) return;

    const result = parsed.command.handler({
      args: parsed.args,
      user,
      source: 'chat',
    });

    if (result.event) bus.emit(result.event);
    if (result.chatReply) {
      chat.say(ch, result.chatReply).catch((err) =>
        console.error('[twitch] failed to send reply:', err),
      );
    }
  });

  await chat.connect();
}
