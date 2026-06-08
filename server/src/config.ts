import 'dotenv/config';

function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== '' ? v.trim() : undefined;
}

/** Twitch chat is enabled only when all required credentials are present. */
const twitchClientId = env('TWITCH_CLIENT_ID');
const twitchAccessToken = env('TWITCH_ACCESS_TOKEN');
const twitchChannel = env('TWITCH_CHANNEL');

export const config = {
  port: Number(env('PORT') ?? 4317),

  twitch: {
    enabled: Boolean(twitchClientId && twitchAccessToken && twitchChannel),
    clientId: twitchClientId,
    /** User access token (without the "oauth:" prefix) with chat:read + chat:edit scopes. */
    accessToken: twitchAccessToken,
    channel: twitchChannel,
  },

  // Discord lands in a later milestone; declared here so status reporting is honest.
  discord: {
    enabled: Boolean(env('DISCORD_TOKEN')),
    token: env('DISCORD_TOKEN'),
  },
} as const;

export type Config = typeof config;
