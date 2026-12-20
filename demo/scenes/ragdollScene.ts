import { ragdoll } from '../../src/index.ts';
import type { Drawable } from '../Drawable.ts';
import type { Scene } from '../Scene.ts';
import { PALETTE } from '../colors.ts';

export const ragdollScene: Scene = {
    name: 'Ragdoll',

    build(world, width) {
        const ragdollCount = width < 520 ? 3 : 5;
        const scale = width < 520 ? 0.8 : 1;
        const drawables: Drawable[] = [];

        for (let index = 0; index < ragdollCount; index++) {
            const x = (width * (index + 1)) / (ragdollCount + 1);
            const y = 30 + (index % 2) * 60;
            const shape = ragdoll(world, { x, y, scale });

            const color = PALETTE[index % PALETTE.length];
            drawables.push({ shape, color, lineWidth: 4 });
        }

        return drawables;
    },
};
