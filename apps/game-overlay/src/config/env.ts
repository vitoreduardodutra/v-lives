import { APP_NAME, parseEnv } from "@vlives/shared";
import { z } from "zod";

const overlayEnvSchema = z.object({
  VITE_API_URL: z.string().url().default("http://localhost:3001"),
  VITE_WS_URL: z.string().url().default("http://localhost:3001"),
});

export function getOverlayEnv() {
  return parseEnv(overlayEnvSchema, {
    VITE_API_URL: import.meta.env.VITE_API_URL,
    VITE_WS_URL: import.meta.env.VITE_WS_URL,
  });
}

export { APP_NAME };
