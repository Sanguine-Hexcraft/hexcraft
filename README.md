# 🔮 Hexcraft Suite

Our own Streamer.bot-style control suite. One app that reacts to Twitch (and
later Discord) events and drives animated OBS overlays — commands, alerts, and
fun interactions, all in one place.

## What's here

```
hexcraft/
├─ shared/     Typed event contract shared by server + web
├─ server/     Node + TS hub: Twitch chat, command registry, WebSocket, HTTP
├─ web/        Vite + React app: control dashboard + OBS overlays
├─ Twitch/     Legacy standalone bots (kept for reference)
└─ Discord/    Legacy bacon-bot (kept for reference)
```

The legacy `Twitch/` and `Discord/` folders are the old one-off scripts. The new
suite supersedes them — the dice roll already lives in `server/src/commands/`.

## How it works

```
!random 20 in chat ─┐
                    ├─► command handler ─► EventBus ─► WebSocket ─► overlay animation
dashboard button   ─┘                              └─► reply in Twitch chat
```

A single command handler powers both chat and the dashboard's manual trigger, so
**you can build and test overlays with no Twitch connection** — click the button,
watch the dice land on the overlay.

## Run it

```bash
npm install
npm run dev
```

- **Dashboard (dev):** http://localhost:5173
- **Dice overlay (OBS browser source):** http://localhost:5173/overlays/dice

`npm run dev` runs the hub (`:4317`) and the Vite dev server (`:5173`) together;
Vite proxies API + WebSocket to the hub.

### Production (single port)

```bash
npm run build && npm start
```

Everything is then served from the hub on **http://localhost:4317** — point OBS at
`http://localhost:4317/overlays/dice`.

## Connecting Twitch

Copy `server/.env.example` to `server/.env` and fill in:

- `TWITCH_CLIENT_ID` — from https://dev.twitch.tv/console/apps
- `TWITCH_ACCESS_TOKEN` — a user token for the bot account with `chat:read` +
  `chat:edit` scopes (quick test token: https://twitchtokengenerator.com)
- `TWITCH_CHANNEL` — your channel name (no `#`)

Leave them blank and the hub still runs; Twitch just shows as `disabled` and the
dashboard triggers keep working.

## Adding a new command / overlay effect

1. Add the event variant to `OverlayEvent` in `shared/src/index.ts`.
2. Add a command handler in `server/src/commands/` and register it in
   `server/src/commands/index.ts`.
3. Add an overlay (or extend one) in `web/src/overlays/` that reacts to the event.

The `!random` roll (`server/src/commands/random.ts` +
`web/src/overlays/DiceOverlay.tsx`) is the worked example to copy.
