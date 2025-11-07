import { Client, CommandInteraction, SlashCommandBuilder } from "discord.js";
import { Manager } from "moonlink.js";
import { checkPlayer, checkVC, placeholder } from "../utils/replies";
import { baseEmbed } from "../utils/embed";

export const data = new SlashCommandBuilder()
  .setName("queue")
  .setDescription("display queue");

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

  const tracks = player.queue.tracks;

  if (tracks.length === 0) {
    await placeholder(interaction);
    await interaction.editReply({
      content: "",
      embeds: [baseEmbed().setTitle(`queue is empty`)],
    });
    return;
  }

  const hasExtra = tracks.length > 10;

  await placeholder(interaction);
  await interaction.editReply({
    content: "",
    embeds: [
      baseEmbed()
        .setTitle(`queue has **${player.queue.size}** tracks`)
        .setDescription(
          `${tracks
            .slice(0, 10)
            .map((e, i) => {
              return `${i}. [${e.title}](${e.url})`;
            })
            .join("\n")}${hasExtra ? "\n..." : ""}`,
        ),
    ],
  });
  return;
}
