import { 
  Client, 
  GatewayIntentBits, 
  Collection, 
  Events,
  REST,
  Routes,
  SlashCommandBuilder
} from 'discord.js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';

// Import utilities
import { JSONDatabaseManager } from './utils/databaseManager';
import { InventoryManager } from './utils/inventoryManager';
import { RewardGenerator } from './utils/rewardGenerator';
import { QRCodeGenerator } from './utils/qrCodeGenerator';

// Import commands
import * as giveBoxCommand from './commands/giveBox';
import * as openBoxCommand from './commands/openBox';
import * as inventoryCommand from './commands/inventory';
import * as qrCodeCommand from './commands/qrCode';

// Import config
import * as rewardsConfig from './config/rewards.json';

// Load environment variables
config();

// Validate required environment variables
const requiredEnvVars = ['DISCORD_TOKEN', 'CLIENT_ID'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

interface ExtendedClient extends Client {
  commands: Collection<string, any>;
  inventoryManager: InventoryManager;
  rewardGenerator: RewardGenerator;
  qrGenerator: QRCodeGenerator;
  teacherRoleId?: string;
}

// Create Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    // MessageContent not needed since we only use slash commands
  ],
}) as ExtendedClient;

// Initialize utilities
const databaseManager = new JSONDatabaseManager();
const inventoryManager = new InventoryManager(databaseManager);
const rewardGenerator = new RewardGenerator((rewardsConfig as any).rewards);
const qrGenerator = new QRCodeGenerator();

// Attach utilities to client
client.inventoryManager = inventoryManager;
client.rewardGenerator = rewardGenerator;
client.qrGenerator = qrGenerator;
client.teacherRoleId = process.env.TEACHER_ROLE_ID;

// Initialize commands collection
client.commands = new Collection();

// Define commands
const commands = [
  {
    data: giveBoxCommand.data,
    execute: giveBoxCommand.execute,
  },
  {
    data: openBoxCommand.data,
    execute: openBoxCommand.execute,
    handleButton: openBoxCommand.handleButtonInteraction,
  },
  {
    data: inventoryCommand.data,
    execute: inventoryCommand.execute,
    handleButton: inventoryCommand.handleButtonInteraction,
  },
  {
    data: inventoryCommand.leaderboardData,
    execute: inventoryCommand.executeLeaderboard,
  },
  {
    data: qrCodeCommand.data,
    execute: qrCodeCommand.execute,
  },
  {
    data: qrCodeCommand.redeemData,
    execute: qrCodeCommand.executeRedeem,
  },
  {
    data: qrCodeCommand.statusData,
    execute: qrCodeCommand.executeStatus,
  },
];

// Register commands
for (const command of commands) {
  client.commands.set(command.data.name, command);
}

// Bot ready event
client.once(Events.ClientReady, async (readyClient) => {
  console.log(`🤖 Mystery Box Bot is ready! Logged in as ${readyClient.user.tag}`);
  
  // Register slash commands
  try {
    console.log('📝 Registering slash commands...');
    
    const rest = new REST().setToken(process.env.DISCORD_TOKEN!);
    const commandData = commands.map(command => command.data.toJSON());
    
    if (process.env.GUILD_ID) {
      // Register for specific guild (faster for development)
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID!, process.env.GUILD_ID),
        { body: commandData }
      );
      console.log(`✅ Successfully registered ${commandData.length} commands for guild ${process.env.GUILD_ID}`);
    } else {
      // Register globally (slower but works for all guilds)
      await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID!),
        { body: commandData }
      );
      console.log(`✅ Successfully registered ${commandData.length} commands globally`);
    }
  } catch (error) {
    console.error('❌ Error registering commands:', error);
  }

  // Set bot status
  readyClient.user.setActivity('Mystery Boxes 📦', { type: 0 });
});

// Handle slash command interactions
client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      
      if (!command) {
        console.warn(`❌ No command matching ${interaction.commandName} was found.`);
        return;
      }

      // Execute the appropriate command
      switch (interaction.commandName) {
        case 'givebox':
          await command.execute(interaction, client.inventoryManager, client.teacherRoleId);
          break;
        
        case 'openbox':
          await command.execute(interaction, client.inventoryManager, client.rewardGenerator);
          break;
        
        case 'inventory':
          await command.execute(interaction, client.inventoryManager);
          break;
        
        case 'leaderboard':
          await command.execute(interaction, client.inventoryManager);
          break;
        
        case 'generateqr':
          await command.execute(interaction, client.qrGenerator, client.teacherRoleId);
          break;
        
        case 'redeemqr':
          await command.execute(interaction, client.qrGenerator, client.inventoryManager);
          break;
        
        case 'qrstatus':
          await command.execute(interaction, client.qrGenerator, client.teacherRoleId);
          break;
        
        default:
          await interaction.reply({
            content: '❌ This command is not yet implemented.',
            ephemeral: true,
          });
      }
    } else if (interaction.isButton()) {
      // Handle button interactions
      const commandName = interaction.message.interaction?.commandName;
      const command = client.commands.get(commandName || '');
      
      if (command && command.handleButton) {
        if (commandName === 'openbox') {
          await command.handleButton(interaction, client.inventoryManager, client.rewardGenerator);
        } else if (commandName === 'inventory') {
          await command.handleButton(interaction, client.inventoryManager);
        }
      }
    }
  } catch (error) {
    console.error('❌ Error handling interaction:', error);
    
    const errorMessage = 'There was an error while executing this command!';
    
    try {
      if ('replied' in interaction && 'deferred' in interaction) {
        if (interaction.replied || interaction.deferred) {
          if ('followUp' in interaction) {
            await interaction.followUp({ content: errorMessage, ephemeral: true });
          }
        } else {
          if ('reply' in interaction) {
            await interaction.reply({ content: errorMessage, ephemeral: true });
          }
        }
      }
    } catch (followUpError) {
      console.error('❌ Error sending error message:', followUpError);
    }
  }
});

// Handle errors
client.on(Events.Error, (error) => {
  console.error('❌ Discord client error:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('🛑 Received SIGINT. Graceful shutdown...');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('🛑 Received SIGTERM. Graceful shutdown...');
  client.destroy();
  process.exit(0);
});

// Login to Discord
client.login(process.env.DISCORD_TOKEN);

export default client;
