import { Client, CommandInteraction, SlashCommandBuilder } from "discord.js";
import { Manager } from "moonlink.js";
import { checkPlayer, checkVC, placeholder } from "../utils/replies";
import { baseEmbed } from "../utils/embed";

export const data = new SlashCommandBuilder()
  .setName("skip")
  .setDescription("skip current track");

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

  const track = player.current;

  if (player.queue.size > 0) {
    await player.skip();
  } else {
    player.stop();
  }

  await placeholder(interaction);
  await interaction.editReply({
    content: "",
    embeds: [
      baseEmbed().setDescription(`**skipped [${track.title}](${track.url})**`),
    ],
  });
  return;
}
