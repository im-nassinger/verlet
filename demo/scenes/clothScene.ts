import { cloth } from '../../src/index.ts';
import type { Scene } from '../Scene.ts';
import { LIME } from '../colors.ts';

const MARGIN = 20;

export const clothScene: Scene = {
    name: 'Cloth',

    build(world, width, height) {
        const columns = width < 520 ? 16 : 26;
        const spacing = (width - MARGIN * 2) / (columns - 1);
        const rows = Math.min(18, Math.floor((height * 0.7) / spacing));
        const shape = cloth(world, { x: MARGIN, y: MARGIN, columns, rows, spacing, pinEvery: 3, tearRatio: 3.5 });

        return [{ shape, color: LIME, lineWidth: 1.4 }];
    },

    // Two slow sine waves of different speeds make the wind gust instead of swing evenly.
    update(world, elapsedSeconds) {
        const slowWave = Math.sin(elapsedSeconds * 1.1);
        const slowerWave = Math.sin(elapsedSeconds * 0.37 + 1);
        const windStrength = (slowWave + slowerWave) * 60;

        for (const point of world.points) {
            point.accelerate(windStrength, 0);
        }
    },
};
