import type { World } from '../World.ts';
import type { Point } from '../Point.ts';
import type { Shape } from './Shape.ts';

export type ClothOptions = {
    x: number;
    y: number;
    columns: number;
    rows: number;
    spacing: number;
    pinEvery?: number;
    tearRatio?: number;
};

export function cloth(world: World, options: ClothOptions): Shape {
    const { x, y, columns, rows, spacing } = options;
    const pinEvery = options.pinEvery ?? 1;
    const points: Point[] = [];
    const shape: Shape = { points, sticks: [] };

    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            const isTopRow = row === 0;
            const isLastColumn = column === columns - 1;
            const isPinColumn = column % pinEvery === 0 || isLastColumn;
            const pinned = isTopRow && isPinColumn;

            const pointX = x + column * spacing;
            const pointY = y + row * spacing;
            const point = world.addPoint(pointX, pointY, { pinned });
            points.push(point);
        }
    }

    const stickOptions = { tearRatio: options.tearRatio };

    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            const point = points[row * columns + column];

            if (column < columns - 1) {
                const rightNeighbor = points[row * columns + column + 1];
                const stick = world.addStick(point, rightNeighbor, stickOptions);
                shape.sticks.push(stick);
            }

            if (row < rows - 1) {
                const lowerNeighbor = points[(row + 1) * columns + column];
                const stick = world.addStick(point, lowerNeighbor, stickOptions);
                shape.sticks.push(stick);
            }
        }
    }

    return shape;
}
