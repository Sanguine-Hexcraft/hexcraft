import { config } from './config.js';
import { EventBus } from './bus.js';
import { createHttpServer } from './http.js';
import { startTwitch } from './twitch.js';

async function main(): Promise<void> {
  const bus = new EventBus();
  const server = createHttpServer(bus);

  server.listen(config.port, () => {
    console.log(`\n🔮 Hexcraft hub listening on http://localhost:${config.port}`);
    console.log(`   dashboard : http://localhost:${config.port}/`);
    console.log(`   dice OBS  : http://localhost:${config.port}/overlays/dice`);
    console.log(`   websocket : ws://localhost:${config.port}/ws\n`);
  });

  // Discord arrives in a later milestone; report it honestly for now.
  bus.setStatus({ discord: config.discord.enabled ? 'disconnected' : 'disabled' });

  await startTwitch(bus).catch((err) => {
    console.error('[twitch] failed to start:', err);
    bus.setStatus({ twitch: 'disconnected' });
  });
}

main().catch((err) => {
  console.error('fatal:', err);
  process.exit(1);
});
