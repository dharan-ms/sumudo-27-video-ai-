import { Hono } from "hono";
import { getStore } from "../db/studio.js";
import { requireAuth, type AppVariables } from "../middleware/auth.js";

export const walletRoutes = new Hono<{ Variables: AppVariables }>();

walletRoutes.use("*", requireAuth);

/** S1 read stub — balances stay 0 until S6 free credits / S9 purchases. */
walletRoutes.get("/wallet", async (c) => {
  const auth = c.get("auth");
  const wallet = await getStore().getWallet(auth.sub);
  return c.json(wallet);
});
