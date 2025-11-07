import { REST, Routes } from "discord.js";
import { config } from "./config";
import { commands } from "./commands";

const rest = new REST({ version: "10" }).setToken(config.DISCORD_TOKEN);

export async function deployCommands() {
  const commandsData = Object.values(commands).map((command) => command.data);
  try {
    console.log(`deployed ${commandsData.length} commands`);

    const result = await rest.put(
      Routes.applicationCommands(config.DISCORD_CLIENT_ID),
      {
        body: commandsData,
      },
    );

    console.log(`${commandsData.length} commands loaded`);
  } catch (error) {
    console.error(error);
  }
}
