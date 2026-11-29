import Phaser from "phaser";

/**
 * Cena inicial de demonstração do Game Overlay (Fase 0).
 * Valida inicialização do Phaser, ciclo de renderização e animação básica,
 * sem implementar mecânicas de jogos específicos.
 */
export class DemoOverlayScene extends Phaser.Scene {
  private pulseRing?: Phaser.GameObjects.Arc;
  private elapsed = 0;

  constructor() {
    super("DemoOverlayScene");
  }

  create(): void {
    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;

    this.add.rectangle(centerX, centerY, this.scale.width, this.scale.height, 0x09090b);

    this.add.circle(centerX, centerY, 130, 0x18181b).setStrokeStyle(3, 0x25f4ee, 0.7);
    this.pulseRing = this.add
      .circle(centerX, centerY, 95, 0xfe2c55, 0.16)
      .setStrokeStyle(2, 0xfe2c55, 0.9);

    this.add
      .text(centerX, centerY - 22, "V-LIVES OVERLAY", {
        fontFamily: "system-ui, sans-serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#fafafa",
      })
      .setOrigin(0.5);

    this.add
      .text(centerX, centerY + 18, "Fase 0 • Cena Phaser Pronta", {
        fontFamily: "system-ui, sans-serif",
        fontSize: "16px",
        color: "#25f4ee",
      })
      .setOrigin(0.5);
  }

  override update(_time: number, delta: number): void {
    this.elapsed += delta / 1000;
    if (this.pulseRing) {
      const scale = 1 + Math.sin(this.elapsed * 2.5) * 0.08;
      this.pulseRing.setScale(scale);
    }
  }
}
