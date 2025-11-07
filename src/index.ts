import { Client, GatewayIntentBits, TextChannel } from "discord.js";
import { INode, IEvents, Manager, Player, Track } from "moonlink.js";
import { config } from "./config";
import { commands } from "./commands";
import { deployCommands } from "./deploy-commands";
import { baseEmbed } from "./utils/embed";
import { timeFromMs } from "./utils/replies";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, // Needed for guild-related events
    GatewayIntentBits.GuildVoiceStates, // Required for voice functionality
    GatewayIntentBits.GuildMessages, // Needed to receive messages
    GatewayIntentBits.MessageContent, // Required to read message content
  ],
});

const manager = new Manager({
  nodes: [
    {
      host: config.LAVALINK_HOST, // The hostname of your Lavalink server
      port: parseInt(config.LAVALINK_PORT), // The port your Lavalink server is running on
      password: config.LAVALINK_PASSWORD, // The password for your Lavalink server
      secure: config.LAVALINK_SECURE == "true", // Whether to use SSL/TLS for the connection
    },
  ],
  options: {},
  sendPayload: (guildId: string, payload: string) => {
    const guild = client.guilds.cache.get(guildId);
    if (guild) guild.shard.send(JSON.parse(payload));
  },
});

manager.on("trackStart", (player, track) => {
  const channel = client.channels.cache.get(
    player.textChannelId,
  ) as TextChannel;
  if (channel) {
    const embed = baseEmbed()
      .setTitle("now playing")
      .setDescription(`**[${track.title}](${track.url})**`)
      .setFields(
        {
          name: "author",
          value: track.author,
          inline: true,
        },
        {
          name: "duration",
          value: `${timeFromMs(track.duration)}`,
          inline: true,
        },
      );
    const thumbnailUrl = track.getThumbnailUrl();
    if (thumbnailUrl) {
      embed.setThumbnail(thumbnailUrl);
    }
    channel.send({
      embeds: [embed],
    });
  }
});

manager.on("queueEnd", (player) => {
  const channel = client.channels.cache.get(
    player.textChannelId,
  ) as TextChannel;
  if (channel) {
    channel.send({
      embeds: [
        baseEmbed()
          .setTitle("queue ended")
          .setFooter({ text: "disconnecting in 30s" }),
      ],
    });
  }

  setTimeout(() => {
    if (!player.playing && player.queue.size === 0) {
      player.destroy();
      if (channel) {
        channel.send({ embeds: [baseEmbed().setTitle("disconnected")] });
      }
    }
  }, 30 * 1000);
});

client.once("clientReady", () => {
  console.log("discord bot is ready");
  if (client.user && client.user.id) {
    manager.init(client.user.id);
    console.log("moonlink manager initialized");
  }
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isCommand()) {
    return;
  }
  const { commandName } = interaction;
  if (commands[commandName as keyof typeof commands]) {
    commands[commandName as keyof typeof commands].execute(
      interaction,
      client,
      manager,
    );
  }
});

(async () => {
  await deployCommands();
})();

client.on("raw", (packet) => {
  manager.packetUpdate(packet);
});

client.login(config.DISCORD_TOKEN);

// anti-crash
process.on("unhandledRejection", (reason, promise) => {});
process.on("uncaughtException", (err) => {});
process.on("uncaughtExceptionMonitor", (err, origin) => {});
