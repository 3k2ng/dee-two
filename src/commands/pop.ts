import { Client, CommandInteraction, SlashCommandBuilder } from "discord.js";
import { Manager } from "moonlink.js";
import { checkPlayer, checkVC, placeholder } from "../utils/replies";
import { baseEmbed } from "../utils/embed";

export const data = new SlashCommandBuilder()
  .setName("pop")
  .setDescription("pop the track from the queue");

export async function execute(
  interaction: CommandInteraction,
  client: Client,
  manager: Manager,
) {
  const player = await checkPlayer(interaction, manager);
  if (!player) {
    return;
  }

  const vc = await checkVC(interaction, player);
  if (!vc) {
    return;
  }

  if (player.queue.isEmpty) {
    await placeholder(interaction, true);
    await interaction.editReply({
      content: "",
      embeds: [baseEmbed().setTitle("queue is empty")],
    });
    return;
  }

  const track = await player.queue.pop();

  await placeholder(interaction);
  await interaction.editReply({
    content: "",
    embeds: [
      baseEmbed().setDescription(`**popped [${track.title}](${track.url})**`),
    ],
  });
  return;
}
