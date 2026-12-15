// Lokal utveckling: samma server som i drift, med databasen i .dev.sqlite.
import { startServer } from "../server/node.js";
startServer({ port: Number(process.env.PORT) || 8787, host: "127.0.0.1", dbFile: process.env.DEV_DB || ".dev.sqlite" });
