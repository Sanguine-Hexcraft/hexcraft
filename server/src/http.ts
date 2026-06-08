import { createServer, type Server } from 'node:http';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import { WebSocketServer } from 'ws';
import type { TriggerName, TriggerRequest } from '@hexcraft/shared';
import type { EventBus } from './bus.js';
import { commands, runTrigger } from './commands/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** Built web app, served in production (`npm run build` + `npm start`). */
const webDist = path.resolve(__dirname, '../../web/dist');

/**
 * Build the HTTP + WebSocket server.
 *
 * - REST under /api for status, command listing and manual triggers.
 * - WebSocket at /ws is how overlays + dashboard receive live events.
 * - In production the built web app is served from the same origin.
 */
export function createHttpServer(bus: EventBus): Server {
  const app = express();
  app.use(express.json());

  app.get('/api/status', (_req, res) => {
    res.json(bus.getStatus());
  });

  app.get('/api/events', (_req, res) => {
    res.json(bus.getHistory());
  });

  app.get('/api/commands', (_req, res) => {
    res.json(
      commands.map((c) => ({
        name: c.name,
        aliases: c.aliases,
        description: c.description,
      })),
    );
  });

  // Fire a command manually from the dashboard. Broadcasts the same overlay
  // event a chat invocation would, so the on-stream effect is identical.
  app.post('/api/trigger/:name', (req, res) => {
    const name = req.params.name as TriggerName;
    const body = req.body as TriggerRequest;
    const args = body.max != null ? [String(body.max)] : [];
    const result = runTrigger(name, args, body.user ?? 'you', 'manual');

    if (!result) {
      res.status(404).json({ error: `unknown trigger: ${name}` });
      return;
    }
    if (result.event) bus.emit(result.event);
    res.json(result.event ?? {});
  });

  // Serve the built web app if present (production). In dev, Vite serves it.
  if (fs.existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get('*', (_req, res) => res.sendFile(path.join(webDist, 'index.html')));
  }

  const server = createServer(app);

  const wss = new WebSocketServer({ server, path: '/ws' });
  wss.on('connection', (ws) => {
    bus.addClient(ws);
    ws.on('close', () => bus.removeClient(ws));
    ws.on('error', () => bus.removeClient(ws));
  });

  return server;
}
