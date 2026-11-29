import { describe, expect, it } from "vitest";
import { createTikTokProvider, MockTikTokProvider } from "./index.js";

describe("@vlives/tiktok-integration", () => {
  it("creates providers via factory", () => {
    expect(createTikTokProvider("mock").providerType).toBe("mock");
    expect(createTikTokProvider("tiktok-live-connector").providerType).toBe(
      "tiktok-live-connector",
    );
    expect(createTikTokProvider("eulerstream").providerType).toBe("eulerstream");
  });

  it("connects and emits simulated events in MockTikTokProvider", async () => {
    const provider = new MockTikTokProvider();
    const received: string[] = [];

    provider.onEvent((event) => {
      if (event.kind === "chat") {
        received.push(event.message);
      }
    });

    await provider.connect("vlives_sandbox");
    expect(provider.getState()).toBe("connected");

    provider.emitSimulatedEvent({
      kind: "chat",
      viewer: {
        viewerId: "viewer-test-1",
        username: "viewer_one",
        displayName: "Viewer One",
      },
      message: "!join",
      timestamp: new Date().toISOString(),
    });

    expect(received).toEqual(["!join"]);
    await provider.disconnect();
    expect(provider.getState()).toBe("disconnected");
  });
});
