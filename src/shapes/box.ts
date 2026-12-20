import type { World } from '../World.ts';
import type { Shape } from './Shape.ts';

export type BoxOptions = {
    x: number;
    y: number;
    size: number;
    stiffness?: number;
};

// Four corners, four sides and two diagonals. Without the diagonals the box would fold flat.
export function box(world: World, options: BoxOptions): Shape {
    const { x, y, size } = options;
    const stickOptions = { stiffness: options.stiffness ?? 1 };

    const topLeft = world.addPoint(x, y);
    const topRight = world.addPoint(x + size, y);
    const bottomRight = world.addPoint(x + size, y + size);
    const bottomLeft = world.addPoint(x, y + size);
    const points = [topLeft, topRight, bottomRight, bottomLeft];

    const sticks = [
        world.addStick(topLeft, topRight, stickOptions),
        world.addStick(topRight, bottomRight, stickOptions),
        world.addStick(bottomRight, bottomLeft, stickOptions),
        world.addStick(bottomLeft, topLeft, stickOptions),
        world.addStick(topLeft, bottomRight, stickOptions),
        world.addStick(topRight, bottomLeft, stickOptions),
    ];

    return { points, sticks };
}
