import { rope } from '../../src/index.ts';
import type { Drawable } from '../Drawable.ts';
import type { Scene } from '../Scene.ts';
import { PALETTE } from '../colors.ts';

const SEGMENTS = 14;

export const ropeScene: Scene = {
    name: 'Rope',

    build(world, width, height) {
        const ropeCount = width < 520 ? 3 : 5;
        const segmentLength = (height * 0.55) / SEGMENTS;
        const drawables: Drawable[] = [];

        for (let index = 0; index < ropeCount; index++) {
            const x = (width * (index + 1)) / (ropeCount + 1);
            const shape = rope(world, { x, y: 12, segments: SEGMENTS, segmentLength, endRadius: 14 });

            const lastPoint = shape.points[shape.points.length - 1];
            const swingDirection = index % 2 === 0 ? 1 : -1;
            lastPoint.previousX = lastPoint.x - swingDirection * 12;

            const color = PALETTE[index % PALETTE.length];
            drawables.push({ shape, color, lineWidth: 2.5 });
        }

        return drawables;
    },
};
