import { 
  SlashCommandBuilder, 
  ChatInputCommandInteraction,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';
import { InventoryManager } from '../utils/inventoryManager';

export const data = new SlashCommandBuilder()
  .setName('inventory')
  .setDescription('View your current inventory (points, baht, items)')
  .addUserOption(option =>
    option
      .setName('user')
      .setDescription('View another user\'s inventory (optional)')
      .setRequired(false)
  );

export async function execute(
  interaction: ChatInputCommandInteraction,
  inventoryManager: InventoryManager
) {
  try {
    const targetUser = interaction.options.getUser('user') || interaction.user;
    const isOwnInventory = targetUser.id === interaction.user.id;

    // Get user's inventory
    const inventory = await inventoryManager.getInventory(targetUser.id);

    // Create inventory embed
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`🎒 ${isOwnInventory ? 'Your' : `${targetUser.username}'s`} Inventory`)
      .setThumbnail(targetUser.displayAvatarURL())
      .setTimestamp();

    // Basic inventory info
    embed.addFields([
      {
        name: '🎁 Mystery Boxes',
        value: inventory.mysteryBoxes.toString(),
        inline: true
      },
      {
        name: '⭐ Points',
        value: inventory.points.toString(),
        inline: true
      },
      {
        name: '💰 Baht',
        value: inventory.baht.toString(),
        inline: true
      }
    ]);

    // Items section
    if (inventory.items.length > 0) {
      const itemCounts = countItems(inventory.items);
      const itemsList = Object.entries(itemCounts)
        .map(([item, count]) => `• ${item} x${count}`)
        .slice(0, 10) // Limit to prevent embed size issues
        .join('\n');
      
      embed.addFields([
        {
          name: `🎒 Items (${inventory.items.length} total)`,
          value: itemsList || 'None',
          inline: false
        }
      ]);

      if (inventory.items.length > 10) {
        embed.setFooter({ text: `... and ${inventory.items.length - 10} more items` });
      }
    } else {
      embed.addFields([
        {
          name: '🎒 Items',
          value: 'None',
          inline: false
        }
      ]);
    }

    // Recent rewards section (for own inventory)
    if (isOwnInventory && inventory.rewardHistory.length > 0) {
      const recentRewards = inventory.rewardHistory
        .slice(-5) // Get last 5 rewards
        .reverse()
        .map(reward => inventoryManager.formatRewardDisplay(reward))
        .join('\n');

      embed.addFields([
        {
          name: '🕒 Recent Rewards',
          value: recentRewards,
          inline: false
        }
      ]);

      embed.setFooter({ 
        text: `Total rewards earned: ${inventory.rewardHistory.length}` 
      });
    }

    // Action buttons (only for own inventory)
    let components: any[] = [];
    if (isOwnInventory) {
      const actionRow = new ActionRowBuilder<ButtonBuilder>()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('open_box_from_inventory')
            .setLabel('Open Mystery Box')
            .setStyle(ButtonStyle.Primary)
            .setEmoji('📦')
            .setDisabled(inventory.mysteryBoxes === 0),
          new ButtonBuilder()
            .setCustomId('refresh_inventory')
            .setLabel('Refresh')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔄')
        );

      components = [actionRow];
    }

    await interaction.reply({ 
      embeds: [embed], 
      components,
      ephemeral: !isOwnInventory // Show others' inventories as ephemeral
    });

    // Log the action
    console.log(`[INVENTORY] ${interaction.user.tag} viewed ${isOwnInventory ? 'their' : targetUser.tag + "'s"} inventory`);

  } catch (error) {
    console.error('Error in inventory command:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    await interaction.reply({
      content: `❌ An error occurred while retrieving inventory: ${errorMessage}`,
      ephemeral: true
    });
  }
}

// Handle button interactions
export async function handleButtonInteraction(
  interaction: any,
  inventoryManager: InventoryManager
) {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'refresh_inventory') {
    // Re-execute the inventory command
    await execute(interaction, inventoryManager);
  } else if (interaction.customId === 'open_box_from_inventory') {
    // Redirect to openbox command
    const { execute: openBoxExecute } = await import('./openBox.js');
    // You'll need to pass the rewardGenerator here - this will be handled in the main bot file
    await interaction.reply({
      content: '📦 Use `/openbox` command to open a mystery box!',
      ephemeral: true
    });
  }
}

// Helper function to count items
function countItems(items: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) {
    counts[item] = (counts[item] || 0) + 1;
  }
  return counts;
}

// Additional command for teachers to view leaderboards
export const leaderboardData = new SlashCommandBuilder()
  .setName('leaderboard')
  .setDescription('View the points/baht leaderboard')
  .addStringOption(option =>
    option
      .setName('type')
      .setDescription('Leaderboard type')
      .setRequired(false)
      .addChoices(
        { name: 'Points', value: 'points' },
        { name: 'Baht', value: 'baht' },
        { name: 'Items', value: 'items' }
      )
  );

export async function executeLeaderboard(
  interaction: ChatInputCommandInteraction,
  inventoryManager: InventoryManager
) {
  try {
    const leaderboardType = interaction.options.getString('type') || 'points';
    
    // This would require getting all user inventories
    // For now, we'll show a placeholder
    const embed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle(`🏆 ${leaderboardType.charAt(0).toUpperCase() + leaderboardType.slice(1)} Leaderboard`)
      .setDescription('Leaderboard feature coming soon!')
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

  } catch (error) {
    console.error('Error in leaderboard command:', error);
    
    await interaction.reply({
      content: '❌ An error occurred while retrieving the leaderboard.',
      ephemeral: true
    });
  }
}
