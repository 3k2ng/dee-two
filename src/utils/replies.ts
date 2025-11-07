import { Client, CommandInteraction, MessageFlags } from "discord.js";
import { Manager, Player } from "moonlink.js";
import { baseEmbed } from "./embed";

export async function placeholder(
  interaction: CommandInteraction,
  ephemeral: boolean = false,
) {
  const content = ":)";
  if (ephemeral) {
    return interaction.reply({ content, flags: MessageFlags.Ephemeral });
  }
  return interaction.reply({ content });
}

export async function checkPlayer(
  interaction: CommandInteraction,
  manager: Manager,
) {
  const player = manager.players.get(interaction.guildId!);
  if (!player || !player.current) {
    await placeholder(interaction, true);
    await interaction.editReply({
      content: "",
      embeds: [baseEmbed().setTitle("there is nothing playing")],
    });
    return;
  }
  return player;
}

export async function checkVC(
  interaction: CommandInteraction,
  player?: Player,
) {
  const member = interaction.member;
  if (!member || !("voice" in member) || !member.voice.channel) {
    await placeholder(interaction, true);
    await interaction.editReply({
      content: "",
      embeds: [baseEmbed().setTitle("u need to be in vc")],
    });
    return;
  }
  const vc = member.voice.channel;

  if (player && vc.id !== player.voiceChannelId) {
    await placeholder(interaction, true);
    await interaction.editReply({
      content: "",
      embeds: [baseEmbed().setTitle("ur not in the same vc as the player")],
    });
    return;
  }
  return vc;
}

export function timeFromMs(ms: number) {
  const sec = Math.floor(ms / 1000) % 60;
  const min = Math.floor(ms / 60000) % 60;
  const hr = Math.floor(ms / 3600000);
  return `${hr > 0 ? `${hr}h ` : ""}${min > 0 ? `${min}m ` : ""}${sec > 0 ? `${sec}s` : ""}`;
}
