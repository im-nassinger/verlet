import { bridge } from '../../src/index.ts';
import type { Drawable } from '../Drawable.ts';
import type { Scene } from '../Scene.ts';
import { PALETTE, VIOLET } from '../colors.ts';

export const bridgeScene: Scene = {
    name: 'Bridge',

    build(world, width, height) {
        const links = width < 520 ? 16 : 28;
        const chain = bridge(world, { startX: 20, startY: height * 0.45, endX: width - 20, endY: height * 0.45, links, sag: 0.1 });
        const drawables: Drawable[] = [{ shape: chain, color: VIOLET, lineWidth: 6 }];
        const ballCount = width < 520 ? 4 : 7;

        for (let index = 0; index < ballCount; index++) {
            const x = (width * (index + 1)) / (ballCount + 1);
            const ball = world.addPoint(x, 30 + index * 25, { radius: 12 + (index % 3) * 4 });
            const color = PALETTE[index % PALETTE.length];
            drawables.push({ shape: { points: [ball], sticks: [] }, color });
        }

        return drawables;
    },
};
