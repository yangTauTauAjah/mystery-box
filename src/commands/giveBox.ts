import { 
  SlashCommandBuilder, 
  ChatInputCommandInteraction, 
  PermissionFlagsBits,
  EmbedBuilder
} from 'discord.js';
import { InventoryManager } from '../utils/inventoryManager';

export const data = new SlashCommandBuilder()
  .setName('givebox')
  .setDescription('Give mystery boxes to a user (Teacher only)')
  .addUserOption(option =>
    option
      .setName('user')
      .setDescription('The user to give boxes to')
      .setRequired(true)
  )
  .addIntegerOption(option =>
    option
      .setName('amount')
      .setDescription('Number of boxes to give (default: 1)')
      .setMinValue(1)
      .setMaxValue(10)
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(
  interaction: ChatInputCommandInteraction,
  inventoryManager: InventoryManager,
  teacherRoleId?: string
) {
  try {
    // Check if user has teacher permissions
    if (teacherRoleId) {
      const member = interaction.member;
      if (!member || !('roles' in member)) {
        await interaction.reply({
          content: '❌ You do not have permission to use this command. Teacher role required.',
          ephemeral: true
        });
        return;
      }
      
      const roles = member.roles;
      if ('cache' in roles && !roles.cache.has(teacherRoleId)) {
        await interaction.reply({
          content: '❌ You do not have permission to use this command. Teacher role required.',
          ephemeral: true
        });
        return;
      }
    }

    const targetUser = interaction.options.getUser('user', true);
    const amount = interaction.options.getInteger('amount') || 1;

    // Don't allow giving boxes to bots
    if (targetUser.bot) {
      await interaction.reply({
        content: '❌ Cannot give mystery boxes to bots!',
        ephemeral: true
      });
      return;
    }

    // Give mystery boxes to the user
    await inventoryManager.addMysteryBoxes(targetUser.id, amount);

    // Create success embed
    const embed = new EmbedBuilder()
      .setColor(0x00AE86)
      .setTitle('🎁 Mystery Boxes Given!')
      .setDescription(`Successfully gave **${amount}** mystery box${amount > 1 ? 'es' : ''} to ${targetUser}`)
      .addFields([
        {
          name: '👤 Recipient',
          value: targetUser.toString(),
          inline: true
        },
        {
          name: '📦 Amount',
          value: amount.toString(),
          inline: true
        },
        {
          name: '🧑‍🏫 Given by',
          value: interaction.user.toString(),
          inline: true
        }
      ])
      .setTimestamp()
      .setThumbnail(targetUser.displayAvatarURL());

    await interaction.reply({ embeds: [embed] });

    // Log the action
    console.log(`[GIVE BOX] ${interaction.user.tag} gave ${amount} box(es) to ${targetUser.tag}`);

  } catch (error) {
    console.error('Error in givebox command:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    await interaction.reply({
      content: `❌ An error occurred while giving mystery boxes: ${errorMessage}`,
      ephemeral: true
    });
  }
}
