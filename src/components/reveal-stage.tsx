"use client";

import { useEffect, useRef } from "react";
import type { RevealResult } from "@/lib/types";

interface Props {
  reveal: RevealResult;
  words: { id: string; text: string }[];
}

// Phaser 3 powers the daily unmasking. We build the scene at runtime inside an
// effect so the library never touches the server during SSR. The animation
// sweeps a spotlight across the community grid, dims the honest words, then
// cracks the mask on the impostor tile for the payoff moment.
export function RevealStage({ reveal, words }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<unknown>(null);

  useEffect(() => {
    let destroyed = false;
    let game: { destroy: (removeCanvas: boolean) => void } | null = null;

    (async () => {
      const Phaser = (await import("phaser")).default;
      if (destroyed || !containerRef.current) return;

      const host = containerRef.current;
      const width = Math.min(host.clientWidth || 640, 720);
      const height = 340;

      const impostorText = reveal.impostorWord;
      const tiles = words.slice(0, 12);

      class RevealScene extends Phaser.Scene {
        create() {
          const cols = 4;
          const cellW = width / cols;
          const cellH = 62;
          const startY = 70;
          const objects: {
            container: Phaser.GameObjects.Container;
            isImpostor: boolean;
          }[] = [];

          this.add
            .text(width / 2, 26, "Unmasking the odd one out", {
              fontFamily: "system-ui, sans-serif",
              fontSize: "18px",
              color: "#e9e5ff",
              fontStyle: "bold",
            })
            .setOrigin(0.5);

          tiles.forEach((w, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = col * cellW + cellW / 2;
            const y = startY + row * (cellH + 8) + cellH / 2;
            const isImp = w.id === reveal.impostorWordId;

            const bg = this.add.graphics();
            bg.fillStyle(0x201a34, 1);
            bg.lineStyle(1.5, 0x3a3358, 1);
            bg.fillRoundedRect(-cellW / 2 + 6, -cellH / 2 + 4, cellW - 12, cellH - 8, 12);
            bg.strokeRoundedRect(-cellW / 2 + 6, -cellH / 2 + 4, cellW - 12, cellH - 8, 12);

            const label = this.add
              .text(0, 0, w.text, {
                fontFamily: "system-ui, sans-serif",
                fontSize: "13px",
                color: "#d8d3f0",
                align: "center",
                wordWrap: { width: cellW - 22 },
              })
              .setOrigin(0.5);

            const container = this.add.container(x, y, [bg, label]);
            objects.push({ container, isImpostor: isImp });
          });

          // Spotlight sweep across the grid.
          const spot = this.add.circle(0, height / 2, 60, 0xa884ff, 0.16);
          this.tweens.add({
            targets: spot,
            x: width,
            duration: 1100,
            ease: "Sine.inOut",
            onComplete: () => spot.destroy(),
          });

          // Dim the honest words, then spotlight the impostor.
          this.time.delayedCall(1200, () => {
            objects.forEach((o) => {
              if (!o.isImpostor) {
                this.tweens.add({
                  targets: o.container,
                  alpha: 0.18,
                  scale: 0.94,
                  duration: 500,
                });
              }
            });
          });

          const impostor = objects.find((o) => o.isImpostor);
          if (impostor) {
            this.time.delayedCall(1750, () => {
              this.tweens.add({
                targets: impostor.container,
                scale: 1.22,
                duration: 420,
                ease: "Back.out",
              });
              const glow = this.add.graphics();
              glow.lineStyle(3, 0xf5a623, 1);
              const b = impostor.container;
              this.tweens.addCounter({
                from: 0,
                to: 1,
                duration: 600,
                onUpdate: (t) => {
                  const v = t.getValue();
                  glow.clear();
                  glow.lineStyle(3, 0xf5a623, v);
                  glow.strokeRoundedRect(
                    b.x - cellW / 2 + 4,
                    b.y - cellH / 2 + 2,
                    cellW - 8,
                    cellH - 4,
                    14,
                  );
                },
              });
            });
          }

          // Final caption band.
          this.time.delayedCall(2450, () => {
            const band = this.add.graphics();
            band.fillStyle(0x120e22, 0.9);
            band.fillRoundedRect(width / 2 - 190, height - 62, 380, 46, 12);
            const verdict = reveal.impostorAuthor
              ? `Impostor: "${impostorText}" by ${reveal.impostorAuthor}`
              : `Impostor word: "${impostorText}"`;
            this.add
              .text(width / 2, height - 39, verdict, {
                fontFamily: "system-ui, sans-serif",
                fontSize: "14px",
                color: "#f5c877",
                fontStyle: "bold",
                align: "center",
                wordWrap: { width: 360 },
              })
              .setOrigin(0.5)
              .setAlpha(0)
              .setName("verdict");
            const v = this.children.getByName("verdict") as Phaser.GameObjects.Text;
            this.tweens.add({ targets: v, alpha: 1, y: height - 39, duration: 400 });
          });
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        width,
        height,
        parent: host,
        transparent: true,
        scene: RevealScene,
        scale: { mode: Phaser.Scale.NONE },
        banner: false,
      });
      gameRef.current = game;
    })();

    return () => {
      destroyed = true;
      if (game) game.destroy(true);
      gameRef.current = null;
    };
  }, [reveal, words]);

  return (
    <div
      ref={containerRef}
      className="mx-auto w-full max-w-[720px] overflow-hidden rounded-2xl border border-border bg-[#0f0b1c]/60"
      style={{ minHeight: 340 }}
      aria-label="Animated reveal of the impostor word"
    />
  );
}
