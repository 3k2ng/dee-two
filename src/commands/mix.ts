import {
  ChatInputCommandInteraction,
  Client,
  CommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Manager } from "moonlink.js";
import { checkVC, placeholder, timeFromMs } from "../utils/replies";
import { baseEmbed } from "../utils/embed";

export const data = new SlashCommandBuilder()
  .setName("mix")
  .setDescription("generate a mix playlist from a track")
  .addStringOption((option) =>
    option
      .setName("query")
      .setDescription("search query or url")
      .setRequired(true),
  );

export async function execute(
  interaction: CommandInteraction,
  client: Client,
  manager: Manager,
) {
  const member = interaction.member;
  let player = manager.players.get(interaction.guildId!);

  const voiceChannel = await checkVC(interaction, player);
  if (!voiceChannel) {
    return;
  }

  const permissions = voiceChannel.permissionsFor(client.user!);
  if (
    !permissions ||
    !permissions.has(PermissionFlagsBits.ViewChannel) ||
    !permissions.has(PermissionFlagsBits.Connect) ||
    !permissions.has(PermissionFlagsBits.Speak)
  ) {
    await placeholder(interaction, true);
    await interaction.editReply({
      content: "",
      embeds: [
        baseEmbed().setTitle(
          "missing `View Channel`, `Connect`, or `Speak` permissions for the vc",
        ),
      ],
    });
    return;
  }

  const musicNode = manager.nodes.cache.values().next().value;
  if (!musicNode || musicNode.state !== "READY" || !musicNode.sessionId) {
    await placeholder(interaction, true);
    await interaction.editReply({
      content: "",
      embeds: [baseEmbed().setTitle("music player is not ready")],
    });
    return;
  }

  await placeholder(interaction);

  const query = (interaction as ChatInputCommandInteraction).options.get(
    "query",
  )!;

  if (!player) {
    player = manager.players.create({
      guildId: interaction.guildId!, // The ID of the server (guild).
      voiceChannelId: voiceChannel.id, // The ID of the voice channel to connect to.
      textChannelId: interaction.channel!.id, // The ID of the channel where commands are sent.
      autoPlay: false, // Enables autoplay of the next song.
    })!;
  }

  if (!player.connected) player.connect({ setDeaf: true, setMute: false });

  const source = await (async () => {
    const searchResult = await manager.search({
      query: query.value as string,
    });

    if (!searchResult.tracks.length) {
      return;
    }

    switch (searchResult.loadType) {
      case "playlist":
      case "search":
      case "track":
        const track = searchResult.tracks[0];
        return track.identifier;

      case "empty":
        return;

      case "error":
        return;
    }
  })();

  if (source) {
    const searchResult = await manager.search({
      query: `https://www.youtube.com/watch?v=${source}&list=RD${source}`,
    });

    if (!searchResult.tracks.length) {
      await interaction.editReply({
        content: "",
        embeds: [baseEmbed().setTitle("no results found")],
      });
      return;
    }

    switch (searchResult.loadType) {
      case "playlist":
        await player.queue.add(searchResult.tracks);

        await interaction.editReply({
          content: "",
          embeds: [
            baseEmbed()
              .setTitle("added playlist")
              .setDescription(`**${searchResult.playlistInfo.name}**`)
              .setFields({
                name: "tracks",
                value: `${searchResult.tracks.length}`,
                inline: false,
              }),
          ],
        });

        if (!player.playing) {
          await player.play();
        }
        break;

      case "search":
      case "track":
        let track = searchResult.tracks[0];
        await player.queue.add(track);

        await interaction.editReply({
          content: "",
          embeds: [
            baseEmbed()
              .setTitle("added track")
              .setDescription(`**[${track.title}](${track.url})**`)
              .setFields({
                name: "duration",
                value: `${timeFromMs(track.duration)}`,
                inline: false,
              }),
          ],
        });

        if (!player.playing) {
          await player.play();
        }
        break;

      case "empty":
        await interaction.editReply({
          content: "",
          embeds: [baseEmbed().setTitle("no matched found")],
        });
        break;

      case "error":
        await interaction.editReply({
          content: "",
          embeds: [
            baseEmbed().setTitle(
              `an error occurred while loading the track: ${searchResult.error || "Unknown error"}`,
            ),
          ],
        });
        break;
    }
  } else {
    await interaction.editReply({
      content: "",
      embeds: [baseEmbed().setTitle("cannot find source")],
    });
  }
  return;
}
