import { APP_NAME, parseEnv } from "@vlives/shared";
import { z } from "zod";

const webEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:3002"),
  NEXT_PUBLIC_OVERLAY_URL: z.string().url().default("http://localhost:5173"),
});

export function getWebPublicConfig() {
  return parseEnv(webEnvSchema, {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_OVERLAY_URL: process.env.NEXT_PUBLIC_OVERLAY_URL,
  });
}

export { APP_NAME };
