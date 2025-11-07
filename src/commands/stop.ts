import { Client, CommandInteraction, SlashCommandBuilder } from "discord.js";
import { Manager } from "moonlink.js";
import { checkPlayer, checkVC, placeholder } from "../utils/replies";
import { baseEmbed } from "../utils/embed";

export const data = new SlashCommandBuilder()
  .setName("stop")
  .setDescription("stop and clear current queue");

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

  player.stop();
  await player.queue.clear();

  await placeholder(interaction);
  await interaction.editReply({
    content: "",
    embeds: [baseEmbed().setTitle("stopped")],
  });
  return;
}
