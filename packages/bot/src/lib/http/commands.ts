import { timingSafeEqual } from "node:crypto";
import express from "express";
import type { CommandDeployment } from "../command-deployment";

type CommandService = Pick<CommandDeployment, "deploy" | "cleanLocal">;

function isDiscordId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9]{1,20}$/.test(value);
}

export default function commandRoutes(
  service: CommandService,
  operatorToken: string | undefined,
): express.Router {
  const router = express.Router();
  const expected = Buffer.from(operatorToken ? `Bearer ${operatorToken}` : "");

  router.use((req, res, next) => {
    if (!operatorToken) {
      res.status(503).json({ error: "Command administration is disabled" });
      return;
    }
    const supplied = Buffer.from(req.get("authorization") ?? "");
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      res.status(401).json({ error: "Operator authorization is required" });
      return;
    }
    next();
  });

  async function run(req: express.Request, res: express.Response, cleanup: boolean): Promise<void> {
    const { application, guild } = req.body ?? {};
    if (!isDiscordId(application) || (guild !== undefined && !isDiscordId(guild))) {
      res.status(400).json({ error: "Expected Discord IDs as strings" });
      return;
    }
    if (cleanup && guild === undefined) {
      res.status(400).json({ error: "A guild ID is required for cleanup" });
      return;
    }

    try {
      if (cleanup) {
        await service.cleanLocal(application, guild);
      } else {
        await service.deploy(application, guild);
      }
      res.sendStatus(204);
    } catch {
      res.status(502).json({ error: "Discord command operation failed" });
    }
  }

  router.post("/deploy", (req, res) => run(req, res, false));
  router.post("/clean-local", (req, res) => run(req, res, true));
  return router;
}
