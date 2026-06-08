require('dotenv').config();
const { Client, GatewayIntentBits, REST } = require('discord.js');
const { Routes } = require('discord-api-types/v9');
const { SlashCommandBuilder } = require('@discordjs/builders');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildEmojisAndStickers,
  ],
});

const commands = [
  new SlashCommandBuilder().setName('bacon').setDescription('🫳 🥓').toJSON(),
  new SlashCommandBuilder().setName('jerky').setDescription('🫳 🥓').toJSON(),
];

const rest = new REST({ version: '9' }).setToken(process.env.DISCORD_TOKEN);

client.once('ready', async () => {
  try {
    console.log(`Logged in as ${client.user.tag}`);

    // Register slash commands
    await rest.put(
      Routes.applicationGuildCommands(client.user.id, '1096948428866601111'),
      {
        body: commands,
      }
    );

    console.log('Slash commands registered!');
  } catch (error) {
    console.error('Failed to register slash commands:', error);
  }
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isCommand()) return;

  const { commandName } = interaction;

  if (commandName === 'bacon') {
    await interaction.reply(`I obey, ${interaction.user}! 🫳 🥓`);
  } else if (commandName === 'jerky') {
    await interaction.reply(`I obey, ${interaction.user}! 🫳 🥓`);
  }
});

client.login(process.env.DISCORD_TOKEN);
