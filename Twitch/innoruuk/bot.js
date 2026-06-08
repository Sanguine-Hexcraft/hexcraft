require('dotenv').config();
const tmi = require('tmi.js');

const twitchOAuthToken = process.env.TWITCH_CLIENT_SECRET;
const twitchBotUsername = process.env.TWITCH_BOT_USERNAME;
const twitchChannelName = process.env.TWITCH_CHANNEL_NAME;

const client = new tmi.Client({
  identity: {
    username: twitchBotUsername,
    password: `oauth:${twitchOAuthToken}`,
  },
  channels: [twitchChannelName],
});

let dots = 0;
const spinner = setInterval(() => {
  dots = (dots % 3) + 1;
  process.stdout.write(`\rConnecting${'.'.repeat(dots)}   `);
}, 400);

client.connect().catch(console.error);

client.on('connected', (addr, port) => {
  clearInterval(spinner);
  process.stdout.write(`\rBot connected to ${twitchChannelName} at ${addr}:${port}\n`);
});

// Listen for chat messages
client.on('message', (channel, tags, message, self) => {
  if (self) return; // Ignore messages from the bot itself

  // Check if the message is the "!rand" or "!random" etc command
  const msg = message.toLowerCase();
  const command = msg.split(' ')[0];
  if (['!ran', '!rand', '!rando', '!random'].includes(command)) {
    // Extract the number from the command if provided
    const args = msg.split(' ');
    const maxValue = parseInt(args[1], 10);

    // Generate a random number between 0 and the specified max value or default to 100
    const randomNumber = maxValue
      ? Math.floor(Math.random() * (maxValue + 1))
      : Math.floor(Math.random() * 101);

    // Construct the response message
    const response = `^^A Magic Die is rolled by @${tags.username}. It could have been any number from 0 to ${maxValue || 100}, but this time it turned up a ${randomNumber}.`;

    // Send the response message back to the chat
    client.say(channel, response).catch(console.error);
  }
});

// TODO: re-enable when ready to post Discord link in chat
// Posts a discord link every 120 minutes
// client.on('connected', () => {
//   // Function to post Discord channel link every 120 minutes
//   function postDiscordLink() {
//     const discordLink = 'https://discord.gg/utmzvDFEjg'; // Discord channel link

//     client
//       .say(
//         'sanguine_______',
//         `🤖 If you'd like to join our discord 🪦: ${discordLink} 🤖`
//       )
//       .catch((error) => console.error('Error posting Discord link:', error));
//   }

//   // Call the function initially
//   postDiscordLink();

//   // Schedule the function to run every 120 minutes (120 minutes = 45 * 60 * 1000 milliseconds)
//   setInterval(postDiscordLink, 120 * 60 * 1000);
// });
