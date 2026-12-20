import type { World } from '../World.ts';
import type { Point } from '../Point.ts';
import type { Shape } from './Shape.ts';

export type SoftBodyOptions = {
    x: number;
    y: number;
    radius: number;
    segments?: number;
    stiffness?: number;
};

// A ring of points around a center point. Soft spokes let it squash, the stiff rim keeps its outline.
export function softBody(world: World, options: SoftBodyOptions): Shape {
    const segments = options.segments ?? 16;
    const spokeOptions = { stiffness: options.stiffness ?? 0.05 };
    const rimSpacing = (2 * Math.PI * options.radius) / segments;
    const rimPointRadius = rimSpacing / 2;

    const center = world.addPoint(options.x, options.y);
    const rim: Point[] = [];
    const shape: Shape = { points: [center], sticks: [] };

    for (let index = 0; index < segments; index++) {
        const angle = (index / segments) * Math.PI * 2;
        const pointX = options.x + Math.cos(angle) * options.radius;
        const pointY = options.y + Math.sin(angle) * options.radius;
        const point = world.addPoint(pointX, pointY, { radius: rimPointRadius });
        rim.push(point);
        shape.points.push(point);
    }

    for (let index = 0; index < segments; index++) {
        const point = rim[index];
        const nextPoint = rim[(index + 1) % segments];
        const rimStick = world.addStick(point, nextPoint);
        const spoke = world.addStick(center, point, spokeOptions);
        shape.sticks.push(rimStick, spoke);
    }

    return shape;
}
