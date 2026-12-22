#!/usr/bin/env node

import "../instrument";

import * as Sentry from "@sentry/node";
import Makibot from "../Makibot";
import { CommandDeployment } from "../lib/command-deployment";
import serverFactory from "../lib/http/server";
import logger from "../lib/logger";
import { getDatabase, getKarmaDatabase } from "../settings";
import { newModRepository } from "../lib/modlog";
import { openKarmaDatabase } from "../lib/karma/database";
import { SqliteSettingProvider, migrateSettingsSchema } from "../lib/provider";

logger.info(".88b  d88.  .d8b.  db   dD d888888b d8888b.  .d88b.  d888888b ");
logger.info("88'YbdP`88 d8' `8b 88 ,8P'   `88'   88  `8D .8P  Y8. `~~88~~' ");
logger.info("88  88  88 88ooo88 88,8P      88    88oooY' 88    88    88    ");
logger.info("88  88  88 88~~~88 88`8b      88    88~~~b. 88    88    88    ");
logger.info("88  88  88 88   88 88 `88.   .88.   88   8D `8b  d8'    88    ");
logger.info("YP  YP  YP YP   YP YP   YD Y888888P Y8888P'  `Y88P'     YP    ");
logger.info("");

const botToken = process.env.BOT_TOKEN;
if (!botToken) {
  logger.error("Missing BOT_TOKEN environment variable. Please setup!");
  process.exit(1);
}

Sentry.logger.info("Makibot is starting");
Sentry.metrics.count("makibot.lifecycle.start", 1);

async function makibotFactory(): Promise<Makibot> {
  const startedAt = performance.now();

  logger.debug("loading main database...");
  const database = await getDatabase();

  logger.debug("preparing moderation repository...");
  const modrepo = await newModRepository(database);

  logger.debug("preparing setting provider...");
  const provider = new SqliteSettingProvider(database);
  await provider.init();

  logger.debug("running migrations...");
  await migrateSettingsSchema(database);

  logger.debug("loading karma database...");
  const karmaDatabase = await getKarmaDatabase();

  logger.debug("initialising karma database...");
  const karma = await openKarmaDatabase(karmaDatabase);

  Sentry.metrics.distribution("makibot.initialization.duration", performance.now() - startedAt, {
    unit: "millisecond",
  });

  return new Makibot(modrepo, provider, karma);
}

makibotFactory().then(async (makibot) => {
  await makibot.connect();
  Sentry.logger.info("Makibot connected to Discord");
  Sentry.metrics.count("makibot.lifecycle.connected", 1);

  const server = serverFactory(
    makibot,
    new CommandDeployment(botToken),
    process.env.MAKIBOT_OPERATOR_TOKEN,
  );
  const service = server.listen(8080, "0.0.0.0");

  function kill(): void {
    makibot.shutdown(0);
    service.close();
  }

  ["SIGTERM", "SIGINT"].forEach((sig) => process.on(sig, kill));
});
