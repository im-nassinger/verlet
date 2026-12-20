import { softBody } from '../../src/index.ts';
import type { Drawable } from '../Drawable.ts';
import type { Scene } from '../Scene.ts';
import { PALETTE } from '../colors.ts';

export const softBodyScene: Scene = {
    name: 'Soft bodies',

    build(world, width) {
        const bodyCount = width < 520 ? 3 : 5;
        const radius = Math.min(46, width / (bodyCount * 2.6));
        const drawables: Drawable[] = [];

        for (let index = 0; index < bodyCount; index++) {
            const x = (width * (index + 1)) / (bodyCount + 1);
            const y = 60 + (index % 2) * radius * 2.2;
            const shape = softBody(world, { x, y, radius, segments: 18 });

            const rim = shape.points.slice(1);
            const thickness = rim[0].radius * 2;
            const color = PALETTE[index % PALETTE.length];
            drawables.push({ shape, color, blob: { outline: rim, thickness } });
        }

        return drawables;
    },
};
