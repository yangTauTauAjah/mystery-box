import { 
  SlashCommandBuilder, 
  ChatInputCommandInteraction,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';
import { InventoryManager } from '../utils/inventoryManager';
import { RewardGenerator } from '../utils/rewardGenerator';

export const data = new SlashCommandBuilder()
  .setName('openbox')
  .setDescription('Open a mystery box and receive a random reward!');

export async function execute(
  interaction: ChatInputCommandInteraction,
  inventoryManager: InventoryManager,
  rewardGenerator: RewardGenerator
) {
  try {
    const userId = interaction.user.id;

    // Check if user has mystery boxes
    const hasMysteryBox = await inventoryManager.hasMysteryBox(userId);
    
    if (!hasMysteryBox) {
      const embed = new EmbedBuilder()
        .setColor(0xFF6B6B)
        .setTitle('📦 No Mystery Boxes!')
        .setDescription('You don\'t have any mystery boxes to open.\n\nAsk your teacher for some boxes or scan a QR code!')
        .setThumbnail(interaction.user.displayAvatarURL());

      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    // Show opening animation first
    const openingEmbed = new EmbedBuilder()
      .setColor(0xFFD93D)
      .setTitle('🎁 Opening Mystery Box...')
      .setDescription('✨ *The box glows with mysterious energy...* ✨')
      .setThumbnail('https://cdn.discordapp.com/emojis/123456789012345678.gif'); // You can replace with actual loading gif

    await interaction.reply({ embeds: [openingEmbed] });

    // Simulate opening delay
    setTimeout(async () => {
      try {
        // Remove one mystery box from user's inventory
        const success = await inventoryManager.removeMysteryBox(userId);
        
        if (!success) {
          const errorEmbed = new EmbedBuilder()
            .setColor(0xFF6B6B)
            .setTitle('❌ Error')
            .setDescription('Failed to open mystery box. Please try again.');

          await interaction.editReply({ embeds: [errorEmbed] });
          return;
        }

        // Generate reward
        const reward = rewardGenerator.generateReward();
        
        // Add reward to user's inventory
        const updatedInventory = await inventoryManager.addReward(userId, reward);

        // Create reward embed
        const rewardEmbed = new EmbedBuilder()
          .setColor(0x57F287)
          .setTitle('🎉 Mystery Box Opened!')
          .setDescription(`Congratulations ${interaction.user}! You received:\n\n${inventoryManager.formatRewardDisplay(reward)}`)
          .addFields([
            {
              name: '📊 Your Inventory',
              value: `🎁 Boxes: ${updatedInventory.mysteryBoxes}\n⭐ Points: ${updatedInventory.points}\n💰 Baht: ${updatedInventory.baht}\n🎒 Items: ${updatedInventory.items.length}`,
              inline: false
            }
          ])
          .setThumbnail(interaction.user.displayAvatarURL())
          .setTimestamp()
          .setFooter({ text: `Total rewards earned: ${updatedInventory.rewardHistory.length}` });

        // Add buttons for actions
        const actionRow = new ActionRowBuilder<ButtonBuilder>()
          .addComponents(
            new ButtonBuilder()
              .setCustomId('view_inventory')
              .setLabel('View Full Inventory')
              .setStyle(ButtonStyle.Primary)
              .setEmoji('🎒'),
            new ButtonBuilder()
              .setCustomId('open_another')
              .setLabel('Open Another Box')
              .setStyle(ButtonStyle.Secondary)
              .setEmoji('📦')
              .setDisabled(updatedInventory.mysteryBoxes === 0)
          );

        await interaction.editReply({ 
          embeds: [rewardEmbed], 
          components: [actionRow] 
        });

        // Log the reward
        console.log(`[OPEN BOX] ${interaction.user.tag} opened a box and got:`, reward);

      } catch (error) {
        console.error('Error during box opening:', error);
        
        const errorEmbed = new EmbedBuilder()
          .setColor(0xFF6B6B)
          .setTitle('❌ Error')
          .setDescription('An error occurred while opening the mystery box. Please try again.');

        await interaction.editReply({ embeds: [errorEmbed] });
      }
    }, 2000); // 2 second delay for suspense

  } catch (error) {
    console.error('Error in openbox command:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    await interaction.reply({
      content: `❌ An error occurred while opening the mystery box: ${errorMessage}`,
      ephemeral: true
    });
  }
}

// Handle button interactions
export async function handleButtonInteraction(
  interaction: any,
  inventoryManager: InventoryManager,
  rewardGenerator: RewardGenerator
) {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'view_inventory') {
    const inventory = await inventoryManager.getInventory(interaction.user.id);
    const inventoryDisplay = inventoryManager.formatInventoryDisplay(inventory);

    const inventoryEmbed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('🎒 Your Inventory')
      .setDescription(inventoryDisplay)
      .setThumbnail(interaction.user.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [inventoryEmbed], ephemeral: true });
  } else if (interaction.customId === 'open_another') {
    // Reuse the openbox logic
    await execute(interaction, inventoryManager, rewardGenerator);
  }
}
