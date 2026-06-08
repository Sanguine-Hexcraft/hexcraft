const tmi = require('tmi.js');
require('dotenv').config();

// Log in Credentials for Twitch
const login = {
  identity: {
    username: 'CorpsePile',
    password: 'process.env.TWITCH_CLIENT_SECRET',
  },
  channels: ['sanguine_______'],
};

const client = new tmi.client(login);

// Connect to Twitch chat
client.connect();

// Error handling
client.on('message', (channel, tags, message, self) => {
  if (self) return; // Ignore messages from the bot itself
  // Your message processing logic here
});

client.on('connected', () => {
  console.log('Connected to Twitch chat');
});

client.on('disconnected', (reason) => {
  console.log('Disconnected from Twitch chat:', reason);
});

client.on('chat', (channel, user, message, self) => {
  if (self) return; // Ignore messages from the bot itself
  console.log(`[${channel}] ${user.username}: ${message}`);
});

client.on('join', (channel, username, self) => {
  console.log(`[${channel}] ${username} joined the channel`);
});

client.on('part', (channel, username, self) => {
  console.log(`[${channel}] ${username} left the channel`);
});

client.on('error', (error) => {
  console.error('Twitch client error:', error);
});

// Posts a discord link every 120 minutes
client.on('connected', () => {
  function postDiscordLink() {
    const discordLink = 'https://discord.gg/utmzvDFEjg'; // Discord channel link
    client
      .say('thesanguines', `Join our Discord 🪦: ${discordLink}`)
      .catch((error) => console.error('Error posting Discord link:', error));
  }
  postDiscordLink();
  setInterval(postDiscordLink, 120 * 60 * 1000);
});
