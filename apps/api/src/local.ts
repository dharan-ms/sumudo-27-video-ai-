import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { resetEnvCache, getEnv } from "./env.js";
import { resetStore, setStore, createMemoryStore } from "./db/studio.js";

process.env.AUTH_TEST_MODE ??= "true";
process.env.STUDIO_TABLE_NAME ??= "sumudo27-studio-local";
resetEnvCache();
resetStore();
setStore(createMemoryStore());
getEnv();

const app = createApp();
const port = Number(process.env.PORT ?? 8787);

console.log(`Sumudo27 API (local, AUTH_TEST_MODE) on http://localhost:${port}`);
serve({ fetch: app.fetch, port });
