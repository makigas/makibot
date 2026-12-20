import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

import { Database, open as sqliteOpen } from "sqlite";
import sqlite3 from "sqlite3";
import { getConfigDirectory } from "./lib/utils";

async function resolveDatabasePath(filename: string): Promise<string> {
  const directory = resolve(getConfigDirectory(), "makibot");
  await mkdir(directory, { recursive: true });
  return resolve(directory, filename);
}

export async function getDatabase(): Promise<Database> {
  return sqliteOpen({
    filename: await resolveDatabasePath("settings.db"),
    driver: sqlite3.Database,
  });
}

export function getKarmaDatabase(): Promise<string> {
  return resolveDatabasePath("karma.db");
}
