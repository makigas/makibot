import { REST } from "@discordjs/rest";
import { RESTGetAPIApplicationGuildCommandsResult, Routes } from "discord-api-types/v9";
import path from "path";
import type {
  CommandInteractionHandler,
  MessageContextMenuInteractionHandler,
  UserContextMenuInteractionHandler,
} from "./interaction";
import { requireAllModules } from "./utils/loader";

type DeployableHandler =
  | CommandInteractionHandler
  | UserContextMenuInteractionHandler
  | MessageContextMenuInteractionHandler;

export class CommandDeployment {
  private readonly rest: REST;

  constructor(token: string) {
    this.rest = new REST({ version: "9" }).setToken(token);
  }

  async deploy(application: string, guild?: string): Promise<void> {
    const payload = ["commands", "usermenus", "messagemenus"].flatMap((directory) =>
      requireAllModules(path.join(__dirname, "../interactions", directory))
        .filter((handler): handler is new () => DeployableHandler => typeof handler === "function")
        .map((Handler) => new Handler().build().toJSON()),
    );
    const route = guild
      ? Routes.applicationGuildCommands(application, guild)
      : Routes.applicationCommands(application);
    await this.rest.put(route, { body: payload });
  }

  async cleanLocal(application: string, guild: string): Promise<void> {
    const commands = (await this.rest.get(
      Routes.applicationGuildCommands(application, guild),
    )) as RESTGetAPIApplicationGuildCommandsResult;
    for (const command of commands) {
      console.log(`Deleting local command ${command.name}`);
      await this.rest.delete(Routes.applicationGuildCommand(application, guild, command.id));
    }
  }
}
