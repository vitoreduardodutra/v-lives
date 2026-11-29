import Phaser from "phaser";
import { useEffect, useRef } from "react";
import { DemoOverlayScene } from "./demo-overlay.scene";

export function PhaserStage() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      backgroundColor: "#09090b",
      scale: {
        parent: container,
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 720,
        height: 480,
      },
      scene: [DemoOverlayScene],
    });

    return () => {
      game.destroy(true);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="phaser-stage"
      style={{
        width: "100%",
        maxWidth: "720px",
        aspectRatio: "3 / 2",
        borderRadius: "12px",
        overflow: "hidden",
        border: "1px solid #27272a",
      }}
    />
  );
}
